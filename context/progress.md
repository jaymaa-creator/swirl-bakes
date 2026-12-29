# Progress

## ADMIN-010 · 29 Dec 2026

Deployed on isolated test only from main 9929540. Worker 9491f066-6bc5-4b28-b5cd-1c01376eb757 and test Apps Script v27.
Verified an unpaid manual order in Orders row 52, then amended the same reference from one box for pickup to two for delivery at S$46. The labelled test order remains for review.
D1, KV and the public menu all showed four remaining. KV now refreshes from reconciled inventory and retries failed writes. 244 tests passed, build and lint passed with the existing game warning. Live smoke passed via Node DNS resolve4 after local hostname lookup failures. No production release.

## 2026-12-28 · Product library on test

Admin now lists off-sale bakes, edits prices, descriptions and allergens, and supports photos and new bakes. No date-specific stock controls. Test Apps Script v26 and Worker d6d6d77f deployed from isolated main 03c72bf. Verified an off-sale description edit in Products row 13, duplicate protection in the UI, 238 tests and storefront smoke checks. Production unchanged.


## Current Phase

Architecture baseline and payment discovery.

## Completed

- 2026-12-28. ADMIN-007/008 deployed on test only, Worker
  a7c64f0f-c111-4ebc-9f62-f587f15c15cd and isolated Apps Script v25.
  234 tests, lint (existing game warning), build and test smoke passed.
  Chrome verified Yes, new product and picker. Test Products row 13 holds
  TEST Lemon Loaf 2812 with availability off. No Saturday published.
  Source against dc8c181 including checkout swag in docs/calendar-test-release.patch.
  Previous test Worker 8309b99b-9ce3-4b38-aca7-92c71b4ef1c6 and script v24.

- 2026-12-28. ADMIN-008 implemented locally on top of ADMIN-007. Direct
  Saturday Yes/No, separate drafts, validated Products append and retry.
  Chrome sample flows passed at 390 and 1440px. Full suite passed (233),
  with 12 focused checks after validation cleanup. Live headings checked
  read-only. No deployment or live product writes. Combined patch against
  dc8c181 in docs/admin-calendar-products.patch replaces the ADMIN-007 patch.

- 2026-12-22. ADMIN-007 local implementation: date-specific specials in the
  existing bake calendar, independent copy-forward and preview, additive
  Calendar.special_product_ids ledger field, Worker/Apps Script validation,
  legacy defaults and safe retries. Isolated source:
  `/private/tmp/swirl-curation-20261222`, based on main dc8c181. Full suite,
  lint and build pass; browser host unavailable, so rendered UI and live
  isolated Sheet/publication rehearsal remain pending. No deployment or live
  data changes. Prices and batch capacities remain managed in Products.


- 2026-12-12. ORDER-001 implemented locally on `feat/delivery-unit-field` from
  eccb5c9: separate optional unit input for delivery, shared full-address formatter
  for saved orders/WhatsApp, and explicit Unit: extraction in admin/Lalamove CSV.
  No new API fields, backend code, Sheet columns, database migration or live
  data changes. 215 tests, lint (existing game warning), build and diff checks
  pass. Firefox desktop/412px fixture verified separate fields, collection
  hiding, WhatsApp text and dummy submission retaining `Unit: #26-03` without
  sending an order. Old addresses remain readable. Not deployed.

- 2026-12-12. Extended ADMIN-007 with selected-stop CSV export for the desktop
  Lalamove importer, pickup contact fields, editable customer units and separate
  mobile copy-name/phone/unit buttons. Dummy template import verified all fields
  in Lalamove without booking. Simulated 412px Lalamove layout lacks the import
  control; mobile/native-app CSV import is not claimed. 212 tests, lint (existing
  game warning), build and diff checks pass. No backend or production changes.

- 2026-12-12. ADMIN-007 implemented locally on `feat/admin-deliveries`, based on
  origin/main 074721a, in `/private/tmp/swirl-admin-deliveries`. Added an admin-only
  Deliveries tab using the existing protected bake-order GET; remembered pickup,
  encoded Lalamove handoff links, individual copy buttons and selected-stop copy
  for manual pooling. No backend, public checkout, Sheet or payment changes.
  All 210 tests pass sequentially; lint passes with the existing game warning;
  build, generated test Apps Script and diff checks pass. Firefox desktop/390px
  fixture checks verified layout, pickup persistence/clearing, pooling selection,
  successful copying and denied clipboard/storage fallbacks. No production
  deployment or real order/booking. Real Lalamove address matching remains to
  verify before release; links follow the official documented parameters.

- 2026-11-25. The storefront only shows bundled product cards when the live
  menu supplies a positive price and lists the product as available. This fixes
  the obsolete six-roll card and restores checkout for priced bakes. Local
  verification covered the current three-roll catalog entry and all 206 tests.

- Added the three approved customer quotes under Testimonials beneath the mobile bake carousel.

- 2026-11-20. Cloudflare checkout is active on both production hosts. Release 44666736431 deployed commit ce42d2a570ae2dd3bd99b902b44fdd0a4dfeb67b, Worker 4c72f01f-c2d8-42bc-8ed7-8cb072d30699. Apps Script v39 passed the disposable Orders write and removal probe. The locked production snapshot included the sequence through SG-0076 and the 28 November menu. Both domains rejected an absent product through D1. No synthetic production order or payment was created.
- The browser shows Swirling, Girling and Unfurling for one second each while the order saves. Desktop Chrome enabled WhatsApp at 3.01 seconds and phone-emulated Chrome handed off at 3.08 seconds with intercepted order responses. The isolated S$10 order returned its correct QR and Sheet acknowledgement, and replay returned the same reference. The loading preview is available on test and production. See docs/production-cloud-checkout.md for operations.


