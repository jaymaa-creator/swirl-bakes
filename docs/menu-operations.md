# Swirl Girl Menu Operations

This guide explains how the website menu, stock limits, Google Sheet, and Cloudflare cache work together.

## Everyday Use

The `Products` tab is the source of truth for what can be ordered. The `Orders` tab records reservations and reduces remaining stock for the active Saturday batch.

The `Calendar` tab controls which Saturdays Swirl Girl is baking. It has just two columns:

| Column | What it controls |
| --- | --- |
| `date` | A Saturday bake date. Use a real Google Sheets date value, for example `15/08/2026`. |
| `open` | `yes` makes that date available for orders. `no` skips it completely. |

The site always chooses the first `open = yes` date on or after the normal upcoming batch date. This means a `no` weekend is never shown to customers, and the next `yes` Saturday is used automatically. Keep a few future weekends in the tab so customers can move to the next available bake if the current one sells out.

To change the live menu, edit the relevant row in `Products`. No website code change is needed.

| Column | What it controls |
| --- | --- |
| `product_id` | Unique product name used by the website, for example `banana-bread`. Do not change it after orders exist. |
| `price_sgd` | Customer-facing price in Singapore dollars. |
| `available` | Manual on/off switch. Use `TRUE` to sell the product and `FALSE` to show it as sold out. |
| `test-available` | Optional test-site override. `TRUE`/`FALSE` applies only on the test site; leave blank to mirror `available`. |
| `special` | Optional Weekly Special flag. Use `TRUE` to feature the product in the Weekly Special callout. It is ignored whenever `available` is `FALSE`. |
| `max_quantity` | Maximum one customer can reserve in a single order. |
| `batch_limit` | Total quantity available for the current Saturday batch. Leave blank only if there is no batch-wide stock limit. |
| `description` | Optional customer-facing product copy. If blank, the website uses its existing copy for recognised products. |
| `allergens` | Optional customer-facing allergen statement. |
| `image_url` | Optional product image URL. |

For images stored with the website, use a root-relative path such as `/pandan-swirl.webp` in `image_url`. The main Pandan Swirl photo is `/pandan-swirl.webp`; `/pandan-swirl-close-up.webp` is available for a future gallery or social post.

## Stock Calculation

For the active Saturday batch, the menu calculates:

```text
remaining quantity = batch_limit - quantity in non-cancelled Orders rows
```

The highest selectable quantity is:

```text
minimum of max_quantity and remaining quantity
```

Examples:

- `batch_limit = 4`, `max_quantity = 2`, and three items already ordered: only `1` can be selected.
- `remaining quantity = 0`: the product is shown as sold out, even if `available` is `TRUE`.
- `available = FALSE`: the product is shown as sold out regardless of its remaining quantity.

Orders with a status of `Cancelled`, `Canceled`, `Void`, `Refunded`, or `Rejected` do not consume stock.

## Fast Menu Snapshot

Visitors read the menu from Cloudflare KV, rather than waiting for Google Sheets. This normally responds in a fraction of a second.

```text
Products, Orders, or Calendar edited
  -> Apps Script recalculates products and remaining stock
  -> Apps Script publishes signed snapshots to production and test Cloudflare KV
  -> website serves the new snapshot
```

The `MENU_SNAPSHOT` KV binding is declared in `wrangler.jsonc`. Cloudflare provisions and keeps this resource during Git deployments. Do not remove that binding.

Changes usually appear within a few seconds. Cloudflare KV is globally replicated, so allow up to one minute for every location to see a new value.

## Manual Refresh

Use this only if you have made a Sheet change and want to force a refresh immediately.

1. Open the Google Apps Script project.
2. Select `syncMenuSnapshot` from the function dropdown.
3. Click **Run**.
4. Check the Execution log for a completed execution without an error.

The project also has an installed `onMenuSheetEdit` trigger. It automatically refreshes the snapshot when someone manually edits `Products`, `Orders`, or `Calendar`.

