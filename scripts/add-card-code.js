const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { realtime: { transport: ws } }
);

const run = async () => {
  console.log('\n=== Adicionando coluna card_code ===\n');

  const { error } = await supabaseAdmin.rpc('exec_sql', {
    sql: 'ALTER TABLE registrations ADD COLUMN IF NOT EXISTS card_code VARCHAR(20) UNIQUE;',
  });

  if (error) {
    // rpc exec_sql may not exist — instruct user to run manually
    console.log('Não foi possível executar via RPC. Execute o seguinte SQL no Supabase SQL Editor:\n');
    console.log('ALTER TABLE registrations ADD COLUMN IF NOT EXISTS card_code VARCHAR(20) UNIQUE;\n');
    console.log('CREATE INDEX IF NOT EXISTS idx_registrations_card_code ON registrations(card_code);\n');
    return;
  }

  console.log('✓ Coluna card_code adicionada com sucesso!\n');
};

run().catch(console.error);
