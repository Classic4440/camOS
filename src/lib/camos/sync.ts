import { mergeCatalogue } from "./catalogue";
import { useSyncExternalStore } from "react";
import { deskSnapshot, mergeOtpVault } from "./backup";
import { accessToken, currentOwner } from "./owner-session";
import { claimOwner, fetchRemoteDesk, saveRemoteDesk } from "./remote";
import { useDesk } from "./store";
import type { DeskData, OtpVault } from "./types";

const STAMP = "camos-supabase-at";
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
    return localStorage.getItem(stampKey(userId)) ?? localStorage.getItem(STAMP);
  } catch {
    return null;
  }
}

function setStamp(userId: string, value: string) {
  localStorage.setItem(stampKey(userId), value);
  // Keep legacy key for older builds during transition.
  localStorage.setItem(STAMP, value);
}

function storeForeignVault(vault: OtpVault | null) {
  try {
    if (!vault) localStorage.removeItem(FOREIGN_VAULT_KEY);
    else localStorage.setItem(FOREIGN_VAULT_KEY, JSON.stringify(vault));
  } catch {
    // ignore quota / private mode
  }
}

/** Pending foreign vault from another device (different keys). Used by stage-2 import UI. */
export function readForeignVault(): OtpVault | null {
  try {
    const raw = localStorage.getItem(FOREIGN_VAULT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OtpVault;
  } catch {
    return null;
  }
}

export function clearForeignVault(): void {
  storeForeignVault(null);
}

/** True when this browser has no real codes vault yet (safe to auto-pull cloud). */
function localLooksFresh(): boolean {
  const desk = useDesk.getState();
  return desk.otpVault == null;
}

export function startDeskSync(): void {
  if (typeof window === "undefined") return;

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
    void reconcile();
    return;
  }
  started = true;
  const boot = () => {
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

async function reconcile() {
  const token = await accessToken();
  const owner = currentOwner();
  if (!token || !owner) {
    emit({ state: "locked" });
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
  if (!remote.desk || !remote.updatedAt) {
    // Cloud empty — push this device so other devices can pull later.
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
  const localVault = useDesk.getState().otpVault;
  const merged = mergeOtpVault(localVault, remote.desk.otpVault);
  if (merged.addedFromRemote > 0 || merged.foreignVault) {
    applying = true;
    if (merged.vault !== localVault) {
      useDesk.getState().setOtpVault(merged.vault);
    }
    if (merged.foreignVault) storeForeignVault(merged.foreignVault);
    applying = false;
    // Push the merged vault up so both sides converge.
    await pushCurrent();
    return;
  }
  emit({ state: "saved", at: local });
}

function applyRemote(userId: string, desk: DeskData, at: string) {
  const localVault = useDesk.getState().otpVault;
  const merged = mergeOtpVault(localVault, desk.otpVault);
  if (merged.foreignVault) storeForeignVault(merged.foreignVault);

  applying = true;
  useDesk.getState().replaceDesk({ ...desk, projects: mergeCatalogue(desk.projects ?? []), otpVault: merged.vault });
  setStamp(userId, at);
  lastSent = JSON.stringify(deskSnapshot(useDesk.getState()));
  applying = false;
  emit({ state: "saved", at });

  // If we pulled in remote entries into the local vault, push so cloud has the union.
  if (merged.addedFromRemote > 0) {
    void pushCurrent();
  }
}

async function pushCurrent() {
  const token = await accessToken();
  const owner = currentOwner();
  if (!token || !owner) {
    emit({ state: "locked" });
    return;
  }
  const result = await saveRemoteDesk(token, owner.id, useDesk.getState());
  if (!result.ok) {
    emit(result.missing ? { state: "needs-setup" } : { state: "offline", at: stamp(owner.id), error: result.error });
    return;
  }
  setStamp(owner.id, result.updatedAt);
  lastSent = JSON.stringify(deskSnapshot(useDesk.getState()));
  emit({ state: "saved", at: result.updatedAt });
}

export async function uploadThisBrowser(): Promise<void> {
  emit({ state: "saving" });
  await pushCurrent();
}

export async function downloadCloud(): Promise<void> {
  emit({ state: "checking" });
  const token = await accessToken();
  const owner = currentOwner();
  if (!token || !owner) {
    emit({ state: "locked" });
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
