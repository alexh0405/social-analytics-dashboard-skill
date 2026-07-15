# Gefuehrte Installation – Social Analytics Dashboard

Diese Anleitung ist fuer eine Person ohne API-Vorkenntnisse. Immer nur einen Checkpoint gleichzeitig bearbeiten. Secrets niemals im Chat teilen.

## Inhaltsverzeichnis

1. Vor dem Start
2. Skill installieren
3. Dashboard erzeugen und starten
4. Callback-Strategie festlegen
5. YouTube einrichten
6. Instagram einrichten
7. TikTok einrichten
8. LinkedIn einrichten
9. Ersten Sync pruefen
10. Produktion und Reviews
11. Fehlerhilfe
12. Abschlusskontrolle

## 1. Vor dem Start

### Benoetigt

- macOS, Windows oder Linux mit Terminalzugang
- Node.js 22 oder neuer: `node --version`
- Python 3.10 oder neuer: `python3 --version`
- Git: `git --version`
- Administratorzugriff auf die zu verbindenden Social-Media-Konten
- Fuer Production-Reviews: eigene Domain, Website, Datenschutzerklaerung und bei TikTok zusaetzlich Nutzungsbedingungen

Wenn ein Befehl fehlt, hier stoppen und die offizielle Laufzeit installieren. Keine Developer-App anlegen, bevor Dashboard und Callback-URL feststehen.

**Checkpoint 1:** Die Person bestaetigt, dass alle drei Versionsbefehle erfolgreich waren und sie Admin der betreffenden Accounts ist.

## 2. Skill installieren

### Repository laden

```bash
git clone https://github.com/alexh0405/social-analytics-dashboard-skill.git
cd social-analytics-dashboard-skill
```

### Fuer Codex

```bash
python3 skill/scripts/install.py --target codex
```

Danach eine neue Codex-Session starten und schreiben:

```text
Nutze $build-social-analytics-dashboard und fuehre mich Schritt fuer Schritt durch die Erstinstallation. Warte nach jedem Checkpoint auf meine Bestaetigung.
```

### Fuer Claude Code

Global fuer alle Projekte:

```bash
python3 skill/scripts/install.py --target claude-global
```

Oder nur fuer das aktuelle Projekt:

```bash
python3 skill/scripts/install.py --target claude-project
```

Danach Claude Code neu starten und schreiben:

```text
Nutze den Skill build-social-analytics-dashboard und fuehre mich Schritt fuer Schritt durch die Erstinstallation. Warte nach jedem Checkpoint auf meine Bestaetigung.
```

**Checkpoint 2:** Im Zielordner existiert `build-social-analytics-dashboard/SKILL.md`, und die neue Session erkennt den Skill.

## 3. Dashboard erzeugen und starten

Im geklonten Repository:

```bash
python3 skill/scripts/install.py --target dashboard --destination ~/social-analytics-dashboard
cd ~/social-analytics-dashboard
npm install
npm run setup
npm run dev
```

Das Terminal mit `npm run dev` geoeffnet lassen. Im Browser oeffnen:

```text
http://127.0.0.1:3000
```

Erwartet werden das Dashboard, vier Demo-Kennzahlen und ein sichtbarer `Demo`-Badge. Danach `Verbindungen` oder direkt `http://127.0.0.1:3000/setup` oeffnen.

**Checkpoint 3:** Dashboard und Setup-Seite sind erreichbar; alle vier Plattformkarten zeigen `Nicht eingerichtet`.

## 4. Callback-Strategie festlegen

### Nur eigener Testaccount

Zuerst `http://127.0.0.1:3000` verwenden. Manche Portale akzeptieren localhost nur in Development/Sandbox oder fuer App-Rollen.

### Production oder Portal akzeptiert localhost nicht

1. Einen HTTPS-Tunnel oder eine eigene HTTPS-Domain auf Port 3000 weiterleiten.
2. Nur die Basis-URL ohne Pfad notieren, zum Beispiel `https://analytics.example.com`.
3. Diese URL auf jeder Plattformkarte in `Oeffentliche Basis-URL` eintragen, bevor die Developer-App gespeichert wird.
4. Ausschliesslich die danach im Dashboard angezeigte Callback-URL kopieren.

Callback-URLs muessen Zeichen fuer Zeichen mit dem Eintrag im Developer-Portal uebereinstimmen. `localhost` und `127.0.0.1` gelten als verschiedene Hosts; auch Slash und Protokoll sind relevant.

**Checkpoint 4:** Die Person entscheidet zwischen lokalem Test und HTTPS und nennt nur die Basis-URL – niemals ein Secret.

