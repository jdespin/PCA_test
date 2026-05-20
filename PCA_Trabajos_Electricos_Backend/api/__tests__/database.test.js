/**
 * TEST 1 — CONEXIÓN A BASE DE DATOS
 * Verifica que Sequelize se conecta correctamente a la BD de test
 * y que todas las tablas del schema existen.
 */
const sequelize = require('../config/database');
const { QueryTypes } = require('sequelize');

const TABLAS_ESPERADAS = [
  'tb_persona', 'tb_persona_foto', 'tb_rol', 'tb_usuario', 'tb_perfil',
  'tb_tipo_prueba', 'tb_tipo_equipo', 'tb_disponibilidad',
  'tb_equipo_interno', 'tb_equipo_externo', 'tb_certificado_calibracion',
  'tb_uso_equipo', 'tb_turno', 'tb_tecnico_turno', 'tb_orden_trabajo',
  'tb_orden_personal', 'tb_foto_equipo', 'tb_notificacion',
  'tb_reporte_equipo', 'tb_reporte_orden',
];

afterAll(async () => {
  await sequelize.close();
});

describe('Conexión a la base de datos', () => {
  test('Sequelize autentica correctamente con la BD de test', async () => {
    await expect(sequelize.authenticate()).resolves.not.toThrow();
  });

  test('La BD activa es la BD de test (no producción)', async () => {
    const [rows] = await sequelize.query('SELECT DATABASE() AS db', { type: QueryTypes.SELECT });
    const dbActual = rows?.db ?? rows?.['DATABASE()'];
    const testDb = process.env.DB_NAME;
    expect(dbActual).toBe(testDb);
  });
});

describe('Existencia de tablas del schema', () => {
  test.each(TABLAS_ESPERADAS)(
    'La tabla %s existe en la BD de test',
    async (tabla) => {
      const rows = await sequelize.query(
        `SELECT TABLE_NAME FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
        { replacements: [tabla], type: QueryTypes.SELECT }
      );
      expect(rows.length).toBe(1);
    }
  );

  test('El schema completo tiene exactamente 20 tablas', async () => {
    const rows = await sequelize.query(
      `SELECT COUNT(*) AS total FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'`,
      { type: QueryTypes.SELECT }
    );
    const total = rows[0]?.total ?? rows[0]?.['COUNT(*)'];
    expect(Number(total)).toBe(20);
  });
});

describe('Datos de referencia (seed)', () => {
  test('tb_rol tiene 3 roles cargados desde el seed', async () => {
    const rows = await sequelize.query('SELECT COUNT(*) AS cnt FROM tb_rol', { type: QueryTypes.SELECT });
    expect(Number(rows[0].cnt)).toBe(3);
  });

  test('tb_disponibilidad tiene 3 estados cargados desde el seed', async () => {
    const rows = await sequelize.query('SELECT COUNT(*) AS cnt FROM tb_disponibilidad', { type: QueryTypes.SELECT });
    expect(Number(rows[0].cnt)).toBe(3);
  });
});
