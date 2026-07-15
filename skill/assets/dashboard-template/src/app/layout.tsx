import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "Social Analytics", description: "Lokales Organic-Social-Dashboard" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>
        <div className="min-h-screen lg:grid lg:grid-cols-[230px_1fr]">
          <aside className="border-b border-gray-200 bg-white p-5 lg:min-h-screen lg:border-b-0 lg:border-r">
            <Link href="/" className="flex items-center gap-3 font-black"><span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-white">SA</span><span>Social Analytics</span></Link>
            <nav className="mt-8 flex gap-2 overflow-auto lg:flex-col">
              {[['/', 'Übersicht'], ['/#wachstum', 'Wachstum'], ['/#content', 'Content'], ['/#zielgruppe', 'Zielgruppe'], ['/setup', 'Verbindungen']].map(([href, label]) => (
                <Link key={href} href={href} className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100 hover:text-ink">{label}</Link>
              ))}
            </nav>
            <div className="mt-8 hidden rounded-2xl bg-gray-950 p-4 text-sm text-white lg:block"><strong>Lokal & privat</strong><p className="mt-2 text-gray-400">Daten und Tokens verlassen diese Instanz nur für offizielle API-Aufrufe.</p></div>
          </aside>
          <main className="min-w-0 p-4 sm:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
