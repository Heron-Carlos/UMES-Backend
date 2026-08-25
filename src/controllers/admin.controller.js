const adminService = require('../services/admin.service');
const validationService = require('../services/validation.service');
const { sendSuccess, sendError } = require('../utils/response.util');

const listRegistrations = async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;

  try {
    const result = await adminService.list({
      page: Number(page),
      limit: Number(limit),
      status,
      search,
    });
    return sendSuccess(res, result);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const getRegistration = async (req, res) => {
  const { id } = req.params;

  const registration = await adminService.findById(id);

  if (!registration) {
    return sendError(res, 'Cadastro não encontrado.', 404);
  }

  return sendSuccess(res, registration);
};

const updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status, adminNotes } = req.body;

  try {
    const updated = await adminService.updateStatus(id, status, adminNotes);
    return sendSuccess(res, updated);
  } catch (err) {
    return sendError(res, err.message);
  }
};

const getDashboardStats = async (_req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    return sendSuccess(res, stats);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const listValidations = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  try {
    const result = await validationService.listValidations({ page, limit });
    return sendSuccess(res, result);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const getFileUrls = async (req, res) => {
  const { id } = req.params;
  try {
    const urls = await adminService.getFileUrls(id);
    if (!urls) return sendError(res, 'Cadastro não encontrado.', 404);
    return sendSuccess(res, urls);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const setCardCode = async (req, res) => {
  const { id } = req.params;
  const { card_code } = req.body;

  if (!card_code || card_code.trim().length < 3) {
    return sendError(res, 'Código da carteirinha deve ter pelo menos 3 caracteres.', 400);
  }

  try {
    const updated = await adminService.setCardCode(id, card_code);
    return sendSuccess(res, updated);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

module.exports = {
  listRegistrations,
  getRegistration,
  updateStatus,
  getDashboardStats,
  listValidations,
  getFileUrls,
  setCardCode,
};
