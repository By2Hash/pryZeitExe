-- Esquema D1 del catálogo de zeit.exe
-- Aplicar con: npx wrangler d1 execute zeit-catalogo --local --file=db/schema.sql

CREATE TABLE IF NOT EXISTS products (
  id          TEXT PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('accesorios', 'ropa')),
  price       INTEGER NOT NULL CHECK (price >= 0),
  currency    TEXT NOT NULL DEFAULT 'ARS',
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  sku         TEXT NOT NULL UNIQUE,
  tag         TEXT,
  description TEXT NOT NULL DEFAULT '',
  placeholder INTEGER NOT NULL DEFAULT 1,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products (stock);
