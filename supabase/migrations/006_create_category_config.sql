CREATE TABLE category_config (
  slug TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  popularity_score INTEGER NOT NULL DEFAULT 50 CHECK (popularity_score >= 0 AND popularity_score <= 100),
  telegram_channel TEXT
);
