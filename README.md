# KORA APPAREL

CMS media synchronization has an authenticated Node.js worker endpoint at `POST /api/internal/media-worker`. A scheduler must send a bearer token matching `INTERNAL_WORKER_SECRET` and invoke it repeatedly to drain the queue. Each invocation processes at most one job. Failed jobs retain reservations and stop after five attempts. The MFA-protected `POST /api/admin/media/jobs/{id}/retry` endpoint requeues a dead CMS job. Monitor dead jobs and schedule the worker before enabling CMS publishing. Cross-database synchronization remains under validation and media deletion is unavailable.

Kora Apparel is a custom, database-driven Next.js commerce platform. It pairs a premium light editorial storefront with a dark operational admin and follows the requirements in `Kora_Master_Prompt_V2_3.md`.

## Status

Phase 1 foundation is in progress. This repository does not yet contain approved catalog data, brand assets, or provider credentials; it must not be treated as a live storefront.

## Architecture

- Next.js App Router + React + TypeScript + Tailwind CSS
- PostgreSQL + Prisma for all transactional and authoritative commerce data
- MongoDB + Mongoose for CMS documents and non-transactional events
- Auth.js with email/password and Google OAuth, exactly two roles (`USER`, `ADMIN`), and MFA-gated admin access
- PostgreSQL outbox/background jobs for provider and cross-store delivery
- Nodemailer with Hostinger SMTP for transactional email; a JSON test transport is used without credentials outside production.

Configure the `SMTP_*` and `EMAIL_*` values in `.env.local`. Schedule authenticated POST requests to `/api/internal/email-worker` with `Authorization: Bearer <INTERNAL_WORKER_SECRET>`; each request processes at most one job. Jobs retry with backoff and become `DEAD` after five attempts. Monitor and manually investigate failures. SMTP delivery is at-least-once: a crash after provider acceptance may cause a duplicate. Enqueue jobs in the same database transaction as the business event, and never send email inline during order or payment processing. No production mail is sent until credentials and worker scheduling are configured.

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
