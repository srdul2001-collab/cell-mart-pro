# Cell Mart Pro

Premium black + blue mobile technology storefront for Sri Lanka built with Next.js App Router, TypeScript, Tailwind CSS v4, and Supabase.

## Features

- **Multilingual storefront (EN / SI / TA)** with live language switching
- **Storefront pages:** `/`, `/shop` (search, category filter, sort), `/products/[slug]`, `/cart`, `/checkout`, `/login`, `/account`, `/admin`
- **Live Supabase catalog sync** on homepage, shop, product pages, and `sitemap.xml` (gracefully falls back to demo preview items when Supabase is not yet seeded/configured)
- **Server-verified checkout API** (`/api/orders`) with district-based Sri Lanka delivery fees (`Colombo`/`Gampaha` Rs. 450, outstation Rs. 650) and Cash on Delivery support
- **Admin dashboard** (`/admin`) for publishing/hiding products, uploading images to Supabase Storage (`product-images`), and managing order statuses
- **WhatsApp inquiry & direct product order buttons** (enabled when `NEXT_PUBLIC_WHATSAPP_NUMBER` is set)
- **Payment webhook endpoints** (`/api/payments/payhere/notify` with constant-time MD5 signature verification, `/api/payments/onepay/notify` skeleton)
- **SEO routes:** `robots.txt` and dynamic `sitemap.xml`

## Requirements

- Node.js 20.9+
- A Supabase project

## Local Setup

```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```

Open `http://localhost:3000`.

## Supabase Database & Storage Setup

Run these SQL scripts in order inside the **Supabase SQL Editor**:

1. `supabase/schema.sql` — tables, enums, triggers, RLS policies, and indexes
2. `supabase/security_patch.sql` — prevents role escalation and keeps `updated_at` current
3. `supabase/seed_sample.sql` — *(optional)* seeds sample EN/SI/TA categories, products, and inventory
4. Create a **public** Storage bucket named `product-images`
5. `supabase/storage_policy.sql` — allows public reads and admin-only image uploads/deletes

To promote your account to admin, sign up once on `/login`, then in Supabase Dashboard → Table Editor → `profiles`, change your row's `role` from `customer` to `admin`.

In **Authentication → URL Configuration**, add your production domain (e.g. `https://cell-mart-pro.vercel.app`) to Site URL and Redirect URLs.

## Environment Variables

| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon/publishable key |
| `NEXT_PUBLIC_SITE_URL` | Public (optional) | Production site URL for `robots.txt` / `sitemap.xml` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public (optional) | Store WhatsApp number, e.g. `947XXXXXXXX` |
| `PAYHERE_MERCHANT_ID` | Server-only (optional) | PayHere merchant ID for live webhook verification |
| `PAYHERE_MERCHANT_SECRET` | Server-only (optional) | PayHere merchant secret (never prefix with `NEXT_PUBLIC_`) |
| `ONEPAY_APP_TOKEN` | Server-only (optional) | OnePay app token |
| `ONEPAY_HASH_SALT` | Server-only (optional) | OnePay hash salt |

## Production Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Security Notes

- Row Level Security (RLS) is enabled on all customer and commerce tables.
- Never expose the Supabase service-role key, PayHere secret, or OnePay secret in browser code or any `NEXT_PUBLIC_` variable.
- Payment success must only be recorded after server-side provider signature/notification verification.
