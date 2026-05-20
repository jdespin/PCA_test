const { execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');

module.exports.ListadoPerfilTodos = async function () {
  try {
    return await execCentralizadaProcedimientos('SELECT * FROM tb_perfil ORDER BY idperfil', [], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ListadoPerfilUsuarioRoles = async function (idusuario) {
  const sentencia = `
    SELECT pf.*, r.rol_strnombre
    FROM tb_perfil pf
    JOIN tb_rol r ON r.idrol = pf.idrol
    WHERE pf.idusuario = $1
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [idusuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.CrearPerfil = async function (client, objPerfil) {
  const sentencia = 'INSERT INTO tb_perfil (idrol, idusuario, blestado) VALUES ($1, $2, TRUE)';
  try {
    return await execTransaccion(client, sentencia, [objPerfil.idrol, objPerfil.idusuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ActualizarPerfil = async function (objPerfil) {
  try {
    return await execCentralizadaProcedimientos(
      'UPDATE tb_perfil SET idrol = $1 WHERE idusuario = $2',
      [objPerfil.idrol, objPerfil.idusuario], 'OK', 'OK'
    );
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ActualizarPerfilesEstado = async function (objPerfil) {
  try {
    const perfiles = objPerfil.objPerfil;
    for (const perfil of perfiles) {
      await execCentralizadaProcedimientos(
        'UPDATE tb_perfil SET blestado = $1 WHERE idrol = $2 AND idusuario = $3',
        [perfil.blestado, perfil.idrol, perfil.idusuario], 'OK', 'OK'
      );
    }
    return { success: true, message: 'Perfiles actualizados correctamente' };
  } catch (error) {
    return { success: false, message: 'Error al actualizar los perfiles' };
  }
};

module.exports.EliminarPerfilesDeUsuario = async function (client, idusuario) {
  try {
    return await execTransaccion(client, 'DELETE FROM tb_perfil WHERE idusuario = $1', [idusuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.EliminarRegistroPerfil = async function (idPerfil) {
  try {
    return await execCentralizadaProcedimientos('DELETE FROM tb_perfil WHERE idperfil = $1', [idPerfil], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};
