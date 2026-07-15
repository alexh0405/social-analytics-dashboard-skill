import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

function keyFromEnv(): Buffer {
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (!raw || !/^[a-f0-9]{64}$/i.test(raw)) throw new Error("APP_ENCRYPTION_KEY muss 64 Hex-Zeichen enthalten.");
  return Buffer.from(raw, "hex");
}

export function encryptSecret(value: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFromEnv(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

export function decryptSecret(value: string): string {
  const [ivRaw, tagRaw, bodyRaw] = value.split(".");
  if (!ivRaw || !tagRaw || !bodyRaw) throw new Error("Ungueltiges Secret-Format.");
  const decipher = createDecipheriv("aes-256-gcm", keyFromEnv(), Buffer.from(ivRaw, "base64url"));
  decipher.setAuthTag(Buffer.from(tagRaw, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(bodyRaw, "base64url")), decipher.final()]).toString("utf8");
}

function stateSecret(): string {
  const value = process.env.OAUTH_STATE_SECRET;
  if (!value) throw new Error("OAUTH_STATE_SECRET fehlt.");
  return value;
}

export function signOAuthState(platform: string): string {
  const payload = Buffer.from(JSON.stringify({ platform, nonce: randomBytes(16).toString("hex"), expires: Date.now() + 10 * 60_000 })).toString("base64url");
  const signature = createHmac("sha256", stateSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyOAuthState(value: string, expectedPlatform: string): boolean {
  try {
    const [payload, signature] = value.split(".");
    const expected = createHmac("sha256", stateSecret()).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { platform: string; expires: number };
    return parsed.platform === expectedPlatform && parsed.expires > Date.now();
  } catch {
    return false;
  }
}
