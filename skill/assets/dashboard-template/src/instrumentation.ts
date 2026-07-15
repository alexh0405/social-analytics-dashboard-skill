export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const globalScheduler = globalThis as unknown as { socialSyncTimer?: NodeJS.Timeout };
  if (globalScheduler.socialSyncTimer) return;
  const { syncStaleConnections } = await import("./lib/sync");
  setTimeout(() => void syncStaleConnections(), 5_000);
  globalScheduler.socialSyncTimer = setInterval(() => void syncStaleConnections(), 3 * 60 * 60 * 1000);
}
