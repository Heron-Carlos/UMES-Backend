const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { realtime: { transport: ws } }
);

const BUCKETS = [
  { name: 'photos', public: false },
  { name: 'documents', public: false },
  { name: 'payment-proofs', public: false },
];

const run = async () => {
  console.log('\n=== Criando buckets no Supabase Storage ===\n');

  for (const bucket of BUCKETS) {
    const { data, error } = await supabaseAdmin.storage.createBucket(bucket.name, {
      public: bucket.public,
    });

    if (error) {
      if (error.message.includes('already exists')) {
        console.log(`✓ Bucket "${bucket.name}" já existe.`);
      } else {
        console.error(`✗ Erro ao criar bucket "${bucket.name}":`, error.message);
      }
    } else {
      console.log(`✓ Bucket "${bucket.name}" criado com sucesso.`);
    }
  }

  console.log('\nPronto!\n');
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
