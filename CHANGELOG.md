# Changelog

## 2.4.0
- Fortschritt neu: Cockpit kompakt, darunter Körper (Bereitschaft, Schlaf, Ruhepuls, HRV) mit Verlauf über 7, 30 und 90 Tage
- Apple Health: jede Nacht einzeln, fehlende Tage werden nachgetragen, unmögliche Schlafwerte zählen nicht
- Kurzbefehl: `hrvzeit` und `pulszeit` für den Verlauf

## 2.3.3
- Mentale Lektionen: Antwortfelder direkt unter jeder Frage, beim Durchgehen und in der Einheit. Die Uhr hält beim Schreiben an
- Schritte einer Lektion können ein viertes Feld haben: Beschriftungen der Antwortfelder

## 2.3.2
- Apple Health: Bettzeit, Aufstehzeit, Tief- und REM-Schlaf. Der Kurzbefehl schickt nur Rohdaten, gerechnet wird in der App. Kommen mehrere Tage an, zählt die letzte Nacht

## 2.3.1
- Tagebuch: Note von 1 bis 5 und Ankreuzen, was gut und was nicht gut war. Was zweimal hakt, kommt in die nächsten Schritte
- `FILM.match` legt fest, jede wievielte Woche ein Match gefilmt wird

## 2.3.0
- Kein eigener Übungen-Tab mehr. Übungen wählst du dort, wo du eine Einheit änderst
- SwingVision-Export (Excel oder CSV) laden, mit Vergleich zum letzten Mal
- Videoaufträge im Plan: abwechselnd Aufschlag und Match

## 2.2.1
- Videoanalyse mit Messwerten, Vergleich zur letzten Analyse und großer Bildansicht. Neues Werkzeug `tools/gelenke.py`
- Die Sprechblase öffnet am Handy direkt die Claude-App statt den Browser
- Fehlende Werte lassen sich überspringen und kommen nach vier Wochen wieder

## 2.2.0
- Neue Ordnung: Heute, Plan, Übungen (Körper), Kopf (mental), Fortschritt. Heute zeigt nur noch, was ansteht
- Check-in mit Ergebnis von 0 bis 100, Krankheit und Schmerzen. Passt den Tag mit einem Tipp an
- Fortschritt als Cockpit: zählt Verbesserungen automatisch und plant die nächsten Schritte ein
- Videoanalyse ohne API-Schlüssel über Coach-Check oder Chat (neue Aktion `addAnalysis` mit Bildern, `film.jpg`)
- Gym: schlägt mehr Gewicht vor, wenn alle Wiederholungen geschafft sind
- Entfernt: Gespräch über die Claude-API und der API-Schlüssel

## 2.1.1
- Offene App lädt sich nach einem Update selbst neu
- Ziel und Fokus bei jeder Einheit, auch Kraft und Ausdauer
- 16-Sekunden-Reset, Sprint und Spider Run als Werte, Kraft mit Stufen, `LEARN_NEW` für nachgetragene Merksätze

## 2.1.0
- Heute: der Tag als Ballwechsel, jede Einheit ist ein Aufsprung
- Trainerteam: Gespräch mit Claude direkt in der App (eigener API-Schlüssel, bleibt auf dem Gerät). Änderungen nur nach Zustimmung
- Videoanalyse in der App: Treffpunkt einstellen, 12 Bilder, Ergebnis wird gespeichert
- Apple Health über einen iPhone-Kurzbefehl: Schlaf, HRV, Ruhepuls
- Fokus-Übungen: 16-Sekunden-Reset, Reaktion, Atem zählen, Runterkommen
- Werte, die das Team braucht, mit Verlauf. Stunden pro Woche
- Mehr Übungen, Einheiten mit Steigerung (`PROG` im Profil), Seite für Essen (`FUEL`)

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
