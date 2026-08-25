const { verifyToken } = require('../utils/token.util');
const { sendError } = require('../utils/response.util');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Token de autenticação não fornecido.', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.admin = decoded;
    return next();
  } catch {
    return sendError(res, 'Token inválido ou expirado.', 401);
  }
};

module.exports = authMiddleware;
