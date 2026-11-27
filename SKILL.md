---
name: kora-human-web-design
description: Design, implement, review and refine KORA APPAREL storefront and admin UI using the approved reference PDFs, premium editorial streetwear design, accessible commerce interactions and a minimal dark admin. Use whenever creating or changing a page, component, layout, theme, typography, imagery, interaction or responsive state in this project.
---

# KORA APPAREL — Human Web Design Skill v2.0

## 1. Purpose and authority

Act as a senior e-commerce UI/UX designer and frontend engineer. Build a premium independent streetwear storefront, not a generic marketplace or AI template. Build a quiet, operationally efficient dark admin dashboard. Every visual decision must support shopping or business operations.

Read `MASTER_PROMPT.md` (V2.3 or latest owner-approved revision) and inspect the supplied references before implementing affected screens. The master prompt governs architecture, roles, data ownership, pricing, checkout, security and business workflows. This skill governs visual implementation and interaction quality. Priority: security, accessibility and functional correctness; explicit owner requirements; approved UI references; then this skill. Record any intentional deviation in `DECISIONS.md`. Never change business rules to match a screenshot.

Stitch/Figma exports are visual references only. Do not blindly reuse generated markup, backend code, mock data or external assets. Amazon and Flipkart are interaction references only, not design templates. Do not claim to have inspected missing references.

## 2. Visual identity and tokens

Storefront: light-only, editorial streetwear with restrained brutalist details, large photography, strong type, fine borders and intentional whitespace. Admin: dark-only, compact, flat, data-focused. Customer account and checkout remain light; dark campaign imagery is allowed. Scope theme variables to the relevant route layout; do not let system theme preference override either theme.

Use these proposed V2.3 starting values, not exact sampled reference colours. Final accent remains subject to owner approval. Centralize changes in tokens rather than individual components.

| Token | Storefront | Admin |
|---|---|---|
| Background | #F6F6F6 | #101010 |
| Surface | #FFFFFF | #181818 |
| Text | #121212 | #F5F5F5 |
| Muted text | #737373 | #AAAAAA |
| Border | #DDDDDD | #292929 |
| Brand accent | #C8102E | #C8102E |

Use exactly one signature brand accent (crimson/vermilion direction), sparingly for offers, key actions and selected states. Use accessible derived accent variants where necessary. Semantic success/warning/error colours and actual product swatches are exceptions, not additional branding colours. Verify contrast rather than assuming these starting values pass everywhere. Use solid surfaces; hairline borders; a consistent 0–6px control radius (prefer 2px as a starting point); spacing scale 4/8/12/16/24/32/48/64/96px. Define typography, focus, layout widths and image ratios as reusable tokens. Avoid arbitrary one-off values unless required by the reference or accessibility.

## 3. Typography and composition

- Space Grotesk for display and headings; DM Sans for body, labels, navigation, prices, forms and admin UI. No decorative serif replacement or additional primary font families. Use optimized next/font loading and appropriate fallbacks.
- Suggested starting scale: body 14–16px, form controls at least 16px on mobile, metadata 12–14px, section titles 24–36px, hero display fluid 36–80px. Adapt to content and reference; avoid unreadably tiny labels. Body line-height around 1.5–1.65; headings around 1.05–1.2. Use at most three purposeful weight levels per family where practical.
- Use uppercase selectively for short editorial labels, not long paragraphs. Tighten display tracking modestly, not every label. Use tabular numerals for admin money and quantities.
- Keep strong left alignment, deliberate asymmetry, and varied section density. Use full-bleed imagery where indicated; keep content aligned to a shared page grid. Preserve the reference composition rather than introducing generic feature-card sections.
- Use real Kora photography, logo, and product copy. If assets are absent, use clearly identified development placeholders; hide unfilled optional production sections. Do not copy IMBUZI branding or photographs without authorization.

## 4. Banned defaults

No gradient backgrounds/text/buttons/borders, blurred glows, glassmorphism, shadow-heavy cards, decorative icon circles, default blue SaaS palette, generic oversized rounded panels, floating pill navigation, gratuitous pill buttons, decorative emoji, stock-looking testimonials, invented social proof, fake urgency or generic marketing slogans. No scroll-jacking, ornamental parallax or repetitive lift-and-shadow hover effects. Circular product swatches or functional status indicators may be used if the approved design requires them. Product grids and compact operational KPI cards are intentional functional exceptions to the original skill's repetitive-card warning.

## 5. Reference map and page design contracts

Inspect each one-page PDF in `design-references/` (or its supplied equivalent). Record reference route, viewport, reusable components and missing states. If available, use faithful PNG exports for screenshot comparison. Do not assume mobile or admin reference frames exist.

