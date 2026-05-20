const { execCentralizadaProcedimientos } = require('../../config/execSQLCentralizada.helper');

exports.ObtenerNotificacionesUsuario = async function (idUsuario) {
  const SQL = `
    SELECT n.idnotificacion, n.idorden, n.idequipointerno, n.strtitulo, n.strmensaje, n.boolleida,
           DATE_FORMAT(n.dtfechacreacion, '%Y-%m-%d %H:%i') AS fechacreacion, o.strtipo
    FROM tb_notificacion n
    LEFT JOIN tb_orden_trabajo o ON o.idorden = n.idorden
    WHERE n.idusuario = $1
    ORDER BY n.dtfechacreacion DESC LIMIT 50
  `;
  return await execCentralizadaProcedimientos(SQL, [idUsuario], 'OK', 'Error');
};

exports.MarcarNotificacionLeida = async function (idnotificacion) {
  return await execCentralizadaProcedimientos(`UPDATE tb_notificacion SET boolleida = TRUE WHERE idnotificacion = $1`, [idnotificacion], 'OK', 'Error');
};

exports.MarcarTodasNotificacionesLeidas = async function (idUsuario) {
  return await execCentralizadaProcedimientos(`UPDATE tb_notificacion SET boolleida = TRUE WHERE idusuario = $1 AND boolleida = FALSE`, [idUsuario], 'OK', 'Error');
};

exports.ObtenerOrdenes = async function (estado) {
  let SQL = `
    SELECT o.idorden, o.strtipo, o.strcontratista, o.strsubcontratista, o.strterminado, o.strsitio,
           o.strordencompra, o.dtfecha, o.strestado, o.strcalificacion, o.strobservacionevaluacion,
           DATE_FORMAT(o.dtfechacreacion, '%Y-%m-%d %H:%i') AS dtfechacreacion,
           TRIM(CONCAT(COALESCE(per.strnombres,''), ' ', COALESCE(per.strapellidos,''))) AS nombresupervisor
    FROM tb_orden_trabajo o
    LEFT JOIN tb_usuario us ON us.idusuario = o.idusuariocreador
    LEFT JOIN tb_persona per ON per.idpersona = us.usuario_idpersona
  `;
  const params = [];
  if (estado) { SQL += ` WHERE o.strestado = $1`; params.push(estado); }
  SQL += ` ORDER BY o.dtfechacreacion DESC`;
  return await execCentralizadaProcedimientos(SQL, params, 'OK', 'Error');
};

exports.ObtenerOrdenPorId = async function (idorden) {
  const SQL = `
    SELECT o.idorden, o.strtipo, o.strcontratista, o.strsubcontratista, o.strterminado, o.strsitio,
           o.strordencompra, o.strestado, o.strcalificacion, o.strobservacionevaluacion, o.dtfecha,
           DATE_FORMAT(o.dtfechacreacion, '%d/%m/%Y %H:%i') AS dtfechacreacion,
           TRIM(CONCAT(COALESCE(per.strnombres,''), ' ', COALESCE(per.strapellidos,''))) AS nombresupervisor
    FROM tb_orden_trabajo o
    LEFT JOIN tb_usuario us ON us.idusuario = o.idusuariocreador
    LEFT JOIN tb_persona per ON per.idpersona = us.usuario_idpersona
    WHERE o.idorden = $1
  `;
  return await execCentralizadaProcedimientos(SQL, [idorden], 'OK', 'Error');
};

exports.ObtenerPersonalOrden = async function (idorden) {
  const SQL = `
    SELECT u.idusuario, CONCAT(per.strnombres, ' ', per.strapellidos) AS nombre, op.boolider
    FROM tb_orden_personal op
    JOIN tb_usuario u ON u.idusuario = op.idusuario
    JOIN tb_persona per ON per.idpersona = u.usuario_idpersona
    WHERE op.idorden = $1 ORDER BY op.boolider DESC
  `;
  return await execCentralizadaProcedimientos(SQL, [idorden], 'OK', 'Error');
};

exports.VerificarEstadoOrden = async function (idorden) {
  return await execCentralizadaProcedimientos(`SELECT strestado FROM tb_orden_trabajo WHERE idorden = $1`, [idorden], 'OK', 'Error');
};

