const validationService = require('../services/validation.service');
const { sendSuccess, sendError } = require('../utils/response.util');

const validate = async (req, res) => {
  const { cpf } = req.body;
  const cleanCpf = (cpf || '').replace(/\D/g, '');

  if (cleanCpf.length !== 11) {
    return sendError(res, 'CPF inválido.', 422);
  }

  const registration = await validationService.findActiveByCpf(cleanCpf);

  if (!registration) {
    return sendError(res, 'Carteirinha não encontrada para este CPF.', 404);
  }

  const isActive = registration.status === 'active';

  if (isActive) {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    await validationService.logValidation(registration.id, ip);
  }

  return sendSuccess(res, {
    valid: isActive,
    status: registration.status,
    registration: {
      name: registration.name,
      school_name: registration.school_name,
      grade: registration.grade,
      shift: registration.shift,
      education_level: registration.education_level,
      activated_at: registration.activated_at,
    },
  });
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

module.exports = { validate, listValidations };
