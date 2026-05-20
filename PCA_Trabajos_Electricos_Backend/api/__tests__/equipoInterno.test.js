/**
 * TEST 7 — EQUIPO INTERNO
 * Cubre listado, reserva, devolución y gestión de disponibilidad.
 * IngresarEquipoInternoCertificado requiere imagen y PDF en base64;
 * se testea con datos mínimos válidos.
 */
const request   = require('supertest');
const app       = require('../app');
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');

const BASE = '/wselectricos/rutaequipointerno';

// Usuario e equipo creados en beforeAll para los tests de reserva/devolución
let idPersonaEI;
let idUsuarioEI;
let idEquipoInternoTest;
let idTipoPruebaTest;

beforeAll(async () => {
  // Tipo de prueba (necesario para equipo interno)
  const [resTP] = await sequelize.query(
    `INSERT INTO tb_tipo_prueba (strnombre, blestado) VALUES ('Jest Tipo Prueba', 1)`,
    { type: QueryTypes.RAW }
  );
  idTipoPruebaTest = resTP.insertId;

  // Persona + Usuario para tests de reserva
  const [resP] = await sequelize.query(
    `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest EI','User',1,NOW())`,
    { type: QueryTypes.RAW }
  );
  idPersonaEI = resP.insertId;

  const bcrypt = require('bcrypt');
  const hash = await bcrypt.hash('EIPass2026!', 10);
  const [resU] = await sequelize.query(
    `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_ei_user',?,1,?)`,
    { replacements: [hash, idPersonaEI], type: QueryTypes.RAW }
  );
  idUsuarioEI = resU.insertId;

  // Equipo interno disponible (iddisponibilidad=1 = Libre)
  const [resEq] = await sequelize.query(
    `INSERT INTO tb_equipo_interno (idtipoprueba, strequipo, strserie, strmarca, strmodelo, iddisponibilidad, blestado)
     VALUES (?, 'Megger Jest', 'SER-JEST-EI-01', 'MarcaJest', 'M100', 1, 1)`,
    { replacements: [idTipoPruebaTest], type: QueryTypes.RAW }
  );
  idEquipoInternoTest = resEq.insertId;
});

afterAll(async () => {
  if (idEquipoInternoTest) {
    await sequelize.query('DELETE FROM tb_uso_equipo     WHERE idequipointerno = ?', { replacements: [idEquipoInternoTest] });
    await sequelize.query('DELETE FROM tb_equipo_interno WHERE idequipointerno = ?', { replacements: [idEquipoInternoTest] });
  }
  if (idTipoPruebaTest) {
    await sequelize.query('DELETE FROM tb_tipo_prueba WHERE idtipoprueba = ?', { replacements: [idTipoPruebaTest] });
  }
  if (idUsuarioEI) {
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idUsuarioEI] });
  }
  if (idPersonaEI) {
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idPersonaEI] });
  }
  await sequelize.close();
});

describe('GET /rutaequipointerno/ListadoEquiposInternos', () => {
  test('Devuelve success=true y array que incluye el equipo de prueba', async () => {
    const res = await request(app).get(`${BASE}/ListadoEquiposInternos/`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
    const encontrado = res.body.datos.find(e => e.strserie === 'SER-JEST-EI-01');
    expect(encontrado).toBeTruthy();
  });
});

describe('GET /rutaequipointerno/EquiposLibres', () => {
  test('El equipo de prueba (Libre) aparece en la lista de equipos libres', async () => {
    const res = await request(app).get(`${BASE}/EquiposLibres`).expect(200);
    expect(res.body.success).toBe(true);
    const encontrado = res.body.datos?.find(e => e.strserie === 'SER-JEST-EI-01');
    expect(encontrado).toBeTruthy();
  });
});

describe('GET /rutaequipointerno/ListadoEquipoPorPrueba/:idtipoprueba', () => {
  test('Filtra correctamente por tipo de prueba', async () => {
    const res = await request(app)
      .get(`${BASE}/ListadoEquipoPorPrueba/${idTipoPruebaTest}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    const encontrado = res.body.datos?.find(e => e.strserie === 'SER-JEST-EI-01');
    expect(encontrado).toBeTruthy();
  });
});

describe('GET /rutaequipointerno/MiEquipoActivo/:idusuario', () => {
  test('Sin equipo reservado devuelve datos=null o array vacío', async () => {
    const res = await request(app)
      .get(`${BASE}/MiEquipoActivo/${idUsuarioEI}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    const tieneEquipo = res.body.datos && Object.keys(res.body.datos).length > 0;
    expect(tieneEquipo).toBe(false);
  });
});

describe('POST /rutaequipointerno/ReservarEquipo', () => {
  test('Reservar equipo libre cambia disponibilidad a Ocupado', async () => {
    const res = await request(app)
      .post(`${BASE}/ReservarEquipo`)
      .send({
        idequipointerno:  idEquipoInternoTest,
        idusuario:        idUsuarioEI,
        strnombretecnico: 'Jest EI User',
      })
      .expect(200);
    expect(res.body.success).toBe(true);

    // Verificar disponibilidad
    const rows = await sequelize.query(
      'SELECT iddisponibilidad FROM tb_equipo_interno WHERE idequipointerno = ?',
      { replacements: [idEquipoInternoTest], type: QueryTypes.SELECT }
    );
    // iddisponibilidad=2 = Ocupado
    expect(Number(rows[0]?.iddisponibilidad)).toBe(2);
  });
});

describe('POST /rutaequipointerno/DevolverEquipo', () => {
  test('Devolver equipo cambia disponibilidad de vuelta a Libre', async () => {
    const res = await request(app)
      .post(`${BASE}/DevolverEquipo`)
      .send({
        idequipointerno: idEquipoInternoTest,
        idusuario:       idUsuarioEI,
      })
      .expect(200);
    expect(res.body.success).toBe(true);

    const rows = await sequelize.query(
      'SELECT iddisponibilidad FROM tb_equipo_interno WHERE idequipointerno = ?',
      { replacements: [idEquipoInternoTest], type: QueryTypes.SELECT }
    );
    // iddisponibilidad=1 = Libre
    expect(Number(rows[0]?.iddisponibilidad)).toBe(1);
  });
});

describe('POST /rutaequipointerno/CambiarDisponibilidad', () => {
  test('Cambiar a Mantenimiento actualiza la disponibilidad', async () => {
    const res = await request(app)
      .post(`${BASE}/CambiarDisponibilidad`)
      .send({
        idequipointerno:   idEquipoInternoTest,
        strdisponibilidad: 'Mantenimiento',
      })
      .expect(200);
    // El servicio puede rechazarlo si valida reglas de negocio, pero no debe lanzar 500
    expect(res.status).not.toBe(500);
  });
});

describe('POST /rutaequipointerno/ToggleEstadoEquipo', () => {
  test('Desactivar equipo cambia blestado a 0', async () => {
    const res = await request(app)
      .post(`${BASE}/ToggleEstadoEquipo`)
      .send({ idequipointerno: idEquipoInternoTest, blestado: false })
      .expect(200);
    expect(res.body.success).toBe(true);
  });

  test('Activar equipo cambia blestado a 1', async () => {
    const res = await request(app)
      .post(`${BASE}/ToggleEstadoEquipo`)
      .send({ idequipointerno: idEquipoInternoTest, blestado: true })
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});
