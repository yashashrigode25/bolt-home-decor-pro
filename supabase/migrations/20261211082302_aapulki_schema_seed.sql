/*
# AAPULKI e-commerce schema + seed data

1. New Tables
- `products`: id (int generated identity pk), slug (unique), name, category, room (text),
  description, price_inr (int rupees), mrp_inr (int, original price), rating (numeric),
  reviews (int), badge (text: NEW/BESTSELLER/SALE/null), images (text[]), in_stock (bool), created_at.
- `categories`: id int pk, slug unique, name, image, description.
- `carts`: id uuid pk default gen_random_uuid(), created_at — one cart row per session, items jsonb array of {product_id, qty}.
- `wishlists`: id uuid pk, created_at — items jsonb array of product ids.
- `orders`: id uuid pk, user_id uuid default auth.uid() (nullable for guest checkout),
  items jsonb, total_inr int, customer_name, email, phone, address text, status text default 'placed', created_at.
- `reviews`: id uuid pk, product_id int references products, author text, rating int, comment text, created_at.
- `contact_messages`: id uuid pk, name, email, message text, created_at.
- `newsletter_subscribers`: id uuid pk, email unique, created_at.

2. Modified Tables
- none (first migration for this project).

3. Security
- RLS enabled on all tables.
- products/categories/reviews: public read (anon + authenticated SELECT); reviews insert open for logged-in + anon buyers.
- carts/wishlists/orders: full CRUD for anon + authenticated (single-tenant storefront, session-keyed cart ids).
- contact_messages, newsletter_subscribers: anon + authenticated INSERT only.
- Grants: SELECT/INSERT/UPDATE/DELETE matching each policy, including service_role where edge functions might read.

4. Seed Data
- 12 categories, 7 rooms (in products.room), ~28 realistic Indian-priced products across all categories.
*/

-- ============ products ============
CREATE TABLE IF NOT EXISTS products (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  room text NOT NULL DEFAULT 'Living Room',
  description text NOT NULL DEFAULT '',
  price_inr int NOT NULL,
  mrp_inr int NOT NULL,
  rating numeric(2,1) NOT NULL DEFAULT 4.5,
  reviews int NOT NULL DEFAULT 0,
  badge text,
  images text[] NOT NULL DEFAULT '{}',
  in_stock boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ categories ============
CREATE TABLE IF NOT EXISTS categories (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  image text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT ''
);

-- ============ carts / wishlists (session-keyed) ============
CREATE TABLE IF NOT EXISTS carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ orders ============
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid DEFAULT auth.uid(),
  items jsonb NOT NULL,
  total_inr int NOT NULL,
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  status text NOT NULL DEFAULT 'placed',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ reviews ============
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id int NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author text NOT NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ contact + newsletter ============
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ RLS ============
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- public catalogue
DROP POLICY IF EXISTS "public read products" ON products;
CREATE POLICY "public read products" ON products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public read categories" ON categories;
CREATE POLICY "public read categories" ON categories FOR SELECT TO anon, authenticated USING (true);

-- reviews: everyone reads, anyone may leave one
DROP POLICY IF EXISTS "public read reviews" ON reviews;
CREATE POLICY "public read reviews" ON reviews FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anyone can review" ON reviews;
CREATE POLICY "anyone can review" ON reviews FOR INSERT TO anon, authenticated WITH CHECK (true);

-- carts & wishlists: session-keyed rows, open CRUD (intentionally shared/public storefront data)
DROP POLICY IF EXISTS "cart crud" ON carts;
CREATE POLICY "cart crud" ON carts FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wishlist crud" ON wishlists;
CREATE POLICY "wishlist crud" ON wishlists FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- orders: anyone may place; readable by owner only
DROP POLICY IF EXISTS "orders insert" ON orders;
CREATE POLICY "orders insert" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "orders read own" ON orders;
CREATE POLICY "orders read own" ON orders FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- contact + newsletter: insert only
DROP POLICY IF EXISTS "contact insert" ON contact_messages;
CREATE POLICY "contact insert" ON contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "newsletter insert" ON newsletter_subscribers;
CREATE POLICY "newsletter insert" ON newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);

