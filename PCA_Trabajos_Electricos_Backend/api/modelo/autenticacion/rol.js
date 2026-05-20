const { execCentralizadaProcedimientos } = require('../../config/execSQLCentralizada.helper.js');

module.exports.ListadoRolTodos = async function () {
  try {
    return await execCentralizadaProcedimientos('SELECT * FROM tb_rol ORDER BY idrol', [], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ListadoRolActivos = async function () {
  try {
    return await execCentralizadaProcedimientos('SELECT * FROM tb_rol WHERE blestado = TRUE ORDER BY idrol', [], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.CrearRol = async function (objRol) {
  const sentencia = `
    INSERT INTO tb_rol (rol_strcodigo, rol_strnombre, rol_strdescripcion, blestado)
    VALUES ($1, $2, $3, TRUE)
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [objRol.rol_strcodigo, objRol.rol_strnombre, objRol.rol_strdescripcion], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ActualizarRol = async function (objRol) {
  const sentencia = `
    UPDATE tb_rol SET rol_strcodigo = $1, rol_strnombre = $2, rol_strdescripcion = $3
    WHERE idrol = $4
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [objRol.rol_strcodigo, objRol.rol_strnombre, objRol.rol_strdescripcion, objRol.idrol], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ActualizarRolEstado = async function (idRol, blestado) {
  try {
    return await execCentralizadaProcedimientos('UPDATE tb_rol SET blestado = $1 WHERE idrol = $2', [blestado, idRol], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ObtenerRolDadoId = async function (idRol) {
  try {
    return await execCentralizadaProcedimientos('SELECT * FROM tb_rol WHERE idrol = $1', [idRol], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.EliminarRegistroRol = async function (idRol) {
  try {
    return await execCentralizadaProcedimientos('UPDATE tb_rol SET blestado = FALSE WHERE idrol = $1', [idRol], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};
