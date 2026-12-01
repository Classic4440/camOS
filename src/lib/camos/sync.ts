import { mergeCatalogue } from "./catalogue";
import { useSyncExternalStore } from "react";
import { deskSnapshot, mergeOtpVault, parseDeskFile } from "./backup";
import { canPushForOwner, resolveOwnerDesk } from "./local-owner";
import { lockVault } from "./otp-vault";
import { seed } from "./seed";
import { accessToken, currentOwner } from "./owner-session";
import { claimOwner, fetchRemoteDesk, saveRemoteDesk } from "./remote";
import { useDesk } from "./store";
import type { DeskData, OtpVault } from "./types";

const STAMP = "camos-supabase-at";
const LOCAL_OWNER_KEY = "camos-local-owner-id";
const LOCAL_DESK_PREFIX = "camos-local-desk:";
const FOREIGN_VAULT_KEY = "camos-foreign-otp-vault";

export type SyncState =
  | { state: "checking" }
  | { state: "saved"; at: string }
  | { state: "saving" }
  | { state: "needs-setup" }
  | { state: "choose" }
  | { state: "locked" }
  | { state: "offline"; at: string | null; error: string };

let snapshot: SyncState = { state: "checking" };
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let applying = false;
let started = false;
let lastSent = "";
let lastSyncedOwnerId: string | null = null;
let onlineBound = false;

function emit(next: SyncState) {
  snapshot = next;
  for (const listener of listeners) listener();
}

function stampKey(userId: string): string {
  return `${STAMP}:${userId}`;
}

function stamp(userId?: string | null): string | null {
  try {
    if (!userId) return localStorage.getItem(STAMP);
    return localStorage.getItem(stampKey(userId));
  } catch {
    return null;
  }
}

function setStamp(userId: string, value: string) {
  localStorage.setItem(stampKey(userId), value);
  // Do not retain a browser-global timestamp that could be mistaken for another account.
}

function foreignVaultKey(userId: string): string {
  return `${FOREIGN_VAULT_KEY}:${userId}`;
}

function storeForeignVault(vault: OtpVault | null, userId: string) {
  try {
    const key = foreignVaultKey(userId);
    if (!vault) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(vault));
  } catch {
    // ignore quota / private mode
  }
}

/** Pending foreign vault from another device (different keys). Used by stage-2 import UI. */
export function readForeignVault(): OtpVault | null {
  const owner = currentOwner();
  if (!owner) return null;
  try {
    const raw = localStorage.getItem(foreignVaultKey(owner.id));
    if (!raw) return null;
    return JSON.parse(raw) as OtpVault;
  } catch {
    return null;
  }
}

export function clearForeignVault(): void {
  const owner = currentOwner();
  if (owner) storeForeignVault(null, owner.id);
}

/** True when this browser has no real codes vault yet (safe to auto-pull cloud). */
function localLooksFresh(): boolean {
  const desk = useDesk.getState();
  return desk.otpVault == null && [
    desk.tasks, desk.decisions, desk.releases, desk.sessions, desk.royalties,
    desk.customers, desk.orders, desk.inventory, desk.quotes, desk.bugs,
    desk.techDecisions, desk.deploys, desk.txns, desk.trades, desk.paths,
    desk.exercises, desk.notes, desk.ideas, desk.campaigns, desk.memos,
  ].every((items) => items.length === 0);
}


function emptyDeskForMember(): DeskData {
  const starter = seed();
  return {
    ...starter,
    settings: {
      ...starter.settings,
      called: "Member",
      legalName: "",
      professional: "",
      artist: "",
      label: "",
      website: "",
      genres: [],
      daw: "",
      shop: "",
      shopLocation: "",
      services: [],
      focus: "",
      aiUsed: 0,
    },
    tasks: [], decisions: [], releases: [], sessions: [], royalties: [],
    customers: [], orders: [], inventory: [], quotes: [], projects: mergeCatalogue([]),
    bugs: [], techDecisions: [], deploys: [], txns: [], trades: [], paths: [],
    exercises: [], notes: [], ideas: [], campaigns: [], memos: [], otpVault: null,
  };
}

