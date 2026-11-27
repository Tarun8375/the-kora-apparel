# Technical debt and launch requirements

## Media lifecycle

- Cross-database reconciliation has an initial registry and worker. CMS integration and recovery have not been verified end to end. Before launch, validate all content schemas and write paths, reconcile existing data, and test partial failures and repeated jobs.
- Permanent deletion and destructive replacement are unavailable. Before enabling them, prove references cannot be added concurrently with deletion and verify reference integrity across both databases.
- Orphan cleanup, including grace-period checks, preview, explicit confirmation and retryable provider operations, remains unimplemented. Implement and validate it before enabling automated cleanup.
- The synchronization worker requires an authenticated scheduler, monitoring, dead-job recovery and operational testing before production use.

## Authentication and email

- The existing owner must verify Google sign-in, MFA, recovery, logout and session expiry in a browser. Automated tests do not establish owner acceptance.
- Password registration, email verification, password reset and cart merge are unfinished. SMTP configuration, provider verification and scheduled delivery remain launch requirements.
