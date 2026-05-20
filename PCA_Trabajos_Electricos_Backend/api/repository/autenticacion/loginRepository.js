const { execCentralizadaProcedimientos } = require('../../config/execSQLCentralizada.helper.js');

exports.ObtenerUsuarioPorNombre = async function (nombreUsuario) {
  const sentencia = `
    SELECT idusuario AS ouidusuario, usuario_strnombre AS ouusuario_strnombre,
           usuario_strclave AS ouusuario_strclave, usuario_blestado
    FROM tb_usuario WHERE usuario_strnombre = $1
  `;
  return await execCentralizadaProcedimientos(sentencia, [nombreUsuario], 'OK', 'OK');
};

exports.ObtenerRolesUsuario = async function (idUsuario) {
  const sentencia = `
    SELECT p.idrol, r.rol_strnombre AS rol_nombre, r.rol_strnombre
    FROM tb_perfil p
    JOIN tb_rol r ON r.idrol = p.idrol
    WHERE p.idusuario = $1 AND p.blestado = TRUE
  `;
  return await execCentralizadaProcedimientos(sentencia, [idUsuario], 'OK', 'OK');
};
