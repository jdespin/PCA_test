const jwt = require('jsonwebtoken');

async function authenticateToken(req, res, next) {
  let token = req.header('Authorization');
  if (!token) {
    return res.status(401).json({ success: false, error: 'El servicio web no tiene token en la cabecera.' });
  }
  token = token.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: err.name === 'TokenExpiredError' ? 'Token Expirado' : 'Token Inválido' });
  }
}


module.exports = authenticateToken;
