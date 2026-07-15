import { db } from "@/lib/db";

function csv(value: unknown): string {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export async function GET() {
  const rows = await db.content.findMany({ include: { connection: { select: { platform: true, displayName: true } }, snapshots: { orderBy: { recordedAt: "desc" } } } });
  const header = ["Plattform", "Account", "Content-ID", "Typ", "Titel", "Veroeffentlicht", "Metrik", "Wert", "Zeitpunkt"];
  const lines = rows.flatMap((item) => item.snapshots.map((metric) => [item.connection.platform, item.connection.displayName, item.externalId, item.type, item.title, item.publishedAt.toISOString(), metric.canonicalMetric ?? metric.sourceMetric, metric.value, metric.recordedAt.toISOString()]));
  const body = [header, ...lines].map((line) => line.map(csv).join(",")).join("\n");
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=social-analytics.csv" } });
}
