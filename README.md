# MatchMind 🎾

**Ein persönlicher Tennis-Trainingsplaner mit täglichem KI-Coach – als Web-App für iPhone und Mac.**
*A personal tennis training planner with a daily AI coach check-in (German UI).*

<p align="center">
  <img src="docs/screenshots/heute.png" width="230" alt="Heute: nur das, was ansteht">
  <img src="docs/screenshots/einheit.png" width="230" alt="Einheit mit allen Übungen">
  <img src="docs/screenshots/fortschritt.png" width="230" alt="Fortschritt mit Ringen, gezählten Verbesserungen und nächsten Schritten">
</p>

- **Heute:** nur das, was ansteht. Antippen öffnet die Einheit mit Übungen, Bildern und Tagebuch.
- **Check-in:** Schlaf, Energie, Beine, Arm, Kopf, krank, Schmerzen. Daraus entsteht ein Wert und ein Vorschlag, der den Tag mit einem Tipp anpasst (und wieder zurück).
- **Plan:** Woche, Matches mit Spielplan pro Gegner, Plan A, B, C. Alles lässt sich verschieben, ersetzen und ergänzen.
- **Übungen:** stecken in den Einheiten. Über „Ändern“ tauschen, ergänzen oder eigene anlegen, mit Filter nach Beschwerden.
- **SwingVision (optional):** Excel- oder CSV-Export in der Einheit laden. Quote, Tempo und Doppelfehler landen im Tagebuch und in den Bestwerten, verglichen mit dem letzten Mal. Läuft nur auf dem Gerät.
- **Videoaufträge (optional):** `FILM` im Profil verteilt pro Woche einen Auftrag, abwechselnd Aufschlag und Match.
- **Kopf:** Lektionen mit Timer, 16-Sekunden-Reset, Reaktion, Atem, Merksätze mit Wiederholung
- **Fortschritt:** zählt jeden neuen Bestwert automatisch, schlägt aus Video, Tagebuch und Werten die nächsten Schritte vor und plant sie mit einem Tipp ein. Dazu UTR-Verlauf, Tagebuch, Tests, Jahresrückblick.
- **Videoanalyse ohne Zusatzkosten (optional):** Treffpunkt einstellen, die App macht daraus zwölf Bilder. Der tägliche Coach-Check oder dein Claude-Chat wertet sie aus und schreibt das Ergebnis in die App.
- **Gelenke und kinetische Kette (optional):** `tools/gelenke.py` zeichnet das Skelett in dein Aufschlagvideo und misst Winkel und Timing. Die App vergleicht neue Messungen mit der letzten.
- **Apple Health (optional):** Bettzeit, Schlaf, Schlafphasen, HRV und Ruhepuls über einen iPhone-Kurzbefehl. Die Anleitung steht in der App.
- **Apple Kalender** als Abo, **Apple Notizen** per Kurzbefehl
- **Täglicher Coach-Check (optional):** Claude wertet morgens aus und passt die nächsten Tage an. Kein API-Schlüssel nötig.

Deine Trainingsdaten liegen in **deinem eigenen** Firebase-Projekt. Nur wenn du den täglichen Check oder den Chat nutzt, liest Claude sie mit. Dein Plan liegt in `profile/`, dieser Ordner ist in `.gitignore`. Mit einem `coachCode` in der `config.json` wird der Plan zusätzlich verschlüsselt ausgeliefert. Nur das Kalender-Abo (`training.ics`) ist für jeden lesbar, der den Link kennt.

---

## Installation (ca. 20 Minuten)

