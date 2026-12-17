# Cell Mart Pro

Premium black + blue technology storefront starter for a Sri Lankan mobile phone retailer.

## Included in this Phase 2 foundation

- Next.js App Router + TypeScript
- Tailwind CSS v4
- Supabase browser/server client helpers
- Supabase SQL schema for profiles, products, inventory, orders, payments and addresses
- Row Level Security (RLS) policies and admin-role helper
- Responsive black + blue storefront homepage
- Supabase-backed active product catalogue with search and price sorting
- Individual product detail pages with database-driven pricing and images
- Persistent browser shopping cart with quantity controls and cart indicator
- Environment variable template

## Requirements

- Node.js 20.9+
- A Supabase project

## Run locally

```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```

Open http://localhost:3000.

## Set up Supabase

1. Create a Supabase project.
2. Open SQL Editor.
3. Run `supabase/schema.sql`.
4. Copy the Project URL and anon/publishable key into `.env.local`.
5. In Supabase Authentication settings, configure your site URL and allowed redirect URLs.

## Important security notes

- The SQL schema enables RLS on customer and commerce tables.
- Admin privileges must be assigned only by a trusted project owner or an authenticated admin through a reviewed workflow. A database trigger blocks customers from changing their own role.
- Never put the Supabase service-role key, PayHere secret, or OnePay secret in browser code or any `NEXT_PUBLIC_` variable.
- Customers cannot insert orders or order items directly. `POST /api/checkout` verifies the signed-in user and calls the restricted `create_order` database function. The function checks address ownership, reads current product prices, locks and validates inventory, decrements stock, and creates the order and line items in one transaction.
- Standard islandwide delivery is currently configured as a flat LKR 450 per order. The checkout function calculates the fee and total server-side; client-supplied prices and delivery fees are ignored.
- Payment success must only be recorded after a server-side provider signature/notification verification. Do not trust a success redirect in the browser.
- This remains a development foundation, not a live store. The product catalogue, product detail pages and persistent shopping cart are committed on the `access-check-2026-12-17` branch only. The checkout API and SQL function are also committed but have not been applied to the live Supabase database. Sign-in/sign-up pages, address management, checkout UI, admin product management, payment-provider callbacks, and Sinhala/Tamil content remain outstanding. The cart is a browser-side convenience and does not reserve stock; final stock and prices must be revalidated by the checkout RPC. Review and reconcile the SQL against the live database before applying it; do not rerun the initial schema wholesale on an existing project.

## Project structure

```text
src/
  app/
    globals.css
    layout.tsx
    page.tsx
  lib/
    supabase/
      client.ts
      server.ts
supabase/
  schema.sql
```
