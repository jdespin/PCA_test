const tipoPruebaService = require('../../services/admin/tipoPruebaService');

exports.ListadoTipoPruebaActivos = async (req, res) => {
    try {
        const listado = await tipoPruebaService.ListadoTipoPruebaActivos();
        if (listado?.data?.length > 0) {
            return res.json({
                success: true,
                datos: listado.data
            });
        } else {
            return res.json({
                success: true,
                datos: []
            });
        }
    } catch (err) {
        return res.json({
            success: false,
            datos: []
        });
    }
};
