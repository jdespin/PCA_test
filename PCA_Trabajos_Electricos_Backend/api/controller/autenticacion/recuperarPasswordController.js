const recuperarPasswordService = require('../../services/autenticacion/recuperarPasswordService');

exports.recuperarPassword = async (req, res) => {
    try {
        const { receptor } = req.body;
        const resultado = await recuperarPasswordService.RecuperarPassword(receptor);
        if (resultado.success) {
            res.json(resultado);
        } else {
            res.status(500).json(resultado);
        }
    } catch (error) {
        res.status(500).json({ success: false, mensaje: 'Error interno del servidor.' });
    }
};
