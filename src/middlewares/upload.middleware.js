const multer = require('multer');
const { sendError } = require('../utils/response.util');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_FILE_SIZE_MB = 5;

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
    return;
  }
  cb(new Error('Tipo de arquivo não permitido. Use JPG, PNG, WEBP ou PDF.'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
});

const handleMulterError = (err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    return sendError(res, `Erro no upload: ${err.message}`, 400);
  }

  if (err) {
    return sendError(res, err.message, 400);
  }

  return next();
};

module.exports = { upload, handleMulterError };
