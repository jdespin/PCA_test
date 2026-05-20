const express = require('express');
const router = express.Router();
const tipoPruebaController = require('../../controller/admin/tipoPruebaController');

router.get('/ListadoTipoPruebaActivos/', tipoPruebaController.ListadoTipoPruebaActivos);

module.exports = router;
