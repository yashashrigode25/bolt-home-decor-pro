/*
# Create public `products` storage bucket for product images

1. New Storage Bucket
- `products` — public bucket holding product photos for the AAPULKI catalogue.

2. Security
- PUBLIC READ: anyone (anon + authenticated) can view/download images in the bucket,
  so product cards and detail pages can display them directly by URL.
- SECURE UPLOAD: only signed-in users (authenticated role, i.e. a logged-in admin)
  can upload (INSERT) into the bucket. Anon visitors cannot write.
- No changes to any existing tables or data. Product image URLs go into the existing
  `products.images` text[] column as full public URLs.

3. Notes
- Bucket creation is idempotent (ON CONFLICT DO NOTHING).
- Policies are dropped and recreated for safe re-runs.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

-- Public read for displaying images on the website
DROP POLICY IF EXISTS "public read product images" ON storage.objects;
CREATE POLICY "public read product images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'products');

-- Only signed-in admins can upload images
DROP POLICY IF EXISTS "admin can upload product images" ON storage.objects;
CREATE POLICY "admin can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'products');

-- Admins can replace/remove their uploads
DROP POLICY IF EXISTS "admin can update product images" ON storage.objects;
CREATE POLICY "admin can update product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'products')
WITH CHECK (bucket_id = 'products');

DROP POLICY IF EXISTS "admin can delete product images" ON storage.objects;
CREATE POLICY "admin can delete product images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'products');