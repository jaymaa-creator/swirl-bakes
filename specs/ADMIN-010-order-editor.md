# Admin order editor

The requested manual orders and amendments extend ADMIN-004. Use the existing
Access-protected bake dashboard on isolated test. Keep the production release separate.

- Create unpaid orders on published dates with normal checkout validation,
  prices, limits, pickup windows, delivery rules, reference allocation and Sheet
  delivery. Do not issue a QR or send messages. Retry the same request safely.
- Amend name, notes, pickup slot or delivery address on active orders. Keep
  phone identity and date stable. Allow basket and fulfilment changes on synced,
  unpaid cloud orders without referral adjustments. Reprice explicitly, retire
  stale short links, guard inventory, and never rewrite unrelated Sheet cells.
- Reject stale revisions, formulas, completed or cancelled orders and unsafe
  stock changes. Show saved vs pending states separately. No per-date stock UI.
- Verify with SQLite and fake Sheets, render tests and isolated browser checks.
  To roll back, disable the UI first and let pending ledger writes finish.
