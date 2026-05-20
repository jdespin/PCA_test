const express = require('express');
const router = express.Router();
const rolController = require('../../controller/autenticacion/rolController');

router.get('/ListadoRolTodos/', rolController.ListadoRolTodos);
router.get('/ListadoRolActivos/', rolController.ListadoRolActivos);
router.post('/CrearRol', rolController.CrearRol);
router.put('/ActualizarRol', rolController.ActualizarRol);
router.put('/ActualizarRolEstado/:idRol/:blEstado', rolController.ActualizarRolEstado);
router.get('/ObtenerRolDadoId/:idRol', rolController.ObtenerRolDadoId);
router.delete('/EliminarRegistroRol/:idRol', rolController.EliminarRegistroRol);

module.exports = router;
