const disponibilidadRepository = require('../../repository/admin/disponibilidadRepository');

exports.ListadoDisponibilidadActivos = async () => {
    return await disponibilidadRepository.ListadoDisponibilidadActivos();
};
