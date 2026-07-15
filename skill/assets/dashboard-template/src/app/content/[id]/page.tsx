import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export default async function ContentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await db.content.findUnique({ where: { id }, include: { connection: true, snapshots: { orderBy: { recordedAt: "desc" } } } });
  if (!item) notFound();
  const latest = new Map<string, typeof item.snapshots[number]>();
  for (const metric of item.snapshots) if (!latest.has(metric.sourceMetric)) latest.set(metric.sourceMetric, metric);
  return <><Link href="/" className="muted text-sm font-bold">← Zur Übersicht</Link><header className="mt-5"><span className="pill bg-violet-100 text-violet-800 capitalize">{item.connection.platform} · {item.type}</span><h1 className="mt-4 max-w-4xl text-3xl font-black">{item.title || item.description?.slice(0, 120) || item.externalId}</h1><p className="muted mt-2">Veröffentlicht am {item.publishedAt.toLocaleString("de-DE")}</p></header><section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[...latest.values()].map((metric) => <div className="card p-5" key={metric.sourceMetric}><p className="muted text-sm">{metric.canonicalMetric ?? metric.sourceMetric}</p><p className="mt-2 text-2xl font-black">{metric.value.toLocaleString("de-DE")}</p><p className="muted mt-1 text-xs">Quelle: {metric.sourceMetric}</p></div>)}</section>{item.permalink && <a className="mt-6 inline-flex rounded-xl bg-accent px-4 py-3 font-bold text-white" href={item.permalink} target="_blank" rel="noreferrer">Original öffnen</a>}</>;
}
