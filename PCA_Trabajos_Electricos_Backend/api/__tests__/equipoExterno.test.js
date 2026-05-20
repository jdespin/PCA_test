/**
 * TEST 6 — EQUIPO EXTERNO
 * Cubre registro, listado, búsqueda y verificación de duplicados.
 */
const request   = require('supertest');
const app       = require('../app');
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');
const { equipoExternoTest } = require('./helpers/testData');

const BASE = '/wselectricos/rutaequipoexterno';
let idEquipoCreado;

afterAll(async () => {
  await sequelize.query('DELETE FROM tb_equipo_externo WHERE stridentificador LIKE ?', { replacements: ['JEST-EE-%'] });
  await sequelize.close();
});

describe('POST /rutaequipoexterno/IngresarEquipoExterno', () => {
  test('Registrar equipo externo con datos válidos devuelve success=true', async () => {
    const res = await request(app)
      .post(`${BASE}/IngresarEquipoExterno`)
      .send({ objEquipo: equipoExternoTest('01') })
      .expect(200);
    expect(res.body.success).toBe(true);

    const rows = await sequelize.query(
      'SELECT idequipoext FROM tb_equipo_externo WHERE stridentificador = ?',
      { replacements: ['JEST-EE-01'], type: QueryTypes.SELECT }
    );
    idEquipoCreado = rows[0]?.idequipoext;
    expect(idEquipoCreado).toBeTruthy();
  });

  test('Registrar equipo con identificador duplicado devuelve status 409 o error de negocio', async () => {
    const res = await request(app)
      .post(`${BASE}/IngresarEquipoExterno`)
      .send({ objEquipo: equipoExternoTest('01') }); // mismo identificador
    // La BD tiene UNIQUE en stridentificador → error ER_DUP_ENTRY
    const esError = res.status === 409 || res.status === 400 || !res.body.success;
    expect(esError).toBe(true);
  });

  test('Registrar equipo sin idtipoequipo no lanza 500 (el campo es nullable)', async () => {
    const equipo = { ...equipoExternoTest('02') };
    delete equipo.idtipoequipo;
    const res = await request(app)
      .post(`${BASE}/IngresarEquipoExterno`)
      .send({ objEquipo: equipo });
    expect(res.status).not.toBe(500);
  });
});

describe('GET /rutaequipoexterno/ListadoEquiposExternos', () => {
  test('Devuelve success=true y array que incluye el equipo creado', async () => {
    const res = await request(app).get(`${BASE}/ListadoEquiposExternos/`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
    const encontrado = res.body.datos.find(e => e.stridentificador === 'JEST-EE-01');
    expect(encontrado).toBeTruthy();
  });
});

describe('GET /rutaequipoexterno/EquipoExternoIdentificador/:identificador', () => {
  test('Identificador existente devuelve el equipo correcto', async () => {
    const res = await request(app)
      .get(`${BASE}/EquipoExternoIdentificador/JEST-EE-01`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.datos?.length).toBeGreaterThanOrEqual(1);
    expect(res.body.datos[0].stridentificador).toBe('JEST-EE-01');
  });

  test('Identificador inexistente devuelve array vacío', async () => {
    const res = await request(app)
      .get(`${BASE}/EquipoExternoIdentificador/IDENTIFICADOR-JAMAS-EXISTE`)
      .expect(200);
    expect(res.body.datos?.length ?? 0).toBe(0);
  });
});

describe('POST /rutaequipoexterno/VerificarIdentificadorEquipoExterno', () => {
  test('Identificador ya registrado devuelve existe=true', async () => {
    const res = await request(app)
      .post(`${BASE}/VerificarIdentificadorEquipoExterno`)
      .send({ stridentificador: 'JEST-EE-01' })
      .expect(200);
    // El servicio retorna { datos: { existe: true, ... } }
    const existe = res.body.datos?.existe;
    expect(existe).toBe(true);
  });

  test('Identificador nuevo devuelve existe=false', async () => {
    const res = await request(app)
      .post(`${BASE}/VerificarIdentificadorEquipoExterno`)
      .send({ stridentificador: 'JEST-EE-NUNCA-REGISTRADO' })
      .expect(200);
    const existe = res.body.datos?.existe;
    expect(existe).toBeFalsy();
  });

  test('Verificar identificador excluyendo el propio equipo (edición) devuelve existe=false', async () => {
    if (!idEquipoCreado) return;
    const res = await request(app)
      .post(`${BASE}/VerificarIdentificadorEquipoExterno`)
      .send({ stridentificador: 'JEST-EE-01', idequipoext: idEquipoCreado })
      .expect(200);
    // Al excluir el propio equipo, el mismo identificador NO es duplicado
    expect(res.body.datos?.existe).toBeFalsy();
  });
});
