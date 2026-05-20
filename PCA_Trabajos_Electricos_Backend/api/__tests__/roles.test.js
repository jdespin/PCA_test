/**
 * TEST 4 — ROLES Y PERMISOS
 * Verifica el CRUD de roles y la validación de acceso por tipo de app.
 * Nota: Las rutas del sistema NO tienen authMiddleware aplicado,
 * por eso los tests de restricción de acceso se hacen a nivel de servicio
 * (LoginApp devuelve sinPermiso:true en lugar de 403 en la ruta).
 */
const request   = require('supertest');
const app       = require('../app');
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');

const BASE = '/wselectricos/rutarol';
let idRolCreado;

afterAll(async () => {
  if (idRolCreado) {
    await sequelize.query('DELETE FROM tb_rol WHERE idrol = ?', { replacements: [idRolCreado] });
  }
  await sequelize.close();
});

describe('GET /rutarol/ListadoRolTodos', () => {
  test('Devuelve success=true y un array con los 3 roles del seed', async () => {
    const res = await request(app).get(`${BASE}/ListadoRolTodos/`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
    expect(res.body.datos.length).toBeGreaterThanOrEqual(3);
  });
});

describe('GET /rutarol/ListadoRolActivos', () => {
  test('Devuelve solo roles con blestado=1', async () => {
    const res = await request(app).get(`${BASE}/ListadoRolActivos/`).expect(200);
    expect(res.body.success).toBe(true);
    res.body.datos.forEach(r => expect(Number(r.rol_blestado)).toBe(1));
  });
});

describe('POST /rutarol/CrearRol', () => {
  test('Crear rol con datos válidos devuelve success=true', async () => {
    const res = await request(app)
      .post(`${BASE}/CrearRol`)
      .send({ objRol: { rol_strcodigo: 'JTR', rol_strnombre: 'Jest Test Rol', rol_strdescripcion: 'Rol creado por tests automatizados' } })
      .expect(200);
    expect(res.body.success).toBe(true);

    // Obtener el id para limpieza
    const rows = await sequelize.query(
      'SELECT idrol FROM tb_rol WHERE rol_strcodigo = ?',
      { replacements: ['JTR'], type: QueryTypes.SELECT }
    );
    idRolCreado = rows[0]?.idrol;
  });

  test('Crear rol con código duplicado devuelve error (éxito=false o código de error)', async () => {
    const res = await request(app)
      .post(`${BASE}/CrearRol`)
      .send({ objRol: { rol_strcodigo: 'JTR', rol_strnombre: 'Duplicado Jest', rol_strdescripcion: '...' } });
    // La BD lanzará ER_DUP_ENTRY; el controlador debe retornar !success o status 4xx
    const esError = !res.body.success || res.status >= 400;
    expect(esError).toBe(true);
  });
});

describe('GET /rutarol/ObtenerRolDadoId/:idRol', () => {
  test('ID existente devuelve el rol correcto', async () => {
    const res = await request(app).get(`${BASE}/ObtenerRolDadoId/1`).expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.datos?.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(res.body.datos[0].idrol).toBe(1);
  });

  test('ID inexistente devuelve array vacío (no lanza 500)', async () => {
    const res = await request(app).get(`${BASE}/ObtenerRolDadoId/999999`).expect(200);
    const datos = res.body.datos ?? [];
    expect(datos.length).toBe(0);
  });
});

describe('PUT /rutarol/ActualizarRol', () => {
  test('Actualizar descripción del rol creado devuelve success=true', async () => {
    if (!idRolCreado) return;
    const res = await request(app)
      .put(`${BASE}/ActualizarRol`)
      .send({ objRol: { idrol: idRolCreado, rol_strcodigo: 'JTR', rol_strnombre: 'Jest Test Rol', rol_strdescripcion: 'Descripción actualizada' } })
      .expect(200);
    expect(res.body.success).toBe(true);
  });
});

describe('PUT /rutarol/ActualizarRolEstado/:idRol/:blEstado', () => {
  test('Desactivar un rol cambia su estado a 0', async () => {
    if (!idRolCreado) return;
    await request(app).put(`${BASE}/ActualizarRolEstado/${idRolCreado}/false`).expect(200);
    const rows = await sequelize.query(
      'SELECT rol_blestado FROM tb_rol WHERE idrol = ?',
      { replacements: [idRolCreado], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.rol_blestado)).toBe(0);
  });

  test('Activar un rol cambia su estado a 1', async () => {
    if (!idRolCreado) return;
    await request(app).put(`${BASE}/ActualizarRolEstado/${idRolCreado}/true`).expect(200);
    const rows = await sequelize.query(
      'SELECT rol_blestado FROM tb_rol WHERE idrol = ?',
      { replacements: [idRolCreado], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.rol_blestado)).toBe(1);
  });
});

describe('DELETE /rutarol/EliminarRegistroRol/:idRol', () => {
  test('Eliminar el rol de prueba no genera error', async () => {
    if (!idRolCreado) return;
    const res = await request(app)
      .delete(`${BASE}/EliminarRegistroRol/${idRolCreado}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    idRolCreado = null; // ya eliminado, afterAll no intentará de nuevo
  });
});
