# KORA APPAREL Decisions and Pending Owner Inputs

## Accepted implementation decisions

| Decision | Status | Rationale |
| --- | --- | --- |
| Modular Next.js monolith | Accepted | Required by the primary specification; keeps authoritative commerce operations in one repository. |
| PostgreSQL is transactional authority; MongoDB is CMS/event authority | Accepted | Prevents dual-write authority and permits commerce to fail safely when CMS is unavailable. |
| `USER` and `ADMIN` only | Accepted | Explicit V2.3 requirement. No staff roles or permissions UI. |
| Currency values stored in integer paise; UTC stored, IST presented | Accepted | Explicit integrity requirement. |
| Provisional `#C8102E` accent | Pending owner approval | Specification proposes it but does not lock it. Centralized token allows safe replacement. |
| Development contains no product/colour/review/sales fixtures | Accepted | Required to avoid publishing invented commerce facts. |
| No initial migration or seed applied | Pending environment/owner authorization | Database targets are absent; migrations are schema-changing and must not be aimed at an unknown database. |

## Pending owner decisions / live blockers

| Decision | Proposed state | Affected capability |
| --- | --- | --- |
| Legal seller identity, geography, INR/currency confirmation, GST/HSN | Blocked | Invoice, tax, policies, final checkout. |
| Shipping origin, rates, free-shipping threshold, COD rules | Blocked | Delivery quotes, checkout, fulfillment. |
| Return/exchange, preorder, reservation and late-payment policy | Blocked | Returns, allocation and exception workflows. |
| Razorpay, Shiprocket, Cloudinary, Hostinger SMTP, Google OAuth credentials | Blocked | Provider activation; test structures only until supplied. |
| Initial owner email and MFA enrollment | Blocked | Secure admin activation. |
| Final brand logo/accent, product/campaign assets, catalog/SKUs, size chart, announcement copy | Blocked | Public product and campaign publication. |
| Hosting/worker and backup/retention choices | Blocked | Production deployment/recovery commitments. |

## Deliberate visual deviations from references

- Reference branding, photography, product details, prices, ratings, delivery promises, payments, and support claims will not be copied; no equivalent content will render until data is approved/published.
- The specified Space Grotesk/DM Sans pairing replaces reference typography. Commerce inputs will use accessible labels and server-backed states even where the visual reference implies a static control.
