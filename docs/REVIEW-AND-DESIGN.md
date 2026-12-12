# GramBangla — Code Review & Design Proposal

> Reviewed: `myapp` (Next.js 16 / React 19 / Tailwind v4) + `backend` (Express + Supabase)
> Date: 12 Dec 2026
> Scope: architecture, security, data flow, code quality, UX/UI, and a concrete redesign direction.
> No application code was changed by this review.

---

## 1. Snapshot

| Area | Current state |
|---|---|
| Storefront | Next.js App Router, fully client-rendered catalog, Bengali copy |
| Admin | One 151 KB `[[...section]]/page.tsx` monolith, client-only |
| API | Express REST + direct Supabase calls from the browser |
| Data | Supabase tables: products, categories, orders, customers, coupons, settings, messages, subscribers |
| Brand | Repo is "GramBangla" but UI, logo, and copy say "Broccoli" |
| Typecheck | `tsc --noEmit` passes in both packages |
| Repo hygiene | **1,782 `backend/node_modules` files + `backend/dist` + `backend/.env` are tracked in git** |

**Verdict:** the UI is genuinely well-presented and the shopping flow is complete, but the project is currently a **prototype, not a production store**. The database is open to the public, the admin panel is unauthenticated, and order totals/stock are calculated in the browser. Fix those before adding any more features.

---

## 2. Critical issues (fix first)

### P0-1 — The database is effectively public

`backend/supabase-schema.sql:152-169` grants the `anon` role `FOR ALL` on **every** table:

```sql
CREATE POLICY "Public All Products"  ON products  FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Delete Orders" ON orders    FOR DELETE USING (true);
CREATE POLICY "Public All Coupons"   ON coupons   FOR ALL USING (true) WITH CHECK (true);
-- ...same pattern for customers, settings, messages, subscribers
```

The publishable/anon key is also hardcoded as a fallback in `myapp/lib/supabase.ts:3-7` and shipped in the client bundle. Result: anyone can delete products, rewrite orders, read customers, or change prices with a single request.

**Fix**
- Catalog (`products`, `categories`, `store_settings` read) → `SELECT` only for `anon`.
- All writes → server only (Express with the **service-role** key) or an `authenticated` admin role.
- Remove every hardcoded URL/key fallback; fail fast if env vars are missing.
- Rotate the current key after locking down RLS.

### P0-2 — Admin has no authentication

- `myapp/app/admin/[[...section]]/page.tsx:61` — `useState(true)`: **the dashboard opens without login**.
- Lines 62-63: credentials are hardcoded in the client; line 897 compares them in the browser.
- `backend/src/controllers/auth.controller.ts:19` returns `gb-token-${Date.now()}` — a fake token.
- No auth middleware exists on `/api/products`, `/api/orders`, `/api/coupons`, `/api/settings`, etc.

**Fix**
- Use Supabase Auth (or NextAuth) with httpOnly cookies, or a server-issued JWT.
- Protect `/admin` with middleware + a server session check, not a boolean.
- Hash admin credentials; never ship them to the client.
- Add `requireAdmin` middleware to every mutating route.
- Add login rate limiting + lockout.

### P0-3 — Secrets and dependencies are committed

`git ls-files` shows:

- `backend/.env` (Supabase project URL + key, admin email/password) — tracked.
- `backend/node_modules/` — 1,782 tracked files.
- `backend/dist/` — 23 tracked files.

**Fix**

```powershell
# add backend/.gitignore first
git rm -r --cached backend/node_modules backend/dist backend/.env
git commit -m "chore: stop tracking env, build output and dependencies"
```

Then rotate the Supabase key and admin password. Add `.env*` to a root `.gitignore`.

### P0-4 — Prices, discounts and stock are trusted from the browser

- `myapp/components/CheckoutModal.tsx:64-88` builds the order (subtotal, delivery, discount, total) client-side, then `api.orders.create()` writes straight to Supabase.
- `myapp/lib/api.ts:449-515` inserts that payload as-is; the client can post any `total`, any `discount`, any item price.
- Stock is decremented from the browser (`api.ts:475-499`), which is racy and bypassable.

**Fix**
- One server endpoint `POST /api/v1/orders` that:
  1. looks up every product price from the DB,
  2. validates stock + coupon (expiry, min spend, usage limit),
  3. computes delivery + total,
  4. writes order + decrements stock in a **transaction** (Postgres RPC).
