const express = require('express');
const router = express.Router();
const equipoExternoController = require('../../controller/admin/equipoExternoController');

router.post('/VerificarIdentificadorEquipoExterno', equipoExternoController.VerificarIdentificadorEquipoExterno);
router.post('/IngresarEquipoExterno', equipoExternoController.IngresarEquipoExterno);
router.get('/ListadoEquiposExternos/', equipoExternoController.ListadoEquiposExternos);
router.put('/ToggleEstadoEquipoExterno/:id', equipoExternoController.ToggleEstadoEquipoExterno);
router.get('/EquipoExternoIdentificador/:identificador', equipoExternoController.EquipoExternoIdentificador);

module.exports = router;
