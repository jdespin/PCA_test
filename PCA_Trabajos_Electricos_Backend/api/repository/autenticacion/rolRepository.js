const { execCentralizadaProcedimientos } = require('../../config/execSQLCentralizada.helper.js');

exports.ListadoRolTodos = async function () {
  return await execCentralizadaProcedimientos('SELECT * FROM tb_rol ORDER BY idrol', [], 'OK', 'OK');
};

exports.ListadoRolActivos = async function () {
  return await execCentralizadaProcedimientos('SELECT * FROM tb_rol WHERE rol_blestado = TRUE ORDER BY idrol', [], 'OK', 'OK');
};

exports.InsertarRol = async function (objRol) {
  return await execCentralizadaProcedimientos(
    'INSERT INTO tb_rol (rol_strcodigo, rol_strnombre, rol_strdescripcion, rol_blestado, rol_dtfecharegistro) VALUES ($1, $2, $3, TRUE, NOW())',
    [objRol.rol_strcodigo, objRol.rol_strnombre, objRol.rol_strdescripcion], 'OK', 'OK'
  );
};

exports.ActualizarRol = async function (objRol) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_rol SET rol_strcodigo = $1, rol_strnombre = $2, rol_strdescripcion = $3, rol_dtfechamodificacion = NOW() WHERE idrol = $4',
    [objRol.rol_strcodigo, objRol.rol_strnombre, objRol.rol_strdescripcion, objRol.idrol], 'OK', 'OK'
  );
};

exports.ActualizarEstado = async function (idRol, blestado) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_rol SET rol_blestado = $1, rol_dtfechamodificacion = NOW() WHERE idrol = $2',
    [blestado, idRol], 'OK', 'OK'
  );
};

exports.ObtenerPorId = async function (idRol) {
  return await execCentralizadaProcedimientos('SELECT * FROM tb_rol WHERE idrol = $1', [idRol], 'OK', 'OK');
};

exports.EliminarRol = async function (idRol) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_rol SET rol_blestado = FALSE, rol_dtfechamodificacion = NOW() WHERE idrol = $1',
    [idRol], 'OK', 'OK'
  );
};
