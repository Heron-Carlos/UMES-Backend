const { validationResult } = require('express-validator');
const { sendError } = require('../utils/response.util');

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg).join(', ');
    return sendError(res, messages, 422);
  }

  return next();
};

module.exports = validate;
