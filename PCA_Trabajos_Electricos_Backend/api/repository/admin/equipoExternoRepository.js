const { execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');
const { disponibilidad } = require('../../config/parametroConfigurable');

exports.VerificarIdentificadorEquipoExterno = async function (client, stridentificador, idequipoext = null) {
  try {
    let sql, params;
    if (idequipoext) {
      sql = 'SELECT *, TRUE AS existe FROM tb_equipo_externo WHERE stridentificador = $1 AND idequipoext <> $2';
      params = [stridentificador, idequipoext];
    } else {
      sql = 'SELECT *, TRUE AS existe FROM tb_equipo_externo WHERE stridentificador = $1';
      params = [stridentificador];
    }

    let resp;
    if (client) {
      resp = await execTransaccion(client, sql, params, 'Consulta realizada correctamente.', 'No se pudo verificar el identificador.');
    } else {
      resp = await execCentralizadaProcedimientos(sql, params, 'Consulta realizada correctamente.', 'No se pudo verificar el identificador.');
    }

    if (resp?.success === false) return resp;
    const fila = Array.isArray(resp?.data) ? resp.data[0] : null;
    return {
      success: true,
      mensaje: resp?.message || 'Consulta realizada correctamente.',
      datos: fila ?? { existe: false, idequipoext: null, idtipoequipo: null, stridentificador: null, strequipo: null, strserie: null, blestado: null, dtfecharegistro: null, dtfechamodificacion: null }
    };
  } catch (error) {
    return { success: false, mensaje: error?.mensaje || error?.message || 'Error al verificar identificador.' };
  }
};

exports.IngresarEquipoExterno = async function (client, objEquipo) {
  const sentencia = `
    INSERT INTO tb_equipo_externo
      (idtipoequipo, stridentificador, strserie, strconexion, strtipoclase, strplanoreferencia,
       strfabricante, strvoltajemegger, strequipo, strat, strbt, strcapacidad, strtipofluido,
       strpesoaceite, strpesototal, intanio, iddisponibilidad, strubicacion, blestado, dtfecharegistro)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,TRUE,NOW())
  `;
  const params = [
    objEquipo.idtipoequipo, objEquipo.stridentificador, objEquipo.strserie, objEquipo.strconexion,
    objEquipo.strtipoclase, objEquipo.strplanoreferencia, objEquipo.strfabricante, objEquipo.strvoltajemegger,
    objEquipo.strequipo, objEquipo.strat, objEquipo.strbt, objEquipo.strcapacidad, objEquipo.strtipofluido,
    objEquipo.strpesoaceite, objEquipo.strpesototal, objEquipo.intanio, disponibilidad.SIN_ORDEN, objEquipo.strubicacion
  ];

  try {
    let resp;
    if (client) {
      resp = await execTransaccion(client, sentencia, params, 'Equipo externo registrado correctamente.', 'No se pudo registrar el equipo externo');
    } else {
      resp = await execCentralizadaProcedimientos(sentencia, params, 'Equipo externo registrado correctamente.', 'No se pudo registrar el equipo externo');
    }
    if (resp?.success === false) return resp;
    return { success: true, mensaje: resp?.mensaje || 'Equipo externo registrado correctamente.', datos: resp?.datos ?? resp };
  } catch (error) {
    return { success: false, mensaje: error?.mensaje || error?.message || 'Error desconocido al registrar el equipo.' };
  }
};

exports.ListadoEquiposExternos = async function () {
  const sentencia = `
    SELECT ee.*, te.strnombre AS strtipoequipo
    FROM tb_equipo_externo ee
    LEFT JOIN tb_tipo_equipo te ON te.idtipoequipo = ee.idtipoequipo
    ORDER BY ee.dtfecharegistro DESC
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [], 'Consulta realizada correctamente.', 'No se pudo listar los equipos externos.');
  } catch (error) {
    return { success: false, mensaje: 'Error: ' + (error?.message || error) };
  }
};

exports.ToggleEstadoEquipoExterno = async function (idequipoext, blestado) {
  const sentencia = 'UPDATE tb_equipo_externo SET blestado = $1 WHERE idequipoext = $2';
  try {
    return await execCentralizadaProcedimientos(sentencia, [blestado, idequipoext], 'Estado actualizado correctamente.', 'No se pudo actualizar el estado.');
  } catch (error) {
    return { success: false, mensaje: 'Error: ' + (error?.message || error) };
  }
};

exports.EquipoExternoIdentificador = async function (stridentificador) {
  const sentencia = `
    SELECT ee.*, te.strnombre AS strtipoequipo
    FROM tb_equipo_externo ee
    LEFT JOIN tb_tipo_equipo te ON te.idtipoequipo = ee.idtipoequipo
    WHERE ee.stridentificador = $1
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [stridentificador], 'Consulta realizada correctamente.', 'No se pudo listar los equipos externos.');
  } catch (error) {
    return { success: false, mensaje: 'Error: ' + (error?.message || error) };
  }
};
