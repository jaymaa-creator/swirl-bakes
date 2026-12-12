# Delivery handoff

Open `/admin`, then **Deliveries**. It loads the existing protected bake-order
read only when opened, with no background polling. Choose a bake date or refresh
explicitly. Cancelled/refunded and collection orders are excluded; completed
deliveries require **Show completed deliveries**. Unpaid orders remain visible.

Enter your full pickup address. **Remember pickup** saves only that address on
this browser, separately for test and production. **Clear pickup** removes it.
It is optional: leaving it blank lets you enter pickup in Lalamove. Customer
addresses, contacts, notes and selected stops are not persisted by this feature.

**Open in Lalamove** opens a new tab with the SG market, pickup (if entered), and
one drop-off address encoded in the URL. No request goes to Lalamove until the
operator clicks. The link does not book, quote, save an address-book entry or
mark an order fulfilled. Check pins, unit numbers, contact details, vehicle and
price before confirming there. Prefilled addresses will appear in the new tab's
URL/history. Lalamove behaviour is documented at:
https://developers.lalamove.com/web-app/

For pooled deliveries, start with one customer's link and add the others as
stops in Lalamove using **Copy address**, **Copy contact**, or **Copy stop details**.
Select several customers for **Copy selected stops**, in the order shown. Review
order notes before sharing them. Date changes, refreshes and leaving the tab
clear selections. Opening a link is not tracked as a booking; check Lalamove
before preparing a duplicate run. Missing/duplicate references and missing
addresses disable handoff. Fix these in the Sheet and refresh.

Clipboard success appears only after the browser confirms copying. If clipboard
access is denied/unavailable, a selectable text box provides a manual fallback.

## Boundaries and release

No new API, dependencies, Worker handlers, Apps Script changes, Sheet columns,
order/payment writes or Lalamove credentials. Existing GET /api/admin/bake-orders
continues to enforce the two-admin identity and production/test source rules.
There is no automatic routing, multi-stop link or vehicle-price comparison here.

Built separately from the user's dirty working tree, based on origin/main
074721a. Not deployed to production. A later release uses the normal guarded
Worker/static-asset workflow and does not require Apps Script deployment. Revert
the UI change to roll back; no data migration is needed.

## Verification (2026-12-12)

- All 210 tests passed with `node --test --test-concurrency=1 --test-force-exit
  --test-timeout=30000`, including new filtering/encoding/copy/render tests and
  existing authentication, source isolation and order tests. A parallel run
  encountered an existing shared Vite dependency-cache rename race; sequential
  execution avoided the collision. The first unconstrained run did not exit
  after test output and was stopped; the final run reported all 210 passed.
- Lint: zero errors, one pre-existing SwirlGame hook warning. Production build,
  generated isolated test-script parsing and `git diff --check` passed.
- Firefox desktop and 390px iframe fixture: inspected actual React UI, encoded
  anchor destinations, paid/unpaid and missing-address states; verified saved
  pickup persisted on reload and could be cleared, two-stop selection and copy
  success, storage-denial message and manual-copy fallback on clipboard denial.
- Fixtures contained only dummy customer information. No live Sheet read,
  customer write, Lalamove booking or production deployment occurred. Actual
  Lalamove address matching remains unverified; confirm with a prepared route
  before a future production release, without booking a rider for testing.
