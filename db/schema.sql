-- VOLT MASTER: leads from the website. Idempotent, safe to run on every deploy (npm run db:migrate).
CREATE TABLE IF NOT EXISTS leads (
  id                SERIAL PRIMARY KEY,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  name              TEXT        NOT NULL,
  phone             TEXT        NOT NULL,
  service           TEXT        NOT NULL,
  object_type       TEXT        NOT NULL,
  address           TEXT        NOT NULL,
  comment           TEXT        NOT NULL DEFAULT '',
  language          TEXT        NOT NULL CHECK (language IN ('ru', 'uz')),
  source            TEXT        NOT NULL DEFAULT '',
  status            TEXT        NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'done', 'cancelled')),
  status_updated_at TIMESTAMPTZ,
  ip_hash           TEXT        NOT NULL DEFAULT '',
  telegram_sent     BOOLEAN     NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS leads_phone_created_idx ON leads (phone, created_at DESC);
CREATE INDEX IF NOT EXISTS leads_ip_created_idx ON leads (ip_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status);