- Sharpened the mobile hero and poster and reduced video compression on test. The 60 fps pullback reverses into the close-up before looping.

- Interpolated the tracked mobile pullback to 60 fps at its intended slow-motion speed.

- Stabilised the mobile hero pullback around the centre bun with a tracked crop and matching poster on test.

- Consolidated the mobile about, social and collection details into the pickup and delivery section on test, with the Instagram camera icon beside the handle.

- Replaced the mobile ordering walkthrough with a short Saturday fulfilment note on test.

- Removed the standalone Ingredient notes card from the mobile test storefront.

- Equalized mobile carousel card heights on the test storefront.

- Consolidated pickup and delivery wording in the mobile test process section.

- Mobile storefront deployed to test only (19 Nov 2026). Phone layouts feature the
  shorter Joo Chiat hero, swipeable weekly bakes, stock-limited quantity controls,
  selected-item checkout summary and a single Instagram link. Existing desktop
  layout retained. Test Worker ad160d2b-446a-48b6-a7dd-f826aac9e295, source 88601d5.
  All 194 tests passed, along with build, isolation guard and live test smoke checks.
  Verified the live menu and basket at 320, 390 and 430px, including a touch swipe
  and checkout quantity edits at 390px. Checked the desktop grid at 1280px.

- QR readiness, stock admin restoration and paid summary released (17 Nov 2026),
  PR #37, source c4d1d32abb3d24c3658608f824e4fad18a6b18e1. Guarded release
  44079245874 passed all jobs. Production Worker a7f452e2-236d-4158-a722-f8e7e01020ad;
  test aad0df9d-5786-4962-a64b-4d4a7ef289ee. Apps Script stays production v38,
  test v21. WhatsApp drafts require saved matching unexpired QR links; the old
  delayed/unverified fallback is removed. Stock check is inside authenticated
  admin with separate KV data, Saturday selection and legacy /stock unchanged.
  Paid card shows count and recorded SGD amount for selected bake. 192 tests,
  lint/build and test/both production-host smoke pass (existing hook warning).
  Phone fixtures verify late QR, missing QR, stock decisions/review/copy/refresh.
  Live owner session verifies 25 production ingredients, date validation/retry,
  and 21 Nov Paid 4 / S$233, Unpaid 1 / S$20. Unsigned new API redirects to Access;
  old production /api/stock remains 404. No real orders/messages/payments created.
  Separately repaired the user-identified copied SG-0074 row: unique Request ID,
  unrelated fingerprint cleared, Amount Due corrected to existing S$90 Total.
  Paid/status/items/customer fields retained; live duplicate warning cleared.
  SG-0075 was saved at S$46: its earlier draft used the old unconfirmed fallback.
  See docs/incidents/2026-11-17-copied-order-and-qr-handoff.md and ADMIN-005.
  Worker rollback 5dd8b8cc-e8ae-4097-8d61-e1c36df45007; keep repaired Sheet data.

- Merch copy updated in production (11 Nov 2026): heading is Swirl Girl Swag;
  removed the Add a tote to your bake order subtitle completely. PRs #34/#35;
  final source 1ee094cbdf49ef94aed5a5b3d1424b171ffcb5b8. Guarded release
  42942075203 passed prepare/test/production; Worker 5dd8b8cc-e8ae-4097-8d61-e1c36df45007.
  Apps Script remains v38. 190 tests, lint/build and both-host production smoke
  pass (existing game hook warning). Live Chrome verifies the new heading and
  absent subtitle. No order or Sheet data changes.

- ADMIN-004 production release completed (11 Nov 2026), PR #32, source
  5370c82e69b07fdf7e4e44df49c11bf75c626a9c. Guarded release 42940207454 passed
  prepare/test/production. Worker da794f86-cb92-4f8a-aaa7-ada0732e825b;
  production Apps Script v38 retains existing diagnostics. Test Worker
  a1dc15d9-01c9-4da0-9627-4e0ff17e06fd and Apps Script v21 remain isolated.
  Upcoming bake dashboard includes quantities, order/fulfilment details,
  paid/completed controls and the bakery's editable delivery expense. Expense
  saves only numeric Orders.delivery_cost; customer totals and QR are unchanged.
  190 tests, lint/build and both-host production smoke pass. Live owner session
  confirms 21 Nov orders, quantities and delivery expense input; unsigned API
  requests denied. No production order statuses, expense values or payments
  changed for verification. Rollback Worker 97a931eb-0117-402d-8f7c-6ddb17c1acc1,
  Apps Script v37. See docs/admin-upcoming-bake.md.

- Production PayNow QR checkout released (2026-11-10), PAY-008, PR #30,
  source 302826a9e93db3d782ca9fe9fc253fdfcf5e7b8a. Guarded release 42771662946
  passed prepare, test and user-approved production. Production Worker
  97a931eb-0117-402d-8f7c-6ddb17c1acc1; test Worker
  f1631498-785b-42e5-956c-432ce95826bb. Apps Script remains v37.
  Saved production orders receive a 49-character QR link first in WhatsApp,
  exact backend total and accepted items on the payment page; live delayed
  requests retain loaders. Separate production/test signatures and KV records;
  existing test link verified unchanged. 178 tests, lint (existing game warning),
  build and guards pass. Browser fixture verifies late save, item list, retry,
  native share/cancel and PNG download independently decoded to exact payload.
  Both production hosts pass live smoke, privacy/error/isolation checks and
  serve byte-identical sealed assets. Live test QR and production invalid-link
  page verified in Chrome. No new order, payment, message or paid-state write.
  Production saved-order issuance is verified with fixtures; no real production
  order was submitted for smoke. Physical bank-app import remains unverified.
  Production rollback e0b31abb-1bce-4299-bcd0-5821a217be43. See
  docs/production-paynow-checkout.md.