Website orders refresh the snapshot after the order is written to the `Orders` tab. A failed refresh never rejects a successfully saved order; run `syncMenuSnapshot` if needed.

## Production Monitoring

Run `setupProductionMonitoring` once from the Apps Script editor and approve
the requested permissions. It creates one 15-minute trigger and sends a setup
confirmation to `jaemcd95@gmail.com`.

The scheduled check verifies:

- the production homepage responds;
- the live batch, calendar, products, prices, availability, and stock match the
  current Google Sheet;
- sold quantities have not exceeded configured batch limits;
- the authenticated Worker monitoring endpoint responds; and
- new Worker failures, including failed order relays and failed post-order menu
  refreshes, are reported.

Identical failures are suppressed instead of sending an email every 15 minutes.
A continuing homepage or menu incident sends another email only if its failure
details change, followed by a recovery email when all checks pass again. Alerts
do not contain customer contact details, addresses, notes, or order contents.

Running `setupProductionMonitoring` again safely replaces the existing monitor
trigger instead of creating a duplicate.

## Setup Values

Google Apps Script **Script Properties** must contain:

| Property | Purpose |
| --- | --- |
| `ORDER_WEBHOOK_SECRET` | Shared secret for authenticated website orders and menu updates. Keep private. |
| `MENU_SNAPSHOT_URL` | `https://swirl-girl.jaemcd95.workers.dev/api/menu/sync` |
| `MENU_SNAPSHOT_TEST_URL` | Optional override for the test sync endpoint. By default Apps Script publishes to `https://test-swirl-girl.jaemcd95.workers.dev/api/menu/sync`. |
| `ORDER_SEQUENCE` | The latest order number counter. Do not reset it. |

The Cloudflare Worker must have an `ORDER_WEBHOOK_SECRET` secret with the same value as Apps Script. If the secret is rotated, update it in both places and never paste it into chat, code, or Git.

## If Something Looks Wrong

| Symptom | What to do |
| --- | --- |
| A product is missing | Check that its `product_id` is filled in and `available` is `TRUE`. |
| A product should be sold out | Check `batch_limit`, the current Saturday batch in `Orders`, and the order status. Then run `syncMenuSnapshot`. |
| A price has not changed | Confirm `price_sgd` is numeric, then run `syncMenuSnapshot`. |
| The live menu fails to load | Run `syncMenuSnapshot`. If it errors, check that `MENU_SNAPSHOT_URL` and the matching shared secret still exist. |
| Order number looks wrong | Check `ORDER_SEQUENCE`; it should be the last issued numeric sequence. |

## Technical Maintenance

Apps Script source is versioned in `apps-script/`. Use `clasp` to publish it after changing that code. The normal website Worker deploys automatically after a push to `main`.

Before deploying a code change locally, run:

```bash
npm test
npm run lint
npm run build
```


## Schedule products and specials in admin (ADMIN-007, local implementation)

In Bake calendar, choose a Saturday, tick Open for orders, select its products,
and tick Special beside any featured products. The preview labels each special.
Publish Saturday saves that date’s selection to Calendar and publishes its menu.
New dates copy the prior open bake once. Removing a product clears its special.
Prices and batch limits still use Products; this change covers date curation.

Calendar.special_product_ids is an additive JSON array column, alongside the
existing product_ids. A blank cell uses the legacy Products.special flags;
[] explicitly means no specials for that date. Product IDs remain unchanged.
Do not delete notes or unrelated Calendar columns when adding the new column.
Apps Script must be updated before the frontend so the new field is understood.
Verify the actual production/test Sheet headings and publication endpoints before
release; the new column and publish retry still need an isolated live rehearsal.

The ledger is written before menu publication. A pending-publication error means
the ledger saved but storefront confirmation failed. Retry the same plan; the
existing compare-and-save logic avoids another row. If another admin has edited
the date, refresh before changing it. Old frontend commands preserve saved date
specials. Rolling back Apps Script restores global Products.special behaviour,
so review upcoming special selections before reverting. No live rollout has
been performed for ADMIN-007.
