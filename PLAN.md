# KORA APPAREL Implementation Plan

## Reference inventory

| Supplied file | Route contract | Observed/required composition |
| --- | --- | --- |
| `Design-ref/Html → Body.pdf` | `/` | Announcement strip, centered wordmark shell, dark photographic hero, curated tabs/grid, product split, editorial/support/footer bands. |
| `Design-ref/image 1.pdf` | `/shop` | Archive title/count, left desktop filtering, active filters, sort/view controls, three-column grid, load-more, editorial panel. |
| `Design-ref/image 2.pdf` | `/products/[slug]` | Thumbnail rail/main image and purchase column, swatches/sizes, delivery/accordions, related/reviews areas. |
| `Design-ref/image 3.pdf` | `/cart` | Item rows and order summary in two columns; coupon/progress/recommendations. |
| `Design-ref/image 4.pdf` | `/checkout` | Checkout steps and form left, order summary right, explicit final payment action. |

The PDFs contain desktop-oriented reference layouts. No mobile/admin frames, final Kora logo, Kora photography, verified catalog, policies, or provider credentials are supplied. The reference brand/copy/data is excluded from production implementation.

## Phase 1 - Foundation and access (active)

**Intended files:** package/tooling configuration; root layouts and token CSS; PostgreSQL Prisma schema/migrations; MongoDB models/migrations; environment validation; Auth.js base; server authorization and validation utilities; health endpoint; documentation; foundation tests.

**Acceptance tests:** application boots; lint/typecheck/build pass; only `USER`/`ADMIN` role enum values exist; no GlobalColor seed; protected admin guard denies non-admin; invalid configuration fails closed; public/admin theme isolation is test-covered.

## Delivery slices

The owner has authorized Phase 3 to begin with the existing dashboard and media foundation. Build the colour and size libraries, categories, collections, products, variants, inventory, global size chart and storefront integration in vertical slices. Keep permanent media deletion and destructive replacement disabled, and track deferred hardening in `TECHNICAL_DEBT.md`. Owner browser acceptance remains separate.

Colour and size library management interfaces are present. Product assignment, categories, collections, product publication and storefront integration are still to be built and verified.

1. Foundation/auth/design system (Phase 1).
2. Catalog, global attributes, admin product editor, and public catalog/PDP (Phase 2-3 vertical slice).
3. Stock ledger/reservations and scheduled availability.
4. Cart, authoritative checkout pricing, Razorpay verification/webhooks.
5. Orders, Shiprocket, invoices, returns/refunds.
6. CMS, announcements, global size chart, dashboard/operations.
7. P1/P2 features and production hardening, recovery drills, accessibility/E2E.

Transactional email uses Hostinger SMTP through Nodemailer and durable email jobs. The deployment must schedule the authenticated Node.js email worker and monitor failed jobs.

## Owner decisions required before live launch

Final logo/accent; catalog/SKUs/images; sell geography/currency; seller/GST/HSN/invoice identity; shipping origin/rates/free threshold; COD policy; returns/exchanges; reservation/late-capture policy; coupon policy; email sender/domain; provider credentials; deployment/worker budget; privacy/retention; initial owner MFA; Google OAuth callback; size chart; announcement copy. See `DECISIONS.md`.