- Production order handoff repair released (2026-11-10), PR #28, source
  `d7c27cfe0f8376b9340e15bb56f4d3b57282e6cd`. Guarded release
  `42743790857` passed prepare, test and user-approved production. Production
  Worker `e0b31abb-1bce-4299-bcd0-5821a217be43`; Apps Script remains v37.
  Both apex and www now reach order validation; preview and cross-origin
  requests remain blocked. Reference-less WhatsApp drafts explicitly request
  a Sheet recording check and include the existing request ID. 161 tests,
  lint (existing game warning), build and both-host live smoke pass. Both
  hosts serve byte-identical JS from the sealed CI artifact; browser storefront
  verified. No successful real order, customer edit, payment or WhatsApp send.
  The release briefly verified test version `b7b48ecc-9277-4639-80ba-55ce7ab9abdb`,
  then restored QR test version `8709e894-21f6-4bf7-9ecd-292959eb0d45`; existing
  short-link items/amount/payload and payment-page headers match before/after.
  The reported missing order remains unreconciled and its original hostname
  unknown. Production rollback: `0e89f827-a508-45bb-a287-e85f080f4d07`.
  See docs/incidents/2026-11-10-missing-order.md.

- Production Sales & customers dashboard released (2026-10-28). PR #26,
  source 610c381b3db763389f7af420df1420f56aacb9fe; guarded release 40658940100
  passed prepare, test and production. Production Worker
  0e89f827-a508-45bb-a287-e85f080f4d07; Apps Script production v37/test v18.
  Sales is now the default admin tab; live/test source labels and separate
  backend guards preserved. Same read-only aggregate calculations, no Sheet or
  payment-status writes. 158 tests pass; lint has one existing SwirlGame warning;
  build, generated test Apps Script and diff checks pass. Owner Google session
  verified production all-time and current-month results (including returning
  customers); public
  reports redirect unsigned requests to Access. Live history flags one invalid
  or missing-date row and one duplicate; source review remains separate work.
  Partner/mobile checks remain unverified. Menu & photos retained.

- GitHub production release permission repaired (2026-10-28). Added only
  Workers R2 Storage Bucket Item Read for `swirl-girl-admin-production` to the
  existing `swirl-girl-github-releases` token; existing Worker scopes, expiration
  and token value retained. No account-wide R2 or photo-write permission added.
  Reran failed release 40623848089 (attempt 2): overall success, production
  deployment and smoke check passed. Production Worker `a695f1f5-dce2-4f1a-97b4-93b20f70668d`;
  source remains b8ccacae62d24fad7d03e2cc39dd2a391df068da, Apps Script v36.
  Independent homepage/menu checks return 200 and unsigned admin redirects to
  login. The earlier GitHub R2-permission limitation is resolved.

- Production/test admin-photo alignment released (2026-10-28). PRs #21/#22/#23
  merged; source b8ccacae62d24fad7d03e2cc39dd2a391df068da. Production Worker
  d17d71ef-f8d0-4d81-aba9-360dd1a2caed, test Worker
  3a01831d-2263-488c-a07c-f56bb08587b3; Apps Script production v36/test v17.
  Google-only Access uses the existing two-admin policy and separate audiences;
  separate production/test R2 image buckets. Production dashboard shows Live
  workspace, its five active products and photo tools; reports remain test-only.
  Existing mixed-case Sourdough IDs are supported. Favicon is upright, centred,
  65% larger and versioned; both sites serve the exact updated SVG.
  156 tests pass; lint has one existing SwirlGame warning; build/diff checks pass.
  Owner production Google session/menu verified in Chrome; test crop/WebP preview
  verified and cancelled. Both smoke checks pass (homepage/menu, invalid order
  400), public menu payloads unchanged, unsigned admin paths redirect to login,
  direct production aliases reject unsigned admin sessions with 401. No photo,
  order, stock or menu data was changed. Partner/iPhone and actual production
  photo publication remain unverified.
  Guarded run 40623848089 passed prepare/test and received production approval,
  but GitHub's production token lacks access to the new R2 bucket. The same
  checksum-verified static artifact was deployed from clean main using the
  existing authorized Cloudflare OAuth login and the production guard. Artifact
  file list and bytes were verified identical. That initial attempt failed; the read-only bucket permission repair and
  successful GitHub rerun are recorded above.
  Release checkout: `/private/tmp/swirl-align-20261028`. Rollback evidence is in
  `/private/tmp/swirl-align-*-deployments-before.json`; retain Access and image
  storage on rollback. Apps Script v34 is the pre-alignment production baseline.

