const authService = require('../services/auth.service');
const { sendSuccess, sendError, sendCreated } = require('../utils/response.util');

const login = async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login(email, password);

  if (!result) {
    return sendError(res, 'Email ou senha inválidos.', 401);
  }

  return sendSuccess(res, result);
};

const createAdmin = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const admin = await authService.createAdmin({ name, email, password });
    return sendCreated(res, admin);
  } catch (err) {
    return sendError(res, err.message);
  }
};

const listAdmins = async (req, res) => {
  try {
    const admins = await authService.listAdmins();
    return sendSuccess(res, admins);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const removeAdmin = async (req, res) => {
  const { id } = req.params;

  if (req.admin.id === id) {
    return sendError(res, 'Você não pode remover sua própria conta.', 400);
  }

  try {
    await authService.removeAdmin(id);
    return sendSuccess(res, { message: 'Administrador removido com sucesso.' });
  } catch (err) {
    return sendError(res, err.message);
  }
};

module.exports = { login, createAdmin, listAdmins, removeAdmin };
