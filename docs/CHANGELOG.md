# camOS changelog

## 0.1.0-beta.2 — 2026-12-14

- Reworked the authenticated workspace shell with a collapsible desktop sidebar, a five-slot bottom mobile dock (four direct workspaces plus the Index drawer), safe-area-aware sizing, and sticky translucent global search chrome.
- Kept primary Save actions reachable in the lower mobile action zone with sticky, glass-backed controls inside existing editing panels; preserved the owner lock, routes, workspace information architecture and keyboard command palette.
- Added source-side CI so the exact canonical commit must pass release metadata, dependency audit, typecheck, lint, tests and build before source-to-mirror synchronization. Kept the Classic4440 → ClassicBrandCo direction and `CLASSIC4440_CAMOS_SYNC_PAT` credential unchanged.
- Corrected the System Map's CamStudio source/mirror row and documented the independently verified CamOS, NoteLab and CamStudio repository mappings.
- Restored the Cloudflare `Cam` account's `camos` Workers Build to the canonical `Classic4440/camOS:main` gated release command and `npx wrangler deploy`; verified the configuration and trigger readback. The correction itself did not deploy a new version.
- Updated Better Auth to `~1.7.30` and Zod to `^4.6.6`; the non-forced lockfile refresh resolved Better Auth `1.7.30`, Zod `4.6.7` and Seroval `1.9.4`. The production dependency audit passed in Actions run `49231760526`.
- Migrated the generic OAuth client/server calls to Better Auth 1.7's standard social sign-in APIs and updated the local callback path to `/api/auth/callback/:providerId`. The shared preview broker's external callback allowlist still requires live verification; run an OAuth smoke test after deployment. Branch validation run `49232878752` passed release check, production audit, typecheck, lint, all tests and production build; canonical main CI will repeat these gates after merge.


## 2026-12-14 — CamOS sync secret naming standardization

- Standardized the source-to-mirror GitHub Actions secret reference to `CLASSIC4440_CAMOS_SYNC_PAT` across the sync workflow, repository instructions, system map, delivery policy, release standard and README. The workflow guard, destination, fast-forward-only protection and mirror CI behavior remain unchanged.


## 2026-12-13 — Dual-account source sync and mirror CI

- Established `Classic4440/camOS:main` as the canonical source and `ClassicBrandCo/camOS:main` as the CI execution mirror.
- Added a guarded source-to-mirror workflow using the `CLASSIC4440_CAMOS_SYNC_PAT` Actions secret; sync is fast-forward-only and fails closed on destination divergence.
- Added mirror-only CI validation using scripts present in the canonical `package.json`; docs-only changes sync but are excluded from full validation.
- Updated repository instructions, system map, README and engineering delivery policy. No application runtime files or version metadata changed; production deployment is not implied by the mirror sync or CI result.

## 2026-12-13 — Mandatory Apple-inspired ecosystem UX standard

- Expanded docs/UI_UX_GUIDELINES.md into the mandatory cross-product implementation standard for camOS, CamStudio, NoteLab, LANES and camleinad.
- Defined mobile primary-action placement in the bottom 50–60% of the usable screen, secondary-only top corners, 44 × 44 pt native / 44 × 44 CSS px web hit targets, and bottom navigation capped at five primary destinations.
- Required collapsible left sidebars on desktop/tablet and sticky DAW transport, Save and Global Search controls, with content scrolling underneath translucent chrome.
- Formalized Liquid Glass materials, adaptive borders/shadows, xl/2xl radii, purposeful motion, reduced-motion support, responsive behavior and accessibility checks.
- Updated docs/SYSTEM_MAP.md to mark the guideline mandatory and summarize the cross-ecosystem enforcement baseline. Documentation-only; no application version increment or production deployment required.

## 2026-12-13 — Ecosystem system map and UI/UX standard

- Added docs/SYSTEM_MAP.md as the central cross-project map, including the permanent NoteLab name, source repository, deployment mirror and production Worker URL.
- Added docs/UI_UX_GUIDELINES.md as the shared mobile reachability, desktop layout, visual language and accessibility baseline for camOS and the connected CAM applications.
- Updated the README developer map to link the central system map and shared UI/UX standard. Documentation-only change; application version and production deployment unchanged.


## 0.1.0-beta.1 — 2026-12-12

- Updated the Lab project catalogue to identify NoteLab's permanent source repository (`ClassicBrandCo/NoteLab`) and deployment mirror (`Classic4440/NoteLab`).
- Added safe migration baselines so untouched saved NoteLab2/legacy analyzer catalogue entries refresh to the current NoteLab details while owner-edited entries remain unchanged.
- Configured the main-only Cloudflare Workers Build with previews disabled to validate release metadata, run release metadata validation, a high-severity production dependency audit, typecheck, lint and tests, then execute the production build/deploy; removed the duplicate GitHub release workflow to conserve Actions usage.
- Verification state: Cloudflare validation build and production deployment are NOT RUN.
