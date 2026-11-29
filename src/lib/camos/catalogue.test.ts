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
  assert.match(notelab?.name ?? "", /NoteLab2/);
  assert.match(notelab?.summary ?? "", /Vocal Lab/);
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
