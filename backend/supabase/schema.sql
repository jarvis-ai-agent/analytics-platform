CREATE TABLE IF NOT EXISTS analytics_sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain TEXT UNIQUE NOT NULL,
  name TEXT,
  timezone TEXT DEFAULT 'UTC',
  api_key TEXT DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID REFERENCES analytics_sites(id) ON DELETE SET NULL,
  domain TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  event_type TEXT NOT NULL DEFAULT 'pageview',
  url TEXT,
  pathname TEXT,
  referrer TEXT,
  referrer_source TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  visitor_id TEXT,
  session_id TEXT,
  country TEXT,
  region TEXT,
  city TEXT,
  device_type TEXT,
  browser TEXT,
  browser_version TEXT,
  os TEXT,
  screen_width INT,
  props JSONB DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS ae_domain_timestamp ON analytics_events(domain, timestamp DESC);
CREATE INDEX IF NOT EXISTS ae_visitor_id ON analytics_events(visitor_id);
CREATE INDEX IF NOT EXISTS ae_session_id ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS ae_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS ae_domain_date ON analytics_events(domain, (timestamp::date) DESC);

ALTER TABLE analytics_events DISABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_sites DISABLE ROW LEVEL SECURITY;
