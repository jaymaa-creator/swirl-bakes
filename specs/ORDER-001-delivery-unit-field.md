# ORDER-001: Separate delivery unit field

## Goal and scope

User requested a separate unit-number field in the customer order form after
the admin Lalamove handoff release. Add it only for delivery, optional for
locations with no unit. Preserve existing orders and all backend API shapes.

## Design and dependencies

- Form state has address and unitNumber separately. Label street address and
  postal code clearly; use address-line1 and address-line2 autocomplete hints.
- Save the full delivery address using the existing address string, appending
  a newline and `Unit: <entered value>` when present. Both the order request and
  WhatsApp text use the same formatter. No new database/Sheet columns or backend
  deployments. Existing Worker/Apps Script address validation stays authoritative.
- Unit text is limited to 40 characters; full saved address remains within the
  existing 300-character boundary, with visible checkout guidance on overflow.
- Admin unit extraction prefers an explicit Unit: line, then existing legacy
  #floor-unit detection. Existing address records remain readable.
- Hide the field for collection, omit unit from collection requests/messages,
  and reset it alongside address after submission or forced collection.
- No payment, menu, delivery-price, order-identity or production data changes.

## Acceptance and verification

1. Delivery shows separately labelled address and optional unit inputs on mobile
   and desktop; collection has neither. A unit alone cannot replace street address.
2. New orders, receipt/WhatsApp text and admin/Lalamove extraction retain the unit.
3. Empty/missing unit preserves the legacy address; existing orders still parse.
4. Combined address and unit limits produce actionable guidance; no truncation.
5. Focused submission/message/guidance/render/extraction tests, full tests, lint,
   build and a browser fixture check with no real order submission.

## Release and rollback

Prepared in a clean checkout of origin/main eccb5c9. No production release in
this implementation unit. A future guarded release changes frontend assets only;
rollback requires no data migration, since existing readers accept the full address.

## Verification result

215 tests pass via `node --test --test-concurrency=1 --test-force-exit
--test-timeout=30000`. Lint passes with the pre-existing SwirlGame dependency
warning; build and whitespace checks pass. Focused tests cover optional/legacy
units, collection omission, explicit-unit precedence, full-address length limit,
Worker request normalization, WhatsApp text and Lalamove CSV's unit column.
Firefox desktop and simulated 412px checks verified both inputs, collection
hiding and a dummy submission showing the expected complete address. The fixture
had no real order API; no live order or payment was created. Not deployed.
