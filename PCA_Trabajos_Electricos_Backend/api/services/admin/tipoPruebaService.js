const tipoPruebaRepository = require('../../repository/admin/tipoPruebaRepository');

exports.ListadoTipoPruebaActivos = async () => {
    return await tipoPruebaRepository.ListadoTipoPruebaActivos();
};
