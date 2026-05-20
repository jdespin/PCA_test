const tecnicoTurnoRepository = require('../../repository/admin/tecnicoTurnoRepository');

exports.ObtenerTurnosTecnico = async (idusuario) => {
    return await tecnicoTurnoRepository.ObtenerTurnosTecnico(idusuario);
};

exports.ObtenerTurnosTecnicosHoy = async () => {
    return await tecnicoTurnoRepository.ObtenerTurnosTecnicosHoy();
};

exports.GuardarTurnosTecnico = async (idusuario, dias) => {
    return await tecnicoTurnoRepository.GuardarTurnosTecnico(idusuario, dias);
};
