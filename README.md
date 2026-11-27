# KORA APPAREL

Kora Apparel is a custom, database-driven Next.js commerce platform. It pairs a premium light editorial storefront with a dark operational admin and follows the requirements in `Kora_Master_Prompt_V2_3.md`.

## Status

Phase 1 foundation is in progress. This repository does not yet contain approved catalog data, brand assets, or provider credentials; it must not be treated as a live storefront.

## Architecture

- Next.js App Router + React + TypeScript + Tailwind CSS
- PostgreSQL + Prisma for all transactional and authoritative commerce data
- MongoDB + Mongoose for CMS documents and non-transactional events
- Auth.js with email/password and Google OAuth, exactly two roles (`USER`, `ADMIN`), and MFA-gated admin access
- PostgreSQL outbox/background jobs for provider and cross-store delivery

Read [PLAN.md](PLAN.md), [PROGRESS.md](PROGRESS.md), [DECISIONS.md](DECISIONS.md), and [AGENTS.md](AGENTS.md) before contributing.

## Design references

Five owner-supplied PDF references live in `Design-ref/`. They establish the supplied storefront layouts only. They do not authorize the use of their sample branding, imagery, claims, or commerce data.

## Local development

After Phase 1 dependency setup completes:

```powershell
Copy-Item .env.example .env.local
npm install
npm run db:generate
npm run dev
```

See `.env.example` for every required development variable. Do not commit `.env.local` or provider secrets.
