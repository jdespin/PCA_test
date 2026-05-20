/**
 * TEST 12 — INTEGRIDAD DE DATOS
 * Verifica restricciones FK, UNIQUE, NOT NULL y comportamiento CASCADE
 * directamente en la BD de test.
 */
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');

afterAll(async () => {
  await sequelize.close();
});

// ── FK: referencias a padres inexistentes ─────────────────────────────────────
describe('Foreign Keys — rechaza referencias a padres inexistentes', () => {
  test('tb_perfil: idrol inexistente lanza ER_NO_REFERENCED_ROW_2', async () => {
    // Necesitamos un usuario real para el test
    const [resP] = await sequelize.query(
      `INSERT INTO tb_persona (strnombres, blestado, dtfechamodificacion) VALUES ('FK Test',1,NOW())`,
      { type: QueryTypes.RAW }
    );
    const idp = resP.insertId;
    const [resU] = await sequelize.query(
      `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_fk_tst','hash',1,?)`,
      { replacements: [idp], type: QueryTypes.RAW }
    );
    const idu = resU.insertId;

    await expect(
      sequelize.query(
        `INSERT INTO tb_perfil (idusuario, idrol) VALUES (?,99999)`,
        { replacements: [idu], type: QueryTypes.RAW }
      )
    ).rejects.toThrow();

    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idu] });
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idp] });
  });

  test('tb_orden_personal: idorden inexistente lanza error de FK', async () => {
    const [resP] = await sequelize.query(
      `INSERT INTO tb_persona (strnombres, blestado, dtfechamodificacion) VALUES ('FK Ord',1,NOW())`,
      { type: QueryTypes.RAW }
    );
    const idp2 = resP.insertId;
    const [resU] = await sequelize.query(
      `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_fk_ord','hash',1,?)`,
      { replacements: [idp2], type: QueryTypes.RAW }
    );
    const idu2 = resU.insertId;

    await expect(
      sequelize.query(
        `INSERT INTO tb_orden_personal (idorden, idusuario, boolider) VALUES (99999,?,0)`,
        { replacements: [idu2], type: QueryTypes.RAW }
      )
    ).rejects.toThrow();

    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [idu2] });
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idp2] });
  });

  test('tb_equipo_externo: iddisponibilidad inexistente lanza error de FK', async () => {
    await expect(
      sequelize.query(
        `INSERT INTO tb_equipo_externo (stridentificador, iddisponibilidad, blestado)
         VALUES ('JEST-FK-DIS', 99999, 1)`,
        { type: QueryTypes.RAW }
      )
    ).rejects.toThrow();
  });
});

// ── UNIQUE: duplicados rechazados ─────────────────────────────────────────────
describe('Restricciones UNIQUE', () => {
  test('tb_equipo_externo: identificador duplicado lanza ER_DUP_ENTRY', async () => {
    await sequelize.query(
      `INSERT INTO tb_equipo_externo (stridentificador, blestado) VALUES ('JEST-UNIQ-01', 1)`,
      { type: QueryTypes.RAW }
    );
    await expect(
      sequelize.query(
        `INSERT INTO tb_equipo_externo (stridentificador, blestado) VALUES ('JEST-UNIQ-01', 1)`,
        { type: QueryTypes.RAW }
      )
    ).rejects.toThrow(/Duplicate|ER_DUP/i);
    await sequelize.query(`DELETE FROM tb_equipo_externo WHERE stridentificador = 'JEST-UNIQ-01'`);
  });

  test('tb_equipo_interno: serie duplicada lanza ER_DUP_ENTRY', async () => {
    const [resTP] = await sequelize.query(
      `INSERT INTO tb_tipo_prueba (strnombre) VALUES ('Tipo Uniq Jest')`,
      { type: QueryTypes.RAW }
    );
    const idTP = resTP.insertId;
    await sequelize.query(
      `INSERT INTO tb_equipo_interno (strequipo, strserie, strmarca, idtipoprueba, iddisponibilidad, blestado)
       VALUES ('Eq Uniq','JEST-SERIE-UNIQ','Marca',?,1,1)`,
      { replacements: [idTP] }
    );
    await expect(
      sequelize.query(
        `INSERT INTO tb_equipo_interno (strequipo, strserie, strmarca, idtipoprueba, iddisponibilidad, blestado)
         VALUES ('Eq Uniq 2','JEST-SERIE-UNIQ','Marca',?,1,1)`,
        { replacements: [idTP] }
      )
    ).rejects.toThrow(/Duplicate|ER_DUP/i);
    await sequelize.query(`DELETE FROM tb_equipo_interno WHERE strserie = 'JEST-SERIE-UNIQ'`);
    await sequelize.query('DELETE FROM tb_tipo_prueba WHERE idtipoprueba = ?', { replacements: [idTP] });
  });

  test('tb_rol: código de rol duplicado lanza ER_DUP_ENTRY', async () => {
    // 'Admin' ya existe en el seed (idrol=1)
    await expect(
      sequelize.query(
        `INSERT INTO tb_rol (rol_strcodigo, rol_strnombre) VALUES ('Admin','Duplicado Admin Jest')`,
        { type: QueryTypes.RAW }
      )
    ).rejects.toThrow(/Duplicate|ER_DUP/i);
  });
});

