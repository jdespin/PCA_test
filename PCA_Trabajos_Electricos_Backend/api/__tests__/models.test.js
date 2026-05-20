/**
 * TEST 2 — MODELOS (operaciones raw SQL directas a través de los repositorios)
 * Verifica CRUD básico para las entidades principales del sistema.
 */
const sequelize             = require('../config/database');
const personaRepository     = require('../repository/persona/personaRepository');
const usuarioRepository     = require('../repository/autenticacion/usuarioRepository');
const rolRepository         = require('../repository/autenticacion/rolRepository');
const equipoExternoRepository = require('../repository/admin/equipoExternoRepository');
const { personaTest }       = require('./helpers/testData');
const { iniciarTransaccion, commitTransaccion, rollbackTransaccion } = require('../procesos/transacciones');

// IDs creados en beforeAll para usar en los tests
let idPersonaTest;
let idUsuarioTest;

afterAll(async () => {
  await sequelize.close();
});

// ── tb_persona ──────────────────────────────────────────────────────────────
describe('Modelo tb_persona', () => {
  afterAll(async () => {
    if (idPersonaTest) {
      await sequelize.query('DELETE FROM tb_usuario WHERE usuario_idpersona = ?', { replacements: [idPersonaTest] });
      await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idPersonaTest] });
    }
  });

  test('Insertar persona con datos válidos devuelve insertId', async () => {
    const client = await iniciarTransaccion();
    try {
      const resp = await personaRepository.IngresarPersona(client, personaTest('m01'));
      await commitTransaccion(client);
      expect(resp.insertId).toBeTruthy();
      idPersonaTest = resp.insertId;
    } catch (e) {
      await rollbackTransaccion(client);
      throw e;
    }
  });

  test('Leer personas devuelve array con al menos la persona creada', async () => {
    const resp = await personaRepository.ListadoPersonaTodos();
    expect(Array.isArray(resp.data)).toBe(true);
    const encontrada = resp.data.find(p => p.idpersona === idPersonaTest);
    expect(encontrada).toBeTruthy();
  });

  test('Buscar persona por cédula devuelve la persona correcta', async () => {
    const resp = await personaRepository.EncontrarPersonaDadoCedula('jestm01000000');
    expect(resp.data?.length).toBeGreaterThanOrEqual(1);
    expect(resp.data[0].cedula ?? resp.data[0].strcedula).toBe('jestm01000000');
  });

  test('Buscar persona con cédula inexistente devuelve array vacío', async () => {
    const resp = await personaRepository.EncontrarPersonaDadoCedula('INEXISTENTE999999');
    expect(resp.data?.length ?? 0).toBe(0);
  });

  test('Actualizar persona modifica los datos correctamente', async () => {
    const client = await iniciarTransaccion();
    try {
      await personaRepository.ActualizarPersona(client, {
        ...personaTest('m01'),
        idpersona: idPersonaTest,
        strnombres: 'Nombre Actualizado Jest',
        dtfechamodificacion: new Date().toISOString(),
      });
      await commitTransaccion(client);
    } catch (e) {
      await rollbackTransaccion(client);
      throw e;
    }
    // Verificar el cambio leyendo directamente
    const { QueryTypes } = require('sequelize');
    const rows = await sequelize.query(
      'SELECT strnombres FROM tb_persona WHERE idpersona = ?',
      { replacements: [idPersonaTest], type: QueryTypes.SELECT }
    );
    expect(rows[0]?.strnombres).toBe('Nombre Actualizado Jest');
  });

  test('Actualizar estado de persona cambia blestado', async () => {
    await personaRepository.ActualizarPersonaEstado(idPersonaTest, false);
    const { QueryTypes } = require('sequelize');
    const rows = await sequelize.query(
      'SELECT blestado FROM tb_persona WHERE idpersona = ?',
      { replacements: [idPersonaTest], type: QueryTypes.SELECT }
    );
    expect(Number(rows[0]?.blestado)).toBe(0);
  });
});

// ── tb_rol ───────────────────────────────────────────────────────────────────
describe('Modelo tb_rol (seed data)', () => {
  test('ListadoRolTodos devuelve los 3 roles del seed', async () => {
    const resp = await rolRepository.ListadoRolTodos();
    expect(Array.isArray(resp.data)).toBe(true);
    expect(resp.data.length).toBeGreaterThanOrEqual(3);
  });

  test('ListadoRolActivos devuelve solo roles con blestado=1', async () => {
    const resp = await rolRepository.ListadoRolActivos();
    expect(Array.isArray(resp.data)).toBe(true);
    resp.data.forEach(r => expect(Number(r.rol_blestado)).toBe(1));
  });

  test('ObtenerPorId con idrol=1 devuelve el rol Administrador', async () => {
    const resp = await rolRepository.ObtenerPorId(1);
    expect(resp.data?.length).toBeGreaterThanOrEqual(1);
    expect(resp.data[0].rol_strnombre?.toLowerCase()).toContain('admin');
  });
});

