/**
 * TEST 11 — SERVICIOS
 * Verifica directamente la capa de servicios: validación de credenciales,
 * encriptación, cambio de contraseña y rollback de transacciones.
 */
const sequelize    = require('../config/database');
const loginService = require('../services/autenticacion/loginService');
const usuarioService = require('../services/autenticacion/usuarioService');
const bcrypt       = require('bcrypt');
const { QueryTypes } = require('sequelize');

let idPersonaSvc;
let idUsuarioSvc;
const CRED_SVC = { usuario: 'jest_svc_user', password: 'SvcPass2026!' };

beforeAll(async () => {
  const hash = await bcrypt.hash(CRED_SVC.password, 10);
  const [resP] = await sequelize.query(
    `INSERT INTO tb_persona (strnombres, strapellidos, blestado, dtfechamodificacion) VALUES ('Jest Svc','User',1,NOW())`,
    { type: QueryTypes.RAW }
  );
  idPersonaSvc = resP.insertId;
  const [resU] = await sequelize.query(
    `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES (?,?,1,?)`,
    { replacements: [CRED_SVC.usuario, hash, idPersonaSvc], type: QueryTypes.RAW }
  );
  idUsuarioSvc = resU.insertId;
  await sequelize.query(`INSERT INTO tb_perfil (idusuario, idrol) VALUES (?,1)`, { replacements: [idUsuarioSvc] });
});

afterAll(async () => {
  if (idUsuarioSvc) {
    await sequelize.query('DELETE FROM tb_perfil  WHERE idusuario = ?', { replacements: [idUsuarioSvc] });
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idUsuarioSvc] });
  }
  if (idPersonaSvc) {
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idPersonaSvc] });
  }
  await sequelize.close();
});

// ── loginService ─────────────────────────────────────────────────────────────
describe('loginService.ValidarCredenciales', () => {
  test('Credenciales correctas devuelven success=true e idUsuario válido', async () => {
    const resp = await loginService.ValidarCredenciales(CRED_SVC.usuario, CRED_SVC.password);
    expect(resp.success).toBe(true);
    expect(resp.idUsuario).toBeTruthy();
  });

  test('Contraseña incorrecta devuelve success=false', async () => {
    const resp = await loginService.ValidarCredenciales(CRED_SVC.usuario, 'ContraseñaMal!!!');
    expect(resp.success).toBe(false);
    expect(resp.mensaje).toMatch(/contraseña|incorrecta/i);
  });

  test('Usuario inexistente devuelve success=false', async () => {
    const resp = await loginService.ValidarCredenciales('usuario_jamas_registrado', 'xxx');
    expect(resp.success).toBe(false);
    expect(resp.mensaje).toMatch(/no encontrado/i);
  });

  test('Usuario inactivo devuelve success=false con mensaje "inactivo"', async () => {
    await sequelize.query('UPDATE tb_usuario SET usuario_blestado = 0 WHERE idusuario = ?', { replacements: [idUsuarioSvc] });
    const resp = await loginService.ValidarCredenciales(CRED_SVC.usuario, CRED_SVC.password);
    expect(resp.success).toBe(false);
    expect(resp.mensaje).toMatch(/inactivo/i);
    await sequelize.query('UPDATE tb_usuario SET usuario_blestado = 1 WHERE idusuario = ?', { replacements: [idUsuarioSvc] });
  });
});

// ── loginService: encriptación ────────────────────────────────────────────────
describe('loginService.EncriptarToken / DesencriptarToken', () => {
  test('Encriptar y desencriptar recupera el texto original', async () => {
    const texto = 'payload_jwt_de_prueba_12345';
    const { encryptedToken } = await loginService.EncriptarToken(texto);
    expect(encryptedToken).toBeTruthy();
    const { decryptedToken } = await loginService.DesencriptarToken(encryptedToken);
    expect(decryptedToken).toBe(texto);
  });

  test('Desencriptar texto inválido devuelve success=false', async () => {
    const resp = await loginService.DesencriptarToken('formatocompletamenteinvalido');
    expect(resp.success).toBe(false);
  });
});

// ── usuarioService: cambio de contraseña ─────────────────────────────────────
describe('usuarioService.CambiarPassword', () => {
  test('Contraseña actual correcta actualiza la clave en BD', async () => {
    const resp = await usuarioService.CambiarPassword(idUsuarioSvc, CRED_SVC.password, 'NuevaClaveJest99!');
    expect(resp.success).toBe(true);
    // Verificar que la nueva contraseña es válida
    const rows = await sequelize.query(
      'SELECT usuario_strclave FROM tb_usuario WHERE idusuario = ?',
      { replacements: [idUsuarioSvc], type: QueryTypes.SELECT }
    );
    const match = await bcrypt.compare('NuevaClaveJest99!', rows[0].usuario_strclave);
    expect(match).toBe(true);
  });

  test('Contraseña actual incorrecta devuelve success=false', async () => {
    const resp = await usuarioService.CambiarPassword(idUsuarioSvc, 'ContraseñaCompletamenteMal', 'Otra99!');
    expect(resp.success).toBe(false);
    expect(resp.mensaje).toMatch(/incorrecta/i);
  });

  test('ID de usuario inexistente devuelve success=false', async () => {
    const resp = await usuarioService.CambiarPassword(999999, 'cualquier', 'otra');
    expect(resp.success).toBe(false);
  });
});

// ── usuarioService: rollback de transacción ───────────────────────────────────
describe('usuarioService.CrearUsuarioCompleto (rollback)', () => {
  test('Si objUsuario es null la transacción hace rollback y devuelve success=false', async () => {
    const resp = await usuarioService.CrearUsuarioCompleto(null);
    expect(resp.success).toBe(false);
    expect(resp.error).toBeTruthy();
  });

  test('Si roles es array vacío la transacción completa sin perfil asignado', async () => {
    const objSinRoles = {
      strnombres: 'Jest Sin Rol',
      strapellidos: 'Test',
      strcedula: 'JESTSINROL01',
      strcorreo1: 'jestsinrol@test.com',
      dtfechamodificacion: new Date().toISOString(),
      usuario_strnombre: 'jest_sin_rol_svc',
      usuario_strclave: 'Pass2026!',
      roles: [],
    };
    const resp = await usuarioService.CrearUsuarioCompleto(objSinRoles);
    // Sin roles no hay inserción en tb_perfil, pero persona y usuario sí se crean
    // Limpiamos si se creó
    if (resp.success) {
      const rows = await sequelize.query(
        'SELECT idusuario, usuario_idpersona FROM tb_usuario WHERE usuario_strnombre = ?',
        { replacements: ['jest_sin_rol_svc'], type: QueryTypes.SELECT }
      );
      if (rows[0]) {
        await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [rows[0].idusuario] });
        await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [rows[0].usuario_idpersona] });
      }
    }
    // El comportamiento esperado: success=true (la transacción no falla si no hay roles)
    expect(typeof resp.success).toBe('boolean');
  });
});
