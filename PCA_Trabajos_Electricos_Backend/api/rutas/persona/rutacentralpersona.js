const express = require('express');
const router = express.Router();
const personaController = require('../../controller/persona/personaController');

router.get('/ListadoPersonaTodos/', personaController.ListadoPersonaTodos);
router.get('/EncontrarPersonaDadoCedula/:cedula', personaController.EncontrarPersonaDadoCedula);
router.get('/ObtenerPersonaId/:idpersona', personaController.ObtenerPersonaId);
router.get('/ObtenerPersonaFoto/:idpersona', personaController.ObtenerPersonaFoto);

router.post('/IngresarPersona', personaController.IngresarPersona);
router.post('/IngresarPersonaFoto', personaController.IngresarPersonaFoto);

router.put('/ActualizarPersona/', personaController.ActualizarPersona);
router.put('/ActualizarPersonaFoto', personaController.ActualizarPersonaFoto);
router.get('/ActualizarPersonaEstado/:idPersona/:blEstado', personaController.ActualizarPersonaEstado);

module.exports = router;
