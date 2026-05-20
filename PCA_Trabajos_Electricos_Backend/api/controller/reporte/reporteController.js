const reporteService = require('../../services/reporte/reporteService');
const { GenerarPDFReporte } = require('../../modelo/reporte/generarPDF'); // Maintain backward compatibility or move it

exports.SincronizarReporte = async (req, res) => {
  try {
    const result = await reporteService.SincronizarReporte(req.body);
    res.json(result);
  } catch (e) {
    console.error('POST /SincronizarReporte:', e);
    res.status(500).json({ success: false, mensaje: e.message });
  }
};

exports.ListarReportes = async (req, res) => {
  try {
    const result = await reporteService.ListarReportes();
    res.json(result);
  } catch (e) {
    res.status(500).json({ success: false, mensaje: e.message });
  }
};

exports.DetalleReporte = async (req, res) => {
  try {
    const result = await reporteService.DetalleReporte(Number(req.params.idorden));
    res.json(result);
  } catch (e) {
    res.status(500).json({ success: false, mensaje: e.message });
  }
};

exports.FotoEquipo = async (req, res) => {
  try {
    const result = await reporteService.ObtenerFotoEquipo(Number(req.params.idfotoequipo));
    res.json(result);
  } catch (e) {
    res.status(500).json({ success: false, mensaje: e.message });
  }
};

exports.GenerarPDF = async (req, res) => {
  try {
    const result = await GenerarPDFReporte(Number(req.params.idorden));
    if (!result.success) return res.status(404).json(result);
    const buf = Buffer.isBuffer(result.buffer) ? result.buffer : Buffer.from(result.buffer);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${result.filename}"`,
      'Content-Length': buf.length,
    });
    res.end(buf);
  } catch (e) {
    console.error('GET /GenerarPDF:', e);
    res.status(500).json({ success: false, mensaje: e.message });
  }
};

exports.DescargarFotosZIP = async (req, res) => {
  try {
    await reporteService.ProcesarZIPFotos(Number(req.params.idorden), res);
  } catch (e) {
    console.error('GET /DescargarFotosZIP:', e);
    if (!res.headersSent) res.status(500).json({ success: false, mensaje: e.message });
  }
};
