const { execCentralizadaProcedimientos } = require('../../config/execSQLCentralizada.helper');
const { iniciarTransaccion, commitTransaccion, rollbackTransaccion } = require('../../procesos/transacciones');

module.exports.ObtenerTurnosTecnico = async function (idusuario) {
  const sql = `
    SELECT DATE_FORMAT(dtfecha, '%Y-%m-%d') AS dtfecha,
           COALESCE(strtipo, 'TRABAJO') AS strtipo
    FROM tb_tecnico_turno
    WHERE idusuario = $1
    ORDER BY dtfecha
  `;
  try {
    return await execCentralizadaProcedimientos(sql, [idusuario], 'OK', 'OK');
  } catch (error) {
    console.error('[ObtenerTurnosTecnico] error:', error);
    return { data: [] };
  }
};

module.exports.ObtenerTurnosTecnicosHoy = async function () {
  const sql = `
    SELECT idusuario, COALESCE(strtipo, 'TRABAJO') AS strtipo
    FROM tb_tecnico_turno
    WHERE dtfecha = CURDATE()
  `;
  try {
    return await execCentralizadaProcedimientos(sql, [], 'OK', 'OK');
  } catch (error) {
    console.error('[ObtenerTurnosTecnicosHoy] error:', error);
    return { data: [] };
  }
};

module.exports.GuardarTurnosTecnico = async function (idusuario, dias) {
  const client = await iniciarTransaccion();
  try {
    await client.query('DELETE FROM tb_tecnico_turno WHERE idusuario = $1', [idusuario]);

    for (const d of (dias || [])) {
      const fecha = typeof d === 'string' ? d : d.fecha;
      const tipo  = (typeof d === 'object' && d.tipo) ? d.tipo : 'TRABAJO';
      await client.query('INSERT INTO tb_tecnico_turno (idusuario, dtfecha, strtipo) VALUES ($1, $2, $3)', [idusuario, fecha, tipo]);
    }

    await commitTransaccion(client);
    return { success: true, mensaje: 'Turnos guardados correctamente.' };
  } catch (error) {
    await rollbackTransaccion(client);
    console.error('[GuardarTurnosTecnico] error:', error);
    return { success: false, error: error.message };
  }
};
