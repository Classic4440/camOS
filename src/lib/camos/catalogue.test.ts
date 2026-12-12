import assert from "node:assert/strict";
import test from "node:test";
import { PROJECT_CATALOGUE, mergeCatalogue } from "./catalogue.ts";
import type { Project } from "./types.ts";

const stale = (over: Partial<Project>): Project => ({
  id: "proj-notelab",
  name: "NoteLab",
  summary: "Audio analyzer for BPM and moving production visuals.",
  stack: "Web audio",
  status: "active",
  href: "",
  notes: "",
  ...over,
});

test("a saved desk gets the missing projects", () => {
  const merged = mergeCatalogue([stale({})]);
  for (const entry of PROJECT_CATALOGUE) assert.ok(merged.some((p) => p.id === entry.id), entry.id);
  assert.ok(merged.some((p) => p.id === "proj-camstudio"));
});

test("an untouched stale entry is refreshed", () => {
  const notelab = mergeCatalogue([stale({})]).find((p) => p.id === "proj-notelab");
  assert.equal(notelab?.name, "NoteLab");
  assert.match(notelab?.notes ?? "", /ClassicBrandCo\/NoteLab/);
  assert.match(notelab?.summary ?? "", /Vocal Lab/);
});

test("an untouched NoteLab2 catalogue record is migrated to the permanent source/mirror identity", () => {
  const oldSummary = "Creation and learning workspace for FL Studio: full-song arrangements, phrase-based composer engines, Uganda instrumental packs, Vocal Lab and Vocal Repair, piano roll, AI Studio. Works offline as a PWA. Five themes (dark, light, paper, midnight, forest).";
  const oldNotes = "Repo: Classic4440/NoteLab2 (private). Architecture: docs/SYSTEM_MAP.md and docs/COMPOSER_ENGINE.md in that repo. Installs, tests and builds run in GitHub Actions.";
  const old = stale({ name: "NoteLab2", summary: oldSummary, stack: "React 18, TypeScript, Vite, Tailwind, Tone.js, Supabase, Cloudflare Workers", notes: oldNotes });
  const migrated = mergeCatalogue([old]).find((p) => p.id === "proj-notelab");
  assert.equal(migrated?.name, "NoteLab");
  assert.match(migrated?.notes ?? "", /ClassicBrandCo\/NoteLab/);
});

test("an entry the owner edited is kept as written", () => {
  const edited = stale({ summary: "My own words", notes: "keep" });
  const notelab = mergeCatalogue([edited]).find((p) => p.id === "proj-notelab");
  assert.equal(notelab?.summary, "My own words");
  assert.equal(notelab?.notes, "keep");
});

test("unrelated projects survive and merging twice changes nothing", () => {
  const mine: Project = { id: "proj-mine", name: "Mine", summary: "x", stack: "y", status: "active", href: "", notes: "" };
  const once = mergeCatalogue([mine]);
  assert.ok(once.some((p) => p.id === "proj-mine"));
  assert.deepEqual(mergeCatalogue(once), once);
});