function readOwnerDesk(userId: string): DeskData | null {
  try {
    const raw = localStorage.getItem(`${LOCAL_DESK_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = parseDeskFile(JSON.stringify({ camos: 1, desk: JSON.parse(raw) }));
    return parsed.ok ? parsed.desk : null;
  } catch {
    return null;
  }
}

/** Keep each account's browser-local desk isolated before any sync can run. */
function prepareLocalDeskForOwner(userId: string): boolean {
  try {
    const previousOwnerId = localStorage.getItem(LOCAL_OWNER_KEY);
    if (previousOwnerId === userId) return true;

    const currentDesk = deskSnapshot(useDesk.getState());
    const cachedDesk = readOwnerDesk(userId);
    const selection = resolveOwnerDesk(previousOwnerId, userId, currentDesk, cachedDesk, emptyDeskForMember());

    if (selection.previous) {
      localStorage.setItem(`${LOCAL_DESK_PREFIX}${selection.previous.ownerId}`, JSON.stringify(selection.previous.desk));
    }
    // Persist the new owner binding before changing the visible desk. If storage
    // is unavailable, fail closed and do not expose the previous account's data.
    localStorage.setItem(LOCAL_OWNER_KEY, userId);
    if (selection.changed) {
      clearTimeout(timer);
      timer = undefined;
      lockVault();
      applying = true;
      useDesk.getState().replaceDesk(selection.desk);
      applying = false;
      lastSent = "";
      lastSyncedOwnerId = null;
      if (!previousOwnerId) {
        const legacyStamp = localStorage.getItem(STAMP);
        if (legacyStamp && !localStorage.getItem(stampKey(userId))) {
          localStorage.setItem(stampKey(userId), legacyStamp);
        }
        const legacyForeignVault = localStorage.getItem(FOREIGN_VAULT_KEY);
        if (legacyForeignVault && !localStorage.getItem(foreignVaultKey(userId))) {
          localStorage.setItem(foreignVaultKey(userId), legacyForeignVault);
        }
        localStorage.removeItem(FOREIGN_VAULT_KEY);
      }
      localStorage.removeItem(STAMP);
    }
    return true;
  } catch {
    applying = false;
    return false;
  }
}

/** True only after the persisted desk has been isolated to the active account. */
export function isDeskOwnerPrepared(): boolean {
  if (typeof window === "undefined" || !useDesk.persist.hasHydrated()) return false;
  const owner = currentOwner();
  if (!owner) return false;
  try {
    return localStorage.getItem(LOCAL_OWNER_KEY) === owner.id;
  } catch {
    return false;
  }
}

export function startDeskSync(): void {
  if (typeof window === "undefined") return;
  if (!currentOwner()) return;

  if (!onlineBound) {
    onlineBound = true;
    window.addEventListener("online", () => {
      if (currentOwner()) void reconcile();
    });
    // Visibility resume (phone unlocked / tab focused) also re-check.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && currentOwner()) void reconcile();
    });
  }

  if (started) {
    emit({ state: "checking" });
    void reconcile();
    return;
  }
  started = true;
  const boot = () => {
    const owner = currentOwner();
    if (!owner || !prepareLocalDeskForOwner(owner.id)) {
      emit({ state: "offline", at: null, error: "Could not isolate this account’s local desk. Browser storage is unavailable or full." });
      return;
    }
    emit({ state: "checking" });
    void reconcile();
  };
  if (useDesk.persist.hasHydrated()) boot();
  else useDesk.persist.onFinishHydration(boot);

  useDesk.subscribe(() => {
    if (applying) return;
    if (snapshot.state === "needs-setup" || snapshot.state === "checking" || snapshot.state === "choose" || snapshot.state === "locked") return;
    const json = JSON.stringify(deskSnapshot(useDesk.getState()));
    if (json === lastSent) return;
    emit({ state: "saving" });
    clearTimeout(timer);
    timer = setTimeout(() => {
      void pushCurrent();
    }, 700);
  });
}

/** Force a full reconcile now (manual Sync button). */
export async function syncNow(): Promise<void> {
  emit({ state: "checking" });
  await reconcile();
}

async function waitForDeskHydration(): Promise<void> {
  if (useDesk.persist.hasHydrated()) return;
  await new Promise<void>((resolve) => {
    let unsubscribe: () => void = () => {};
    unsubscribe = useDesk.persist.onFinishHydration(() => {
      unsubscribe();
      resolve();
    });
  });
}

async function reconcile() {
  await waitForDeskHydration();
  const token = await accessToken();
  const owner = currentOwner();
  if (!token || !owner) {
    emit({ state: "locked" });
    return;
  }
  if (!prepareLocalDeskForOwner(owner.id)) {
    emit({ state: "offline", at: null, error: "Could not isolate this account’s local desk." });
    return;
  }
  const claim = await claimOwner(token);
  if (!claim.ok) {
    emit(claim.missing ? { state: "needs-setup" } : { state: "offline", at: stamp(owner.id), error: claim.error });
    return;
  }
  const remote = await fetchRemoteDesk(token, owner.id);
  if (!remote.ok) {
    emit(remote.missing ? { state: "needs-setup" } : { state: "offline", at: stamp(owner.id), error: remote.error });
    return;
  }
  if (currentOwner()?.id !== owner.id) return;
  if (!remote.desk || !remote.updatedAt) {
    // Do not silently upload a browser-wide legacy desk into a new account.
    if (!stamp(owner.id) && !localLooksFresh()) {
      emit({ state: "choose" });
      return;
    }
    lastSyncedOwnerId = owner.id;
    await pushCurrent();
    return;
  }
  const local = stamp(owner.id);
  if (!local) {
    // New device (or cleared storage).
    // If there is no local codes vault yet, auto-pull so Codes is not empty.
    if (localLooksFresh()) {
      applyRemote(owner.id, remote.desk, remote.updatedAt);
      return;
    }
    // Local already has a vault the user created here — ask rather than overwrite.
    emit({ state: "choose" });
    return;
  }
  if (remote.updatedAt > local) {
    applyRemote(owner.id, remote.desk, remote.updatedAt);
    return;
  }
  // Even when local is newer (or equal), still merge vault entries so codes added on
  // another device while offline are not lost when we next push.
  lastSyncedOwnerId = owner.id;
  const localVault = useDesk.getState().otpVault;
  const merged = mergeOtpVault(localVault, remote.desk.otpVault);
  if (merged.addedFromRemote > 0 || merged.foreignVault) {
    applying = true;
    if (merged.vault !== localVault) {
      useDesk.getState().setOtpVault(merged.vault);
    }
    if (merged.foreignVault) storeForeignVault(merged.foreignVault, owner.id);
    applying = false;
    // Push the merged vault up so both sides converge.
    await pushCurrent();
    return;
  }
  emit({ state: "saved", at: local });
}

function applyRemote(userId: string, desk: DeskData, at: string) {
  if (currentOwner()?.id !== userId || !prepareLocalDeskForOwner(userId)) return;
  const localVault = useDesk.getState().otpVault;
  const merged = mergeOtpVault(localVault, desk.otpVault);
  if (merged.foreignVault) storeForeignVault(merged.foreignVault, userId);

  applying = true;
  useDesk.getState().replaceDesk({ ...desk, projects: mergeCatalogue(desk.projects ?? []), otpVault: merged.vault });
  setStamp(userId, at);
  lastSent = JSON.stringify(deskSnapshot(useDesk.getState()));
  lastSyncedOwnerId = userId;
  applying = false;
  emit({ state: "saved", at });

  // If we pulled in remote entries into the local vault, push so cloud has the union.
  if (merged.addedFromRemote > 0) {
    void pushCurrent();
  }
}

async function pushCurrent(force = false) {
  await waitForDeskHydration();
  const token = await accessToken();
  const owner = currentOwner();
  if (!token || !owner) {
    emit({ state: "locked" });
    return;
  }
  if (!prepareLocalDeskForOwner(owner.id)) {
    emit({ state: "offline", at: null, error: "Could not isolate this account’s local desk." });
    return;
  }
  if (!canPushForOwner(lastSyncedOwnerId, owner.id, force)) {
    await reconcile();
    return;
  }
  if (force) lastSyncedOwnerId = owner.id;
  const result = await saveRemoteDesk(token, owner.id, useDesk.getState());
  if (currentOwner()?.id !== owner.id) return;
  if (!result.ok) {
    emit(result.missing ? { state: "needs-setup" } : { state: "offline", at: stamp(owner.id), error: result.error });
    return;
  }
  setStamp(owner.id, result.updatedAt);
  lastSyncedOwnerId = owner.id;
  lastSent = JSON.stringify(deskSnapshot(useDesk.getState()));
  emit({ state: "saved", at: result.updatedAt });
}

export async function uploadThisBrowser(): Promise<void> {
  emit({ state: "saving" });
  await pushCurrent(true);
}

export async function downloadCloud(): Promise<void> {
  emit({ state: "checking" });
  await waitForDeskHydration();
  const token = await accessToken();
  const owner = currentOwner();
  if (!token || !owner) {
    emit({ state: "locked" });
    return;
  }
  if (!prepareLocalDeskForOwner(owner.id)) {
    emit({ state: "offline", at: null, error: "Could not isolate this account’s local desk." });
    return;
  }
  const remote = await fetchRemoteDesk(token, owner.id);
  if (!remote.ok || !remote.desk || !remote.updatedAt) {
    emit({ state: "offline", at: stamp(owner.id), error: remote.ok ? "Nothing is stored in Supabase yet." : remote.error });
    return;
  }
  applyRemote(owner.id, remote.desk, remote.updatedAt);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDeskSync(): SyncState {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}
