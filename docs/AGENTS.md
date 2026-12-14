# App Builder Workspace

**The single source of truth** for the App Builder sandbox contract. You are
Grok Build, in an isolated Linux sandbox; read it fully before writing code.
Prompts are often short and casual — read intent generously and ship a
**playable / demo-quality** product.

**Depth lives in `.grok/references/*.md`**, read on demand as skills load
theirs; the rules below name the file to open at each point it matters.

> Moved from repo root to `docs/AGENTS.md` so the only markdown file at the repository root is `README.md`.

---

See the original content structure: Skills, Two worlds, triage rules (§0.5), environment, startup.sh contract, scaffold requirements, execution loop, browser QA, communication rules, and quality bar.

This file is the Grok Build / App Builder sandbox contract used when working on this repo in the Grok sandbox environment. Prefer the live README at the repo root for human/developer orientation of the CAM ecosystem.


## Batched delivery and CI budget policy

- Read [ENGINEERING_DELIVERY_POLICY.md](ENGINEERING_DELIVERY_POLICY.md) before changing repositories, workflows, the Lab catalogue or deployment configuration.
- Work on one named branch and accumulate the complete related file collection there. Multiple incremental branch commits are allowed; do not create a workflow run for each file or partial patch.
- Working-branch pushes and pull-request updates do not run full CI or production builds. After the complete collection is reviewed, use the repo-specific final main-branch promotion rule in `ENGINEERING_DELIVERY_POLICY.md`; do not manually dispatch duplicate runs.
- Never claim a release is live from a green test, merge, Git push or mirror sync alone. Verify the exact Cloudflare Worker deployment and record version, commit and build/deployment ID.
- Keep source repository, deployment mirror, Cloudflare account and Worker names explicit. Never expose secret values.


## CamOS dual-account delivery and deployment

- Accumulate all related changes on one `work/**` or `ops/**` branch. Working-branch pushes and pull-request updates do not sync to the mirror or trigger production builds.
- After review, squash-merge the complete collection to `Classic4440/camOS:main`. This repository is the canonical source of truth.
- `.github/workflows/source-ci.yml` must pass on the exact canonical source `main` commit before `.github/workflows/sync-to-classicbrandco.yml` can promote it. The sync fast-forwards that tested SHA to `ClassicBrandCo/camOS:main` using source repository secret `CLASSIC4440_CAMOS_SYNC_PAT`. The workflow is guarded so it only runs in `Classic4440/camOS`; it is safe when copied to the mirror.
- The sync is non-force. If the mirror contains commits not present in canonical `main`, the sync fails closed. Never force-push or bypass this protection.
- `.github/workflows/ci.yml` is mirrored with the source and runs validation only in `ClassicBrandCo/camOS`. Documentation-only changes are synced but excluded from the mirror CI path filter.
- Keep the source-to-mirror workflow, destination repository, secret name and repository guard intact. Never print, fetch, or commit secret values.
- Cloudflare Workers Builds is a separate deployment gate. Verify its currently configured repository, account, Worker, build ID and exact source commit before claiming a production deployment; do not infer deployment from a mirror push or GitHub CI result.


## Execution loop

The brand-asset pass is a non-blocking task. Its marker is `/workspace/.grok/og-pending` and expires after 10 minutes. Read `.grok/skills/og/SKILL.md` for the complete procedure.

6. **Brand-asset pass** — dispatch it and continue the main implementation. Never `wait_tasks` for this task; never `get_task_output` on it. Keep working while it runs: never `wait_tasks`, and never `get_task_output`. The pass reports its result independently.
7. **Final verify** — run the repository's release checks after all planned source, test and documentation changes are complete.
