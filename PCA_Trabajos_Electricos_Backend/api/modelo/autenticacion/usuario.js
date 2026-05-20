const { execCentralizada, execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');
const bcrypt = require('bcrypt');

module.exports.ListadoUsuarioTodos = async function () {
  const sentencia = 'SELECT idusuario, usuario_strnombre, usuario_blestado, usuario_idpersona FROM tb_usuario ORDER BY idusuario';
  try {
    return await execCentralizadaProcedimientos(sentencia, [], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ListadoUsuarioPersonaTodos = async function () {
  const sentencia = `
    SELECT
      u.idusuario, u.usuario_strnombre, u.usuario_blestado, u.usuario_idpersona,
      p.idpersona, p.strcorreo1, p.strnombres, p.strapellidos, p.strcedula, p.strcelular1, p.strtiposangre,
      COALESCE(
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('idrol', r2.idrol, 'rol_strnombre', r2.rol_strnombre))
         FROM tb_perfil pf2
         JOIN tb_rol r2 ON pf2.idrol = r2.idrol
         WHERE pf2.idusuario = u.idusuario),
        JSON_ARRAY()
      ) AS roles
    FROM tb_usuario u
    JOIN tb_persona p ON u.usuario_idpersona = p.idpersona
    ORDER BY u.idusuario
  `;
  try {
    const resp = await execCentralizadaProcedimientos(sentencia, [], 'OK', 'OK');
    return resp;
  } catch (error) {
    console.error('[ListadoUsuarioPersonaTodos] error:', error);
    return { data: [] };
  }
};

module.exports.listadoUsuarioActivos = async function () {
  const sentencia = 'SELECT * FROM tb_usuario WHERE usuario_blestado = TRUE';
  try {
    return await execCentralizada(sentencia, 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.CrearUsuario = async function (client, objUsuario) {
  try {
    const hashedPassword = await bcrypt.hash(objUsuario.usuario_strclave, 10);
    const sentencia = `
      INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona)
      VALUES ($1, $2, TRUE, $3)
    `;
    const resp = await execTransaccion(client, sentencia, [objUsuario.usuario_strnombre, hashedPassword, objUsuario.usuario_idpersona], 'OK', 'OK');
    return resp;
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ActualizarUsuario = async function (objUsuario) {
  try {
    let hashedPassword = null;
    if (objUsuario.usuario_strclave) {
      hashedPassword = await bcrypt.hash(objUsuario.usuario_strclave, 10);
    }
    const sentencia = `
      UPDATE tb_usuario
      SET usuario_strnombre = $1,
          usuario_strclave  = COALESCE($2, usuario_strclave),
          usuario_idpersona = $3
      WHERE idusuario = $4
    `;
    return await execCentralizadaProcedimientos(sentencia, [objUsuario.usuario_strnombre, hashedPassword, objUsuario.usuario_idpersona, objUsuario.idusuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ActualizarUsuarioEstado = async function (idUsuario, blestado) {
  const sentencia = 'UPDATE tb_usuario SET usuario_blestado = $1 WHERE idusuario = $2';
  try {
    return await execCentralizadaProcedimientos(sentencia, [blestado, idUsuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ObtenerUsuarioDadoId = async function (idUsuario) {
  const sentencia = 'SELECT * FROM tb_usuario WHERE idusuario = $1';
  try {
    return await execCentralizadaProcedimientos(sentencia, [idUsuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ObtenerUsuarioDadoNombreUsuario = async function (nombreUsuario) {
  const sentencia = 'SELECT * FROM tb_usuario WHERE usuario_strnombre = $1';
  try {
    return await execCentralizadaProcedimientos(sentencia, [nombreUsuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ObtenerUsuarioDadoCorreoUsuario = async function (correoUsuario) {
  const sentencia = `
    SELECT u.idusuario, u.usuario_strnombre, u.usuario_strclave, u.usuario_blestado, u.usuario_idpersona
    FROM tb_usuario u
    LEFT JOIN tb_persona p ON p.idpersona = u.usuario_idpersona
    WHERE p.strcorreo1 = $1
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [correoUsuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.EliminarRegistroUsuario = async function (idUsuario) {
  const sentencia = 'UPDATE tb_usuario SET usuario_blestado = FALSE WHERE idusuario = $1';
  try {
    return await execCentralizadaProcedimientos(sentencia, [idUsuario], 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};

module.exports.ObtenerPerfilCompleto = async function (idUsuario) {
  const sentencia = `
    SELECT u.idusuario, u.usuario_strnombre,
           p.strnombres, p.strapellidos, p.strcedula, p.strcelular1, p.strtiposangre, p.strcorreo1
    FROM tb_usuario u
    LEFT JOIN tb_persona p ON u.usuario_idpersona = p.idpersona
    WHERE u.idusuario = $1
  `;
  try {
    return await execCentralizadaProcedimientos(sentencia, [idUsuario], 'OK', 'OK');
  } catch (error) {
    return { data: [] };
  }
};

module.exports.CambiarPassword = async function (idUsuario, passwordActual, passwordNueva) {
  try {
    const respHash = await execCentralizadaProcedimientos(
      'SELECT usuario_strclave FROM tb_usuario WHERE idusuario = $1', [idUsuario], 'OK', 'OK'
    );
    const fila = respHash?.data?.[0];
    if (!fila) return { success: false, mensaje: 'Usuario no encontrado' };

    const coincide = await bcrypt.compare(passwordActual, fila.usuario_strclave);
    if (!coincide) return { success: false, mensaje: 'La contraseña actual no es correcta' };

    const nuevoHash = await bcrypt.hash(passwordNueva, 10);
    await execCentralizadaProcedimientos(
      'UPDATE tb_usuario SET usuario_strclave = $1 WHERE idusuario = $2', [nuevoHash, idUsuario], 'OK', 'OK'
    );
    return { success: true, mensaje: 'Contraseña actualizada correctamente' };
  } catch (error) {
    return { success: false, mensaje: 'Error interno: ' + error };
  }
};

module.exports.ObtenerRolesDadoId = async function (idUsuario) {
  const sentencia = `
    SELECT p.idrol, r.rol_strnombre AS rol_nombre, r.rol_strnombre
    FROM tb_perfil p
    JOIN tb_rol r ON r.idrol = p.idrol
    WHERE p.idusuario = $1 AND p.blestado = TRUE
  `;
  try {
    const resp = await execCentralizadaProcedimientos(sentencia, [idUsuario], 'OK', 'OK');
    return { data: resp?.data ?? [] };
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};
