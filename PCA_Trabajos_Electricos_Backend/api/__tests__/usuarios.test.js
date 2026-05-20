/**
 * TEST 5 — USUARIOS
 * Cubre CRUD completo de usuarios a través de los endpoints HTTP.
 */
const request    = require('supertest');
const app        = require('../app');
const sequelize  = require('../config/database');
const bcrypt     = require('bcrypt');
const { QueryTypes } = require('sequelize');

const BASE = '/wselectricos/rutausuario';
let idUsuarioCreadoTest;

function payloadCrearUsuario(sufijo) {
  return {
    objUsuario: {
      strnombres:          `Jest Usuario ${sufijo}`,
      strapellidos:        `Apellido ${sufijo}`,
      strcedula:           `jestcre${sufijo}000`,
      strcorreo1:          `jest_cre_${sufijo}@test.com`,
      strcelular1:         `099${sufijo}11111`,
      strtiposangre:       'A+',
      dtfechamodificacion: new Date().toISOString(),
      usuario_strnombre:   `jest_user_${sufijo}`,
      usuario_strclave:    `JestClave${sufijo}!`,
      roles: [{ idrol: 1 }],
    },
  };
}

afterAll(async () => {
  if (idUsuarioCreadoTest) {
    await sequelize.query('DELETE FROM tb_perfil  WHERE idusuario = ?', { replacements: [idUsuarioCreadoTest] });
    const rows = await sequelize.query(
      'SELECT usuario_idpersona FROM tb_usuario WHERE idusuario = ?',
      { replacements: [idUsuarioCreadoTest], type: QueryTypes.SELECT }
    );
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idUsuarioCreadoTest] });
    if (rows[0]?.usuario_idpersona) {
      await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [rows[0].usuario_idpersona] });
    }
  }
  await sequelize.close();
});

describe('GET /rutausuario/ListadoUsuarioTodos', () => {
  test('Devuelve success=true y un array de usuarios (seed contiene 8)', async () => {
    const res = await request(app).get(`${BASE}/ListadoUsuarioTodos/`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
    expect(res.body.datos.length).toBeGreaterThanOrEqual(1);
  });
});

describe('GET /rutausuario/ListadoUsuarioPersonaTodos', () => {
  test('Devuelve usuarios con datos de persona incluidos', async () => {
    const res = await request(app).get(`${BASE}/ListadoUsuarioPersonaTodos/`).expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.datos)).toBe(true);
  });
});

describe('POST /rutausuario/CrearUsuario', () => {
  test('Crear usuario con todos los datos válidos devuelve success=true', async () => {
    const res = await request(app)
      .post(`${BASE}/CrearUsuario`)
      .send(payloadCrearUsuario('c01'))
      .expect(200);
    expect(res.body.success).toBe(true);

    // Recuperar el id para tests posteriores y limpieza
    const rows = await sequelize.query(
      'SELECT idusuario FROM tb_usuario WHERE usuario_strnombre = ?',
      { replacements: ['jest_user_c01'], type: QueryTypes.SELECT }
    );
    idUsuarioCreadoTest = rows[0]?.idusuario;
    expect(idUsuarioCreadoTest).toBeTruthy();
  });

  test('Crear usuario sin nombre de usuario devuelve success=false', async () => {
    const payload = payloadCrearUsuario('c02');
    delete payload.objUsuario.usuario_strnombre;
    const res = await request(app)
      .post(`${BASE}/CrearUsuario`)
      .send(payload);
    expect(res.body.success).toBe(false);
  });

  test('Crear usuario sin contraseña devuelve success=false', async () => {
    const payload = payloadCrearUsuario('c03');
    delete payload.objUsuario.usuario_strclave;
    const res = await request(app)
      .post(`${BASE}/CrearUsuario`)
      .send(payload);
    expect(res.body.success).toBe(false);
  });
});

describe('GET /rutausuario/ObtenerUsuarioDadoId/:idUsuario', () => {
  test('ID existente devuelve el usuario correcto', async () => {
    if (!idUsuarioCreadoTest) return;
    const res = await request(app)
      .get(`${BASE}/ObtenerUsuarioDadoId/${idUsuarioCreadoTest}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.datos?.length).toBeGreaterThanOrEqual(1);
    expect(res.body.datos[0].idusuario).toBe(idUsuarioCreadoTest);
  });

  test('ID inexistente devuelve array vacío sin error 500', async () => {
    const res = await request(app).get(`${BASE}/ObtenerUsuarioDadoId/999999`).expect(200);
    expect(res.body.datos?.length ?? 0).toBe(0);
  });
});

describe('GET /rutausuario/RolesUsuario/:idUsuario', () => {
  test('Devuelve los roles asignados al usuario de prueba', async () => {
    if (!idUsuarioCreadoTest) return;
    const res = await request(app)
      .get(`${BASE}/RolesUsuario/${idUsuarioCreadoTest}`)
      .expect(200);
    expect(Array.isArray(res.body.roles)).toBe(true);
    expect(res.body.roles.length).toBeGreaterThanOrEqual(1);
  });
});

describe('GET /rutausuario/PerfilUsuario/:idusuario', () => {
  test('Devuelve el perfil completo con datos de persona', async () => {
    if (!idUsuarioCreadoTest) return;
    const res = await request(app)
      .get(`${BASE}/PerfilUsuario/${idUsuarioCreadoTest}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.dato).not.toBeNull();
  });
});

describe('PUT /rutausuario/ActualizarUsuarioEstado/:idUsuario/:blEstado', () => {
  test('Desactivar usuario actualiza blestado a 0', async () => {
    if (!idUsuarioCreadoTest) return;
    await request(app)
      .put(`${BASE}/ActualizarUsuarioEstado/${idUsuarioCreadoTest}/false`)
      .expect(200);
    const rows = await sequelize.query(
      'SELECT usuario_blestado FROM tb_usuario WHERE idusuario = ?',
      { replacements: [idUsuarioCreadoTest], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.usuario_blestado)).toBe(0);
  });

  test('Activar usuario actualiza blestado a 1', async () => {
    if (!idUsuarioCreadoTest) return;
    await request(app)
      .put(`${BASE}/ActualizarUsuarioEstado/${idUsuarioCreadoTest}/true`)
      .expect(200);
    const rows = await sequelize.query(
      'SELECT usuario_blestado FROM tb_usuario WHERE idusuario = ?',
      { replacements: [idUsuarioCreadoTest], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.usuario_blestado)).toBe(1);
  });
});

describe('POST /rutausuario/CambiarPassword', () => {
  test('Cambiar contraseña con clave actual correcta devuelve success=true', async () => {
    if (!idUsuarioCreadoTest) return;
    const res = await request(app)
      .post(`${BASE}/CambiarPassword`)
      .send({
        idusuario:     idUsuarioCreadoTest,
        passwordActual: 'JestClavec01!',
        passwordNueva:  'JestClaveNueva01!',
      })
      .expect(200);
    expect(res.body.success).toBe(true);
  });

  test('Cambiar contraseña con clave actual incorrecta devuelve success=false', async () => {
    if (!idUsuarioCreadoTest) return;
    const res = await request(app)
      .post(`${BASE}/CambiarPassword`)
      .send({
        idusuario:     idUsuarioCreadoTest,
        passwordActual: 'ClaveCompletamenteMal!!!',
        passwordNueva:  'NuevaContraseña99!',
      })
      .expect(200);
    expect(res.body.success).toBe(false);
    expect(res.body.mensaje).toMatch(/incorrecta|actual/i);
  });
});
