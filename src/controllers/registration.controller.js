const registrationService = require('../services/registration.service');
const storageService = require('../services/storage.service');
const pixService = require('../services/pix.service');
const qrcodeService = require('../services/qrcode.service');
const env = require('../config/env');
const { sendSuccess, sendError, sendCreated } = require('../utils/response.util');

const create = async (req, res) => {
  try {
    const registration = await registrationService.create(req.body);
    return sendCreated(res, registration);
  } catch (err) {
    return sendError(res, err.message);
  }
};

const formatPixKeyForDisplay = (key, keyType) => {
  const type = String(keyType || '').toUpperCase();
  const digits = String(key).replace(/\D/g, '');

  if (type === 'CNPJ' && digits.length === 14) {
    return digits.replace(
      /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
      '$1.$2.$3/$4-$5'
    );
  }

  return key;
};

const getPixInfo = async (_req, res) => {
  try {
    const payload = pixService.buildPixPayload();
    const qrCodeDataUrl = await qrcodeService.generateQRCodeDataUrl(payload);

    return sendSuccess(res, {
      pixPayload: payload,
      qrCode: qrCodeDataUrl,
      amount: env.pix.amount,
      merchantName: env.pix.merchantName,
      pixKey: formatPixKeyForDisplay(env.pix.key, env.pix.keyType),
      pixKeyType: env.pix.keyType,
    });
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const uploadProof = async (req, res) => {
  const { id } = req.params;

  if (!req.file) {
    return sendError(res, 'Arquivo de comprovante não enviado.');
  }

  try {
    const proofUrl = await storageService.uploadPaymentProof(
      id,
      req.file.buffer,
      req.file.mimetype
    );

    const updated = await registrationService.updateProof(id, proofUrl);
    return sendSuccess(res, updated);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const uploadPhoto = async (req, res) => {
  const { id } = req.params;

  if (!req.file) {
    return sendError(res, 'Arquivo de foto não enviado.');
  }

  try {
    const photoUrl = await storageService.uploadPhoto(
      id,
      req.file.buffer,
      req.file.mimetype
    );

    const { supabaseAdmin } = require('../config/supabase');
    await supabaseAdmin
      .from('registrations')
      .update({ photo_url: photoUrl })
      .eq('id', id);

    return sendSuccess(res, { photoUrl });
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const uploadDocument = async (req, res) => {
  const { id } = req.params;

  if (!req.file) {
    return sendError(res, 'Arquivo de documento não enviado.');
  }

  try {
    const documentUrl = await storageService.uploadDocument(
      id,
      req.file.buffer,
      req.file.mimetype
    );

    const { supabaseAdmin } = require('../config/supabase');
    await supabaseAdmin
      .from('registrations')
      .update({ document_url: documentUrl })
      .eq('id', id);

    return sendSuccess(res, { documentUrl });
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const getByCpf = async (req, res) => {
  const { cpf } = req.params;
  const cleanCpf = cpf.replace(/\D/g, '');

  const registration = await registrationService.findByCpf(cleanCpf);

  if (!registration) {
    return sendError(res, 'Cadastro não encontrado.', 404);
  }

  return sendSuccess(res, registration);
};

const activateCard = async (req, res) => {
  const { token } = req.params;

  try {
    const result = await registrationService.activate(token);

    if (!result) {
      return sendError(res, 'Token de ativação inválido.', 404);
    }

    return sendSuccess(res, result);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

const activateByCode = async (req, res) => {
  const { cpf, card_code } = req.body;

  if (!cpf || !card_code) {
    return sendError(res, 'CPF e código da carteirinha são obrigatórios.', 400);
  }

  const cleanCpf = cpf.replace(/\D/g, '');

  try {
    const result = await registrationService.activateByCode(cleanCpf, card_code);

    if (result.notFound) {
      return sendError(res, 'CPF ou código da carteirinha inválido.', 404);
    }

    if (result.notReady) {
      return sendError(res, 'A carteirinha ainda não foi liberada para ativação. Aguarde a entrega.', 422);
    }

    return sendSuccess(res, result);
  } catch (err) {
    return sendError(res, err.message, 500);
  }
};

module.exports = {
  create,
  getPixInfo,
  uploadProof,
  uploadPhoto,
  uploadDocument,
  getByCpf,
  activateCard,
  activateByCode,
};
