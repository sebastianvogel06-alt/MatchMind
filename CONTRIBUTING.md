# Mitmachen

Danke, dass du MatchMind besser machen willst!

## Grundsätze
- **Einfach bleiben:** eine `index.html`, kein Framework, kein Bundler.
- **Daten sind privat:** niemals echte Trainingsdaten, Profile, `config.json` oder Coach-Codes committen. `profile/` ist absichtlich in `.gitignore`.
- **Kompatibel bleiben:** neue Firestore-Felder immer optional, mit Default oder Migration. Mehrere Felder immer in **einem** `set(..., {merge:true})` schreiben.
- **UI-Sprache:** Deutsch, kurz, du-Form.

## Lokal entwickeln
```bash
cp config.example.json config.json   # eigenes Firebase-Testprojekt eintragen
node tools/build.mjs                  # nutzt examples/profile, solange kein profile/ existiert
npx serve public                      # oder: firebase emulators:start / firebase serve
```
Nach JS-Änderungen Syntax prüfen, z. B. den `<script>`-Block extrahieren und `node --check` ausführen.
Bei Änderungen an `public/` die Version `CACHE_NAME` in `public/sw.js` hochzählen.

## Pull Requests
1. Issue anlegen oder kommentieren, worum es geht.
2. Kleine, fokussierte Änderungen. Screenshots bei UI-Änderungen.
3. Beispiel-Profil (`examples/profile/`) neutral halten – keine echten Namen oder Daten.
