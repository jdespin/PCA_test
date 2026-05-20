const express = require('express');
const router = express.Router();
const turnoController = require('../../controller/admin/turnoController');

router.get('/ListadoTurnoTodos', turnoController.ListadoTurnoTodos);
router.post('/CrearTurno', turnoController.CrearTurno);
router.put('/ActualizarTurno', turnoController.ActualizarTurno);
router.put('/ActualizarTurnoEstado/:idTurno/:blEstado', turnoController.ActualizarTurnoEstado);

module.exports = router;
