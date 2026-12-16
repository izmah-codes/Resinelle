-- ================================================================
-- RESINELLE STUDIO — SUPABASE DATABASE SCHEMA (v3 — Clean Slate)
-- ================================================================
-- STEP 1: Drop all existing tables (CASCADE removes dependent FKs)
-- STEP 2: Recreate with correct UUID types and all columns
-- ================================================================

-- EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------
-- DROP EXISTING TABLES (safe cascade wipe for clean reinstall)
-- ---------------------------------------------------------------
DROP TABLE IF EXISTS public.wishlists           CASCADE;
DROP TABLE IF EXISTS public.order_items         CASCADE;
DROP TABLE IF EXISTS public.custom_orders       CASCADE;
DROP TABLE IF EXISTS public.orders              CASCADE;
DROP TABLE IF EXISTS public.reviews             CASCADE;
DROP TABLE IF EXISTS public.products            CASCADE;
DROP TABLE IF EXISTS public.newsletter_subscribers CASCADE;

-- Drop old functions/triggers if they exist
DROP FUNCTION IF EXISTS public.set_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.generate_order_number() CASCADE;

-- ---------------------------------------------------------------
-- 1. PRODUCTS
-- ---------------------------------------------------------------
CREATE TABLE public.products (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              TEXT        NOT NULL,
  slug              TEXT        UNIQUE NOT NULL,
  tagline           TEXT,
  price             INTEGER     NOT NULL DEFAULT 0,
  original_price    INTEGER,
  category          TEXT        NOT NULL DEFAULT 'All',
  tags              TEXT[]      DEFAULT '{}',
  rating            NUMERIC(3,2) DEFAULT 0,
  reviews_count     INTEGER     DEFAULT 0,
  description       TEXT,
  artisan_story     TEXT,
  care_instructions TEXT[]      DEFAULT '{}',
  stock_status      TEXT        NOT NULL DEFAULT 'In Stock'
                                CHECK (stock_status IN ('In Stock','Made to Order','Sold Out')),
  lead_time         TEXT,
  primary_image     TEXT,
  gallery_images    TEXT[]      DEFAULT '{}',
  color_hex         TEXT,
  color_name        TEXT,
  occasion          TEXT,
  is_bestseller     BOOLEAN     DEFAULT FALSE,
  is_new_arrival    BOOLEAN     DEFAULT FALSE,
  specs             JSONB       DEFAULT '{}',
  size_options      JSONB       DEFAULT '[]',
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- 2. REVIEWS
-- ---------------------------------------------------------------
CREATE TABLE public.reviews (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id        UUID        NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  author            TEXT        NOT NULL,
  location          TEXT,
  rating            INTEGER     NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_date       TEXT,
  comment           TEXT,
  verified_purchase BOOLEAN     DEFAULT FALSE,
  avatar            TEXT,
  photos            TEXT[]      DEFAULT '{}',
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- 3. ORDERS
-- ---------------------------------------------------------------
CREATE TABLE public.orders (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number    TEXT        UNIQUE NOT NULL,
  customer_name   TEXT        NOT NULL,
  customer_email  TEXT,
  customer_phone  TEXT,
  shipping_city   TEXT,
  shipping_address TEXT,
  shipping_method TEXT        DEFAULT 'Standard',
  shipping_fee    INTEGER     DEFAULT 0,
  subtotal        INTEGER     NOT NULL DEFAULT 0,
  discount_amount INTEGER     DEFAULT 0,
  promo_code      TEXT,
  total           INTEGER     NOT NULL DEFAULT 0,
  payment_method  TEXT        DEFAULT 'COD',
  status          TEXT        NOT NULL DEFAULT 'Pending'
                              CHECK (status IN ('Pending','Confirmed','Processing','Shipped','Delivered','Cancelled')),
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- 4. ORDER ITEMS
-- ---------------------------------------------------------------
CREATE TABLE public.order_items (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID        NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id      UUID        REFERENCES public.products(id) ON DELETE SET NULL,
  product_name    TEXT        NOT NULL,
  product_image   TEXT,
  price           INTEGER     NOT NULL DEFAULT 0,
  quantity        INTEGER     NOT NULL DEFAULT 1,
  selected_size   TEXT,
  is_custom_order BOOLEAN     DEFAULT FALSE,
  custom_details  JSONB       DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- 5. WISHLISTS (session-based)
-- ---------------------------------------------------------------
CREATE TABLE public.wishlists (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id  TEXT        NOT NULL,
  product_id  UUID        NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, product_id)
);

-- ---------------------------------------------------------------
-- 6. NEWSLETTER SUBSCRIBERS
-- ---------------------------------------------------------------
CREATE TABLE public.newsletter_subscribers (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         TEXT        UNIQUE NOT NULL,
  first_name    TEXT,
  source        TEXT        DEFAULT 'homepage',
  is_active     BOOLEAN     DEFAULT TRUE,
  subscribed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- 7. CUSTOM STUDIO ORDERS
-- ---------------------------------------------------------------
CREATE TABLE public.custom_orders (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID        REFERENCES public.orders(id) ON DELETE SET NULL,
  customer_name   TEXT,
  customer_phone  TEXT,
  shape           TEXT        NOT NULL,
  base_color_hex  TEXT,
  base_color_name TEXT,
  inclusions      TEXT[]      DEFAULT '{}',
  monogram        TEXT,
  font_family     TEXT,
  foil_color      TEXT,
  notes           TEXT,
  estimated_price INTEGER     DEFAULT 0,
  status          TEXT        DEFAULT 'Enquiry'
                              CHECK (status IN ('Enquiry','Quoted','Confirmed','In Progress','Completed','Cancelled')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- INDEXES
-- ---------------------------------------------------------------
CREATE INDEX idx_products_category  ON public.products(category);
CREATE INDEX idx_products_stock     ON public.products(stock_status);
CREATE INDEX idx_products_price     ON public.products(price);
CREATE INDEX idx_products_slug      ON public.products(slug);
CREATE INDEX idx_reviews_product    ON public.reviews(product_id);
CREATE INDEX idx_order_items_order  ON public.order_items(order_id);
CREATE INDEX idx_orders_number      ON public.orders(order_number);
CREATE INDEX idx_orders_status      ON public.orders(status);
CREATE INDEX idx_wishlists_session  ON public.wishlists(session_id);

-- ---------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------
ALTER TABLE public.products               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_orders          ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read products"
  ON public.products FOR SELECT TO anon USING (TRUE);

CREATE POLICY "Public can read reviews"
  ON public.reviews FOR SELECT TO anon USING (TRUE);

CREATE POLICY "Allow insert orders"
  ON public.orders FOR INSERT TO anon WITH CHECK (TRUE);

CREATE POLICY "Allow select orders"
  ON public.orders FOR SELECT TO anon USING (TRUE);

CREATE POLICY "Allow insert order items"
  ON public.order_items FOR INSERT TO anon WITH CHECK (TRUE);

CREATE POLICY "Allow select order items"
  ON public.order_items FOR SELECT TO anon USING (TRUE);

CREATE POLICY "Allow wishlist by session"
  ON public.wishlists FOR ALL TO anon USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Allow newsletter subscribe"
  ON public.newsletter_subscribers FOR INSERT TO anon WITH CHECK (TRUE);

CREATE POLICY "Allow custom order insert"
  ON public.custom_orders FOR INSERT TO anon WITH CHECK (TRUE);

CREATE POLICY "Allow custom order select"
  ON public.custom_orders FOR SELECT TO anon USING (TRUE);

-- ---------------------------------------------------------------
-- TRIGGERS: auto-update updated_at
-- ---------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_custom_orders_updated_at
  BEFORE UPDATE ON public.custom_orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------
-- ORDER NUMBER GENERATOR (RSN26xxxxxx format)
-- ---------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT AS $$
DECLARE
  prefix    TEXT := 'RSN';
  year_part TEXT := TO_CHAR(NOW(), 'YY');
  suffix    TEXT := LPAD(FLOOR(RANDOM() * 900000 + 100000)::TEXT, 6, '0');
BEGIN
  RETURN prefix || year_part || suffix;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- SUCCESS: All Resinelle tables created with UUID PKs/FKs.
--
-- Table summary:
--   products            — full catalog (UUID pk, all fields)
--   reviews             — product reviews (UUID fk → products)
--   orders              — customer orders
--   order_items         — per-order line items (UUID fk → products)
--   wishlists           — session wishlist (UUID fk → products)
--   newsletter_subs     — email capture
--   custom_orders       — Custom Studio submissions
-- ================================================================
