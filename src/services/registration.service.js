const { supabaseAdmin } = require('../config/supabase');

const create = async (registrationData) => {
  const { data, error } = await supabaseAdmin
    .from('registrations')
    .insert(registrationData)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

const findByCpf = async (cpf) => {
  const { data, error } = await supabaseAdmin
    .from('registrations')
    .select(
      'id, name, email, cpf, status, activation_token, created_at, updated_at, photo_url'
    )
    .eq('cpf', cpf)
    .single();

  if (error) {
    return null;
  }

  return data;
};

const updateProof = async (id, paymentProofUrl) => {
  const { data, error } = await supabaseAdmin
    .from('registrations')
    .update({ payment_proof_url: paymentProofUrl, status: 'payment_review' })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

const activate = async (token) => {
  const { data: registration, error: findError } = await supabaseAdmin
    .from('registrations')
    .select('*')
    .eq('activation_token', token)
    .single();

  if (findError || !registration) {
    return null;
  }

  if (registration.status !== 'card_delivered') {
    return { alreadyActive: registration.status === 'active', registration };
  }

  const { data, error } = await supabaseAdmin
    .from('registrations')
    .update({ status: 'active', activated_at: new Date().toISOString() })
    .eq('activation_token', token)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return { activated: true, registration: data };
};

const activateByCode = async (cpf, cardCode) => {
  const normalizedCode = cardCode.toUpperCase().trim();

  const { data: reg, error } = await supabaseAdmin
    .from('registrations')
    .select('*')
    .eq('cpf', cpf)
    .eq('card_code', normalizedCode)
    .single();

  if (error || !reg) return { notFound: true };
  if (reg.status === 'active') return { alreadyActive: true, registration: reg };
  if (reg.status !== 'card_delivered') return { notReady: true, registration: reg };

  const { data, error: updateError } = await supabaseAdmin
    .from('registrations')
    .update({ status: 'active', activated_at: new Date().toISOString() })
    .eq('id', reg.id)
    .select()
    .single();

  if (updateError) throw new Error(updateError.message);
  return { activated: true, registration: data };
};

module.exports = { create, findByCpf, updateProof, activate, activateByCode };
