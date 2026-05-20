const express = require('express');
const router = express.Router();
const reporteController = require('../../controller/reporte/reporteController');

router.post('/SincronizarReporte', reporteController.SincronizarReporte);
router.get('/ListarReportes', reporteController.ListarReportes);
router.get('/DetalleReporte/:idorden', reporteController.DetalleReporte);
router.get('/FotoEquipo/:idfotoequipo', reporteController.FotoEquipo);
router.get('/GenerarPDF/:idorden', reporteController.GenerarPDF);
router.get('/DescargarFotosZIP/:idorden', reporteController.DescargarFotosZIP);

module.exports = router;
