# camOS changelog

## 0.1.0-beta.1 — 2026-12-12

- Updated the Lab project catalogue to identify NoteLab's permanent source repository (\`ClassicBrandCo/NoteLab\`) and deployment mirror (\`Classic4440/NoteLab\`).
- Added safe migration baselines so untouched saved NoteLab2/legacy analyzer catalogue entries refresh to the current NoteLab details while owner-edited entries remain unchanged.
- Added the cross-project batched CI delivery and audit policy, clarified Cloudflare account ownership, and made the release metadata workflow manual-only.
- Verification state: changes are staged on \`ops/ci-batch-policy\`; full CI and production deployment are NOT RUN.
