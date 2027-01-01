# Release readiness — 2026-10-03

The code is prepared for a production release. The final brand/domain decision
and publication remain separate: “Shitsumon Kotae” is a naming direction, not
a confirmed or registered hostname. No production deployment was performed.

## What changed

- Preserved the existing visual identity and illustrations; refined public-page
  typography, spacing, readable prompt chips, navigation, and call-to-action layout.
- Added phone search, simplified category grouping, improved contrast and touch
  targets, and prevented saved buttons from covering topic titles on phones.
- Added native dialogs for filters, mobile topic details, and guided practice,
  including Escape dismissal, background isolation, and focus restoration.
- Added localized private-note and vocabulary-save labels, accessible selection
  states, and a public skip-to-content link.
- Shortened the mobile teacher topic picker and kept its step labels visible.
- Fixed paused-room helper text inheriting the large question typography.
- Updated vulnerable development dependencies, including Vitest 4.1.11.

## Measured performance

| Metric | Before | After |
| --- | ---: | ---: |
| Offline installation files | 232 | 44 |
| Offline installation bytes | 4.85 MB | about 1.77 MB |
| All JavaScript, gzip | 202.4 KiB | about 198 KiB |
| Initial app JavaScript, gzip | 69.1 KiB | 69.1 KiB |

The offline installation is approximately 64% smaller. Public curriculum HTML
and its separate illustrations no longer download when installing the app.
The app shell, route bundles, atlas artwork, readings, icons, and audio remain
available offline. A new 2.5 MiB precache budget prevents regressions, and the
initial-JavaScript budget now includes modulepreloads.

These are built artifact measurements, not field Core Web Vitals or a classroom
load-capacity claim.

## Verification

- Full `npm run check`: secret scan, ESLint, 31 tests, TypeScript/build, SEO,
  performance budgets, Worker types/configuration, and Worker integration tests.
- Full `npm audit`: zero known vulnerabilities at the time of this review.
- `wrangler deploy --dry-run`: Cloudflare packaging and bindings verified.
- Local Cloudflare smoke test: public/app routing, localized pages, canonical
  metadata, sitemap, robots, security headers, and genuine 404 responses pass.
  The smoke run used a temporary localhost canonical build.
- Browser checks: desktop and mobile public/learner layouts, mobile search and
  empty state, filter Escape dismissal and return focus, mobile topic details,
  nested conversation mode, question navigation, all three setup steps, mobile
  teacher setup, and localized interface labels.

The final default build intentionally uses the existing `.example` fallback.
The deployment preflight rejects that fallback rather than publishing invalid
canonical URLs.

## Publishing

1. Confirm the final product name and an owned HTTPS domain (or workers.dev origin).
2. Set `PUBLIC_SITE_URL` to that exact origin and authenticate Cloudflare.
3. Run `npm run deploy`; it performs the domain preflight and complete release gate.
4. Run `npm run smoke:deployment -- https://YOUR-CONFIRMED-DOMAIN` after publishing.
5. Verify a teacher and student can join the same live room from separate devices.

See [DEPLOYMENT.md](DEPLOYMENT.md) for domain setup, CI secrets, and rollback.

## Optional design-tool maintenance

Impeccable reported legacy product-document metadata; its `init` workflow can
refresh that record separately. A newer Impeccable (v4.5.0) is available; updating
with `npx impeccable update` is optional and was not part of this release.
