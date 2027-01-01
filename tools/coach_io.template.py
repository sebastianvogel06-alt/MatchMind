#!/usr/bin/env python3
"""MatchMind Coach-Check – liest/schreibt den Coach-Bereich in Firestore.

  python3 coach_io.py get <code>            -> schreibt snap.json (Daten aus der App)
  python3 coach_io.py put <code> <out.json> -> schreibt die Coach-Antwort zurück

Enthält keine Geheimnisse: Zugriff nur mit dem 40-stelligen Code.
"""
import base64, json, subprocess, sys, datetime

API_KEY = "{{API_KEY}}"  # öffentlicher Firebase-Web-Key (kein Geheimnis)
BASE = "https://firestore.googleapis.com/v1/projects/{{PROJECT_ID}}/databases/(default)/documents/coach/"


def curl(args):
    r = subprocess.run(["curl", "-sS", "-w", "\n%{http_code}"] + args, capture_output=True, text=True)
    body, _, code = r.stdout.rpartition("\n")
    return int(code or 0), body


def get(code):
    status, body = curl([BASE + code + "?key=" + API_KEY])
    if status != 200:
        sys.exit(f"Lesen fehlgeschlagen ({status}): {body[:300]}")
    fields = json.loads(body).get("fields", {})
    snap = fields.get("snap", {}).get("stringValue")
    if not snap:
        sys.exit("Noch keine Daten – App wurde noch nicht verbunden.")
    data = json.loads(snap)
    data["_updatedAt"] = fields.get("updatedAt", {}).get("stringValue")
    data["_lastOut"] = fields.get("out", {}).get("stringValue")
    film = fields.get("film", {}).get("stringValue")
    if film:  # neues Video: zwölf Bilder in einem JPEG
        film = json.loads(film)
        with open("film.jpg", "wb") as f:
            f.write(base64.b64decode(film.pop("img").split(",", 1)[1]))
        data["_film"] = film
        print(f"film.jpg geschrieben: {film['shot']}, Kennung {film['id']}")
    with open("snap.json", "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"snap.json geschrieben (Stand {data['_updatedAt']}, {len(data.get('learnings', []))} Learnings)")


def put(code, path):
    out = json.load(open(path))
    assert out.get("id") and isinstance(out.get("actions", []), list) and out.get("message"), "out braucht id, message, actions"
    now = datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z")
    payload = {"fields": {"out": {"stringValue": json.dumps(out, ensure_ascii=False)}, "outAt": {"stringValue": now}}}
    url = BASE + code + "?key=" + API_KEY + "&updateMask.fieldPaths=out&updateMask.fieldPaths=outAt"
    status, body = curl(["-X", "PATCH", "-H", "Content-Type: application/json", "--data-binary", json.dumps(payload), url])
    if status != 200:
        sys.exit(f"Schreiben fehlgeschlagen ({status}): {body[:300]}")
    print("Coach-Check gespeichert:", out["id"], "–", len(out.get("actions", [])), "Aktionen")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "get":
        get(sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == "put":
        put(sys.argv[2], sys.argv[3])
    else:
        sys.exit(__doc__)
