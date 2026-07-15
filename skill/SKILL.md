---
name: build-social-analytics-dashboard
description: Erstellt, installiert, konfiguriert und wartet ein lokales Social-Analytics-Dashboard fuer Instagram, TikTok, LinkedIn und YouTube. Verwenden, wenn Codex oder Claude Code ein plattformuebergreifendes Organic-Social-Dashboard aus dem gebuendelten Template erzeugen, Developer-Apps vorbereiten, OAuth-Verbindungen einrichten, API-Synchronisierung testen oder eine bestehende Instanz aktualisieren soll.
---

# Social Analytics Dashboard

Ein lokales Single-User-Dashboard aus dem gebuendelten Template erzeugen. Keine Secrets im Chat, in Logs oder in Git speichern.

## Workflow

1. Zielordner und Installationsart bestimmen.
2. `python3 scripts/install.py --target dashboard --destination <ordner>` ausfuehren.
3. Im erzeugten Projekt `npm run setup` und danach `npm run dev` ausfuehren.
4. `http://127.0.0.1:3000/setup` oeffnen und Developer-App-Daten lokal eintragen.
5. Callback-URLs aus der Setup-Seite in den jeweiligen Developer-Portalen hinterlegen.
6. Accounts per OAuth verbinden und jede Verbindung einzeln synchronisieren.
7. `npm run check` ausfuehren, bevor das Projekt uebergeben oder aktualisiert wird.

## Installationsziele

- Codex: `python3 scripts/install.py --target codex`
- Claude Code global: `python3 scripts/install.py --target claude-global`
- Claude Code im aktuellen Projekt: `python3 scripts/install.py --target claude-project`
- Dashboard-Projekt: `python3 scripts/install.py --target dashboard --destination <ordner>`

Bei einer Skill-Installation den aktuellen Skill-Ordner kopieren. Bei `dashboard` nur `assets/dashboard-template` kopieren und lokale Secrets generieren. Bestehende Ziele nicht ohne `--force` ueberschreiben.

## Plattformen

Vor der Einrichtung die passende Sektion in `references/platform-setup.md` lesen. Fuer Metrikdefinitionen und bekannte Grenzen `references/metric-mapping.md` lesen.

- Instagram nur fuer Business-/Creator-Accounts anbinden.
- TikTok Display API fuer eigene Profil- und Video-Kennzahlen verwenden.
- LinkedIn Profil- und Unternehmensdaten nur mit genehmigtem Community-Management-Zugang abrufen.
- YouTube Data API und YouTube Analytics API gemeinsam verwenden.

Fehlende, eingeschraenkte oder nicht genehmigte Metriken als nicht verfuegbar anzeigen. Views, Reach und Impressions niemals gleichsetzen. Keine Kommentartexte oder Autoren speichern.

## Sicherheitsregeln

- Secrets ausschliesslich ueber die lokale Setup-Seite eingeben.
- `.env.local`, SQLite-Dateien, Tokens und Logs nie committen.
- Nur an `127.0.0.1` binden.
- Fuer Live-Apps bei Bedarf eine explizite HTTPS-Basis-URL konfigurieren.
- Keine Scraper oder inoffiziellen Endpunkte ergaenzen.