- Merch and product photos deployed to production (2026-10-17). PR #19 merged
  as `4a4ea5014d5b711fc55d5ea4118d9b271d79a43a`; guarded release
  `38991804225` passed prepare, test and production. Production Worker
  `eb062e85-fa66-4e4f-a211-0604b39cd248` and Apps Script v34 are active.
  Production Merch tab contains 10 S$10 totes, only alongside bakes, with
  shared cross-date stock. Approved 1200x900 WebP photos are live for the
  tote and existing `kimche-cheese-swirl` product. Operator image overrides
  remain supported. 137 tests, build and diff checks pass; lint has no errors
  and one pre-existing SwirlGame hook warning. Isolated test Apps Script v12
  saved one labelled S$25.50 mixed order; replay returned the same reference
  with duplicate=true and published tote stock fell from 10 to 9. The test
  record remains labelled DO NOT FULFIL. Production smoke passed (homepage
  200, 11 products, invalid order 400). Live browser checks verified both
  images, bake-first tote controls, S$28 kimchi+tote total and clearing totes
  when the last bake is removed. Production tote stock remains 10; no real
  production order or WhatsApp message was created. Rollback baseline:
  Worker `6603c004-6306-48fe-b266-5e4a3860634f`, Apps Script v33; hide and
  republish merch before reverting server rules.

- Bun Bounce shared top-10 released (2026-10-06). PR #17 merged as
  `63447fa3651afed80d55f16759e692888cd85f8d`. Anonymous three-character
  scores are stored in Cloudflare KV; only a run above that browser's previous
  personal best exposes the posting form. Test and production use separate KV
  key spaces. Guarded release `37422185343` passed build, 124 tests, test
  deployment, production approval and both smoke checks after retrying a
  transient test-backend 503. Independent production checks returned homepage
  200, nine menu products, invalid order 400 and an empty but healthy
  `/api/game/scores` response. No production score was posted for verification.
  Apps Script remained at deployed version 33.

- Pickup referral MVP released to production (2026-10-01). PR #12 merged as
  `03754c9c12600a4de7abea4eb947130fe45bc82f`. Production Apps Script web
  app version 32 and Worker version `908e0562-648b-46d4-a25a-0135e90a4603`
  are live. Release run `36822776417` passed prepare, isolated test deployment,
  test smoke, production approval and production smoke. A fresh production
  smoke check returned homepage 200, eight menu products and invalid order
  400. The visible referral field was checked in Chrome without placing an
  order. The production Sheet was exported before deployment, and Apps Script
  version 31 and Worker version `0b292ba2-b986-4da3-8f91-b45f9aaefdff` are
  the recorded rollback versions.

- Google Search Console onboarding and Product structured-data repair completed
  (2026-09-23). The `swirlgirl.sg` domain property is verified by Cloudflare
  DNS, `https://swirlgirl.sg/sitemap.xml` is submitted, and Google live tests
  can fetch both the sitemap and homepage. The live homepage is indexable and
  its four priced products now pass Product snippet validation using their real
  SGD offers; no prices, reviews, or policies were invented. PR #7 merged as
  `21aba9bed59f9c895033bec2ce64c822fd486c8c`; release run `35854371227`
  passed prepare, test deployment, production approval, and both smoke checks.
  Production Worker version is `5e8c31c1-1760-456c-a672-b94f4e01d171`.
  Search Console accepted the homepage into its priority crawl queue. Indexing
  timing and final inclusion remain Google's decision.

- Merchant listing product-image repair completed (2026-09-23). PR #9 merged
  as `be67b4e644d83d0a312eb78c1783759318c14cdc`; each priced Product now uses
  its existing storefront photo as an absolute URL, and products without both
  a valid live price and usable image are omitted from rich-result markup.
  Release run `35858097426` passed prepare, test deployment, production
  approval, and both smoke checks. Production Worker version is
  `6b69958c-2b64-47e9-9c92-307b35494fda`. Google's post-deployment live test
  reports the URL available with all relevant enhancements, four valid Product
  snippets, and four valid Merchant listings. Remaining notices are
  non-critical optional fields; no identifiers, shipping terms, availability,
  or return policy were invented.

- Order idempotency and authoritative validation deployed to production
  (2026-09-22). Browser submissions now carry structured line items and one
  UUID; Apps Script stores `Request ID` and `Request Fingerprint`, returns the
  original reference for an exact replay, and rejects changed-payload reuse.
  Worker and locked Apps Script checks cover body size/type, contact fields,
  batch, current stock, per-order limits, prices, add-ons, delivery threshold
  and fee, pickup/address rules, totals, and Turnstile retry identity. Display
  strings and browser totals are not trusted. 68 tests, lint, production build,
  and diff whitespace checks pass. Apps Script web app version 29 and Worker
  `1e3d8918-7628-4633-9aa5-c02880c559de` are live. Production serves the new
  asset, `/api/menu` returned the 2026-09-26 batch with eight products, and an
  empty order was rejected with HTTP 400 before any Sheet write. No real order
  was created; first successful order will add the two identity columns.

- Vite/React public storefront.
- Google Sheets product and calendar administration.
- Apps Script order recording and menu snapshot publication.
- Cloudflare KV menu snapshot read model and edge caching.
- Production/test menu snapshot publication paths.
- WhatsApp reservation handoff.
- Optional Turnstile validation for order recording.
- Test-only stock checklist route.
- Repository context baseline created on 2026-08-27.

## In Progress

- 2026-12-12. SEC-001 security hardening prepared on current main: HTTPS, private menu redaction, signed stock access, order throttling and Turnstile hostname checks. Rebased onto current main 98423e4 to preserve the parallel delivery changes; 226 tests pass; lint/build pass. PR #51 is awaiting guarded release. See docs/security-review-2026-12-12.md.


- ADMIN-006 adds per-Saturday menu selection to the existing Calendar ledger and publishes it through the production checkout menu. Release verification in progress.