- Never accept `price`, `discount`, `deliveryFee` or `total` from the client.
- Generate order IDs server-side (UUID or sequence).

### P0-5 — Checkout reports success even when the write fails

`CheckoutModal.tsx:86-110` wraps `api.orders.create()` in `try/catch`, only logs the error, then clears the cart and shows the success screen. Customers can lose an order and never know.

**Fix:** check the response, show an inline error, keep the cart, and offer retry/WhatsApp fallback.

### P0-6 — CORS is wide open

`backend/src/app.ts:10-13` uses `origin: '*'` with `credentials: true` (invalid combination) and leaves all admin endpoints public.

**Fix:** use `config.clientUrl` allowlist, `helmet`, rate limiting, and payload validation (zod).

---

## 3. High-priority bugs

| # | Issue | Evidence | Fix |
|---|---|---|---|
| H-1 | **Outside-Dhaka orders can be charged the Dhaka fee.** `'ঢাকার বাইরে'.includes('ঢাকা')` is `true`. | `backend/src/controllers/order.controller.ts:99` | Pass an explicit `deliveryZone: 'dhaka' | 'outside'` enum; never infer from a Bengali string. |
| H-2 | **Order IDs can collide** (`BR-2026-` + 4 random digits). | `CheckoutModal.tsx:63-65` | Server-generated UUID/sequence. |
| H-3 | **Coupon expiry is never checked** and `usage_count` never increments. `expiry_date` is free text like "৩১ ডিসেম্বর, ২০২৬". | `myapp/lib/api.ts:669-699`; no update to `usage_count` anywhere | Store `expires_at timestamptz`; validate on the server; increment usage inside the order transaction. |
| H-4 | **Customer aggregates are overwritten.** Every order resets `total_orders` to 1 and `total_spent` to the latest order total. | `backend/src/storage/db.ts:353-364`; `myapp/lib/api.ts:502-512` | Upsert with `total_orders = total_orders + 1`, `total_spent = total_spent + excluded.total_spent` via RPC. |
| H-5 | **Settings/customer auth is cosmetic.** Any identifier/password "logs in". | `myapp/components/AuthModal.tsx:27-45` | Remove or implement real customer auth; don't show a fake success state. |
| H-6 | **Local storage is treated as source of truth.** Cart/wishlist are fine; settings and admin session are not. | `SettingsContext.tsx:42-51`, admin page | Cache only for display; revalidate server-side. |
| H-7 | **JSON parsing can crash a page** on malformed `gallery`/`nutritional_highlights`. | `myapp/lib/api.ts:50-55` | Safe `try/catch` + array guard. |
| H-8 | **Silent API failures.** `fetchJson` returns `null`, so empty states hide real errors. | `myapp/lib/api.ts:7-25` | Typed result `{ ok, data, error }`, surface retry toasts. |
| H-9 | **Duplicate/dead code.** `/products/[slug]/ProductDetailClient.tsx` is unused (the route redirects); two 29 KB copies exist. Duplicate mappers and delivery rules in `lib/api.ts` and `backend/db.ts`. | `app/products/[slug]/page.tsx`; `app/details/[slug]/ProductDetailClient.tsx` | Delete the dead route; move price/coupon/delivery rules into one shared package. |
| H-10 | **Brand split.** UI says Broccoli, repo says GramBangla, admin only accepts `admin@broccoli.com`. | Navbar, Hero, layout metadata, admin | Pick one brand and centralise it. |

---

## 4. Medium-priority quality issues

**Frontend**
- Every page is a client component; the home page ships `Navbar/Hero/...` and all modals on first paint. Use server components by default and `dynamic()` the drawers/modals.
- Raw `<img>` everywhere → no resizing/AVIF/WebP, layout shift, slow mobile. Use `next/image` with `sizes` and `remotePatterns`.
- The design tokens in `globals.css:3-15` are **never used**; every component uses arbitrary hex (`bg-[#244C32]`, `text-[#E5B83F]`). This is why the UI is hard to restyle.
- Radius scale is inconsistent (`rounded-md`, `lg`, `xl`, `2xl`, `3xl` all in one checkout).
- Mixed numerals: Bengali digits in copy, Western digits in prices (`৳360`).
- Modals lack focus trap, `role="dialog"`, `aria-modal`, and Escape handling.
- `maximum-scale=1.0` in `layout.tsx:56` blocks pinch-zoom (accessibility).
- `force-dynamic` on product pages disables caching; use `revalidate`/ISR.
- Admin is a 151 KB single file with all tabs, tables, forms and modals.

