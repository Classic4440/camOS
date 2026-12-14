import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const shell = read("../src/components/camos/shell.tsx");
const ui = read("../src/components/camos/ui.tsx");
const styles = read("../src/styles.css");

test("mobile navigation is bottom anchored and safe-area aware", () => {
  assert.match(shell, /camos-mobile-dock fixed inset-x-0 bottom-0/);
  assert.match(shell, /grid-cols-5/);
  assert.match(styles, /height: calc\(3\.5rem \+ env\(safe-area-inset-bottom/);
  assert.doesNotMatch(shell, /aria-label="Open index"/);
});

test("desktop navigation can collapse without losing accessible labels", () => {
  assert.match(shell, /sidebarCollapsed/);
  assert.match(shell, /aria-label=\{sidebarCollapsed \? "Expand sidebar" : "Collapse sidebar"\}/);
  assert.match(shell, /title=\{compact \? item.label : undefined\}/);
});

test("global search is kept in sticky translucent chrome", () => {
  assert.match(shell, /<header className="sticky top-0/);
  assert.match(shell, /backdrop-blur-xl/);
  assert.match(shell, /Search/);
});

test("primary actions in editing panels remain reachable at the bottom on mobile", () => {
  assert.match(ui, /camos-panel-scroll/);
  assert.match(styles, /\.camos-panel-scroll \.bg-ink\s*\{[\s\S]*?position: sticky;[\s\S]*?bottom: 0;/);
});

test("Better Auth 1.7 uses the standard social OAuth client and callback route", () => {
  const client = read("../src/lib/auth/client.ts");
  const popup = read("../src/lib/auth/popup.server.ts");
  const providers = read("../src/lib/auth/providers.ts");
  const preview = read("../src/lib/auth/preview.ts");
  assert.match(client, /authClient\.signIn\.social\(/);
  assert.doesNotMatch(client, /genericOAuthClient|signIn\.oauth2/);
  assert.match(popup, /auth\.api\.signInSocial\(/);
  assert.doesNotMatch(popup, /signInWithOAuth2/);
  assert.match(providers, /api\/auth\/callback/);
  assert.match(preview, /api\/auth\/callback/);
});
