-- Cria a tabela de histórico de validações (usada em /admin/validacoes)
CREATE TABLE IF NOT EXISTS card_validations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id UUID NOT NULL REFERENCES registrations(id),
  validated_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address TEXT
);

CREATE INDEX IF NOT EXISTS idx_card_validations_registration ON card_validations(registration_id);
CREATE INDEX IF NOT EXISTS idx_card_validations_at ON card_validations(validated_at DESC);

ALTER TABLE card_validations DISABLE ROW LEVEL SECURITY;
