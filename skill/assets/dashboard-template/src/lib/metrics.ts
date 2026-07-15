import type { CanonicalMetric } from "./types";

const aliases: Record<string, CanonicalMetric> = {
  views: "views",
  view_count: "views",
  video_view_count: "views",
  reach: "reach",
  members_reached: "reach",
  impressions: "impressions",
  impression: "impressions",
  impression_count: "impressions",
  followers_count: "followers",
  follower_count: "followers",
  subscriber_count: "followers",
  estimated_minutes_watched: "watch_minutes",
  average_view_duration: "average_view_duration",
};

export function canonicalMetric(source: string): CanonicalMetric | undefined {
  return aliases[source.toLowerCase()];
}

export function engagementTotal(values: Record<string, unknown>): number {
  return ["likes", "like_count", "comments", "comment_count", "shares", "share_count", "saved", "reactions"]
    .map((key) => Number(values[key] ?? 0))
    .filter(Number.isFinite)
    .reduce((sum, value) => sum + value, 0);
}