**Backend / data**
- No input validation library, no rate limiting, no `helmet`, no request IDs.
- Body limit is 15 MB globally (image uploads should go to Storage, not JSON).
- No pagination on products/orders/customers.
- `morgan('dev')` in production.
- No DB indexes for `orders.created_at`, `orders.phone`, `products.category`; no `CHECK (price >= 0)` / `stock_count >= 0`.
- `dist/` build output tracked.
- No tests and no CI.

**SEO / content**
- No `sitemap.ts`, `robots.ts`, canonical URLs, or JSON-LD (`Product`, `Offer`, `BreadcrumbList`, `Organization`).
- Only home + product pages define metadata; categories/contact/shop do not.
- No `not-found.tsx`, `error.tsx`, or loading skeletons.
- Stock images are Unsplash/third-party and may break; no local optimisation pipeline.

---

## 5. Quick wins (1–2 days)

1. Lock down RLS; remove write access from `anon`.
2. Add real admin auth + `requireAdmin` middleware.
3. Add `backend/.gitignore`; untrack `node_modules`, `dist`, `.env`; rotate keys.
4. Move order creation + stock decrement into one server-side transaction.
5. Fix delivery-zone bug and order ID generation.
6. Stop swallowing checkout errors.
7. Delete `/products/[slug]/ProductDetailClient.tsx` dead code.
8. Add `next/image`, sitemap, robots, JSON-LD, and `error.tsx`/`not-found.tsx`.
9. Replace hardcoded hex with the existing theme tokens.
10. Unify the brand name and logo.

---

## 6. Design proposal — "GramBangla: Heritage Harvest"

### 6.1 Creative direction

The product is not broccoli. It is mustard oil from Sirajganj, ghee from Pabna, honey from the Sundarbans, jaggery from Jashore. The visual identity should feel like **a trusted village shop, not a generic green startup**.

**Concept:** warm paper, forest green, harvest gold, a little clay red. Editorial photography of hands, wooden ghani, clay pots, mustard fields. Subtle alpona/kantha line motifs as accents, never as busy decoration.

**Brand**

- Name: **গ্রামবাংলা** / GramBangla
- Tagline: **"গ্রামের খাঁটি স্বাদ, সোজা আপনার রান্নাঘরে"**
- English support line: *From our villages to your kitchen.*
- Logo: circular **seal** with a mustard flower + rice sheaf + clay pot, or a simple "গ্রা" monogram inside a stamp ring. Replace the broccoli mark everywhere (favicon, OG image, admin).
- Voice: specific and honest — "সিরাজগঞ্জের মাঠ থেকে", "কাঠের ঘানিতে ভাঙা", "মৌয়ালদের সংগৃহীত" — not "১০০% বিশুদ্ধ" alone.
- Trust cues: sourcing district, harvest date, weight, farmer/co-op, return policy.

### 6.2 Design principles

1. **Provenance first** — every product shows where it came from and how it was made.
2. **Warm, not rustic-cliché** — clean layout, generous whitespace, one heritage accent per screen.
3. **One clear action per screen** — "কার্টে নিন" vs "সরাসরি কিনুন" must not compete visually.
4. **Bengali-first typography** — comfortable line height, no cramped labels, no tiny 10px body text.
5. **Mobile is the store** — thumb-reachable actions, sticky buy bar, bottom navigation.

### 6.3 Design tokens

```css
@theme {
  /* Brand — forest */
  --color-forest-900: #14382a;
  --color-forest-800: #1a4331;
  --color-forest-700: #1e4d37; /* primary */
  --color-forest-600: #2f6b4f;
  --color-forest-100: #e3efe8;

  /* Harvest gold */
  --color-harvest-700: #8a6712; /* text on cream */
  --color-harvest-500: #d9a62e; /* accent */
  --color-harvest-200: #f2d488;
  --color-harvest-50:  #fbf3dd;

  /* Clay (secondary accent, use sparingly) */
  --color-clay-600: #b5562f;
  --color-clay-100: #f6e2d9;

  /* Paper */
  --color-cream-50:  #fffdf7;
  --color-cream-100: #faf6eb;
  --color-cream-200: #f1ebdd;

  /* Ink */
  --color-ink-900: #212722;
  --color-ink-700: #3a423c;
  --color-ink-500: #6b736c;
  --color-line:    #e3dccb;

  /* Semantic */
  --color-success: #2f7d4f;
  --color-danger:  #b3261e;
  --color-warning: #b26a00;

  /* Type */
  --font-display: "Anek Bangla", "Hind Siliguri", sans-serif;
  --font-body:    "Hind Siliguri", "Inter", sans-serif;
  --font-numeric: "Inter", "Hind Siliguri", sans-serif;

  /* Shape */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-pill: 999px;

  /* Elevation */
  --shadow-sm: 0 1px 2px rgb(33 39 34 / 0.06);
  --shadow-md: 0 6px 18px -6px rgb(33 39 34 / 0.16);
  --shadow-lg: 0 24px 48px -24px rgb(33 39 34 / 0.28);
}
```