exports.ObtenerOrdenesUsuario = async function (idusuario, estado) {
  const SQL = `
    SELECT o.idorden, o.strtipo, o.strcontratista, o.strsubcontratista, o.strterminado, o.strsitio,
           o.strordencompra, o.dtfecha, o.strestado, op.boolider,
           TRIM(CONCAT(COALESCE(per.strnombres,''), ' ', COALESCE(per.strapellidos,''))) AS nombresupervisor
    FROM tb_orden_trabajo o
    JOIN tb_orden_personal op ON op.idorden = o.idorden
    LEFT JOIN tb_usuario us ON us.idusuario = o.idusuariocreador
    LEFT JOIN tb_persona per ON per.idpersona = us.usuario_idpersona
    WHERE op.idusuario = $1 AND o.strestado = $2
    ORDER BY o.dtfechacreacion DESC
  `;
  return await execCentralizadaProcedimientos(SQL, [idusuario, estado], 'OK', 'Error');
};

exports.ConteoOrdenes = async function () {
  const SQL = `
    SELECT
      COUNT(CASE WHEN strestado = 'proceso'    THEN 1 END) AS en_proceso,
      COUNT(CASE WHEN strestado = 'finalizada' THEN 1 END) AS finalizada,
      COUNT(CASE WHEN strestado = 'evaluada'   THEN 1 END) AS evaluada
    FROM tb_orden_trabajo
  `;
  return await execCentralizadaProcedimientos(SQL, [], 'OK', 'Error');
};

exports.ObtenerOrdenesEvaluadasUsuario = async function (idusuario) {
  return await execCentralizadaProcedimientos(
    `SELECT o.idorden, o.strcalificacion, o.strobservacionevaluacion FROM tb_orden_trabajo o JOIN tb_orden_personal op ON op.idorden = o.idorden WHERE op.idusuario = $1 AND o.strestado = 'evaluada'`,
    [idusuario], 'OK', 'Error'
  );
};

exports.InsertarOrden = async function (client, objOrden) {
  const { strtipo, strcontratista, strsubcontratista, strterminado, strsitio, strordencompra, dtfecha, idusuariocreador } = objOrden;
  const res = await client.query(
    `INSERT INTO tb_orden_trabajo (strtipo, strcontratista, strsubcontratista, strterminado, strsitio, strordencompra, dtfecha, strestado, idusuariocreador) VALUES ($1,$2,$3,$4,$5,$6,$7,'proceso',$8)`,
    [strtipo, strcontratista || null, strsubcontratista || null, strterminado || null, strsitio || null, strordencompra || null, dtfecha || null, idusuariocreador || null]
  );
  return res.insertId;
};

exports.InsertarPersonalOrden = async function (client, idorden, idusuario, boolider) {
  return await client.query(`INSERT INTO tb_orden_personal (idorden, idusuario, boolider) VALUES ($1,$2,$3)`, [idorden, idusuario, boolider]);
};

exports.InsertarNotificacion = async function (client, idusuario, idorden, strtitulo, strmensaje) {
  return await client.query(`INSERT INTO tb_notificacion (idusuario, idorden, strtitulo, strmensaje) VALUES ($1,$2,$3,$4)`, [idusuario, idorden, strtitulo, strmensaje]);
};

exports.ActualizarEstadoOrden = async function (client, idorden, nuevoEstado, calificacion, observacion) {
  if (calificacion) {
    return await client.query(`UPDATE tb_orden_trabajo SET strestado=$1, strcalificacion=$2, strobservacionevaluacion=$3 WHERE idorden=$4`, [nuevoEstado, calificacion, observacion || null, idorden]);
  }
  return await client.query(`UPDATE tb_orden_trabajo SET strestado=$1 WHERE idorden=$2`, [nuevoEstado, idorden]);
};

exports.EliminarOrdenTransaccion = async function (client, idorden) {
  await client.query(`DELETE FROM tb_notificacion WHERE idorden = $1`, [idorden]);
  await client.query(`DELETE FROM tb_orden_personal WHERE idorden = $1`, [idorden]);
  await client.query(`DELETE FROM tb_orden_trabajo WHERE idorden = $1`, [idorden]);
};

exports.ActualizarDatosOrden = async function (client, idorden, objOrden) {
  const { strcontratista, strsubcontratista, strterminado, strsitio, strordencompra, dtfecha } = objOrden;
  await client.query(
    `UPDATE tb_orden_trabajo SET strcontratista=$1, strsubcontratista=$2, strterminado=$3, strsitio=$4, strordencompra=$5, dtfecha=$6 WHERE idorden=$7`,
    [strcontratista || null, strsubcontratista || null, strterminado || null, strsitio || null, strordencompra || null, dtfecha || null, idorden]
  );
};

exports.EliminarPersonalOrden = async function (client, idorden) {
  await client.query(`DELETE FROM tb_orden_personal WHERE idorden=$1`, [idorden]);
};
