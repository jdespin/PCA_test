const path = require('path');
const fs = require("fs");
const equipoInternoService = require('../../services/admin/equipoInternoService');
const modelodisponibilidad = require('../../modelo/admin/disponibilidad');

exports.IngresarEquipoInternoCertificado = async (req, res) => {
    try {
        const objEquipo = req.body.objEquipo;
        const objCertificado = req.body.objCertificado;

        if (objEquipo.archivoImagen?.base64) {
            const imgsDir = path.join(__dirname, '../../public/imagenes_equipos');
            if (!fs.existsSync(imgsDir)) {
                fs.mkdirSync(imgsDir, { recursive: true });
            }
            const ext = (objEquipo.archivoImagen.nombre ?? 'imagen').split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
            const filename = `img_${Date.now()}.${ext}`;
            fs.writeFileSync(path.join(imgsDir, filename), Buffer.from(objEquipo.archivoImagen.base64, 'base64'));
            objEquipo.strimagen = filename;
        }
        delete objEquipo.archivoImagen;

        if (objCertificado.archivoPDF?.base64) {
            const uploadsDir = path.join(__dirname, '../../public/certificados');
            if (!fs.existsSync(uploadsDir)) {
                fs.mkdirSync(uploadsDir, { recursive: true });
            }
            const nombreOriginal = (objCertificado.archivoPDF.nombre ?? 'certificado')
                .replace(/[^a-zA-Z0-9_\-\.]/g, '_')
                .replace(/\.pdf$/i, '');
            const filename = `cert_${Date.now()}_${nombreOriginal}.pdf`;
            fs.writeFileSync(path.join(uploadsDir, filename), Buffer.from(objCertificado.archivoPDF.base64, 'base64'));
            objCertificado.strcertificado = filename;
        }
        delete objCertificado.archivoPDF;

        if (objEquipo.strdisponibilidad && !objEquipo.iddisponibilidad) {
            const listaDisp = await modelodisponibilidad.ListadoDisponibilidadActivos();
            const keyword = objEquipo.strdisponibilidad.toLowerCase();
            const match = (listaDisp.data ?? []).find(d =>
                (d.strdisponibilidad ?? '').toLowerCase().includes(keyword) ||
                keyword.includes((d.strdisponibilidad ?? '').toLowerCase())
            );
            objEquipo.iddisponibilidad = match?.iddisponibilidad ?? null;
        }

        const resultado = await equipoInternoService.guardarEquipoCertificado(objEquipo, objCertificado);
        if (resultado.success) {
            return res.status(201).json({ success: true, mensaje: "Registro exitoso del equipo interno y su certificado", datos: resultado });
        } else {
            return res.status(500).json({ success: false, mensaje: "Error en el registro del equipo interno y su certificado", error: resultado.error });
        }
    } catch (err) {
        console.error("Error en la ruta /IngresarEquipoInternoCertificado:", err);
        return res.status(500).json({ success: false, mensaje: "Error interno del servidor", error: err.message });
    }
};

