const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');
const env = require('./env');

const clientOptions = { realtime: { transport: ws } };

const supabase = createClient(env.supabaseUrl, env.supabaseAnonKey, clientOptions);

const supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceKey, clientOptions);

module.exports = { supabase, supabaseAdmin };
