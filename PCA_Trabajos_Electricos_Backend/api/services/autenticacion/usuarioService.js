const usuarioRepository = require('../../repository/autenticacion/usuarioRepository');
const personaRepository = require('../../repository/persona/personaRepository');
const rolRepository = require('../../repository/autenticacion/rolRepository'); // Assuming this exists or will be created
const { iniciarTransaccion, commitTransaccion, rollbackTransaccion } = require('../../procesos/transacciones');
const bcrypt = require('bcrypt');

exports.ListadoUsuarioTodos = async () => await usuarioRepository.ListadoUsuarioTodos();
exports.ListadoUsuarioPersonaTodos = async () => await usuarioRepository.ListadoUsuarioPersonaTodos();
exports.ObtenerUsuarioDadoId = async (id) => await usuarioRepository.ObtenerPorId(id);
exports.ObtenerUsuarioDadoNombreUsuario = async (nombre) => await usuarioRepository.ObtenerPorNombre(nombre);
exports.ActualizarUsuarioEstado = async (id, estado) => await usuarioRepository.ActualizarEstado(id, estado);
exports.EliminarRegistroUsuario = async (id) => await usuarioRepository.EliminarUsuario(id);
exports.ObtenerPerfilCompleto = async (id) => await usuarioRepository.ObtenerPerfilCompleto(id);
exports.ObtenerRolesDadoId = async (id) => await usuarioRepository.ObtenerRoles(id);

exports.CrearUsuarioCompleto = async function (obj) {
    const client = await iniciarTransaccion();
    try {
        const resPersona = await personaRepository.IngresarPersona(client, obj);
        const idPersona = resPersona.insertId;
        const hash = await bcrypt.hash(obj.usuario_strclave, 10);
        const resUsuario = await usuarioRepository.InsertarUsuario(client, obj.usuario_strnombre, hash, idPersona);
        const idUsuario = resUsuario.insertId;

        if (obj.roles && Array.isArray(obj.roles)) {
            for (const r of obj.roles) {
                await client.query('INSERT INTO tb_perfil (idusuario, idrol) VALUES ($1, $2)', [idUsuario, r.idrol]);
            }
        }
        await commitTransaccion(client);
        return { success: true, mensaje: 'Usuario creado con éxito' };
    } catch (e) {
        await rollbackTransaccion(client);
        return { success: false, error: e.message };
    }
};

exports.ActualizarUsuarioCompleto = async function (obj) {
    const client = await iniciarTransaccion();
    try {
        await personaRepository.ActualizarPersona(client, obj.objPersona);

        if (obj.objPersona.strfoto) {
            const fotoExistente = await personaRepository.ObtenerFotoDadoId(obj.objPersona.idpersona);
            if (fotoExistente?.data?.length > 0) {
                await personaRepository.ActualizarFoto(client, obj.objPersona.idpersona, obj.objPersona.strfoto);
            } else {
                await personaRepository.InsertarPersonaFoto(client, obj.objPersona.idpersona, obj.objPersona.strfoto);
            }
        }

        let hash = null;
        if (obj.usuario_strclave) hash = await bcrypt.hash(obj.usuario_strclave, 10);
        await usuarioRepository.ActualizarUsuario(obj.idusuario, obj.usuario_strnombre, hash, obj.objPersona.idpersona);

        await client.query('DELETE FROM tb_perfil WHERE idusuario = $1', [obj.idusuario]);
        if (obj.objPerfil && Array.isArray(obj.objPerfil)) {
            for (const r of obj.objPerfil) {
                await client.query('INSERT INTO tb_perfil (idusuario, idrol) VALUES ($1, $2)', [obj.idusuario, r.idrol]);
            }
        }
        await commitTransaccion(client);
        return { success: true, mensaje: 'Usuario actualizado con éxito' };
    } catch (e) {
        await rollbackTransaccion(client);
        return { success: false, error: e.message };
    }
};

exports.CambiarPassword = async function (id, actual, nueva) {
    const resp = await usuarioRepository.ObtenerHashPassword(id);
    const fila = resp?.data?.[0];
    if (!fila) return { success: false, mensaje: 'Usuario no encontrado' };
    const coincide = await bcrypt.compare(actual, fila.usuario_strclave);
    if (!coincide) return { success: false, mensaje: 'Contraseña actual incorrecta' };
    const nuevoHash = await bcrypt.hash(nueva, 10);
    await usuarioRepository.ActualizarPassword(id, nuevoHash);
    return { success: true, mensaje: 'Contraseña actualizada' };
};
