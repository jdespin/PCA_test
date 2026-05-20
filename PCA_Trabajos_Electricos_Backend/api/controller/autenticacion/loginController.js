const loginService = require('../../services/autenticacion/loginService');

exports.Login = async (req, res) => {
    try {
        const { Usuario, Password } = req.params;
        const resultado = await loginService.ValidarCredenciales(Usuario, Password);
        return res.json({
            success: resultado.success,
            idUsuario: resultado.idUsuario,
            mensaje: resultado.mensaje
        });
    } catch (err) {
        return res.json({ success: false, mensaje: "Error en el proceso de login" });
    }
};

exports.LoginApp = async (req, res) => {
    try {
        const usuario  = req.body?.usuario  ?? req.params?.Usuario;
        const password = req.body?.password ?? req.params?.Password;
        const appType  = req.body?.appType  ?? req.params?.AppType;
        if (!usuario || !password || !appType) {
            return res.status(400).json({ success: false, mensaje: 'Datos de acceso incompletos' });
        }
        const resultado = await loginService.ValidarCredencialesApp(usuario, password, appType);
        return res.json({
            success: resultado.success,
            idUsuario: resultado.idUsuario ?? null,
            nombre: resultado.nombre ?? '',
            apellido: resultado.apellido ?? '',
            correo: resultado.correo ?? '',
            roles: resultado.roles ?? [],
            token: resultado.token ?? null,
            mensaje: resultado.mensaje
        });
    } catch (err) {
        return res.json({
            success: false,
            idUsuario: null,
            roles: [],
            token: null,
            mensaje: "Error en el proceso de login"
        });
    }
};

exports.EncriptarToken = async (req, res) => {
    try {
        const token = decodeURIComponent(req.params.token);
        const resultado = await loginService.EncriptarToken(token);
        return res.json(resultado);
    } catch (error) {
        return res.status(500).json({ success: false, mensaje: "Error en la encriptación del token" });
    }
};

exports.DesencriptarToken = async (req, res) => {
    try {
        const { token } = req.params;
        if (!token) {
            return res.status(400).json({ success: false, mensaje: "El token proporcionado es inválido o está vacío." });
        }
        const resultado = await loginService.DesencriptarToken(token);
        return res.json(resultado);
    } catch (error) {
        return res.status(500).json({ success: false, mensaje: "Error en la desencriptación del token" });
    }
};