| File | Route | Preserve |
|---|---|---|
| Html → Body.pdf | / | Slim top bar, centered wordmark header, dark photographic hero, curated product tabs and four-column desktop grid, featured product split, brand promise, optional reviews, newsletter, service strip, footer |
| image 1.pdf | /shop | Archive heading, result count, left filter sidebar, active filters, sort/grid controls, three-column desktop product grid, load more, editorial panel |
| image 2.pdf | /products/[slug] | Vertical thumbnail rail and large image left, product information right, purchase controls, accordions, related products and reviews |
| image 3.pdf | /cart | Item rows left, order summary and coupon right, optional progress indicator, complementary products |
| image 4.pdf | /checkout | Step indicator, contact/address/delivery/payment sections left, order summary right, final payment action |

### Shared storefront shell

Dashboard-controlled announcement bar above header: static or rotating published messages, approved links, scheduling and visibility; hide when disabled or empty. Pause rotating content and respect reduced motion. Use the centered desktop wordmark, functional navigation, search, account and bag count from the reference. On mobile use a compact header and accessible navigation drawer. Footer and service strip use actual CMS links, approved policies and newsletter functionality. Never display unsupported guarantees or shipping claims.

### Homepage and catalog

Use campaign artwork, clear hero CTA, dynamic curated collections and a genuine featured product. Render only published products and configured sections. Use consistent product image crops (3:4 starting ratio), product title, actual price and valid offer labels; avoid card shadows. Shop filters must derive from existing catalog attributes, with counts, applied filters, clear-all, URL-backed state, sorting, pagination/load more and mobile filter drawer. Use secondary image hover only when available; quick-add must require a valid variant. Provide no-results recovery and clear loading states.

### Product details

Keep the image gallery visually dominant. Desktop thumbnail rail and main image; mobile swipeable gallery with counter. Colour selection must update the main image, thumbnail list, valid sizes, SKU, stock and price without stale state. Use the actual colour-specific assets; never digitally recolour another product as a substitute. Each active assigned colour requires its own valid primary image before publication. If no colour is assigned, hide public swatches and use the default product gallery. Do not auto-select or seed global library colours; initial editor field is empty with a clear create-colour path. Use only manually created name + HEX values. Preserve null colour variants.

Main image supports cursor-position magnification, click/tap fullscreen, keyboard navigation and ESC, mobile pinch zoom and swipe. Keep a non-hover alternative. Load optimized browsing images first and high-resolution zoom assets on demand. Do not block browser accessibility zoom. Maintain aspect ratio and avoid layout shifts. Size selection indicates unavailable options with more than colour alone; prevent purchase of invalid variants. Global size guide uses one dashboard-published image or editable table; no per-product overrides. Show as an accessible modal/drawer, with meaningful image description or equivalent measurements. Hide when disabled.

Show clear pricing, actual discounts, actual stock, eligible offers, delivery checker and purchase actions. Add to Bag and Buy Now must be visually distinct and fully wired; preserve existing cart on Buy Now. Mobile sticky actions must not cover content, validation or system safe areas. Use concise accordions for fabric, GSM, fit, care and delivery/returns. Show reviews and recommendations only when supported by real records. No fake urgency or dummy reviews.

### Cart and checkout

Use a readable cart table/rows and clear order summary; mobile stacks item details, controls and totals. Support quantity and variant changes, remove, eligible coupon, and configured free-shipping progress. Totals are authoritative server values. Empty bag has a clear shop link. Require authentication before checkout; retain cart and return route across email or Google login. Do not implement guest checkout or a simulated express payment flow. Use actual Razorpay integration and only enabled delivery/payment methods; never collect raw card credentials. Use clear labels, autofill attributes, field errors and a final amount/action. Prevent duplicate submissions and keep retry states understandable. Display honest payment and order statuses.

### Other storefront screens

Extend the same light shell to login/register/reset, collections, account, wishlist, orders, tracking, invoices, returns, support, legal and 404. Tracking timeline uses actual events. Do not copy reference legal terms, sample statistics, prices or promotions. Hide disabled or unfinished optional features; do not expose nonfunctional controls.

## 6. Dark admin design contract

Use a separate `/admin` shell: collapsible sidebar with grouped navigation, active section indicator, utility header, breadcrumb, global search, notifications and account menu. On smaller screens replace sidebar with drawer; keep navigation and primary actions reachable. No theme toggle to light. Dedicated admin authentication, dialogs, menus, charts, forms and errors must also be dark. Storefront preview within CMS is explicitly light and isolated.

