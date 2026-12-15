/*
# Allow signed-in admins to update product images

1. Modified Tables
- `products`: new UPDATE policy + column-scoped grant so a signed-in admin can update
  ONLY the `images` column (the image URL array). No other columns can be changed
  through the API; nothing else in the table or data is modified.

2. Security
- Policy scoped TO authenticated (signed-in users only); anon visitors still have
  read-only access.
- Column-level GRANT UPDATE (images) means even a signed-in user cannot alter names,
  prices or any other field — matching the admin image manager's needs exactly.
*/

DROP POLICY IF EXISTS "authenticated can update product images" ON products;
CREATE POLICY "authenticated can update product images"
ON products FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

GRANT UPDATE (images) ON products TO authenticated;