### 1. Voraussetzungen
- [Node.js](https://nodejs.org) (v20 oder neuer)
- Firebase CLI:
  ```bash
  npm install -g firebase-tools
  ```
  (macOS: bei „EACCES“ mit `sudo` davor)

### 2. Firebase-Projekt anlegen
1. https://console.firebase.google.com → **Projekt hinzufügen**
2. **Authentication** → Anmeldemethoden: **E-Mail/Passwort** und **Google** aktivieren
3. **Firestore Database** → Datenbank erstellen (Produktionsmodus)
4. **Projekteinstellungen** → „Meine Apps“ → **Web-App** hinzufügen → die angezeigte `firebaseConfig` kopieren

### 3. Projekt holen und einrichten
```bash
git clone https://github.com/<USER>/matchmind.git
cd matchmind
cp config.example.json config.json
cp .firebaserc.example .firebaserc
cp -R examples/profile profile
```
- `config.json`: deine `firebaseConfig` eintragen, `host` = `DEIN-PROJEKT.web.app`
- `.firebaserc`: deine Projekt-ID eintragen
- `profile/`: an dich anpassen. `plan.mjs` (Spieler, Phasen, Woche, Matches, Spielpläne), `sessions.mjs` (Einheiten), `mental.mjs` (Lektionen), `learnings.mjs` (Merksätze). Eigene Fotos kommen als `profile/img/<name>-0.webp` und `-1.webp` dazu. Du kannst auch Claude bitten, das für dich zu schreiben.

### 4. Bauen und veröffentlichen
```bash
firebase login
node tools/build.mjs
firebase deploy --only hosting,firestore:rules
```
Danach läuft die App unter `https://DEIN-PROJEKT.web.app`. Auf dem iPhone in Safari öffnen → Teilen → **Zum Home-Bildschirm**.

### 5. Kalender abonnieren
App → Einstellungen (Kreis oben rechts) → „Apple Kalender abonnieren“. Am Mac besser: Kalender → Ablage → Neues Kalenderabonnement → `https://DEIN-PROJEKT.web.app/training.ics`, Ort iCloud, stündlich.

### 6. Apple Notizen → Learnings (optional)
Kurzbefehle-App, neuer Kurzbefehl:
1. **Notizen suchen** – Ordner ist „MatchMind“
2. **Text kombinieren** – Neue Zeilen
3. **URL codieren**
4. **Text** – `https://DEIN-PROJEKT.web.app/#inbox=` + Variable „URL-codierter Text“
5. **URLs öffnen**

---

## Täglicher Coach-Check (optional, mit Claude)
1. Code erzeugen:
   ```bash
   node -e "console.log(require('crypto').randomBytes(20).toString('hex'))"
   ```
2. Den Code in `config.json` bei `coachCode` eintragen, dann `node tools/build.mjs` und deployen.
3. App öffnen und den Code eingeben, wenn sie danach fragt.
4. Der Build schreibt deinen persönlichen Prompt nach `profile/coach-prompt.txt`. Lege damit bei [Claude Code im Web](https://claude.ai/code) eine **geplante Aufgabe** an (täglich früh, neue Session pro Lauf, Netzwerkzugriff auf `firestore.googleapis.com` und deine `web.app`-Domain erlauben).

So funktioniert es: Die App spiegelt eine Zusammenfassung nach `coach/{code}` in deinem Firestore. Die Regeln erlauben dort nur Lesen/Schreiben eines einzelnen Dokuments mit genau diesem 40-stelligen Code (kein Auflisten). Der Coach schreibt eine Antwort mit Nachricht und Aktionen zurück; die App wendet sie genau einmal an. **Den Code nie veröffentlichen.**

Mit `export const CHAT = 'https://claude.ai/…'` in `profile/plan.mjs` öffnet die Sprechblase oben in der App direkt deinen eigenen Chat.

---

## Aufbau
| Pfad | Inhalt |
|---|---|
| `public/index.html`, `app.css`, `app.js` | Die App (kein Framework, kein Bundler) |
| `public/check.js`, `hud.js`, `body.js`, `coach.js`, `fokus.js`, `health.js` | Check-in, Fortschritt, Körperwerte, Videoanalyse, Kopf, Apple Health |
| `public/sw.js` | Service Worker (offline). Bei Änderungen `V` hochzählen |
| `data/exercises.mjs` | Übungsdatenbank |
| `tools/build.mjs` | Erzeugt `config.js`, `plan.json` oder `plan.enc`, `training.ics`, `coach/coach_io.py` |
| `tools/coach_io.template.py`, `tools/coach-prompt.template.md` | Vorlagen für den Coach-Check |
| `examples/profile/` | Beispiel-Profil (Plan, Einheiten, Learnings) |
| `profile/` | **Dein privates Profil** – nicht im Repo |
| `firestore.rules` | Journal nur für den angemeldeten Besitzer, Coach-Bereich nur mit Code |

**Datenmodell:** `journals/{uid}` (Merksätze, Spielbuch, Tests), `journals/{uid}/m/{JJJJ-MM}` (geänderte Tage, Tagebuch, Befinden), `journals/{uid}/ex/{id}` (eigene Übungen und Fotos). Mehrere Felder immer in **einem** `set(..., {merge:true})` schreiben.

## Mitmachen
Ideen, Fehler, Verbesserungen: siehe [CONTRIBUTING.md](CONTRIBUTING.md). Sicherheitsthemen: [SECURITY.md](SECURITY.md). Änderungen: [CHANGELOG.md](CHANGELOG.md).

## Lizenz
MIT, siehe [LICENSE](LICENSE). Das gilt für den Code. Die Gym-Bilder werden zur Laufzeit von [free-exercise-db](https://github.com/yuhonas/free-exercise-db) geladen und sind nicht Teil dieses Repos. Ihre Bildrechte sind laut Projekt nicht abschließend geklärt. Wer die App kommerziell nutzt, sollte eigene Bilder verwenden.
