const perfilService = require('../../services/autenticacion/perfilService');

exports.ListadoPerfilTodos = async (req, res) => {
    try {
        const resp = await perfilService.ListadoPerfilTodos();
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ListadoPerfilUsuarioRoles = async (req, res) => {
    try {
        const resp = await perfilService.ListadoPerfilUsuarioRoles(req.params.idusuario);
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ActualizarPerfilEstado = async (req, res) => {
    try {
        const resultado = await perfilService.ActualizarPerfilesEstado(req.body);
        return res.json(resultado);
    } catch (e) { return res.status(500).json({ success: false }); }
};
