const express = require('express');
const router = express.Router();
const perfilController = require('../../controller/autenticacion/perfilController');

router.get('/ListadoPerfilTodos/', perfilController.ListadoPerfilTodos);
router.get('/ListadoPerfilUsuarioRoles/:idusuario', perfilController.ListadoPerfilUsuarioRoles);
router.put('/ActualizarPerfilEstado', perfilController.ActualizarPerfilEstado);

module.exports = router;
