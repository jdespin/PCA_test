const perfilRepository = require('../../repository/autenticacion/perfilRepository');

exports.ListadoPerfilTodos = async () => await perfilRepository.ListadoPerfilTodos();
exports.ListadoPerfilUsuarioRoles = async (id) => await perfilRepository.ListadoPerfilUsuarioRoles(id);
exports.ActualizarPerfilesEstado = async function (obj) {
    const perfiles = obj.objPerfil;
    for (const p of perfiles) {
        await perfilRepository.ActualizarEstado(p.idrol, p.idusuario, p.blestado);
    }
    return { success: true };
};
