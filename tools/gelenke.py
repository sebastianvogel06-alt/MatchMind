#!/usr/bin/env python3
"""Zeichnet Gelenke und kinetische Kette in ein Aufschlagvideo und misst sie.

  pip install mediapipe opencv-python-headless scipy pillow imageio-ffmpeg
  python3 tools/gelenke.py video.mov --treffer 30.6 --ziel ausgabe/

--treffer: ungefährer Treffpunkt in Sekunden. Für Zeitlupe zusätzlich --zeitlupe 4 oder 8.
Ergebnis: phasen.jpg (sechs Phasen), gelenke.mp4 (Zeitlupe) und werte.json. Winkel sind im Bild gemessen,
vergleichbar sind also nur Videos aus derselben Kameraposition.
"""
import argparse, json, os, urllib.request
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import savgol_filter

URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task'
LEGS, TRUNK, ARM, FREE = (255, 190, 60), (40, 190, 255), (200, 90, 255), (235, 235, 235)  # BGR

def model(path, mode):
    return V.PoseLandmarker.create_from_options(V.PoseLandmarkerOptions(base_options=P.BaseOptions(model_asset_path=path), running_mode=mode, num_poses=1))
def image(f): return mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
def angle(a, b, c):
    u, v = a - b, c - b
    return np.degrees(np.arccos(np.clip((u * v).sum(-1) / np.linalg.norm(u, axis=-1) / np.linalg.norm(v, axis=-1), -1, 1)))
