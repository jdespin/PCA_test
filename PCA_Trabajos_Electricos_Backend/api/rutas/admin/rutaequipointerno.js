const express = require('express');
const router = express.Router();
const equipoInternoController = require('../../controller/admin/equipoInternoController');

router.post('/IngresarEquipoInternoCertificado', equipoInternoController.IngresarEquipoInternoCertificado);
router.get('/ListadoEquiposInternos/', equipoInternoController.ListadoEquiposInternos);
router.get('/ListadoEquipoPorPrueba/:idtipoprueba', equipoInternoController.ListadoEquipoPorPrueba);
router.get('/EquiposLibres', equipoInternoController.EquiposLibres);
router.get('/MiEquipoActivo/:idusuario', equipoInternoController.MiEquipoActivo);
router.post('/ReservarEquipo', equipoInternoController.ReservarEquipo);
router.post('/DevolverEquipo', equipoInternoController.DevolverEquipo);
router.post('/CambiarDisponibilidad', equipoInternoController.CambiarDisponibilidad);
router.post('/ToggleEstadoEquipo', equipoInternoController.ToggleEstadoEquipo);
router.get('/ReporteUsoEquipo', equipoInternoController.ReporteUsoEquipo);

module.exports = router;
