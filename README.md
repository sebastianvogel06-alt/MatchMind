# MatchMind 🎾

**Ein persönlicher Tennis-Trainingsplaner mit täglichem KI-Coach – als Web-App für iPhone und Mac.**
*A personal tennis training planner with a daily AI coach check-in (German UI).*

<p align="center">
  <img src="docs/screenshots/phone-heute.png" width="230" alt="Heute: Coach-Check, Ampel, zwei Einheiten auf dem Platz">
  <img src="docs/screenshots/phone-live.png" width="230" alt="Serve-Test im Live-Modus am Platz">
  <img src="docs/screenshots/phone-learnings.png" width="230" alt="Learnings mit Kernregeln pro Bereich">
</p>

<p align="center">
  <img src="docs/screenshots/desktop-woche.png" width="760" alt="Wochenansicht">
</p>

> Plane wie ein Profi-Team: zwei Einheiten pro Tag, Mental-Training, Mobility, Tests mit Live-Modus,
> Belastungssteuerung – und jeden Morgen wertet ein KI-Trainerteam deine Daten aus und passt den Plan an.

- **Heute:** zwei Einheiten pro Tag auf einem Tennisplatz-Layout, dazu Mobility, Team Lift, Mental-Training
- **Apple Kalender:** der ganze Plan als Kalender-Abo
- **Learnings:** Notizen automatisch nach Bereich sortiert, Ähnliches wird zusammengeführt – auch aus Apple Notizen per Kurzbefehl
- **Fortschritt:** Profi-Testbatterie mit Live-Modus am Platz, Meilensteine, Belastung (Session-RPE), Morgen-Check-in, Videos
- **Täglicher Coach-Check:** Claude wertet jeden Morgen deine Daten aus, passt die nächsten Tage an und antwortet auf deine Nachrichten

Deine Trainingsdaten liegen nur in **deinem eigenen** Firebase-Projekt. Dein Plan und deine Learnings liegen in `profile/` – dieser Ordner ist in `.gitignore` und wird nie hochgeladen.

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
- `profile/plan.mjs` und `profile/learnings.mjs`: an dich anpassen (Spielerprofil, Phasen mit Datum, Wochenplan, Einheiten, Uhrzeiten). Du kannst auch Claude bitten, das für dich zu schreiben.

### 4. Bauen und veröffentlichen
```bash
firebase login
node tools/build.mjs
firebase deploy --only hosting,firestore:rules
```
Danach läuft die App unter `https://DEIN-PROJEKT.web.app`. Auf dem iPhone in Safari öffnen → Teilen → **Zum Home-Bildschirm**.

### 5. Kalender abonnieren
App → **Mehr** → „Kalender abonnieren“. Am Mac besser: Kalender → Ablage → Neues Kalenderabonnement → `https://DEIN-PROJEKT.web.app/training.ics`, Ort iCloud, stündlich.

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
3. In der App: **Mehr → Coach-Verbindung** → Code einfügen → Verbinden.
4. Der Build schreibt deinen persönlichen Prompt nach `profile/coach-prompt.txt`. Lege damit bei [Claude Code im Web](https://claude.ai/code) eine **geplante Aufgabe** an (täglich früh, neue Session pro Lauf, Netzwerkzugriff auf `firestore.googleapis.com` und deine `web.app`-Domain erlauben).

So funktioniert es: Die App spiegelt eine Zusammenfassung nach `coach/{code}` in deinem Firestore. Die Regeln erlauben dort nur Lesen/Schreiben eines einzelnen Dokuments mit genau diesem 40-stelligen Code (kein Auflisten). Der Coach schreibt eine Antwort mit Nachricht und Aktionen zurück; die App wendet sie genau einmal an. **Den Code nie veröffentlichen.**

---

## Aufbau
| Pfad | Inhalt |
|---|---|
| `public/index.html` | Die komplette App (kein Framework, kein Bundler) |
| `public/sw.js` | Service Worker (offline). Bei Änderungen `CACHE_NAME` hochzählen |
| `tools/build.mjs` | Erzeugt `config.js`, `plan.json`, `training.ics`, `learnings.json`, `coach/coach_io.py` |
| `tools/coach_io.template.py`, `tools/coach-prompt.template.md` | Vorlagen für den Coach-Check |
| `examples/profile/` | Beispiel-Profil (Plan, Einheiten, Learnings) |
| `profile/` | **Dein privates Profil** – nicht im Repo |
| `firestore.rules` | Journal nur für den angemeldeten Besitzer, Coach-Bereich nur mit Code |

**Datenmodell:** ein Dokument pro Nutzer, `journals/{uid}`. Mehrere Felder immer in **einem** `set(..., {merge:true})` schreiben.

## Mitmachen
Ideen, Fehler, Verbesserungen: siehe [CONTRIBUTING.md](CONTRIBUTING.md). Sicherheitsthemen: [SECURITY.md](SECURITY.md). Änderungen: [CHANGELOG.md](CHANGELOG.md).

## Lizenz
MIT – siehe [LICENSE](LICENSE).
