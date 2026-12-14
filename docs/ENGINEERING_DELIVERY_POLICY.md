# CAM ecosystem engineering delivery and audit policy

**Owner desk:** `Classic4440/camOS` → https://camos.uwon.workers.dev  
**Lab catalogue:** `src/lib/camos/catalogue.ts` (route `/lab`)  
**Cloudflare account:** `Cam`  
**Last reviewed:** 2026-12-12

## 1. Purpose

This policy governs engineers and AI coding agents working across camOS and the connected CAM applications. It prevents incomplete file pushes from repeatedly launching CI, keeps production mirrors on the last verified revision, and gives auditors a traceable source → validation → mirror → Cloudflare chain.

A release is a complete, reviewed collection of related files—not one file, one tiny correction or an arbitrary number of commits.

## 2. Batch work without triggering builds

- Work on one task branch (for example, `work/notelab-ci-policy` or `work/camos-lab-catalogue`).
- Developers and AI agents may commit and push incremental corrections to that branch while assembling the complete file collection.
- Working-branch pushes and pull-request updates must not trigger the expensive release workflow. Unmarked main pushes and docs-only pushes must not run release jobs.
- Do not create a new branch or CI run for every file. Do not push incomplete collections to a deployment mirror.
- There is no arbitrary minimum number of pushes, commits or files. The readiness condition is semantic: every required implementation file, test, doc, version, changelog and lockfile update is present.
- Review the complete diff, then squash-merge the finished collection to the canonical source `main`.
- NoteLab: put `[ci-ready]` in the one final squash-merge commit title on source `main`; this triggers its single full GitHub CI run. The sync workflow then promotes only that exact successful SHA.
- camOS: `Classic4440/camOS:main` is canonical. After a reviewed squash merge, `sync-to-classicbrandco.yml` uses the source secret `CLASSIC4440_CAMOS_SYNC_PAT` to fast-forward `ClassicBrandCo/camOS:main`; the mirror-side `ci.yml` performs validation. The sync is non-force and stops if mirror history diverges. Cloudflare deployment is verified separately.

The explicit NoteLab commit marker and camOS source-main-to-mirror sync—not a file count or each incremental push—are the readiness controls. camOS mirror CI and Cloudflare deployment remain separate downstream gates.

## 3. NoteLab source, mirror and production chain

| Layer | Canonical identity | Responsibility |
|---|---|---|
| Source repository | `ClassicBrandCo/NoteLab` (private) | Source code, docs, versioning and release CI |
| Deployment mirror | `Classic4440/NoteLab` (private) | Receives only the exact CI-approved source SHA |
| Cloudflare account | `Cam` | Account containing the production NoteLab Worker |
| Worker | `notelab` | Production origin https://notelab.uwon.workers.dev |

NoteLab release sequence:

1. Batch work on a working branch; branch pushes and PR updates do not start full CI.
2. Squash-merge the complete collection to `ClassicBrandCo/NoteLab:main`.
3. Make the one squash-merge commit to source `main` with `[ci-ready]` in its title. This starts the single full CI run.
4. CI checks release metadata, `npm ci`, TypeScript, lint, unit tests, production build, Chromium and Firefox browser checks, and the production dependency audit.
5. Only successful completion of that exact CI run triggers `sync-to-classic4440.yml`. It verifies the sync token identity and destination push permission, transfers the exact SHA, and refuses non-fast-forward updates.
6. The mirror hand-off is followed by Cloudflare deployment and `verify-cloudflare-live.yml`.
7. The release is complete only when the live Worker reports the expected version, source commit, branch, non-empty build ID, required assets and API readiness.

A source CI pass is not a deployment. A mirror push is not a deployment. Cloudflare deployment metadata and live exact-source verification are mandatory evidence.

## 4. camOS dual-account source, mirror and CI/CD

| Layer | Canonical identity | Responsibility |
|---|---|---|
| Source of truth | `Classic4440/camOS:main` | All code, documentation, workflow and release changes originate here. |
| CI execution mirror | `ClassicBrandCo/camOS:main` | Receives the exact canonical source commit and runs mirror-side GitHub Actions validation. |
| Sync credential | Source Actions secret `CLASSIC4440_CAMOS_SYNC_PAT` | Grants the source sync workflow push access to the mirror. The value must never appear in files, logs or chat. |
| Production | Cloudflare Worker `camos` | Deployment is a separate stage; verify the configured repository/account and live deployment identity independently. |

CamOS delivery sequence:

