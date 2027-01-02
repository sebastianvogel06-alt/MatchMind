/* Körper: Schlaf, Ruhepuls, HRV und Bereitschaft auf einen Blick, mit Verlauf und dem, was es fürs Training heißt. */
'use strict';
const hm = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
// Kennung: [Name, Einheit, Wert eines Tages, Anzeige, was besser ist, so wirkt es]
const BODY = {
  ready: ['Bereitschaft', 'von 100', d => { const w = wellOf(d); return w ? ready4(w, d)[3] : null; }, v => val(v, 0), 'high', 'Aus Check-in, Schlaf, HRV und Ruhepuls. Ab 67 voll trainieren, ab 42 etwas weniger, darunter locker.'],
  schlaf: ['Schlaf', 'Stunden', d => hpOf(d)?.schlaf || +wellOf(d)?.hours || null, hm, 'high', 'Ziel sind 8 Stunden. Unter 7 sinkt deine Bereitschaft, unter 6 deutlich.'],
  puls: ['Ruhepuls', 'pro Minute', d => hpOf(d)?.puls || null, v => val(v, 0), 'low', 'Mehr als 5 über deinem Normalwert heißt oft: müde, gestresst oder krank. Dann wird der Tag leichter.'],
  hrv: ['HRV', 'ms', d => hpOf(d)?.hrv || null, v => val(v, 0), 'high', 'Wie gut dein Körper erholt ist. Zählt nur im Vergleich mit dir selbst. Mehr als 15 % unter normal macht den Tag leichter.'],
};
let bodyK = 'schlaf', bodyN = 30, bodyD = '';
const bodyPts = (k, n, to = today()) => Array.from({ length: n }, (_, i) => addD(to, i - n + 1)).map(d => ({ d, v: BODY[k][2](d) }));
const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
// Vergleich mit dem eigenen Durchschnitt der vier Wochen davor
function bodyDiff(k, d) { const v = BODY[k][2](d), l = bodyPts(k, 28, addD(d, -1)).map(p => p.v).filter(x => x != null); if (v == null || l.length < 5) return null; return v - mean(l); }
function diffTxt(k, d) { const x = bodyDiff(k, d); if (x == null) return ''; const a = Math.abs(x), t = k === 'schlaf' ? `${Math.round(a * 60)} min` : val(a, 0); return a < (k === 'schlaf' ? .17 : 1) ? 'wie immer' : `${t} ${x > 0 ? 'über' : 'unter'} normal`; }
function spark(pts) {
  const s0 = pts.findIndex(p => p.v != null); if (s0 > 0) pts = pts.slice(Math.min(s0, pts.length - 7)); const v = pts.filter(p => p.v != null); if (!v.length) return '<svg viewBox="0 0 120 34" aria-hidden="true"><path d="M2 17H118" stroke="var(--ink3)" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/></svg>';
  const lo = Math.min(...v.map(p => p.v)), hi = Math.max(...v.map(p => p.v)), X = i => 4 + i / (pts.length - 1 || 1) * 110, Y = x => hi === lo ? 17 : 29 - (x - lo) / (hi - lo) * 24, L = pts.map((p, i) => p.v == null ? null : [X(i), Y(p.v)]).filter(Boolean), e = L[L.length - 1];
  return `<svg viewBox="0 0 120 34" aria-hidden="true"><path d="${L.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('')}" fill="none" stroke="var(--tint)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="4" fill="var(--tint)" stroke="var(--card)" stroke-width="2"/></svg>`;
}
// Erst wenn genug da ist, lohnt sich der lange Blick
function bodyOpen(k) { bodyK = k; bodyD = ''; bodyN = bodyPts(k, 30).filter(p => p.v != null).length > 8 ? 30 : 7; openS(shBody); }
function bodyTile(k) {
  const [n, u, , f] = BODY[k], pts = bodyPts(k, 14), last = [...pts].reverse().find(p => p.v != null), old = last && last.d !== today();
  return `<button class="tile" onclick="bodyOpen('${k}')"><span>${n}</span><b class="num">${last ? f(last.v) : '–'}${last ? `<i>${k === 'schlaf' ? 'h' : k === 'puls' ? '' : k === 'hrv' ? 'ms' : ''}</i>` : ''}</b><span class="small">${last ? (old ? short(last.d) : diffTxt(k, last.d) || 'heute') : 'Noch kein Wert'}</span>${spark(pts)}</button>`;
}
// Was heute auf die Bereitschaft wirkt, in Klartext
function bodyWhy(d = today()) {
  const w = wellOf(d), h = hpOf(d), out = [], add = (n, t) => out.push([n, t]), sl = +w?.hours || h?.schlaf || 0, a = hpBase(d, 'hrv'), b = hpBase(d, 'puls');
  if (w) add('Check-in', w.sick ? 'Krank gemeldet, das geht vor' : 'Ausgefüllt'); else add('Check-in', 'Fehlt noch, dauert 20 Sekunden');
  if (sl) add('Schlaf', `${hm(sl)} h, ${sl < 6 ? 'deutlich zu kurz' : sl < 7 ? 'etwas zu kurz' : 'genug'}`);
  if (h?.puls) add('Ruhepuls', b ? h.puls > b + 5 ? 'Erhöht, Tag wird leichter' : 'Im normalen Bereich' : 'Zählt ab dem fünften Wert'); if (h?.hrv) add('HRV', a ? h.hrv < a * .85 ? 'Niedrig, Tag wird leichter' : 'Im normalen Bereich' : 'Zählt ab dem fünften Wert');
  return out;
}
const bodyCard = () => `<h2>Körper</h2><div class="tiles">${Object.keys(BODY).map(bodyTile).join('')}</div>${raw.healthMsg || !raw.healthCode ? `<button class="card row chev" style="margin-top:12px;--inset:16px" onclick="openS(shHealth)"><span class="g"><span class="t" style="display:block">Apple Health</span><span class="s">${raw.healthCode ? 'Ein Schritt fehlt noch' : 'Verbinden, dann füllt sich das von selbst'}</span></span></button>` : ''}`;

