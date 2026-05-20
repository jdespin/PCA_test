const express = require('express');
const router = express.Router();
const ordenController = require('../../controller/orden/ordenController');

router.get('/ConteoOrdenes', ordenController.ConteoOrdenes);
router.post('/CrearOrden', ordenController.CrearOrden);
router.get('/ListarOrdenes', ordenController.ListarOrdenes);
router.get('/ListarOrdenes/:estado', ordenController.ListarOrdenes);
router.get('/DetalleOrden/:idorden', ordenController.DetalleOrden);
router.put('/CambiarEstado/:idorden', ordenController.CambiarEstado);
router.delete('/EliminarOrden/:idorden', ordenController.EliminarOrden);
router.put('/ActualizarOrden/:idorden', ordenController.ActualizarOrden);
router.get('/OrdenesUsuario/:idusuario/:estado', ordenController.OrdenesUsuario);
router.get('/OrdenesEvaluadas/:idusuario', ordenController.OrdenesEvaluadas);

module.exports = router;
