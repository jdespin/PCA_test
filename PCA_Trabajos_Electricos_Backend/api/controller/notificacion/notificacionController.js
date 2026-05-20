const ordenService = require('../../services/orden/ordenService');

exports.NotificacionesUsuario = async (req, res) => {
    try {
        const idUsuario = parseInt(req.params.idUsuario);
        if (!idUsuario) return res.status(400).json({ success: false, datos: [] });
        const resultado = await ordenService.ObtenerNotificacionesUsuario(idUsuario);
        return res.json(resultado);
    } catch (err) {
        return res.status(500).json({ success: false, datos: [], mensaje: err.message });
    }
};

exports.MarcarLeida = async (req, res) => {
    try {
        const idnotificacion = parseInt(req.params.idnotificacion);
        const resultado = await ordenService.MarcarNotificacionLeida(idnotificacion);
        return res.json(resultado);
    } catch (err) {
        return res.status(500).json({ success: false, mensaje: err.message });
    }
};

exports.MarcarTodasLeidas = async (req, res) => {
    try {
        const idUsuario = parseInt(req.params.idUsuario);
        const resultado = await ordenService.MarcarTodasNotificacionesLeidas(idUsuario);
        return res.json(resultado);
    } catch (err) {
        return res.status(500).json({ success: false, mensaje: err.message });
    }
};