- Tiramisu product photo (2026-10-04): user-supplied JPEG converted to a
  1200x1600 WebP with metadata removed; original retained. Added the image fallback
  for the existing `tiramisu-swirl` product without changing prices or stock.
  User confirmed iPhone checkout works with popup blocking enabled and requested
  combined production release. Retaining guarded test/production workflow;
  legacy `test` Git branch is not the current deployed test release.

- Checkout guidance (2026-10-02), branch `fix/checkout-guidance`: replaced the
  second allergen overlay/countdown with an inline acknowledgement. Checkout
  explains its first missing step beside the button and focuses it when tapped;
  contact, menu, fulfilment, consent and security gates remain enforced.
  Local Chrome mock-only checks passed at desktop and 390x700 sizes: missing
  name/phone and invalid-phone guidance, allergen focus, acknowledged submission,
  repeat-click single submission and fresh consent on reopening. `window.open`
  was blocked in the disposable harness; no order API or Sheet writes occurred.
  Seven new unit/render tests pass (119 total). Physical iPhone Safari/Chrome,
  live Turnstile and deployed integration checks remain release gates.
  Test-only release completed 2026-10-04: PR #15, commit
  `0bc3c62bf926fdec5f60b3141160e441b4e5f783`, workflow run `37196292770`.
  Prepare, test deployment and smoke checks passed; production was skipped.
  No production deployment, Apps Script, Worker backend source or Sheet changes.

- Production order-save incident (2026-10-01): reproduced `insertCheckboxes()`
  rejection on the native typed Paid column before the Orders write. Patched
  writer passed a disposable copy of the real production table (reference,
  New status and boolean false verified; copy removed). 112 tests, lint and build
  pass. Includes sequence collision guard and cutoff-monitor correction.
  Production Apps Script v33 is live (source hash verified); isolated test v10
  saved/replayed one order without duplication. Production health returned no
  failures and boundary smoke passed. PR #14 contains the repair/post-mortem.
  Customer recovery still requires the original WhatsApp details; see
  docs/incidents/2026-10-01-order-save.md. No real production order was created.

- Referral post-launch checks: no real production referral order or paid edit
  was made for release verification. Inspect the first new Orders row for its
  `Paid?` checkbox, dropdowns and position outside the current Google Table;
  then compare the first qualifying paid order with its single ledger credit.
  Script writes create the checkbox, but do not expand Google Table membership.
  See `docs/referral-production-readiness.md`.

- Pickup-only referral MVP deployed to TEST only (2026-09-28): REF-001 fixes
  the test-first rules at Give S$5/get S$5, S$35 bakes minimum, automatic FIFO
  redemption, 90-day expiry, one reward per order, and credit creation only
  after the referred order is marked Paid. Apps Script remains authoritative
  and uses a private customer key plus append-only referral ledger. All 99
  tests, lint, build, generated-script parsing and diff checks pass. Test Apps
  Script version 2 and test Worker ebd2d883-aca2-4e01-a286-ca87436e88e0 are
  deployed. Live test orders proved code generation (`SG6EF332`) and a S$5
  friend discount (S$40 to S$35). Production is unchanged. Manual `Paid` edit
  and the resulting live FIFO redemption remain to complete the rehearsal.
  Operator feedback requires the normalized WhatsApp number in the referral
  registry and every ledger event. The copied Orders sheet uses a `Paid?`
  checkbox rather than `Status = Paid`; authority and reconciliation are being
  corrected to match that real operator workflow. Test version 3 reconciled the
  existing checked friend order and live FIFO redemption reduced S$35.50 to
  S$30.50. The pasted table extract also
  exposed that blank scripted checkbox cells inherit the Table's TRUE default;
  test version 4 now explicitly preserves Boolean false. Control order
  TEST-b76eb968-be87-4988-b6aa-f63a5c7b5e2d was recorded for visual checkbox
  confirmation. Referral registry and ledger now include normalized phone
  numbers. Screenshot evidence showed the Orders Table ending at row 43 while
  worksheet-wide metadata pushed new orders to rows 54-56; the writer is being
  corrected to use the first blank `Order no` row. Test Apps Script version 5
  is deployed and control order TEST-5684ecb7-769e-47e7-a5b6-f8750abcb569
  was accepted for row-44 verification. Referral-phone screenshots
  confirmed the field exists; new values are being forced to plain text so the
  visible `+65` prefix is retained. The row-44 screenshot confirmed normal
  Apps Script writes do not expand the copied Google Table or inherit its UX;
  the next test revision copies the preceding row's format and data validation
  so Status dropdowns and Paid checkboxes remain available. All 101 tests,
  lint, build, generated-script parsing and diff checks pass. Test Apps Script
  version 7 is active; control order
  TEST-d129a0e2-fc51-4da0-a8e7-03ad67410273 was written for row-45 UX
  confirmation. Production remains unchanged.

- Isolated test backend connected (2026-09-28): separate Apps Script deployment
  version 1 and dedicated test Worker entry use only the new test secret.
  Backend identity is verified before order writes; menu reads use isolated KV
  keys, with the legacy production publish endpoint acknowledged but ignored.
  One labelled dummy order TEST-ef93c53e-3091-422b-8f0a-1ac2dbd258f4 saved;
  exact replay returned the same reference and duplicate=true. Test stock moved
  by one, proving background test-only menu publication. Production smoke checks
  pass. Test receipt suppresses real WhatsApp links. Manual edit-trigger setup
  remains for the user; referral implementation and Git publication outstanding.
  Final test Worker a1daa335-33c6-4152-9daa-287d9af52659; all 96 tests,
  lint/build/diff checks and live test smoke pass (200, 8 products, invalid 400).

