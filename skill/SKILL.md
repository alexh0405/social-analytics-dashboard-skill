---
name: build-social-analytics-dashboard
description: Erstellt, installiert, konfiguriert und wartet ein lokales Social-Analytics-Dashboard fuer Instagram, TikTok, LinkedIn und YouTube. Verwenden, wenn Codex oder Claude Code ein plattformuebergreifendes Organic-Social-Dashboard aus dem gebuendelten Template erzeugen, Developer-Apps vorbereiten, OAuth-Verbindungen einrichten, API-Synchronisierung testen oder eine bestehende Instanz aktualisieren soll.
---

# Social Analytics Dashboard

Ein lokales Single-User-Dashboard aus dem gebuendelten Template erzeugen. Keine Secrets im Chat, in Logs oder in Git speichern.

## Gefuehrter Pflicht-Workflow

Vor jeder Erstinstallation `references/installation-guide.md` vollstaendig lesen. Die Person anschliessend **Schritt fuer Schritt** fuehren:

1. Immer nur den naechsten Abschnitt erklaeren.
2. Am Ende jedes Checkpoints die dort angegebene sichtbare Kontrolle verlangen.
3. Erst nach Bestaetigung mit dem naechsten Checkpoint fortfahren.
4. Bei einem Fehler im selben Checkpoint bleiben und die Fehlerhilfe der Anleitung nutzen.
5. Plattformen einzeln in der Reihenfolge YouTube, Instagram, TikTok, LinkedIn einrichten, sofern die Person keine andere Reihenfolge wuenscht.

Nie Client Secrets, Access Tokens, Passwoerter oder Autorisierungscodes im Chat anfordern. Die Person traegt Secrets ausschliesslich selbst in `http://127.0.0.1:3000/setup` ein. Auch Screenshots muessen Secret-Felder verdecken.

Die Installation ist erst abgeschlossen, wenn:

- das Dashboard unter `127.0.0.1:3000` erreichbar ist,
- mindestens eine Plattform `App gespeichert` und eine verbundene Verbindung zeigt,
- `Jetzt syncen` ohne Fehler abgeschlossen wurde,
- echte Daten statt des Demo-Badges erscheinen,
- `npm run check` erfolgreich war.

## Installationsziele

- Codex: `python3 scripts/install.py --target codex`
- Claude Code global: `python3 scripts/install.py --target claude-global`
- Claude Code im aktuellen Projekt: `python3 scripts/install.py --target claude-project`
- Dashboard-Projekt: `python3 scripts/install.py --target dashboard --destination <ordner>`

Bei einer Skill-Installation den aktuellen Skill-Ordner kopieren. Bei `dashboard` nur `assets/dashboard-template` kopieren und lokale Secrets generieren. Bestehende Ziele nicht ohne `--force` ueberschreiben.

## Plattformen

Fuer den vollstaendigen Dialog `references/installation-guide.md` verwenden. Vor einer Plattform-Einrichtung zusaetzlich die passende Sektion in `references/platform-setup.md` lesen. Fuer Metrikdefinitionen und bekannte Grenzen `references/metric-mapping.md` lesen.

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
