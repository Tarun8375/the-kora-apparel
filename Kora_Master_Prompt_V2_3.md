# KORA APPAREL — MASTER PROMPT V2.3 — CONSOLIDATED FINAL SPECIFICATION

### Complete Full-Stack E-commerce Website, Backend, Database & Admin Dashboard

Act as a senior full-stack developer, UI/UX designer, e-commerce architect, database engineer and product designer.

Your task is to design and develop a complete, production-ready e-commerce website for KORA APPAREL, including:

- Premium customer-facing storefront

- Complete backend and commerce engine

- PostgreSQL with Prisma ORM for transactional commerce, plus MongoDB with Mongoose ODM for flexible content and non-transactional events

- Secure admin dashboard

- Product and inventory management

- Order, payment and shipping management

- Analytics, finance and business operations

- Authentication, authorization and security

- Responsive desktop, tablet and mobile experiences

This must be a fully functional custom e-commerce application, not just a static website or frontend prototype.

## V2.3 OWNER-APPROVED REQUIREMENTS — NON-NEGOTIABLE

This consolidated version supersedes V2.2 and all earlier specifications. Preserve all existing commerce, finance, fulfillment and security requirements except where explicitly replaced. Use Stitch only for UI; build custom Next.js backend according to this prompt. Maintain a light minimal premium storefront with Space Grotesk, DM Sans and one bold accent, and a mandatory dark-only minimal admin dashboard. The five supplied PDF screens define the storefront layout pattern; extend it to missing pages. Mandatory customer login and Google OAuth; no guest checkout. Global reusable colour library with owner-entered name and HEX, global size library, dynamic colour-specific image gallery, image zoom and fullscreen, one shared global image/table size chart, and dashboard-managed announcement bar. Adopt useful Flipkart-style shopping interactions without copying marketplace clutter. Do not treat example product names, stock, prices, measurements, or colour values as actual store data. Exactly two application roles are permitted: USER and ADMIN. ADMIN has full management access; USER has only customer access. PostgreSQL and MongoDB must have distinct data ownership. The colour library starts empty; no predefined colours or default swatches. Product colour references remain null unless the administrator manually creates and assigns a colour.

## 1. PROJECT OVERVIEW

Brand: KORA APPAREL

Website: thekoraapparel.com

Business: Premium clothing / streetwear brand.

Primary objective:

Build a premium, minimal, editorial-style clothing e-commerce platform that allows customers to discover products, explore collections, purchase clothing, make secure payments and track orders.

The business owner must be able to manage the complete operation through one centralized admin dashboard without editing code.

All product information, prices, stock, collections, campaigns, orders and published website content must come from the shared backend and database.

Build a custom Next.js application. Do not depend on WordPress, WooCommerce or page builders.

## 2. STITCH / FIGMA — PRIMARY VISUAL REFERENCE

The owner has supplied five PDF exports of the storefront UI from Google Stitch. Use these as visual references; Figma is optional. They are desktop-oriented references, not a complete responsive design or a backend specification.

IMPORTANT: Treat the supplied, approved Stitch or Figma references as the primary visual source of truth, subject to the priority rules below.

Before coding:

- Carefully inspect every Stitch/Figma page and frame.

- Study desktop and mobile layouts.

- Understand the spacing, typography, alignment, dimensions and visual hierarchy.

- Identify reusable components and design patterns.

- Inspect navigation, product cards, buttons, menus, drawers, product detail layouts and footer.

- Identify all colours, typography sizes, image ratios, border styles and responsive behaviour.

- Understand the interactions and transitions wherever shown.

### Design implementation rules

- Reproduce the Stitch/Figma design as accurately as possible.

- Do not create a different design based on your own preferences.

- Do not replace the original layout with a generic e-commerce template.

- Do not unnecessarily change section order, dimensions, spacing or component styles.

- Preserve the visual identity and design language.

- Match the original design across desktop, tablet and mobile.

- If a mobile frame is provided, follow it instead of automatically generating a generic mobile layout.

- If an element is missing from the reference but required for functionality, create it using the same design language.

- If any reference component conflicts with a functional requirement, preserve the overall visual design while implementing the necessary functionality.

The goal is:

### Stitch/Figma design accuracy + complete working functionality + scalable architecture.

Do not finalize reference-dependent frontend screens until the available design references have been inspected.

### Stitch reference intake and design authority

- Use the owner-supplied Google Stitch screens, screenshots, exported HTML/CSS or design files as the primary visual reference for the pages supplied. Figma is optional, not a prerequisite. Treat generated code as a visual reference, not trusted production code. Stitch is strictly a UI/UX reference: it has no authority over the database, APIs, authentication, commerce workflows, or business rules. Implement those independently according to this specification. Flipkart and Amazon are functional interaction references only; do not copy their marketplace layout, branding, content, or policies.

- Produce a screen inventory mapping each supplied reference to route, viewport, components and missing states. Identify missing pages, inconsistencies and inaccessible elements. Do not claim inspection of assets not supplied.

- Priority: security, accessibility and functional requirements; explicit owner decisions and fixed typography; approved Stitch/Figma references; then SKILL.md design defaults. Extend the established design system to missing screens rather than inventing a new aesthetic.

- Before final UI implementation, establish tokens and a representative responsive page; record unresolved visual decisions. Backend work may proceed independently of missing visual assets.

### Approved reference inventory and route mapping (V2.3)

All five files contain a single page. Keep their original filenames in the project design-reference directory and inspect them before implementing the corresponding screens. Route names below are suggested conventions; preserve existing compatible routes if already implemented.

| Reference file | Route / screen | Visual layout to preserve |
|---|---|---|
| `Html → Body.pdf` | `/` — Homepage | Slim announcement bar, horizontal header with centered wordmark and search/account/bag, dark full-width photographic hero, curated releases with category tabs and four-column desktop grid, featured product split layout, brand promises, optional reviews, newsletter band, service strip and multi-column footer. |
| `image 1.pdf` | `/shop` — Catalog / archives | Collection title and result count, active filter summary, left filter sidebar, sorting and grid controls, three-column desktop product grid, load-more control, editorial brand panel, service strip and footer. |
| `image 2.pdf` | `/products/[slug]` — Product details | Left vertical thumbnail rail and large main image, right product information with price, swatches, sizes, size guide, stacked purchase actions, delivery information and accordions; related products and reviews beneath. |
| `image 3.pdf` | `/cart` — Shopping bag | Two-column desktop layout, cart item rows with thumbnail/specifications/quantity/price/remove, order summary with coupon and checkout CTA, optional free-shipping progress, complementary product recommendations and footer. |
| `image 4.pdf` | `/checkout` — Checkout | Step indicator, contact/address/delivery/payment sections on left, order summary on right, coupon and support area, clear final payment CTA. Require login first and use the actual Razorpay integration rather than copying simulated payment controls. |

### Reference adaptation requirements

- Replace all IMBUZI branding, names, slogans, sample photography, product data and copy with KORA APPAREL assets and verified content. Do not use reference prices, stock, ratings, 50K+ sales claims, fabric claims, support hours, shipping promises, discount amounts or payment methods as business facts. Hide empty optional marketing sections until real content exists.
- Preserve the editorial composition, thin rules, square-edged controls, strong hierarchy, neutral backgrounds and restrained crimson highlights. Replace reference decorative serif headings with Space Grotesk; use DM Sans for supporting text. Avoid tiny letter-spaced body text, excessive uppercase, dense jargon and unnecessary borders.
- Homepage: wire category tabs, curated products, campaign hero, featured-product actions and newsletter to actual data and CMS configuration. Brand promise and service-strip copy must reflect approved policies.
- Shop: dynamic filters from existing catalog attributes, valid option counts, URL-backed filter/sort state, mobile filter drawer, responsive grid, no-result state, and accessible load-more/pagination. Do not show invented filters or colour swatches.
- PDP: maintain large imagery and two-column desktop composition; connect all thumbnails, colour selection, nullable colour behavior, size availability, shared global size chart, gallery zoom, stock, offers, cart and buy-now to existing services. On mobile use swipeable imagery followed by product controls and non-obstructive sticky purchase actions.
- Cart: server-calculated totals, real discount eligibility and shipping thresholds, quantity and variant changes, secure authenticated checkout redirect preserving cart. Recommendations must come from published eligible products, not fabricated pairings.
- Checkout: use clear labels rather than reference jargon, authenticated customer details and saved addresses, delivery options from configured shipping services, and hosted/official Razorpay payment flow. Never collect raw card data or implement fake VPA verification. Optional express checkout, COD, support and shipping claims appear only when actually supported and enabled.
- Shared shell: admin-controlled top announcement bar, reusable header/navigation, search, bag count, footer, and service strip. Use real links and actual state; no dead buttons. Keep rotating announcements pausable and respect reduced motion.
- Extend the same light visual language to authentication, collections, customer account, wishlist, order confirmation/tracking, returns, support, legal pages, and loading/empty/error/404 states. No supplied mobile or admin reference is implied; derive those layouts and validate them separately.
- Responsive verification: test at 360, 390, 768, 1024 and 1440 CSS px (plus intermediate widths). Use readable type, accessible contrast and touch targets; avoid horizontal page overflow. Collapse grids and sidebars appropriately without losing functionality. Compare screenshots against the supplied reference composition at equivalent widths; document deliberate differences required by brand, usability or security.

