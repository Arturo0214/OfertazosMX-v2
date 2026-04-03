CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id TEXT NOT NULL,
  retailer TEXT NOT NULL CHECK (retailer IN ('amazon', 'walmart', 'mercadolibre', 'liverpool')),
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  original_price NUMERIC(10, 2),
  deal_price NUMERIC(10, 2),
  discount_pct NUMERIC(5, 2) GENERATED ALWAYS AS (
    CASE WHEN original_price > 0 THEN ROUND(((original_price - deal_price) / original_price) * 100, 2) ELSE 0 END
  ) STORED,
  image_url TEXT,
  product_url TEXT NOT NULL,
  affiliate_url TEXT,
  score INTEGER DEFAULT 0,
  score_breakdown JSONB DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('published', 'saved', 'discarded', 'pending')),
  scraped_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  UNIQUE (retailer, external_id)
);

CREATE INDEX idx_deals_status_score ON deals(status, score DESC);
CREATE INDEX idx_deals_scraped_at ON deals(scraped_at);
CREATE INDEX idx_deals_category ON deals(category);
CREATE INDEX idx_deals_retailer ON deals(retailer);