- Separate test Apps Script preparation (2026-09-28): `.clasp.test.json`
  identifies the user's copied project. Generated test variant prefixes custom
  functions, restricts Sheet/network targets, disables email and order writes,
  and uses a separate secret property. 88 tests, lint/build and diff checks pass.
  Copied remote source matched production baseline and was backed up before
  uploading the isolated editor source; no web-app deployment was created.
  User's execution screenshot confirms isolation check completed. User approved
  retaining copied records: no sanitization will be performed. New test order
  references use TEST-prefixed UUIDs. Read-only TEST_inspectSetup reports only
  setup flags and trigger names. Secrets, trigger inspection and Worker cutover
  remain outstanding; production code/configuration unchanged. Referral
  processing is not implemented; historical records must be excluded when built.

- Receipt Bun Bounce link (2026-09-28): added a new-tab game link gated on a
  saved order reference and the customer's WhatsApp click, retaining the
  hostname game gate and honest awaiting-confirmation copy. All 84 tests,
  lint, build and diff checks pass, including rendered receipt gates and
  new-tab link attributes. Deployed TEST ONLY as
  e9d74008-c9e0-4bee-a751-912b31d42483. Test/local-only `/receipt-preview`
  provides a demo receipt and intercepts the WhatsApp click without sending
  messages or creating orders. Production unchanged. Interactive browser
  verification unavailable in this session; user preview ready.

- Delivery fee increase to S$15 (2026-09-27): updated shared storefront/Worker
  policy, FAQ, and Apps Script validation. S$30 food minimum and free pickup
  unchanged. All 83 tests, lint, production build and diff checks pass,
  including S$35 + S$15 = S$50 and rejection of the former delivery total.
  Production release completed 2026-09-28 (run 36301300247); matching Apps
  Script version 31 activated. Live storefront asset confirms S$15; production
  smoke checks pass (homepage 200, 8 menu products, invalid order 400).
  No successful real customer order was created during verification.

- Guarded release automation (2026-09-23): local implementation now includes
  PR/main CI, exact-commit test and production workflows, immutable/checksummed
  build artifacts, GitHub environment approval gates, post-deploy smoke checks,
  deployment evidence, an exact-version rollback workflow, and a clean-tree
  local production guard. 78 tests, lint, production build, diff checks, YAML
  parsing, checksum-verified `actionlint`, and live non-writing smoke checks on
  both production and test pass. The local guard also refused missing
  confirmation and the current dirty tree as designed. Commit `4d7fb25` is on
  `main`; CI passed. GitHub `test` and `production` environments exist,
  production requires `jaymaa-creator` approval and only accepts `main`, and
  protected `main` requires a pull request plus the `verify` check. Cloudflare's
  legacy Git integration was disconnected after it auto-deployed commit
  `4f8c143` as Worker version `615d4acf-f572-400b-bf8f-d1e0d95e8d7a`;
  production remained
  healthy afterward (homepage 200, eight menu products, invalid order 400).
  A non-expiring account API token has Individual Workers Editor for
  `swirl-girl` and `test-swirl-girl`, plus account-wide legacy Workers Scripts
  Read because Wrangler queries the account Workers subdomain after upload;
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are stored in both GitHub
  environments. Test-only release run `35838781360` passed end to end for exact
  commit `4d7fb259017b229d6f318773f96f1fb0bba119ba`, producing test deployment
  `b36fe167-2407-4222-a6fb-1102d580a196`; the production job was skipped. Live
  follow-up smoke checks passed on test (homepage 200, eight menu products,
  invalid order 403) and production (homepage 200, eight menu products, invalid
  order 400). Controlled production rehearsal run `35840585138` deployed the
  same artifact as deployment `fc4b1209-bab4-4722-93ae-8943f5a098bf` / Worker
  version `7ee780d4-422c-48db-8015-ac4b3e0978ce`; its immediate GitHub-runner
  smoke check received one HTTP 403, although independent live checks passed.
  The smoke client now retries transient 403, 408, 425, 429, and 5xx responses;
  corrected production rehearsal run `35841919055` then passed end to end for
  exact commit `15163543dae9a1cb3a7a8e49e217a2b542c9fa92` and Apps Script
  version 30. It produced production deployment
  `e24c93c1-92b1-4258-b938-d056cce14641` / Worker version
  `625d0e44-cd5c-4805-85fa-5e4809859ad0`; both workflow and independent live
  smoke checks passed (homepage 200, eight menu products, invalid order 400).

- Production email monitoring for `jaemcd95@gmail.com`: implementation deployed
  as Apps Script version 30 and Worker
  `48251ceb-ba29-430b-85ac-589ea5cdef1b`. It includes 15-minute homepage and
  live-menu-versus-Sheet checks, oversell detection, durable Worker failure
  events, deduplicated alerts, and recovery notifications. 74 tests, lint,
  build, and diff checks pass; live menu is healthy and `/api/monitor` rejects
  unauthenticated access. `setupProductionMonitoring` was manually authorized
  on 2026-09-23; its confirmation email reached `jaemcd95@gmail.com`, reports a
  15-minute schedule, and recorded the initial result as healthy. A deliberately
  induced failure/recovery alert has not been live-tested.

- Coffee queue now uses dedicated side-profile phone users, all facing the
  shop, in one line. All 18 have phones; skin palette retained. Lint/build pass,
  live test DOM and screenshot verified; production serves same verified build.
  Test: 9f3eae4a-4922-42ca-b001-055457def819.
  Production: 0bccfe6d-2b09-468a-a154-f7ac3c41e440.

