const { iniciarTransaccion, commitTransaccion, rollbackTransaccion } = require('../../procesos/transacciones');
const reporteRepository = require('../../repository/reporte/reporteRepository');
const archiver = require('archiver');
const sharp = require('sharp');

exports.SincronizarReporte = async function (objSync) {
  const client = await iniciarTransaccion();
  try {
    const { idorden, idusuario, reporteOrden, reportesEquipo, fotosEquipo } = objSync;

    await reporteRepository.EliminarReportesAnteriores(client, idorden, idusuario);
    await reporteRepository.InsertarReporteOrden(client, idorden, idusuario, reporteOrden);
    await reporteRepository.InsertarReporteEquipo(client, idorden, idusuario, reportesEquipo);
    await reporteRepository.InsertarFotosEquipo(client, idorden, idusuario, fotosEquipo);

    const terminadoNorm = (reporteOrden?.terminado ?? '').toLowerCase();
    await reporteRepository.FinalizarOrden(client, idorden, terminadoNorm);

    const supervisor = await reporteRepository.ObtenerSupervisorOrden(client, idorden, idusuario);
    if (supervisor?.idusuariocreador && supervisor.idusuariocreador !== idusuario) {
      await reporteRepository.InsertarNotificacion(client, supervisor.idusuariocreador, idorden, 'Reporte técnico recibido', `${supervisor.nombre_tecnico} ha enviado el reporte de la orden #${idorden}. La orden está lista para evaluación.`);
    }

    await commitTransaccion(client);
    return { success: true, mensaje: 'Reporte sincronizado correctamente' };
  } catch (error) {
    await rollbackTransaccion(client);
    console.error('Error SincronizarReporte:', error);
    return { success: false, mensaje: error.message };
  }
};

exports.ListarReportes = async function () {
  const resp = await reporteRepository.ListarReportes();
  return { success: true, datos: resp.data ?? [] };
};

exports.DetalleReporte = async function (idorden) {
  const [rOrden, rRepOrden, rRepEquipo, rFotosEquipo] = await Promise.all([
    reporteRepository.DetalleOrden(idorden),
    reporteRepository.ReportesOrden(idorden),
    reporteRepository.ReportesEquipo(idorden),
    reporteRepository.FotosEquipo(idorden),
  ]);

  const orden = (rOrden.data ?? [])[0] ?? null;
  if (!orden) return { success: false, mensaje: 'Orden no encontrada' };

  return {
    success: true,
    dato: {
      ...orden,
      reportesOrden: rRepOrden.data ?? [],
      reportesEquipo: rRepEquipo.data ?? [],
      fotosEquipo: rFotosEquipo.data ?? [],
    },
  };
};

exports.ObtenerFotoEquipo = async function (idfotoequipo) {
  const resp = await reporteRepository.ObtenerFotoEquipo(idfotoequipo);
  const row = (resp.data ?? [])[0];
  if (!row || !row.bytfoto) return { success: false, mensaje: 'Foto no encontrada' };
  const base64 = Buffer.from(row.bytfoto).toString('base64');
  return { success: true, base64, mimetype: row.strmimetype };
};

exports.ObtenerFotosOrden = async function (idorden) {
  const resp = await reporteRepository.ObtenerFotosOrden(idorden);
  return { success: true, fotos: resp.data ?? [] };
};

async function aplicarMarcaAgua(buffer, etiqueta) {
  const img = sharp(buffer);
  const meta = await img.metadata();
  const w = meta.width || 800;
  const h = meta.height || 600;
  const barH = Math.max(40, Math.round(h * 0.08));
  const fs = Math.round(barH * 0.48);
  const textY = Math.round(barH * 0.5 + fs * 0.35);
  const label = (etiqueta || '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  const svg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <rect x="0" y="0" width="${w}" height="${barH}" fill="rgba(0,0,0,0.6)"/>
      <text x="${Math.round(w / 2)}" y="${textY}"
        text-anchor="middle" font-family="Arial,sans-serif"
        font-size="${fs}" font-weight="bold" fill="white" letter-spacing="2">
        COMPANY PCA
      </text>
      <rect x="0" y="${h - barH}" width="${w}" height="${barH}" fill="rgba(0,0,0,0.6)"/>
      <text x="${Math.round(w / 2)}" y="${h - barH + textY}"
        text-anchor="middle" font-family="Arial,sans-serif"
        font-size="${fs}" font-weight="normal" fill="white">
        ${label}
      </text>
    </svg>`);

  return img.composite([{ input: svg, blend: 'over' }]).jpeg({ quality: 88 }).toBuffer();
}

exports.ProcesarZIPFotos = async function (idorden, res) {
  const { fotos } = await exports.ObtenerFotosOrden(idorden);

  if (!fotos || !fotos.length) {
    return res.status(404).json({ success: false, mensaje: 'No hay fotos para esta orden' });
  }

  res.writeHead(200, {
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachment; filename="fotos_orden_${idorden}.zip"`,
  });

  const archive = archiver('zip', { zlib: { level: 6 } });
  archive.pipe(res);

  const usados = new Map();
  for (const foto of fotos) {
    if (!foto.bytfoto) continue;
    const raw = Buffer.isBuffer(foto.bytfoto) ? foto.bytfoto : Buffer.from(foto.bytfoto);

    let processed;
    try { processed = await aplicarMarcaAgua(raw, foto.stretiqueta); } catch { processed = raw; }

    const carpeta = (foto.strtipoequipo || 'General').replace(/[/\\]/g, '_');
    let nombre = (foto.strfilename || `foto_${foto.idfotoequipo}.jpg`).replace(/[/\\]/g, '_');
    if (!nombre.match(/\.(jpe?g|png|webp)$/i)) nombre += '.jpg';

    const clave = `${carpeta}/${nombre}`;
    const count = usados.get(clave) ?? 0;
    usados.set(clave, count + 1);
    const entrada = count === 0 ? clave : `${carpeta}/${count}_${nombre}`;

    archive.append(processed, { name: entrada });
  }
  await archive.finalize();
};