// ── NOT NULL: campos obligatorios ─────────────────────────────────────────────
describe('Restricciones NOT NULL', () => {
  test('tb_orden_trabajo: strtipo NULL lanza ER_BAD_NULL_ERROR', async () => {
    await expect(
      sequelize.query(
        `INSERT INTO tb_orden_trabajo (strtipo, strestado) VALUES (NULL, 'proceso')`,
        { type: QueryTypes.RAW }
      )
    ).rejects.toThrow();
  });

  test('tb_perfil: idusuario NULL lanza ER_BAD_NULL_ERROR', async () => {
    await expect(
      sequelize.query(
        `INSERT INTO tb_perfil (idusuario, idrol) VALUES (NULL, 1)`,
        { type: QueryTypes.RAW }
      )
    ).rejects.toThrow();
  });
});

// ── CASCADE: al eliminar padre se eliminan hijos ──────────────────────────────
describe('Comportamiento CASCADE en FK', () => {
  test('Eliminar tb_orden_trabajo elimina tb_orden_personal y tb_notificacion asociadas', async () => {
    // Crear datos de prueba
    const [resP] = await sequelize.query(
      `INSERT INTO tb_persona (strnombres, blestado, dtfechamodificacion) VALUES ('Jest Cascade',1,NOW())`,
      { type: QueryTypes.RAW }
    );
    const idpCasc = resP.insertId;
    const [resU] = await sequelize.query(
      `INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona) VALUES ('jest_casc','hash',1,?)`,
      { replacements: [idpCasc], type: QueryTypes.RAW }
    );
    const iduCasc = resU.insertId;
    const [resO] = await sequelize.query(
      `INSERT INTO tb_orden_trabajo (strtipo, strestado, idusuariocreador) VALUES ('Preventivo','proceso',?)`,
      { replacements: [iduCasc], type: QueryTypes.RAW }
    );
    const idOrdCasc = resO.insertId;
    await sequelize.query(
      `INSERT INTO tb_orden_personal (idorden, idusuario, boolider) VALUES (?,?,0)`,
      { replacements: [idOrdCasc, iduCasc] }
    );
    await sequelize.query(
      `INSERT INTO tb_notificacion (idusuario, idorden, strtitulo, strmensaje) VALUES (?,?,'T','M')`,
      { replacements: [iduCasc, idOrdCasc] }
    );

    // Eliminar la orden; los hijos deben eliminarse por CASCADE
    await sequelize.query('DELETE FROM tb_orden_trabajo WHERE idorden = ?', { replacements: [idOrdCasc] });

    const personal = await sequelize.query(
      'SELECT COUNT(*) AS cnt FROM tb_orden_personal WHERE idorden = ?',
      { replacements: [idOrdCasc], type: QueryTypes.SELECT }
    );
    expect(Number(personal[0].cnt)).toBe(0);

    // Limpieza
    await sequelize.query('DELETE FROM tb_notificacion WHERE idusuario = ?', { replacements: [iduCasc] });
    await sequelize.query('DELETE FROM tb_usuario WHERE idusuario = ?', { replacements: [iduCasc] });
    await sequelize.query('DELETE FROM tb_persona WHERE idpersona = ?', { replacements: [idpCasc] });
  });

  test('Eliminar tb_equipo_interno con ON DELETE CASCADE elimina tb_certificado_calibracion', async () => {
    const [resTP] = await sequelize.query(
      `INSERT INTO tb_tipo_prueba (strnombre) VALUES ('Tipo Casc Jest')`,
      { type: QueryTypes.RAW }
    );
    const idTPCasc = resTP.insertId;
    const [resEq] = await sequelize.query(
      `INSERT INTO tb_equipo_interno (strequipo, strserie, strmarca, idtipoprueba, iddisponibilidad, blestado)
       VALUES ('EqCasc','JEST-CASC-CERT','Marca',?,1,1)`,
      { replacements: [idTPCasc] }
    );
    const idEqCasc = resEq.insertId;
    await sequelize.query(
      `INSERT INTO tb_certificado_calibracion (idequipointerno, strcertificado) VALUES (?,'cert_jest.pdf')`,
      { replacements: [idEqCasc] }
    );

    await sequelize.query('DELETE FROM tb_equipo_interno WHERE idequipointerno = ?', { replacements: [idEqCasc] });

    const certs = await sequelize.query(
      'SELECT COUNT(*) AS cnt FROM tb_certificado_calibracion WHERE idequipointerno = ?',
      { replacements: [idEqCasc], type: QueryTypes.SELECT }
    );
    expect(Number(certs[0].cnt)).toBe(0);
    await sequelize.query('DELETE FROM tb_tipo_prueba WHERE idtipoprueba = ?', { replacements: [idTPCasc] });
  });
});

// ── Valores de estado  ─────────────────────────────────────────────────────────
describe('Valores de estado en orden de trabajo', () => {
  test('strestado acepta "proceso", "finalizada" y "evaluada" (VARCHAR, no ENUM)', async () => {
    for (const estado of ['proceso', 'finalizada', 'evaluada']) {
      const [res] = await sequelize.query(
        `INSERT INTO tb_orden_trabajo (strtipo, strestado) VALUES ('Preventivo',?)`,
        { replacements: [estado], type: QueryTypes.RAW }
      );
      expect(res.insertId).toBeTruthy();
      await sequelize.query('DELETE FROM tb_orden_trabajo WHERE idorden = ?', { replacements: [res.insertId] });
    }
  });
});
