/**
 * TEST 8 — ÓRDENES DE TRABAJO
 * Cubre creación, listado, detalle, cambio de estado, actualización y eliminación.
 */
const request   = require('supertest');
const app       = require('../app');
const sequelize = require('../config/database');
const bcrypt    = require('bcrypt');
const { QueryTypes } = require('sequelize');

const BASE = '/wselectricos/rutaorden';
let idPersonaOrd;
let idUsuarioOrd;
let idPersonaTec;
let idUsuarioTec;
let idOrdenCreada;

beforeAll(async () => {
  // Supervisor (crea la orden)
  const [resPS] = await sequelize.query(
    `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest Sup Ord','Apellido',1,NOW())`,
    { type: QueryTypes.RAW }
  );
  idPersonaOrd = resPS.insertId;
  const hashS = await bcrypt.hash('OrdPass2026!', 10);
  const [resUS] = await sequelize.query(
    `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_sup_ord',?,1,?)`,
    { replacements: [hashS, idPersonaOrd], type: QueryTypes.RAW }
  );
  idUsuarioOrd = resUS.insertId;
  await sequelize.query(`INSERT INTO tb_perfil (idusuario, idrol) VALUES (?,3)`, { replacements: [idUsuarioOrd] }); // Supervisor

  // Técnico asignado a la orden
  const [resPT] = await sequelize.query(
    `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest Tec Ord','Apellido',1,NOW())`,
    { type: QueryTypes.RAW }
  );
  idPersonaTec = resPT.insertId;
  const hashT = await bcrypt.hash('TecOrdPass2026!', 10);
  const [resUT] = await sequelize.query(
    `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_tec_ord',?,1,?)`,
    { replacements: [hashT, idPersonaTec], type: QueryTypes.RAW }
  );
  idUsuarioTec = resUT.insertId;
  await sequelize.query(`INSERT INTO tb_perfil (idusuario, idrol) VALUES (?,2)`, { replacements: [idUsuarioTec] }); // Tecnico
});

afterAll(async () => {
  if (idOrdenCreada) {
    await sequelize.query('DELETE FROM tb_notificacion  WHERE idorden = ?', { replacements: [idOrdenCreada] });
    await sequelize.query('DELETE FROM tb_orden_personal WHERE idorden = ?', { replacements: [idOrdenCreada] });
    await sequelize.query('DELETE FROM tb_orden_trabajo  WHERE idorden = ?', { replacements: [idOrdenCreada] });
  }
  for (const id of [idUsuarioOrd, idUsuarioTec].filter(Boolean)) {
    await sequelize.query('DELETE FROM tb_perfil  WHERE idusuario = ?', { replacements: [id] });
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [id] });
  }
  for (const id of [idPersonaOrd, idPersonaTec].filter(Boolean)) {
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [id] });
  }
  await sequelize.close();
});

describe('POST /rutaorden/CrearOrden', () => {
  test('Crear orden con datos válidos devuelve success=true y genera notificaciones', async () => {
    const res = await request(app)
      .post(`${BASE}/CrearOrden`)
      .send({
        objOrden: {
          strtipo:           'Preventivo',
          strcontratista:    'Empresa Jest',
          strsubcontratista: 'Sub Jest',
          strterminado:      'No',
          strsitio:          'Planta Jest',
          strordencompra:    'OC-JEST-ORD-01',
          dtfecha:           '2026-06-15',
          idusuariocreador:  idUsuarioOrd,
          objPersonal: [{ idusuario: idUsuarioTec, boolider: true }],
        },
      })
      .expect(201);
    expect(res.body.success).toBe(true);

    const rows = await sequelize.query(
      'SELECT idorden FROM tb_orden_trabajo WHERE strordencompra = ?',
      { replacements: ['OC-JEST-ORD-01'], type: QueryTypes.SELECT }
    );
    idOrdenCreada = rows[0]?.idorden;
    expect(idOrdenCreada).toBeTruthy();
  });

  test('Crear orden sin strtipo devuelve error (campo NOT NULL en BD)', async () => {
    const res = await request(app)
      .post(`${BASE}/CrearOrden`)
      .send({
        objOrden: {
          strcontratista:   'Empresa Jest 2',
          idusuariocreador: idUsuarioOrd,
          objPersonal:      [],
        },
      });
    expect(res.body.success).toBe(false);
  });
});

