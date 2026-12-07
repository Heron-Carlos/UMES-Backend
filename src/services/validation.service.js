const { supabaseAdmin } = require('../config/supabase');

const findActiveByCpf = async (cpf) => {
  const { data, error } = await supabaseAdmin
    .from('registrations')
    .select('id, name, cpf, school_name, grade, shift, education_level, status, activated_at, photo_url')
    .eq('cpf', cpf)
    .single();

  if (error) {
    return null;
  }

  return data;
};

const logValidation = async (registrationId, ipAddress) => {
  await supabaseAdmin
    .from('card_validations')
    .insert({ registration_id: registrationId, ip_address: ipAddress });
};

const listValidations = async ({ page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;

  const { data, error, count } = await supabaseAdmin
    .from('card_validations')
    .select(
      `id, validated_at, ip_address,
       registrations ( name, cpf, school_name, grade, status )`,
      { count: 'exact' }
    )
    .order('validated_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    // Tabela ainda não criada no Supabase: evita quebrar o painel admin
    if (error.message && error.message.includes("card_validations")) {
      return { validations: [], total: 0, page, limit };
    }
    throw new Error(error.message);
  }

  return { validations: data || [], total: count || 0, page, limit };
};

module.exports = { findActiveByCpf, logValidation, listValidations };
