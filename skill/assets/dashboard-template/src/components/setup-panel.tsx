"use client";

import { FormEvent, useEffect, useState } from "react";

type Platform = "instagram" | "tiktok" | "linkedin" | "youtube";
type Credential = { platform: Platform; callbackUrl: string; organizationId?: string | null; baseUrl?: string | null };
type Connection = { id: string; platform: Platform; displayName: string; status: string; lastSyncAt?: string | null; lastError?: string | null };
type SetupData = { credentials: Credential[]; connections: Connection[] };

const descriptions: Record<Platform, string> = {
  instagram: "Business-/Creator-Insights für Posts, Reels und Stories",
  tiktok: "Profil- und Videokennzahlen über Login Kit und Display API",
  linkedin: "Persönliches Profil und optional eine Company Page",
  youtube: "Kanal-, Video- und Analytics-Daten",
};

export function SetupPanel({ message }: { message?: string }) {
  const [data, setData] = useState<SetupData>({ credentials: [], connections: [] });
  const [notice, setNotice] = useState(message ?? "");
  const [busy, setBusy] = useState("");
  const refresh = async () => setData(await fetch("/api/settings").then((response) => response.json()));
  useEffect(() => {
    let active = true;
    void fetch("/api/settings").then((response) => response.json()).then((value: SetupData) => { if (active) setData(value); });
    return () => { active = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>, platform: Platform) {
    event.preventDefault(); setBusy(platform); setNotice("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ platform, clientId: form.get("clientId"), clientSecret: form.get("clientSecret"), organizationId: form.get("organizationId") || "", baseUrl: form.get("baseUrl") || "" }) });
    const result = await response.json();
    setNotice(response.ok ? `Developer-App für ${platform} gespeichert. Callback: ${result.callbackUrl}` : result.error);
    setBusy(""); await refresh();
  }

  async function sync(connection: Connection) {
    setBusy(connection.id); setNotice(`Synchronisiere ${connection.displayName} …`);
    const response = await fetch(`/api/sync/${connection.id}`, { method: "POST" });
    const result = await response.json();
    setNotice(response.ok ? `${connection.displayName}: ${result.imported} Inhalte synchronisiert.` : result.error);
    setBusy(""); await refresh();
  }

  return (
    <>
      {notice && <div className="mb-6 rounded-2xl border border-violet-200 bg-violet-50 p-4 text-sm font-semibold text-violet-900">{notice}</div>}
      <div className="grid gap-5 xl:grid-cols-2">
        {(Object.keys(descriptions) as Platform[]).map((platform) => {
          const configured = data.credentials.find((item) => item.platform === platform);
          const connections = data.connections.filter((item) => item.platform === platform);
          return <section className="card p-6" key={platform}>
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-black capitalize">{platform}</h2><p className="muted mt-1 text-sm">{descriptions[platform]}</p></div><span className={`pill ${configured ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"}`}>{configured ? "App gespeichert" : "Nicht eingerichtet"}</span></div>
            <form className="mt-5 grid gap-3" onSubmit={(event) => void save(event, platform)}>
              <label className="text-sm font-bold">Client ID / Client Key<input name="clientId" required autoComplete="off" className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 font-normal" /></label>
              <label className="text-sm font-bold">Client Secret<input name="clientSecret" required type="password" autoComplete="new-password" className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 font-normal" /></label>
              {platform === "linkedin" && <label className="text-sm font-bold">Organization URN (optional)<input name="organizationId" placeholder="urn:li:organization:123" className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 font-normal" /></label>}
              <label className="text-sm font-bold">Öffentliche Basis-URL (optional)<input name="baseUrl" type="url" placeholder="https://mein-tunnel.example" className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 font-normal" /></label>
              <button disabled={busy === platform} className="mt-1 rounded-xl bg-gray-950 px-4 py-2.5 font-bold text-white disabled:opacity-50">Developer-App sicher speichern</button>
            </form>
            {configured && <div className="mt-5 rounded-xl bg-gray-50 p-4 text-xs"><strong>Callback-URL</strong><code className="mt-2 block break-all text-gray-600">{configured.callbackUrl}</code><a href={`/api/oauth/${platform}/start`} className="mt-4 inline-flex rounded-lg bg-accent px-3 py-2 text-sm font-bold text-white">Account verbinden</a></div>}
            {connections.map((connection) => <div key={connection.id} className="mt-4 rounded-xl border border-gray-200 p-4"><div className="flex items-center justify-between"><div><strong>{connection.displayName}</strong><p className="muted text-xs">{connection.lastSyncAt ? `Letzter Sync: ${new Date(connection.lastSyncAt).toLocaleString("de-DE")}` : "Noch nicht synchronisiert"}</p></div><button disabled={busy === connection.id} onClick={() => void sync(connection)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-bold">Jetzt syncen</button></div>{connection.lastError && <p className="mt-3 text-xs text-red-700">{connection.lastError}</p>}</div>)}
          </section>;
        })}
      </div>
    </>
  );
}
