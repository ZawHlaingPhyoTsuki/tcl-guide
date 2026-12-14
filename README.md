# tcl-guide

Local discovery platform for Tachileik, Myanmar. Two independent projects in
one repository: a Next.js frontend (`web/`) and a NestJS modular-monolith API
(`server/`).

## Features

- **TypeScript** - For type safety and improved developer experience
- **Next.js** - Full-stack React framework
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **shadcn/ui** - UI primitives live in `web/src/components/ui`
- **NestJS** - Progressive Node.js framework (Express adapter, modular monolith)
- **Node.js** - Runtime environment
- **Prisma** - TypeScript-first ORM
- **PostgreSQL** - Database engine
- **Authentication** - Better-Auth (via `@thallesp/nestjs-better-auth`)
- **Oxlint** - Oxlint + Oxfmt (linting & formatting)

## Getting Started

`web/` and `server/` are standalone pnpm projects with their own lockfiles. Each
is installed and run from its own directory.

```bash
cd server && pnpm install
cd web && pnpm install
```

## Database Setup

Generate the Prisma client before development, typechecking, or building,
including in CI and deployment builds. Run this again after changing the Prisma
schema:

```bash
cd server
pnpm run db:generate
```

This project uses PostgreSQL with Prisma.

1. Make sure you have a PostgreSQL database set up.
2. Update your `server/.env` file with your PostgreSQL connection details.
3. Apply the schema to your database:

```bash
cd server
pnpm run db:push
```

Then, run each development server in its own terminal:

```bash
cd server
pnpm run dev
```

```bash
cd web
pnpm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.
The API is running at [http://localhost:3000](http://localhost:3000).

## UI Customization

The web app owns its shadcn/ui setup directly.

- Change design tokens and global styles in `web/src/styles/globals.css`
- Update primitives in `web/src/components/ui/*`
- Adjust shadcn aliases or style config in `web/components.json`

### Add more components

Run this from `web/` to add more primitives:

```bash
pnpm dlx shadcn@latest add accordion dialog popover sheet table
```

Import components like this:

```tsx
import { Button } from "@/components/ui/button";
```

## Environment Configuration

Each project reads its own ignored `.env` file. Copy the matching `.env.example`
as a starting point, keep secrets out of git, and set production values in the
deployment platform. The API validates its required environment variables at
startup; Next.js loads its environment files automatically.

## Deployment

### Docker Compose

- Target: web + server
- Config: `docker-compose.yml` (Dockerfiles live in `web/Dockerfile` and `server/Dockerfile`)
- Build images: `docker compose build`
- Start: `docker compose up -d --build`
- Logs: `docker compose logs -f`
- Stop: `docker compose down`

Environment variables are read from each project's `.env` file (baked into web
builds for public variables) and overridden in `docker-compose.yml` for
container networking.

For more details, see the guide on [Deploying with Docker Compose](https://www.better-t-stack.dev/docs/guides/docker).

## Project Structure

```
tcl-guide/
├── web/         # Frontend application (Next.js, owns its shadcn/ui setup)
├── server/      # Backend API (NestJS, modular monolith; owns auth + Prisma)
├── docs/
└── docker-compose.yml
```

Each project has its own `package.json`, `pnpm-lock.yaml`, TypeScript config,
lint/format config, and `.env` files.

## Available Scripts

Run these from inside `web/` or `server/`.

### web

- `pnpm run dev`: Start the web app on port 3001
- `pnpm run build`: Build the web app
- `pnpm run check-types`: Check TypeScript types
- `pnpm run test`: Run tests
- `pnpm run lint` / `pnpm run format`: Check lint and formatting

### server

- `pnpm run dev`: Start the API on port 3000
- `pnpm run build`: Build the API
- `pnpm run check-types`: Check TypeScript types
- `pnpm run test`: Run tests
- `pnpm run lint` / `pnpm run format`: Check lint and formatting
- `pnpm run db:push`: Push schema changes to database
- `pnpm run db:generate`: Generate database client/types
- `pnpm run db:migrate`: Run database migrations
- `pnpm run db:studio`: Open database studio UI

## Better Auth Schema Generation

After changing auth plugins or schema options, run `pnpm run auth:generate` from
`server/`. The script loads the auth instance from `src/auth.ts`. Review the schema changes in
`server/prisma/schema/auth.prisma`, then push or migrate to apply them.
