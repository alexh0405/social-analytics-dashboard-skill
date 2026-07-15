import { NextResponse } from "next/server";
import { loadCredential, callbackUrl } from "@/lib/credentials";
import { signOAuthState } from "@/lib/crypto";
import { getAdapter } from "@/lib/platforms";
import type { Platform } from "@/lib/types";

export async function GET(_request: Request, context: { params: Promise<{ platform: string }> }) {
  try {
    const { platform } = await context.params;
    const adapter = getAdapter(platform);
    const credential = await loadCredential(platform as Platform);
    return NextResponse.redirect(adapter.authorizationUrl(credential, callbackUrl(platform as Platform, credential), signOAuthState(platform)));
  } catch (error) {
    return NextResponse.redirect(new URL(`/setup?error=${encodeURIComponent(error instanceof Error ? error.message : "OAuth konnte nicht gestartet werden")}`, process.env.PUBLIC_BASE_URL || "http://127.0.0.1:3000"));
  }
}
