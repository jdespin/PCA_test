const express = require('express');
const router = express.Router();
const disponibilidadController = require('../../controller/admin/disponibilidadController');

router.get('/ListadoDisponibilidadActivos/', disponibilidadController.ListadoDisponibilidadActivos);

module.exports = router;