exports.ListadoEquiposInternos = async (req, res) => {
    try {
        await equipoInternoService.ActualizarEquiposVencidos();
        const listado = await equipoInternoService.ListadoEquiposInternos();
        return res.json({ success: true, datos: listado.data ?? [] });
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.ListadoEquipoPorPrueba = async (req, res) => {
    const { idtipoprueba } = req.params;
    try {
        await equipoInternoService.ActualizarEquiposVencidos();
        const listado = await equipoInternoService.ListadoEquipoPorPrueba(idtipoprueba);
        return res.json({ success: true, datos: listado.data ?? [] });
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.EquiposLibres = async (req, res) => {
    try {
        const resultado = await equipoInternoService.EquiposLibres();
        return res.json({ success: true, datos: resultado.data ?? [] });
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.MiEquipoActivo = async (req, res) => {
    const { idusuario } = req.params;
    try {
        const resultado = await equipoInternoService.MiEquipoActivo(idusuario);
        return res.json({ success: true, datos: resultado.data ?? [] });
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};

exports.ReservarEquipo = async (req, res) => {
    const { idequipointerno, idusuario, strnombretecnico } = req.body;
    try {
        const resultado = await equipoInternoService.CambiarDisponibilidad(idequipointerno, 'Ocupado', idusuario, strnombretecnico);
        try {
            const equipoResp = await equipoInternoService.QueryLibre(`SELECT strequipo FROM tb_equipo_interno WHERE idequipointerno = $1`, [idequipointerno]);
            const nombreEquipo = equipoResp.data?.[0]?.strequipo ?? `Equipo #${idequipointerno}`;
            const supsResp = await equipoInternoService.QueryLibre(`
                SELECT DISTINCT u.idusuario
                   FROM tb_usuario u
                   JOIN tb_perfil p ON p.idusuario = u.idusuario
                   JOIN tb_rol r ON r.idrol = p.idrol
                  WHERE LOWER(r.rol_strnombre) LIKE '%supervis%'
                    AND u.usuario_blestado = TRUE`, []);
            for (const sup of (supsResp.data ?? [])) {
                await equipoInternoService.QueryLibre(`
                    INSERT INTO tb_notificacion (idusuario, idequipointerno, strtitulo, strmensaje)
                     VALUES ($1, $2, $3, $4)`, [sup.idusuario, idequipointerno, 'Equipo solicitado', `${strnombretecnico} ha solicitado el equipo "${nombreEquipo}".`]);
            }
        } catch (_) {}
        return res.json({ success: resultado.success ?? true });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};

exports.DevolverEquipo = async (req, res) => {
    const { idequipointerno, idusuario } = req.body;
    try {
        const resultado = await equipoInternoService.CambiarDisponibilidad(idequipointerno, 'Libre', idusuario, null);
        try {
            const [equipoResp, tecnicoResp] = await Promise.all([
                equipoInternoService.QueryLibre(`SELECT strequipo FROM tb_equipo_interno WHERE idequipointerno = $1`, [idequipointerno]),
                equipoInternoService.QueryLibre(`
                    SELECT TRIM(CONCAT(COALESCE(p.strnombres,''), ' ', COALESCE(p.strapellidos,''))) AS nombre
                       FROM tb_usuario u
                       JOIN tb_persona p ON p.idpersona = u.usuario_idpersona
                      WHERE u.idusuario = $1`, [idusuario]),
            ]);
            const nombreEquipo = equipoResp.data?.[0]?.strequipo ?? `Equipo #${idequipointerno}`;
            const nombreTecnico = tecnicoResp.data?.[0]?.nombre ?? `Usuario #${idusuario}`;
            const supsResp = await equipoInternoService.QueryLibre(`
                SELECT DISTINCT u.idusuario
                   FROM tb_usuario u
                   JOIN tb_perfil p ON p.idusuario = u.idusuario
                   JOIN tb_rol r ON r.idrol = p.idrol
                  WHERE LOWER(r.rol_strnombre) LIKE '%supervis%'
                    AND u.usuario_blestado = TRUE`, []);
            for (const sup of (supsResp.data ?? [])) {
                await equipoInternoService.QueryLibre(`
                    INSERT INTO tb_notificacion (idusuario, idequipointerno, strtitulo, strmensaje)
                     VALUES ($1, $2, $3, $4)`, [sup.idusuario, idequipointerno, 'Equipo devuelto', `${nombreTecnico} ha devuelto el equipo "${nombreEquipo}".`]);
            }
        } catch (_) {}
        return res.json({ success: resultado.success ?? true });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};

exports.CambiarDisponibilidad = async (req, res) => {
    const { idequipointerno, strdisponibilidad } = req.body;
    try {
        const estadoActual = await equipoInternoService.GetEstadoEquipo(idequipointerno);
        const dispActual = (estadoActual.data?.[0]?.strdisponibilidad ?? '').toLowerCase();
        if (dispActual.includes('ocup')) {
            return res.json({ success: false, mensaje: 'No puede cambiar el estado de un equipo que está siendo utilizado por un técnico.' });
        }
        const resultado = await equipoInternoService.CambiarDisponibilidad(idequipointerno, strdisponibilidad, null, null);
        if ((strdisponibilidad ?? '').toLowerCase() === 'mantenimiento') {
            await equipoInternoService.SetEstadoEquipo(idequipointerno, false);
        }
        return res.json({ success: resultado.success ?? true });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};

exports.ToggleEstadoEquipo = async (req, res) => {
    const { idequipointerno, blestado } = req.body;
    try {
        const estadoActual = await equipoInternoService.GetEstadoEquipo(idequipointerno);
        const dispActual = (estadoActual.data?.[0]?.strdisponibilidad ?? '').toLowerCase();
        if (blestado === false && dispActual.includes('ocup')) {
            return res.json({ success: false, mensaje: 'No se puede desactivar un equipo que está siendo utilizado por un técnico.' });
        }
        if (blestado === true && dispActual.includes('ocup')) {
            return res.json({ success: false, mensaje: 'No se puede activar un equipo con estado Ocupado.' });
        }
        await equipoInternoService.SetEstadoEquipo(idequipointerno, blestado);
        return res.json({ success: true });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};

exports.ReporteUsoEquipo = async (req, res) => {
    const { desde, hasta } = req.query;
    try {
        const sentencia = `
            SELECT u.iduso, u.strnombretecnico, e.strequipo, e.strserie, e.strmarca, e.strmodelo, u.dtfechainicio, u.dtfechafin, u.blactivo
              FROM tb_uso_equipo u
              JOIN tb_equipo_interno e ON e.idequipointerno = u.idequipointerno
             WHERE ($1 IS NULL OR DATE(u.dtfechainicio) >= $1)
               AND ($2 IS NULL OR DATE(u.dtfechainicio) <= $2)
             ORDER BY u.dtfechainicio DESC
        `;
        const resultado = await equipoInternoService.QueryLibre(sentencia, [desde ?? null, hasta ?? null]);
        return res.json({ success: true, datos: resultado.data ?? [] });
    } catch (err) {
        return res.json({ success: false, datos: [] });
    }
};
