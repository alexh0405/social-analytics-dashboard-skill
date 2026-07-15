import { db } from "@/lib/db";
import { demoContent, demoSeries, demoSummary } from "@/lib/demo";
import { Dashboard } from "@/components/dashboard";

export const dynamic = "force-dynamic";

function label(platform: string) { return platform.charAt(0).toUpperCase() + platform.slice(1); }
function format(value: number) { return new Intl.NumberFormat("de-DE", { notation: value > 999_999 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value); }

export default async function Home() {
  const connections = await db.connection.findMany({ include: { snapshots: { orderBy: { recordedAt: "asc" } }, contents: { include: { snapshots: { orderBy: { recordedAt: "desc" } } }, orderBy: { publishedAt: "desc" }, take: 12 } } });
  if (!connections.length) return <Dashboard summary={demoSummary} series={demoSeries} content={demoContent.map((row) => ({ ...row, views: row.views }))} demo />;

  const latest = new Map<string, number>();
  for (const connection of connections) for (const metric of connection.snapshots) if (!metric.contentId && metric.canonicalMetric) latest.set(`${connection.id}:${metric.canonicalMetric}`, metric.value);
  const sum = (metric: string) => connections.reduce((total, connection) => total + (latest.get(`${connection.id}:${metric}`) ?? 0), 0);
  const summary = [
    { label: "Follower gesamt", value: format(sum("followers")), change: "Aktueller Stand" },
    { label: "Views", value: format(sum("views")), change: "Verfügbare APIs" },
    { label: "Reach", value: format(sum("reach")), change: "Nicht geschätzt" },
    { label: "Interaktionen", value: format(sum("engagements")), change: "Originalwerte" },
  ];
  const days = new Map<string, Record<string, string | number>>();
  for (const connection of connections) for (const metric of connection.snapshots) {
    if (metric.canonicalMetric !== "views") continue;
    const date = metric.recordedAt.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
    const row = days.get(date) ?? { date };
    row[label(connection.platform)] = metric.value;
    days.set(date, row);
  }
  const content = connections.flatMap((connection) => connection.contents.map((item) => {
    const views = item.snapshots.find((metric) => metric.canonicalMetric === "views")?.value ?? null;
    const engagements = item.snapshots.find((metric) => metric.canonicalMetric === "engagements")?.value;
    return { id: item.id, platform: label(connection.platform), type: item.type, title: item.title || item.description?.slice(0, 80) || item.externalId, views, engagement: views && engagements ? `${((engagements / views) * 100).toFixed(1)} %` : "Nicht verfügbar" };
  })).sort((a, b) => (b.views ?? -1) - (a.views ?? -1)).slice(0, 10);
  return <Dashboard summary={summary} series={[...days.values()] as Array<Record<string, string | number> & { date: string }>} content={content} demo={false} />;
}
