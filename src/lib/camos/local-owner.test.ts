import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canPushForOwner, resolveOwnerDesk } from "./local-owner.ts";

describe("account-local desk isolation", () => {
  it("keeps the current desk when the same account signs back in", () => {
    const current = { private: "owner-a" };
    const result = resolveOwnerDesk("owner-a", "owner-a", current, null, { private: "" });
    assert.equal(result.desk, current);
    assert.equal(result.previous, null);
    assert.equal(result.changed, false);
  });

  it("saves the previous account and starts a new account with an empty desk", () => {
    const previous = { private: "owner-a" };
    const empty = { private: "" };
    const result = resolveOwnerDesk("owner-a", "member-b", previous, null, empty);
    assert.equal(result.desk, empty);
    assert.deepEqual(result.previous, { ownerId: "owner-a", desk: previous });
    assert.equal(result.changed, true);
  });

  it("restores only the target account's own cached desk", () => {
    const previous = { private: "owner-a" };
    const cached = { private: "member-b" };
    const result = resolveOwnerDesk("owner-a", "member-b", previous, cached, { private: "" });
    assert.equal(result.desk, cached);
    assert.deepEqual(result.previous, { ownerId: "owner-a", desk: previous });
  });

  it("preserves the legacy desk for the first account binding", () => {
    const legacy = { private: "pre-migration owner data" };
    const result = resolveOwnerDesk(null, "owner-a", legacy, null, { private: "" });
    assert.equal(result.desk, legacy);
    assert.equal(result.previous, null);
  });

  it("prefers a saved per-account desk over the unbound legacy store", () => {
    const legacy = { private: "unbound legacy data" };
    const cached = { private: "owner-a cached data" };
    const result = resolveOwnerDesk(null, "owner-a", legacy, cached, { private: "" });
    assert.equal(result.desk, cached);
  });
});

describe("owner-bound sync writes", () => {
  it("blocks a stale timer after the active account changes", () => {
    assert.equal(canPushForOwner("owner-a", "member-b"), false);
  });

  it("allows normal writes only after that account has reconciled", () => {
    assert.equal(canPushForOwner("member-b", "member-b"), true);
  });

  it("allows an explicit user-confirmed upload before reconciliation", () => {
    assert.equal(canPushForOwner("owner-a", "member-b", true), true);
  });
});
