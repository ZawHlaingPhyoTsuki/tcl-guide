# TCL Guide

Local discovery platform for Tachileik, Myanmar: a directory of local businesses
(food, cafes, shops, services, and more). The Next.js application owns
the public directory, admin dashboard, authentication, and server-side database
access. PostgreSQL stores directory and Better Auth data; place photos use
Neon S3-compatible object storage.

## Stack

- Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- Better Auth (email and password; one configured admin)
- Drizzle ORM and Neon PostgreSQL
- Neon Object Storage for place photos

## Setup

Requirements: Node.js 24 and pnpm 12.30.1.

```bash
pnpm install
cp .env.example .env
```

Set `DATABASE_URL` to your Neon connection string, `BETTER_AUTH_URL`,
`BETTER_AUTH_SECRET` (at least 32 characters; generate with
`openssl rand -base64 32`), and `ADMIN_EMAIL` in `.env`. Configure the
`AWS_*` and `NEON_BUCKET_NAME` values to enable uploads.

Apply the schema and run the app:

```bash
pnpm run db:migrate
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create the single admin
account with the Better Auth CLI (prompts for password unless you pass `--password`):

```bash
pnpm dlx auth@1.7.30 create-admin --email "$ADMIN_EMAIL" --name "Admin" --role admin
```

Public registration is disabled, and server-side authorization only accepts
the configured admin email.

## Database

Drizzle schema and SQL migrations live in `src/lib/db/schema.ts` and `drizzle/`.

- The first migration keeps existing Place, Category, and Area data. It removes
  the legacy JWT `users` and `refresh_tokens` tables; provision the admin again
  with the Better Auth CLI after applying migrations.
- For Neon, set `DATABASE_URL_UNPOOLED` in `.env` when available; the migration
  config prefers it over the pooled application URL.
- `pnpm run db:generate`: generate a migration after changing the schema.
- `pnpm run db:migrate`: apply committed migrations.
- `pnpm run db:push`: push schema changes directly during local development.
- `pnpm run db:seed:dummy`: add demo categories, areas, and places. It is
  idempotent and refuses the linked `production` branch unless explicitly
  overridden.

## Scripts

Run these from the repository root:

- `pnpm run dev`: start Next.js on port 3000
- `pnpm run build`: build the app
- `pnpm run start`: serve the production build
- `pnpm run check-types`: type-check
- `pnpm run test`: run tests
- `pnpm run lint` / `pnpm run format`: lint and formatting checks

## Deployment

Deploy the repository root as a Next.js project on Vercel. Configure the
environment variables from `.env.example` in the Vercel project settings and
apply database migrations to the production database with `pnpm run db:migrate`.

## Project Structure

```text
tcl-guide/
├── src/app/             # App Router pages and Better Auth route
├── src/features/        # Feature queries, actions, and UI
├── src/lib/             # Better Auth and Drizzle database setup
├── drizzle/             # PostgreSQL migrations
└── docs/
```

See `docs/PROJECT_DESCRIPTION.md` for product behavior and `docs/GLOSSARY.md`
for domain language.
