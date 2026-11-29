# Razorpay test webhook delivery

The server endpoint is `POST /api/webhooks/razorpay`. It accepts only raw request bodies with a valid `x-razorpay-signature`, verified against `RAZORPAY_WEBHOOK_SECRET`.

Supported events are `payment.captured` and `payment.failed`. A captured payment is finalized only when the gateway order ID, amount, currency, internal payment record, and still-active inventory reservations match. Duplicate webhook payment IDs are idempotently ignored. Captures received after release enter the explicit reconciliation/refund-required state and never finalize inventory.

For local test delivery, expose only the local webhook route through an authenticated tunnel provider with HTTPS (for example a temporary, access-controlled tunnel) and configure that HTTPS URL in the Razorpay **test** dashboard. Keep the application itself unexposed where possible, use a separate tunnel hostname per developer, and remove the webhook/tunnel when testing ends. Never use a live key or live dashboard endpoint for development.