## 3. BRAND DESIGN SYSTEM

### Typography

Use only these two font families:

Headings: Space Grotesk

Body, navigation, labels and UI: DM Sans

Typography direction:

- Minimal

- Editorial

- Modern

- Premium

- Clean

- Strong typographic hierarchy

- Carefully controlled font weights

- Generous whitespace

- Consistent letter spacing

Use large, confident headlines where the Stitch/Figma design requires them.

Avoid unnecessary bold text, decorative typography and excessive uppercase text.

Load fonts properly with appropriate fallbacks and font-display: swap.

### Visual direction

The website should feel like a premium independent streetwear label.

Design characteristics:

- Porcelain / off-white backgrounds

- Carbon / near-black typography

- Minimal colour palette

- Large editorial product photography

- Full-width campaign imagery

- Generous whitespace

- Clean product grids

- Thin borders

- Subtle transitions

- Minimal navigation

- Strong visual hierarchy

Preserve the approved neutral palette, but introduce exactly one bold brand accent as an explicit owner requirement, even if absent from the reference.

Use approved reference colours for neutrals; the final signature accent requires owner approval. The following implementation starting tokens are proposed, not sampled exact PDF colours:

| Token | Light storefront | Dark admin |
|---|---|---|
| Background | #F6F6F6 | #101010 |
| Surface | #FFFFFF | #181818 |
| Primary text | #121212 | #F5F5F5 |
| Muted text | #737373 | #AAAAAA |
| Border | #DDDDDD | #292929 |
| Brand accent | #C8102E | #C8102E |

Use accessible lighter crimson variants for small text or focus indicators on dark surfaces where necessary. Semantic error, warning and success colours are functional exceptions to the single brand accent. Validate all combinations against WCAG AA; do not assume the proposed values pass in every context.

### Avoid generic AI-generated design

Do not use:

- Purple or blue gradients

- Glassmorphism

- Excessive shadows

- Decorative icons everywhere

- Icon-in-circle cards

- Unnecessary rounded pill buttons

- Excessive animations

- Floating decorative elements

- Generic SaaS dashboard layouts

- Random stock photography

- Repetitive three-card layouts

- Unnecessary visual clutter

Use icons only when they serve a real purpose, such as search, cart, menu, close or account.

Keep buttons and inputs consistent with the Stitch/Figma design.

### Minimal visual system and experience

- Keep the entire storefront light, clean, premium and product-led. Use Space Grotesk for headings and DM Sans for body, navigation, labels and UI. Use the supplied brand palette; if absent, propose warm off-white and carbon neutrals with one mandatory bold signature accent in the vermilion, burnt-orange or crimson family, used sparingly. Proposed candidate based on the supplied references: crimson #C8102E; not a locked brand colour. Use a single centralized accent token and validate contrast. No arbitrary gradients, glass, ornamental icons, excessive rounding or shadows.

- Define CSS variables for background, surface, text, muted text, accent, border and semantic feedback; a consistent radius (0–6px unless reference requires otherwise), spacing scale, typography scale, image ratios and focus states. Use next/font or equivalent optimized loading.

- Use editorial photography, intentional whitespace, restrained typography, hairline separators, asymmetric sections where supported, consistent product cards and clearly labeled controls. Avoid unnecessary homepage sections, fake reviews, urgency and promotional clutter.

- Support mobile navigation, accessible drawers/dialogs, keyboard interaction, focus restoration, touch targets, loading skeletons, empty/error/success states, reduced motion, image fallback and responsive image crops. Motion should generally be 150–250ms and functional, not scroll-jacking. Apply the supplied SKILL.md final checklist to every screen; exceptions require documented justification.

Motion should be subtle, fast and purposeful. Respect reduced-motion preferences.

## 4. TECHNOLOGY STACK

Use the following architecture:

### Frontend

- Next.js App Router

- React

- TypeScript

- Tailwind CSS

- Server Components by default

- Client Components only for interactive functionality

- Responsive design

- Accessible UI components

### Backend

- Next.js Route Handlers

- Server Actions where appropriate

- Modular TypeScript service architecture

- Zod validation

- Secure server-side business logic

### Database

- PostgreSQL

- Prisma ORM (PostgreSQL only)

- MongoDB with Mongoose ODM (flexible documents and non-transactional events only)

- PostgreSQL migrations and versioned MongoDB schema/index migrations

- Foreign keys

- Unique constraints

- Transactions

- Explicit status enums

### Authentication

- Auth.js

- Secure sessions

- Two-role access control (USER and ADMIN only)

- Admin MFA

- Password hashing where password authentication is used

### Integrations

- Razorpay for payments

- Shiprocket for shipping and fulfillment

- Cloudinary for product and campaign media

- Nodemailer with Hostinger Webmail SMTP for transactional emails. Queue delivery in durable PostgreSQL jobs; use a development-only test transport without SMTP credentials. Email delivery must not affect committed order or payment outcomes.

- GA4 and Meta Pixel for analytics, subject to consent

### Dashboard

- Recharts for data visualization

- shadcn/ui where useful for admin components

- Custom styling consistent with the Kora admin design system

### Testing and deployment

- Vitest

- Playwright

- GitHub

- CI checks

- Vercel or compatible Node.js hosting

- Managed PostgreSQL and managed MongoDB

Keep all third-party credentials and API secrets on the server.

### Runtime, infrastructure and operational constraints

- Use a modular monolith in one repository; separate public, customer and admin route groups and shared domain services. Select mutually compatible stable dependency versions, pin the lockfile, document runtime and migration compatibility. Do not introduce microservices unnecessarily.

- Use managed PostgreSQL with connection pooling appropriate to the hosting runtime; use a migration connection as required. Use reusable MongoDB connections with appropriate pooling and timeouts, server-only Node.js runtime and separate credentials. Separate local, staging and production databases, credentials and webhooks for both data stores.

- Implement a durable PostgreSQL-backed job/outbox system with a scheduled authenticated worker or dedicated Node worker. Jobs need leases, atomic claims, retry/backoff, deduplication keys, failure visibility and manual replay. Never rely on in-memory timers or post-response execution for payment, inventory or shipping guarantees.

- Document the selected scheduler/worker, deployment limits, expected costs, backup retention and recovery objectives before production. Add structured redacted logs, error monitoring, health endpoints and alerts for stale jobs and failed reconciliation.

- Public catalog/CMS caching must be invalidated after committed publish/update operations; use explicit cache tags or an equivalent mechanism. Never share private data through public cache. Stock and prices are authoritative at checkout.

## 5. FRONTEND — CUSTOMER STOREFRONT

Develop all required customer-facing pages.

### A. Homepage

Build the homepage according to the Stitch/Figma design.

It should support:

- Desktop and mobile hero campaigns

- Hero image and campaign headline

- Campaign CTA

- Featured collections

- New arrivals

- Best-selling products

- Editorial image sections

- Promotional announcements

- Featured drops

- Brand story sections where specified

- Newsletter subscription

- Complete footer

All campaign content must be manageable through the admin dashboard.

Campaigns should support publishing dates, expiration dates and scheduled visibility.

### B. Shop page

Develop a complete product listing page.

Features:

- Product grid

- Search

- Category filters

- Size filters

- Colour filters

- Price filters

- Availability filters

- Sorting

- Pagination or appropriate loading strategy

- Empty states

- Sold-out indicators

Use a two-column product grid on mobile where appropriate, following the reference.

### C. Collection / Drop pages

Each collection should have:

- Collection title

- Slug

- Description

- Cover image

- Campaign artwork

- Associated products

- Publication status

- Start and end dates

- Custom product ordering

Only eligible and published products should appear.

### D. Product detail page

Each product must support:

- Product title

- Product gallery

- Product description

- Regular price

- Sale price

- Available sizes

- Available colours

- Global size chart (shared by every product, defined in Storefront CMS; no product-level overrides)

- Fabric details

- GSM

- Fit information

- Care instructions

- SKU

- Stock availability

- Quantity selection

- Add to cart

- Related products where configured

Product variants must have independent SKUs, stock levels and optional price overrides.

Disable unavailable variants unless an explicitly configured preorder rule allows purchase.

### E. Cart

Build a functional cart system.

Features:

- Add and remove products

- Change quantities

- Select product variants

- Coupon application

- Subtotal

- Discount

- Tax

- Shipping

- Final total

- Stock validation

- Cart persistence

All prices and totals must be recalculated and verified on the server.

### F. Checkout

Support:

- Authenticated customer checkout only; no guest checkout. Anonymous browsing and cart creation are permitted, but checkout, Buy Now and order creation require a valid customer session.

