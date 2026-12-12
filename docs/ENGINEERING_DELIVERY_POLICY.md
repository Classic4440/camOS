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
- camOS: keep all incomplete work on a working branch; one complete code-affecting push to `main` triggers its Cloudflare Workers Build. `[release-ready]` is an audit label only; Cloudflare does not parse it. There is no GitHub Actions release workflow for camOS.

The explicit NoteLab commit marker and camOS main-only Cloudflare trigger—not a file count or each incremental push—are the readiness controls.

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

## 4. camOS Cloudflare-native release gate

camOS does not run full application tests in GitHub Actions; this avoids consuming the constrained GitHub Actions budget for a duplicate copy of the Cloudflare build. Working-branch pushes and pull-request updates do not trigger production builds. After the complete collection is reviewed, squash-merge it to `main` in one commit. `[release-ready]` is the recommended audit label in the commit title; Cloudflare does not parse this label. The Cloudflare trigger itself is restricted to `main` and excludes documentation-only paths.

There is no GitHub Actions release workflow in camOS. The connected Cloudflare Workers Build is the single application validation and deployment gate. Its build command is `npm run release:check && npm audit --omit=dev --audit-level=high && npm run typecheck && npm run lint && npm test && npm run build`, followed by `npx wrangler deploy`. The release check validates SemVer, both lockfile root versions and the dated changelog entry. If any metadata, type, lint, test or production build step fails, the deploy command is not reached. Inspect the Cloudflare build result and live Worker before calling the release complete.

The current camOS release metadata begins at `0.1.0-beta.1`. Keep `package.json`, both lockfile root version fields and `docs/CHANGELOG.md` aligned for future runtime changes. Build identity and live deployment identity remain separate evidence.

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

Both triggers include `main`; the production path filter excludes `docs/**`, `*.md`, `**/*.md` and `**/*.mdx` documentation-only changes. This is why incomplete work must stay on a working branch: a push to the mirror's `main` with code/config changes triggers a Cloudflare build automatically. The camOS production command validates release metadata, audits production dependencies, runs typecheck, lint and tests before the production build/deploy; NoteLab is already gated by its source GitHub CI before mirror sync. NoteLab's latest successful Workers Build in the audit was build `0af155d3-4745-4407-9e97-8ad62eb8d050` for commit `7a82b1b586650d07b99cf59eab07d056726c7805` on 2026-12-12. camOS's latest successful build was `079b7203-2d2d-41a2-b878-cd2925168d44` for commit `93712892d51064823cabd7b9bb52f510639ae137` on 2026-12-04.

The two connected Cloudflare accounts both reported `has_reached_build_minutes_limit=false` on 2026-12-12; build-minute availability refreshes at the end of the month. No exact remaining-minute count was returned. Keep Cloudflare build consumption intentional as well as GitHub Actions consumption.

Cloudflare API credentials, Workers Builds/Git integration, Worker secrets and GitHub's `CLASSIC4440_SYNC_TOKEN` are separate credential domains. Never copy secret values into source, docs, logs or chat. Only document secret names when required; never document their values.

Cloudflare reports the deploy operation as Wrangler-origin because the connected Workers Build executes `npx wrangler deploy`. The GitHub repository connection, `main` branch trigger, auto-build setting and path filters were inspected directly on 2026-12-12.

## 7. GitHub Actions budget

Actions usage is primarily based on runner execution time and runner type—not the number of changed lines or commits. A push that matches no workflow does not start a runner.

- Incremental working-branch pushes are cheap under this policy because no full workflow matches them.
- Dependency installation, production builds and Playwright browser suites are the expensive work.
- NoteLab's release metadata check is inside its single GitHub CI gate. camOS runs its release metadata check inside Cloudflare Workers Builds to avoid a duplicate GitHub Actions runner.
- Diagnostics are for a specific failure, not a second routine pipeline.
- Do not rerun successful jobs or start parallel diagnostic/full CI runs without a reason.
- Fix all known failures in one coherent follow-up collection. Do not merge incomplete work to `main`; allow one Cloudflare production build after the collection is complete.

## 8. Auditor evidence checklist

For each release, record:

- Canonical source repository, working branch and final squash-merge SHA.
- Full diff and proof that implementation, tests, docs, version, changelog and lockfile were included.
- NoteLab: CI run URL/ID, event type, branch, exact head SHA and conclusion.
- camOS: Cloudflare Workers Build ID, source commit, branch, release-check/typecheck/lint/test/build logs and deploy result; there is no GitHub Actions CI run for camOS.
- Release metadata result, test counts, build result and dependency audit.
- Exact source-to-mirror sync run and destination SHA.
- Cloudflare account name, Worker name, build/deployment ID, app version, source commit and branch.
- Exact-source live verification run and result.
- Physical device and hardware checks explicitly marked PASS or NOT RUN.

For NoteLab, the 2026-12-12 GitHub audit found source `main` branch protection disabled. This batching policy is therefore procedural until an administrator configures appropriate rulesets and required checks. Do not claim that GitHub currently enforces branch protection.

## 9. Failure and rollback

- Failed source CI: no mirror sync and no production deployment.
- Failed mirror sync: Cloudflare hand-off must not be considered complete.
- Failed Cloudflare verification: release remains unverified; preserve the previous known-good production version.
- Never force-push over the mirror or deploy an unverified working branch.
- Record the exact failure, fix the complete cause, and validate the next complete collection once.