**Rules**
- Gold is an accent, never body text. On cream use `harvest-700` for readable gold text.
- One primary CTA per viewport: forest fill, cream text. Secondary: outline. Tertiary: text link.
- Use a single radius scale (8 / 12 / 16 / 24 / pill). Cards = 16, modals = 24, inputs/buttons = 12.
- Use `font-variant-numeric: tabular-nums` for prices, totals and admin tables.
- Prices: `৳৩৬০` in customer UI (Bengali numerals), Western digits in admin/forms. Centralise with `formatBdt(value, { bengali: true })`.

**Type scale**

| Token | Size / line | Use |
|---|---|---|
| display | 40–64 / 1.15, 800 | Hero headline |
| h1 | 34 / 1.25, 800 | Page title |
| h2 | 28 / 1.3, 700 | Section title |
| h3 | 22 / 1.35, 700 | Card title |
| body | 16 / 1.65, 400 | Default |
| small | 14 / 1.6, 400/600 | Meta, labels |
| caption | 12 / 1.5, 600 | Badges, helpers |

### 6.4 Component spec

**Buttons**
- Heights: 44 mobile / 48 desktop; horizontal padding 20–24.
- Primary: forest-700 bg, cream-50 text, hover forest-800, active scale 0.98.
- Secondary: harvest-500 bg, forest-900 text.
- Outline: 1.5px forest border, transparent bg.
- Disabled: 40% opacity, no hover.
- Focus-visible: 2px outline `harvest-500`, 2px offset.

**Product card**
- Image 4:5, object-cover, hover scale 1.04 (respect `prefers-reduced-motion`).
- Top-left: harvest badge (e.g. "সেরা বিক্রয়"). Top-right: wishlist.
- Below: origin chip, title 2 lines, English name 1 line, rating, unit.
- Price row: price (22/800), compare-at strikethrough, savings.
- Actions: primary **কার্টে নিন** full width; icon-only quick-buy + eye.
- Out of stock: grayscale image, "স্টক শেষ" pill, disabled actions.

**Inputs**
- Height 48, radius 12, border `line`, label above, helper below, error in danger.
- 16px font on mobile (prevents iOS zoom).

**Modals/drawers**
- Backdrop `ink-900/60` + 4px blur.
- Focus trap, `role="dialog"`, `aria-modal="true"`, Escape closes, focus returns to trigger.
- Mobile: bottom sheet slides up; desktop: centered card or right drawer.

### 6.5 Page designs

#### Home

```
┌ Announcement: সারা দেশে ক্যাশ অন ডেলিভারি · হটলাইন ──────────────┐
├ Header: গ্রামবাংলা | হোম শপ ক্যাটাগরি আমাদের গল্প রিভিউ | 🔍 ♡ 👤 🛒 | অর্ডার করুন ┤
├ HERO (7/5)                                                       │
│  [আজকের তাজা ব্যাচ]                                               │
│  গ্রামের খাঁটি স্বাদ,                                             │
│  সোজা আপনার রান্নাঘরে                                             │
│  এক লাইনের নির্দিষ্ট প্রমাণ + CTA    │  [product collage + seal]  │
│  কার্টে নিন · ফোনে অর্ডার             │  কাঠের ঘানি / পাবনার ঘি    │
│  ১২,৫০০+ পরিবার                     │                            │
├ Trust strip: ১০০% খাঁটি · ২৪–৪৮ ঘণ্টায় ডেলিভারি · COD · ফেরত ────┤
├ ক্যাটাগরি: ৬টি ফটো কার্ড (সরিষার তেল, ঘি, মধু, গুড়, চাল, মসলা)     │
├ বেস্ট সেলার: ৮টি প্রোডাক্ট কার্ড + ফিল্টার চিপ                     │
├ গ্রাম থেকে জারে: ৪ ধাপ + সোর্সিং জেলার ম্যাপ/চিপ                   │
├ কেন গ্রামবাংলা: ৪টি প্রমাণ কার্ড (উৎস, ঘানি, ল্যাব, ফেরত)          │
├ কুপন ব্যান্ড: BROCCOLI10 → GRAMBANGLA10 (rebrand)                  │
├ রিভিউ: ৩টি কার্ড + ৪.৯/৫ · ২,৪০০+ রিভিউ                          │
├ নিউজলেটার                                                        │
├ ফুটার: ৪ কলাম + পেমেন্ট আইকন + ঠিকানা/হটলাইন + পলিসি              │
└ Mobile bottom bar: শপ · খুঁজুন · কার্ট · একাউন্ট ──────────────────┘
```