- Google OAuth through Auth.js and email/password registration/login with email verification, password reset and logout. Preserve and merge the anonymous cart on login without duplicate lines, revalidate price/stock and return the customer to the intended checkout route. Require verified, safe account linking; do not automatically link untrusted email identities. Google sign-in never grants admin privileges. Collect phone number and delivery address before checkout; enforce ownership server-side on orders, invoices and addresses.

- Customer details

- Shipping address

- Billing address

- Shipping method

- Coupon code

- Order summary

- Razorpay payment

- COD only when enabled

Never trust client-side prices, discounts, tax or shipping values.

### G. Order confirmation

Show:

- Order number

- Payment status

- Purchased items

- Customer details

- Delivery address

- Order summary

- Invoice access

- Order tracking

### H. Customer account

Develop:

- Registration and login

- Profile management

- Saved addresses

- Order history

- Order details

- Order tracking

- Invoice downloads

- Return requests

- Customer support requests

Customers must only be able to access their own records.

### I. Additional pages

Create:

- About

- Contact

- Track Order

- Shipping Policy

- Return and Refund Policy

- Privacy Policy

- Terms and Conditions

- 404 page

Policy content and contact information must be manageable through the CMS.

### Premium PDP and shopping interactions (Flipkart-inspired, custom Kora UI)

- P0: colour-specific gallery and thumbnails, desktop hover magnifier following the pointer, click-to-open fullscreen gallery, keyboard navigation and Escape close, mobile swipe and pinch-to-zoom, image count, accessible zoom controls for non-pointer users. Use optimized responsive images for browsing and lazy-load high-resolution zoom media only when needed; recommended source ratio 3:4 and approximately 1800 × 2400 px or higher, subject to approved Stitch layouts. Do not upscale low-resolution photos deceptively. Preserve focus and scroll when closing gallery.
- P0: product highlights (fabric, GSM, fit, neckline, sleeves where applicable), accordions for details, fabric/care, shipping/returns; real discount percentage from valid regular/sale prices; only show eligible offers, truthful low-stock indicators and tax disclosures when applicable. Pincode checker returns real serviceability, estimated delivery when available and COD eligibility; never invent a date. Buy Now requires authentication and checks selected SKU and quantity; use a separate checkout intent without destroying the existing cart. Sticky mobile Add to Bag / Buy Now actions must not obscure content.
- P0: typeahead search across product names, categories, collections and attributes; filters for size, colour, price, category, fit and availability; URL-based filter persistence and sensible back navigation; sort by newness, price and genuine popularity/bestsellers where data exists. Secondary image hover on desktop where gallery supports it.
- P1: recent searches with clear-history control, Quick View, Quick Add with valid variant selection, shareable product/colour link, recently viewed, wishlist, verified ratings and photo reviews, variant-specific Notify Me, price-drop alerts, Complete the Look, Frequently Bought Together and optional product videos. Recommendations use curated relationships or real data, never fake popularity.
- Cart supports changing size/colour with stock and price revalidation, saved addresses, eligible coupon selection, transparent price breakdown, configurable free-shipping progress only when enabled, and payment retry on the same valid order/payment intent. Save for Later is P1 and account-owned. Never use fake urgency, activity counters, fake ratings or distracting marketplace-style promotion clutter.
- Account: My Orders, Wishlist (P1), Saved Addresses, Returns & Exchanges, My Reviews (P1), Notifications, Customer Support and Profile Settings. Order detail timeline shows only actual order/courier events (confirmed, packed, shipped, in transit, out for delivery, delivered); cancellation, return and refund status remain separate. Allow eligible cancellation/return/exchange and protected invoice downloads; customer support and notification options follow enabled feature flags. Kora's configured policy governs eligibility, not Flipkart's policy.

### Additional storefront capabilities

- P0: pincode serviceability on product/checkout, shipping estimate with honest fallback, color swatches with accessible labels, size-guide dialog, product image zoom, search results with URL filters, cart drawer if references require it, announcement bar, and authenticated order tracking restricted to the owning customer.

- P1: account-based persistent wishlist; verified purchase reviews, rating summary, image moderation and admin approval; back-in-stock subscriptions per variant; product recommendations based on actual catalog relationships; recently viewed items with privacy controls; preorder availability and expected dispatch disclosure.

- P0 SEO: per-page metadata, canonical URLs, Open Graph, sitemap for published routes only, robots rules, Product/Offer and Breadcrumb structured data from real data, redirect history for changed slugs, sensible filter indexing rules. Never index checkout, admin or account pages; robots rules are not authorization.

- Customer support: contact form with spam protection and consent; track inquiries through a ticket lifecycle, with optional owner-configured WhatsApp link. Do not expose internal notes or require account login for every support request.

## 6. BACKEND — COMMERCE ENGINE

Build a modular backend with separate services for:

- Products

- Product variants

- Categories

- Collections

- Inventory

- Cart

- Checkout

- Payments

- Orders

- Customers

- Shipping

- Returns

- Refunds

- Invoices

- Discounts

- Reviews

- CMS

- Analytics

- Finance

- Notifications

Business logic must remain server-side.

Use shared services for Server Actions, APIs and webhooks instead of duplicating business logic.

Validate all input using Zod.

Use database transactions for operations that affect multiple records.

## 7. DATABASE DESIGN

Use PostgreSQL with Prisma and MongoDB with Mongoose. PostgreSQL is the authoritative transactional commerce database. MongoDB is the authoritative document store for flexible CMS content and non-transactional events.

Create a normalized relational schema with suitable relations, indexes, constraints and enums.

Include the following main entities:

### Users and access

- User

- User.role enum: USER | ADMIN (default USER; no Role or Permission tables)

- Session

- AdminAuditLog

### Catalog

- Product

- ProductVariant

- Category

- ProductAttribute

- ProductAttributeValue

- Collection

- CollectionProduct

- SizeGuide

- Media

### Inventory

- InventoryStock

- StockMovement

- StockReservation

- StockAlert

### Commerce

- Cart

- CartItem

- Order

- OrderItem

- Payment

- PaymentAttempt

- Shipment

- ShipmentEvent

### Customers

- Customer

- CustomerAddress

- CustomerNote

### Returns and finance

- Return

- ReturnItem

- Refund

- Invoice

- CreditNote

- Expense

- CostSnapshot

### Marketing and content

- Coupon

- CouponUsage

- NewsletterSubscriber

- Review

### System operations

- WebhookEvent

- OutboxEvent

- BackgroundJob

- Notification

- StoreSetting

Use integer paise for monetary values. Store timestamps in UTC and display them in IST.

Maintain immutable order and invoice snapshots.

Do not expose internal costs, supplier details, private customer notes or unpublished records to the public storefront.

### Hybrid database ownership and consistency (P0)

- PostgreSQL owns identities, OAuth accounts, sessions, authorization, customer profiles, catalog, colour and size libraries, media asset metadata, product variants, stock, carts, orders, payments, refunds, shipments, invoices, finance, coupons, reviews, consent, support tickets, notifications, settings, audit logs, and durable jobs/outbox. Monetary and stock transactions never depend on MongoDB writes.
- MongoDB owns CMSPage, CMSBlock, CMSRevision, Campaign (editorial content only), NavigationMenu, AnnouncementBar/AnnouncementMessage, GlobalSizeChart, homepage layouts, footer and policy content, and optional consent-aware search/recently-viewed/behavioral events. Coupon eligibility, commercial drop schedules and financial analytics remain PostgreSQL-owned. Do not duplicate authoritative records across databases.
- Use stable PostgreSQL IDs as validated references in MongoDB documents; no cross-database foreign keys or distributed transactions are assumed. Validate referenced products/media before publishing; handle archived or missing references safely. Keep published MongoDB revisions atomic within their document or use supported MongoDB transactions where needed. Use schema validation, indexes, versioned migrations and explicit retention/TTL for eligible event data.
- PostgreSQL outbox drives reliable asynchronous cross-store projections where needed. MongoDB publication must be idempotent and cache invalidation retriable; use durable publication jobs, revision IDs and reconciliation. Do not use unsafe dual writes or claim atomicity across databases. Never publish private or draft content through a fallback.
- If MongoDB is unavailable, core authenticated commerce and stock/payment processing must remain safe; serve only an appropriate last-known published public content cache or a clear unavailable state. Do not silently invent content. Keep login and checkout independent of optional analytics and CMS events. If PostgreSQL is unavailable, fail closed on authenticated/transactional operations.
- Use separate least-privilege connection strings, environment validation, connection pooling, health checks, backup schedules and restore drills for both databases. Document cross-store recovery/reconciliation and hosting costs. PostgreSQL-only would be technically sufficient, but this project explicitly requires both databases.

### V2.3 schema extensions (P0 unless feature is deferred)

