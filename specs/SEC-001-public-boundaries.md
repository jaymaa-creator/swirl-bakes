# SEC-001: Harden public website boundaries

Scope: redirect public HTTP to HTTPS; apply browser hardening headers; hide internal shopping details from anonymous menu responses, including Apps Script; require verified admin access for legacy test stock; enforce configured Turnstile hostname; throttle order attempts separately per environment.

Acceptance criteria:

- HTTP requests redirect before business handlers, preserving URL path/query; local development works.
- HTML/API responses deny framing, prevent MIME sniffing and use HTTPS HSTS; payment no-referrer is retained.
- Anonymous menus keep their API shape with empty shopping details; signed admin stock remains available.
- Forged/missing stock assertions fail server verification.
- Turnstile tokens for another hostname fail before order writes.
- Production/test have distinct limit namespaces; excess orders return 429/Retry-After; required limiter failure returns 503 before business writes; nested handlers count once.
- Streamed public API bodies are bounded before JSON parsing or backend access.
- Relevant regression tests, lint, build and deployment dry-run pass.

No order/payment status writes, data migrations, framework changes, automatic payment confirmation, or referral rule changes. Existing anonymous ingredient access and browser-password-only stock access are intentionally removed. Rollback restores code/config together. See the dated security review for evidence and outstanding findings.
