import type { DeskData, OtpEntry, OtpVault } from "./types";
import { vaultIdentity } from "./otp-vault";

const ARRAYS = [
  "tasks",
  "decisions",
  "releases",
  "sessions",
  "royalties",
  "customers",
  "orders",
  "inventory",
  "quotes",
  "projects",
  "bugs",
  "techDecisions",
  "deploys",
  "txns",
  "trades",
  "paths",
  "exercises",
  "notes",
  "ideas",
  "campaigns",
  "memos",
] as const satisfies readonly (keyof DeskData)[];

export function deskSnapshot(data: DeskData): DeskData {
  const desk = { settings: data.settings } as DeskData;
  for (const key of ARRAYS) {
    assign(desk, data, key);
  }
  desk.otpVault = data.otpVault ?? null;
  return desk;
}

function assign<K extends (typeof ARRAYS)[number]>(desk: DeskData, data: DeskData, key: K) {
  desk[key] = data[key];
}

export function serializeDesk(data: DeskData): string {
  return JSON.stringify({ camos: 1, desk: deskSnapshot(data) }, null, 2);
}

export function parseDeskFile(text: string): { ok: true; desk: DeskData } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "That file is not JSON." };
  }
  if (!parsed || typeof parsed !== "object") return { ok: false, error: "That file is not a CamOS desk." };
  const body = parsed as { camos?: unknown; desk?: unknown };
  if (body.camos !== 1 || !body.desk || typeof body.desk !== "object") {
    return { ok: false, error: "This is not a CamOS desk file." };
  }
  const desk = body.desk as Partial<DeskData>;
  if (!desk.settings || typeof desk.settings !== "object" || typeof desk.settings.called !== "string") {
    return { ok: false, error: "The desk file has no name for you." };
  }
  for (const key of ARRAYS) {
    if (!Array.isArray(desk[key])) return { ok: false, error: `The desk file is missing ${key}.` };
  }
  const otpVault = normalizeOtp(desk.otpVault);
  if (otpVault === "bad") return { ok: false, error: "The code vault in this file is unreadable." };
  return { ok: true, desk: { ...(desk as DeskData), otpVault } };
}

function normalizeOtp(value: unknown): OtpVault | null | "bad" {
  if (value == null) return null;
  if (typeof value !== "object") return "bad";
  const vault = value as OtpVault;
  if (!Array.isArray(vault.entries)) return "bad";
  for (const entry of vault.entries) {
    if (!entry || typeof entry.id !== "string" || typeof entry.cipher !== "string" || typeof entry.iv !== "string") {
      return "bad";
    }
  }
  if (vault.version === 2) {
    if (
      typeof vault.passSalt !== "string" ||
      typeof vault.recoverySalt !== "string" ||
      typeof vault.dekCipherPass !== "string" ||
      typeof vault.dekIvPass !== "string" ||
      typeof vault.dekCipherRec !== "string" ||
      typeof vault.dekIvRec !== "string"
    ) {
      return "bad";
    }
    return vault;
  }
  if (vault.version === 1) {
    if (typeof vault.salt !== "string" || typeof vault.check !== "string" || typeof vault.checkIv !== "string") {
      return "bad";
    }
    return vault;
  }
  return "bad";
}

export type VaultMergeResult = {
  vault: OtpVault | null;
  /** Entries that existed only on the other side and were added. */
  addedFromRemote: number;
  /** True when local and remote are different vaults (different keys). Remote was kept aside. */
  foreignVault: OtpVault | null;
};

/**
 * Merge two OTP vaults without data loss.
 * - Same vault identity → union entries by id (prefer newer `created`).
 * - Different vaults → keep local, return remote as `foreignVault` for later import UI.
 * - One side empty → take the other.
 */
export function mergeOtpVault(local: OtpVault | null, remote: OtpVault | null): VaultMergeResult {
  if (!local && !remote) return { vault: null, addedFromRemote: 0, foreignVault: null };
  if (!local) return { vault: remote, addedFromRemote: remote?.entries.length ?? 0, foreignVault: null };
  if (!remote) return { vault: local, addedFromRemote: 0, foreignVault: null };

  const localId = vaultIdentity(local);
  const remoteId = vaultIdentity(remote);

  if (localId !== remoteId) {
    // Different encryption keys — cannot merge secrets. Keep local; stash remote.
    return { vault: local, addedFromRemote: 0, foreignVault: remote };
  }

  // Same vault: merge entries by id.
  const byId = new Map<string, OtpEntry>();
  for (const entry of local.entries) byId.set(entry.id, entry);
  let addedFromRemote = 0;
  for (const entry of remote.entries) {
    const existing = byId.get(entry.id);
    if (!existing) {
      byId.set(entry.id, entry);
      addedFromRemote += 1;
    } else if (entry.created > existing.created) {
      byId.set(entry.id, entry);
    }
  }

  const entries = Array.from(byId.values()).sort((a, b) => (a.created < b.created ? 1 : -1));
  const updatedAt = [local.updatedAt, remote.updatedAt, new Date().toISOString()].filter(Boolean).sort().pop();

  if (local.version === 2 && remote.version === 2) {
    return {
      vault: {
        ...local,
        vaultId: local.vaultId || remote.vaultId || localId,
        updatedAt,
        entries,
      },
      addedFromRemote,
      foreignVault: null,
    };
  }

  // v1 or mixed same-identity (rare)
  return {
    vault: {
      ...local,
      vaultId: local.vaultId || remote.vaultId || localId,
      updatedAt,
      entries,
    } as OtpVault,
    addedFromRemote,
    foreignVault: null,
  };
}
