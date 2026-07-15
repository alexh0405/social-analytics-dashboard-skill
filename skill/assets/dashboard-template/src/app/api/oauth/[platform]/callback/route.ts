import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { encryptSecret, verifyOAuthState } from "@/lib/crypto";
import { loadCredential, callbackUrl } from "@/lib/credentials";
import { getAdapter } from "@/lib/platforms";
import type { Platform } from "@/lib/types";

export async function GET(request: Request, context: { params: Promise<{ platform: string }> }) {
  const base = process.env.PUBLIC_BASE_URL || "http://127.0.0.1:3000";
  try {
    const { platform } = await context.params;
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state || !verifyOAuthState(state, platform)) throw new Error("Ungueltiger oder abgelaufener OAuth-Callback.");
    const adapter = getAdapter(platform);
    const credential = await loadCredential(platform as Platform);
    const token = await adapter.exchangeCode(credential, callbackUrl(platform as Platform, credential), code);
    const temp = { id: "new", externalId: "pending", accessToken: token.accessToken, refreshToken: token.refreshToken, tokenExpiresAt: token.expiresIn ? new Date(Date.now() + token.expiresIn * 1000) : null };
    const account = await adapter.fetchAccount(temp, credential);
    await db.connection.upsert({
      where: { platform_externalId: { platform, externalId: account.externalId } },
      create: { platform, externalId: account.externalId, displayName: account.displayName, accessToken: encryptSecret(token.accessToken), refreshToken: token.refreshToken ? encryptSecret(token.refreshToken) : null, tokenExpiresAt: temp.tokenExpiresAt, scopes: token.scopes },
      update: { displayName: account.displayName, accessToken: encryptSecret(token.accessToken), refreshToken: token.refreshToken ? encryptSecret(token.refreshToken) : undefined, tokenExpiresAt: temp.tokenExpiresAt, scopes: token.scopes, status: "connected", lastError: null },
    });
    return NextResponse.redirect(new URL(`/setup?connected=${platform}`, base));
  } catch (error) {
    return NextResponse.redirect(new URL(`/setup?error=${encodeURIComponent(error instanceof Error ? error.message : "OAuth fehlgeschlagen")}`, base));
  }
}