- GlobalColor(id, name, normalizedName unique, hex, status, sortOrder, timestamps); GlobalSize(id, label, normalizedLabel unique, sortOrder, status); ProductColor(productId, colorId, primaryMediaId, sortOrder) unique per product/colour; ProductColorMedia(productColorId, mediaId, position, altText); ProductVariant references selected ProductColor and GlobalSize where applicable. Enforce product ownership and unique combinations even for nullable dimensions; maintain immutable colour/size/SKU snapshots on order items. Do not duplicate the existing ProductAttribute model: implement these as typed attributes or dedicated tables with equivalent constraints and one source of truth.
- MongoDB GlobalSizeChart singleton with mode IMAGE/TABLE, image reference or validated table columns/rows, unit, measurement instructions, enabled state, draft/published revisions and timestamps. MongoDB AnnouncementBar settings and ordered AnnouncementMessage documents with text, link, start/end, enabled and published state; use existing typed CMS/revision infrastructure where equivalent.
- Auth.js OAuth Account identity records with unique provider/providerAccountId, sessions and verification tokens as required; separate customer and admin authorization. Every online order must reference an authenticated customer; migrations must not corrupt historical records. Anonymous carts use secure opaque IDs and are merged transactionally into the authenticated cart.

### Additional domain entities and data integrity

- Add Wishlist/WishlistItem, ReviewMedia, RestockSubscription, PreorderPolicy, PreorderAllocation, Supplier, PurchaseOrder/PurchaseOrderItem, StockReceipt, ProductCost, PackagingCost, Settlement/SettlementLine, SupportTicket/SupportMessage, ConsentEvent, Redirect, MediaFolder, JobAttempt, NotificationPreference and optional LoyaltyLedger/BundleComponent as their priority requires.

- Model unique variant combinations, unique order/invoice identifiers, payment/refund provider identifiers, immutable item and address snapshots, currency, tax/discount allocations, order status history and stock movements. Prevent destructive deletion of financial or order history; use archive or anonymization workflows where applicable.

- Track physical on-hand, reserved, sellable, damaged and incoming stock separately. Use constraints and transactional updates to prevent negative sellable inventory. Add indexes for public catalog queries, order searches, reservation expiry and job claiming.

## 8. PRODUCT AND VARIANT MANAGEMENT

Create complete product management inside the admin dashboard.

Admin should be able to:

- Create products

- Edit products

- Duplicate products

- Save drafts

- Publish products

- Unpublish products

- Archive products

- Upload multiple images

- Change image ordering

- Set descriptions

- Set regular and sale prices

- Assign categories

- Assign collections

- Add tags

- Add SEO metadata

- Set fabric, GSM, fit and care information

- Set product weight and dimensions

- Reference the single published global size chart automatically; do not require chart configuration per product

### Variant system

Support dynamically selected size × colour combinations from reusable global attribute libraries. Example values below are illustrative only; never hardcode the available colour or size options.

Colour library and product colour selections must start empty. No colour options are seeded, inferred, hardcoded or automatically selected. Size labels are managed independently.

Each combination must support:

- Unique SKU

- Independent stock

- Optional price override

- Variation image

- Enabled / disabled status

Prevent duplicate SKUs and invalid combinations.

Provide bulk editing without accidentally overwriting unrelated variants.

### Global attributes and colour-specific media (P0)

- Admin navigation: Products → Attributes → Colours and Sizes. The Colour Library is the sole authoritative source for selectable colours. Owner creates a unique name and a valid six-digit HEX code using text input and a colour picker with live swatch preview; search, edit, sort, archive and reuse colours. No automatic colour-name inference is required. Prevent deletion of referenced colours; archive prevents new assignments without breaking existing products or historical orders.
- On a fresh installation the GlobalColor table contains zero records, including production seeds. In the product editor keep the colour field visible but empty with “No colours available” and a link to the Colour Library until ADMIN creates a valid name and six-digit HEX. After creation, only active library records are selectable; no free-text or automatic creation from the product editor. Initial selection is empty even when the library has records. Creating a library colour never automatically assigns it to a product.
- ProductVariant.productColorId is nullable (default null); ProductColor.colorId references GlobalColor only for explicitly assigned colours. Null means no colour, not a placeholder Color row. Support size-only, colour-only, no-dimension and colour×size variants. Hide public colour selectors, labels and swatches entirely when no colour is assigned; use the default product gallery. No empty colour filters, invented shade or fallback black swatch. Preserve existing SKUs/stock on attribute edits and require explicit mapping for a dimension change with inventory/history. Use PostgreSQL null-safe uniqueness (e.g. NULLS NOT DISTINCT or equivalent explicit migration) for product/colour/size combinations; test concurrency and reject duplicates including all-null combinations.
- Size Library supports arbitrary labels (XS through XXL, Free Size or other owner-defined sizes), display order and active/archive status. Fit and fabric may be reusable attributes as needed. Do not hardcode product categories or options.
- Product editor selects zero, one or multiple existing colours and applicable sizes. Generate valid combinations, allow exclusions, and preserve existing SKU, stock and prices when editing. Support simple products with a single sellable SKU when dimensions are not applicable. Never create phantom stock or duplicate combinations.
- Each selected product colour has its own ordered media gallery with primary image, thumbnails, alt text and optional video (P1). Upload multiple photos, reorder by drag-and-drop, replace/remove safely and preview before publish. Require at least one actual image for each enabled colour on a published product; products without colours use a default gallery. Never digitally recolour another variant as a substitute.
- Colour selection updates the main image, thumbnails, available sizes, SKU, actual stock and applicable price immediately without a full page reload. Reset the gallery to the selected colour's primary image; retain selected size only if valid for that colour, otherwise request a new size. Avoid stale responses during rapid colour switches. Accessible labelled swatches with keyboard navigation and visible selected state; white/light swatches have a contrasting border. Filters derive from actual published product attributes.
- Product editor workflow: basic details → select library attributes → colour media → variant SKU/stock/price → fabric/GSM/fit/care → shipping/costs → SEO → preview/publish. Allow draft saves and validate before publishing.

### Catalog operations and merchandising

- Provide CSV import with preview, column mapping, row-level validation, duplicate handling and an explicit commit step; export templates and error reports. Bulk edits must support preview and audit history.

- Support variant swatches, color-specific galleries, image alt text, the single global size chart and measurement units, product type, fabric composition, wash care, tags, SEO, HSN/tax configuration, supplier references and landed unit costs (private).

- Add configurable product badges derived from data (new, sold out, preorder); merchandising order, related products and scheduled publication. Optional P2 bundles must validate component stock, allocate revenue/cost and deduct components atomically.

## 9. INVENTORY MANAGEMENT

Inventory must be controlled at the individual variant/SKU level.

Dashboard features:

- Total stock overview

- Available stock

- Reserved stock

- Low-stock products

- Out-of-stock products

- Stock adjustments

- Stock movement history

- CSV export

- Low-stock thresholds

Stock adjustment reasons:

- Stock received

- Confirmed sale

- Return restock

- Damage

- Sample allocation

- Manual correction

- Manual sale

Maintain an append-only inventory ledger.

Prevent overselling through atomic database transactions or appropriate row locking.

Stock reservations must expire when abandoned.

A confirmed sale must create only one stock deduction, even if payment callbacks are repeated.

Refunding an order must not automatically restock it.

Restock only when the business workflow confirms that stock is sellable.

### Procurement, drops and preorder workflow

- P1: suppliers, purchase orders, expected receipts, partial receiving, QC, damaged stock, unit cost allocation and stock count reconciliation. Manual sales must use the same ledger and order accounting rather than direct untracked stock changes.

- Configure scheduled drops with start/end timestamps, preview, product eligibility and explicit visibility. Use the store time zone for display and UTC for execution. Enforce launch timing server-side even if a scheduled job runs late.

- Preorders must be explicitly enabled per variant with separate capacity, promised dispatch window, cutoff, payment method eligibility and cancellation/refund policy. Reserve preorder capacity atomically; do not pretend future units are on-hand. Clearly disclose mixed in-stock/preorder shipment policy before payment. Support allocation upon stock receipt, customer updates, delay handling and refunds. If disabled, sold-out variants cannot be purchased.

- Back-in-stock alerts must be consent-based, rate-limited and deduplicated; send only after committed sellable stock becomes available.

## 10. ORDER MANAGEMENT

Build a complete order management system.

Admin should be able to:

- View all orders

- Search by order ID

- Search by customer

- Filter by date

- Filter by payment status

- Filter by fulfillment status

- Open order details

- View purchased variants

- View shipping address

- View payment transactions

- Add internal notes

- Update order status

- Export orders to CSV

- Create authorized manual orders

Order lifecycle:

Order Created → Pending Payment / COD Review → Paid or COD Confirmed → Packing → Shipped → Delivered.

Additional statuses:

- Failed

- Cancelled

- RTO

- Return Requested

- Refunded

Keep payment, fulfillment and return statuses separate.

### Order operations and exception handling

