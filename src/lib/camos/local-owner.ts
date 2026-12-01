/** Select a browser-local desk without ever reusing another account's data. */
export function resolveOwnerDesk<T>(
  previousOwnerId: string | null,
  nextOwnerId: string,
  currentDesk: T,
  cachedDesk: T | null,
  emptyDesk: T,
): { desk: T; previous: { ownerId: string; desk: T } | null; changed: boolean } {
  if (previousOwnerId === nextOwnerId) {
    return { desk: currentDesk, previous: null, changed: false };
  }

  if (!previousOwnerId) {
    // First account after the migration inherits the legacy local desk.
    return { desk: cachedDesk ?? currentDesk, previous: null, changed: true };
  }

  return {
    desk: cachedDesk ?? emptyDesk,
    previous: { ownerId: previousOwnerId, desk: currentDesk },
    changed: true,
  };
}

/** A delayed write from another account must never be reused after an account switch. */
export function canPushForOwner(
  lastSyncedOwnerId: string | null,
  nextOwnerId: string,
  force = false,
): boolean {
  return force || lastSyncedOwnerId === nextOwnerId;
}