// ── tb_usuario ───────────────────────────────────────────────────────────────
describe('Modelo tb_usuario', () => {
  let idPersonaParaUsuario;

  beforeAll(async () => {
    const client = await iniciarTransaccion();
    try {
      const resp = await personaRepository.IngresarPersona(client, personaTest('m02'));
      await commitTransaccion(client);
      idPersonaParaUsuario = resp.insertId;
    } catch (e) {
      await rollbackTransaccion(client);
      throw e;
    }
  });

  afterAll(async () => {
    if (idUsuarioTest) {
      await sequelize.query('DELETE FROM tb_perfil  WHERE idusuario = ?', { replacements: [idUsuarioTest] });
      await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idUsuarioTest] });
    }
    if (idPersonaParaUsuario) {
      await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idPersonaParaUsuario] });
    }
  });

  test('InsertarUsuario dentro de una transacción devuelve insertId', async () => {
    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash('TestPassword99!', 10);
    const client = await iniciarTransaccion();
    try {
      const resp = await usuarioRepository.InsertarUsuario(client, 'jest_modelo_user', hash, idPersonaParaUsuario);
      await commitTransaccion(client);
      expect(resp.insertId).toBeTruthy();
      idUsuarioTest = resp.insertId;
    } catch (e) {
      await rollbackTransaccion(client);
      throw e;
    }
  });

  test('ObtenerPorId devuelve el usuario recién creado', async () => {
    const resp = await usuarioRepository.ObtenerPorId(idUsuarioTest);
    expect(resp.data?.length).toBeGreaterThanOrEqual(1);
    expect(resp.data[0].idusuario).toBe(idUsuarioTest);
  });

  test('ObtenerPorNombre devuelve el usuario por nombre', async () => {
    const resp = await usuarioRepository.ObtenerPorNombre('jest_modelo_user');
    expect(resp.data?.length).toBeGreaterThanOrEqual(1);
  });

  test('ActualizarEstado desactiva el usuario', async () => {
    await usuarioRepository.ActualizarEstado(idUsuarioTest, false);
    const resp = await usuarioRepository.ObtenerPorId(idUsuarioTest);
    expect(Number(resp.data[0].usuario_blestado)).toBe(0);
  });
});

// ── tb_equipo_externo ────────────────────────────────────────────────────────
describe('Modelo tb_equipo_externo', () => {
  let idEquipoTest;

  afterAll(async () => {
    if (idEquipoTest) {
      await sequelize.query('DELETE FROM tb_equipo_externo WHERE idequipoext = ?', { replacements: [idEquipoTest] });
    }
  });

  test('IngresarEquipoExterno sin transacción devuelve success=true', async () => {
    const { equipoExternoTest } = require('./helpers/testData');
    const resp = await equipoExternoRepository.IngresarEquipoExterno(null, equipoExternoTest('m01'));
    expect(resp.success).not.toBe(false);
    // Recuperar el id insertado
    const { QueryTypes } = require('sequelize');
    const rows = await sequelize.query(
      'SELECT idequipoext FROM tb_equipo_externo WHERE stridentificador = ?',
      { replacements: ['JEST-EXT-m01'], type: QueryTypes.SELECT }
    );
    idEquipoTest = rows[0]?.idequipoext;
    expect(idEquipoTest).toBeTruthy();
  });

  test('ListadoEquiposExternos devuelve el equipo recién creado', async () => {
    const resp = await equipoExternoRepository.ListadoEquiposExternos();
    const encontrado = resp.data?.find(e => e.stridentificador === 'JEST-EXT-m01');
    expect(encontrado).toBeTruthy();
  });

  test('EquipoExternoIdentificador devuelve el equipo por identificador', async () => {
    const resp = await equipoExternoRepository.EquipoExternoIdentificador('JEST-EXT-m01');
    expect(resp.data?.length).toBeGreaterThanOrEqual(1);
    expect(resp.data[0].stridentificador).toBe('JEST-EXT-m01');
  });
});
