import type { Project } from "./types";

/**
 * Current record of the CAM stack, kept in step with the repositories.
 * Last reviewed: 2026-12-12. Update this file (and the README repo map) when a repo changes role.
 *
 * `legacy` holds the text an entry used to carry as its seeded default. A saved desk whose
 * entry still matches it has never been edited by the owner, so it is refreshed. Anything the
 * owner has changed is left alone.
 */
interface LegacySnapshot { summary: string; stack: string; notes?: string; }

interface CatalogueEntry extends Project {
  legacy?: LegacySnapshot;
  legacyAliases?: LegacySnapshot[];
}

export const PROJECT_CATALOGUE: CatalogueEntry[] = [
  {
    id: "proj-camos",
    name: "camOS (this desk)",
    summary: "Private single-owner operating desk: tasks, releases, brand, ledger, vault, authenticator codes. Owner Lock sign-in, public sign-up closed.",
    stack: "React 19, TanStack Start, Supabase, Cloudflare Workers",
    status: "active",
    href: "https://camos.uwon.workers.dev",
    notes: "Repo: Classic4440/camOS (public). Start here for the map of the whole CAM stack.",
  },
  {
    id: "proj-cam",
    name: "CAM Artist Website (camleinad)",
    summary: "Public face of the stack: releases, player, videos, journal. Admin for hero slides and Producer's Cut packs. Lyric videos are built from audio and lyrics by GitHub Actions.",
    stack: "React, Supabase (own project), Cloudflare Pages, GitHub Actions + ffmpeg",
    status: "active",
    href: "https://camleinad.pages.dev",
    notes: "Repo: Classic4440/camleinad (private). camleinad-public is archived: do not use it. Lyric videos need the SUPABASE_SERVICE_ROLE_KEY repo secret.",
    legacy: { summary: "Public site for Cam Leinad.", stack: "Cloudflare Pages" },
  },
  {
    id: "proj-notelab",
    name: "NoteLab",
    summary: "Music production workspace for beat creation, MIDI composition, vocal recording and repair, learning and offline PWA workflows.",
    stack: "React 18, TypeScript, Vite, Tailwind, Tone.js, Supabase, Cloudflare Workers",
    status: "active",
    href: "https://notelab.uwon.workers.dev",
    notes: "Source repo: ClassicBrandCo/NoteLab (private); deployment mirror: Classic4440/NoteLab (private). Production Worker: notelab in Cloudflare account Cam. Batched release gate: working-branch pushes do not trigger full CI; merge the complete collection to source main, manually dispatch CI once; successful exact-SHA CI triggers fast-forward mirror sync, followed by Cloudflare live verification. A Git push is not proof of deployment.",
    legacy: { summary: "Audio analyzer for BPM and moving production visuals.", stack: "Web audio" },
    legacyAliases: [{
      summary: "Creation and learning workspace for FL Studio: full-song arrangements, phrase-based composer engines, Uganda instrumental packs, Vocal Lab and Vocal Repair, piano roll, AI Studio. Works offline as a PWA. Five themes (dark, light, paper, midnight, forest).",
      stack: "React 18, TypeScript, Vite, Tailwind, Tone.js, Supabase, Cloudflare Workers",
      notes: "Repo: Classic4440/NoteLab2 (private). Architecture: docs/SYSTEM_MAP.md and docs/COMPOSER_ENGINE.md in that repo. Installs, tests and builds run in GitHub Actions."
    }],
  },
  {
    id: "proj-lanes",
    name: "LANES",
    summary: "Deep audio analysis and multi-track studio: tempo, key, stems, MIDI conversion, arrangement, timeline. Receives “Send to Lanes” from NoteLab.",
    stack: "React, Vite, TypeScript, Cloudflare Workers",
    status: "active",
    href: "https://lanes.uwon.workers.dev",
    notes: "Repo: Classic4440/lanes (public). A Supabase account control uses the shared creative-app project for cloud features, but the main LANES app gate still uses Better Auth/Grok; single-session migration is pending. Local-first IndexedDB DAW projects mirror versioned project/track/clip/MIDI manifests to private `lanes_projects` snapshots with owner RLS and optimistic revision checks. Users can explicitly upload/restore project audio through the private `creative-shared-assets` library and import audio/MIDI from connected apps. Live browser/device verification remains pending.",
    legacy: { summary: "Creative audio studio for playlists and arrangement lanes.", stack: "React, Vite, TypeScript" },
  },
  {
    id: "proj-camstudio",
    name: "CAM Studio",
    summary: "Local-first browser studio with optional shared Supabase cloud integration: source import, dry microphone capture, non-destructive multitrack editing, vocal effects, stereo WAV render, portable CAMX backup and restore.",
    stack: "React, Vite, TypeScript, Web Audio, IndexedDB, Supabase",
    status: "active",
    href: "https://camstudio.uwon.workers.dev",
    notes: "Repo: Classic4440/CamStudio (private). Local-first studio with optional shared Supabase cloud project. LANES, NoteLab and CAM Studio now use the same creative-app Supabase Auth project for account credentials; CAM OS remains separate. LANES metadata/MIDI snapshots and project audio upload/restore are implemented using the private shared creative-asset bucket. NoteLab and CAM Studio still need library browsing/import adapters. Browser/device audio verification remains distinct from CI.",
  },
  {
    id: "proj-camstudio-earlier",
    name: "CAM Studio earlier builds",
    summary: "Earlier attempts at the studio, kept for reference: Former-CamStudio3 (standalone foundation, IndexedDB projects, ZIP backup), former-CAMStudio and former-CAMStudio2.",
    stack: "React, TypeScript, Vite",
    status: "paused",
    href: "",
    notes: "Repos: Classic4440/Former-CamStudio3, former-CAMStudio2, former-CAMStudio (all private). Superseded by CamStudio. Do not build on them.",
  },
  {
    id: "proj-classic",
    name: "Classic Brand Website",
    summary: "Shop app for the garment business: auth, admin panels, promotions, themes, image upload. Not the same thing as this operating desk.",
    stack: "React, Vite (built in OnSpace)",
    status: "recorded",
    href: "",
    notes: "Repos: Classic4440/ClassicBrandCo (latest, March 2026), ClassicBrandCo-web-app-original, ClassicBrandCo-mobile-app-prototype, ClassicBrand-Mobile (all private). Last pushed 2026-03-27. Live orders are managed in camOS /brand.",
    legacy: { summary: "Site for the garment shop. Not the same thing as this operating desk.", stack: "Unrecorded" },
  },
  {
    id: "proj-socket",
    name: "SocketObit",
    summary: "Electron and React anti-detect browser manager backed by Supabase.",
    stack: "Electron, React, Supabase",
    status: "recorded",
    href: "",
    notes: "Repo: Classic4440/SocketObit (private). Last pushed 2026-07-07.",
    legacy: { summary: "Recorded project. Purpose is not filled in yet.", stack: "Unrecorded" },
  },
];

/**
 * Adds catalogue entries a saved desk does not have yet, and refreshes entries the owner
 * has never edited. Returns the same array contents plus changes; never removes a project.
 */
export function mergeCatalogue(saved: Project[]): Project[] {
  const out = saved.map((project) => ({ ...project }));
  for (const entry of PROJECT_CATALOGUE) {
    const { legacy, legacyAliases, ...fresh } = entry;
    const index = out.findIndex((project) => project.id === entry.id);
    if (index === -1) {
      out.push(fresh);
      continue;
    }
    const current = out[index];
    const baselines = [...(legacy ? [legacy] : []), ...(legacyAliases ?? [])];
    const untouched = baselines.some((old) =>
      current.summary === old.summary && current.stack === old.stack && current.notes === (old.notes ?? ""),
    );
    if (untouched) out[index] = { ...fresh, status: current.status === "recorded" ? fresh.status : current.status };
  }
  return out;
}
