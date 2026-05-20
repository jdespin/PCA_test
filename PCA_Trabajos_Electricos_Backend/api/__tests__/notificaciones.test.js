/**
 * TEST 9 — NOTIFICACIONES
 * Verifica listado, marcar leída y marcar todas como leídas.
 */
const request   = require('supertest');
const app       = require('../app');
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');

const BASE = '/wselectricos/rutanotificacion';
let idPersonaNot;
let idUsuarioNot;
let idNotificacion1;
let idNotificacion2;

beforeAll(async () => {
  const [resP] = await sequelize.query(
    `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest Notif','User',1,NOW())`,
    { type: QueryTypes.RAW }
  );
  idPersonaNot = resP.insertId;

  const bcrypt = require('bcrypt');
  const hash = await bcrypt.hash('NotifPass!', 10);
  const [resU] = await sequelize.query(
    `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_notif',?,1,?)`,
    { replacements: [hash, idPersonaNot], type: QueryTypes.RAW }
  );
  idUsuarioNot = resU.insertId;

  // Crear 2 notificaciones para el usuario
  const [resN1] = await sequelize.query(
    `INSERT INTO tb_notificacion (idusuario, strtitulo, strmensaje, boolleida) VALUES (?, 'Notif Jest 1', 'Mensaje de prueba 1', 0)`,
    { replacements: [idUsuarioNot], type: QueryTypes.RAW }
  );
  idNotificacion1 = resN1.insertId;

  const [resN2] = await sequelize.query(
    `INSERT INTO tb_notificacion (idusuario, strtitulo, strmensaje, boolleida) VALUES (?, 'Notif Jest 2', 'Mensaje de prueba 2', 0)`,
    { replacements: [idUsuarioNot], type: QueryTypes.RAW }
  );
  idNotificacion2 = resN2.insertId;
});

afterAll(async () => {
  await sequelize.query('DELETE FROM tb_notificacion WHERE idusuario = ?', { replacements: [idUsuarioNot] });
  if (idUsuarioNot)  await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idUsuarioNot] });
  if (idPersonaNot)  await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idPersonaNot] });
  await sequelize.close();
});

describe('GET /rutanotificacion/NotificacionesUsuario/:idUsuario', () => {
  test('Devuelve success=true y las 2 notificaciones no leídas del usuario', async () => {
    const res = await request(app)
      .get(`${BASE}/NotificacionesUsuario/${idUsuarioNot}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
    const ids = res.body.datos.map(n => n.idnotificacion);
    expect(ids).toContain(idNotificacion1);
    expect(ids).toContain(idNotificacion2);
  });

  test('Usuario sin notificaciones devuelve array vacío (no error)', async () => {
    const res = await request(app)
      .get(`${BASE}/NotificacionesUsuario/999999`)
      .expect(200);
    expect(Array.isArray(res.body.datos)).toBe(true);
    expect(res.body.datos.length).toBe(0);
  });
});

describe('PUT /rutanotificacion/MarcarLeida/:idnotificacion', () => {
  test('Marcar una notificación como leída cambia boolleida a 1', async () => {
    const res = await request(app)
      .put(`${BASE}/MarcarLeida/${idNotificacion1}`)
      .expect(200);
    expect(res.body.success).toBe(true);

    const rows = await sequelize.query(
      'SELECT boolleida FROM tb_notificacion WHERE idnotificacion = ?',
      { replacements: [idNotificacion1], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.boolleida)).toBe(1);
  });
});

describe('PUT /rutanotificacion/MarcarTodasLeidas/:idUsuario', () => {
  test('Marcar todas como leídas actualiza boolleida=1 en todas las notificaciones del usuario', async () => {
    const res = await request(app)
      .put(`${BASE}/MarcarTodasLeidas/${idUsuarioNot}`)
      .expect(200);
    expect(res.body.success).toBe(true);

    const rows = await sequelize.query(
      'SELECT COUNT(*) AS pendientes FROM tb_notificacion WHERE idusuario = ? AND boolleida = 0',
      { replacements: [idUsuarioNot], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.pendientes)).toBe(0);
  });
});
