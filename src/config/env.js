require('dotenv').config();

const required = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_KEY',
  'JWT_SECRET',
];

required.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Variável de ambiente obrigatória não definida: ${key}`);
  }
});

const env = {
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY,
  port: Number(process.env.PORT) || 3001,
  jwtSecret: process.env.JWT_SECRET,
  pix: {
    key: process.env.PIX_KEY || '',
    keyType: process.env.PIX_KEY_TYPE || 'EMAIL',
    merchantName: process.env.PIX_MERCHANT_NAME || 'UMES BETIM',
    merchantCity: process.env.PIX_MERCHANT_CITY || 'BETIM',
    amount: process.env.PIX_AMOUNT || '40.00',
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};

module.exports = env;
