# Technical debt and launch requirements

## Media lifecycle

- Before using new Prisma delegates from the customer/finance migration in a local development server, stop any active `next dev` process and run `npm run db:generate`; Windows currently locks Prisma's generated query engine while that server is active.

- Cross-database reconciliation has an initial registry and worker. CMS integration and recovery have not been verified end to end. Before launch, validate all content schemas and write paths, reconcile existing data, and test partial failures and repeated jobs.
- Permanent deletion and destructive replacement are unavailable. Before enabling them, prove references cannot be added concurrently with deletion and verify reference integrity across both databases.
- Orphan cleanup, including grace-period checks, preview, explicit confirmation and retryable provider operations, remains unimplemented. Implement and validate it before enabling automated cleanup.
- The synchronization worker requires an authenticated scheduler, monitoring, dead-job recovery and operational testing before production use.

## Authentication and email

- Cart/coupon persistence is intentionally not added to the `Cart` model yet. Coupon calculation remains authoritative at checkout; add a reviewed durable cart coupon field and migration only when the owner approves its schema lifecycle and anonymous-cart merge semantics.
- This item is superseded by additive migration `202611290010_cart_coupon_persistence`; browser and concurrency acceptance still remain required before launch.

- The Shop/PDP browser acceptance requested for 1440px, 1024px, 768px, and 390px could not run in this environment because no browser surface is enabled. Capture actual screenshots and exercise gallery, filters, add-to-bag, Buy Now, authentication, and empty/error paths against owner-approved catalog records before release. Mobile pinch-to-zoom remains dependent on that device/browser acceptance.

- Product gallery interactive images use native `<img>` elements intentionally for cursor-position magnification and the fullscreen viewer; replace with an optimized image solution that retains those interactions if real media performance measurements show a need.

- Customer review creation has a secured route but no customer account review-entry surface yet; add that UI and real browser ownership/eligibility acceptance before production.
- Support tickets need a customer UI and administrator reply/status/internal-note controls before they can be considered an operational support workflow. Customer responses must never expose `internal` messages.
- Return requests, inspection, stock restoration, exchanges, and refunds remain unavailable. Their implementation needs transition-level integration tests on a distinct `TEST_DATABASE_URL` before activation.
- Return request creation is now persisted but the customer/admin request interfaces and all post-request operational transitions remain incomplete; do not enable stock restoration or refund action until the required integration tests exist.
- Return inventory restoration has a transactional endpoint but needs dedicated concurrent integration tests on a distinct `TEST_DATABASE_URL` and connection to the administrator inspection UI before operational acceptance.

- Newsletter delivery, unsubscribe email links, audience export, Meta Pixel, and GA4 are intentionally not activated. Consent is recorded, but no outbound marketing may run until the owner configures and approves these channels.

- The existing owner must verify Google sign-in, MFA, recovery, logout and session expiry in a browser. Automated tests do not establish owner acceptance.
- Password registration, email verification, password reset and cart merge are unfinished. SMTP configuration, provider verification and scheduled delivery remain launch requirements.
# Phase 6 operational gaps

- Configure an isolated `TEST_DATABASE_URL` before destructive fulfillment, refund, inventory-restoration, and provider-idempotency integration tests.
- Add approved return-policy configuration before exposing customer return/exchange requests.
- Shiprocket mutation operations must remain off until an owner approves `SHIPROCKET_OPERATIONS_ENABLED` and provider acceptance tests complete.
- Replace the minimal server-generated invoice PDF renderer with a reviewed production PDF layout and add multi-page visual regression coverage.