- Add order timeline with actor/time/reason, packing slip, printable pick list, bulk fulfillment with per-order results, cancellation eligibility, manual order payment source and tracking updates. Keep internal notes separate from customer messages.

- Define allowed status transitions independently for order, payment, fulfillment and return. Handle partial shipment, partial cancellation/refund and exchange without mutating original purchase snapshots. Prevent fulfillment when payment is unverified or COD is unconfirmed.

- Define reservation expiry and late capture handling: if a late payment arrives after release, atomically revalidate/reallocate inventory or route to a refund/exception queue; never silently oversell. Use reconciliation jobs for ambiguous payments and shipments.

## 11. PAYMENT INTEGRATION — RAZORPAY

Integrate Razorpay.

Requirements:

- Test mode

- Live mode

- Server-side order creation

- Payment verification

- Signature verification

- Webhook verification

- Transaction ID storage

- Payment failure handling

- Duplicate webhook protection

- Payment reconciliation

- Refund processing

Never store card credentials.

Never mark an order as paid based only on a frontend success response.

Verify payment capture, expected amount and currency before fulfillment.

Support COD only if the administrator enables it.

## 12. SHIPPING INTEGRATION — SHIPROCKET

Integrate Shiprocket.

Features:

- Shipping configuration

- Serviceable regions

- Shipping rate rules

- Free-shipping threshold

- Weight and dimensions

- Shipment creation

- AWB generation

- Shipping label

- Courier selection

- Tracking number

- Shipment tracking

- Delivery status synchronization

- RTO tracking

- Failed request retry

Avoid duplicate shipment creation.

Reconcile ambiguous API responses before retrying.

### Shipping, COD and NDR

- Check serviceability for the selected pincode, parcel weight/dimensions and payment type. Show estimated delivery only from reliable configured rules/provider data. Revalidate rates and eligibility at checkout; fail safely when a provider is unavailable.

- Support configurable COD fee, order-value limits, excluded pincodes and optional manual verification. Track COD receivables, remittance reference, amount, expected/actual settlement and discrepancies; COD confirmed is not prepaid revenue.

- Add NDR queue with reason, contact attempts, reattempt/return actions where supported, RTO charges and tracking history. Returned parcels enter QC before restocking. Provide manual shipping fallback with carrier, AWB and audit trail.

## 13. INVOICE AND RETURN MANAGEMENT

### Invoices

Generate downloadable PDF invoices.

Include:

- Unique invoice number

- Seller details

- Customer details

- Order details

- Items and quantities

- Price

- Discount

- Tax

- Shipping

- Final amount

Issued invoices must be immutable.

Support linked credit notes where applicable.

Tax, GST, HSN, place-of-supply and invoice rules must be configured with the business accountant before launch.

### Returns and exchanges

Allow authorized admins to:

- View return requests

- Review return reasons

- Approve or reject requests

- Record pickup

- Record received items

- Perform quality checks

- Approve replacement

- Process refunds

- Record final outcomes

Exchange operations must validate replacement variant stock.

Track RTO separately.

### Refund, invoice and reconciliation controls

- Support item-level partial returns, evidence, reason codes, exchange stock reservation, inspection, refund eligibility and customer notifications. Record refund requested, processing, succeeded and failed states; reconcile provider results before marking complete.

- Allocate discounts, shipping and tax consistently across partial refunds and credit notes; ensure total refunded never exceeds captured amount. Invoice generation and credit note issuance must be idempotent. Finalize accounting and tax configuration with the business accountant; do not assume registration or tax rates.

## 14. ADMIN DASHBOARD — /admin

Create a secure, centralized admin workspace.

The dashboard must be visually clean, functional, responsive and easy to operate.

The admin dashboard is mandatory dark mode, not a light dashboard or a theme toggle. It must use a separate scoped dark design system while retaining Kora typography and brand accent. The storefront remains light, including its account and checkout pages; campaign imagery may be dark. Do not apply the admin theme globally.

### Dark minimal admin design contract (V2.3)

- Use the proposed dark tokens in section 3, flat charcoal surfaces, fine borders, restrained crimson accents, consistent spacing and compact readable typography. Use Space Grotesk headings and DM Sans UI. No glassmorphism, gradients, decorative icons, heavy shadows, or oversized rounded SaaS cards.
- Desktop: collapsible left sidebar with grouped module navigation, active state, top utility header with breadcrumb, global admin search, notifications and admin account controls. Mobile/tablet: responsive sidebar drawer, usable forms and tables with horizontal scrolling confined to the table region when needed.
- Overview: compact KPI cards populated exclusively from real records, date range selector, sales chart, recent orders, low-stock alerts and actionable shortcuts. Empty database displays truthful zero/empty states, never simulated sales graphs.
- Management screens: consistent searchable/filterable tables, pagination, column alignment, status labels, bulk actions, contextual menus, clear primary actions, form validation, confirmation dialogs for destructive changes and accessible focus handling. Show loading, empty, error, success and permission-denied states.
- Product editor: organized sections for general details, global attributes, colour-specific media, variants, stock, costing, shipping and SEO; no default colours or auto-assignment. Preview uses the light storefront theme independently of admin theme.
- CMS editors: dark controls with light storefront previews for homepage, top bar, navigation/footer, global size chart and campaigns. Retain draft/publish/schedule controls and real backend integration.
- Keep a shared admin shell and reusable components across all management modules. Full access remains restricted to ADMIN; USER cannot enter the dashboard. No new roles, fake UI modules or cosmetic-only controls.
- Validate dark theme throughout admin login (if dedicated), dashboard, tables, forms, charts, dialogs, drawers, notifications and errors. Browser colour preference must not switch the admin to light mode or storefront to dark mode.

### Admin navigation

Overview | Orders | Products | Categories | Collections | Inventory | Customers | Shipping | Returns | Invoices | Discounts | Storefront | Analytics | Finance | Settings

### A. Overview dashboard

Show:

- Paid sales

- Order count

- Pending fulfillment

- Low-stock variants

- Refunds

- Recent orders

- Quick actions

- Date filter

Show real database values.

Do not generate mock revenue or fake analytics.

Clearly indicate whether tax and shipping are included in displayed sales figures.

### B. Product dashboard

Manage the complete catalog.

Include search, filtering, bulk operations, product status, price, stock and variant management.

### C. Orders dashboard

Provide order search, filters, order details, status management, transaction details and exports.

### D. Inventory dashboard

Provide stock visibility at SKU level, adjustments, low-stock alerts and inventory history.

### E. Customers dashboard

Manage:

- Customer list

- Contact details

- Order history

- New/repeat customer segmentation

- Total paid

- Net spend

- Internal notes

- Consent information

Restrict personal data access and exports.

### F. Storefront CMS

Allow admins to manage the public website without touching code.

Manage:

- Desktop hero artwork

- Mobile hero artwork

- Campaign headlines

- Campaign links

- Featured collections

- Homepage content blocks

- Homepage section order

- Navigation

- Footer

- About page

- Contact information

- Social media URLs

- Policy pages

Support draft, preview and publish functionality.

Published content must automatically reflect on the storefront.

### Expanded admin workspace and CMS

- Add Media Library, Marketing, Reviews, Support and Operations sections, grouped under existing navigation where appropriate. Add Suppliers/Purchase Orders under Inventory and Settlements under Finance. Use a compact sidebar, search, breadcrumbs, dense accessible tables, useful filters and contextual actions; avoid decorative dashboard cards.

- Storefront → Announcement Bar (P0): above the main header on desktop and mobile; enable/disable, create one or multiple promotional messages, static or rotating mode, order, optional link, background/text colour using approved palette and contrast validation, scheduling, preview, draft/publish. Rotation must be accessible, pausable and respect reduced motion. Hide the bar if no eligible published message exists. Promotion wording does not create a discount by itself; eligibility is calculated by the commerce engine.
- Storefront → Size Chart (P0): one shared chart for every PDP. Owner can enable/disable, select image or editable table, upload/replace image, add/remove rows and columns, set inches/cm and instructions, preview and publish. Link next to size selection opens accessible desktop modal or responsive mobile drawer. Use alt text and a readable measurement text/table alternative for image mode. Changes propagate across all PDPs without redeploy; disabled chart hides link. No per-product chart uploads or overrides.
- Add product colour/size libraries and media controls, offers management, search analytics/synonyms (P1), stock/price alert preferences (P1), and order-linked support controls as described above. Optional WhatsApp order updates (P1) require opt-in and approved integration; do not claim delivery until verified. Gift cards (P2) require a secure balance ledger and redemption/refund rules.
- CMS uses typed, validated blocks (hero, product rail, collection grid, editorial split, announcement, text, newsletter). Allow visibility, ordering, desktop/mobile media, CTA, alt text, scheduling, draft preview, revision history and rollback. Sanitize rich text and restrict external links. Do not build an unrestricted page builder or allow arbitrary scripts.

- Publish flow: validate references, commit revision, invalidate public cache and log actor; drafts are visible only through authorized preview. Media library supports search, folders/tags, usage references, signed uploads, type/size validation, image optimization and safe deletion.

