const { execCentralizada, execCentralizadaProcedimientos, execTransaccion } = require('../../config/execSQLCentralizada.helper');

exports.ListadoUsuarioTodos = async function () {
  return await execCentralizadaProcedimientos(
    'SELECT idusuario, usuario_strnombre, usuario_blestado, usuario_idpersona FROM tb_usuario ORDER BY idusuario',
    [], 'OK', 'OK'
  );
};

exports.ListadoUsuarioPersonaTodos = async function () {
  const sentencia = `
    SELECT u.idusuario, u.usuario_strnombre, u.usuario_blestado, u.usuario_idpersona,
           p.idpersona, p.strcorreo1, p.strnombres, p.strapellidos, p.strcedula, p.strcelular1, p.strtiposangre,
           f.strfoto,
           COALESCE(
             (SELECT JSON_ARRAYAGG(JSON_OBJECT('idrol', r2.idrol, 'rol_strnombre', r2.rol_strnombre))
              FROM tb_perfil pf2
              JOIN tb_rol r2 ON pf2.idrol = r2.idrol
              WHERE pf2.idusuario = u.idusuario),
             JSON_ARRAY()
           ) AS roles
    FROM tb_usuario u
    JOIN tb_persona p ON u.usuario_idpersona = p.idpersona
    LEFT JOIN tb_persona_foto f ON f.idpersona = p.idpersona
    ORDER BY u.idusuario
  `;
  return await execCentralizadaProcedimientos(sentencia, [], 'OK', 'OK');
};

exports.InsertarUsuario = async function (client, nombre, claveHash, idPersona) {
  const sentencia = `
    INSERT INTO tb_usuario (usuario_strnombre, usuario_strclave, usuario_blestado, usuario_idpersona, usuario_dtfecharegistro)
    VALUES ($1, $2, TRUE, $3, NOW())
  `;
  return await execTransaccion(client, sentencia, [nombre, claveHash, idPersona], 'OK', 'OK');
};

exports.ActualizarUsuario = async function (idUsuario, nombre, claveHash, idPersona) {
  const sentencia = `
    UPDATE tb_usuario
    SET usuario_strnombre           = $1,
        usuario_strclave            = COALESCE($2, usuario_strclave),
        usuario_idpersona           = $3,
        usuario_dtfechamodificacion = NOW()
    WHERE idusuario = $4
  `;
  return await execCentralizadaProcedimientos(sentencia, [nombre, claveHash, idPersona, idUsuario], 'OK', 'OK');
};

exports.ActualizarEstado = async function (idUsuario, blestado) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_usuario SET usuario_blestado = $1, usuario_dtfechamodificacion = NOW() WHERE idusuario = $2',
    [blestado, idUsuario], 'OK', 'OK'
  );
};

exports.ObtenerPorId = async function (idUsuario) {
  return await execCentralizadaProcedimientos('SELECT * FROM tb_usuario WHERE idusuario = $1', [idUsuario], 'OK', 'OK');
};

exports.ObtenerPorNombre = async function (nombreUsuario) {
  return await execCentralizadaProcedimientos('SELECT * FROM tb_usuario WHERE usuario_strnombre = $1', [nombreUsuario], 'OK', 'OK');
};

exports.EliminarUsuario = async function (idUsuario) {
  return await execCentralizadaProcedimientos('UPDATE tb_usuario SET usuario_blestado = FALSE WHERE idusuario = $1', [idUsuario], 'OK', 'OK');
};

exports.ObtenerPerfilCompleto = async function (idUsuario) {
  const sentencia = `
    SELECT u.idusuario, u.usuario_strnombre, p.strnombres, p.strapellidos, p.strcedula, p.strcelular1, p.strtiposangre, p.strcorreo1,
           f.strfoto
    FROM tb_usuario u
    LEFT JOIN tb_persona p ON u.usuario_idpersona = p.idpersona
    LEFT JOIN tb_persona_foto f ON f.idpersona = p.idpersona
    WHERE u.idusuario = $1
  `;
  return await execCentralizadaProcedimientos(sentencia, [idUsuario], 'OK', 'OK');
};

exports.ObtenerHashPassword = async function (idUsuario) {
  return await execCentralizadaProcedimientos('SELECT usuario_strclave FROM tb_usuario WHERE idusuario = $1', [idUsuario], 'OK', 'OK');
};

exports.ActualizarPassword = async function (idUsuario, nuevoHash) {
  return await execCentralizadaProcedimientos(
    'UPDATE tb_usuario SET usuario_strclave = $1, usuario_dtfechamodificacion = NOW() WHERE idusuario = $2',
    [nuevoHash, idUsuario], 'OK', 'OK'
  );
};

exports.ObtenerRoles = async function (idUsuario) {
  const sentencia = `
    SELECT p.idrol, r.rol_strnombre AS rol_nombre, r.rol_strnombre
    FROM tb_perfil p
    JOIN tb_rol r ON r.idrol = p.idrol
    WHERE p.idusuario = $1 AND p.blestado = TRUE
  `;
  return await execCentralizadaProcedimientos(sentencia, [idUsuario], 'OK', 'OK');
};