const AX = (X, n, pts) => { const st = n <= 7 ? 1 : n <= 30 ? 7 : 21; return pts.map((p, i) => (pts.length - 1 - i) % st ? '' : `<text x="${X(i)}" y="176" text-anchor="middle">${day(p.d).getDate()}.${day(p.d).getMonth() + 1}.</text>`).join(''); };
const hits = (X, w, pts, top = 8, h = 154) => pts.map((p, i) => p.v == null ? '' : `<rect x="${X(i) - w / 2}" y="${top}" width="${w}" height="${h}" fill="transparent" onclick="bodyD='${p.d}';drawSheets()"><title>${short(p.d)}</title></rect>`).join('');
function bodyChart(k, pts, sel) {
  const n = pts.length, v = pts.filter(p => p.v != null).map(p => p.v), W = 318 / n, X = i => 30 + (i + .5) * (288 / n), f = k === 'schlaf' ? x => val(x, 0) : x => val(x, 0), bars = k === 'schlaf';
  let lo = Math.min(...v), hi = Math.max(...v); if (bars) { lo = 0; hi = Math.max(10, Math.ceil(hi)); } else if (k === 'ready') { lo = 0; hi = 100; } else { const pad = Math.max(3, (hi - lo) * .2); lo = Math.floor((lo - pad) / 5) * 5; hi = Math.ceil((hi + pad) / 5) * 5; }
  const Y = x => 160 - (x - lo) / (hi - lo) * 146, tk = bars ? [0, 4, 8] : k === 'ready' ? [0, 50, 100] : [lo, (lo + hi) / 2, hi], m = mean(v), sd = Math.sqrt(mean(v.map(x => (x - m) ** 2)));
  const grid = tk.map(t => `<line x1="30" x2="318" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--sep)"/><text x="24" y="${Y(t) + 3.5}" text-anchor="end">${f(t)}</text>`).join('');
  const band = !bars && k !== 'ready' && v.length >= 5 ? `<rect x="30" width="288" y="${Y(Math.min(hi, m + sd))}" height="${Math.max(2, Y(Math.max(lo, m - sd)) - Y(Math.min(hi, m + sd)))}" fill="var(--fill)"/>` : '';
  const bw = Math.min(24, 288 / n - 2), L = pts.map((p, i) => p.v == null ? null : [X(i), Y(p.v), p.d]).filter(Boolean), pathD = L.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
  const marks = bars ? pts.map((p, i) => p.v == null ? '' : `<path d="M${X(i) - bw / 2} 160V${Y(p.v) + 3}q0 -3 3 -3h${Math.max(0, bw - 6)}q3 0 3 3V160z" fill="var(--tint)" opacity="${p.d === sel ? 1 : .55}"/>`).join('') : `<path d="${pathD}" fill="none" stroke="var(--tint)" stroke-width="2" stroke-linejoin="round"/>${L.map(q => n <= 30 || q[2] === sel ? `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2] === sel ? 6 : 4}" fill="var(--tint)" stroke="var(--card)" stroke-width="2"/>` : '').join('')}`;
  return `<svg class="bc" viewBox="0 0 322 182" role="img" aria-label="${BODY[k][0]}, letzte ${n} Tage, Durchschnitt ${BODY[k][3](m)}"><g font-size="11" fill="var(--ink2)">${band}${grid}${AX(X, n, pts)}</g>${marks}${hits(X, 288 / n, pts)}</svg>`;
}
// Von wann bis wann im Bett: oben Abend, unten Morgen
function bedChart(pts, sel) {
  const at = t => (+t.slice(0, 2) * 60 + +t.slice(3) - 1200 + 1440) % 1440, L = pts.map(p => ({ ...p, h: hpOf(p.d) })), ok2 = L.filter(p => p.h?.bett); if (!ok2.length) return ''; const n = pts.length, X = i => 30 + (i + .5) * (288 / n), bw = Math.min(24, 288 / n - 2), hi = Math.max(780, ...ok2.map(p => at(p.h.auf) + 30)), Y = m => 12 + m / hi * 148;
  return `<h2>Im Bett</h2><div class="card pad"><svg class="bc" viewBox="0 0 322 182" role="img" aria-label="Bettzeiten"><g font-size="11" fill="var(--ink2)">${[[120, '22'], [240, '0'], [480, '4'], [720, '8']].map(([m, t]) => `<line x1="30" x2="318" y1="${Y(m)}" y2="${Y(m)}" stroke="var(--sep)"/><text x="24" y="${Y(m) + 3.5}" text-anchor="end">${t}</text>`).join('')}${AX(X, n, pts)}</g>${L.map((p, i) => p.h?.bett ? `<rect x="${X(i) - bw / 2}" y="${Y(at(p.h.bett))}" width="${bw}" height="${Math.max(4, Y(at(p.h.auf)) - Y(at(p.h.bett)))}" rx="${Math.min(4, bw / 2)}" fill="var(--tint)" opacity="${p.d === sel ? 1 : .55}"/>` : '').join('')}${hits(X, 288 / n, L.map(p => ({ d: p.d, v: p.h?.bett ? 1 : null })))}</svg><p class="small">Je gleicher die Balken beginnen, desto besser erholst du dich.</p></div>`;
}
function shBody() {
  const k = bodyK, [n, u, , f, , how] = BODY[k], pts = bodyPts(k, bodyN), have = pts.filter(p => p.v != null), sel = have.find(p => p.d === bodyD) || have[have.length - 1], h = sel && hpOf(sel.d), vs = have.map(p => p.v), best = vs.length ? [Math.min(...vs), Math.max(...vs)] : null;
  return { title: 'Körper', html: `<div class="seg" role="tablist">${Object.entries(BODY).map(([x, b]) => `<button role="tab" aria-selected="${x === k}" class="${x === k ? 'on' : ''}" onclick="bodyK='${x}';drawSheets()">${b[0]}</button>`).join('')}</div>
    ${sel ? `<div class="big"><b class="num">${f(sel.v)}</b><span>${u}<br>${nice(sel.d)}${diffTxt(k, sel.d) ? `, ${diffTxt(k, sel.d)}` : ''}</span></div>${k === 'schlaf' && h?.bett ? `<p class="sub num" style="margin:0 4px 10px">${h.bett} bis ${h.auf}${h.tief ? `, tief ${hm(h.tief)}` : ''}${h.rem ? `, REM ${hm(h.rem)}` : ''}</p>` : ''}
    <div class="card pad">${bodyChart(k, pts, sel.d)}<div class="wrap" style="justify-content:center;margin-top:6px">${[7, 30, 90].map(x => `<button class="pill ${bodyN === x ? 'on' : ''}" onclick="bodyN=${x};drawSheets()">${x} Tage</button>`).join('')}</div></div>
    <div class="tri"><div><b class="num">${f(mean(vs))}</b><span>Durchschnitt</span></div><div><b class="num">${f(best[0])}</b><span>Niedrigster</span></div><div><b class="num">${f(best[1])}</b><span>Höchster</span></div></div>` : `<p class="empty">Noch keine Werte in diesem Zeitraum.</p>${bodyN < 90 ? '<button class="btn soft" onclick="bodyN=90;drawSheets()">90 Tage ansehen</button>' : ''}`}
    ${k === 'schlaf' && sel ? bedChart(pts, sel.d) : ''}
    <h2>Fürs Training</h2><div class="card">${k === 'ready' ? bodyWhy().map(([a, b]) => `<div class="row" style="--inset:16px"><span class="g t">${a}</span><span class="s" style="text-align:right;max-width:60%">${b}</span></div>`).join('') : ''}<p class="pad sub">${how}</p></div><button class="link" style="margin-top:8px" onclick="openS(shHealth)">Apple Health ${raw.healthCode ? 'ansehen' : 'verbinden'}</button>` };
}
