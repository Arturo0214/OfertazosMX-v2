CREATE TABLE conversions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  channel TEXT,
  revenue NUMERIC(10, 2) DEFAULT 0,
  order_id TEXT,
  converted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_conversions_deal ON conversions(deal_id);
CREATE INDEX idx_conversions_date ON conversions(converted_at);
