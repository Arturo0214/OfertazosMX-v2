CREATE TABLE click_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  short_code TEXT NOT NULL,
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  channel TEXT,
  user_agent TEXT,
  ip_hash TEXT,
  referer TEXT,
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clicks_short_code ON click_events(short_code);
CREATE INDEX idx_clicks_deal_time ON click_events(deal_id, clicked_at);
CREATE INDEX idx_clicks_channel ON click_events(channel);
