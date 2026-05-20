const rolService = require('../../services/autenticacion/rolService');

exports.ListadoRolTodos = async (req, res) => {
    try {
        const resp = await rolService.ListadoRolTodos();
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ListadoRolActivos = async (req, res) => {
    try {
        const resp = await rolService.ListadoRolActivos();
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.CrearRol = async (req, res) => {
    try {
        const resp = await rolService.CrearRol(req.body.objRol);
        return res.json({ success: resp.success !== false && resp.count > 0, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ActualizarRol = async (req, res) => {
    try {
        const resp = await rolService.ActualizarRol(req.body.objRol);
        return res.json({ success: resp.success !== false && resp.count > 0, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ActualizarRolEstado = async (req, res) => {
    try {
        const idRol    = Number(req.params.idRol);
        const blEstado = req.params.blEstado === 'true';
        const resp = await rolService.ActualizarRolEstado(idRol, blEstado);
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.ObtenerRolDadoId = async (req, res) => {
    try {
        const resp = await rolService.ObtenerRolDadoId(req.params.idRol);
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};

exports.EliminarRegistroRol = async (req, res) => {
    try {
        const resp = await rolService.EliminarRegistroRol(req.params.idRol);
        return res.json({ success: true, datos: resp.data ?? [] });
    } catch (e) { return res.json({ success: false, datos: [] }); }
};
