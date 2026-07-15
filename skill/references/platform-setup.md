# Plattform-Setup

API-Versionen und Scopes vor einem Release gegen die offiziellen Plattformdokumentationen pruefen.

## Instagram

- Meta-App mit Instagram API und Instagram Login anlegen.
- Business- oder Creator-Account verwenden.
- Berechtigungen fuer Basisprofil und Insights beantragen.
- Callback: `/api/oauth/instagram/callback`.

## TikTok

- Login Kit und TikTok API aktivieren.
- Scopes: `user.info.basic`, `user.info.profile`, `user.info.stats`, `video.list`.
- Callback: `/api/oauth/tiktok/callback`.

## LinkedIn

- Sign In with LinkedIn und Community Management aktivieren.
- Fuer Profile Analytics-Berechtigungen beantragen.
- Fuer Firmenseiten Administratorzugriff und Community-Management-Freigabe benoetigen.
- Optional die Organization-URN in der lokalen Setup-Seite hinterlegen.
- Callback: `/api/oauth/linkedin/callback`.

## YouTube

- YouTube Data API v3 und YouTube Analytics API aktivieren.
- OAuth-Webclient anlegen.
- Read-only Scopes fuer Kanalmetadaten und Analytics verwenden.
- Callback: `/api/oauth/youtube/callback`.

## Oeffentliche Callback-URL

Wenn eine Plattform localhost nicht akzeptiert, einen lokalen HTTPS-Tunnel verwenden und dessen Basis-URL als `PUBLIC_BASE_URL` in der Setup-Seite speichern. Keine fremden Tunnel-URLs oder Tokens fest einbauen.
