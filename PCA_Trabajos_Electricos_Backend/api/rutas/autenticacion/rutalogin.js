const express = require('express');
const router = express.Router();
const loginController = require('../../controller/autenticacion/loginController');

router.get('/Login/:Usuario/:Password', loginController.Login);
router.post('/LoginApp', loginController.LoginApp);
router.get('/LoginApp/:Usuario/:Password/:AppType', loginController.LoginApp);
router.get('/EncriptarToken/:token', loginController.EncriptarToken);
router.get('/DesencriptarToken/:token', loginController.DesencriptarToken);

module.exports = router;
