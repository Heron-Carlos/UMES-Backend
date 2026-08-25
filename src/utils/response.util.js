const sendSuccess = (res, data, statusCode = 200) => {
  res.status(statusCode).json({ success: true, data });
};

const sendError = (res, message, statusCode = 400) => {
  res.status(statusCode).json({ success: false, message });
};

const sendCreated = (res, data) => {
  sendSuccess(res, data, 201);
};

module.exports = { sendSuccess, sendError, sendCreated };
