ALTER TABLE seo_analyzer.audits ADD COLUMN IF NOT EXISTS auth_user_id uuid;
CREATE INDEX IF NOT EXISTS index_audits_on_auth_user_id_created_at ON seo_analyzer.audits (auth_user_id, created_at DESC);
