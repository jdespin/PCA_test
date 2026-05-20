const { execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');

module.exports.IngresarCertificado = async function (client, objCertificado) {
  const sentencia = `
    INSERT INTO tb_certificado_calibracion
      (idequipointerno, strcertificado, dtfechaemision, dtfechavencimiento, strdescripcion)
    VALUES ($1, $2, $3, $4, $5)
  `;
  const params = [
    objCertificado.idequipointerno, objCertificado.strcertificado,
    objCertificado.dtfechaemision, objCertificado.dtfechavencimiento, objCertificado.strdescripcion
  ];
  try {
    if (client) return await execTransaccion(client, sentencia, params, 'Certificado Registrado', 'No se pudo registrar certificado');
    return await execCentralizadaProcedimientos(sentencia, params, 'OK', 'OK');
  } catch (error) {
    return { success: false, mensaje: error.message };
  }
};

module.exports.ActualizarCertificado = async function (client, objCertificado) {
  const sentencia = `
    UPDATE tb_certificado_calibracion SET
      strcertificado     = COALESCE(NULLIF($1, ''), strcertificado),
      dtfechaemision     = $2,
      dtfechavencimiento = $3,
      strdescripcion     = $4
    WHERE idcertificado = (
      SELECT idcertificado FROM (
        SELECT idcertificado FROM tb_certificado_calibracion
        WHERE idequipointerno = $5
        ORDER BY idcertificado DESC
        LIMIT 1
      ) AS sub
    )
  `;
  const params = [
    objCertificado.strcertificado || null,
    objCertificado.dtfechaemision,
    objCertificado.dtfechavencimiento,
    objCertificado.strdescripcion,
    objCertificado.idequipointerno
  ];
  return await execTransaccion(client, sentencia, params, 'Certificado actualizado', 'No se encontró certificado para actualizar', 'Error al actualizar certificado');
};