- Marketing: configure campaigns, coupon limits per customer, free shipping offers, newsletter consent, back-in-stock alerts and abandoned checkout recovery with opt-in, frequency limits, unsubscribe and suppression. Do not send abandoned-cart messages without appropriate permission. Optional loyalty and referrals remain P2.

- Reviews queue supports verified purchase eligibility, moderation, report handling and image approval; never seed fake ratings. Support inbox includes status, order linkage, customer-visible replies and private notes. Operations includes integration health, webhook history, failed jobs, audit search and safe retry actions.

### G. Discounts and coupons

Support:

- Percentage discount

- Fixed discount

- Minimum spend

- Eligible products

- Eligible collections

- Expiry dates

- Usage limits

- Exclusions

- Stacking rules

Validate coupon usage atomically during checkout.

### H. Analytics

Build real analytics using actual database records.

Metrics:

- Gross sales

- Net merchandise sales

- Order count

- Average order value

- Repeat customer rate

- Bestselling products

- Bestselling variants

- Sell-through

- Return rate

- RTO rate

- Low-stock aging

Use clearly defined date and status filters.

### I. Finance dashboard

Track:

- Revenue

- Refunds

- Gateway fees

- Courier charges

- COGS

- Packaging

- Advertising spend

- Estimated contribution margin

Formula:

Contribution Margin = Net Merchandise Sales + Net Shipping Revenue − COGS − Payment Fees − Shipping Costs − Other Variable Costs.

Provide CSV exports.

This is an operational finance view, not statutory accounting software.

### Finance and analytics extensions

- Track garment, print, label, packaging, inward freight and other allocated unit costs; snapshot COGS when sold. Track expenses, ad spend, payment gateway fees, outbound/reverse shipping and RTO losses; avoid double-counting packaging or tax.

- Reconcile Razorpay settlements and COD remittances against orders, fees, refunds and bank payouts; support imported statements and manual discrepancy resolution. Display pending payouts, receivables and product/variant contribution margins; clearly distinguish cash received, sales and profit.

- Document metric definitions and denominators: AOV, sell-through, repeat rate, returns/RTO, net sales and margin. Funnel events (view_item, add_to_cart, begin_checkout, purchase) must reflect actual actions and consent; deduplicate purchase events by order ID. No fabricated traffic or conversion values; show unavailable when tracking is not connected.

### J. Settings

Allow owner-level management of:

- Store information

- Branding

- Currency

- Measurement units

- Tax settings

- Shipping settings

- COD settings

- Email templates

- Integrations

- Feature flags

- Logs

- Diagnostics

- Backup information

## 15. USERS AND ACCESS — EXACTLY TWO ROLES

Define a PostgreSQL Prisma enum with exactly USER and ADMIN. USER is the default role for all public registration and Google OAuth accounts. No owner role, staff roles, custom roles, permission tables, permission assignment UI or future staff-role roadmap. “Owner” in business requirements refers to the administrator, not a separate role.

- USER: browse, purchase, manage own profile, addresses, cart, wishlist, orders, invoices, returns, reviews and support requests. No admin access. Enforce ownership on each private resource.
- ADMIN: full access to all store management modules, catalog, inventory, customers, orders, finance, shipping, marketing, CMS, security settings and integrations. Retain validation, financial invariants, audit history and secure credential handling even for ADMIN. ADMIN may also use ordinary customer functionality subject to normal checkout rules.
- Provision the initial ADMIN through a protected server-side setup process with no default password or public role selector. No public request, OAuth profile, client field or ordinary profile update may grant ADMIN. Any authorized administrative provisioning must be protected, audited and require strong authentication; do not build a role editor. Prevent privilege escalation and protect against accidental loss of admin access.
- Require admin MFA and server-side role checks for every admin route, API, Server Action and sensitive operation; validate current authoritative role/session, not merely a client claim. Test revoked/expired sessions and reject unauthorized direct API calls. Never rely on hidden UI for security.
- All authentication and roles are authoritative in PostgreSQL; MongoDB never stores duplicate accounts, passwords or role authority. Audit admin mutations with actor ID, timestamp and safe change metadata.

## 16. API AND BACKEND WORKFLOWS

Create validated APIs or Server Actions for all major operations.

Example endpoints:

GET /api/products

POST /api/admin/products

POST /api/cart/items

POST /api/checkout

POST /api/webhooks/razorpay

POST /api/webhooks/shiprocket

POST /api/admin/returns

GET /api/orders/[id]/invoice

Use versioned endpoints where external integrations need them.

Checkout workflow:

- Validate cart and customer details.

- Fetch authoritative product prices.

- Validate selected variants and stock.

- Validate coupon.

- Calculate tax and shipping.

- Reserve inventory transactionally.

- Create immutable order snapshots.

- Create Razorpay payment order or COD review.

- Verify payment or confirm COD according to configuration.

- Commit inventory sale exactly once.

- Create durable fulfillment and invoice jobs.

- Send confirmation email.

- Update dashboard records.

Use idempotency keys and unique webhook event IDs.

Handle late payments, payment timeouts, failed shipping requests and retry scenarios safely.

### API, reliability and privacy contracts

- Document each operation's method, auth/role, request/response schema, pagination, errors and idempotency. Use consistent error codes and correlation IDs. Validate uploads, redirect URLs and all external responses. Apply object-level authorization to order, invoice, address and support resources.

- Use signed webhook verification over required raw payloads; persist deduplication records and process asynchronously where suitable. Do not log secrets, payment credentials or complete customer PII. Add data retention, consent history, export/deletion request workflows with lawful financial-record retention.

- Test rate limits, cross-account access, race conditions, replayed or out-of-order events, provider outages, partial failures and job recovery. Use test credentials only outside production.

## 17. SECURITY AND PERFORMANCE

Security is a release requirement.

Implement:

- HTTPS

- Server-only environment secrets

- Secure sessions

- Password hashing

- Admin MFA

- Role-based authorization

- CSRF protection where applicable

- Rate limiting

- Zod validation

- Output escaping

- Secure webhook verification

- Audit logs

- Protected invoice downloads

- Customer data privacy

- PostgreSQL and MongoDB backups

- Restore testing

Never publicly cache:

- Cart

- Checkout

- Account pages

- Private customer records

Performance targets:

- LCP ≤ 2.5 seconds

- INP ≤ 200 milliseconds

- CLS ≤ 0.1 at p75 when field data is available

Optimize images, fonts, caching and database queries.

Support keyboard navigation, visible focus states, accessible labels and reduced motion.

## 18. CODE STRUCTURE

Organize the application in a modular architecture.

Suggested structure:

src/
app/
(storefront)/
admin/
api/
components/
storefront/
admin/
shared/
server/
services/
integrations/
repositories/
auth/
validators/
lib/
hooks/
types/

prisma/
schema.prisma
migrations/
seed.ts (no colour seeds)

mongo/
models/
migrations/

workers/
tests/
unit/
integration/
e2e/

Keep the storefront and admin component systems separate where necessary.

Use reusable components, strong typing and clear naming conventions.

Do not place the entire business logic in page components.

## 19. DEVELOPMENT WORKFLOW

Build this project in phases.

### Phase 1 — Foundation (workstream checklist; execute by vertical slice below)

- Inspect available Stitch/Figma references

- Set up Next.js

- Configure TypeScript and Tailwind

- Establish design tokens

- Configure PostgreSQL

- Configure Prisma for PostgreSQL and Mongoose for MongoDB

- Create database schema and migrations

- Implement authentication and USER/ADMIN authorization

- Configure environment variables

### Phase 2 — Frontend

- Build shared components

- Implement responsive navigation

- Build homepage

- Build shop page

- Build collection pages

- Build product details

- Build cart and checkout UI

- Build account and policy pages

- Match the available approved references carefully

### Phase 3 — Catalog and CMS

- Product management

- Variant management

- Categories

- Collections

- Media uploads

- Homepage CMS

- Publishing workflow

### Phase 4 — Commerce

- Cart services

- Server-side pricing

- Stock reservations

- Checkout

- Razorpay

- Order management

- Shiprocket

- Invoice generation

- Returns and refunds

### Phase 5 — Admin dashboard

- Overview

- Products

- Orders

- Inventory

- Customers

- CMS

- Discounts

- Analytics

- Finance

- Settings

### Phase 6 — Testing and launch

- Functional testing

- Payment testing

- Inventory concurrency testing

- Webhook testing

- Shipping integration testing

- Security review

- Mobile testing

- Accessibility testing

- Backup and recovery testing

- Production deployment

Prioritize all P0 requirements before P1 and P2 features.

### Mandatory delivery sequence and priorities (supersedes isolated phase ordering above)

- Build vertical slices in this order: foundation/auth/design tokens; catalog + admin + storefront; inventory + drops; cart/checkout/payment; orders/shipping/invoices/returns; CMS and operational dashboard; growth features; production hardening. Each slice includes schema/migration, service, authorization, UI, integration and tests before moving on. Do not build disconnected screens first.

