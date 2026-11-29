# Sicherheit

## Wie Daten geschützt sind
- `journals/{uid}`: nur der angemeldete Besitzer kann lesen und schreiben (siehe `firestore.rules`).
- `coach/{code}`: nur wer den 40-stelligen Code kennt, kann genau dieses eine Dokument lesen/schreiben. Auflisten und Löschen sind gesperrt.
- Der Firebase-Web-API-Key in `config.js` ist kein Geheimnis – der Schutz kommt aus den Firestore-Regeln.

## Bitte beachten
- Den Coach-Code nie veröffentlichen (nicht in Issues, Screenshots oder Commits). Bei Verdacht: in der App „Trennen“, neuen Code erzeugen, neu verbinden.
- Den Coach-Check nur verbinden, wenn du willst, dass eine Zusammenfassung deiner Trainingsdaten (keine Login-Daten) für den KI-Lauf lesbar ist.

## Lücke gefunden?
Bitte **kein** öffentliches Issue. Nutze GitHubs „Report a vulnerability“ (Security-Tab) dieses Repos.
