const tipoEquipoRepository = require('../../repository/admin/tipoEquipoRepository');

exports.ListadoTipoEquipoActivo = async () => {
    return await tipoEquipoRepository.ListadoTipoEquipoActivo();
};
