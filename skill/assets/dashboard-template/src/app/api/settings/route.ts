import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { encryptSecret } from "@/lib/crypto";
import { callbackUrl } from "@/lib/credentials";
import { platforms, type Platform } from "@/lib/types";

const schema = z.object({
  platform: z.enum(platforms),
  clientId: z.string().min(2),
  clientSecret: z.string().min(2),
  organizationId: z.string().optional(),
  baseUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  const credentials = await db.developerCredential.findMany({ select: { platform: true, organizationId: true, baseUrl: true, updatedAt: true } });
  const connections = await db.connection.findMany({ select: { id: true, platform: true, displayName: true, status: true, lastSyncAt: true, lastError: true } });
  return NextResponse.json({
    credentials: credentials.map((item) => ({ ...item, callbackUrl: callbackUrl(item.platform as Platform, { clientId: "", clientSecret: "", baseUrl: item.baseUrl }) })),
    connections,
  });
}

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Bitte alle Pflichtfelder korrekt ausfuellen." }, { status: 400 });
  const { platform, clientId, clientSecret, organizationId, baseUrl } = parsed.data;
  await db.developerCredential.upsert({
    where: { platform },
    create: { platform, clientId: encryptSecret(clientId), clientSecret: encryptSecret(clientSecret), organizationId: organizationId || null, baseUrl: baseUrl || null },
    update: { clientId: encryptSecret(clientId), clientSecret: encryptSecret(clientSecret), organizationId: organizationId || null, baseUrl: baseUrl || null },
  });
  return NextResponse.json({ ok: true, callbackUrl: callbackUrl(platform, { clientId, clientSecret, baseUrl }) });
}
