const { supabaseAdmin } = require('../config/supabase');

const VALID_STATUS_TRANSITIONS = {
  pending_payment: ['payment_review'],
  payment_review: ['payment_approved', 'pending_payment'],
  payment_approved: ['card_production'],
  card_production: ['card_delivered'],
  card_delivered: ['active'],
  active: [],
};

const list = async ({ page = 1, limit = 20, status, search }) => {
  const offset = (page - 1) * limit;

  let query = supabaseAdmin
    .from('registrations')
    .select(
      'id, name, email, cpf, phone, status, school_name, grade, shift, created_at, updated_at, photo_url',
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (status) {
    query = query.eq('status', status);
  }

  if (search) {
    query = query.or(`name.ilike.%${search}%,cpf.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const { data, error, count } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return { registrations: data, total: count, page, limit };
};

const findById = async (id) => {
  const { data, error } = await supabaseAdmin
    .from('registrations')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    return null;
  }

  return data;
};

const updateStatus = async (id, newStatus, adminNotes) => {
  const current = await findById(id);

  if (!current) {
    throw new Error('Cadastro não encontrado.');
  }

  const allowed = VALID_STATUS_TRANSITIONS[current.status] || [];

  if (!allowed.includes(newStatus)) {
    throw new Error(
      `Transição de status inválida: ${current.status} → ${newStatus}`
    );
  }

  const updatePayload = { status: newStatus };

  if (adminNotes !== undefined) {
    updatePayload.admin_notes = adminNotes;
  }

  const { data, error } = await supabaseAdmin
    .from('registrations')
    .update(updatePayload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

const getDashboardStats = async () => {
  const { data, error } = await supabaseAdmin
    .from('registrations')
    .select('status', { count: 'exact' });

  if (error) {
    throw new Error(error.message);
  }

  const stats = {
    total: data.length,
    pending_payment: 0,
    payment_review: 0,
    payment_approved: 0,
    card_production: 0,
    card_delivered: 0,
    active: 0,
  };

  data.forEach(({ status }) => {
    if (stats[status] !== undefined) {
      stats[status]++;
    }
  });

  return stats;
};

const setCardCode = async (id, cardCode) => {
  const normalized = cardCode.toUpperCase().trim();

  const { data, error } = await supabaseAdmin
    .from('registrations')
    .update({ card_code: normalized })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

const getFileUrls = async (id) => {
  const { data, error } = await supabaseAdmin
    .from('registrations')
    .select('photo_url, document_url, payment_proof_url')
    .eq('id', id)
    .single();

  if (error || !data) return null;

  const sign = async (publicUrl, bucket) => {
    if (!publicUrl) return null;
    const pathMatch = publicUrl.match(new RegExp(`${bucket}/(.+)$`));
    if (!pathMatch) return publicUrl;
    const { data: signed } = await supabaseAdmin.storage
      .from(bucket)
      .createSignedUrl(pathMatch[1], 3600);
    return signed?.signedUrl || null;
  };

  const [photoSigned, docSigned, proofSigned] = await Promise.all([
    sign(data.photo_url, 'photos'),
    sign(data.document_url, 'documents'),
    sign(data.payment_proof_url, 'payment-proofs'),
  ]);

  return {
    photo_url: photoSigned,
    document_url: docSigned,
    payment_proof_url: proofSigned,
  };
};

module.exports = { list, findById, updateStatus, getDashboardStats, setCardCode, getFileUrls };
