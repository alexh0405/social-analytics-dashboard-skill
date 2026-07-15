import { db } from "./db";
import { decryptSecret } from "./crypto";
import type { Platform, ProviderCredential } from "./types";

export async function loadCredential(platform: Platform): Promise<ProviderCredential> {
  const stored = await db.developerCredential.findUnique({ where: { platform } });
  if (!stored) throw new Error(`Developer-App fuer ${platform} ist noch nicht eingerichtet.`);
  return {
    clientId: decryptSecret(stored.clientId),
    clientSecret: decryptSecret(stored.clientSecret),
    organizationId: stored.organizationId,
    baseUrl: stored.baseUrl,
  };
}

export function callbackUrl(platform: Platform, credential?: ProviderCredential): string {
  const base = credential?.baseUrl || process.env.PUBLIC_BASE_URL || "http://127.0.0.1:3000";
  return `${base.replace(/\/$/, "")}/api/oauth/${platform}/callback`;
}
