const express = require('express');
const router = express.Router();
const tecnicoTurnoController = require('../../controller/admin/tecnicoTurnoController');

router.get('/ObtenerTurnosTecnicosHoy', tecnicoTurnoController.ObtenerTurnosTecnicosHoy);
router.get('/ObtenerTurnosTecnico/:idusuario', tecnicoTurnoController.ObtenerTurnosTecnico);
router.post('/GuardarTurnosTecnico', tecnicoTurnoController.GuardarTurnosTecnico);

module.exports = router;
