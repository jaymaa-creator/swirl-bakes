# ADMIN-007: Delivery details to Lalamove

## Goal and approved scope

Reduce address/contact retyping from the existing admin page. Read existing bake
orders through GET /api/admin/bake-orders. Add a Deliveries tab, an optional pickup
address remembered on this browser, prefilled Lalamove links and copy buttons.
The user approved this smaller handoff instead of API booking/route optimisation.

### Name, phone and unit extension (2026-12-12)

User requested the separate name, phone and unit fields shown in Lalamove.
The desktop template has Address, Name, Phone, Block/floor columns. A dummy
import confirmed the first two rows are headings/instructions and the first
data row is pickup; names/phones/units populated for both stops.

Add CSV download for selected customers: pickup first, at most 19 customers plus
pickup. Require pickup address/name/valid phone and customer name/valid phone.
Unit is optional, conservatively suggested from #floor-unit and editable before
export. Preserve the full original address. Exclude notes. Remember pickup
contact details only after an explicit click; customer unit overrides stay in
memory and clear on refresh/date change. Escape CSV cells and guard spreadsheet
formula prefixes. Never upload or book automatically.

At a simulated 412px phone viewport, Lalamove does not show Import Addresses on
its route screen. Do not claim mobile CSV import or native-app support. Add
separate Copy name/phone/unit buttons for phone use, with Singapore phone numbers
copied as eight digits for Lalamove's existing +65 field. Keep combined copy
tools and prefilled links. Explain desktop-only CSV verification in the UI.

## Decisions and dependencies

- Reuse ADMIN-004's authenticated read, bake date selection and environment
  validation. No Worker, Apps Script, Sheet schema, checkout or payment changes.
- Mount the delivery tool only when its tab is opened; refresh explicitly.
- Show delivery orders only; exclude cancelled/refunded orders, hide completed
  deliveries by default, and clearly flag unpaid/duplicate/missing data.
- Store only the pickup address in localStorage, with separate environment keys.
  Customer details and selections stay in memory. No guessed pickup address.
- Encode SG, pickup and one dropoff using URLSearchParams on the fixed
  https://web.lalamove.com/ host. Open a new tab with no referrer/opener.
- A link prepares one delivery only. Copy each address/contact or selected stop
  details to manually add pooled stops. No claim of persistent address-book saves.
- Show copy success only after clipboard success; offer selectable text on failure.

Official reference checked 2026-12-12:
https://developers.lalamove.com/web-app/

## Acceptance criteria

1. Existing admin tools and public storefront behaviour remain intact.
2. Deliveries use the existing protected GET endpoint only, with source/date and
   refresh controls, loading/error/empty states and no background polling.
3. Cancelled/refunded/collection orders cannot become delivery handoffs. Completed
   deliveries are opt-in. Duplicate/missing references and missing addresses block
   handoff/selection; missing name/phone and unpaid status remain visible warnings.
4. Pickup can be remembered and cleared on the current browser. Storage failure
   leaves the entered pickup usable and explains it was not saved.
5. Links preserve address characters/unit numbers and contain only the documented
   market/address parameters. No customer details go to Lalamove before a click.
6. Copy address/contact/stop details and selected stops support manual pooling;
   selections clear on date change/refresh. Clipboard failure offers manual copying.
7. No booking, paid/completed writes, customer persistent storage, Lalamove API
   credentials, extra network integration or public API changes.
8. Focused tests plus relevant existing auth/order tests, full suite, lint, build,
   generated test-script parse and desktop/mobile browser checks where feasible.

## Release and rollback

Implement in an isolated checkout of origin/main; leave the user's dirty working
tree untouched. No production deployment in this unit. A future guarded release
only requires the Worker/static assets; Apps Script needs no deployment. Revert
the UI commit to roll back; no order data or schema migration to undo.
