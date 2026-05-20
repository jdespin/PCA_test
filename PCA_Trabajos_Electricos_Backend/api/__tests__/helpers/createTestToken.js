const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'jwt_secreto_para_tests_pca_2026';

/**
 * Genera un JWT de prueba con el payload dado.
 * Útil para testear el authMiddleware directamente.
 */
function createTestToken(payload = {}, options = {}) {
  return jwt.sign(
    { idusuario: 999, rol: 'test', ...payload },
    SECRET,
    { expiresIn: '1h', ...options }
  );
}

function createExpiredToken(payload = {}) {
  return jwt.sign(
    { idusuario: 999, ...payload },
    SECRET,
    { expiresIn: '-1s' }
  );
}

module.exports = { createTestToken, createExpiredToken, SECRET };
