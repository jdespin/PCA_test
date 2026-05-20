const tipoEquipoService = require('../../services/admin/tipoEquipoService');

exports.ListadoTipoEquipoActivo = async (req, res) => {
    try {
        const listado = await tipoEquipoService.ListadoTipoEquipoActivo();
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
