const equipoExternoRepository = require('../../repository/admin/equipoExternoRepository');

exports.VerificarIdentificadorEquipoExterno = async (client, stridentificador, idequipoext = null) => {
    return await equipoExternoRepository.VerificarIdentificadorEquipoExterno(client, stridentificador, idequipoext);
};

exports.IngresarEquipoExterno = async (client, objEquipo) => {
    return await equipoExternoRepository.IngresarEquipoExterno(client, objEquipo);
};

exports.ListadoEquiposExternos = async () => {
    return await equipoExternoRepository.ListadoEquiposExternos();
};

exports.ToggleEstadoEquipoExterno = async (idequipoext, blestado) => {
    return await equipoExternoRepository.ToggleEstadoEquipoExterno(idequipoext, blestado);
};

exports.EquipoExternoIdentificador = async (stridentificador) => {
    return await equipoExternoRepository.EquipoExternoIdentificador(stridentificador);
};
