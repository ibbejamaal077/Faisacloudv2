# FaisaCloud: setup

FaisaCloud runs on Next.js 15 + PostgreSQL (Prisma 7). Every business that signs up gets its own
outlets, staff, products, sales and settings. Data is kept apart by business on every request.

## 1. Install

```bash
pnpm install          # also runs `prisma generate`
```

## 2. Database

Create a PostgreSQL database (Neon, Railway, Supabase Postgres or your own server), then:

```bash
cp .env.example .env  # put your DATABASE_URL in .env
pnpm db:migrate       # first run: creates prisma/migrations and all tables (name it "init")
pnpm db:seed          # optional: demo business "Demo Mart", demo@faisacloud.com / changeme123
pnpm dev
```

The first migration is already in `prisma/migrations`, so on a new database `pnpm db:deploy` creates
all the tables. On a server (Vercel, VPS), set `DATABASE_URL` and run `pnpm db:deploy` before starting.

**Supabase:** use the *Transaction pooler* connection string (port 6543) for the deployed app, and add
`uselibpqcompat=true&sslmode=require` so SSL works with Supabase's certificate:

```
postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?uselibpqcompat=true&sslmode=require
```

## 3. First sign-in

Open the app and choose **Sign up**: that creates your business, its first outlet and your admin
account. Add staff from **Settings → Users** (each gets their own password and role).

Roles: **cashier** sells, opens/closes the register, adds customers and quotations.
**manager** also manages products, refunds bills, confirms transfers and sees reports.
**admin** also changes store/GST settings, outlets and users.

## What's where

| Area | Code |
| --- | --- |
| Database schema | `prisma/schema.prisma` |
| Server logic (all DB access) | `lib/server/*.ts` |
| Shared types and GST maths | `lib/tax.ts`, `lib/sales.ts`, `lib/inventory.ts`, `lib/settings.ts` |
| API routes | `app/api/**` |
| Offline sale queue | `lib/offline-queue.ts`, `components/offline-sync.tsx`, `public/sw.js` |
| Public QR bill page | `app/bill/[token]/page.tsx` |

## Maldives features

- **GST / MIRA**: set GST TIN, activity number, general (MIRA 205) or tourism (MIRA 206), rate and
  whether prices include GST in **Settings → GST**. Each product has a GST category (standard,
  zero-rated, exempt, out of scope). **Reports → GST (MIRA)** gives the return figures for any
  period, plus a per-bill CSV listing. Input tax isn't tracked yet (item 7 shows 0).
- **BML / bank transfers**: choose *Bank Transfer* at the till and type the reference. Transfers
  wait on **Payments & Transfers** until a manager confirms them against the bank statement.
- **QR bills**: every printed receipt has a QR code that opens the bill online
  (`/bill/<token>`). Customers with a balance see your bank details (**Settings → Receipts & bank**)
  and can send their transfer reference; it shows up on Payments & Transfers to confirm.
- **Credit sales**: payment method *Credit (pay later)* needs a customer; the bill stays
  "pending" until payments cover it.
- **Offline mode**: if the connection drops, the till keeps selling from its last copy of products
  and saves sales on the device. They're sent automatically when it's back online (a banner shows
  how many are waiting). Each sale has a unique id, so a sale is never saved twice.
- **Multi-outlet**: add outlets in **Settings → Store**. Each has its own stock, register and receipt
  number series (1/0000001, 2/0000001, …). Staff are assigned to an outlet in Settings → Users.

Report dates use Maldives time (UTC+5) whatever time zone the server runs in.
