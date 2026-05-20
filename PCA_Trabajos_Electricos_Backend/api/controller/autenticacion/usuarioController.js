const usuarioService = require('../../services/autenticacion/usuarioService');

exports.ListadoUsuarioTodos = async (req, res) => {
    try {
        const resp = await usuarioService.ListadoUsuarioTodos();
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ListadoUsuarioPersonaTodos = async (req, res) => {
    try {
        const resp = await usuarioService.ListadoUsuarioPersonaTodos();
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.CrearUsuario = async (req, res) => {
    try {
        const resultado = await usuarioService.CrearUsuarioCompleto(req.body.objUsuario);
        return res.status(resultado.success ? 200 : 400).json(resultado);
    } catch (e) { return res.status(500).json({ success: false, error: e.message }); }
};

exports.ActualizarUsuarioCompleto = async (req, res) => {
    try {
        const resultado = await usuarioService.ActualizarUsuarioCompleto(req.body.objUsuario);
        return res.status(resultado.success ? 200 : 400).json(resultado);
    } catch (e) { return res.status(500).json({ success: false, error: e.message }); }
};

exports.ActualizarUsuarioEstado = async (req, res) => {
    try {
        const idUsuario = Number(req.params.idUsuario);
        const blEstado  = req.params.blEstado === 'true';
        const resp = await usuarioService.ActualizarUsuarioEstado(idUsuario, blEstado);
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ObtenerUsuarioDadoId = async (req, res) => {
    try {
        const resp = await usuarioService.ObtenerUsuarioDadoId(req.params.idUsuario);
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.RolesUsuario = async (req, res) => {
    try {
        const resp = await usuarioService.ObtenerRolesDadoId(req.params.idUsuario);
        return res.json({ success: Array.isArray(resp.data), roles: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, roles: [] }); }
};

exports.PerfilUsuario = async (req, res) => {
    try {
        const resp = await usuarioService.ObtenerPerfilCompleto(req.params.idusuario);
        return res.json({ success: true, dato: resp.data?.[0] ?? null });
    } catch (e) { return res.json({ success: false, dato: null }); }
};

exports.CambiarPassword = async (req, res) => {
    try {
        const { idusuario, passwordActual, passwordNueva } = req.body;
        const resultado = await usuarioService.CambiarPassword(idusuario, passwordActual, passwordNueva);
        return res.json(resultado);
    } catch (e) { return res.json({ success: false, mensaje: 'Error interno' }); }
};