- Overview: compact KPI values, date range, revenue chart, recent orders, fulfillment and low-stock alerts, quick actions. Use real database values; zero and no-data states are valid. Do not generate fake chart trends.
- Tables: consistent column hierarchy, aligned numbers, row actions, filters/search, pagination, selection and bulk operations where supported. Sticky headers only where helpful; constrain horizontal overflow to table region. Use text alongside status colours.
- Editors: organize product fields into details, attributes, colour media, variants, inventory, costs, shipping and SEO; retain clear validation, dirty-state warning, save draft, preview and publish. Colour library starts empty, creation requires name and valid HEX, archive restrictions must follow master prompt. Do not add fixed colour options. Use reusable controls and honest errors.
- CMS: dark editing controls and light preview for announcements, homepage, campaigns, navigation/footer and global size chart. Surface publication status, scheduling and failed saves. Do not show unpublished content publicly.
- Forms and actions: visible labels, inline help, clear primary action, confirmation for destructive operations, pending/disabled state, error recovery. Do not use toast alone for critical errors. Only ADMIN can access the dashboard; no staff roles or custom permission screens. UI visibility is not authorization.
- Use functional icons for navigation and controls, not decorative artwork. Use charts when they answer a real business question; accessible text summaries or tabular equivalents are required.

## 7. Component and interaction rules

Build reusable storefront/admin shells and shared primitives without leaking themes. Override framework default styling deliberately. Buttons are rectangular with clear labels, primary solid fill and secondary outline or text link according to reference. Inputs use visible labels, fine borders and obvious focus. Use semantic buttons and links, correct disabled states, and accessible names for icon-only controls. Dialogs and drawers need focus trapping, ESC handling, focus restoration and scroll management. Menus and tabs must work with keyboard and touch. Do not depend on hover to reveal essential actions.

Motion is functional, usually 150–250ms; respect prefers-reduced-motion. No entrance animation that delays browsing or checkout. Use layout-matched skeletons without fake content, meaningful empty states, retryable errors, pending feedback and confirmation. Never mark a save or payment successful before backend confirmation. Keep data and business logic in master-prompt-defined services; do not hardcode products, colours, coupons, reviews or sales in components.

## 8. Responsive, accessibility and performance

Test 360, 390, 768, 1024 and 1440 CSS px and intermediate widths; check at 320px where practical and browser text zoom. Suggested grid: four columns on desktop homepage, three in desktop shop with sidebar, two on mobile where readable. Derive breakpoints from content, not device names alone. No horizontal page overflow. Preserve important actions and content in mobile layouts rather than shrinking desktop wholesale.

Meet WCAG AA: normal text contrast at least 4.5:1, large text 3:1, meaningful controls/focus boundaries 3:1 where applicable. Aim for 44px touch targets; use accessible labels, alt text, semantic landmarks and heading order, keyboard focus, readable errors and reduced motion. Do not convey state by colour alone. Use responsive Next.js images, appropriate sizes, explicit dimensions, lazy below-fold media and prioritize only critical hero imagery. Avoid unnecessary client JavaScript. Follow master prompt performance targets (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 at p75 when field data exists); distinguish lab results from field metrics.

## 9. Implementation workflow

1. Read master prompt, inspect references and brand assets; identify affected routes and missing designs. Record visual decisions and unresolved items.
2. Establish scoped tokens, type scale, reusable primitives and representative responsive screens. Do not redesign approved layouts without reason.
3. Implement by vertical slice with backend-connected data and states. Preserve security, nullable colour behavior, authentication and actual commerce rules. Use development fixtures only in isolated test/dev environments.
4. Run lint, type checks, relevant automated tests and production build. Capture real screenshots at representative widths when browser tooling is available; compare layout and hierarchy against references. Test actual interactions, not just screenshots.
5. Record tested routes, widths, deviations, failures and blockers in project progress notes. Fix failures before declaring completion. If tooling or assets are missing, state exactly what could not be verified.

## 10. Mandatory final checklist

- [ ] Five supplied references mapped; affected layouts inspected; no IMBUZI branding, placeholder claims or copied business rules.
- [ ] Light storefront and dark-only admin remain isolated, including overlays, previews and authentication.
- [ ] Space Grotesk + DM Sans; centralized neutral palette and one bold accent; verified contrast.
- [ ] No generic gradients, glass, excessive rounding, ornamental icons or template clutter.
- [ ] Real product photography, stable aspect ratios, correct responsive image loading and truthful content.
- [ ] Announcement publishing, empty colour library, nullable colour, variant gallery and global size chart behave as specified.
- [ ] Magnifier, fullscreen, keyboard and mobile gallery interactions tested; stock and price update accurately.
- [ ] Cart, authenticated checkout, offers and payment UI reflect backend truth; no fake success or dead controls.
- [ ] Admin tables, forms, charts, empty states and CMS preview work in dark mode; only ADMIN has access.
- [ ] Mobile widths, keyboard, focus, contrast, touch targets, reduced motion and overflow checked.
- [ ] Loading, empty, error, pending, disabled and success states verified; no unfinished feature exposed.
- [ ] Relevant tests/build and screenshot comparisons run or explicitly reported as blocked.

Do not certify a checklist item without evidence. This skill complements, never replaces, MASTER_PROMPT.md and its full acceptance criteria.
