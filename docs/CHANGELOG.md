# camOS changelog

## 0.1.0-beta.1 — 2026-12-12

- Updated the Lab project catalogue to identify NoteLab's permanent source repository (`ClassicBrandCo/NoteLab`) and deployment mirror (`Classic4440/NoteLab`).
- Added safe migration baselines so untouched saved NoteLab2/legacy analyzer catalogue entries refresh to the current NoteLab details while owner-edited entries remain unchanged.
- Configured the main-only Cloudflare Workers Build with previews disabled to validate release metadata, run release metadata validation, a high-severity production dependency audit, typecheck, lint and tests, then execute the production build/deploy; removed the duplicate GitHub release workflow to conserve Actions usage.
- Verification state: Cloudflare validation build and production deployment are NOT RUN.
