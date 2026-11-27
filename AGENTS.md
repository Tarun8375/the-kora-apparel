# KORA APPAREL - Repository Guide

## Authority and scope

`Kora_Master_Prompt_V2_3.md` is the primary product and technical specification. `SKILL.md` governs Kora visual implementation. The supplied PDFs in `Design-ref/` are visual references only; they never override security, pricing, payment, inventory, accessibility, or privacy requirements.

## Non-negotiable constraints

- Use Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL with Prisma, and MongoDB with Mongoose.
- PostgreSQL owns identities, authorization, catalog, inventory, carts, orders, payments, shipping, finance, settings, audit data, and jobs. MongoDB owns published/draft CMS documents and non-transactional events only.
- There are exactly two roles: `USER` and `ADMIN`. Never add staff roles or a permissions system.
- Store money in integer paise. Perform price, promotion, stock, checkout, payment, and order decisions on the server.
- Global colours start empty. Never seed, infer, or auto-assign colours. Product variant colour is nullable.
- Do not use fake products, reviews, sales, inventory, analytics, policies, images, or shipping claims. Development fixtures must stay test-only and be labeled.
- No guest checkout. Anonymous browsing/cart is allowed; authenticated, verified users alone can create checkout intents/orders.
- Never expose secret environment variables or private/cost/draft data to public routes.
- Send transactional email through the server-only Nodemailer service and durable PostgreSQL jobs. SMTP failure must not roll back orders or payments.

## Visual system

- Storefront/account/checkout: light-only, editorial, Space Grotesk headings and DM Sans UI/body.
- Admin: dark-only, compact, data-focused. Theme state must not leak across route groups.
- Use centralized tokens, thin borders, 2px controls, off-white `#F6F6F6`, carbon `#121212`, and provisional crimson `#C8102E` until the owner approves the final accent.
- No gradients, glass, decorative iconography, pill controls, shadow-heavy cards, fake marketing claims, or generic template sections.

## Engineering workflow

1. Inspect repository state and document files/acceptance tests before each phase.
2. Build vertical slices: foundation/auth/tokens; catalog/admin/storefront; inventory/drops; commerce; orders/fulfillment; CMS/ops; hardening.
3. Use Zod at every boundary and central services for business logic. Do not put business logic in route components.
4. Run lint, type checking, unit tests, integration tests, E2E tests, and production build as relevant to the completed slice. Fix failures before marking work done.
5. Record material architectural/product choices in `DECISIONS.md`, phase status in `PROGRESS.md`, and non-approved policy gaps as blockers.

## Destructive and external operations

- Do not run destructive database migrations, delete production data, connect live providers, deploy, or create paid resources without explicit owner approval.
- Use provider test/sandbox structures only until the owner supplies credentials and approves activation.
- Preserve immutable financial/order records; archive/anonymize rather than deleting them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
