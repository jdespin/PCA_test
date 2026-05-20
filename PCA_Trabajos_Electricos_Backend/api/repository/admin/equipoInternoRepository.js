const { execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');

exports.IngresarEquipoInterno = async function (client, objEquipo) {
  const sentencia = `
    INSERT INTO tb_equipo_interno
      (idtipoprueba, strequipo, strserie, strmarca, strdescripcion, iddisponibilidad, strmodelo, strimagen, blestado)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
  `;
  const params = [
    objEquipo.idtipoprueba, objEquipo.strequipo, objEquipo.strserie, objEquipo.strmarca,
    objEquipo.strdescripcion, objEquipo.iddisponibilidad, objEquipo.strmodelo, objEquipo.strimagen ?? null
  ];
  if (client) return await execTransaccion(client, sentencia, params, 'Equipo Registrado', 'No se pudo registrar equipo');
  return await execCentralizadaProcedimientos(sentencia, params, 'OK', 'OK');
};

exports.ActualizarEquipoImagen = async function (idequipointerno, strimagen) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_equipo_interno SET strimagen = $1 WHERE idequipointerno = $2',
    [strimagen, idequipointerno], 'Imagen actualizada', 'No se pudo actualizar imagen'
  );
};

exports.ListadoEquiposInternos = async function () {
  const sentencia = `
    SELECT ei.*,
           d.strdisponibilidad,
           tp.strnombre AS strtipoprueba,
           cc.idcertificado,
           cc.strcertificado,
           cc.dtfechaemision,
           cc.dtfechavencimiento,
           cc.strdescripcion AS strdescripcion_cert,
           uu.strnombretecnico,
           uu.dtfechainicio
    FROM tb_equipo_interno ei
    LEFT JOIN tb_disponibilidad d  ON d.iddisponibilidad = ei.iddisponibilidad
    LEFT JOIN tb_tipo_prueba tp    ON tp.idtipoprueba    = ei.idtipoprueba
    LEFT JOIN tb_certificado_calibracion cc
           ON cc.idequipointerno = ei.idequipointerno
          AND cc.idcertificado   = (
                SELECT MAX(idcertificado)
                FROM tb_certificado_calibracion
                WHERE idequipointerno = ei.idequipointerno
              )
    LEFT JOIN tb_uso_equipo uu
           ON uu.idequipointerno = ei.idequipointerno
          AND uu.blactivo = TRUE
    ORDER BY ei.strequipo
  `;
  return await execCentralizadaProcedimientos(sentencia, [], 'Consulta realizada correctamente.', 'No se pudo listar los equipos internos.');
};

exports.ActualizarEquiposVencidos = async function () {
  const sentencia = `
    UPDATE tb_equipo_interno
    JOIN (
      SELECT ei.idequipointerno
      FROM tb_equipo_interno ei
      INNER JOIN tb_certificado_calibracion cc ON cc.idequipointerno = ei.idequipointerno
      WHERE cc.dtfechavencimiento < CURDATE() AND ei.blestado = TRUE
      GROUP BY ei.idequipointerno
    ) AS sub ON tb_equipo_interno.idequipointerno = sub.idequipointerno
    SET tb_equipo_interno.blestado = FALSE
  `;
  return await execCentralizadaProcedimientos(sentencia, [], 'OK', 'Error al actualizar equipos vencidos');
};

exports.RestaurarEquipoCertificado = async function (idequipointerno) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_equipo_interno SET blestado = TRUE, iddisponibilidad = 1 WHERE idequipointerno = $1',
    [idequipointerno], 'OK', 'Error al restaurar equipo'
  );
};

exports.EquiposLibres = async function () {
  const sentencia = `
    SELECT e.idequipointerno, e.idtipoprueba, e.strequipo, e.strserie,
           e.strmarca, e.strmodelo, e.strdescripcion, e.strimagen,
           COALESCE(d.strdisponibilidad, 'Libre') AS strdisponibilidad
      FROM tb_equipo_interno e
      LEFT JOIN tb_disponibilidad d ON d.iddisponibilidad = e.iddisponibilidad
     WHERE COALESCE(LOWER(d.strdisponibilidad), 'libre') = 'libre' AND e.blestado = TRUE
     ORDER BY e.strequipo ASC
  `;
  return await execCentralizadaProcedimientos(sentencia, [], 'OK', 'Error al listar equipos libres');
};

