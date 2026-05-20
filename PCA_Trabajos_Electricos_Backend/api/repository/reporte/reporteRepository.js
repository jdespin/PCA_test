const { execCentralizadaProcedimientos } = require('../../config/execSQLCentralizada.helper');

exports.EliminarReportesAnteriores = async function (client, idorden, idusuario) {
  await client.query(`DELETE FROM tb_reporte_orden  WHERE idorden=$1 AND idusuario=$2`, [idorden, idusuario]);
  await client.query(`DELETE FROM tb_reporte_equipo WHERE idorden=$1 AND idusuario=$2`, [idorden, idusuario]);
  await client.query(`DELETE FROM tb_foto_equipo    WHERE idorden=$1 AND idusuario=$2`, [idorden, idusuario]);
};

exports.InsertarReporteOrden = async function (client, idorden, idusuario, reporteOrden) {
  if (!reporteOrden) return;
  await client.query(
    `INSERT INTO tb_reporte_orden (idorden, idusuario, strdesviaciongeneral, strconclusiongeneral, strterminado) VALUES ($1,$2,$3,$4,$5)`,
    [idorden, idusuario, reporteOrden.desviacionGeneral || '', reporteOrden.conclusionGeneral || '', reporteOrden.terminado || '']
  );
};

exports.InsertarReporteEquipo = async function (client, idorden, idusuario, reportesEquipo) {
  for (const re of (reportesEquipo || [])) {
    await client.query(
      `INSERT INTO tb_reporte_equipo (idorden, idusuario, strtipoequipo, strpotencia, strserial, strmarca, strcaf, strestadogeneral, stractividades, strdesviaciones) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [idorden, idusuario, re.tipoequipo || '', re.potencia || '', re.serial || '', re.marca || '', re.caf || '', re.estadoGeneral || '', re.actividades || '', re.desviaciones || '']
    );
  }
};

exports.InsertarFotosEquipo = async function (client, idorden, idusuario, fotosEquipo) {
  for (const foto of (fotosEquipo || [])) {
    if (!foto.base64) continue;
    const buffer = Buffer.from(foto.base64, 'base64');
    await client.query(
      `INSERT INTO tb_foto_equipo (idorden, idusuario, strtipoequipo, stretiqueta, boolobligatoria, bytfoto, strfilename, strmimetype, dbllatitud, dbllongitud) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [idorden, idusuario, foto.tipoequipo || '', foto.etiqueta || '', foto.obligatoria === true, buffer, foto.filename || 'foto.jpg', foto.mimetype || 'image/jpeg', foto.latitude ?? null, foto.longitude ?? null]
    );
  }
};

exports.FinalizarOrden = async function (client, idorden, terminadoNorm) {
  await client.query(`UPDATE tb_orden_trabajo SET strestado='finalizada', strterminado=$2 WHERE idorden=$1`, [idorden, terminadoNorm]);
};

exports.ObtenerSupervisorOrden = async function (client, idorden, idusuario) {
  const resOrden = await client.query(
    `SELECT ot.idusuariocreador, CONCAT(per.strnombres, ' ', per.strapellidos) AS nombre_tecnico
     FROM tb_orden_trabajo ot
     JOIN tb_usuario u ON u.idusuario = $2
     JOIN tb_persona per ON per.idpersona = u.usuario_idpersona
     WHERE ot.idorden = $1`,
    [idorden, idusuario]
  );
  return resOrden.rows[0];
};

exports.InsertarNotificacion = async function (client, idusuario, idorden, strtitulo, strmensaje) {
  await client.query(`INSERT INTO tb_notificacion (idusuario, idorden, strtitulo, strmensaje) VALUES ($1, $2, $3, $4)`, [idusuario, idorden, strtitulo, strmensaje]);
};

