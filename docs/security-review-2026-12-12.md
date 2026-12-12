# Security review — 12 December 2026

## Verified live before changes

- **High: insecure HTTP storefront.** Both `http://swirlgirl.sg/` and `http://www.swirlgirl.sg/` returned 200 HTML rather than redirecting. HTTPS pages lacked HSTS. An on-path attacker can replace an initial HTTP page. Fix: redirect before handlers and assets, then send HSTS on HTTPS. Both Worker asset configurations now route through the security wrapper.
- **Medium: internal shopping-list disclosure.** Anonymous `GET https://swirlgirl.sg/api/menu?batch=2026-12-12` returned 23 internal ingredient entries and one warning, although production `/api/stock` returned 404. Fix: retain the public response shape with an empty shopping object. Signed admin reads retain the full internal snapshot. Also redact anonymous Apps Script `doGet`; authenticated internal publication remains unchanged.
- **Medium: no configured application bot verification.** The production secret-name inventory contained no `TURNSTILE_SECRET_KEY`. Code accepted locally mocked orders with no token when that binding was absent. Origin headers can be forged by non-browser clients. Fix included here: separate production/test rate-limit bindings, ten order attempts per IP per minute per Cloudflare location. Required limiter outages fail closed. Configured Turnstile verification now checks hostname as well as action/success. A distributed bot can still evade per-IP throttling; actual Turnstile setup remains outstanding.
- **Low: missing browser hardening headers.** Sampled home/payment responses lacked framing restrictions and nosniff. Fix: deny framing, forbid objects and foreign base URLs, add nosniff and a default referrer policy while preserving the payment page's stronger no-referrer policy. This is a limited CSP, not a complete script-source allowlist.
- Public admin page/session/report routes redirected to Cloudflare Access. Direct production Worker alias rejected unsigned sessions with 401. No admin bypass was demonstrated.
- Isolated test menu and stock returned 503 before any changes. This pre-existing test-environment failure prevents treating a failed test smoke as a regression without investigation.

## Additional local findings and remaining work

- Referral credit selection uses a customer-provided phone number as identity in both legacy Apps Script and D1 checkout. Local fixtures selected an existing customer's credit without proof of number ownership. An attacker who knows the phone number could reserve that credit. No live customer credit was touched. Resolution requires an ownership check or changing automatic redemption to an operator-confirmed workflow; do not describe phone hashing as authentication.
- Fixed pre-authentication body-size exposure: all entry points now bound streamed order bodies to 16 KB, payment resolution to 20 KB, and menu publication to 1 MiB before parsing, including the production wrapper.
- npm's live audit reported 22 affected dependency package entries (1 critical, 15 high, 4 moderate, 2 low), concentrated in development/build tooling. The critical cross-spawn advisory is Windows-specific; it is not proof of a remotely exploitable production storefront. Review and update in isolation. An offline production-only audit returned zero; that is not a fresh production-only registry assessment.

## Verification

- Release base refreshed to `98423e45a03734ffad9292b06a0ba413c2f2cc97` to retain the parallel Lalamove and delivery-unit work. Security work prepared in an isolated copy, rather than releasing the older dirty primary checkout.
- 226 Node tests passed after the security changes, including new redirect, header, private-data, forged-session, hostname and limiter tests.
- Lint: no errors; existing SwirlGame hook warning remains. Vite build passed. Wrangler production dry-run recognized the separate rate-limit binding.
- Live assessment used low-volume public reads only. Local order, verifier and referral reproductions used mocked services. No live order, payment, customer edit or message was created.
- Local changes and test results do not establish a live fix. Deployment and post-release live checks must be recorded separately.

## Release considerations

The legacy test stock API now requires the same signed admin identity as the admin tools. This intentionally replaces its browser-only password as an access boundary. Public menu shopping fields remain present but empty. New redirects preserve paths and query strings. Rate limits are approximate per-location controls, not a distributed bot-proof guarantee; see [Cloudflare's rate-limit binding documentation](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

Apps Script and Worker changes need coordinated releases to close both public shopping-list paths. Deploy only the isolated committed patch through the guarded release workflow. Roll back Worker code/config together if required; no business data migration is part of this patch.
