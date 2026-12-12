# Delivery handoff

Open `/admin`, then **Deliveries**. It loads the existing protected bake-order
read only when opened, with no background polling. Choose a bake date or refresh
explicitly. Cancelled/refunded and collection orders are excluded; completed
deliveries require **Show completed deliveries**. Unpaid orders remain visible.

Enter your full pickup address, name, phone and optional unit. **Remember pickup**
saves those pickup details on this browser, separately for test and production.
**Clear pickup** removes them. Pickup is optional for the single-address link,
but address/name/phone are required for CSV export. Customer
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

### Names, phones and unit numbers

On desktop, select customers and choose **Download Lalamove CSV**, then use
Lalamove's **Import Addresses → Import CSV**. It prepares pickup followed by the
selected customers, with name, phone and unit in separate columns. Review each
customer's unit before exporting; #floor-unit is suggested from the saved address
where unambiguous, and can be corrected without modifying the Sheet. Blank is
allowed for locations with no unit. At most 19 customers plus pickup are allowed.
Missing names/invalid phones prevent CSV export. Order notes are excluded.

Lalamove's simulated mobile route layout (412px) did not expose CSV import.
Mobile CSV import and native app support are not confirmed. Phone users can use
the individual **Copy name**, **Copy phone**, **Copy unit** and address buttons.
Singapore phone numbers copy as eight digits for Lalamove's +65 prefix field;
international numbers retain their country prefix. CSV downloads contain customer
details locally, but are only sent to Lalamove when the operator imports them.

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

Extension verification: 212 tests pass; lint has only the existing game warning;
build and whitespace checks pass. A dummy CSV based on Lalamove's downloaded
template successfully populated pickup and drop-off address/name/phone/unit in
the live desktop web form. It required two leading heading/instruction rows;
the first trial without the instruction row correctly failed with too few stops.
No booking was placed. The phone-width check showed a different layout with no
Import Addresses control, so desktop import remains the verified path. No real
customer data was imported and production remains unchanged.

### Separate customer unit field (ORDER-001, local implementation)

The customer delivery form now collects unit number separately from street and
postal code. Unit is optional and limited to 40 characters; the full saved
address keeps the existing 300-character limit. It is stored as a `Unit:` line
in the existing address cell, preserving the backend contract. Admin extraction
prefers that explicit line before legacy #floor-unit guesses, including unit
text such as “Lobby reception”. No historical addresses or rows are rewritten.
This follow-up has passed local tests and browser fixture checks; it is not yet
deployed. The earlier ADMIN-007 delivery tools remain live as described above.
