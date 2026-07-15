import { describe, expect, it } from "vitest";
import { getAdapter } from "@/lib/platforms";

const credential = { clientId: "client", clientSecret: "secret" };

describe("platform adapters", () => {
  for (const platform of ["instagram", "tiktok", "linkedin", "youtube"] as const) {
    it(`creates a state-bound authorization URL for ${platform}`, () => {
      const url = getAdapter(platform).authorizationUrl(credential, `http://127.0.0.1:3000/api/oauth/${platform}/callback`, "signed-state");
      expect(url).toContain("signed-state");
      expect(url).toContain("client");
    });
  }

  it("rejects unsupported platforms", () => {
    expect(() => getAdapter("unknown")).toThrow(/Nicht unterstuetzte Plattform/);
  });
});
