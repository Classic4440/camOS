# camOS changelog

## 0.1.0-beta.1 — 2026-12-12

- Updated the Lab project catalogue to identify NoteLab's permanent source repository (`ClassicBrandCo/NoteLab`) and deployment mirror (`Classic4440/NoteLab`).
- Added safe migration baselines so untouched saved NoteLab2/legacy analyzer catalogue entries refresh to the current NoteLab details while owner-edited entries remain unchanged.
- Configured the main-only Cloudflare Workers Build to run typecheck, lint and tests before the production build/deploy; documented marker-gated release metadata and account ownership.
- Verification state: metadata gate not yet run; branch preflight and production deployment are NOT RUN.