exports.ListarReportes = async function () {
  const SQL = `
    SELECT o.idorden, o.strtipo, o.strcontratista, o.strsubcontratista, o.strsitio, o.strestado,
           DATE_FORMAT(o.dtfecha, '%Y-%m-%d') AS dtfecha,
           COUNT(DISTINCT ro.idusuario) AS nro_tecnicos,
           COUNT(DISTINCT re.idreporteequipo) AS nro_equipos,
           COUNT(DISTINCT fe.idfotoequipo) AS nro_fotos_equipo,
           MAX(ro.dtfechaenvio) AS ultima_actualizacion
    FROM tb_orden_trabajo o
    LEFT JOIN tb_reporte_orden ro ON ro.idorden = o.idorden
    LEFT JOIN tb_reporte_equipo re ON re.idorden = o.idorden
    LEFT JOIN tb_foto_equipo fe ON fe.idorden = o.idorden
    WHERE ro.idreporte IS NOT NULL
    GROUP BY o.idorden, o.strtipo, o.strcontratista, o.strsubcontratista, o.strsitio, o.strestado, o.dtfecha
    ORDER BY ultima_actualizacion IS NULL ASC, ultima_actualizacion DESC
  `;
  return await execCentralizadaProcedimientos(SQL, [], 'OK', 'Error');
};

exports.DetalleOrden = async function (idorden) {
  const sqlOrden = `
    SELECT o.idorden, o.strtipo, o.strcontratista, o.strsubcontratista, o.strsitio, o.strordencompra, o.strestado, o.strcalificacion, o.strobservacionevaluacion,
           DATE_FORMAT(o.dtfecha,'%d/%m/%Y') AS dtfecha,
           DATE_FORMAT(o.dtfechacreacion,'%d/%m/%Y %H:%i') AS dtfechacreacion
    FROM tb_orden_trabajo o WHERE o.idorden = $1
  `;
  return await execCentralizadaProcedimientos(sqlOrden, [idorden], 'OK', 'Error');
};

exports.ReportesOrden = async function (idorden) {
  return await execCentralizadaProcedimientos(`
    SELECT ro.idreporte, ro.idusuario, CONCAT(per.strnombres, ' ', per.strapellidos) AS tecnico,
           ro.strdesviaciongeneral, ro.strconclusiongeneral, LOWER(ro.strterminado) AS strterminado,
           DATE_FORMAT(ro.dtfechaenvio,'%d/%m/%Y %H:%i') AS dtfechaenvio
    FROM tb_reporte_orden ro
    JOIN tb_usuario u ON u.idusuario = ro.idusuario
    JOIN tb_persona per ON per.idpersona = u.usuario_idpersona
    WHERE ro.idorden = $1 ORDER BY ro.dtfechaenvio DESC
  `, [idorden], 'OK', 'Error');
};

exports.ReportesEquipo = async function (idorden) {
  return await execCentralizadaProcedimientos(`
    SELECT re.idreporteequipo, re.idusuario, CONCAT(per.strnombres, ' ', per.strapellidos) AS tecnico,
           re.strtipoequipo, re.strpotencia, re.strserial, re.strmarca, re.strcaf,
           re.strestadogeneral, re.stractividades, re.strdesviaciones,
           DATE_FORMAT(re.dtfechaenvio,'%d/%m/%Y %H:%i') AS dtfechaenvio
    FROM tb_reporte_equipo re
    JOIN tb_usuario u ON u.idusuario = re.idusuario
    JOIN tb_persona per ON per.idpersona = u.usuario_idpersona
    WHERE re.idorden = $1 ORDER BY re.strtipoequipo, re.dtfechaenvio DESC
  `, [idorden], 'OK', 'Error');
};

exports.FotosEquipo = async function (idorden) {
  return await execCentralizadaProcedimientos(`
    SELECT idfotoequipo, idusuario, strtipoequipo, stretiqueta, boolobligatoria, strfilename, strmimetype, dbllatitud, dbllongitud,
           DATE_FORMAT(dtfechacreacion,'%d/%m/%Y %H:%i') AS dtfechacreacion
    FROM tb_foto_equipo WHERE idorden = $1 ORDER BY strtipoequipo, stretiqueta, dtfechacreacion
  `, [idorden], 'OK', 'Error');
};

exports.ObtenerFotoEquipo = async function (idfotoequipo) {
  return await execCentralizadaProcedimientos(`SELECT bytfoto, strmimetype FROM tb_foto_equipo WHERE idfotoequipo = $1`, [idfotoequipo], 'OK', 'Error');
};

exports.ObtenerFotosOrden = async function (idorden) {
  return await execCentralizadaProcedimientos(`
    SELECT idfotoequipo, strfilename, strmimetype, bytfoto, strtipoequipo, stretiqueta
    FROM tb_foto_equipo WHERE idorden = $1 ORDER BY strtipoequipo, stretiqueta, idfotoequipo
  `, [idorden], 'OK', 'Error');
};
