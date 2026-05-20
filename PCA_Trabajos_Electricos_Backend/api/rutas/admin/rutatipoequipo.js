const express = require('express');
const router = express.Router();
const tipoEquipoController = require('../../controller/admin/tipoEquipoController');

router.get('/ListadoTipoEquipoActivo/', tipoEquipoController.ListadoTipoEquipoActivo);

module.exports = router;
