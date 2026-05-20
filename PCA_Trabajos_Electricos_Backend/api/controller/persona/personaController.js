const personaService = require('../../services/persona/personaService');

exports.ListadoPersonaTodos = async (req, res) => {
    try {
        const listado = await personaService.ListadoPersonaTodos();
        if (listado?.data?.length > 0) {
            return res.json({ success: true, datos: listado.data });
        } else {
            return res.json({ success: true, datos: [] });
        }
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.EncontrarPersonaDadoCedula = async (req, res) => {
    try {
        const { cedula } = req.params;
        const listado = await personaService.EncontrarPersonaDadoCedula(cedula);
        if (listado?.data?.length > 0) {
            return res.json({ success: true, message: "Cédula registrada", datos: listado.data });
        } else {
            return res.json({ success: true, message: "Cédula no registrada", datos: [] });
        }
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.ObtenerPersonaId = async (req, res) => {
    try {
        const { idpersona } = req.params;
        const listado = await personaService.EncontrarPersonaDadoId(idpersona);
        if (listado?.data?.length > 0) {
            return res.json({ success: true, datos: listado.data });
        } else {
            return res.json({ success: true, datos: [] });
        }
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.ObtenerPersonaFoto = async (req, res) => {
    try {
        const { idpersona } = req.params;
        const listado = await personaService.ObtenerFotoDadoId(idpersona);
        if (listado?.data?.length > 0) {
            return res.json({ success: true, datos: listado.data });
        } else {
            return res.json({ success: true, datos: [] });
        }
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.IngresarPersona = async (req, res) => {
    try {
        const objPersona = req.body.objPersona;
        const resultado = await personaService.IngresarPersona(null, objPersona);
        if (resultado?.data?.length > 0) {
            return res.json({ success: true, datos: resultado.data });
        } else {
            return res.json({ success: true, datos: [] });
        }
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.IngresarPersonaFoto = async (req, res) => {
    try {
        const objPersona = req.body.objPersona;
        const personaExistente = await personaService.EncontrarPersonaDadoCedula(objPersona.documento);

        if (personaExistente && personaExistente.count > 0) {
            return res.status(400).json({ success: false, mensaje: "Este documento ya está registrado", datos: personaExistente });
        }

        const resultado = await personaService.guardarPersonaConFoto(objPersona);
        if (resultado.success) {
            return res.status(201).json({ success: true, mensaje: "Registro exitoso de la persona", datos: resultado });
        } else {
            return res.status(500).json({ success: false, mensaje: "Error en el registro de la persona y su foto", error: resultado.error });
        }
    } catch (err) {
        console.error("Error en la ruta /IngresarPersonaFoto:", err);
        return res.status(500).json({ success: false, mensaje: "Error interno del servidor", error: err.message });
    }
};

exports.ActualizarPersona = async (req, res) => {
    try {
        const objPersona = req.body.objPersona;
        const listado = await personaService.ActualizarPersona(null, objPersona);
        if (listado?.success && listado?.data?.length > 0) {
            return res.json({ success: true, datos: listado.data });
        } else {
            return res.json({ success: true, datos: [] });
        }
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.ActualizarPersonaFoto = async (req, res) => {
    try {
        const objPersona = req.body.objPersona;
        const resultado = await personaService.actualizarPersonaConFoto(objPersona);
        if (resultado.success) {
            return res.status(201).json({ success: true, mensaje: "Actualización exitosa de la persona", datos: resultado });
        } else {
            return res.status(500).json({ success: false, mensaje: "Error en el registro de la persona y su foto", error: resultado.error });
        }
    } catch (err) {
        console.error("Error en la ruta /ActualizarPersonaFoto:", err);
        return res.status(500).json({ success: false, mensaje: "Error interno del servidor", error: err.message });
    }
};

exports.ActualizarPersonaEstado = async (req, res) => {
    try {
        const idPersona = Number(req.params.idPersona);
        const blEstado  = req.params.blEstado === 'true';
        const listado = await personaService.ActualizarPersonaEstado(idPersona, blEstado);
        if (listado?.data?.length > 0) {
            return res.json({ success: true, datos: listado.data });
        } else {
            return res.json({ success: true, datos: [] });
        }
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};
