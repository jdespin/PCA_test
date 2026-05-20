const { iniciarTransaccion, commitTransaccion, rollbackTransaccion } = require('../../procesos/transacciones');
const equipoInternoRepository = require('../../repository/admin/equipoInternoRepository');
const certificadoRepository = require('../../repository/admin/certificadoRepository');
exports.guardarEquipoCertificado = async function (objEquipo, objCertificado) {
    const isEdit = !!(objEquipo.idequipoint || objEquipo.idequipointerno);
    const idEquipoInterno = objEquipo.idequipoint ?? objEquipo.idequipointerno;

    if (!isEdit) {
        const client = await iniciarTransaccion();
        try {
            const equipoResp = await equipoInternoRepository.IngresarEquipoInterno(client, objEquipo);
            if (!equipoResp || equipoResp.count === 0) {
                throw new Error("Error al insertar el equipo interno");
            }

            const idNuevo = equipoResp.insertId;
            objCertificado.idequipointerno = idNuevo;

            const certResp = await certificadoRepository.IngresarCertificado(client, objCertificado);
            if (!certResp || certResp.count === 0) {
                throw new Error("Error al insertar el certificado del equipo interno");
            }

            await commitTransaccion(client);
            await equipoInternoRepository.ActualizarEquiposVencidos();
            return { success: true };

        } catch (error) {
            await rollbackTransaccion(client);
            console.error("Error en la transacción (crear):", error);
            return { success: false, error: error.message };
        }
    } else {
        const client = await iniciarTransaccion();
        try {
            objCertificado.idequipointerno = idEquipoInterno;

            const certResp = await certificadoRepository.ActualizarCertificado(client, objCertificado);
            if (!certResp || certResp.count === 0) {
                throw new Error("No se encontró el certificado para actualizar.");
            }

            await commitTransaccion(client);
        } catch (error) {
            await rollbackTransaccion(client);
            console.error("Error en la transacción (editar):", error);
            return { success: false, error: error.message };
        }

        await equipoInternoRepository.RestaurarEquipoCertificado(idEquipoInterno);

        if (objEquipo.strimagen) {
            const imgResp = await equipoInternoRepository.ActualizarEquipoImagen(idEquipoInterno, objEquipo.strimagen);
            if (!imgResp || imgResp.count === 0) {
                console.warn("strimagen no actualizada");
            }
        }
        return { success: true };
    }
};

exports.ActualizarEquiposVencidos = async () => await equipoInternoRepository.ActualizarEquiposVencidos();
exports.ListadoEquiposInternos = async () => await equipoInternoRepository.ListadoEquiposInternos();
exports.ListadoEquipoPorPrueba = async (idtipoprueba) => await equipoInternoRepository.ListadoEquipoPorPrueba(idtipoprueba);
exports.EquiposLibres = async () => await equipoInternoRepository.EquiposLibres();
exports.MiEquipoActivo = async (idusuario) => await equipoInternoRepository.MiEquipoActivo(idusuario);
exports.CambiarDisponibilidad = async (idequipointerno, strdisponibilidad, idusuario, strnombretecnico) => await equipoInternoRepository.CambiarDisponibilidad(idequipointerno, strdisponibilidad, idusuario, strnombretecnico);
exports.GetEstadoEquipo = async (idequipointerno) => await equipoInternoRepository.GetEstadoEquipo(idequipointerno);
exports.SetEstadoEquipo = async (idequipointerno, blestado) => await equipoInternoRepository.SetEstadoEquipo(idequipointerno, blestado);
exports.QueryLibre = async (sentencia, params) => await equipoInternoRepository.QueryLibre(sentencia, params);
