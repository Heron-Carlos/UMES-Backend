const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { realtime: { transport: ws } }
);

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const run = async () => {
  console.log('\n=== Criar Primeiro Administrador UMES ===\n');

  const name = await ask('Nome do administrador: ');
  const email = await ask('Email: ');
  const password = await ask('Senha (mínimo 8 caracteres): ');

  if (password.length < 8) {
    console.error('Senha muito curta.');
    rl.close();
    process.exit(1);
  }

  const password_hash = await bcrypt.hash(password, 12);

  const { error } = await supabaseAdmin
    .from('admins')
    .insert({ name, email, password_hash });

  if (error) {
    console.error('Erro ao criar administrador:', error.message);
    rl.close();
    process.exit(1);
  }

  console.log('\nAdministrador criado com sucesso!');
  rl.close();
};

run().catch((err) => {
  console.error(err);
  rl.close();
  process.exit(1);
});
