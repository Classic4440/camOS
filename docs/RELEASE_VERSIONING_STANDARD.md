# Release and build versioning standard

This repository follows the CAM application release standard. Version identity is part of the application, not optional housekeeping.

## Mandatory rule for every build-worthy code push

Before pushing a code change that is intended to build or deploy:

1. Increment the application version in `package.json` using Semantic Versioning (`MAJOR.MINOR.PATCH`) and a prerelease suffix while the app is in beta (for example, `0.1.0-beta.6`). A normal bug fix increments the patch/prerelease sequence; a compatible feature increments the minor version; a breaking change increments the major version. Do not reuse a version for different source builds.
2. Keep the lockfile root package version synchronized with `package.json` whenever a lockfile exists. Use the package manager's lockfile update, not a hand-edited partial dependency tree.
3. Ensure the production build embeds immutable build identity: app name, semantic version, release channel, Git commit SHA, CI run/build number, and UTC build timestamp. Never rely on a manually typed UI version.
4. Add a dated entry to `docs/CHANGELOG.md` (or the repository's established changelog/build ledger) describing the change and its verification state.
5. Run the repository's required typecheck, lint, unit/integration tests, and production build. Add or update regression tests for the changed behaviour.
6. Push the version, lockfile, source, tests, and documentation together in the same release commit/PR. Do not push a code build while leaving its version or release notes behind.
7. Verify the CI run belongs to the exact pushed commit. Verify deployment separately; a successful build, dry run, or skipped deployment is not a live release.
8. After deployment, verify the live app's reported version and commit SHA match the deployed commit. If they do not match, report the deployment as incomplete and investigate caching, service-worker updates, or deployment credentials.

## Runtime and diagnostic identity

Every diagnostics export and About/System Information screen should expose these fields:

- Application name and semantic version
- Release channel (stable, beta, or development)
- Full Git commit SHA (or an explicit `local` marker for local builds)
- CI run/build number (or an explicit `local` marker)
- UTC build timestamp
- Diagnostic/report timestamp

Diagnostics must capture the identity from the running bundle. They must not infer the version from the date, branch name, user memory, or a manually maintained label. Never include secrets, access tokens, private device IDs, or personal data.

## Release checklist

- [ ] Version incremented and consistent with the lockfile
- [ ] Build identity injected by the build configuration
- [ ] Changelog/build ledger updated
- [ ] Regression tests added or updated
- [ ] Typecheck, lint, tests, and production build passed
- [ ] CI result checked against the exact commit SHA
- [ ] Deployment completed (not skipped) and live version/commit verified
- [ ] Any unverified manual/device tests explicitly marked NOT RUN

## Exceptions

Documentation-only changes that do not alter shipped code or build output may keep the application version unchanged. Dependency, configuration, asset, or build-pipeline changes that affect the shipped artifact require a version increment. Emergency hotfixes still follow the same identity and verification requirements; do not omit metadata to save time.

This standard applies to NoteLab, camOS, CamStudio, camleinad, and lanes. When shared tooling is introduced, it may automate these checks, but automation must fail closed when the version, lockfile, or build identity is missing.


## Batched CI delivery

Incremental corrections belong on a working branch. Pushes to that branch and pull-request updates are not release triggers. Once the complete change collection is reviewed, use the repository-specific main-branch release gate documented in `ENGINEERING_DELIVERY_POLICY.md`.

For camOS, `Classic4440/camOS:main` is the canonical source. `.github/workflows/source-ci.yml` must pass release metadata validation, production dependency audit, typecheck, lint, tests and build on the exact source commit before `.github/workflows/sync-to-classicbrandco.yml` fast-forwards that same SHA to `ClassicBrandCo/camOS:main` using source secret `CLASSIC4440_CAMOS_SYNC_PAT`. The mirror-side `.github/workflows/ci.yml` then performs downstream validation. Both workflows are stored in the source repository; repository guards ensure the sync job runs only in the source and the CI job runs only in the mirror. The sync is non-force and fails closed on divergence. Documentation-only changes are synced but excluded from full mirror CI.

NoteLab retains its separate source CI and mirror promotion sequence. See [ENGINEERING_DELIVERY_POLICY.md](ENGINEERING_DELIVERY_POLICY.md).


## Cloudflare release gate

Cloudflare Workers Builds is a separate deployment stage from the camOS GitHub source-to-mirror sync and mirror CI. On 2026-12-14, the live `Cam` account was verified to connect Worker `camos` to `Classic4440/camOS:main` with auto-build enabled and documentation paths excluded. Its production build command is `npm run release:check && npm audit --omit=dev --audit-level=high && npm run typecheck && npm run lint && npm test && npm run build`; its deploy command is `npx wrangler deploy`. The previous configuration had been changed to a forced audit-fix command and a no-op deploy command; both production settings and the trigger were restored and read back. The prior successful no-op build is not a deployment. The latest verified live deployment is Worker version 38 (`35359632-d780-48f3-b4ab-971eea1615d4`), deployment `ea122c0a-af24-472a-8a79-c985440976f5`, built from source SHA `94a4e16f3e2f5a64aba35855b265a87f92cac4a7` in Workers Build `78678a9a-1833-42d5-9dfe-abae8b6ee71e` on 2026-12-14. Source CI passed. The source-to-mirror sync is still blocked by the missing `CLASSIC4440_CAMOS_SYNC_PAT`; the mirror remains behind and its CI has not run. Documentation-only paths are excluded. Working branches are the staging area; only a complete reviewed collection is merged to canonical source `main`. The `[release-ready]` commit label is an audit convention, not a technical trigger.

**Build-identity gap:** this standard also requires version/build/commit identity to be embedded in the client bundle and visible in diagnostics/About. That display has not yet been verified in camOS. Do not mark the full release standard compliant until that item is implemented and tested.
