# Project memory

## Product intent & audience

- AAPULKI ("A HOME FULL OF LOVE"): premium Indian home decor e-commerce brand — Home Decor • Furniture • Living • Lifestyle (vite-react).
- Audience: Indian shoppers buying decor/furniture; expects real ₹ pricing, full shopping flow (browse → cart → checkout → orders).
- Full storefront: Home, Shop, Collections, Categories, About, Contact plus product detail, cart, wishlist, auth, checkout, and an admin image-management page.

## Brand personality & voice

- Premium, warm, elegant; Indian artisanal luxury. Tagline "A HOME FULL OF LOVE" used in header/hero/footer.

## Visual design & UX direction

- Palette: Warm Ivory #FAF7F2, Soft Beige #EDE3D6, Cream White #FFFDF9, Muted Gold #C6A46A, Warm Brown #80634D, Soft Sage #A8AD91. Light theme only.
- Playfair Display headings; rounded cards with subtle shadows; minimal-but-rich layouts, strong hierarchy and spacing.
- 12 product categories and 7 room collections, reachable via hover mega menus.
- Badges (NEW/BESTSELLER/SALE), breadcrumbs, toasts, loading skeletons, empty states, image galleries with hover zoom and image fallbacks.
- Admin image manager follows same aesthetic: searchable product list with thumbnails/price/photo counts, drag-and-drop multi-upload with per-file progress bars and success/error ticks, hover actions (make main photo, delete), single Save writes URLs back.
- Animations respect `prefers-reduced-motion`. Fully responsive, no horizontal scroll, touch-friendly.

## Decisions, constraints & rationale

- Backend is Supabase (provided by environment) instead of requested Node/Express/MongoDB — products, categories, users, carts, wishlists, orders, reviews, contact messages, newsletter subscribers; email/password auth; RLS enabled. Communicated as a substitute.
- Payments simulated; no gateway wired (offer pending, see below).
- Pricing in ₹: selling price, original price, discount %; consistent across cards/details/cart.
- **Routing (fixed)**: app originally used hash-based routing (`#/...`), so direct URLs and refreshes landed on the 404 page; also the header account icon pointed to a nonexistent account route. Migrated to path-based routing — direct URLs (e.g. `/admin`, `/shop`) and refreshes now work on all routes. Account screen and sign-in are the same page; account icon routes there, with the Admin link one click away. All nav/mega-menu/footer links audited against routes.
- **Storage**: public `products` bucket — public read, uploads restricted to signed-in admin. Product `images` field stores public URLs as a string array, linked by convention (no FK). No duplicate buckets; existing tables/data untouched.
- **Admin image manager (built, working)** at `/admin` plus "Admin · Manage Product Images" link on the account screen. Flow: select product → multi-file upload with progress → preview alongside existing photos → set main photo (first image leads site-wide) or delete → one-click Save persists URLs. Update policy scoped so signed-in admins can modify only the `images` field, not names/prices/other data.
- Deleting a photo via the page removes it from the product only; the storage file remains as backup.
- Product photos were stock stand-ins; user replaces them via the admin page (make real photo main, delete stock one).
- Keep Tailwind, lucide-react, `@/` alias per `.bolt/prompt`; extend existing project rather than redesign. User explicitly forbids redesign/removal of functionality when bug-fixing.

## Open questions & assumptions

- Payment gateway (Razorpay/Stripe) — user hasn't responded.
- No real product catalogue supplied; user will upload real images via the admin page/`products` bucket.
- Whether user accepts Supabase long-term or needs Express/MongoDB migration later is unresolved.
- Admin identity assumed to be a signed-in account; no dedicated admin-role flag confirmed — permission model relies on authenticated-user RLS policies.
- Route fixes verified against the router and build only; no live click-through testing was possible.