1. Accumulate the complete related collection on one `work/**` or `ops/**` branch. Do not sync working branches or partial changes.
2. Review the complete diff and squash-merge once to `Classic4440/camOS:main`.
3. `.github/workflows/source-ci.yml` runs on the canonical source repository and validates the exact main commit: release metadata, `npm ci`, high-severity production dependency audit, TypeScript, lint, tests and production build. A failed or cancelled source CI run must not sync.
4. Only a successful source CI `workflow_run` may promote its exact `head_sha`. `.github/workflows/sync-to-classicbrandco.yml` reads `CLASSIC4440_CAMOS_SYNC_PAT` from the source repository and fast-forwards `ClassicBrandCo/camOS:main`. Documentation-only pushes may sync directly because they do not alter shipped code; mixed/code pushes wait for source CI.
5. Sync is non-force. It checks that mirror `main` is an ancestor of the tested source SHA; divergence, missing credentials, or insufficient permissions fail closed. Never resolve a failed sync with `--force`.
6. Mirror-side `.github/workflows/ci.yml` validates the transferred commit in `ClassicBrandCo/camOS`. This is a downstream mirror integrity gate, not a substitute for the source CI gate.
7. Cloudflare Workers Builds is independently gated and verified. Its configured source is `Classic4440/camOS:main`; its own build command must pass release check, audit, typecheck, lint, tests and build before `npx wrangler deploy`. Verify the Worker, build ID, deployed SHA and live version separately.

The canonical source remains authoritative. A source CI pass is not a mirror sync; a mirror sync is not a mirror CI pass; neither is proof of deployment.

The source repository remains authoritative. Do not make mirror-only edits or merge the mirror back into source. If the mirror has independent commits, stop and reconcile them deliberately before resuming sync.

The current camOS release metadata begins at `0.1.0-beta.1`. Keep `package.json`, both lockfile root version fields and `docs/CHANGELOG.md` aligned for future runtime or build-artifact changes. Documentation-only changes do not require an application version increment. Build identity and live deployment identity remain separate evidence.

## 5. camOS site catalogue responsibilities

The Lab page at `/lab` reads its canonical project list from `src/lib/camos/catalogue.ts`.

When a repository or app changes identity, deployment, role or status:

1. Update the catalogue entry.
2. Update this README's repository map and quick-navigation guidance.
3. Update `docs/ENGINEERING_DELIVERY_POLICY.md` and relevant system-map documents.
4. Update catalogue migration tests so untouched saved entries receive the new canonical details.
5. Preserve owner-edited saved catalogue entries; migration logic must not overwrite custom owner text.
6. Update the changelog and release version for runtime changes.

NoteLab is active. Its permanent GitHub identities are `ClassicBrandCo/NoteLab` as source and `Classic4440/NoteLab` as deployment mirror. Do not classify the current NoteLab mirror as archived or point engineers to the former NoteLab2 name.

## 6. Cloudflare account ownership

The connected Cloudflare accounts are distinct:

| Account | Confirmed Workers relevant to the CAM stack |
|---|---|
| `Cam` | `camos`, `notelab`, `camstudio`, `lanes`, plus other account Workers |
| `Dababyclassis5@gmail.com's Account` | Separate account; do not assume the CAM production Workers belong here |

The `Cam` account is the confirmed home for the live camOS and NoteLab Workers. Always select the account and Worker together when inspecting or deploying. Do not use a Worker name alone to infer the account.

### Verified Workers Builds configuration (2026-12-12)

| Worker | GitHub repository / branch | Auto-build | Build command | Deploy command | Cache | Previews | Build token label |
|---|---|---:|---|---|---:|---|
| `notelab` | `Classic4440/NoteLab:main` | Enabled | `npm run build` | `npx wrangler deploy` | Off | Off | `CamStudio Workers Builds - 2026-12-09 23:09` |
| `camos` | `Classic4440/camOS:main` | Enabled | `npm run release:check && npm audit --omit=dev --audit-level=high && npm run typecheck && npm run lint && npm test && npm run build` | `npx wrangler deploy` | On | Off | `camos build token` |

Both triggers include `main`; the production path filter excludes `docs/**`, `*.md`, `**/*.md` and `**/*.mdx` documentation-only changes. This is why incomplete work must stay on a working branch: a push to the connected canonical source `Classic4440/camOS:main` with code/config changes triggers a Cloudflare build automatically. The camOS production command validates release metadata, audits production dependencies, runs typecheck, lint and tests before the production build/deploy; NoteLab is already gated by its source GitHub CI before mirror sync. NoteLab's latest successful Workers Build in the audit was build `0af155d3-4745-4407-9e97-8ad62eb8d050` for commit `7a82b1b586650d07b99cf59eab07d056726c7805` on 2026-12-12. camOS's latest successful Workers Build is `78678a9a-1833-42d5-9dfe-abae8b6ee71e` for source commit `94a4e16f3e2f5a64aba35855b265a87f92cac4a7` on 2026-12-14. It completed the gated build and deploy command. Deployment `ea122c0a-af24-472a-8a79-c985440976f5` assigned 100% traffic to Worker version 38 (`35359632-d780-48f3-b4ab-971eea1615d4`). The prior build `31b9c5f2-20ba-4256-987e-e9e668ccf1b3` was a no-op deploy and is not a deployment.

