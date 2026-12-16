# Resinelle

Resinelle is a storefront and admin dashboard for a handmade resin art studio in Pakistan. Customers can browse ready-made pieces, design their own custom piece, check out with local payment methods, and ask a shopping assistant for help. The studio owner manages products, orders and custom requests from a private admin area.

All prices are in PKR.

## Features

**Storefront**
- Product collection with category, price, colour, badge and ready-made / customizable filters, saved in the URL
- Product pages with image galleries, quick view, favourites and a cart drawer
- Customize Studio: a step-by-step wizard (product, colours, extras, personalisation, notes, reference images, review) with a live price estimate and saved progress
- Checkout with Cash on Delivery, Easypaisa, JazzCash and bank transfer (manual payment verification)
- Customer accounts with favourites, order history and custom request history
- AI shopping assistant that answers questions using the live product list (Google Gemini)
- Animations and accessibility: scroll effects, reduced-motion support, keyboard navigation and focus trapping

**Admin dashboard**
- Protected login with a hashed password and signed session cookie
- Overview, orders (status workflow and payment proof), products, categories, media library, custom requests, customers and settings
- Product form with image upload, live preview, and categories that can be created on the spot

## Tech stack

- Next.js 16 (App Router), React, TypeScript
- Tailwind CSS and Framer Motion
- Prisma ORM with PostgreSQL (Supabase)
- Auth.js for customer accounts
- Supabase Storage or Cloudinary for image uploads
- Google Gemini (`@google/genai`) for the shopping assistant

## Getting started

### Requirements

- Node.js 20 or newer
- A PostgreSQL database (a free Supabase project works well)

### 1. Install

```bash
git clone https://github.com/izmah-codes/Resinelle.git
cd Resinelle
npm install
```

### 2. Environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`. Never commit `.env` or `.env.local`.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Pooled PostgreSQL connection string (Supabase, port 6543, with `?pgbouncer=true`) |
| `DIRECT_URL` | Direct connection string (port 5432), used by Prisma for schema changes |
| `AUTH_SECRET`, `CUSTOMER_AUTH_SECRET` | Long random strings for signing sessions. Generate with `npx auth secret` |
| `AUTH_URL`, `NEXT_PUBLIC_APP_URL` | The site address, for example `http://localhost:3000` |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD_HASH` | Admin login (the password is stored only as a hash) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google sign-in |
| `SMTP_*`, `EMAIL_FROM` | Optional email for password reset |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Shopping assistant (key from Google AI Studio) |
| `STORAGE_PROVIDER` | Image storage: `supabase` or `cloudinary` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` | Needed for Supabase Storage |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Needed for Cloudinary |

Only the Supabase URL and publishable key may start with `NEXT_PUBLIC_`. Every other value is a secret and must stay on the server.

### 3. Create the admin password hash

```bash
node scripts/hash-admin-password.mjs
```

Enter a long password when asked, then copy the printed hash into `ADMIN_PASSWORD_HASH`.

### 4. Set up the database

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

`db push` creates the tables and `db seed` adds the starter products and categories. You can check the result with `npx prisma studio`.

### 5. Run the site

```bash
npm run dev
```

- Store: http://localhost:3000
- Admin login: http://localhost:3000/admin/login

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Generate the Prisma client and build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Check the code with ESLint |
| `npx tsc --noEmit` | Type-check the project |
| `npx prisma studio` | Browse the database in the browser |

## Project structure

```
app/
  (store)/         Storefront pages (home, products, customize, account, favourites)
  admin/           Admin dashboard pages
  api/             API routes (store, admin, auth, chat, uploads)
components/
  store/           Storefront-only components
  admin/           Admin-only components
  ui/              Shared pieces (modal, toast, image)
context/           Cart and favourites state
lib/               Database client, pricing, filters, storage, helpers
prisma/            Schema and seed script
public/            Product images
scripts/           Admin password hash and database helper scripts
proxy.ts           Route protection for /admin and /api/admin
```

The storefront and the admin area use separate layouts, and admin code never imports cart or wishlist code.

## Security notes

- Admin pages and `/api/admin/*` routes are protected by middleware and by a session check inside every API route.
- The admin password is stored only as a hash, and secrets are read only on the server.
- Turn on Row Level Security for every table in Supabase. Prisma connects with the database owner login, so the app keeps working while the public Supabase key cannot read your data. Run it again after adding new tables.
- Easypaisa, JazzCash and bank transfer orders are verified by hand: the admin checks the transaction ID and marks the order as paid. Nothing is verified automatically.

## Deployment

The site is built for Vercel with a hosted PostgreSQL database.

1. Push the repository to GitHub.
2. Import it in Vercel and leave the Root Directory as the repository root.
3. Add every variable from `.env.example` in Project Settings, Environment Variables. Set `AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the live address.
4. Use hosted image storage (Supabase Storage or Cloudinary). Local uploads do not persist on Vercel.
5. If you use Google sign-in, add `https://your-domain/api/auth/callback/google` as an authorised redirect URI.
6. Deploy, then test sign up, cart, checkout, an admin image upload and the assistant.

## Known limits

- Payment confirmation is manual (see above).
- The assistant and rate limits depend on your Gemini plan and quota.
- In-memory rate limiting does not share state between serverless instances. Use a shared store (for example Redis) before relying on it in production.

## Author

Built by Izmah. Contact: izmahzakai@gmail.com

## License

All rights reserved. The code and product images are not licensed for reuse without permission.
