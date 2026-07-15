import { beforeEach, describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret, signOAuthState, verifyOAuthState } from "@/lib/crypto";

describe("local secret protection", () => {
  beforeEach(() => {
    process.env.APP_ENCRYPTION_KEY = "a".repeat(64);
    process.env.OAUTH_STATE_SECRET = "state-test-secret";
  });

  it("encrypts and decrypts without storing plaintext", () => {
    const encrypted = encryptSecret("client-secret");
    expect(encrypted).not.toContain("client-secret");
    expect(decryptSecret(encrypted)).toBe("client-secret");
  });

  it("rejects modified oauth state and wrong providers", () => {
    const state = signOAuthState("youtube");
    expect(verifyOAuthState(state, "youtube")).toBe(true);
    expect(verifyOAuthState(state, "tiktok")).toBe(false);
    expect(verifyOAuthState(`${state}x`, "youtube")).toBe(false);
  });
});
