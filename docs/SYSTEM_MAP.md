# CAM Ecosystem — System Map

**Last updated:** 2026-12-13  
**Maintained in:** Classic4440/camOS  
**Owner desk:** https://camos.uwon.workers.dev

This document is the central cross-project orientation map for engineers and AI agents. The camOS README remains the human-facing project entry point. For detailed NoteLab architecture and integration contracts, use the canonical NoteLab system map linked below.

## 1. Active applications and canonical identities

| Product | Source repository | Deployment repository / hosting | Responsibility |
|---|---|---|---|
| **camOS** | [Classic4440/camOS](https://github.com/Classic4440/camOS) | CI mirror: [ClassicBrandCo/camOS](https://github.com/ClassicBrandCo/camOS); Cloudflare Worker: [camos.uwon.workers.dev](https://camos.uwon.workers.dev) | Private single-owner command centre, project catalogue, operations, releases, finance, vault and orchestration |
| **NoteLab** | [ClassicBrandCo/NoteLab](https://github.com/ClassicBrandCo/NoteLab) | Mirror: [Classic4440/NoteLab](https://github.com/Classic4440/NoteLab); Worker: [notelab.uwon.workers.dev](https://notelab.uwon.workers.dev) | Music production, MIDI composition, vocal recording/repair, learning and offline PWA |
| **LANES** | [Classic4440/lanes](https://github.com/Classic4440/lanes) | Cloudflare Worker: [lanes.uwon.workers.dev](https://lanes.uwon.workers.dev) | Audio analysis, stem workflows, MIDI conversion and multitrack arrangement |
| **CamStudio** | Source/CI: [ClassicBrandCo/CamStudio](https://github.com/ClassicBrandCo/CamStudio) | Production mirror: [Classic4440/CamStudio](https://github.com/Classic4440/CamStudio); Cloudflare Worker: [camstudio.uwon.workers.dev](https://camstudio.uwon.workers.dev) | Local-first browser studio, recording, multitrack editing, vocal effects and CAMX backup |
| **camleinad** | [Classic4440/camleinad](https://github.com/Classic4440/camleinad) | Cloudflare Pages / configured production host | Public artist storefront, releases, media, journal and Admin dashboard |

### NoteLab naming and deployment rules

- **NoteLab** is the permanent product name. **NoteLab2** is retired and must not be used as the current product, repository, or Worker name.
- Production origin: https://notelab.uwon.workers.dev.
- Canonical source: ClassicBrandCo/NoteLab, branch main.
- Deployment mirror: Classic4440/NoteLab, branch main.
- Cloudflare Workers Builds deploys from the mirror after the source CI sync succeeds. A source CI pass or mirror push alone is not proof of production deployment.
- Historical NoteLab2 references may remain only when clearly describing legacy data, migrations, or prior history.
- Canonical detailed architecture and integration status: [NoteLab/docs/SYSTEM_MAP.md](https://github.com/ClassicBrandCo/NoteLab/blob/main/docs/SYSTEM_MAP.md).

### Verified dual-account CI ownership and sync directions

The repository workflows confirm that these products do **not** share one universal source direction or PAT name. Keep each mapping independent:

| Product | Canonical source / CI repository | Destination mirror | Direction and credential |
|---|---|---|---|
| **camOS** | `Classic4440/camOS` | `ClassicBrandCo/camOS` | Classic4440 → ClassicBrandCo; source secret `CLASSIC4440_CAMOS_SYNC_PAT`; source workflow `.github/workflows/sync-to-classicbrandco.yml` |
| **NoteLab** | `ClassicBrandCo/NoteLab` | `Classic4440/NoteLab` | ClassicBrandCo → Classic4440; source secret `CLASSIC4440_SYNC_TOKEN`; source workflow `.github/workflows/sync-to-classic4440.yml` |
| **CamStudio** | `ClassicBrandCo/CamStudio` | `Classic4440/CamStudio` | ClassicBrandCo → Classic4440; source secret `CLASSIC4440_SYNC_TOKEN`; sync job in `.github/workflows/ci.yml` |

For camOS, `.github/workflows/source-ci.yml` validates the canonical source commit before the sync workflow promotes that exact SHA. The mirror retains its own guarded `.github/workflows/ci.yml` validation. All synchronization is fast-forward-only; never force-push or reverse the documented direction.

## 2. Product flow

```text
NoteLab  →  create, compose, learn, generate MIDI and vocal takes
   ↓
LANES    →  analyse, edit, stem-separate, arrange and bounce
   ↓
camOS    →  manage projects, releases, tasks, decisions and operations
   ↓
camleinad → publish the public artist experience

CamStudio remains the local-first browser studio and can exchange creative assets through explicitly authorized integration paths.
```

This is a workflow map, not an implicit trust boundary. Cross-application data access must use explicit, scoped APIs and least-privilege authorization.

## 3. Identity and security boundaries

- camOS is a private, single-owner operating desk with its own Better Auth server, owner gate and session boundary.
- camOS is not part of the creative apps' shared Supabase Auth identity group. Do not add the camOS origin to the creative-app Auth redirect allow-list or reuse creative-app browser sessions here.
- NoteLab and CamStudio use the shared creative-app Supabase Auth project. LANES has Supabase-backed cloud account/media functionality while its main app gate retains its separate Better Auth/Grok integration until the planned single-session migration is complete.
- A shared domain, browser session, storage bucket, or Supabase project does not grant cross-application access.
- Integrations must use scoped credentials, owner-scoped authorization and explicit API contracts. Never expose session tokens, vault contents, authenticator secrets, service-role keys, or other privileged data to another app.
- Never commit secrets. Store production credentials only in their designated platform secret stores.

## 4. Mandatory cross-ecosystem UI/UX standard

**Every CAM product and substantial UI change MUST comply with [docs/UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md).** This includes camOS, CamStudio, NoteLab, LANES, camleinad, and future CAM applications. Read the guideline before designing or implementing UI changes; reviewers must use its implementation checklist.

The mandatory baseline is:

- **Mobile reachability:** Place primary actions (Save, Play, Export, Confirm and equivalent workflow actions) in the bottom 50–60% of the usable screen. Reserve top corners for secondary actions such as Back, Close, and Profile.
- **Touch targets:** Minimum 44 × 44 pt native hit regions; use at least 44 × 44 CSS px on web. Expand hit regions around smaller visual icons.
- **Navigation:** Mobile primary navigation is a bottom tab bar with no more than five items, or an equivalent floating bottom bar. Desktop/tablet hierarchical navigation uses a collapsible left sidebar.
- **Sticky chrome:** Keep DAW transport, Save, and Global Search anchored wherever applicable. Content scrolls underneath translucent sticky/fixed bars without being obscured.
- **Visual language:** Use selective Liquid Glass materials (backdrop blur, subtle borders, adaptive shadows), generous whitespace, consistent xl/2xl radii, and purposeful smooth transitions. Preserve contrast, high-density workflows, and reduced-motion behavior.
- **Responsive and accessible behavior:** Support safe areas, keyboard and assistive technology, visible focus, reduced motion, and deliberate phone/tablet/desktop layouts.

Preserve product-specific information architecture and high-density workflows. The goal is consistent ergonomics, not identical screens. Any exception must be documented and reviewed against the guideline's reference principles.

## 5. Repository and release ownership

- camOS is the central project catalogue and owner operations desk. Its Lab project list is maintained in src/lib/camos/catalogue.ts.
- When a product changes repository, deployment, role, or status, update the catalogue, camOS README, this system map and relevant product documentation together.
- NoteLab source changes are validated in source CI before the exact successful commit is synchronized to the deployment mirror.
- camOS source of truth is `Classic4440/camOS:main`; `.github/workflows/source-ci.yml` must pass on the canonical source commit before `.github/workflows/sync-to-classicbrandco.yml` fast-forwards that exact SHA to `ClassicBrandCo/camOS:main` using source secret `CLASSIC4440_CAMOS_SYNC_PAT`. Mirror-side `.github/workflows/ci.yml` then runs validation only in `ClassicBrandCo/camOS`. The sync fails closed on divergence. Incomplete changes remain on a working branch until reviewed and promoted to source main.
- Documentation-only changes do not require an application version increment or production deployment, but their GitHub commit and final branch state must still be verified.
- Never claim production success based only on a commit, PR merge, source-to-mirror sync, or mirror CI result. Verify the correct Cloudflare account, configured source repository, Worker, build/deployment ID, commit and live version.
- Read docs/ENGINEERING_DELIVERY_POLICY.md and docs/AGENTS.md before making repository, workflow, catalogue or deployment changes.

## 6. Related documentation

| Document | Scope |
|---|---|
| [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md) | **Mandatory** shared Apple-inspired ergonomics, thumb zones, touch targets, navigation, sticky chrome, Liquid Glass, responsive behavior and accessibility |
| [ENGINEERING_DELIVERY_POLICY.md](ENGINEERING_DELIVERY_POLICY.md) | Batched delivery, CI/deployment gates, ownership and audit evidence |
| [AGENTS.md](AGENTS.md) | Repository-specific agent and sandbox rules |
| [NoteLab SYSTEM_MAP.md](https://github.com/ClassicBrandCo/NoteLab/blob/main/docs/SYSTEM_MAP.md) | NoteLab architecture, endpoints, shared storage and integration status |
