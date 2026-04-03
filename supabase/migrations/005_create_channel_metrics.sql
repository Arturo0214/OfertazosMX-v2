CREATE TABLE daily_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_date DATE NOT NULL UNIQUE,
  deals_scraped INTEGER DEFAULT 0,
  deals_published INTEGER DEFAULT 0,
  total_clicks INTEGER DEFAULT 0,
  total_conversions INTEGER DEFAULT 0,
  total_revenue NUMERIC(10, 2) DEFAULT 0,
  best_deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  best_channel TEXT,
  best_hour INTEGER,
  breakdown JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
