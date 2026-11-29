# Reservation cleanup scheduler

Run a trusted scheduler every minute against `POST /api/internal/reservation-worker` with `Authorization: Bearer $INTERNAL_WORKER_SECRET`.

The endpoint uses transactional, compare-and-set releases, so retries and concurrent scheduler invocations are safe. It releases only expired, unreleased reservations whose linked order has not captured payment. A captured payment after release remains in the explicit reconciliation/refund-required path and does not finalize stock.

Do not expose this endpoint publicly or use browser timers for cleanup.
