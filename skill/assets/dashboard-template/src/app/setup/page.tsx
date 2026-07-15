import { SetupPanel } from "@/components/setup-panel";

export default async function SetupPage({ searchParams }: { searchParams: Promise<{ error?: string; connected?: string }> }) {
  const query = await searchParams;
  const message = query.error ? `Fehler: ${query.error}` : query.connected ? `${query.connected} wurde erfolgreich verbunden.` : undefined;
  return <><header className="mb-8"><h1 className="text-3xl font-black">Plattformen verbinden</h1><p className="muted mt-2 max-w-3xl">Developer-Daten werden verschlüsselt in deiner lokalen SQLite-Datenbank gespeichert. Trage anschließend die angezeigte Callback-URL im jeweiligen Developer-Portal ein.</p></header><SetupPanel message={message}/></>;
}
