-- =========================================
-- UMES Betim - Migrations
-- Execute este SQL no Supabase SQL Editor
-- =========================================

-- Enum para status da solicitação
CREATE TYPE registration_status AS ENUM (
  'pending_payment',
  'payment_review',
  'payment_approved',
  'card_production',
  'card_delivered',
  'active'
);

-- Enum para gênero
CREATE TYPE gender_type AS ENUM (
  'homem_cis',
  'mulher_cis',
  'homem_trans',
  'mulher_trans',
  'nao_especificado'
);

-- Enum para escolaridade
CREATE TYPE education_level AS ENUM (
  'infantil',
  'fundamental',
  'medio',
  'tecnico',
  'superior',
  'pos_graduacao',
  'mestrado_doutorado'
);

-- Enum para turno
CREATE TYPE shift_type AS ENUM (
  'manha',
  'tarde',
  'noite',
  'integral'
);

-- Tabela de administradores
CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de cadastros de carteirinhas
CREATE TABLE registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  social_name VARCHAR(255),
  email VARCHAR(255) NOT NULL,
  cpf VARCHAR(11) UNIQUE NOT NULL,
  phone VARCHAR(15) NOT NULL,
  birth_date DATE NOT NULL,
  gender gender_type NOT NULL,
  education_level education_level NOT NULL,
  school_name VARCHAR(255) NOT NULL,
  grade VARCHAR(100) NOT NULL,
  shift shift_type NOT NULL,
  photo_url TEXT,
  document_url TEXT,
  payment_proof_url TEXT,
  status registration_status NOT NULL DEFAULT 'pending_payment',
  activation_token UUID UNIQUE DEFAULT gen_random_uuid(),
  card_code VARCHAR(20) UNIQUE,
  activated_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER registrations_updated_at
  BEFORE UPDATE ON registrations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Índices para performance
CREATE INDEX idx_registrations_cpf ON registrations(cpf);
CREATE INDEX idx_registrations_email ON registrations(email);
CREATE INDEX idx_registrations_status ON registrations(status);
CREATE INDEX idx_registrations_activation_token ON registrations(activation_token);

-- RLS (Row Level Security) - desativado pois usamos service key no backend
ALTER TABLE registrations DISABLE ROW LEVEL SECURITY;
ALTER TABLE admins DISABLE ROW LEVEL SECURITY;

-- Tabela de validações de carteirinha
CREATE TABLE card_validations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id UUID NOT NULL REFERENCES registrations(id),
  validated_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address TEXT
);

CREATE INDEX idx_card_validations_registration ON card_validations(registration_id);
CREATE INDEX idx_card_validations_at ON card_validations(validated_at DESC);

ALTER TABLE card_validations DISABLE ROW LEVEL SECURITY;

-- Buckets do Supabase Storage
-- Execute no painel Storage do Supabase:
-- Criar bucket: "photos" (public: false)
-- Criar bucket: "documents" (public: false)
-- Criar bucket: "payment-proofs" (public: false)