- User approved production rollout of collectible expansion. Coffee queue now
  18 people in one line, extending left ~3 house widths, drawn after facades
  so neighbouring buildings do not cover it. Album preview includes full queue.
  Test: 8619fe83-12e9-4f23-be3a-03a352296b5a.
  Production: feb3405e-afc0-40db-ae63-d942c6334b68.
  54 tests, lint/build pass. Live test queue geometry verified; production
  390/1440px restart/album/reduced-motion/layout checks pass. No order writes.

- Collection now unlocks when a full scene footprint is on screen (including
  the crash frame), not when it passes the bun. Updated copy; 54 tests and lint
  pass. Lounge tested with an isolated live-browser fixture ahead of bun.
  Crowd skin palette now light/golden/medium/deep, matching face/arms/legs;
  four distinct coffee-queue tones verified in live test DOM.
  Latest test-only deployment: d8e52b24-db54-4c7d-b394-cffa36edfb0b.
  Production unchanged.

- Bun Bounce collectible expansion deployed TEST ONLY (2026-09-15):
  3e29d102-6db3-48fe-b6e1-37bdb55df48b. 15 collectibles: four dog coats,
  KTV/Pub/Lounge with three crowd/neon options, Viral Coffee queue, contiguous
  Banh Mi/Pho/Saigon/Little Hanoi row, ornate heritage houses/photographers,
  double-width black Motorbike Bar/two cruisers, Swirl Girl HQ/logo character.
  Thresholds: dog/night 30, coffee 40, Vietnamese 50, heritage 60, bikes 80,
  HQ 100. Encounters every 10 points from 30; eligibility is not a guaranteed
  appearance. Collect by passing a scene; album saved browser-local under
  bun-bounce-collection-v1. Shared/global scoreboard is still not implemented.
  Score-banded Singlish messages and explicit Try again restart (including
  blocking Space on a focused retry button). Neon gently cycles and respects
  reduced motion. Memoized building artwork avoids rebuilding it each frame.
  53 tests, lint/build pass. Local simulated encounter verifies real collection
  flow; local and live-test browser checks at 390/1440px verify restart guard,
  pause, album reload, reduced motion and layout. Artwork screenshots inspected.
  Browser checks: /private/tmp/bun-expansion-check.mjs (ephemeral QA script).
  Production still serves assets/index-OHCrnw8o.js; no prod writes/deployment.

- Joo Chiat Road edition on both sites: updated intro/tagline and street sign;
  special shops at 30 points then every 10 (random type). All 45 tests,
  lint/build pass; live mobile heading, sign and start checked on both.
  Test: 3948c938-c880-4178-aaaa-9d7e461b1387.
  Production: 5ae05d34-9a41-4756-ba11-2c7e92445747.

- Bun Bounce approved for production and enabled on swirlgirl.sg/www.
  Production deployment: 2e7e082b-a148-4abe-ad9b-3dfb54471c76. Build/lint pass;
  live mobile homepage link opens /minigame in a new tab, start/restart work,
  opaque square and black outline verified. Includes score-based shops.
  Test retains the same game behavior. Global leaderboard remains unimplemented.

- Score-based shops supersede per-building randomness: first at 30 points,
  then random inclusive 13-40 point intervals; random KTV/dog grooming selection.
  Assigned to next off-screen house and pruned after passing. Thin black bun
  square outline included. 45 tests, lint/build pass. Test-only deployed:
  f5c0c819-43c1-4961-b2c8-2f565158911a. Milestones unit-tested; no live
  30-point playthrough performed. Global initials leaderboard still unimplemented.

