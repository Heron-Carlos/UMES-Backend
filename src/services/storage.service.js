const { supabaseAdmin } = require('../config/supabase');

const BUCKETS = {
  photos: 'photos',
  documents: 'documents',
  paymentProofs: 'payment-proofs',
};

const uploadFile = async (bucket, filePath, fileBuffer, mimeType) => {
  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(filePath, fileBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Erro no upload: ${error.message}`);
  }

  const { data: urlData } = supabaseAdmin.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return urlData.publicUrl;
};

const uploadPhoto = (registrationId, fileBuffer, mimeType) => {
  const ext = mimeType.split('/')[1];
  const path = `${registrationId}/photo.${ext}`;
  return uploadFile(BUCKETS.photos, path, fileBuffer, mimeType);
};

const uploadDocument = (registrationId, fileBuffer, mimeType) => {
  const ext = mimeType.split('/')[1];
  const path = `${registrationId}/document.${ext}`;
  return uploadFile(BUCKETS.documents, path, fileBuffer, mimeType);
};

const uploadPaymentProof = (registrationId, fileBuffer, mimeType) => {
  const ext = mimeType.split('/')[1];
  const path = `${registrationId}/proof.${ext}`;
  return uploadFile(BUCKETS.paymentProofs, path, fileBuffer, mimeType);
};

const getSignedUrl = async (bucket, filePath) => {
  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .createSignedUrl(filePath, 3600);

  if (error) {
    return null;
  }

  return data.signedUrl;
};

module.exports = {
  uploadPhoto,
  uploadDocument,
  uploadPaymentProof,
  getSignedUrl,
  BUCKETS,
};
