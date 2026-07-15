# Social Analytics Dashboard Skill

Ein portables Skill fuer **Codex und Claude Code**, das ein lokales Organic-Social-Analytics-Dashboard fuer Instagram, TikTok, LinkedIn und YouTube erzeugt.

## Installation

Repository klonen und im Repository ausfuehren:

```bash
python3 skill/scripts/install.py --target codex
python3 skill/scripts/install.py --target claude-global
python3 skill/scripts/install.py --target claude-project
```

Ein Dashboard-Projekt erzeugen:

```bash
python3 skill/scripts/install.py --target dashboard --destination ./social-dashboard
cd social-dashboard
npm install
npm run setup
npm run dev
```

Danach [http://127.0.0.1:3000/setup](http://127.0.0.1:3000/setup) oeffnen, Developer-App-Daten lokal eintragen und die angezeigten Callback-URLs in Meta, TikTok, LinkedIn und Google hinterlegen.

Eine vollstaendige Anleitung fuer Personen ohne API-Vorkenntnisse steht in [Gefuehrte Installation](skill/references/installation-guide.md). Sie beschreibt Codex-/Claude-Installation, Dashboard-Start, jede Developer-App, Scopes, Callback-URLs, Reviews, Fehlerhilfe und sichtbare Checkpoints.

Nach der Skill-Installation diesen Starttext an Codex oder Claude Code senden:

```text
Nutze den Skill build-social-analytics-dashboard und fuehre mich Schritt fuer Schritt durch Installation, Developer-Apps und API-Verbindungen. Warte nach jedem Checkpoint auf meine Bestaetigung. Frage niemals nach Secrets im Chat.
```

## Voraussetzungen

- Node.js 22 oder neuer
- Python 3.10 oder neuer
- Developer-Apps und genehmigte Scopes der verwendeten Plattformen

Die App speichert Zugangsdaten und Tokens verschluesselt in einer lokalen SQLite-Datenbank. `.env.local`, Datenbanken und Logs sind von Git ausgeschlossen. Plattformfreigaben koennen durch dieses Projekt nicht umgangen werden.

## Entwicklung

```bash
cd skill/assets/dashboard-template
npm install
npm run setup
npm run check
```

Lizenz: MIT.
