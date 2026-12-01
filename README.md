# camOS

**The personal operating desk for Cam Leinad / DanielMac.**

camOS is the private, invitation-only command centre that manages day-to-day life and work: music releases, brand, tasks, ledger, vault, lab, ideas, marketing, analytics and authenticator codes. Each invited member gets a separate desk; the admin manages access.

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
| **[NoteLab2](https://github.com/Classic4440/NoteLab2)** | Private | Creation + learning workspace: FL Studio recipes, composer engines, Uganda instrumental packs, Vocal Lab / Vocal Repair, piano roll, AI Studio. Offline PWA, five themes | Creation, generation, vocals, “Send to Lanes” |
| **[lanes](https://github.com/Classic4440/lanes)** | Public | Deep audio analysis + multi-track studio (tempo, key, stems, MIDI, arrangement) | Analysis, stems, MIDI conversion, timeline |
| **[camleinad](https://github.com/Classic4440/camleinad)** | Private | Public artist website: releases, player, videos, journal, admin (hero slides, Producer's Cut), lyric videos built by GitHub Actions | What fans see on the public site |
| **[CamStudio](https://github.com/Classic4440/CamStudio)** | Private | CAM Studio: local-first browser studio (import, mic capture, multitrack editing, vocal effects, WAV render, CAMX backup) with optional shared creative-app Supabase integration | Browser studio work |

Reference only (do not build on these):

| Repo | Why it still exists |
|------|---------------------|
| [Former-CamStudio3](https://github.com/Classic4440/Former-CamStudio3), [former-CAMStudio2](https://github.com/Classic4440/former-CAMStudio2), [former-CAMStudio](https://github.com/Classic4440/former-CAMStudio) | Earlier CAM Studio attempts, superseded by CamStudio |
| [ClassicBrandCo](https://github.com/Classic4440/ClassicBrandCo) (latest), [ClassicBrandCo-web-app-original](https://github.com/Classic4440/ClassicBrandCo-web-app-original), [ClassicBrandCo-mobile-app-prototype](https://github.com/Classic4440/ClassicBrandCo-mobile-app-prototype), [ClassicBrand-Mobile](https://github.com/Classic4440/ClassicBrand-Mobile) | The Classic Brand shop app (auth, admin panels, promotions, themes, image upload), last pushed March 2026. Live jobs and quotes are managed in camOS `/brand` |
| [SocketObit](https://github.com/Classic4440/SocketObit) | Electron + React anti-detect browser manager on Supabase |
| [camleinad-public](https://github.com/Classic4440/camleinad-public), [NoteLab](https://github.com/Classic4440/NoteLab), [LANES-001](https://github.com/Classic4440/LANES-001) | Archived. Active work is in camleinad, NoteLab2 and lanes |

> **Do not use** `camleinad-public`, the original `NoteLab` or `LANES-001`: they are archived.

The same list lives inside the desk at **Lab** (`/lab`), kept in `src/lib/camos/catalogue.ts`. Saved desks pick up new entries automatically and never lose edits you made.

Canonical detailed architecture & integration status:  
→ [NoteLab2/docs/SYSTEM_MAP.md](https://github.com/Classic4440/NoteLab2/blob/main/docs/SYSTEM_MAP.md)

### How the pieces connect

```
NoteLab2          →  create / learn / generate ideas, recipes, MIDI
       ↓ “Send to Lanes”
lanes             →  analyse, stem-separate, edit, arrange, bounce
       ↓ hand-off
camOS /music      →  manage the release, tasks, brand, decisions
       ↓ publish
camleinad         →  public face (what the world sees)
```

camOS sits in the middle of daily operations. Music created in NoteLab2 and refined in lanes is managed as releases inside camOS and then published to camleinad.

### Quick navigation for common tasks

| You need to… | Go to this repo |
|--------------|-----------------|
| Understand the overall system | **camOS** (this README) + NoteLab2 SYSTEM_MAP |
| Change the public artist site | **camleinad** |
| Work on the browser studio (mic, multitrack, CAMX) | **CamStudio** |
| Work on creation tools, recipes, piano roll, AI Studio | **NoteLab2** |
| Work on analysis, stems, MIDI, timeline, AudioMass | **lanes** |
| Change tasks, ledger, vault, brand shop, releases, codes | **camOS** |
| Add or fix “Send to Lanes” | **NoteLab2** + **lanes** |
| Publish a release to the public site | **camOS** `/music` → **camleinad** |

---

## Access model

camOS is a **private, invitation-only multi-user desk**. Each authenticated account owns one desk row (`id = auth.uid()::text`), and row-level security scopes desk data to that account.

| Layer | Behaviour |
|-------|-----------|
| **Front door** | Every visit is gated by the **Owner Lock**, which signs in directly with Supabase Auth (email + password) against the CamOS-specific project. Unauthenticated users never reach the desk. |
| **Sign-up** | Public self-service registration is intended to remain **disabled in Supabase Auth settings**. The admin invites members through the server-side `invite-user` Edge Function; the function verifies the caller's user token and `profiles.role = 'admin'` before using the service-role key. Migration `0004` removes the old single-user signup trigger to allow invited members. |
| **Inside** | Each member receives a private desk row. The browser-local desk cache and pending foreign OTP vault are now scoped by account; switching accounts saves the previous local desk and loads only the target account's cache. The admin role can manage invitations; regular members cannot change their own role. The column-level profile update restriction is in migration `0005_fix_profiles_policies.sql`. |
| **`/codes`** | Internal **authenticator backup** tool (TOTP secrets for GitHub, Discord, etc.). Not the login MFA step. Only reachable after sign-in. |

Before inviting members, confirm migrations `0002_owner_lock.sql`, `0004_multi_user_desks.sql` and `0005_fix_profiles_policies.sql` are applied and that Supabase Auth self-service sign-up is disabled. The connected Supabase tools currently cannot access the CamOS-specific project, so its live migration ledger and Auth settings still need independent verification.

The Owner Lock login screen does not currently enforce an MFA challenge. `/codes` is a separate AES-GCM-encrypted TOTP backup vault protected by its own passphrase and recovery phrase; it is not login MFA. The Owner Lock session is a Supabase Auth access/refresh token pair stored in browser localStorage. The app-local Better Auth/Grok integration remains a separate server/connector identity path.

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
| Auth | Supabase Auth Owner Lock + separate app-local Better Auth/Grok connector identity; separate from creative-app shared Supabase Auth |
| Hosting | Live `workers.dev` hostname; repository Nitro preset is Vercel, with no Wrangler config checked in |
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

Requires **Node 22.12 or newer**.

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
| `npm run audit:deps` | Fail on high or critical dependency advisories |
| `npm run test:otp` | Focused encrypted OTP-vault tests |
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

Push to `main` or open a PR. Run `npm run typecheck` and `npm run lint` before pushing.

When you change how the repos relate to each other, update:
1. This README (developer map)
2. [NoteLab2/docs/SYSTEM_MAP.md](https://github.com/Classic4440/NoteLab2/blob/main/docs/SYSTEM_MAP.md) (canonical architecture)

---

## License & ownership

Private project of **Cam Leinad**, **CAM ALL MAY** and the Classic Brand team. All rights reserved.

---

## Changelog

**2026-11-30**
- Lab project list brought up to date: NoteLab2, LANES, camleinad, CAM Studio, camOS itself, Classic Brand apps and SocketObit now carry real summaries, stacks and repo notes (`src/lib/camos/catalogue.ts`)
- Existing saved desks receive the new entries on load and on cloud sync; entries you edited are kept as written
- README repo map now lists CamStudio and the Classic Brand, earlier-CAM-Studio and archived repos

**2026-11-24**
- Rewrote README as the definitive developer entry point for the entire CAM ecosystem
- Clear 4-repo table with exact links and “when to open this repo” guidance
- Explicit data-flow diagram (NoteLab2 → lanes → camOS → camleinad)
- Quick-task navigation table so any developer (or AI) told “look at camOS” immediately knows where to go
- Marked `camleinad-public` as archived / wrong target
- Pointed to canonical SYSTEM_MAP in NoteLab2


## Identity boundary — central operating system

Production origin: `https://camos.uwon.workers.dev`.

camOS is the central, private, single-owner operating system. It intentionally keeps its own Better Auth server, session cookies, owner gate and privileged desk workflows. It is **not** a member of the creative apps' shared Supabase Auth identity group.

The creative-app Supabase identity is used for app sign-in by NoteLab2 and CAM Studio. LANES has a Supabase account control for cloud sync/media, but its main app gate still uses Better Auth/Grok; users may therefore encounter two separate LANES sessions until the single-session migration is complete. Do not add the CAM OS origin to that project's Auth redirect allow-list, reuse creative-app sessions here, or expose camOS session tokens / vault / authenticator data to creative apps.

The owner desk may orchestrate links and hand-offs between applications, but integrations must use explicit, scoped APIs and least-privilege authorization. A shared domain, browser session, or Supabase project does not grant cross-application access.


## Creative-app integration status (2026-11-30)

NoteLab2 and CAM Studio use the shared Supabase Auth project for app sign-in. LANES uses the same Supabase project for cloud account/media features, but its main app gate still uses Better Auth/Grok; single-session migration remains pending. LANES mirrors versioned DAW project manifests (arrangement, clips, MIDI metadata and asset descriptors) to private owner-scoped cloud snapshots with optimistic revision checks. LANES audio source blobs and waveform caches remain local by default; users can explicitly upload and download project media through the shared private `creative-shared-assets` bucket and owner-scoped `creative_shared_assets` library. Live cross-device verification is still pending. CAM OS remains outside the creative-app Auth project and must not receive their browser sessions or credentials.
