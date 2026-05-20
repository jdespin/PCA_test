/**
 * TEST 10 — TURNOS Y TURNOS DE TÉCNICO
 * Cubre CRUD de turnos y asignación de días a técnicos.
 */
const request   = require('supertest');
const app       = require('../app');
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');

const BASER  = '/wselectricos/rutaturno';
const BASETT = '/wselectricos/rutatecnicoturno';
let idTurnoCreado;
let idPersonaTurno;
let idUsuarioTurno;

beforeAll(async () => {
  const [resP] = await sequelize.query(
    `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest Turno','User',1,NOW())`,
    { type: QueryTypes.RAW }
  );
  idPersonaTurno = resP.insertId;
  const bcrypt = require('bcrypt');
  const hash = await bcrypt.hash('TurnoPass!', 10);
  const [resU] = await sequelize.query(
    `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_turno',?,1,?)`,
    { replacements: [hash, idPersonaTurno], type: QueryTypes.RAW }
  );
  idUsuarioTurno = resU.insertId;
});

afterAll(async () => {
  if (idTurnoCreado) {
    await sequelize.query('DELETE FROM tb_turno WHERE idturno = ?', { replacements: [idTurnoCreado] });
  }
  await sequelize.query('DELETE FROM tb_tecnico_turno WHERE idusuario = ?', { replacements: [idUsuarioTurno] });
  if (idUsuarioTurno)  await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idUsuarioTurno] });
  if (idPersonaTurno)  await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idPersonaTurno] });
  await sequelize.close();
});

describe('GET /rutaturno/ListadoTurnoTodos', () => {
  test('Devuelve success=true y un array (puede estar vacío si no hay turnos seed)', async () => {
    const res = await request(app).get(`${BASER}/ListadoTurnoTodos`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
  });
});

describe('POST /rutaturno/CrearTurno', () => {
  test('Crear turno con horario y días válidos devuelve success=true', async () => {
    const res = await request(app)
      .post(`${BASER}/CrearTurno`)
      .send({
        objTurno: {
          strturno:       'Turno Jest Diurno',
          strdescripcion: 'Turno de prueba automatizada',
          strhorainicio:  '07:00',
          strhorafin:     '15:00',
          bllunes:    true,
          blmartes:   true,
          blmiercoles: true,
          bljueves:   true,
          blviernes:  true,
          blsabado:   false,
          bldomingo:  false,
        },
      })
      .expect(200);
    expect(res.body.success).toBe(true);

    const rows = await sequelize.query(
      `SELECT idturno FROM tb_turno WHERE strturno = ?`,
      { replacements: ['Turno Jest Diurno'], type: QueryTypes.SELECT }
    );
    idTurnoCreado = rows[0]?.idturno;
    expect(idTurnoCreado).toBeTruthy();
  });

  test('Crear turno sin strturno devuelve error (NOT NULL en BD)', async () => {
    const res = await request(app)
      .post(`${BASER}/CrearTurno`)
      .send({ objTurno: { strhorainicio: '08:00', strhorafin: '16:00' } });
    expect(res.body.success).toBe(false);
  });
});

describe('PUT /rutaturno/ActualizarTurno', () => {
  test('Actualizar descripción del turno devuelve success=true', async () => {
    if (!idTurnoCreado) return;
    const res = await request(app)
      .put(`${BASER}/ActualizarTurno`)
      .send({
        objTurno: {
          idturno:       idTurnoCreado,
          strturno:      'Turno Jest Diurno',
          strdescripcion:'Descripción actualizada por test',
          strhorainicio: '07:00',
          strhorafin:    '15:00',
          bllunes: true, blmartes: true, blmiercoles: true,
          bljueves: true, blviernes: true, blsabado: false, bldomingo: false,
        },
      })
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

describe('PUT /rutaturno/ActualizarTurnoEstado/:idTurno/:blEstado', () => {
  test('Desactivar turno cambia blestado a 0', async () => {
    if (!idTurnoCreado) return;
    await request(app).put(`${BASER}/ActualizarTurnoEstado/${idTurnoCreado}/false`).expect(200);
    const rows = await sequelize.query(
      'SELECT blestado FROM tb_turno WHERE idturno = ?',
      { replacements: [idTurnoCreado], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.blestado)).toBe(0);
  });
});

describe('POST /rutatecnicoturno/GuardarTurnosTecnico', () => {
  test('Asignar días de turno a un técnico devuelve success=true', async () => {
    const hoy = new Date().toISOString().split('T')[0];
    const manana = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const res = await request(app)
      .post(`${BASETT}/GuardarTurnosTecnico`)
      .send({
        idusuario: idUsuarioTurno,
        dias: [
          { dtfecha: hoy,    strtipo: 'TRABAJO' },
          { dtfecha: manana, strtipo: 'DESCANSO' },
        ],
      })
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

describe('GET /rutatecnicoturno/ObtenerTurnosTecnico/:idusuario', () => {
  test('Devuelve los turnos asignados al técnico', async () => {
    const res = await request(app)
      .get(`${BASETT}/ObtenerTurnosTecnico/${idUsuarioTurno}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
    expect(res.body.datos.length).toBeGreaterThanOrEqual(1);
  });
});
