const { execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');

exports.ListadoPerfilTodos = async function () {
  return await execCentralizadaProcedimientos('SELECT * FROM tb_perfil ORDER BY idperfil', [], 'OK', 'OK');
};

exports.ListadoPerfilUsuarioRoles = async function (idusuario) {
  return await execCentralizadaProcedimientos(
    'SELECT pf.*, r.rol_strnombre FROM tb_perfil pf JOIN tb_rol r ON r.idrol = pf.idrol WHERE pf.idusuario = $1',
    [idusuario], 'OK', 'OK'
  );
};

exports.InsertarPerfil = async function (client, idrol, idusuario) {
  return await execTransaccion(client, 'INSERT INTO tb_perfil (idrol, idusuario, blestado, dtfecharegistro) VALUES ($1, $2, TRUE, NOW())', [idrol, idusuario], 'OK', 'OK');
};

exports.ActualizarEstado = async function (idrol, idusuario, blestado) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_perfil SET blestado = $1 WHERE idrol = $2 AND idusuario = $3',
    [blestado, idrol, idusuario], 'OK', 'OK'
  );
};

exports.EliminarPerfilesDeUsuario = async function (client, idusuario) {
  return await execTransaccion(client, 'DELETE FROM tb_perfil WHERE idusuario = $1', [idusuario], 'OK', 'OK');
};
