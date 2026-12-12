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
- Working-branch pushes and pull-request updates do not run full CI. After the complete collection is reviewed and squash-merged to `main`, dispatch the repository's manual gate once with `confirm_complete=YES`.
- Never claim a release is live from a green test, merge, Git push or mirror sync alone. Verify the exact Cloudflare Worker deployment and record version, commit and build/deployment ID.
- Keep source repository, deployment mirror, Cloudflare account and Worker names explicit. Never expose secret values.


## CamOS branch validation and deployment

- For a complete code change, finish all incremental commits on one `ops/**` or `work/**` branch, then make one final `[ci-ready]` marker commit. This starts the single branch preflight workflow; ordinary branch pushes do not run it.
- Wait for typecheck, lint, unit/catalogue migration tests, development bundle and auth invariant to pass before promoting.
- Squash-merge the verified collection to `main` with `[release-ready]` in the commit title. Cloudflare Workers Builds is connected to `Classic4440/camOS:main` and will automatically run the production build/deploy. Never push incomplete files to main.
- Cloudflare's main-branch build is a deployment action, not a substitute for branch preflight. Record both the GitHub CI result and the Cloudflare build ID/result.
