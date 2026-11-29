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

Inventory and global size-chart administration are active implementation slices. Complete responsive storefront size-chart presentation and product gallery controls before beginning cart services.

Phase 5 is active: cart and address foundations now lead into a transactional checkout/order/payment boundary. The additive lifecycle migration must be reviewed and applied to a controlled development database before browser or provider verification.

Current blocker: the configured remote development candidate has migration-history drift (`20261128140444_catalog_management` is applied remotely but absent locally). Reconcile this history before applying `202611280003_transaction_lifecycle`; do not reset the database.

Clarification from ledger inspection: `20261128140444_catalog_management` is a rolled-back, zero-step migration—not an applied catalog change. The actual applied catalog migration is present locally and checksum-matched. The missing rolled-back migration still blocks Prisma history validation and cannot be reconstructed without its original SQL/checksum.

Development database strategy: use the confirmed isolated `kora_apparel_dev` Neon target for all further migration and controlled integration work. The original `kora_apparel` target remains read-only/out of scope. Before authenticated browser or commerce configuration validation, the owner must sign in with the verified Google account, run the interactive `npm run admin:init`, and complete normal MFA enrollment.

Integration-test strategy: configure a separate, empty `TEST_DATABASE_URL`, verify its database name differs from `kora_apparel_dev` and `kora_apparel`, apply migrations through `prisma migrate deploy`, then run the destructive checkout/reservation/coupon/payment fixture suite only there.

Phase 6 starts with provider-neutral order-operation persistence and guarded fulfillment transitions. Shiprocket and invoice/returns workflows remain disabled pending explicit commercial, pickup, provider, and policy configuration.

Phase 6 operational additions: protected read-only Shiprocket serviceability checks and immutable-order invoice generation/download are implemented. Shipment creation, courier assignment, pickups, labels, manifests, tracking synchronization, cancellation, returns, exchanges, and refunds remain disabled behind explicit activation/policy requirements.

Shipment operation execution is now queue-backed with concurrent-worker leases and unknown-outcome protection. Provider mutation activation, return/refund policy and a separate integration-test database remain required before operational acceptance.

Phase 7 CMS is active: homepage revision staging and announcement-bar draft/publish scheduling are implemented on MongoDB, with storefront reads isolated to published active content. Navigation and footer now use the same revision/worker workflow, and published documents are read by the storefront shell. Campaign editing, complete structured legal/content pages, advanced customer filtering/export flows, and finance expense entry remain follow-on slices. The isolated `kora_apparel_dev` target now reports all 12 repository migrations applied and Prisma Client generation succeeds.

Customer detail/tag/note operations are now active after Prisma Client regeneration. The next finance slice needs additive auditable fields for payment references/receipt-media coordination and historical cost snapshots; do not infer COGS from present-day product costs.

Analytics has begun with record-backed financial/order/product/inventory/payment indicators. Variant, colour, size, historical profitability coverage, and CSV analytics reports remain future slices until their durable snapshots exist.

Newsletter foundations now provide explicit-consent persistence, an unsubscribe boundary, and a CMS-footer subscription form. Audience exports, marketing delivery, and external tracking remain deliberately disabled pending owner consent/configuration.

Phase 8.1 storefront work has started with shared shell, homepage, and product-card visual improvements based on the approved reference hierarchy. Continue shop/PDP/cart/checkout responsive behavior using real CMS/catalog/commerce records only.

Phase 8.2 Shop/PDP milestone is implemented in the current workspace. Before cart/checkout refinement, obtain browser access and a non-empty approved catalog to perform the documented 1440/1024/768/390 visual and interaction acceptance, including gallery swipe/pinch behavior and authenticated purchase/review paths. Do not seed records merely to make that acceptance possible.

Phase 8.3 extends the existing connected cart/checkout flow rather than replacing the serialized checkout, reservation, Razorpay verification or webhook services. Finish authenticated browser acceptance and add focused route tests before calling cart/checkout complete.

Verified purchase reviews now have captured-order eligibility, duplicate prevention, MFA moderation, and public approved-only aggregates. Customer review-entry UI, optional review media, reporting, and support/returns workflows remain planned Phase 7 operations work.

Support-ticket persistence and the protected admin queue are active. Complete the customer support interface, administration controls, returns/exchanges, and refunds only with state-machine and payment/inventory safeguards.

Return policy configuration is now a gated prerequisite for any customer request workflow. Build request/status histories and inventory/refund transitions only after preserving exactly-once restoration and verified refundable-balance guarantees.

Customer return/exchange requests now have policy snapshots, quantity-safe persistence and status histories. Administration, inspection, restock, replacement and refund state machines remain intentionally incomplete and must not be exposed as operational actions yet.

Inspection and exactly-once inspected-stock restoration are now implemented as protected operations. Replacement, reverse shipment, refund, and guarded terminal completion remain separate required operations and remain disabled.

The owner has authorized Phase 3 to begin with the existing dashboard and media foundation. Build the colour and size libraries, categories, collections, products, variants, inventory, global size chart and storefront integration in vertical slices. Keep permanent media deletion and destructive replacement disabled, and track deferred hardening in `TECHNICAL_DEBT.md`. Owner browser acceptance remains separate.

Colour and size library management interfaces are present. Product assignment, categories, collections, product publication and storefront integration are still to be built and verified.

The Phase 4 request adds a complete storefront and permits catalog dependencies to be completed alongside it. Published-product read services are started; connect them after catalog publication is implemented. Inspect the five supplied PDFs visually before implementing their corresponding screens, and proceed to cart and checkout after the storefront is implemented and validated.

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
