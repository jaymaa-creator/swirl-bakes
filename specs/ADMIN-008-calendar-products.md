# ADMIN-008 — Saturday controls and new bakes

Build on ADMIN-007 and authenticated Calendar routes. Start at the next Saturday
in Singapore. Yes and No edit an in-memory draft. Keep separate drafts while
switching dates and publish only the reviewed Saturday. Leaving the calendar
discards unpublished edits.

Add product saves a bake immediately to Products under the existing script lock.
Use the name for a stable ID, reject conflicts across Products and Merch, and
accept identical retries. Use existing column headings and leave all availability
and special flags off. Select the saved bake in the current open draft only.
Stock counts are sale units. Recipe costing and photo upload are separate tasks.

Verify phone and desktop flows, invalid input, duplicate retries, reservation
protection and test isolation. Rehearse on the isolated ledger before production.
Deploy Apps Script before the UI. Roll back the UI first and retain saved rows.
