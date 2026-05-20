/**
 * TEST 3 — AUTENTICACIÓN
 * Cubre: login web, login app, encriptación de token,
 * y comportamiento del authMiddleware como unidad.
 */
const request  = require('supertest');
const app      = require('../app');
const sequelize = require('../config/database');
const bcrypt   = require('bcrypt');
const { QueryTypes } = require('sequelize');
const { createTestToken, createExpiredToken } = require('./helpers/createTestToken');
const authenticateToken = require('../rutas/autenticacion/authMiddleware');

const BASE = '/wselectricos';

// Usuario de prueba creado con contraseña conocida
let idPersonaAuth;
let idUsuarioAuth;
const CRED_AUTH = { usuario: 'jest_auth_user', password: 'AuthTest2026!' };

beforeAll(async () => {
  const hash = await bcrypt.hash(CRED_AUTH.password, 10);
  // Persona
  const [resPersona] = await sequelize.query(
    `INSERT INTO tb_persona (strnombres, strapellidos, strcedula, strcorreo1, blestado, dtfechamodificacion)
     VALUES ('Jest', 'Auth', 'jestauth00001', 'jest_auth@test.com', 1, NOW())`,
    { type: QueryTypes.RAW }
  );
  idPersonaAuth = resPersona.insertId;
  // Usuario
  const [resUsuario] = await sequelize.query(
    `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona)
     VALUES (?, ?, 1, ?)`,
    { replacements: [CRED_AUTH.usuario, hash, idPersonaAuth], type: QueryTypes.RAW }
  );
  idUsuarioAuth = resUsuario.insertId;
  // Perfil con rol Administrador (idrol=1)
  await sequelize.query(
    `INSERT INTO tb_perfil (idusuario, idrol, blestado) VALUES (?, 1, 1)`,
    { replacements: [idUsuarioAuth], type: QueryTypes.RAW }
  );
});

afterAll(async () => {
  if (idUsuarioAuth) {
    await sequelize.query('DELETE FROM tb_perfil  WHERE idusuario = ?', { replacements: [idUsuarioAuth] });
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idUsuarioAuth] });
  }
  if (idPersonaAuth) {
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idPersonaAuth] });
  }
  await sequelize.close();
});

// ── Login web ────────────────────────────────────────────────────────────────
describe('GET /wselectricos/rutalogin/Login (web)', () => {
  test('Login con credenciales correctas devuelve success=true y un idUsuario', async () => {
    const res = await request(app)
      .get(`${BASE}/rutalogin/Login/${CRED_AUTH.usuario}/${CRED_AUTH.password}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.idUsuario).toBeTruthy();
  });

  test('Login con contraseña incorrecta devuelve success=false', async () => {
    const res = await request(app)
      .get(`${BASE}/rutalogin/Login/${CRED_AUTH.usuario}/ContraseñaMal999`)
      .expect(200);
    expect(res.body.success).toBe(false);
    expect(res.body.mensaje).toMatch(/contraseña|incorrecta/i);
  });

  test('Login con usuario inexistente devuelve success=false', async () => {
    const res = await request(app)
      .get(`${BASE}/rutalogin/Login/usuarionuncaregistrado/pass123`)
      .expect(200);
    expect(res.body.success).toBe(false);
    expect(res.body.mensaje).toMatch(/no encontrado|inexistente/i);
  });

  test('Login con usuario inactivo devuelve success=false', async () => {
    // Desactivar el usuario temporalmente
    await sequelize.query('UPDATE tb_usuario SET usuario_blestado = 0 WHERE idusuario = ?', { replacements: [idUsuarioAuth] });
    const res = await request(app)
      .get(`${BASE}/rutalogin/Login/${CRED_AUTH.usuario}/${CRED_AUTH.password}`)
      .expect(200);
    expect(res.body.success).toBe(false);
    expect(res.body.mensaje).toMatch(/inactivo/i);
    // Reactivar
    await sequelize.query('UPDATE tb_usuario SET usuario_blestado = 1 WHERE idusuario = ?', { replacements: [idUsuarioAuth] });
  });
});

// ── Login app ────────────────────────────────────────────────────────────────
describe('GET /wselectricos/rutalogin/LoginApp', () => {
  test('LoginApp con tipo "web" y rol Admin devuelve success=true y array de roles', async () => {
    const res = await request(app)
      .get(`${BASE}/rutalogin/LoginApp/${CRED_AUTH.usuario}/${CRED_AUTH.password}/web`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.roles)).toBe(true);
    expect(res.body.idUsuario).toBeTruthy();
  });

  test('LoginApp con tipo "web" y rol Tecnico devuelve sinPermiso=true', async () => {
    // Crear usuario con rol Tecnico (idrol=2)
    const hash = await bcrypt.hash('TecnicoPass99!', 10);
    const [resP] = await sequelize.query(
      `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest','Tec',1,NOW())`,
      { type: QueryTypes.RAW }
    );
    const idpTec = resP.insertId;
    const [resU] = await sequelize.query(
      `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_tec_web',?,1,?)`,
      { replacements: [hash, idpTec], type: QueryTypes.RAW }
    );
    const idTec = resU.insertId;
    await sequelize.query(`INSERT INTO tb_perfil (idusuario, idrol) VALUES (?,2)`, { replacements: [idTec] });

    const res = await request(app)
      .get(`${BASE}/rutalogin/LoginApp/jest_tec_web/TecnicoPass99!/web`)
      .expect(200);

    // Cleanup
    await sequelize.query('DELETE FROM tb_perfil  WHERE idusuario = ?', { replacements: [idTec] });
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idTec] });
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idpTec] });

    // El tecnico sí puede entrar al móvil pero no a la web
    expect(res.body.sinPermiso).toBe(true);
  });

  test('LoginApp con tipo "movil" y rol Tecnico devuelve success=true', async () => {
    const hash = await bcrypt.hash('TecMovilPass99!', 10);
    const [resP] = await sequelize.query(
      `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest','TecMovil',1,NOW())`,
      { type: QueryTypes.RAW }
    );
    const idpM = resP.insertId;
    const [resU] = await sequelize.query(
      `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_tec_movil',?,1,?)`,
      { replacements: [hash, idpM], type: QueryTypes.RAW }
    );
    const idM = resU.insertId;
    await sequelize.query(`INSERT INTO tb_perfil (idusuario, idrol) VALUES (?,2)`, { replacements: [idM] });

    const res = await request(app)
      .get(`${BASE}/rutalogin/LoginApp/jest_tec_movil/TecMovilPass99!/movil`)
      .expect(200);

    await sequelize.query('DELETE FROM tb_perfil  WHERE idusuario = ?', { replacements: [idM] });
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idM] });
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idpM] });

    expect(res.body.success).toBe(true);
    expect(res.body.sinPermiso).toBeFalsy();
  });
});