The two connected Cloudflare accounts both reported `has_reached_build_minutes_limit=false` on 2026-12-12; build-minute availability refreshes at the end of the month. No exact remaining-minute count was returned. Keep Cloudflare build consumption intentional as well as GitHub Actions consumption.

Cloudflare API credentials, Workers Builds/Git integration, Worker secrets and GitHub Actions secrets are separate credential domains. The camOS source-to-mirror workflow uses `CLASSIC4440_CAMOS_SYNC_PAT`; NoteLab's sync uses its own configured credential. Never copy secret values into source, docs, logs or chat. Only document secret names when required; never document their values.

Cloudflare reports deploy operations as Wrangler-origin because the connected Workers Build executes `npx wrangler deploy`. On 2026-12-14, the live `Cam` account configuration for Worker `camos` was re-inspected: it is connected to `Classic4440/camOS:main`, auto-build is enabled, and documentation paths are excluded. The production build and deploy commands were restored to the gated release check/audit/typecheck/lint/test/build pipeline and `npx wrangler deploy`; both the Worker configuration and its trigger were read back and verified. The subsequent build `78678a9a-1833-42d5-9dfe-abae8b6ee71e` deployed version 38 to 100% traffic for source SHA `94a4e16f3e2f5a64aba35855b265a87f92cac4a7`. The source GitHub CI passed, but source-to-mirror synchronization remains blocked because `CLASSIC4440_CAMOS_SYNC_PAT` is not configured; the destination is still at `d3ff2d996144be569624fa0395f2cf1d6e22ca2b`.

## 7. GitHub Actions budget

Actions usage is primarily based on runner execution time and runner type—not the number of changed lines or commits. A push that matches no workflow does not start a runner.

- Incremental working-branch pushes are cheap under this policy because no full workflow matches them.
- Dependency installation, production builds and Playwright browser suites are the expensive work.
- NoteLab's release metadata check is inside its single source GitHub CI gate. camOS GitHub Actions validation runs on the `ClassicBrandCo/camOS` mirror only; the source-side job is repository-guarded. Cloudflare Workers Builds remains a separately verified deployment gate.
- Diagnostics are for a specific failure, not a second routine pipeline.
- Do not rerun successful jobs or start parallel diagnostic/full CI runs without a reason.
- Fix all known failures in one coherent follow-up collection. Do not merge incomplete work to `main`; allow one Cloudflare production build after the collection is complete.

## 8. Auditor evidence checklist

For each release, record:

- Canonical source repository, working branch and final squash-merge SHA.
- Full diff and proof that implementation, tests, docs, version, changelog and lockfile were included.
- NoteLab: CI run URL/ID, event type, branch, exact head SHA and conclusion.
- camOS: source merge SHA; `sync-to-classicbrandco.yml` run URL/ID and conclusion; mirror repository and destination SHA; mirror `ci.yml` run URL/ID and conclusion; Cloudflare Workers Build ID, configured source, commit, branch, release-check/typecheck/lint/test/build logs and deploy result.
- Release metadata result, test counts, build result and dependency audit.
- Exact source-to-mirror sync run and destination SHA.
- Cloudflare account name, Worker name, build/deployment ID, app version, source commit and branch.
- Exact-source live verification run and result.
- Physical device and hardware checks explicitly marked PASS or NOT RUN.

For NoteLab, the 2026-12-12 GitHub audit found source `main` branch protection disabled. This batching policy is therefore procedural until an administrator configures appropriate rulesets and required checks. Do not claim that GitHub currently enforces branch protection.

## 9. Failure and rollback

- Failed source-to-mirror sync: mirror CI and downstream deployment are not considered complete; preserve the mirror and investigate without force-pushing.
- Failed mirror CI: do not treat the commit as validated or promote it to a production deployment.
- Failed Cloudflare verification: release remains unverified; preserve the previous known-good production version.
- Never force-push over the mirror or deploy an unverified working branch.
- Record the exact failure, fix the complete cause, and validate the next complete collection once.
