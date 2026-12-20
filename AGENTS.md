<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# TCL Guide — Agent Instructions

## Project Overview

TCL Guide is a local discovery platform for Tachileik, Myanmar.

The product helps people discover all kinds of local businesses (food,
cafes, shops, services, and more) more easily than through Telegram posts
or scattered social media information.

The project is also intended to be a serious full-stack learning project, so
server-side architecture, validation, authentication, database design, testing,
and documentation are important.

## WHAT NOT TO DO

Don't run the development server and production build at the same time.

## Tech Stack

### Web

- Next.js
- TypeScript
- React
- shadcn/ui

### Database

- PostgreSQL
- Drizzle ORM

### Authentication

- Better Auth

### Repository

One pnpm project:

- Repository root (Next.js full-stack application)

## Architecture

Next.js owns the UI, server actions, server-side queries, authentication, and
database access. Public pages use server-side reads; admin mutations are
authenticated server actions.

```text
Next.js App Router (repository root)
    ↓
Server Actions / Queries + Better Auth
    ↓
Drizzle
    ↓
PostgreSQL
```

## Agent skills

### Issue tracker

Issues live in GitHub Issues (`ZawHlaingPhyoTsuki/tcl-guide`), via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.
