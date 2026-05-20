const { execCentralizada, execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');

module.exports.ListadoPersonaTodos = async function () {
  const sentencia = `
    SELECT p.*, u.idusuario
    FROM tb_persona p
    LEFT JOIN tb_usuario u ON u.usuario_idpersona = p.idpersona
    WHERE p.blestado = TRUE
    ORDER BY p.strapellidos, p.strnombres
  `;
  try {
    return await execCentralizada(sentencia, 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.EncontrarPersonaDadoCedula = async function (cedula) {
  const sentencia = `
    SELECT p.idpersona, p.strcedula AS cedula, p.strnombres AS nombres,
           p.strapellidos AS apellidos, p.strcorreo1 AS correo1,
           p.strcelular1 AS celular1, p.strtiposangre AS tiposangre
    FROM tb_persona p WHERE p.strcedula = $1 AND p.blestado = TRUE
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [cedula], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.EncontrarPersonaDadoId = async function (idPersona) {
  const sentencia = `
    SELECT * FROM tb_persona_documento pd
    INNER JOIN tb_persona p ON p.idpersona = pd.idpersona
    INNER JOIN tb_etnia e ON e.id = p.idetnia
    INNER JOIN tb_estado_civil ec ON ec.id = p.idestadocivil
    INNER JOIN tb_tipo_documento tp ON tp.iddocumento = pd.idtipodocumento
    WHERE pd.idpersona = $1 AND pd.estado = TRUE
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [Number(idPersona)], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.IngresarPersona = async function (client, objPersona) {
  const sentencia = `
    INSERT INTO tb_persona (strnombres, strapellidos, strcedula, strcorreo1, strcelular1, strtiposangre, blestado, dtfechamodificacion)
    VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)
  `;
  const params = [
    objPersona.strnombres, objPersona.strapellidos, objPersona.strcedula,
    objPersona.strcorreo1, objPersona.strcelular1, objPersona.strtiposangre,
    objPersona.dtfechamodificacion
  ];
  try {
    if (client) {
      return await execTransaccion(client, sentencia, params, 'Persona Registrada', 'No se pudo registrar persona');
    }
    return await execCentralizadaProcedimientos(sentencia, params, 'OK', 'OK');
  } catch (error) {
    return { success: false, mensaje: 'Error en la transacción: ' + (error.message || error) };
  }
};

module.exports.InsertarPersonaFoto = async function (client, idPersona, strfoto) {
  const sentencia = 'INSERT INTO tb_persona_foto (idpersona, strfoto) VALUES ($1, $2)';
  try {
    return await execTransaccion(client, sentencia, [idPersona, strfoto], 'Foto insertada', 'No se pudo insertar la foto');
  } catch (error) {
    return { success: false, mensaje: 'Error en la transacción: ' + (error.message || error) };
  }
};

module.exports.ActualizarPersona = async function (client, objPersona) {
  const sentencia = `
    UPDATE tb_persona
    SET strnombres = $1, strapellidos = $2, strcedula = $3, strcorreo1 = $4,
        strcelular1 = $5, strtiposangre = $6, dtfechamodificacion = $7
    WHERE idpersona = $8
  `;
  const params = [
    objPersona.strnombres, objPersona.strapellidos, objPersona.strcedula,
    objPersona.strcorreo1, objPersona.strcelular1, objPersona.strtiposangre,
    objPersona.dtfechamodificacion, objPersona.idpersona
  ];
  try {
    if (client) {
      return await execTransaccion(client, sentencia, params, 'Datos Actualizados de Persona', 'No se pudo actualizar los datos de persona');
    }
    return await execCentralizadaProcedimientos(sentencia, params, 'OK', 'OK');
  } catch (error) {
    return { success: false, mensaje: 'Error en la transacción: ' + (error.message || error) };
  }
};

module.exports.ActualizarFoto = async function (client, idPersona, strfoto) {
  const sentencia = 'UPDATE tb_persona_foto SET strfoto = $2, dtfechamodificacion = NOW() WHERE idpersona = $1';
  try {
    return await execTransaccion(client, sentencia, [idPersona, strfoto], 'Foto insertada', 'No se pudo insertar la foto');
  } catch (error) {
    return { success: false, mensaje: 'Error en la transacción: ' + (error.message || error) };
  }
};

module.exports.ObtenerFotoDadoId = async function (idPersona) {
  try {
    return await execCentralizadaProcedimientos('SELECT * FROM tb_persona_foto WHERE idpersona = $1', [idPersona], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ActualizarPersonaEstado = async function (idPersona, blEstado) {
  try {
    return await execCentralizadaProcedimientos(
      'UPDATE tb_persona SET blestado = $1 WHERE idpersona = $2',
      [blEstado, idPersona], 'Estado actualizado', 'No se pudo actualizar el estado de la persona'
    );
  } catch (error) {
    return { data: 'Error al actualizar la cita del donante: ' + error };
  }
};
