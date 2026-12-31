# Changelog

## 2.0.0
- Neue Oberfläche: Heute, Plan, Spielbuch, Fortschritt. Hell und dunkel.
- Einheiten und Übungen frei verschieben, tauschen, ergänzen
- Übungsdatenbank mit Bildern und Platzskizzen, geführte Timer
- Tagebuch pro Einheit, Bestwerte, UTR-Verlauf, Jahresrückblick
- Spielpläne A, B, C und Spielplan pro Gegner, Merksätze zum Wiederholen
- Plan wird mit Coach-Code verschlüsselt ausgeliefert
- **Wichtig:** Neue Firestore-Regeln, bitte mit deployen

## 1.0.0 – Open Source
- Öffentliches Repo: App + Generator getrennt vom privaten Profil (`profile/`, `config.json` in `.gitignore`)
- `tools/build.mjs` erzeugt Plan, Kalender-Abo, Learnings, App-Konfiguration und Coach-Helfer
- Beispiel-Profil, Installationsanleitung, Screenshots

## Funktionen (Stand 1.0)
- **Heute:** zwei Einheiten auf dem Platz-Layout, Tagesablauf (Mobility, Team Lift, Mental), Morgen-Check-in mit Ampel, „Wie hart? 1–10“, Tauschen bei Regen / Halle belegt, eigene Termine (Physio mit Empfehlungen, Match-Modus)
- **Woche:** Übersicht, 10-köpfiges Trainerteam mit Fokus pro Phase, Roadmap
- **Learnings:** Kernregeln pro Bereich, automatische Zuordnung, Zusammenführen ähnlicher Notizen, alles editierbar, Import aus Apple Notizen per Kurzbefehl
- **Fortschritt:** Meilensteine (live aus Tests), Belastung (Session-RPE, Verhältnis akut/chronisch), Profi-Testbatterie mit Live-Modus, Videos (iCloud-Links)
- **Match:** Checkliste, Protokolle (zwischen den Punkten, Aufschlag-Routine, Start-Protokoll, Rückstand-Skript), Konzepte (Inner Game, Winning Ugly, Fire & Ice)
- **Coach-Check:** täglicher KI-Lauf mit Auswertung, Plananpassung und Antworten
- **Apple Kalender:** gesamter Plan als Abo