- P0 launch gate includes the global colour/size libraries, global size chart, colour-specific media and zoom, announcement bar, Google OAuth, mandatory customer login, Buy Now, dynamic availability and premium PDP/search interactions described above. Core requirements: storefront core routes, search/filter, variants and stock ledger, anonymous browsing/cart with mandatory authenticated checkout and Google OAuth, verified payment and configurable COD, shipping serviceability and fulfillment, orders/invoices/returns/refunds, USER/ADMIN roles, admin catalog/inventory/customers/orders, essential CMS/discounts/media, basic finance and real analytics, SEO, security, jobs, backups and critical tests. Scheduled drops and preorder are P0 only if enabled for launch; otherwise keep disabled until P1 workflow is complete.

- P1 growth: wishlist, reviews, restock alerts, preorder, procurement, advanced finance and settlement reconciliation, support inbox, marketing recovery, enhanced analytics and bulk operations. Basic reconciliation and safe manual alternatives are P0. Any enabled feature must be complete and tested; hide unfinished features behind server-enforced feature flags.

- P2 scale: gift cards, bundles, loyalty/referrals, multi-warehouse and advanced reporting. Do not introduce complexity until necessary; maintain extension points without fake UI.

- At the start of each phase inspect repository state, list intended files and acceptance tests. At completion run lint/typecheck/unit/integration/E2E as relevant, report actual results and remaining blockers. Maintain README, environment example, architecture notes, decision log, business rules, API contracts and progress checklist. Do not overwrite existing working code or run destructive migrations without authorization.

## 20. ACCEPTANCE CRITERIA

The project is not complete until:

- Admin can create, edit, publish and unpublish products.

- Published products appear correctly on the storefront.

- Admin can manage individual size and colour variants.

- Variant-specific stock and prices work correctly.

- Customers can add products to cart.

- Checkout calculates prices on the server.

- Razorpay payment verification works.

- Repeated payment webhooks cannot duplicate sales or stock deductions.

- Last-unit stock contention cannot oversell.

- Orders can be processed and tracked.

- Shiprocket integration works without duplicate shipments.

- Invoices can be generated and securely downloaded.

- Returns and refunds follow authorized workflows.

- Admin can manage campaigns and website content.

- Dashboard analytics use actual data.

- Private information cannot leak to the storefront.

- Mobile and desktop layouts work correctly.

- The website visually matches the supplied Stitch/Figma design.

### V2.3 visual acceptance gates

- All five supplied PDF references are mapped and reviewed against their corresponding implemented storefront routes; screenshot comparisons preserve their recognizable structure, with documented accessibility and functional deviations.
- KORA branding and the approved fonts replace IMBUZI branding and reference typography. No sample products, reviews, shipping promises, price data or unsupported payment controls appear in production.
- Verify light storefront and dark-only admin across viewport sizes, including overlays, dialogs, forms, charts and account screens; no theme leakage or initial incorrect-theme flash. Verify keyboard navigation, contrast, touch targets and responsive layout.
- Verify that all reference-inspired controls are connected to the custom backend or appropriately disabled/hidden with explicit reasons. The supplied PDFs are not authority for pricing, shipping, authentication or commerce behavior.

### Additional V2.3 acceptance gates

- Verify a fresh installation has exactly two role enum values and zero colour records. Public registration and Google sign-in create USER only; reject role injection, direct admin requests and attempts to read another customer's data. Verify MFA-protected ADMIN access to every management module. No staff/permission configuration UI.
- Fresh product editor shows an empty optional colour field, no swatches, and a route to create colours. Publish a size-only or simple SKU with null colour, default gallery and hidden public colour selector. Create a colour manually with name and HEX; it becomes selectable without auto-assignment. Test single/multiple colour assignments, archive restrictions, null-safe uniqueness and accurate colour-specific galleries.
- Verify independent PostgreSQL/MongoDB data ownership, authenticated connection configuration, document publication, cache invalidation, outbox retries, no duplicated authoritative commerce records, and safe failure behavior under either database outage. Restore both stores and reconcile references before declaring production readiness.

- Anonymous users can browse and add to cart but cannot create an online order or call checkout endpoints until authenticated. Google OAuth and email login work, preserve cart and return route, prevent duplicate identities or unauthorized account linking, and never escalate to admin. Test logout, expired sessions, CSRF and customer record isolation.
- Create arbitrary named colours and valid HEX values; select library colours on product creation; generate correct variants for single/multiple/no colour cases and arbitrary sizes. Test edit/archive restrictions, independent SKUs/stock/prices, and preservation of order history. New colours appear without code changes.
- Switch colours rapidly on desktop/mobile: correct gallery, primary image, thumbnail list, available sizes, price and SKU appear without stale state. Test missing image validation, invalid selection reset, zoom pointer/keyboard/fullscreen/mobile pinch and lazy high-resolution loading.
- Publish one global chart in image and table modes; verify every PDP reflects changes, disabled state hides link, and no product-level overrides exist. Test keyboard and mobile drawer access.
- Publish, schedule, rotate and disable announcement messages; verify correct timing, approved colours, accessible contrast and link targets. Drafts never leak. Offers displayed match actual eligibility and pricing.
- Test pincode validation, Buy Now preserving existing cart, sticky mobile actions, search suggestions/filter persistence, cart variant changes, saved addresses, payment retry and truthful tracking timeline. Test each enabled P1/P2 feature before exposure.

### Additional acceptance gates

- Admin changes to catalog, stock, price and published content propagate to public pages without redeploying; drafts and private costs remain inaccessible. Test cache invalidation and scheduled visibility.

- Test last-unit checkout contention, expired reservations, late captures, repeated/out-of-order webhook events, double-click checkout, partial refund, exchange and RTO QC. Verify stock and financial records remain consistent after failures.

- Verify mobile layouts against supplied Stitch references where available, plus all missing screens and loading/error states; keyboard navigation, contrast, responsive imagery and reduced motion must pass. Test SEO metadata and canonical routes.

- Confirm deployment worker execution, retry/reconciliation, restore drill, secret separation and integration test/live configuration. No live readiness claim until credentials, business rules and critical tests are verified.

- PostgreSQL, MongoDB and media recovery procedures are tested.

- The application passes critical end-to-end tests.

## 21. IMPORTANT DEVELOPMENT INSTRUCTIONS

Do not build only a visual prototype.

Do not use hardcoded product data as the production data source.

Do not create fake order records, revenue, reviews or testimonials.

Do not create buttons that look functional but do nothing.

Do not leave core features as empty placeholders.

Do not expose private API keys or credentials.

Do not bypass backend validation.

Do not duplicate business logic between frontend and backend.

Do not mark payment successful without verified confirmation.

Do not sacrifice reference accuracy for generic design preferences.

If an integration requires credentials that have not been provided, build the integration structure, document the required environment variables and use sandbox/test mode where possible. Never pretend a live integration is connected.

If any business decision remains unspecified, document it clearly rather than silently inventing a rule.

Before launch, provide:

- Complete source code

- PostgreSQL Prisma schema and MongoDB Mongoose models, indexes and ownership map

- Migration files

- Environment variable example

- Setup instructions

- Deployment instructions

- Admin access setup instructions

- API documentation

- Test results

- List of remaining configuration requirements

### Owner decision register and launch blockers

- Record each pending decision with status, proposed default, owner and affected features. Do not silently invent business policies. Nonblocking defaults may be configurable and clearly labeled; block live checkout or affected feature where a decision is mandatory.

- Pending: final brand logo, exact palette approval, original product/campaign assets and any additional mobile reference screens (five desktop-oriented PDF references already supplied); current catalog/SKUs/global size chart/photography; selling geography and currency (proposed India/INR); legal seller identity and GST/HSN/invoice configuration; shipping origin, rates, free-shipping threshold; COD fees/limits; return/exchange window and exclusions; preorder capacity, payment and dispatch policy; reservation TTL and late-payment resolution; coupons and stacking; email sender/domain; payment/shipping/media credentials; hosting budget and worker selection; privacy and retention rules; initial owner access and MFA; Google OAuth client credentials and callback URLs; final accent colour; actual global size chart measurements and announcement copy. Do not invent any of these.

- Import existing WordPress catalog only if the owner explicitly requests migration and supplies export data. No dependency on WordPress and no destructive changes to the existing live site. Use staging, DNS cutover plan and rollback before launch.

- Development fixtures must be clearly labeled and confined to local/test environments. Placeholder imagery is allowed in design review only; do not publish placeholder product claims or fake records.

## FINAL EXPECTATION

Deliver a complete, scalable, secure and production-ready Kora Apparel commerce platform.

The customer-facing website must faithfully follow my supplied Stitch/Figma design, including typography, spacing, imagery, layouts, responsive behaviour and interactions.

The backend must power every product, price, collection, inventory quantity, campaign, order and checkout operation.

