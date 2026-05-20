const express = require('express');
const router = express.Router();
const usuarioController = require('../../controller/autenticacion/usuarioController');

router.get('/ListadoUsuarioTodos/', usuarioController.ListadoUsuarioTodos);
router.get('/ListadoUsuarioPersonaTodos/', usuarioController.ListadoUsuarioPersonaTodos);
router.post('/CrearUsuario', usuarioController.CrearUsuario);
router.put('/ActualizarUsuarioCompleto', usuarioController.ActualizarUsuarioCompleto);
router.put('/ActualizarUsuarioEstado/:idUsuario/:blEstado', usuarioController.ActualizarUsuarioEstado);
router.get('/ObtenerUsuarioDadoId/:idUsuario', usuarioController.ObtenerUsuarioDadoId);
router.get('/RolesUsuario/:idUsuario', usuarioController.RolesUsuario);
router.get('/PerfilUsuario/:idusuario', usuarioController.PerfilUsuario);
router.post('/CambiarPassword', usuarioController.CambiarPassword);

module.exports = router;