## 5. YouTube einrichten

YouTube zuerst einrichten, weil der Testzugang meist ohne externes App-Review moeglich ist.

### Google Cloud vorbereiten

1. [Google Cloud Console](https://console.cloud.google.com/) oeffnen.
2. Oben ein neues Projekt erstellen, zum Beispiel `Social Analytics Dashboard`.
3. `APIs & Services` → `Library` oeffnen.
4. `YouTube Data API v3` suchen und aktivieren.
5. `YouTube Analytics API` suchen und aktivieren.
6. `APIs & Services` → `OAuth consent screen` beziehungsweise `Google Auth Platform` oeffnen.
7. App-Name und Support-E-Mail eintragen.
8. Fuer privaten Test `External` und `Testing` verwenden und die eigene Google-E-Mail als Testnutzer eintragen. In einer Google-Workspace-Organisation kann `Internal` verfuegbar sein.
9. Nur diese Read-only-Scopes verwenden:
   - `https://www.googleapis.com/auth/youtube.readonly`
   - `https://www.googleapis.com/auth/yt-analytics.readonly`

### OAuth-Client erstellen

1. `Credentials` beziehungsweise `Clients` oeffnen.
2. `Create credentials` → `OAuth client ID` waehlen.
3. Anwendungstyp `Web application` waehlen.
4. Im Dashboard auf der YouTube-Karte zunaechst Client ID und Secret noch nicht speichern; die erwartete Callback-URL lautet bei lokalem Test `http://127.0.0.1:3000/api/oauth/youtube/callback`.
5. Diese URL unter `Authorized redirect URIs` eintragen.
6. OAuth-Client erstellen und Client ID sowie Client Secret nur lokal bereithalten.

### Im Dashboard verbinden

1. Unter `Verbindungen` die YouTube-Karte oeffnen.
2. Client ID und Client Secret lokal eintragen.
3. Bei HTTPS die Basis-URL eintragen; bei lokalem Test leer lassen.
4. `Developer-App sicher speichern` anklicken.
5. Pruefen, ob die angezeigte Callback-URL exakt dem Google-Eintrag entspricht.
6. `Account verbinden` anklicken.
7. Den Google-Account waehlen, der den YouTube-Kanal verwaltet, und Read-only-Zugriff erlauben.
8. Zur Setup-Seite zurueckkehren und `Jetzt syncen` anklicken.

**Checkpoint YouTube:** `App gespeichert`, der Kanalname und ein erfolgreicher Sync sind sichtbar. Auf der Startseite verschwindet der Demo-Badge.

## 6. Instagram einrichten

### Account vorbereiten

1. In Instagram pruefen, dass das Konto ein `Business`- oder `Creator`-Konto ist.
2. Falls es ein persoenliches Konto ist, in den Instagram-Einstellungen zu einem professionellen Konto wechseln.
3. Fuer erste Tests denselben Instagram-Account spaeter als App-Rolle/Testaccount verwenden.

### Meta-App erstellen

1. [Meta for Developers](https://developers.facebook.com/apps/) oeffnen und Developer-Konto bestaetigen.
2. `Create App` waehlen.
3. Den Anwendungsfall mit Instagram API beziehungsweise Zugriff auf Instagram auswaehlen. Falls Meta die Auswahl anders benennt, eine Business-App erstellen und danach das Instagram-Produkt hinzufuegen.
4. Im App-Dashboard das Produkt `Instagram` beziehungsweise `Instagram API with Instagram Login` einrichten.
5. In Development nur App-Rollen beziehungsweise hinzugefuegte Testaccounts verbinden.
6. Diese Berechtigungen aktivieren beziehungsweise fuer Review vormerken:
   - `instagram_business_basic`
   - `instagram_business_manage_insights`

### Redirect und Zugangsdaten

1. Die Callback-URL aus der Instagram-Karte verwenden: lokal `http://127.0.0.1:3000/api/oauth/instagram/callback`.
2. Sie in den Instagram-Business-Login-/OAuth-Einstellungen als gueltige Redirect-URL eintragen.
3. Meta App ID als `Client ID / Client Key` verwenden.
4. Meta App Secret als `Client Secret` verwenden.
5. Beides nur in der lokalen Dashboard-Seite eintragen und speichern.
6. `Account verbinden` anklicken, professionellen Account auswaehlen und Berechtigungen bestaetigen.
7. `Jetzt syncen` anklicken.

### Fuer Production

Fuer Konten ausserhalb der App-Rollen sind in der Regel Live-Modus und App Review noetig. Eine echte HTTPS-Domain, Datenschutzerklaerung, Datenloeschungsanleitung und eine Bildschirmaufnahme des OAuth- und Analytics-Flows vorbereiten.

**Checkpoint Instagram:** `App gespeichert`, Instagram-Benutzername und erfolgreicher Sync sind sichtbar. Falls nur Likes/Kommentare erscheinen, den Insights-Scope und den professionellen Accounttyp pruefen.

## 7. TikTok einrichten

### Developer-App erstellen

1. [TikTok for Developers](https://developers.tiktok.com/) oeffnen und ein Developer-Konto erstellen.
2. Optional, fuer Production empfohlen, eine Organization anlegen.
3. Profilmenue → `Manage apps` → `Connect an app` waehlen.
4. Fuer erste Tests `Sandbox` verwenden; fuer spaetere Freigabe `Production` konfigurieren.
5. Plattform `Web` hinzufuegen. TikTok kann dafuer eine offizielle Website-URL verlangen.
6. Produkte `Login Kit` und `Display API` beziehungsweise das im Portal angezeigte TikTok-API-Produkt hinzufuegen.
7. Folgende Scopes hinzufuegen:
   - `user.info.basic`
   - `user.info.profile`
   - `user.info.stats`
   - `video.list`
8. Die Dashboard-Callback-URL als Redirect URI eintragen: lokal `http://127.0.0.1:3000/api/oauth/tiktok/callback`.
9. Unter `Credentials` Client key und Client secret kopieren, aber nur lokal verwenden.

### Im Dashboard verbinden

1. Client key als `Client ID / Client Key` eintragen.
2. Client secret in das Secret-Feld eintragen.
3. Optional HTTPS-Basis-URL eintragen.
4. Speichern und angezeigte Callback-URL mit TikTok vergleichen.
5. `Account verbinden` anklicken und die vier Scopes erlauben.
6. `Jetzt syncen` anklicken.

### Fuer Production

TikTok verlangt fuer eine Live-App typischerweise verifizierte Website-, Datenschutz- und Nutzungsbedingungen-URLs sowie eine Review-Beschreibung und ein Demo-Video des kompletten Flows. Unter `App review` jede Scope-Nutzung erklaeren und die App einreichen. Bis zur Freigabe nur Sandbox-/Testnutzer erwarten.

**Checkpoint TikTok:** `App gespeichert`, TikTok-Anzeigename und erfolgreicher Sync mit eigenen Videos sind sichtbar. Retention und FYP-Traffic werden von dieser API nicht bereitgestellt.

## 8. LinkedIn einrichten

LinkedIn zuletzt einrichten, weil Community Management eine gesonderte Pruefung verlangt.

### Voraussetzungen

1. Eine LinkedIn-Unternehmensseite fuer die Organisation besitzen oder erstellen.
2. Als Super Admin beziehungsweise Administrator dieser Seite eingetragen sein.
3. Eine verifizierbare Firmen-E-Mail, Unternehmenswebsite und Datenschutzerklaerung bereithalten.

### Developer-App und Produkte

1. [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps) oeffnen.
2. `Create app` waehlen und die App mit der eigenen LinkedIn-Unternehmensseite verknuepfen.
3. App-Verifizierung durch den Page-Admin abschliessen.
4. Unter `Products` `Sign In with LinkedIn using OpenID Connect` hinzufuegen.
5. Unter `Products` Zugang zur `Community Management API` beantragen und das Development-Tier-Formular ausfuellen.
6. Use Case klar als Read-only Analytics fuer eigene Profile/Unternehmensseiten beschreiben.
7. Unter `Auth` pruefen, welche Analytics-Berechtigungen nach Freigabe angezeigt werden. Das Dashboard nutzt insbesondere:
   - `r_member_profileAnalytics`
   - `r_member_postAnalytics`
   - `rw_organization_admin` fuer verwaltete Unternehmensseiten
8. Unter `Auth` die Callback-URL eintragen: lokal `http://127.0.0.1:3000/api/oauth/linkedin/callback`.

### Im Dashboard verbinden

1. Client ID und Client Secret aus dem LinkedIn-Tab `Auth` lokal eintragen.
2. Fuer ein persoenliches Profil `Organization URN` leer lassen.
3. Fuer eine Firmenseite `urn:li:organization:NUMMER` eintragen. Nur eine Organization verwenden, fuer die der angemeldete Nutzer Admin ist.
4. Optional HTTPS-Basis-URL eintragen.
5. Speichern, Callback vergleichen und `Account verbinden` anklicken.
6. Nach erteilter Development-Tier-Freigabe `Jetzt syncen` anklicken.

### Fuer Standard Tier

LinkedIn verlangt nach Development-Zugang eine weitere Bewerbung. Unternehmens- und Produktbeschreibung, gueltige Privacy Policy, Testzugang und eine hochaufloesende Bildschirmaufnahme vorbereiten, die OAuth, aggregierte Post-Analytics und die gespeicherten Daten zeigt.

**Checkpoint LinkedIn:** Die App ist gespeichert. Ein erfolgreicher Sync ist erst nach den erforderlichen Produkt-/Scope-Freigaben zu erwarten. Ein `403` vor Freigabe ist kein Dashboard-Fehler.

## 9. Ersten Sync pruefen

Fuer jede verbundene Plattform:

1. `Verbindungen` oeffnen.
2. Anzeigename und Status kontrollieren.
3. `Jetzt syncen` anklicken.
4. Erfolgsmeldung und Anzahl importierter Inhalte kontrollieren.
5. Startseite neu laden.
6. Plattformwerte und Content-Tabelle pruefen.
7. `CSV exportieren` testen.

`Nicht verfuegbar` bedeutet, dass die Plattform diese Metrik fuer Account, Format, Zeitraum oder Scope nicht liefert. Es ist nicht gleichbedeutend mit null.

**Checkpoint 9:** Jede beabsichtigte Plattform ist entweder erfolgreich synchronisiert oder mit einem dokumentierten, noch ausstehenden Review markiert.

## 10. Produktion und Reviews

Erst nach funktionierendem Testzugang auf Production umstellen:

1. HTTPS-Basis-URL festlegen und im Dashboard neu speichern.
2. Die dadurch angezeigte Callback-URL in allen Portalen aktualisieren.
3. Reale Datenschutzerklaerung und Datenloeschungsprozess veroeffentlichen.
4. Nur benoetigte Read-only-Scopes beantragen.
5. Bildschirmaufnahme ohne sichtbare Secrets erstellen.
6. App Review je Plattform einreichen.
7. Nach Scope-Aenderungen den Account im Dashboard erneut verbinden, damit ein neues Token die neuen Scopes enthaelt.

## 11. Fehlerhilfe

### `redirect_uri_mismatch` oder `invalid_redirect_uri`

- Callback im Dashboard und Portal Zeichen fuer Zeichen vergleichen.
- Protokoll, Host, Port, Pfad und abschliessenden Slash pruefen.
- Nach Aenderung der Basis-URL Developer-App im Dashboard erneut speichern.

### `invalid_client`

- Client ID/Key und Secret nicht vertauschen.
- Keine Leerzeichen mitkopieren.
- Pruefen, ob Sandbox- oder Production-Credentials verwendet werden.

### `403`, `insufficient_scope` oder fehlende Daten

- Scope im Developer-Portal genehmigt?
- Scope beim OAuth-Dialog wirklich erteilt?
- Account nach Scope-Aenderung erneut verbunden?
- Professioneller Instagram-Account beziehungsweise LinkedIn-Adminrolle vorhanden?
- Review noch ausstehend? Dann nicht durch wiederholte Logins umgehen.

### Dashboard startet nicht

```bash
node --version
python3 --version
npm install
npm run setup
npm run dev
```

Port 3000 bei Bedarf freigeben oder einen bereits laufenden Prozess beenden. Nicht auf `0.0.0.0` binden.

### Token abgelaufen

Unter `Verbindungen` den Account erneut verbinden. Keine Tokens manuell in Datenbank oder Dateien kopieren.

## 12. Abschlusskontrolle

Im Dashboard-Projekt:

```bash
npm run check
```

Danach kontrollieren:

- Demo-Badge ist bei echten Verbindungen verschwunden.
- Mindestens ein echter Account ist sichtbar.
- Manueller Sync funktioniert.
- CSV-Export funktioniert.
- `.env.local` und `prisma/social-analytics.db` sind vorhanden, aber nicht in Git eingecheckt.
- Keine Secrets wurden im Chat, in Screenshots oder im Repository geteilt.

**Finaler Checkpoint:** Die Person bestaetigt alle sechs Punkte. Erst dann die Installation als abgeschlossen melden.

## Offizielle Referenzen

Developer-Portale aendern gelegentlich Bezeichnungen und Menuepositionen. Bei Abweichungen nur die offiziellen Dokumentationen verwenden:

- [YouTube OAuth fuer Webserver-Anwendungen](https://developers.google.com/youtube/v3/guides/auth/server-side-web-apps)
- [Instagram API mit Instagram Login](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/)
- [TikTok – App erstellen und zur Pruefung einreichen](https://developers.tiktok.com/doc/getting-started-create-an-app)
- [LinkedIn – Community Management App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review)