- Game swirl square now opaque warm gold (#f4d59d), scoped to .flight-bun;
  shared loaders unchanged, no circular backing. Test deployed:
  a47ab68d-f9e2-4460-8263-f3fb5307edff. Build passed and live SVG opacity=1
  verified. Production unchanged.

- Removed the game bun's circular background, radius and shadow, retaining
  the shared SVG square/swirl unchanged. Test-only deployment:
  2cba105e-3061-4fe4-947b-7496ef2bb36d. Build passed; live computed styles
  verify transparent backing, no shadow, and retained square. Production unchanged.

- Special scenery frequency changed to every 30 buildings (KTV 30, grooming
  60, alternating). Focused tests and build pass. Test deployed:
  f90cea9f-35bd-454a-93b3-7036c2e65791. Includes red neon KTV, smoking figure,
  two-line Dog Grooming sign and redrawn paw; milestone artwork screenshots
  inspected from preceding test deployment. Production unchanged.

- Bun Bounce scenery milestones: scrolling row at 35 units/sec; every 100th
  building alternates KTV / dog grooming (100/200/300/400 tested). Six buildings
  rendered at a time, no accumulating scenery nodes. All 44 tests, lint/build
  pass. Test deployment: 579bb163-081a-4aca-a123-b9ba86bacb80. Live mobile
  scrolling verified; milestone cadence verified with unit tests, not a full
  100-building playthrough. Production unchanged.

- Bun Bounce refinements (2026-09-10): renamed UI, increased flap velocity
  from -300 to -360, and added pastel Peranakan shophouse SVG scenery behind
  obstacles. Test-only deployment: 1f9109ff-9f67-40f8-be25-8508b5fd9bf0.
  Lint/build pass; live mobile title, five houses and start verified. Existing
  best-score storage retained. Global leaderboard is proposed, not implemented.

- Weekly-special layout deployed to production (714402c1-b70d-478c-b3c6-77f30923d166)
  and test (262d4bd8-7d4a-4746-a42e-6f05bd2afd46). Live production first card
  verified as Milo special (2026-09-10).
- Swirl Flight mini-game added below Privacy, opens /minigame in a new tab.
  Lazy-loaded, test/local hostname gated; existing CinnamonLoader is the bird.
  Tap/click/Space/up controls, obstacles, scoring, local best, restart and
  visibility pause. Deployed TEST ONLY: 0bc5596c-0d0d-43f7-b1a5-ec72a3187ca5.
  All 43 tests, lint/build pass; live 390/1440px checks pass for new-tab launch,
  controls, collision and restart. Mobile screenshot inspected. Production
  has no game link. No order writes. Cache-refresh redesign remains pending.

- Weekly special presentation (2026-09-10): replaced the thumbnail banner and
  duplicate listing with one full product card first in the menu. Desktop uses
  a full-row image/details feature; mobile retains the full-width 4:3 image.
  Description, pricing, allergens and quantity controls retained. Local browser
  checks at 390/1440px confirm one listing and working basket selection;
  screenshots inspected. All 41 tests, lint and build pass. Not deployed.

- Cancellation audit (2026-09-10): added isolated Apps Script tests for exact
  multi-product quantity restoration, matching-bake isolation, repeated refresh,
  reinstatement, both availability environments, and Orders edit scheduling.
  All 41 tests and lint pass. No real orders changed and no deployment made
  for this audit; live cancellation-to-publication remains untested. Restoring
  the performance cache with reliable publication invalidation remains pending.

- Stock freshness fix (2026-09-10): production KV has 5 cinnamon-roll boxes
  sold but edge cache still served 6. Removing the extra 15-minute menu/stock
  cache for published snapshots completed. All 39 tests, lint, and build pass.
  Test deployed: 34005723-dd6a-4a63-80d0-81ec34f131aa.
  Production deployed: b5d1513c-7a12-407c-9f28-eb25a5167502.
  Live mobile browser checks on both hosts show 19 September, 5 boxes sold,
  1 remaining, and an enabled 1-box selector without a sold-out badge.
  Static assets unchanged; no order writes or Sheet changes. KV propagation
  remains eventually consistent; published reads no longer use the edge cache.

- Receipt waiting message now has a 96px swirl on each side with centred,
  wrapping text (2026-09-09). Deployed to test
  (9d8faa7e-a6e2-4791-a188-322f90579aa6) and production
  (16fb4f0b-0f83-4f8c-aa24-82eda9515d36). Both live homepages, JS and CSS
  verified; production passed after a propagation recheck.

- Receipt swirl resized from 32px to 96px (2026-09-09). Build passes; deployed
  to test (7d4f13df-6c63-4f78-aa49-291de1f2855f) and production
  (1b720dd4-7c6e-4fb3-83f2-374514527ef2). Both live homepages and JS assets
  verified to serve index-D7KXsCUP.js.

- Receipt loading indicator (2026-09-09): reuse the cinnamon swirl while the
  WhatsApp link is pending. All 38 tests, lint, and build pass. Deployed to test
  only: f74dca51-3edf-4af0-bee3-f3a5173688a8. Live homepage and updated JS return
  HTTP 200. User approved the test appearance, then approved production.
  Production deployed: b2384bfc-2f24-4800-8ccf-33d3eb12e62d; swirlgirl.sg serves
  the same index-BuRSZVrp.js build (homepage and asset HTTP 200).

- Order latency and receipt fixes completed 2026-09-08: background stock refresh
  with a scheduled backup, immediate receipt, eight-second fallback, cleared
  basket, session receipt recovery, and late-reference updates without retries.
  Verified 38 tests, lint/build, and intercepted slow/error browser flows locally
  and on both deployed sites. No real test orders were submitted.
  Apps Script web app updated to version 28 (not just an editor-source push).
  Production: e172cce7-4bc6-43ed-8402-4ccf1ed16fc0.
  Test: 8fbb11e9-75b4-4ca9-bc12-36c501540098.

- Storefront fixes completed 2026-09-08: exact currency, basket browsing,
  full-screen mobile order form, reference-first WhatsApp link, live bake dates,
  and sticker removal. Allergen acknowledgement and countdown retained.
  Verified 29 unit tests, lint/build, and browser success/failure flows on both
  deployments using intercepted API responses (no real orders created).
  Production: a214e9a6-72a8-49ab-b745-c6d140594002.
  Test: 462ba99e-754c-4fba-a8b0-c24fe4b14fc3.

- `PAY-001`: Current order lifecycle and payment-readiness baseline drafted for
  review.

## Next

1. Review and approve `PAY-001-current-order-lifecycle.md`.
2. Decide the payment provider, payment-confirmation source, and reconciliation
   model before QR or checkout work.
3. Confirm whether email should be required at checkout and what content the
   automatic email should contain.

## Deferred Payment Units

- `PAY-001`: Current order lifecycle and data model.
- `PAY-002`: Payment creation or PayNow QR design.
- `PAY-003`: Persistent payment status model.
- `PAY-004`: Checkout payment UI.
- `PAY-005`: Payment notification ingestion.
- `PAY-006`: Reconciliation endpoint and ambiguity handling.
- `PAY-007`: End-to-end confirmation flow.

## Decisions Recorded

- Google Sheets remains the operational control surface.
- Customer menu reads use Cloudflare KV snapshots instead of direct Sheets
  requests.
- Existing reservation flow uses WhatsApp plus Google Sheets order recording.
- Automated payment confirmation is not implemented or approved yet.

Final test Worker: `de6b3baa-37e5-4a33-bed0-f6d3916c1a66` (Apps Script v19).
