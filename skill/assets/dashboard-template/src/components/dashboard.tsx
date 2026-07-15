"use client";

import Link from "next/link";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Summary = { label: string; value: string; change: string };
type Series = Record<string, string | number> & { date: string };
type ContentRow = { id?: string; platform: string; type: string; title: string; views: number | null; engagement: string };

const colors: Record<string, string> = { Instagram: "#ec4899", TikTok: "#111827", LinkedIn: "#2563eb", YouTube: "#ef4444" };

export function Dashboard({ summary, series, content, demo }: { summary: Summary[]; series: Series[]; content: ContentRow[]; demo: boolean }) {
  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><div className="flex items-center gap-2"><h1 className="text-3xl font-black tracking-tight">Performance auf einen Blick</h1>{demo && <span className="pill bg-amber-100 text-amber-800">Demo</span>}</div><p className="muted mt-2">Organische Performance aller verbundenen Kanäle.</p></div>
        <div className="flex gap-2"><a href="/api/export" className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-bold">CSV exportieren</a><Link href="/setup" className="rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white">Kanäle verbinden</Link></div>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => <div className="card p-5" key={item.label}><p className="muted text-sm font-semibold">{item.label}</p><p className="mt-3 text-3xl font-black">{item.value}</p><span className="mt-3 inline-block text-sm font-bold text-emerald-600">{item.change}</span></div>)}
      </section>

      <section id="wachstum" className="card mt-6 p-5 sm:p-7">
        <div className="flex items-end justify-between"><div><h2 className="text-xl font-black">Wachstum</h2><p className="muted mt-1 text-sm">Views beziehungsweise verfügbare Plattformwerte im Zeitverlauf</p></div><span className="pill bg-violet-100 text-violet-800">Letzte 30 Tage</span></div>
        <div className="mt-6 h-80 w-full"><ResponsiveContainer><LineChart data={series}><XAxis dataKey="date" stroke="#9ca3af" fontSize={12}/><YAxis stroke="#9ca3af" fontSize={12}/><Tooltip/><Line type="monotone" dataKey="Instagram" stroke={colors.Instagram} strokeWidth={3} dot={false}/><Line type="monotone" dataKey="TikTok" stroke={colors.TikTok} strokeWidth={3} dot={false}/><Line type="monotone" dataKey="LinkedIn" stroke={colors.LinkedIn} strokeWidth={3} dot={false}/><Line type="monotone" dataKey="YouTube" stroke={colors.YouTube} strokeWidth={3} dot={false}/></LineChart></ResponsiveContainer></div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">{Object.entries(colors).map(([name, color]) => <span key={name} className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: color }}/>{name}</span>)}</div>
      </section>

      <section id="content" className="card mt-6 overflow-hidden">
        <div className="p-6"><h2 className="text-xl font-black">Stärkster Content</h2><p className="muted mt-1 text-sm">Originalmetriken bleiben pro Plattform getrennt nachvollziehbar.</p></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-6 py-3">Plattform</th><th className="px-6 py-3">Content</th><th className="px-6 py-3">Views</th><th className="px-6 py-3">Engagement</th></tr></thead><tbody>{content.map((item, index) => <tr key={`${item.platform}-${index}`} className="border-t border-gray-100"><td className="px-6 py-4 font-bold">{item.platform}<div className="muted text-xs font-normal">{item.type}</div></td><td className="px-6 py-4 font-semibold">{item.id ? <Link className="hover:text-accent" href={`/content/${item.id}`}>{item.title}</Link> : item.title}</td><td className="px-6 py-4 font-bold">{item.views === null ? "Nicht verfügbar" : item.views.toLocaleString("de-DE")}</td><td className="px-6 py-4 text-emerald-700">{item.engagement}</td></tr>)}</tbody></table></div>
      </section>

      <section id="zielgruppe" className="mt-6 grid gap-4 md:grid-cols-3">
        {[['Top-Land', demo ? 'Deutschland · 61 %' : 'Nach Verbindung verfügbar'], ['Stärkste Altersgruppe', demo ? '25–34 · 38 %' : 'API-Schwellen beachten'], ['Aktivster Kanal', demo ? 'Instagram' : 'Noch keine Daten']].map(([label, value]) => <div className="card p-5" key={label}><p className="muted text-sm">{label}</p><p className="mt-2 text-lg font-black">{value}</p></div>)}
      </section>
    </>
  );
}
