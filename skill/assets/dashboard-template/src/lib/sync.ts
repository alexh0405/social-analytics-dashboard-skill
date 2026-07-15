import { db } from "./db";
import { decryptSecret, encryptSecret } from "./crypto";
import { loadCredential } from "./credentials";
import { getAdapter } from "./platforms";
import type { MetricValue, Platform } from "./types";

function snapshotTime(date = new Date()): Date {
  const bucket = 3 * 60 * 60 * 1000;
  return new Date(Math.floor(date.getTime() / bucket) * bucket);
}

async function saveMetrics(connectionId: string, contentId: string | null, contentKey: string, values: MetricValue[]) {
  for (const metric of values) {
    const recordedAt = snapshotTime(metric.recordedAt);
    await db.metricSnapshot.upsert({
      where: { connectionId_contentKey_sourceMetric_recordedAt: { connectionId, contentKey, sourceMetric: metric.sourceMetric, recordedAt } },
      create: { connectionId, contentId, contentKey, sourceMetric: metric.sourceMetric, canonicalMetric: metric.canonicalMetric, value: metric.value, unit: metric.unit ?? "count", recordedAt },
      update: { value: metric.value, canonicalMetric: metric.canonicalMetric, fetchedAt: new Date() },
    });
  }
}

export async function syncConnection(connectionId: string) {
  const stored = await db.connection.findUniqueOrThrow({ where: { id: connectionId } });
  const adapter = getAdapter(stored.platform);
  const credential = await loadCredential(stored.platform as Platform);
  const run = await db.syncRun.create({ data: { connectionId, status: "running" } });

  try {
    let accessToken = decryptSecret(stored.accessToken);
    let refreshToken = stored.refreshToken ? decryptSecret(stored.refreshToken) : undefined;
    if (stored.tokenExpiresAt && stored.tokenExpiresAt.getTime() < Date.now() + 5 * 60_000 && refreshToken) {
      const refreshed = await adapter.refreshAccessToken(credential, refreshToken);
      accessToken = refreshed.accessToken;
      refreshToken = refreshed.refreshToken ?? refreshToken;
      await db.connection.update({
        where: { id: connectionId },
        data: {
          accessToken: encryptSecret(accessToken), refreshToken: encryptSecret(refreshToken),
          tokenExpiresAt: refreshed.expiresIn ? new Date(Date.now() + refreshed.expiresIn * 1000) : null,
        },
      });
    }

    const connection = { ...stored, accessToken, refreshToken };
    const account = await adapter.fetchAccount(connection, credential);
    const content = await adapter.fetchContent(connection, credential);
    await saveMetrics(connectionId, null, "account", account.metrics);
    await db.rawApiPayload.create({ data: { connectionId, endpoint: "account", payload: JSON.stringify(account.raw) } });

    for (const item of content) {
      const saved = await db.content.upsert({
        where: { connectionId_externalId: { connectionId, externalId: item.externalId } },
        create: { connectionId, externalId: item.externalId, type: item.type, title: item.title, description: item.description, permalink: item.permalink, thumbnailUrl: item.thumbnailUrl, publishedAt: item.publishedAt, rawJson: JSON.stringify(item.raw) },
        update: { type: item.type, title: item.title, description: item.description, permalink: item.permalink, thumbnailUrl: item.thumbnailUrl, rawJson: JSON.stringify(item.raw) },
      });
      await saveMetrics(connectionId, saved.id, saved.externalId, item.metrics);
    }

    await db.connection.update({ where: { id: connectionId }, data: { displayName: account.displayName, externalId: account.externalId, status: "connected", lastError: null, lastSyncAt: new Date() } });
    await db.syncRun.update({ where: { id: run.id }, data: { status: "success", imported: content.length, finishedAt: new Date() } });
    return { imported: content.length };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unbekannter Synchronisierungsfehler";
    await db.connection.update({ where: { id: connectionId }, data: { status: "error", lastError: message } });
    await db.syncRun.update({ where: { id: run.id }, data: { status: "error", message, finishedAt: new Date() } });
    throw error;
  }
}

export async function syncStaleConnections() {
  const staleBefore = new Date(Date.now() - 3 * 60 * 60 * 1000);
  const connections = await db.connection.findMany({ where: { OR: [{ lastSyncAt: null }, { lastSyncAt: { lt: staleBefore } }] } });
  return Promise.allSettled(connections.map((connection) => syncConnection(connection.id)));
}
