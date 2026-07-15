import { describe, expect, it } from "vitest";
import { canonicalMetric, engagementTotal } from "@/lib/metrics";

describe("metric normalization", () => {
  it("keeps reach, views and impressions distinct", () => {
    expect(canonicalMetric("view_count")).toBe("views");
    expect(canonicalMetric("reach")).toBe("reach");
    expect(canonicalMetric("impression_count")).toBe("impressions");
  });

  it("sums only known engagement values", () => {
    expect(engagementTotal({ like_count: 10, comment_count: 3, share_count: 2, views: 500 })).toBe(15);
  });
});
