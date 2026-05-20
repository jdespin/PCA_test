/**
 * TEST 5b — PERSONAS
 * Cubre CRUD de personas a través de los endpoints HTTP.
 */
const request   = require('supertest');
const app       = require('../app');
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');

const BASE = '/wselectricos/rutapersonas';
let idPersonaCreada;

afterAll(async () => {
  if (idPersonaCreada) {
    await sequelize.query('DELETE FROM tb_persona_foto WHERE idpersona = ?', { replacements: [idPersonaCreada] });
    await sequelize.query('DELETE FROM tb_persona      WHERE idpersona = ?', { replacements: [idPersonaCreada] });
  }
  await sequelize.close();
});

describe('GET /rutapersonas/ListadoPersonaTodos', () => {
  test('Devuelve success=true y un array de personas activas', async () => {
    const res = await request(app).get(`${BASE}/ListadoPersonaTodos/`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
  });
});

describe('POST /rutapersonas/IngresarPersona', () => {
  test('Crear persona con datos válidos devuelve success=true', async () => {
    const res = await request(app)
      .post(`${BASE}/IngresarPersona`)
      .send({
        objPersona: {
          strnombres:          'Jest Persona',
          strapellidos:        'Test Apellido',
          strcedula:           'jestpers0001',
          strcorreo1:          'jestpers@test.com',
          strcelular1:         '0999001001',
          strtiposangre:       'B+',
          dtfechamodificacion: new Date().toISOString(),
        },
      })
      .expect(200);
    expect(res.body.success).toBe(true);

    const rows = await sequelize.query(
      'SELECT idpersona FROM tb_persona WHERE strcedula = ?',
      { replacements: ['jestpers0001'], type: QueryTypes.SELECT }
    );
    idPersonaCreada = rows[0]?.idpersona;
    expect(idPersonaCreada).toBeTruthy();
  });

  test('Crear persona sin strnombres no lanza error 500 (validación backend)', async () => {
    const res = await request(app)
      .post(`${BASE}/IngresarPersona`)
      .send({ objPersona: { strapellidos: 'SinNombre', dtfechamodificacion: new Date().toISOString() } });
    // La BD permite null en strnombres, pero el endpoint debe responder sin 500
    expect(res.status).not.toBe(500);
  });
});

describe('GET /rutapersonas/EncontrarPersonaDadoCedula/:cedula', () => {
  test('Cédula existente devuelve la persona correspondiente', async () => {
    const res = await request(app)
      .get(`${BASE}/EncontrarPersonaDadoCedula/jestpers0001`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.datos?.length).toBeGreaterThanOrEqual(1);
  });

  test('Cédula inexistente devuelve array vacío sin error', async () => {
    const res = await request(app)
      .get(`${BASE}/EncontrarPersonaDadoCedula/CEDULA_JAMAS_REGISTRADA`)
      .expect(200);
    expect(res.body.datos?.length ?? 0).toBe(0);
  });
});

describe('GET /rutapersonas/ObtenerPersonaId/:idpersona', () => {
  test('ID existente devuelve la persona', async () => {
    if (!idPersonaCreada) return;
    const res = await request(app)
      .get(`${BASE}/ObtenerPersonaId/${idPersonaCreada}`)
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

describe('PUT /rutapersonas/ActualizarPersona', () => {
  test('Actualizar nombre de persona devuelve success=true', async () => {
    if (!idPersonaCreada) return;
    const res = await request(app)
      .put(`${BASE}/ActualizarPersona/`)
      .send({
        objPersona: {
          idpersona:           idPersonaCreada,
          strnombres:          'Nombre Actualizado',
          strapellidos:        'Test Apellido',
          strcedula:           'jestpers0001',
          strcorreo1:          'jestpers@test.com',
          strcelular1:         '0999001001',
          strtiposangre:       'B+',
          dtfechamodificacion: new Date().toISOString(),
        },
      })
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

describe('GET /rutapersonas/ActualizarPersonaEstado/:idPersona/:blEstado', () => {
  test('Desactivar persona cambia blestado a 0', async () => {
    if (!idPersonaCreada) return;
    await request(app)
      .get(`${BASE}/ActualizarPersonaEstado/${idPersonaCreada}/false`)
      .expect(200);
    const rows = await sequelize.query(
      'SELECT blestado FROM tb_persona WHERE idpersona = ?',
      { replacements: [idPersonaCreada], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.blestado)).toBe(0);
  });
});
