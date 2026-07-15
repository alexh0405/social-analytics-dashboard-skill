# Metrik-Mapping

| Normalisiert | Bedeutung | Nicht gleichsetzen mit |
|---|---|---|
| `views` | Plattformdefinierte Wiedergaben/Aufrufe | Reach, Impressions |
| `reach` | Eindeutig erreichte Konten, soweit verfuegbar | Views |
| `impressions` | Ausspielungen, soweit verfuegbar | Reach |
| `engagements` | Summe verfuegbarer Interaktionen | Plattformuebergreifend identische Definition |
| `followers` | Aktueller Follower-/Abonnentenstand | Nettozuwachs |
| `watch_minutes` | Wiedergabezeit in Minuten | Durchschnittliche Dauer |

Immer auch den originalen API-Metriknamen speichern. Nicht verfuegbare Werte bleiben `null`; niemals als `0` darstellen. TikTok Display API liefert keine organische FYP-Quelle oder vollstaendige Retention. Demografie kann wegen Plattform-Schwellen fehlen.
