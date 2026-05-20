/**
 * Elimina todos los registros transaccionales manteniendo los datos
 * de referencia (tb_rol, tb_disponibilidad, tb_tipo_prueba, tb_tipo_equipo).
 * Respeta el orden de FK (hijos antes que padres).
 */
const sequelize = require('../../config/database');
const { QueryTypes } = require('sequelize');

const TABLAS_TRANSACCIONALES = [
  'tb_tecnico_turno',
  'tb_reporte_orden',
  'tb_reporte_equipo',
  'tb_foto_equipo',
  'tb_notificacion',
  'tb_orden_personal',
  'tb_orden_trabajo',
  'tb_uso_equipo',
  'tb_certificado_calibracion',
  'tb_equipo_interno',
  'tb_equipo_externo',
  'tb_perfil',
  'tb_persona_foto',
  'tb_turno',
  'tb_usuario',
  'tb_persona',
];

async function cleanDatabase() {
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 0', { type: QueryTypes.RAW });
  for (const tabla of TABLAS_TRANSACCIONALES) {
    await sequelize.query(`DELETE FROM \`${tabla}\``, { type: QueryTypes.RAW });
  }
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 1', { type: QueryTypes.RAW });
}

module.exports = { cleanDatabase };
