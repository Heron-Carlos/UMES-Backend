const { supabaseAdmin } = require('../config/supabase');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/token.util');

const SALT_ROUNDS = 12;

const login = async (email, password) => {
  const { data: admin, error } = await supabaseAdmin
    .from('admins')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !admin) {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(password, admin.password_hash);

  if (!isPasswordValid) {
    return null;
  }

  const token = generateToken({ id: admin.id, email: admin.email });

  return {
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
    },
  };
};

const createAdmin = async ({ name, email, password }) => {
  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  const { data, error } = await supabaseAdmin
    .from('admins')
    .insert({ name, email, password_hash })
    .select('id, name, email, created_at')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

const listAdmins = async () => {
  const { data, error } = await supabaseAdmin
    .from('admins')
    .select('id, name, email, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

const removeAdmin = async (id) => {
  const { count } = await supabaseAdmin
    .from('admins')
    .select('id', { count: 'exact', head: true });

  if (count <= 1) {
    throw new Error('Não é possível remover o único administrador do sistema.');
  }

  const { error } = await supabaseAdmin.from('admins').delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
};

module.exports = { login, createAdmin, listAdmins, removeAdmin };