#### Shop
- Sticky sub-header: breadcrumb, result count, sort, grid/list toggle.
- Desktop: 3-column left filter rail (category, price, district, availability).
- Mobile: "ফিল্টার" button opens bottom sheet; chips summarise active filters.
- **All filters live in the URL** (`?category=honey&district=সুন্দরবন&sort=price-low`) so Back/Share work.
- Empty state with a clear "ফিল্টার মুছুন" action.

#### Product detail
- Two-column: gallery (5) + buy box (7), buy box sticky on desktop.
- Above fold: origin, title, rating, price, unit selector, quantity stepper, stock, delivery estimate, **কার্টে নিন** + **সরাসরি কিনুন**, wishlist/share.
- Trust row: COD, return, lab/quality, delivery time.
- Tabs: বর্ণনা · পুষ্টি · উৎস · রিভিউ.
- "একই গ্রাম থেকে" related products.
- Mobile sticky bottom bar: price + add-to-cart.

#### Cart & checkout
- Cart drawer: free-shipping progress bar ("আর ৳৪০০ যোগ করুন"), line items, qty steppers, coupon, sticky total.
- Checkout: 3 short steps on one page — তথ্য → ডেলিভারি এরিয়া → পেমেন্ট; sticky summary on the right.
- Default payment: COD. bKash/Nagad show a clear manual-payment instruction panel with the merchant number and "পেমেন্ট নম্বর দিন" field.
- Inline validation, 16px inputs, phone format mask (`01XXXXXXXXX`).
- Success screen: order ID, items, total, estimated delivery, tracking link, WhatsApp button, "আরও কিনুন".
- Add **অর্ডার ট্র্যাক** page (`/track?order=...&phone=...`).