-- ============ grants ============
GRANT SELECT ON products, categories, reviews TO anon, authenticated;
GRANT SELECT, INSERT ON reviews TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON carts, wishlists TO anon, authenticated;
GRANT INSERT ON orders, contact_messages, newsletter_subscribers TO anon, authenticated;
GRANT SELECT ON orders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON products, categories, reviews, carts, wishlists, orders, contact_messages, newsletter_subscribers TO service_role;

-- ============ seed categories ============
INSERT INTO categories (slug, name, image, description) VALUES
('decorative-vases','Decorative Vases','https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=600','Hand-glazed vases in ceramic, terracotta and brass'),
('wall-decor','Wall Decor','https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=600','Art, hangings and sculptural wall accents'),
('table-lamps','Table Lamps','https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=600','Warm lighting for every corner'),
('cushions','Cushions','https://images.pexels.com/photos/8318193/pexels-photo-8318193.jpeg?auto=compress&cs=tinysrgb&w=600','Handwoven covers and plush fills'),
('decorative-candles','Decorative Candles','https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=600','Pillar, taper and scented soy candles'),
('indoor-planters','Indoor Planters','https://images.pexels.com/photos/15791100/pexels-photo-15791100.jpeg?auto=compress&cs=tinysrgb&w=600','Ceramic and rattan homes for your greens'),
('rugs-carpets','Rugs & Carpets','https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=600','Hand-loomed wool, cotton and jute rugs'),
('furniture','Furniture','https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=600','Solid-wood pieces built for generations'),
('mirrors','Mirrors','https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=600','Statement mirrors that open up rooms'),
('table-decor','Table Decor','https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=600','Trays, bowls and centrepieces'),
('kitchen-dining','Kitchen & Dining','https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=600','Serve in style, dine with warmth'),
('storage-organizers','Storage & Organizers','https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=600','Beautiful baskets, boxes and racks')
ON CONFLICT (slug) DO NOTHING;