exports.MiEquipoActivo = async function (idusuario) {
  const sentencia = `
    SELECT u.iduso, u.idequipointerno, u.dtfechainicio,
           e.strequipo, e.strserie, e.strmarca, e.strmodelo, e.strimagen
      FROM tb_uso_equipo u
      JOIN tb_equipo_interno e ON e.idequipointerno = u.idequipointerno
     WHERE u.idusuario = $1 AND u.blactivo = TRUE
     ORDER BY u.dtfechainicio DESC
  `;
  return await execCentralizadaProcedimientos(sentencia, [idusuario], 'OK', 'Error al obtener equipos activos');
};

exports.CambiarDisponibilidad = async function (idequipointerno, strdisponibilidad, idusuario, strnombretecnico) {
  try {
    const dispResp = await execCentralizadaProcedimientos(
      'SELECT iddisponibilidad FROM tb_disponibilidad WHERE LOWER(strdisponibilidad) = LOWER($1)',
      [strdisponibilidad], 'OK', null
    );
    if (!dispResp.data?.length) return { count: 0, message: 'Disponibilidad no encontrada', data: [] };

    const iddisponibilidad = dispResp.data[0].iddisponibilidad;
    await execCentralizadaProcedimientos('UPDATE tb_equipo_interno SET iddisponibilidad = $1 WHERE idequipointerno = $2', [iddisponibilidad, idequipointerno], 'OK', null);
    await execCentralizadaProcedimientos('UPDATE tb_uso_equipo SET blactivo = FALSE, dtfechafin = NOW() WHERE idequipointerno = $1 AND blactivo = TRUE', [idequipointerno], 'OK', null);

    const normDisp = strdisponibilidad.toLowerCase();
    if (normDisp.includes('uso') || normDisp.includes('ocup') || normDisp === 'en uso') {
      await execCentralizadaProcedimientos(
        'INSERT INTO tb_uso_equipo (idequipointerno, idusuario, strnombretecnico, dtfechainicio, blactivo) VALUES ($1, $2, $3, NOW(), TRUE)',
        [idequipointerno, idusuario ?? null, strnombretecnico ?? null], 'OK', null
      );
    }
    return { count: 1, message: 'Disponibilidad actualizada', data: [] };
  } catch (error) {
    return { count: 0, message: 'No se pudo cambiar la disponibilidad', data: [] };
  }
};

exports.GetEstadoEquipo = async function (idequipointerno) {
  return await execCentralizadaProcedimientos(
    'SELECT e.blestado, LOWER(COALESCE(d.strdisponibilidad, \'libre\')) AS strdisponibilidad FROM tb_equipo_interno e LEFT JOIN tb_disponibilidad d ON d.iddisponibilidad = e.iddisponibilidad WHERE e.idequipointerno = $1',
    [idequipointerno], 'OK', 'Error al obtener estado'
  );
};

exports.SetEstadoEquipo = async function (idequipointerno, blestado) {
  return await execCentralizadaProcedimientos('UPDATE tb_equipo_interno SET blestado = $1 WHERE idequipointerno = $2', [blestado, idequipointerno], 'OK', 'Error al actualizar estado');
};

exports.QueryLibre = async function (sentencia, params) {
  return await execCentralizadaProcedimientos(sentencia, params, 'OK', 'Error en consulta');
};

exports.ListadoEquipoPorPrueba = async function (idtipoprueba) {
  const sentencia = `
    SELECT ei.*, d.strdisponibilidad, tp.strnombre AS strtipoprueba
    FROM tb_equipo_interno ei
    LEFT JOIN tb_disponibilidad d ON d.iddisponibilidad = ei.iddisponibilidad
    LEFT JOIN tb_tipo_prueba tp ON tp.idtipoprueba = ei.idtipoprueba
    WHERE ei.idtipoprueba = $1
    ORDER BY ei.strequipo
  `;
  return await execCentralizadaProcedimientos(sentencia, [idtipoprueba], 'Consulta realizada correctamente.', 'No se pudo listar los equipos por prueba.');
};