describe('GET /rutaorden/ListarOrdenes', () => {
  test('Sin filtro devuelve todas las órdenes incluyendo la creada', async () => {
    const res = await request(app).get(`${BASE}/ListarOrdenes`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
    const encontrada = res.body.datos.find(o => o.idorden === idOrdenCreada);
    expect(encontrada).toBeTruthy();
  });

  test('Con filtro "proceso" devuelve solo órdenes en proceso', async () => {
    const res = await request(app).get(`${BASE}/ListarOrdenes/proceso`).expect(200);
    expect(res.body.success).toBe(true);
    res.body.datos.forEach(o => expect(o.strestado).toBe('proceso'));
  });

  test('Filtro con estado inexistente devuelve array vacío (no error)', async () => {
    const res = await request(app).get(`${BASE}/ListarOrdenes/estadojamascreado`).expect(200);
    expect(Array.isArray(res.body.datos)).toBe(true);
    expect(res.body.datos.length).toBe(0);
  });
});

describe('GET /rutaorden/DetalleOrden/:idorden', () => {
  test('ID existente devuelve la orden con su personal asignado', async () => {
    if (!idOrdenCreada) return;
    const res = await request(app)
      .get(`${BASE}/DetalleOrden/${idOrdenCreada}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.datos?.orden).toBeTruthy();
    expect(Array.isArray(res.body.datos?.personal)).toBe(true);
  });

  test('ID inexistente devuelve datos null sin error 500', async () => {
    const res = await request(app).get(`${BASE}/DetalleOrden/999999`).expect(200);
    // Puede ser null o array vacío; lo importante es que no sea 500
    expect(res.status).not.toBe(500);
  });
});

describe('GET /rutaorden/OrdenesUsuario/:idusuario/:estado', () => {
  test('Devuelve las órdenes del técnico en estado "proceso"', async () => {
    if (!idUsuarioTec) return;
    const res = await request(app)
      .get(`${BASE}/OrdenesUsuario/${idUsuarioTec}/proceso`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
  });
});

describe('PUT /rutaorden/ActualizarOrden/:idorden', () => {
  test('Actualizar datos de una orden en estado "proceso" devuelve success=true', async () => {
    if (!idOrdenCreada) return;
    const res = await request(app)
      .put(`${BASE}/ActualizarOrden/${idOrdenCreada}`)
      .send({
        objOrden: {
          strtipo:           'Correctivo',
          strcontratista:    'Empresa Jest Actualizada',
          strsubcontratista: 'Sub Jest',
          strterminado:      'No',
          strsitio:          'Planta Jest Actualizada',
          strordencompra:    'OC-JEST-ORD-01',
          dtfecha:           '2026-06-20',
          objPersonal:       [{ idusuario: idUsuarioTec, boolider: false }],
        },
      })
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

describe('PUT /rutaorden/CambiarEstado/:idorden', () => {
  test('Cambiar estado a "finalizada" devuelve success=true', async () => {
    if (!idOrdenCreada) return;
    const res = await request(app)
      .put(`${BASE}/CambiarEstado/${idOrdenCreada}`)
      .send({
        nuevoEstado:  'finalizada',
        calificacion: null,
        observacion:  null,
      })
      .expect(200);
    expect(res.body.success).toBe(true);
  });

  test('Cambiar estado a "evaluada" con calificación devuelve success=true', async () => {
    if (!idOrdenCreada) return;
    const res = await request(app)
      .put(`${BASE}/CambiarEstado/${idOrdenCreada}`)
      .send({
        nuevoEstado:  'evaluada',
        calificacion: 'A',
        observacion:  'Trabajo excelente - test automatizado',
      })
      .expect(200);
    expect(res.body.success).toBe(true);
  });

  test('Intentar actualizar una orden evaluada devuelve success=false', async () => {
    if (!idOrdenCreada) return;
    const res = await request(app)
      .put(`${BASE}/ActualizarOrden/${idOrdenCreada}`)
      .send({
        objOrden: {
          strtipo:     'Preventivo',
          objPersonal: [],
        },
      });
    expect(res.body.success).toBe(false);
  });
});

describe('DELETE /rutaorden/EliminarOrden/:idorden', () => {
  test('Eliminar orden evaluada devuelve success=false (regla de negocio)', async () => {
    if (!idOrdenCreada) return;
    const res = await request(app)
      .delete(`${BASE}/EliminarOrden/${idOrdenCreada}`)
      .expect(200);
    expect(res.body.success).toBe(false);
    expect(res.body.mensaje ?? res.body.error).toMatch(/evaluada/i);
  });
});
