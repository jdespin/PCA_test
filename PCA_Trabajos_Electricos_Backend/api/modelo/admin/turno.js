const { execCentralizadaProcedimientos } = require('../../config/execSQLCentralizada.helper');

module.exports.ListadoTurnoTodos = async function () {
  try {
    return await execCentralizadaProcedimientos('SELECT * FROM tb_turno ORDER BY idturno', [], 'OK', 'OK');
  } catch (error) {
    return { data: [] };
  }
};

module.exports.CrearTurno = async function (objTurno) {
  const insertSql = `
    INSERT INTO tb_turno
      (strturno, strdescripcion, strhorainicio, strhorafin,
       bllunes, blmartes, blmiercoles, bljueves, blviernes, blsabado, bldomingo, blestado)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
  `;
  const params = [
    objTurno.strturno, objTurno.strdescripcion ?? null, objTurno.strhorainicio ?? null, objTurno.strhorafin ?? null,
    objTurno.bllunes ?? false, objTurno.blmartes ?? false, objTurno.blmiercoles ?? false, objTurno.bljueves ?? false,
    objTurno.blviernes ?? false, objTurno.blsabado ?? false, objTurno.bldomingo ?? false, objTurno.blestado ?? true
  ];
  try {
    await execCentralizadaProcedimientos(insertSql, params, 'OK', 'OK');
    return await execCentralizadaProcedimientos('SELECT * FROM tb_turno WHERE idturno = LAST_INSERT_ID()', [], 'OK', 'OK');
  } catch (error) {
    return { data: [] };
  }
};

module.exports.ActualizarTurno = async function (objTurno) {
  const updateSql = `
    UPDATE tb_turno SET
      strturno=$1, strdescripcion=$2, strhorainicio=$3, strhorafin=$4,
      bllunes=$5, blmartes=$6, blmiercoles=$7, bljueves=$8, blviernes=$9, blsabado=$10, bldomingo=$11
    WHERE idturno=$12
  `;
  const params = [
    objTurno.strturno, objTurno.strdescripcion ?? null, objTurno.strhorainicio ?? null, objTurno.strhorafin ?? null,
    objTurno.bllunes ?? false, objTurno.blmartes ?? false, objTurno.blmiercoles ?? false, objTurno.bljueves ?? false,
    objTurno.blviernes ?? false, objTurno.blsabado ?? false, objTurno.bldomingo ?? false, objTurno.idturno
  ];
  try {
    await execCentralizadaProcedimientos(updateSql, params, 'OK', 'OK');
    return await execCentralizadaProcedimientos('SELECT * FROM tb_turno WHERE idturno = $1', [objTurno.idturno], 'OK', 'OK');
  } catch (error) {
    return { data: [] };
  }
};

module.exports.ActualizarTurnoEstado = async function (idTurno, blEstado) {
  try {
    await execCentralizadaProcedimientos('UPDATE tb_turno SET blestado = $1 WHERE idturno = $2', [blEstado, idTurno], 'OK', 'OK');
    return await execCentralizadaProcedimientos('SELECT * FROM tb_turno WHERE idturno = $1', [idTurno], 'OK', 'OK');
  } catch (error) {
    return { data: [] };
  }
};