def font(s):
    for f in ('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/System/Library/Fonts/SFNS.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, s)
    return ImageFont.load_default(s)

def main():
    a = argparse.ArgumentParser(); a.add_argument('video'); a.add_argument('--treffer', type=float, required=True); a.add_argument('--ziel', default='.'); a.add_argument('--zeitlupe', type=float, default=1); a.add_argument('--links', action='store_true', help='Linkshänder'); a.add_argument('--modell', default='pose_landmarker_heavy.task')
    o = a.parse_args(); os.makedirs(o.ziel, exist_ok=True)
    if not os.path.exists(o.modell): urllib.request.urlretrieve(URL, o.modell)
    v = cv2.VideoCapture(o.video); fps = v.get(5); real = fps * o.zeitlupe; step = max(1, round(real / 60)); rate = real / step
    # Körper im ganzen Bild finden, dann nah heranzoomen
    still = model(o.modell, V.RunningMode.IMAGE); seen = []; box = None
    for dt in (1.3, .9, .7, .5, .3, 0):
        v.set(1, int((o.treffer - dt * o.zeitlupe) * fps)); ok, f = v.read()
        if not ok: continue
        r = still.detect(image(f)); H, W = f.shape[:2]
        if r.pose_landmarks: q = np.array([(p.x * W, p.y * H) for p in r.pose_landmarks[0]]); seen.append((np.ptp(q[:, 1]), q[:, 0].mean(), q[:, 1].max()))
    if seen:
        h = np.percentile([z[0] for z in seen], 75); cx = np.median([z[1] for z in seen]); foot = np.median([z[2] for z in seen]); s = min(int(h * 2.1), H, W); box = (int(np.clip(cx - s / 2, 0, W - s)), int(np.clip(foot - s * .88, 0, H - s)), s)
    if not box: raise SystemExit('Kein Körper gefunden. Anderen Zeitpunkt versuchen.')
    x, y, s = box; first = int((o.treffer - 1.7 * o.zeitlupe) * fps); v.set(1, max(0, first)); L = model(o.modell, V.RunningMode.VIDEO); F, Q = [], []
    for i in range(int(2.3 * rate)):
        ok, f = v.read()
        for _ in range(step - 1): v.grab()
        if not ok: break
        c = cv2.resize(f[y:y + s, x:x + s], (720, 720), interpolation=cv2.INTER_CUBIC); r = L.detect_for_video(image(c), int(i * 1000 / rate) + 1)
        F.append(c); Q.append([(p.x * 720, p.y * 720) for p in r.pose_landmarks[0]] if r.pose_landmarks else Q[-1] if Q else [(0, 0)] * 33)
    L.close(); still.close(); K = savgol_filter(np.array(Q), 7, 2, axis=0); n = len(F); at = lambda sec: int(np.clip(round(sec * rate), 0, n - 1))
    S, E, H_, sh2, e2, h2 = (11, 13, 15, 12, 14, 16) if o.links else (12, 14, 16, 11, 13, 15); back, front = ((23, 25, 27), (24, 26, 28)) if o.links else ((24, 26, 28), (23, 25, 27))
    hit = at(1.45) + int(np.argmin(K[at(1.45):at(1.95), H_, 1])); kn = angle(K[:, back[0]], K[:, back[1]], K[:, back[2]]); kf = angle(K[:, front[0]], K[:, front[1]], K[:, front[2]]); lo, hi = hit - at(.6), hit - at(.2); deep = lo + int(np.argmin((kn + kf)[lo:hi]))
    d = (K[:, 11] + K[:, 12] - K[:, 23] - K[:, 24]) / 2; lean = np.abs(np.degrees(np.arctan2(d[:, 0], -d[:, 1]))); start = hit - at(1.2); el = angle(K[:, S], K[:, E], K[:, H_])
    over = lambda w, sh: next((i for i in range(start, hit) if K[i, w, 1] < K[i, sh, 1]), None); r1, r2 = over(H_, S), over(h2, sh2)
    m = {'vorneigung_start': round(float(lean[start - at(.12):start + at(.12)].mean())), 'knie_hinten': round(float(kn[lo:hi].min())), 'knie_vorn': round(float(kf[lo:hi].min())), 'schlagarm_vor_wurfarm_s': round((r2 - r1) / rate, 2) if r1 and r2 else None, 'ellbogen_treffpunkt': round(float(el[hit])), 'tief_bis_treffpunkt_s': round((hit - deep) / rate, 2), 'treffpunkt_im_video_s': round(o.treffer + (hit / rate - 1.7) * o.zeitlupe, 2), 'bilder_pro_s': round(real)}
    json.dump(m, open(os.path.join(o.ziel, 'werte.json'), 'w'), indent=1); print(json.dumps(m))
    def draw(i):
        c = F[i].copy(); p = lambda j: tuple(int(t) for t in K[i, j])
        def line(u, w, col): cv2.line(c, p(u), p(w), (20, 20, 20), 11, cv2.LINE_AA); cv2.line(c, p(u), p(w), col, 6, cv2.LINE_AA)
        for u, w in ((sh2, e2), (e2, h2)): line(u, w, FREE)
        for u, w in ((23, 25), (25, 27), (24, 26), (26, 28)): line(u, w, LEGS)
        for u, w in ((23, 24), (11, 23), (12, 24), (11, 12)): line(u, w, TRUNK)
        for u, w in ((S, E), (E, H_)): line(u, w, ARM)
        for j in (11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28): cv2.circle(c, p(j), 8, (20, 20, 20), -1, cv2.LINE_AA); cv2.circle(c, p(j), 5, (255, 255, 255), -1, cv2.LINE_AA)
        return c
    de = lambda z: str(z).replace('.', ','); mid = (start + deep) // 2; fin = min(n - 1, hit + at(.18))
    T = [(start, 'Start', f"Vorneigung {m['vorneigung_start']}°"), (r1 or mid, 'Arm geht hoch', f"{de(m['schlagarm_vor_wurfarm_s'])} s vor Wurfarm" if m['schlagarm_vor_wurfarm_s'] is not None else ''), (deep, 'Laden', f"Knie {m['knie_hinten']}° und {m['knie_vorn']}°"), ((deep + hit) // 2, 'Abstoß', f"{de(m['tief_bis_treffpunkt_s'])} s vom Laden zum Ball"), (hit, 'Treffpunkt', f"Ellbogen {m['ellbogen_treffpunkt']}°"), (fin, 'Ausschwung', '')]
    w, g = 400, 78; sheet = Image.new('RGB', (w * 3, (w + g) * 2 + 54), (5, 12, 20)); D = ImageDraw.Draw(sheet)
    for k, (i, t, u) in enumerate(T):
        X, Y = k % 3 * w, k // 3 * (w + g); c = draw(i); cy = int(np.clip(K[i, :, 1].mean() - 300, 0, 120)); cx = int(np.clip(K[i, (11, 12, 23, 24), 0].mean() - 300, 0, 120)); sheet.paste(Image.fromarray(cv2.cvtColor(c[cy:cy + 600, cx:cx + 600], cv2.COLOR_BGR2RGB)).resize((w - 4, w - 4)), (X + 2, Y + 2)); D.text((X + 14, Y + w + 6), f'{k + 1}  {t}', font=font(25), fill='white'); D.text((X + 14, Y + w + 38), u, font=font(22), fill=(150, 205, 235))
    X = 14
    for t, col in (('Beine', LEGS), ('Rumpf', TRUNK), ('Schlagarm', ARM), ('Wurfarm', FREE)): D.rounded_rectangle((X, sheet.height - 36, X + 30, sheet.height - 26), 5, fill=col[::-1]); D.text((X + 40, sheet.height - 46), t, font=font(23), fill='white'); X += 75 + int(D.textlength(t, font=font(23)))
    for q in (84, 74, 62, 50):
        sheet.save(os.path.join(o.ziel, 'phasen.jpg'), quality=q, optimize=True)
        if os.path.getsize(os.path.join(o.ziel, 'phasen.jpg')) < 240000: break
    import imageio_ffmpeg
    out = imageio_ffmpeg.write_frames(os.path.join(o.ziel, 'gelenke.mp4'), (720, 720), fps=rate / 4, codec='libx264', quality=8, macro_block_size=8); out.send(None)
    for i in range(n):
        im = Image.fromarray(cv2.cvtColor(draw(i), cv2.COLOR_BGR2RGB)); D = ImageDraw.Draw(im); cur = [t for t in T if t[0] <= i]
        if cur: D.rounded_rectangle((16, 16, 30 + 15 * max(len(cur[-1][1]), len(cur[-1][2])), 92), 12, fill=(5, 12, 20)); D.text((28, 22), cur[-1][1], font=font(27), fill='white'); D.text((28, 56), cur[-1][2], font=font(23), fill=(150, 205, 235))
        for _ in range(int(rate) // 2 if i == hit or i == deep else 1): out.send(np.asarray(im).tobytes())
    out.close()
if __name__ == '__main__': main()
