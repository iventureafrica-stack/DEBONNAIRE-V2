-- DÉBONNAIRE Smart Gifting Engine — Production PostgreSQL Migration Boundary
-- Note: Apply when a durable PostgreSQL/Cloud SQL backend and authentication are configured.
-- Never run destructive schema changes without approval.

CREATE TABLE IF NOT EXISTS gift_packaging_options (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cost_ugx INTEGER NOT NULL CHECK (cost_ugx >= 0),
  personalisation_cost_ugx INTEGER NOT NULL DEFAULT 0 CHECK (personalisation_cost_ugx >= 0),
  max_items INTEGER NOT NULL DEFAULT 4 CHECK (max_items > 0),
  available BOOLEAN NOT NULL DEFAULT TRUE,
  finish TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gift_hampers (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  title TEXT NOT NULL,
  tier TEXT CHECK (tier IN ('ESSENTIAL', 'BALANCED', 'SIGNATURE')),
  recipient_preference TEXT NOT NULL,
  relationship TEXT,
  occasion TEXT NOT NULL,
  custom_occasion TEXT,
  season_theme TEXT NOT NULL,
  budget_ugx INTEGER NOT NULL CHECK (budget_ugx >= 0),
  display_currency TEXT NOT NULL CHECK (display_currency IN ('UGX', 'USD', 'GBP', 'KES')),
  packaging_id TEXT REFERENCES gift_packaging_options(id),
  include_personalisation_card BOOLEAN NOT NULL DEFAULT TRUE,
  delivery_zone_id TEXT,
  message TEXT NOT NULL DEFAULT '',
  private_notes TEXT,
  status TEXT NOT NULL DEFAULT 'Saved' CHECK (status IN ('Draft', 'Saved', 'Ordered')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_gift_hampers_owner ON gift_hampers(owner_id, created_at DESC);

CREATE TABLE IF NOT EXISTS gift_hamper_items (
  id TEXT PRIMARY KEY,
  hamper_id TEXT NOT NULL REFERENCES gift_hampers(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  variant_id TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_snapshot_ugx INTEGER NOT NULL CHECK (price_snapshot_ugx > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_gift_hamper_items_hamper ON gift_hamper_items(hamper_id);

CREATE TABLE IF NOT EXISTS gift_shares (
  token TEXT PRIMARY KEY,
  hamper_id TEXT NOT NULL REFERENCES gift_hampers(id) ON DELETE CASCADE,
  show_prices BOOLEAN NOT NULL DEFAULT TRUE,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_gift_shares_hamper ON gift_shares(hamper_id);

CREATE TABLE IF NOT EXISTS gift_recipient_profiles (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  relationship TEXT NOT NULL,
  preferred_budget_ugx INTEGER NOT NULL DEFAULT 250000 CHECK (preferred_budget_ugx >= 0),
  favourite_brands JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  last_hamper_id TEXT REFERENCES gift_hampers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_gift_recipients_owner ON gift_recipient_profiles(owner_id);

CREATE TABLE IF NOT EXISTS gift_reminders (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  recipient_profile_id TEXT REFERENCES gift_recipient_profiles(id) ON DELETE SET NULL,
  recipient_name TEXT NOT NULL,
  relationship TEXT NOT NULL,
  occasion TEXT NOT NULL,
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  day SMALLINT NOT NULL CHECK (day BETWEEN 1 AND 31),
  year SMALLINT,
  preferred_budget_ugx INTEGER NOT NULL DEFAULT 250000 CHECK (preferred_budget_ugx >= 0),
  intervals_days JSONB NOT NULL DEFAULT '[30, 14, 7, 1]'::jsonb,
  timezone TEXT NOT NULL DEFAULT 'Africa/Kampala',
  in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  email_consent BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  last_hamper_id TEXT REFERENCES gift_hampers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_gift_reminders_owner ON gift_reminders(owner_id);

CREATE TABLE IF NOT EXISTS gift_reminder_deliveries (
  idempotency_key TEXT PRIMARY KEY,
  reminder_id TEXT NOT NULL REFERENCES gift_reminders(id) ON DELETE CASCADE,
  occurrence_date DATE NOT NULL,
  interval_days SMALLINT NOT NULL,
  channel TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  delivered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (reminder_id, occurrence_date, interval_days)
);

CREATE TABLE IF NOT EXISTS gift_recommendation_events (
  id BIGSERIAL PRIMARY KEY,
  event_name TEXT NOT NULL,
  occasion TEXT,
  tier TEXT,
  currency TEXT,
  budget_band_ugx INTEGER,
  item_count INTEGER,
  department TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_gift_events_name_time ON gift_recommendation_events(event_name, created_at DESC);