-- ============ seed products ============
INSERT INTO products (slug, name, category, room, description, price_inr, mrp_inr, rating, reviews, badge, images) VALUES
('hand-glazed-ceramic-vase','Hand-Glazed Ceramic Vase','Decorative Vases','Living Room','A sculptural stoneware vase finished in warm ivory glaze. Each piece is thrown and glazed by hand in our Jaipur studio.','1499','2199','4.8','214','BESTSELLER',ARRAY['https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/15791100/pexels-photo-15791100.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/33105316/pexels-photo-33105316.jpeg?auto=compress&cs=tinysrgb&w=800']),
('terracotta-bud-vase-set','Terracotta Bud Vase, Set of 2','Decorative Vases','Living Room','Earthen terracotta bud vases with a matte hand-rubbed finish. Perfect for single stems and dried grasses.','799','1099','4.6','132','NEW',ARRAY['https://images.pexels.com/photos/15791100/pexels-photo-15791100.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=800']),
('brass-neck-vase','Brass Neck Vase','Decorative Vases','Dining Room','Slim polished brass vase with an antique patina, cast by metalworkers in Moradabad.','2299','2899','4.9','98',NULL,ARRAY['https://images.pexels.com/photos/17619624/pexels-photo-17619624.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=800']),
('macrame-wall-hanging','Cotton Macrame Wall Hanging','Wall Decor','Bedroom','Hand-knotted cotton macrame on a natural driftwood rod, made by artisans in Rajasthan.','1299','1799','4.7','156','BESTSELLER',ARRAY['https://images.pexels.com/photos/17619624/pexels-photo-17619624.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=800']),
('brass-wall-sconce','Antique Brass Wall Sconce','Wall Decor','Living Room','A vintage-inspired brass sconce that casts a soft, golden glow across textured walls.','2499','3299','4.5','74','SALE',ARRAY['https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800']),
('linen-shade-table-lamp','Linen Shade Table Lamp','Table Lamps','Bedroom','A warm oak base with a hand-stitched linen shade. Dimmable for slow evenings.','1899','2499','4.8','203','BESTSELLER',ARRAY['https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800']),
('brass-dome-lamp','Brass Dome Table Lamp','Table Lamps','Living Room','Hammered brass dome lamp with a warm incandescent glow, polished by hand.','2799','3499','4.6','87',NULL,ARRAY['https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800']),
('block-print-cushion-set','Block-Print Cushion Covers, Set of 2','Cushions','Living Room','Hand block-printed cotton covers in soft sage and ivory, from printing families in Bagru.','649','899','4.7','321','BESTSELLER',ARRAY['https://images.pexels.com/photos/8318193/pexels-photo-8318193.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=800']),
('velvet-accent-cushion','Velvet Accent Cushion','Cushions','Bedroom','A plush cotton-velvet cushion in warm spice tones with a hidden zip closure.','499','749','4.5','188','SALE',ARRAY['https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/8318193/pexels-photo-8318193.jpeg?auto=compress&cs=tinysrgb&w=800']),
('soy-pillar-candle-trio','Soy Pillar Candle Trio','Decorative Candles','Dining Room','Unscented soy-wax pillars in cream, sand and terracotta. Clean burn, cotton wicks.','399','599','4.6','243',NULL,ARRAY['https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=800']),
('scented-tin-candle','Cardamom & Fig Scented Candle','Decorative Candles','Bathroom','Hand-poured soy candle in a reusable amber tin. Notes of cardamom, fig and cedar.','299','449','4.4','410','NEW',ARRAY['https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800']),
('ribbed-ceramic-planter','Ribbed Ceramic Planter','Indoor Planters','Balcony','A fluted stoneware planter with drainage saucer, glazed in soft sage.','599','899','4.7','167','BESTSELLER',ARRAY['https://images.pexels.com/photos/15791100/pexels-photo-15791100.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/33105316/pexels-photo-33105316.jpeg?auto=compress&cs=tinysrgb&w=800']),
('rattan-planter-basket','Rattan Planter Basket','Indoor Planters','Living Room','Woven rattan basket with a water-safe inner liner. Fits pots up to 8 inches.','899','1299','4.5','92',NULL,ARRAY['https://images.pexels.com/photos/33105316/pexels-photo-33105316.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/15791100/pexels-photo-15791100.jpeg?auto=compress&cs=tinysrgb&w=800']),
('cotton-dhurrie-rug','Hand-Loomed Cotton Dhurrie Rug','Rugs & Carpets','Living Room','Flat-woven cotton dhurrie in ivory and sand stripes, reversible and easy to clean.','1999','2899','4.8','145','BESTSELLER',ARRAY['https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=800']),
('jute-braided-rug','Jute Braided Rug','Rugs & Carpets','Balcony','Naturally textured jute, braided by hand. A grounding base for any room.','1499','2199','4.6','110','SALE',ARRAY['https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=800']),
('sheesham-console-table','Sheesham Console Table','Furniture','Living Room','Solid sheesham wood console with a warm natural finish and tapered legs. Built to last generations.','18499','24999','4.9','58','NEW',ARRAY['https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800']),
('oak-sling-armchair','Oak & Cane Armchair','Furniture','Home Office','A mid-century silhouette in solid oak with hand-woven cane back. Arrives fully assembled.','12999','16999','4.8','64',NULL,ARRAY['https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=800']),
('mango-wood-bench','Mango Wood Entryway Bench','Furniture','Living Room','A sturdy mango-wood bench with a woven cotton seat. Doubles as shoe storage.','6499','8499','4.6','41','SALE',ARRAY['https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800']),
('arched-wooden-mirror','Arched Sheesham Mirror','Mirrors','Bedroom','A full-length arch mirror in a slim sheesham frame. Leans or wall-mounts.','3499','4499','4.7','89','BESTSELLER',ARRAY['https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800']),
('brass-round-wall-mirror','Brass Round Wall Mirror','Mirrors','Living Room','A hand-hammered brass rim around a bevelled glass. Instant warmth for entryways.','2299','2999','4.5','73',NULL,ARRAY['https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=800']),
('marble-display-tray','Marble Display Tray','Table Decor','Dining Room','Honed marble tray with brass handles for candles, perfumes or chai service.','899','1249','4.6','127',NULL,ARRAY['https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/33105316/pexels-photo-33105316.jpeg?auto=compress&cs=tinysrgb&w=800']),
('wooden-bead-garland','Wooden Bead Garland','Table Decor','Living Room','A natural bead garland with tassel ends, draped over trays and consoles.','349','549','4.3','96','NEW',ARRAY['https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/17619624/pexels-photo-17619624.jpeg?auto=compress&cs=tinysrgb&w=800']),
('stoneware-dinner-plates','Stoneware Dinner Plates, Set of 4','Kitchen & Dining','Dining Room','Reactive-glaze stoneware plates in warm ivory. Microwave and dishwasher safe.','1899','2499','4.8','178','BESTSELLER',ARRAY['https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=800']),
('copper-serving-bowl','Copper Serving Bowl','Kitchen & Dining','Dining Room','Hand-raised copper bowl, tinned inside for everyday serving. A festive table centrepiece.','1299','1799','4.7','85','SALE',ARRAY['https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800']),
('cane-storage-baskets','Cane Storage Baskets, Set of 3','Storage & Organizers','Living Room','Nesting cane baskets with lids for blankets, toys and everything in between.','1499','1999','4.6','118',NULL,ARRAY['https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/6296919/pexels-photo-6296919.jpeg?auto=compress&cs=tinysrgb&w=800']),
('fabric-storage-boxes','Ivory Fabric Storage Boxes, Set of 2','Storage & Organizers','Bedroom','Lidded fabric boxes with rope pulls, sized for shelves and cupboards.','699','999','4.4','76','NEW',ARRAY['https://images.pexels.com/photos/25461443/pexels-photo-25461443.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/8318193/pexels-photo-8318193.jpeg?auto=compress&cs=tinysrgb&w=800']),
('brass-taper-holders','Brass Taper Candle Holders, Set of 2','Table Decor','Dining Room','Slender brass holders that turn any dinner into an occasion. Fits standard tapers.','749','1049','4.5','64',NULL,ARRAY['https://images.pexels.com/photos/19005933/pexels-photo-19005933.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/28055261/pexels-photo-28055261.jpeg?auto=compress&cs=tinysrgb&w=800']),
('ceramic-tea-cup-set','Chai Ceramic Cup Set, Set of 6','Kitchen & Dining','Kitchen','Petite hand-glazed cups in muted earth tones, made for slow evenings and strong chai.','899','1299','4.7','152','BESTSELLER',ARRAY['https://images.pexels.com/photos/11296142/pexels-photo-11296142.jpeg?auto=compress&cs=tinysrgb&w=800','https://images.pexels.com/photos/19005929/pexels-photo-19005929.jpeg?auto=compress&cs=tinysrgb&w=800']),
('rustic-ember-floral-vase','Rustic Ember Floral Vase','Decorative Vases','Living Room','A beautiful terracotta-toned artificial floral arrangement in a transparent glass vase.Featuring elegant dried foliage and warm earthy shades ,this decorative pieces add a cozy, natural and sophisticated touch to your home interiors.',999,1499,4.8,98,'BESTSELLER',ARRAY[])
ON CONFLICT (slug) DO NOTHING;