// ── Encriptación de token ─────────────────────────────────────────────────────
describe('GET /wselectricos/rutalogin/EncriptarToken y DesencriptarToken', () => {
  const textoOriginal = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test';

  test('Encriptar un texto devuelve success=true y encryptedToken', async () => {
    const res = await request(app)
      .get(`${BASE}/rutalogin/EncriptarToken/${encodeURIComponent(textoOriginal)}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.encryptedToken).toBeTruthy();
    expect(res.body.encryptedToken).toContain(':'); // formato iv:tag:encrypted
  });

  test('Encriptar y luego desencriptar recupera el texto original', async () => {
    const resEnc = await request(app)
      .get(`${BASE}/rutalogin/EncriptarToken/${encodeURIComponent(textoOriginal)}`)
      .expect(200);
    const tokenEncriptado = encodeURIComponent(resEnc.body.encryptedToken);

    const resDec = await request(app)
      .get(`${BASE}/rutalogin/DesencriptarToken/${tokenEncriptado}`)
      .expect(200);
    expect(resDec.body.success).toBe(true);
    expect(resDec.body.decryptedToken).toBe(textoOriginal);
  });

  test('Desencriptar un token con formato inválido devuelve success=false', async () => {
    const res = await request(app)
      .get(`${BASE}/rutalogin/DesencriptarToken/token_completamente_invalido`)
      .expect(200);
    expect(res.body.success).toBe(false);
  });
});

// ── authMiddleware como unidad ────────────────────────────────────────────────
describe('authMiddleware (unit test)', () => {
  function mockReqRes(token) {
    const req = { header: () => token };
    const res = {
      _status: null,
      _body:   null,
      status(s) { this._status = s; return this; },
      json(b)   { this._body   = b; return this; },
    };
    return { req, res };
  }

  test('Sin token devuelve 401 con mensaje de cabecera', () => {
    const { req, res } = mockReqRes(undefined);
    const next = jest.fn();
    authenticateToken(req, res, next);
    expect(res._status).toBe(401);
    expect(res._body.success).toBe(false);
    expect(next).not.toHaveBeenCalled();
  });

  test('Token válido llama a next() y adjunta decoded en req.user', () => {
    const token = createTestToken({ idusuario: 42, rol: 'Administrador' });
    const { req, res } = mockReqRes(`Bearer ${token}`);
    const next = jest.fn();
    authenticateToken(req, res, next);
    // next puede ser async; esperamos un tick
    return new Promise(resolve => setImmediate(() => {
      expect(next).toHaveBeenCalled();
      resolve();
    }));
  });

  test('Token expirado devuelve 401 con mensaje "Token Expirado"', () => {
    const expired = createExpiredToken({ idusuario: 1 });
    const { req, res } = mockReqRes(`Bearer ${expired}`);
    const next = jest.fn();
    authenticateToken(req, res, next);
    return new Promise(resolve => setImmediate(() => {
      expect(res._status).toBe(401);
      expect(res._body.error).toMatch(/expirado/i);
      resolve();
    }));
  });

  test('Token malformado devuelve 401 con mensaje "Token Inválido"', () => {
    const { req, res } = mockReqRes('Bearer esto.no.es.un.jwt.valido.xxx');
    const next = jest.fn();
    authenticateToken(req, res, next);
    return new Promise(resolve => setImmediate(() => {
      expect(res._status).toBe(401);
      expect(res._body.error).toMatch(/inválido/i);
      resolve();
    }));
  });
});