The admin dashboard must allow the business owner to manage the entire store from one place.

### Do not stop after building the frontend. Build and connect the complete system end to end.

## Appendix — Human Web Design rules

Apply the supplied SKILL.md as a mandatory design QA reference, subordinate to the approved design authority and functional/accessibility requirements in section 2. The following is the supplied guidance, retained for implementation context.

# Human Web Design

AI-generated sites share a recognizable fingerprint: purple/blue gradients, a row of icon cards, pill buttons, Inter on white, a blue accent on gray, and the same Hero > Features > Testimonials > CTA stack on every page. This skill removes that fingerprint.

Before writing any code, read the "Banned defaults" list. Before delivering, run the "Final check".

---

## 1. Banned defaults

These are off by default. Use one only if the user explicitly asks for it or the brand already uses it.

| Slop pattern | Rule |
|---|---|
| **Gradients** | No gradient backgrounds, gradient text, gradient buttons, gradient borders, or blurred glow blobs. Use flat solid colors. Depth comes from spacing, borders, and contrast, not color blends. |
| **Icons** | No icon-in-a-circle, no icon above every card title, no icon bullet lists. Do not import Lucide/Heroicons/FontAwesome to decorate. Allowed only where an icon does a job text can't (search, cart, menu, close, arrow on a link). When in doubt, use a number, a label, or nothing. |
| **Pill buttons** | No `rounded-full` buttons or badges. Use square or lightly rounded corners (0-6px). One radius value across the whole site. |
| **Default typography** | Do not use Inter, Roboto, Arial, system-ui, Poppins, or Open Sans as the main font. See section 3. | 
| **Default palette** | No white + gray + black with a blue accent. No Tailwind `blue-500/600`, no `#3B82F6`, no `slate/gray` scale as the whole palette. See section 2. |
| **Template section stack** | Do not default to Hero > 3 feature cards > testimonials > pricing > CTA. See section 4. |

Also avoid these related tells:
- Soft drop shadows on every card (`shadow-lg`, `shadow-xl`)
- Everything centered, everything the same width, everything in a 3-column card grid
- Emoji in headings, sparkle/rocket/lightning imagery
- Frosted glass (`backdrop-blur`) panels
- Stock-looking placeholder avatars and "John Doe, CEO" testimonials
- Hover effects that all do the same lift-and-shadow
- Headlines like "Elevate your...", "Unlock the power of...", "Seamless...", "Revolutionize..."

---

## 2. Color

Pick a palette from the brand or the subject of the site, not from a framework default.

1. **Start from the brand.** If a logo, brand guide, or existing site exists, extract colors from it. Do not "improve" them toward blue.
2. **If there is no brand, derive color from the subject.** A bakery, a law firm, a logistics company, and a SaaS tool should not share a palette. Ask what physical object or material represents the business (paper, brick, soil, steel, ink, fabric) and take color from that.
3. **Use a warm or tinted neutral, not pure gray.** Background like `#F4F1EA` (paper), `#EDEAE3`, or a deep near-black with a tint (`#14120F`, `#10201C`) instead of `#FFFFFF` / `#F9FAFB` / `#111827`. Text near-black with a tint, never `#000` on `#FFF` alone.
4. **One strong accent, used sparingly**, and not default blue. Think burnt orange, oxblood, forest green, mustard, ink navy, terracotta, olive. If the brand truly is blue, use a specific, unusual blue (deep ink, teal-leaning) and pair it with a non-gray neutral.
5. **Define the palette as CSS variables** (4-6 values max: background, surface, text, muted text, accent, line) and use only those. No stray one-off hex codes.
6. Contrast must still pass WCAG AA for text.

---

## 3. Typography

Typography does most of the work in making a site feel human.

- **Pair two fonts at most**: one for headings with character, one quiet font for body. A single family with real weight range is also fine. Recommended Fonts: Space Grotesk, DM Sans
- **Headings** Recommended Fonts: Space Grotesk, DM Sans, Roboto
- **Body**: Recommended Fonts: DM Sans
- **Use scale and contrast.** Big, confident headlines (clamp to 4-8vw on hero), small tight body. Make the jump between heading and body obvious.
- **Tighten display type**: letter-spacing -0.01em to -0.03em on large headings, line-height 1.0-1.15. Body line-height 1.5-1.65, line length 60-75 characters.
- **No gradient text, no all-caps for whole paragraphs, no more than 3 weights.**
- Load fonts with a fallback stack and `font-display: swap`. Do not fall back to a default that changes the whole look.

---

## 4. Sections: let the page decide

Never start from a section template. Start from the question: **what does the visitor of THIS page need to decide, and what proof do they need to decide it?**

Process:
1. Write one sentence: who lands on this page, and what should they do next?
2. List the questions they have, in the order they ask them.
3. Each question becomes a section, built in the form that answers it best.

Section choices by page type (examples, not a template):

- **Home**: one clear statement of what the business does and for whom, then the strongest proof (work, numbers, a client name), then a path to the main action. Not every home page needs features or testimonials.
- **Service / product page**: what you get, how it works, what it costs or how pricing works, what happens next. Specifics over adjectives.
- **About**: who is actually behind it, with a real story, real names, real locations. Prose is allowed.
- **Portfolio / work**: large real project visuals with plain captions (client, what was done, result). Few words.
- **Pricing**: a plain comparison table or a list. Be direct about what is and is not included.
- **Contact**: the form and the direct details (email, phone, address, hours). Nothing else competing.
- **Shop / collection**: the products are the page. Filters and product grid first, brand story short and later.
- **Blog / article**: reading comfort: width, type, spacing. No marketing blocks mid-article.

Layout rules that break the template look:
- Vary section structure down the page: full-bleed band, two-column split with unequal widths, a plain text block, a table, a big number row, a single large image.
- Use asymmetry and left-aligned text. Center only where it truly serves (short statements).
- Do not repeat the same 3-card grid more than once per site.
- Use real content hierarchy: one section can be tall and quiet, the next dense.
- Section dividers: hairline borders (1px) or a change in background color, not wavy SVG dividers.
- Spacing should be generous and consistent, based on a scale (8, 16, 24, 48, 96).

---

## 5. Components

- **Buttons**: rectangular, 0-6px radius, solid fill in the accent or text color, clear label ("Get a quote", "See pricing"). Secondary action is a text link with underline, not a second outlined button. No arrow-in-circle.
- **Links**: underlined or clearly colored. Underline offset and thickness set deliberately.
- **Cards**: use sparingly. Prefer rows separated by hairlines, or plain text columns. If a card is needed, flat with a 1px border, no shadow.
- **Forms**: visible labels above fields, square inputs, one-pixel borders, clear focus state in the accent.
- **Navigation**: plain text links, left logo, one clear call-to-action. No floating pill navbar, no glass effect.
- **Imagery**: use real photography or the client's own assets. If none are available, use solid color blocks, typographic layouts, or simple geometric shapes. Do not fill gaps with generic illustrations or abstract blobs.
- **Motion**: minimal. One subtle fade or slide on load at most, with short durations (150-250ms). No parallax, no floating elements, no animated gradients, no scroll-jacking.
- **Borders and radius**: choose one radius and one border color, use them everywhere.

---

## 6. Copy

Copy is part of the look. Generic copy reads as AI even with good design.

- Say what the business does in plain words in the first line. No "Welcome to...".
- Use concrete details: numbers, places, names, materials, timelines, prices.
- Short sentences. No triple-adjective lists. No "It's not X, it's Y" constructions.
- Buttons and headings describe the action or topic, not a feeling.
- If real content is missing, use clearly marked placeholders ("[Client name]", "[Project result]") instead of inventing fake testimonials, stats, or logos.

---

## 7. Process

1. **Brief**: note the business, audience, page goal, existing brand assets, and any competitor or reference sites.
2. **Decide the system first**: palette (CSS variables), font pair, radius, spacing scale, button style. State these in a short comment at the top of the CSS.
3. **Plan sections per page** using section 4. Write the list before coding.
4. **Build** with the system only. No default framework styling left in place (reset Tailwind/Bootstrap defaults if used).
5. **Final check** (below).

### Final check

Before delivering, confirm every line:

- [ ] No gradients anywhere (backgrounds, text, buttons, borders, glows)
- [ ] No decorative icons (only functional ones: menu, search, cart, close)
- [ ] No pill-shaped buttons, tags, or inputs
- [ ] Fonts are not Inter/Roboto/Arial/system default; headings have character
- [ ] Palette is not white/gray/black + blue; neutrals are tinted; one accent
- [ ] Sections were chosen for this page's purpose, not copied from a template
- [ ] Layout varies between sections; not everything is centered or a 3-card grid
- [ ] No shadow-heavy cards, no glassmorphism, no emoji headings
- [ ] Copy is specific and plain; no "Elevate / Unlock / Seamless" phrasing
- [ ] Mobile layout checked; contrast passes AA

If any box fails, fix it before presenting the work.
