# ADMIN-007 — Schedule specials in the bake calendar

## Goal and scope
Manage each Saturday’s product availability and featured specials in the existing
admin calendar. Google Sheets remains the ledger; customer reads keep using the
published menu. Extend ADMIN-006 without replacing the backend.

## Baseline conflict resolved for this unit
ADMIN-006 describes database-owned plans with Sheet backups, but the released
implementation saves directly to Calendar and publishes through Apps Script.
This unit preserves that implemented flow and reports saved versus published
failures. It does not introduce a second writer or database migration.

## Design
- Keep open/closed dates, product selection, preview and copy-forward.
- Add a Special checkbox for each selected product; deselection clears it.
- A date owns its specials. New dates copy the previous bake once.
- Add Calendar.special_product_ids containing JSON product IDs. A blank cell
  preserves legacy Products.special behaviour; an explicit [] means no specials.
- Validate unique IDs and require specials to be a subset of the selected menu
  at both Worker and Apps Script boundaries. Older clients that omit the new
  field preserve saved date specials (or legacy defaults for legacy dates).
- Keep existing stale-edit checks and safe identical retries. Never change past
  order records, stock arithmetic, payment status or other dates.

## Acceptance and verification
1. Future dates can select products and specials independently, with preview.
2. Copy-forward is independent; deselected products cannot remain specials.
3. Legacy plans retain specials until explicitly overridden; [] clears them.
4. Full snapshot rebuilds preserve per-date flags and remaining stock.
5. Invalid and stale commands write nothing; exact retries are safe.
6. Test/production host and environment checks remain intact.
Run focused logic/Worker/Apps Script tests, full tests, lint and build. Check the
rendered mobile and desktop flow using local fixtures before release. Test the
additive Sheet column and publication retry in isolation before production.

## Dependencies, non-goals and rollback
Requires the released ADMIN-006 calendar and existing admin authentication.
No catalog creation, pricing/capacity editing, payment changes or deployment is
included. Rollback must account for date specials: old code ignores the new
column and falls back to Products.special. Review upcoming specials before any
rollback and retain ledger columns/data.
