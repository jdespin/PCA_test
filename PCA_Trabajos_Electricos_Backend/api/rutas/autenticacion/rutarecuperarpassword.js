const express = require('express');
const router = express.Router();
const recuperarPasswordController = require('../../controller/autenticacion/recuperarPasswordController');

router.post('/recuperarPassword', recuperarPasswordController.recuperarPassword);

module.exports = router;
