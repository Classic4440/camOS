# camOS

**The personal operating desk for Cam Leinad / DanielMac.**

camOS is the private command centre that manages day-to-day life and work: music releases, brand, tasks, ledger, vault, lab, ideas, marketing, analytics and authenticator codes. Everything else in the CAM stack feeds into or is directed from here.

- **Live app:** https://camos.uwon.workers.dev  
- **Repository:** https://github.com/Classic4440/camOS (`main`)

---

## Start here if you are a developer

If someone tells you “look at camOS”, this README is the map of the whole system.

### The repos (exact links)

Active (worked on in the last weeks):

| Repo | Visibility | What it is | When to open it |
|------|------------|------------|-----------------|
| **[camOS](https://github.com/Classic4440/camOS)** (this) | Public | Private owner desk: life, work, releases, brand, vault, codes | Always start here for context and navigation |
| **[NoteLab](https://github.com/ClassicBrandCo/NoteLab)** | Private source + mirror | Music production workspace for beat production, MIDI composition, vocal recording/repair, learning and offline PWA; formerly NoteLab2 | Source: ClassicBrandCo/NoteLab; deployment mirror: Classic4440/NoteLab; Worker: notelab.uwon.workers.dev |
| **[lanes](https://github.com/Classic4440/lanes)** | Public | Deep audio analysis + multi-track studio (tempo, key, stems, MIDI, arrangement) | Analysis, stems, MIDI conversion, timeline |
| **[camleinad](https://github.com/Classic4440/camleinad)** | Private | Public artist website: releases, player, videos, journal, admin (hero slides, Producer's Cut), lyric videos built by GitHub Actions | What fans see on the public site |
| **[CamStudio](https://github.com/Classic4440/CamStudio)** | Private | CAM Studio: local-first browser studio (import, mic capture, multitrack editing, vocal effects, WAV render, CAMX backup) with optional shared creative-app Supabase integration | Browser studio work |

Reference only (do not build on these):

| Repo | Why it still exists |
|------|---------------------|
| [Former-CamStudio3](https://github.com/Classic4440/Former-CamStudio3), [former-CAMStudio2](https://github.com/Classic4440/former-CAMStudio2), [former-CAMStudio](https://github.com/Classic4440/former-CAMStudio) | Earlier CAM Studio attempts, superseded by CamStudio |
| [ClassicBrandCo](https://github.com/Classic4440/ClassicBrandCo) (latest), [ClassicBrandCo-web-app-original](https://github.com/Classic4440/ClassicBrandCo-web-app-original), [ClassicBrandCo-mobile-app-prototype](https://github.com/Classic4440/ClassicBrandCo-mobile-app-prototype), [ClassicBrand-Mobile](https://github.com/Classic4440/ClassicBrand-Mobile) | The Classic Brand shop app (auth, admin panels, promotions, themes, image upload), last pushed March 2026. Live jobs and quotes are managed in camOS `/brand` |
| [SocketObit](https://github.com/Classic4440/SocketObit) | Electron + React anti-detect browser manager on Supabase |
| [camleinad-public](https://github.com/Classic4440/camleinad-public), [LANES-001](https://github.com/Classic4440/LANES-001) | Archived. Active work is in camleinad, NoteLab and lanes |

> **Do not use** `camleinad-public` or `LANES-001`: those are archived. NoteLab is active; its source and deployment mirror are listed above.

The same list lives inside the desk at **Lab** (`/lab`), kept in `src/lib/camos/catalogue.ts`. Saved desks pick up new entries automatically and never lose edits you made.

Central CAM ecosystem system map: [docs/SYSTEM_MAP.md](docs/SYSTEM_MAP.md)  
Shared cross-project ergonomics and visual standard: [docs/UI_UX_GUIDELINES.md](docs/UI_UX_GUIDELINES.md)  
Canonical NoteLab architecture and integration status: [NoteLab/docs/SYSTEM_MAP.md](https://github.com/ClassicBrandCo/NoteLab/blob/main/docs/SYSTEM_MAP.md)

### How the pieces connect

```
NoteLab          →  create / learn / generate ideas, recipes, MIDI
       ↓ “Send to Lanes”
lanes             →  analyse, stem-separate, edit, arrange, bounce
       ↓ hand-off
camOS /music      →  manage the release, tasks, brand, decisions
       ↓ publish
camleinad         →  public face (what the world sees)
```

camOS sits in the middle of daily operations. Music created in NoteLab and refined in lanes is managed as releases inside camOS and then published to camleinad.

### Quick navigation for common tasks

| You need to… | Go to this repo |
|--------------|-----------------|
| Understand the overall system | **camOS** (this README) + NoteLab SYSTEM_MAP |
| Change the public artist site | **camleinad** |
| Work on the browser studio (mic, multitrack, CAMX) | **CamStudio** |
| Work on creation tools, recipes, piano roll, AI Studio | **NoteLab** |
| Work on analysis, stems, MIDI, timeline, AudioMass | **lanes** |
| Change tasks, ledger, vault, brand shop, releases, codes | **camOS** |
| Add or fix “Send to Lanes” | **NoteLab** + **lanes** |
| Publish a release to the public site | **camOS** `/music` → **camleinad** |

---

## Access model

camOS is a **private, single-owner desk**. It is not a multi-user product.

| Layer | Behaviour |
|-------|-----------|
| **Front door** | Every visit is gated by the **Owner Lock** (email + password through this app's own Better Auth server). Unauthenticated users never reach the desk. |
| **Sign-up** | Public registration is **closed**. New accounts are blocked on the frontend and by a database trigger after the first owner exists. |
| **Inside** | After successful sign-in the full desk loads (sidebar, workspaces, sync). |
| **`/codes`** | Internal **authenticator backup** tool (TOTP secrets for GitHub, Discord, etc.). Not the login MFA step. Only reachable after sign-in. |

There is no MFA challenge on the Owner Lock login screen — only this app's standard email/password flow.

---

## What lives inside the desk

Once signed in, everything is in one shell: sidebar on desktop, bottom dock + index drawer on mobile.

### Primary workspaces

| Route | Workspace | Purpose |
|-------|-----------|---------|
| `/` | Home | Desk overview |
| `/command` | Brief | Daily command brief |
| `/personal` | Tasks | Tasks and decisions |
| `/music` | Cam Leinad | Music workspace & releases (bridge to public site) |
| `/brand` | Classic Brand | Brand shop, jobs, quotes |
| `/lab` | Lab | Experiments and creative lab |
| `/finance` | Ledger | Ledger and transactions |

### Library

| Route | Workspace | Purpose |
|-------|-----------|---------|
| `/trading` | Trading | Trades |
| `/learn` | Learning | Learning notes and study |
| `/vault` | Vault | Private notes |
| `/codes` | Codes | Authenticator / TOTP backup vault |
| `/ideas` | Ideas | Idea capture |
| `/marketing` | Marketing | Campaigns |
| `/analytics` | Analytics | Charts and numbers |
| `/settings` | Settings | Theme, density, preferences |

### Desk features

- **Command palette:** `Ctrl` / `⌘` + `K` or `/` — search everything, jump to any workspace, create new items
- **Quick create:** task, decision, release, job, quote, ledger entry, trade, note, idea, campaign from anywhere
- **Keyboard shortcuts:** press `?` for the list (`G` then letter for go-to)
- **Themes:** paper (light) and ink (dark), adjustable density
- **Desk sync:** background sync once the owner is signed in
- Mobile-friendly and keyboard-accessible throughout

---

## Team

| Person | Role |
|--------|------|
| **DanielMac** | Admin / owner |
| **Cam Leinad** | Artist identity & assistant developer |
| **Cam All May** | Main sponsor and record label |

Built by and for Cam Leinad and the CAM ALL MAY team under the Classic Brand label (Matugga).

---

## Tech stack

| Layer | Tools |
|-------|-------|
| Framework | React 19, TanStack Start / Router / Query / Table |
| Language & build | TypeScript, Vite, Nitro |
| Styling & UI | Tailwind CSS v4, Radix, lucide-react, cmdk, sonner, vaul, recharts |
| State & forms | zustand, react-hook-form, zod |
| Backend & data | Supabase, PostgreSQL (pg, Kysely, PGlite) |
| Auth | App-local Better Auth + Owner Lock gate; separate from creative-app Supabase Auth |
| Hosting | Cloudflare Workers (live), Vercel config included |
| Quality | ESLint, Prettier, Playwright, Node test runner |

---

## Project structure

```text
camOS/
├── src/
│   ├── routes/        File-based routes (__root, _app layout, every workspace)
│   ├── components/    Shell, Owner Lock, shared UI
│   ├── lib/           Desk store, search, sync, owner session, auth, data
│   ├── router.tsx
│   └── styles.css     Theme tokens
├── server/            Server middleware
├── public/            Static assets
├── migrations/        DB migrations (auth)
├── supabase/          Supabase migrations (Owner Lock RLS)
├── scripts/
├── artifacts/
├── attachments/
├── screenshots/
├── vite.config.ts
├── vercel.json
└── package.json
```

---

## Getting started

Requires **Node 22**.

```bash
npm install
npm run dev
```

Dev server listens on `0.0.0.0:8080`.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build + migrations |
| `npm run preview` | Preview production build |
| `npm run db:migrate` | Apply migrations |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run check:auth` | Auth invariant check |
| `npm test` | Tests |

---

## Deployment & secrets

- **Live:** Cloudflare Workers → `camos.uwon.workers.dev`
- **Backend:** Supabase (RLS locked to `authenticated` after owner migration)
- Never commit `.env` or real secrets. Platform injects values at deploy time.
- Service-role keys and sensitive secrets belong only in Cloudflare Worker secrets / server-side code.

---

## Contributing

Use a working branch for incremental commits. `Classic4440/camOS:main` is the canonical source; after review, squash-merge the complete collection once. The source-side `sync-to-classicbrandco.yml` workflow uses `CLASSIC4440_CAMOS_SYNC_PAT` to fast-forward `ClassicBrandCo/camOS:main`. The mirror-side `ci.yml` performs release validation, dependency audit, typecheck, lint, tests and production build; it is guarded to run only in the mirror repository. The sync is non-force and stops if mirror history diverges. Cloudflare deployment is a separate verification stage; do not infer it from a sync or CI pass. See [docs/ENGINEERING_DELIVERY_POLICY.md](docs/ENGINEERING_DELIVERY_POLICY.md).

When you change how the repos relate to each other, update:
1. This README (developer map)
2. [NoteLab/docs/SYSTEM_MAP.md](https://github.com/ClassicBrandCo/NoteLab/blob/main/docs/SYSTEM_MAP.md) (canonical architecture)

---

## Engineering delivery and audit policy

The `/lab` project catalogue is maintained in `src/lib/camos/catalogue.ts`; update it and this README together when a project's repository, role, deployment or status changes. The cross-project batching policy, exact-commit promotion model, Cloudflare account ownership and auditor evidence requirements are documented in [docs/ENGINEERING_DELIVERY_POLICY.md](docs/ENGINEERING_DELIVERY_POLICY.md). AI agents must read `docs/AGENTS.md` before editing.

## License & ownership

Private project of **Cam Leinad**, **CAM ALL MAY** and the Classic Brand team. All rights reserved.

---

## Changelog

**2026-11-30**
- Lab project list brought up to date: NoteLab, LANES, camleinad, CAM Studio, camOS itself, Classic Brand apps and SocketObit now carry real summaries, stacks and repo notes (`src/lib/camos/catalogue.ts`)
- Existing saved desks receive the new entries on load and on cloud sync; entries you edited are kept as written
- README repo map now lists CamStudio and the Classic Brand, earlier-CAM-Studio and archived repos

**2026-11-24**
- Rewrote README as the definitive developer entry point for the entire CAM ecosystem
- Clear 4-repo table with exact links and “when to open this repo” guidance
- Explicit data-flow diagram (NoteLab → lanes → camOS → camleinad)
- Quick-task navigation table so any developer (or AI) told “look at camOS” immediately knows where to go
- Marked `camleinad-public` as archived / wrong target
- Pointed to canonical SYSTEM_MAP in NoteLab


## Identity boundary — central operating system

Production origin: `https://camos.uwon.workers.dev`.

camOS is the central, private, single-owner operating system. It intentionally keeps its own Better Auth server, session cookies, owner gate and privileged desk workflows. It is **not** a member of the creative apps' shared Supabase Auth identity group.

The creative-app Supabase identity is used for app sign-in by NoteLab and CAM Studio. LANES has a Supabase account control for cloud sync/media, but its main app gate still uses Better Auth/Grok; users may therefore encounter two separate LANES sessions until the single-session migration is complete. Do not add the CAM OS origin to that project's Auth redirect allow-list, reuse creative-app sessions here, or expose camOS session tokens / vault / authenticator data to creative apps.

The owner desk may orchestrate links and hand-offs between applications, but integrations must use explicit, scoped APIs and least-privilege authorization. A shared domain, browser session, or Supabase project does not grant cross-application access.


## Creative-app integration status (2026-11-30)

NoteLab and CAM Studio use the shared Supabase Auth project for app sign-in. LANES uses the same Supabase project for cloud account/media features, but its main app gate still uses Better Auth/Grok; single-session migration remains pending. LANES mirrors versioned DAW project manifests (arrangement, clips, MIDI metadata and asset descriptors) to private owner-scoped cloud snapshots with optimistic revision checks. LANES audio source blobs and waveform caches remain local by default; users can explicitly upload and download project media through the shared private `creative-shared-assets` bucket and owner-scoped `creative_shared_assets` library. Live cross-device verification is still pending. CAM OS remains outside the creative-app Auth project and must not receive their browser sessions or credentials.


**2026-12-12**
- Updated the active NoteLab repository identity to `ClassicBrandCo/NoteLab` source plus `Classic4440/NoteLab` deployment mirror; removed the obsolete archived-NoteLab listing.
- Documented batched branch delivery and Cloudflare-native release validation in the engineering policy; updated the `/lab` catalogue to refresh untouched legacy NoteLab records.
