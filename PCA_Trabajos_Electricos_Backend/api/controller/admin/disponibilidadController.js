const disponibilidadService = require('../../services/admin/disponibilidadService');

exports.ListadoDisponibilidadActivos = async (req, res) => {
    try {
        const listado = await disponibilidadService.ListadoDisponibilidadActivos();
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