-- ============ seed reviews ============
INSERT INTO reviews (product_id, author, rating, comment)
SELECT p.id, v.author, v.rating, v.comment FROM (VALUES
('hand-glazed-ceramic-vase','Meera K.',5,'Absolutely stunning on my console table. The glaze is even prettier in person.'),
('hand-glazed-ceramic-vase','Arjun T.',4,'Beautiful quality. Slightly heavier than expected but that makes it feel premium.'),
('block-print-cushion-set','Ananya R.',5,'The block print detailing is gorgeous and the fabric is so soft.'),
('linen-shade-table-lamp','Vikram S.',5,'Warm, cosy light. My bedroom finally feels like a retreat.'),
('soy-pillar-candle-trio','Farah N.',4,'Burn cleanly with no soot. The terracotta shade is my favourite.'),
('sheesham-console-table','Rohit M.',5,'Solid, gorgeous wood. Assembly took 10 minutes. Worth every rupee.'),
('cotton-dhurrie-rug','Sneha P.',5,'Adds so much texture to the living room. Lies flat immediately.'),
('copper-serving-bowl','Kavya L.',5,'Used it for Diwali dinner and everyone asked where it was from.')
) AS v(slug, author, rating, comment)
JOIN products p ON p.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM reviews r WHERE r.product_id = p.id AND r.author = v.author);