#### Admin
- Left sidebar: Overview, Orders, Products, Categories, Customers, Coupons, Settings.
- Top bar: search, date-range, notifications, admin menu.
- Overview: 4 KPI cards (today's orders, revenue, pending, low stock), 7/30-day sales chart, recent orders table, quick actions.
- Orders: status tabs + search + date filter, table → right-side detail drawer (items, customer, payment, status timeline, print invoice).
- Products: table with image, price, stock, category, featured toggle; inline stock edit; add/edit form with drag-and-drop image upload, preview, gallery.
- Settings: store info, delivery fees, free-shipping threshold, announcement, Meta Pixel ID, store open toggle.
- Split into route segments and shared components — not one file.

### 6.6 Responsive & accessibility

- Breakpoints: 360, 480, 640, 768, 1024, 1280, 1440.
- Minimum 44×44 px tap targets; 16 px inputs; no `maximum-scale=1`.
- Contrast: body text on cream ≥ 4.5:1; gold text only `harvest-700`.
- Keyboard: visible focus, modal focus trap, skip-to-content link.
- Motion: 150–250 ms ease-out; disable with `prefers-reduced-motion`.
- Every image has meaningful `alt`; decorative SVG `aria-hidden`.
- Add `lang="bn-BD"` and per-section English `lang` where needed.

### 6.7 Content & SEO

- One H1 per page; logical H2/H3.
- `sitemap.ts`, `robots.ts`, canonical URLs, OG/Twitter images.
- JSON-LD: `Organization`, `Product` + `Offer` (price, availability, rating), `BreadcrumbList`, `FAQPage`.
- Product metadata from DB; category and shop pages get their own metadata.
- Use Bengali slugs? Keep English slugs for stability; display Bengali names.
- Add `not-found.tsx`, `error.tsx`, and loading skeletons.

---

## 7. Technical design (target architecture)

```
┌──────────────────────────┐      ┌──────────────────────────┐
│ apps/storefront (Next)    │      │ apps/admin (Next route)   │
│ server components + ISR   │      │ auth-protected            │
└────────────┬─────────────┘      └────────────┬─────────────┘
             │ read (anon, RLS select-only)     │ write (session)
             ▼                                  ▼
      ┌──────────────────────────────────────────────┐
      │ services/api (Express)                       │
      │ zod validation · auth middleware · rate limit│
      │ pricing/coupon/delivery rules · transactions │
      └──────────────────┬───────────────────────────┘
                         │ service-role key (server only)
                         ▼
      ┌──────────────────────────────────────────────┐
      │ Supabase Postgres + Storage + Auth            │
      │ RLS: public SELECT catalog, writes via RPC    │
      └──────────────────────────────────────────────┘
```

**Shared package** (`packages/shared`)
- `types/` — one set of product/order/settings types.
- `pricing.ts` — delivery fee, coupon, totals (used by API and admin preview).
- `validation.ts` — zod schemas for every endpoint and form.
- `format.ts` — `formatBdt`, Bengali numerals, dates.

**Database changes**
- `orders.expires_at` → proper `timestamptz` for coupons.
- `order_items` table (or keep JSONB snapshot + normalized rows for reporting).
- Indexes: `products(category)`, `orders(created_at)`, `orders(phone)`, `orders(status)`.
- Constraints: `price >= 0`, `stock_count >= 0`, `discount_percent between 0 and 100`.
- RPC `place_order(payload jsonb)` — validate stock, compute totals, insert order, decrement stock, increment coupon usage and customer aggregates atomically.
- `updated_at` trigger.

**API**
- Versioned base `/api/v1`.
- Error envelope: `{ success, data?, error: { code, message, field? } }`.
- Pagination: `?page=1&limit=24`.
- Auth: `requireAdmin` on writes; `POST /orders` public but rate-limited + validated.
- Health, request ID, structured logs, Sentry.

**Frontend data**
- Server components for catalog/PDP with `revalidate = 300` (or tag-based revalidation).
- Client components only for cart, drawers, filters, admin.
- `next/image` with `remotePatterns` for Supabase Storage; local fallback.
- One `CartProvider` in the root layout; `SettingsProvider` already there.
- URL-state filters; optimistic cart updates.

**Testing & CI**
- Unit: pricing, coupon, delivery zone, format helpers.
- Integration: place order (success, out of stock, bad coupon, duplicate id).
- E2E: browse → PDP → cart → checkout → success; admin login → product CRUD → order status.
- CI: lint, typecheck, test, build on PR; preview deploy.

---

## 8. Roadmap

| Phase | Goal | Deliverables |
|---|---|---|
| **0 — Stop the bleeding** (1–2 days) | Make it safe | Lock RLS, real admin auth, server-side orders, untrack secrets/deps, fix delivery zone + order ID + checkout error handling |
| **1 — Design foundation** (3–5 days) | Coherent brand | Rebrand to GramBangla, logo/seal, tokens, type scale, buttons/inputs/cards, nav + hero + footer |
| **2 — Commerce UX** (5–7 days) | Conversion | Shop filters in URL, PDP redesign, cart drawer, checkout, order tracking, success page |
| **3 — Admin** (4–6 days) | Operations | Split admin, KPI dashboard, orders drawer, product editor, stock, settings |
| **4 — Scale** (ongoing) | Quality | SEO/JSON-LD, ISR, images, a11y audit, tests, CI, monitoring |

---

## 9. Definition of done

- [ ] No secret, `.env`, `node_modules`, or `dist` in git.
- [ ] `anon` can only `SELECT` public catalog data.
- [ ] `/admin` requires a real server session; all write APIs require admin.
- [ ] Order totals, discounts and stock are computed server-side in one transaction.
- [ ] Checkout never shows success on a failed write.
- [ ] One brand, one logo, one tagline across storefront/admin/metadata.
- [ ] Design tokens replace arbitrary hex; one radius scale.
- [ ] Lighthouse mobile ≥ 90 performance / ≥ 95 accessibility.
- [ ] `sitemap.xml`, `robots.txt`, product JSON-LD live.
- [ ] Pricing, coupon and order tests pass in CI.
