const express = require('express');
const router = express.Router();
const notificacionController = require('../../controller/notificacion/notificacionController');

router.get('/NotificacionesUsuario/:idUsuario', notificacionController.NotificacionesUsuario);
router.put('/MarcarLeida/:idnotificacion', notificacionController.MarcarLeida);
router.put('/MarcarTodasLeidas/:idUsuario', notificacionController.MarcarTodasLeidas);

module.exports = router;
