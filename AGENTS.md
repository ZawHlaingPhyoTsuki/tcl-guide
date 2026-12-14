# TCL Guide — Agent Instructions

## Project Overview

TCL Guide is a local discovery platform for Tachileik, Myanmar.

The initial product focuses on helping people discover restaurants and
food-related businesses more easily than through Telegram posts or
scattered social media information.

The project is also intended to be a serious backend-learning project,
so backend architecture, API design, validation, authentication,
database design, testing, and documentation are important.

## WHAT NOT TO DO

Don't run the server and the web build at the same time; run them separately, one at a time.

## Tech Stack

### Web

- Next.js
- TypeScript
- React
- shadcn/ui

### API

- NestJS
- TypeScript
- REST API
- OpenAPI / Swagger

### Database

- PostgreSQL
- Prisma

### Authentication

- Better Auth

### Repository

Two standalone pnpm projects with no shared workspace or build tool:

- `web/`
- `server/`

## Architecture

Use a modular monolith.

```text
Next.js Web
    ↓ HTTP / REST
NestJS API
    ↓
Prisma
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
