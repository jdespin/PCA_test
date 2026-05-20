const personaRepository = require('../../repository/persona/personaRepository');
const { iniciarTransaccion, commitTransaccion, rollbackTransaccion } = require('../../procesos/transacciones');

exports.ListadoPersonaTodos = async () => await personaRepository.ListadoPersonaTodos();
exports.EncontrarPersonaDadoCedula = async (cedula) => await personaRepository.EncontrarPersonaDadoCedula(cedula);
exports.EncontrarPersonaDadoId = async (idPersona) => await personaRepository.EncontrarPersonaDadoId(idPersona);
exports.ObtenerFotoDadoId = async (idPersona) => await personaRepository.ObtenerFotoDadoId(idPersona);
exports.ActualizarPersonaEstado = async (idPersona, blEstado) => await personaRepository.ActualizarPersonaEstado(idPersona, blEstado);

exports.IngresarPersona = async (client, objPersona) => {
    return await personaRepository.IngresarPersona(client, objPersona);
};

exports.ActualizarPersona = async (client, objPersona) => {
    return await personaRepository.ActualizarPersona(client, objPersona);
};

exports.guardarPersonaConFoto = async function (objPersona) {
    const client = await iniciarTransaccion();
    try {
        const personaResp = await personaRepository.IngresarPersona(client, objPersona);
        if (!personaResp || personaResp.count === 0) {
            throw new Error("Error al insertar la persona");
        }

        const idPersona = personaResp.data[0].idpersona;
        const fotoResp = await personaRepository.InsertarPersonaFoto(client, idPersona, objPersona.strfoto);
        
        if (!fotoResp || fotoResp.count === 0) {
            throw new Error("Error al insertar la foto de la persona");
        }

        await commitTransaccion(client);
        return { success: true, persona: personaResp.data, foto: fotoResp.data };
    } catch (error) {
        await rollbackTransaccion(client);
        console.error("Error en la transacción:", error);
        return { success: false, error: error.message };
    }
};

exports.actualizarPersonaConFoto = async function (objPersona) {
    const client = await iniciarTransaccion();
    try {
        const personaResp = await personaRepository.ActualizarPersona(client, objPersona);
        if (!personaResp || personaResp.count === 0) {
            throw new Error("Error al actualizar la persona");
        }

        const idPersona = personaResp.data[0].idpersona;
        const fotoResp = await personaRepository.ActualizarFoto(client, idPersona, objPersona.strfoto);
        
        if (!fotoResp || fotoResp.count === 0) {
            throw new Error("Error al actualizar la foto de la persona");
        }

        await commitTransaccion(client);
        return { success: true, persona: personaResp.data, foto: fotoResp.data };
    } catch (error) {
        await rollbackTransaccion(client);
        console.error("Error en la transacción:", error);
        return { success: false, error: error.message };
    }
};
