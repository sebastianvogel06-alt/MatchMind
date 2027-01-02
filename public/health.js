/* Apple Health: Ein Kurzbefehl auf dem iPhone schickt morgens ein paar Werte an einen eigenen, geheimen Code. */
'use strict';
const HP = { schlaf: ['Schlaf', 'h', 1, 1, 16], hrv: ['HRV', 'ms', 0, 5, 250], puls: ['Ruhepuls', '', 0, 25, 120], schritte: ['Schritte', '', 0, 0, 100000], gewicht: ['Gewicht', 'kg', 1, 35, 200], tief: ['Tief', 'h', 1, .05, 8], rem: ['REM', 'h', 1, .05, 8] };
const hpOf = d => months[d.slice(0, 7)]?.hp?.[d] || null;
const hpBase = (d, k) => { const v = []; for (let n = 1; n <= 28; n++) { const x = hpOf(addD(d, -n))?.[k]; if (x) v.push(x); } return v.length >= 5 ? v.reduce((a, b) => a + b) / v.length : null; };
// Wie weit bist du heute von deinem eigenen Normalwert weg? 0 = normal, negativ = müde
function hpScore(d) { const h = hpOf(d); if (!h) return 0; let s = 0; const a = hpBase(d, 'hrv'), b = hpBase(d, 'puls'); if (a && h.hrv && h.hrv < a * .85) s -= .5; if (b && h.puls && h.puls > b + 5) s -= .5; return s; }
function hpNum(k, t) {
  t = String(t || '').trim(); let m;
  if (k === 'schlaf') { if ((m = t.match(/^(\d+)\s*(?::|h|std)\D*(\d+)?/i))) return +m[1] + (+m[2] || 0) / 60; }
  if ((m = t.match(/^\d{1,3}(?:[.,]\d{3})+$/)) && k === 'schritte') return +t.replace(/\D/g, '');
  m = t.replace(',', '.').match(/\d+(?:\.\d+)?/); if (!m) return null; let v = +m[0];
  if (k === 'schlaf') v = v <= 24 ? v : v <= 1440 ? v / 60 : v / 3600; return v;
}
// Uhrzeit aus „1. Jan. 2027 um 23:41“, „1/1/27, 11:41 PM“ und Ähnlichem, in Minuten
function hpMin(t) { const m = String(t).match(/(\d{1,2}):(\d\d)(?::\d\d)?\s*([ap])?\.?m?/i); if (!m) return null; let h = +m[1]; if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0); return h < 24 ? h * 60 + +m[2] : null; }
const hpClock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
// Zu welchem der letzten Tage gehört dieses Datum? Tag und Monat müssen vorkommen, egal in welcher Schreibweise
const hpDay = t => hpDayAt(today(), t);
function hpDayAt(now, t) { const z = String(t).match(/\d{4}-\d\d-\d\d/); if (z) return z[0]; const x = String(t).replace(/\d{1,2}:\d\d(:\d\d)?/g, ' ').replace(/(\d{1,2})([.\/-])\s?(\d{1,2})\2\s?\d{2,4}/, '$1 $3'), n = (x.match(/\d+/g) || []).map(Number), word = /[a-zäöü]{3}/i.test(x.replace(/\b(um|at|uhr|am|pm)\b/gi, '')); for (let k = 0; k < 15; k++) { const d = addD(now, -k), q = [...n], di = q.indexOf(+d.slice(8)); if (di < 0) continue; q.splice(di, 1); if (word || q.includes(+d.slice(5, 7))) return d; } return null; }
// Nacht aus einzelnen Abschnitten: Uhr und iPhone überlappen sich, deshalb Zeiten vereinigen statt addieren
function hpNight(val, von, bis) {
  // Kommen mehrere Tage an, zählt nur die letzte Nacht. Ab 15 Uhr gehört ein Abschnitt zum nächsten Morgen
  const all = von.map((v, i) => { const d = hpDay(v), a = hpMin(v); return { a, b: hpMin(bis[i]), w: String(val[i] || '').toLowerCase(), day: d && a != null ? (a >= 900 ? addD(d, 1) : d) : '' }; }).filter(x => x.a != null && x.b != null);
  const days = [...new Set(all.map(x => x.day))].sort().reverse(); let best = null;
  for (const d of days) { const n = hpOne(all.filter(x => x.day === d)); if (n && n.len >= 180) return { ...n, day: d }; if (n && !best) best = { ...n, day: d }; }
  return best;
}
function hpOne(all) {
  const at = m => (m - 900 + 1440) % 1440, L = all.map(x => { const a = at(x.a); return { ...x, a, b: a + (x.b - x.a + 1440) % 1440 }; }).filter(x => x.b > x.a).sort((x, y) => x.a - y.a);
  const blocks = []; L.forEach(x => { const c = blocks.at(-1); if (c && x.a - c.b <= 90) { c.l.push(x); c.b = Math.max(c.b, x.b); } else blocks.push({ a: x.a, b: x.b, l: [x] }); });
  const N = blocks.sort((x, y) => (y.b - y.a) - (x.b - x.a))[0]; if (!N) return null;
  const sum = l => { let e = -1, n = 0; l.forEach(x => { const a = Math.max(x.a, e); if (x.b > a) { n += x.b - a; e = x.b; } }); return n / 60; };
  const inBed = /bett|bed/, awake = /wach|awake/, sl = N.l.filter(x => !inBed.test(x.w) && !awake.test(x.w)), pick = re => sum(N.l.filter(x => re.test(x.w))), use = sl.length ? sl : N.l.filter(x => inBed.test(x.w));
  return { schlaf: sum(use), tief: pick(/tief|deep/), rem: pick(/rem/), bett: hpClock((N.a + 900) % 1440), auf: hpClock((Math.max(...(use.length ? use : N.l).map(x => x.b)) + 900) % 1440), len: N.b - N.a };
}
function hpParse(s) {
  const o = {}, f = {}; let d = today(), key = '';
  String(s).split(/[;\n]/).forEach(p => { const m = p.match(/^\s*([a-zäöü]+)\s*=(.*)$/i); if (m) { key = m[1].toLowerCase(); f[key] = []; p = m[2]; } if (key && p.trim()) f[key].push(p.trim()); });
  const put = (k, v) => { if (v != null && v >= HP[k][3] && v <= HP[k][4]) o[k] = Math.round(v * 10) / 10; };
  const dm = f.datum?.[0]?.match(/\d{4}-\d\d-\d\d/); if (dm && dm[0] <= addD(today(), 1)) d = dm[0];
  if (f.von && f.bis) { const n = hpNight(f.phase || [], f.von, f.bis); if (n) { for (const k of ['schlaf', 'tief', 'rem']) put(k, n[k]); o.bett = n.bett; o.auf = n.auf; if (!dm && n.day) d = n.day; } }
  for (const k in f) if (HP[k]) { const v = f[k].map(t => hpNum(k, t)).filter(x => x != null); if (v.length) put(k, k === 'schritte' ? v.reduce((a, b) => a + b) : k === 'puls' ? v.at(-1) : v.reduce((a, b) => a + b) / v.length); }
  return [d, o];
}
let hpUnsub = null;
function healthStart() {
  if (hpUnsub || !raw.healthCode || !ok()) return;
  hpUnsub = db.collection('coach').doc(raw.healthCode).onSnapshot(s => {
    const t = s.data()?.h; if (!t || !ok()) return; const [d, o] = hpParse(t);
    if (!Object.keys(o).length) { console.warn('Health: keine lesbaren Werte'); saveMain({ healthMsg: 'Angekommen, aber ohne lesbare Zahlen: ' + String(t).slice(0, 300) }); }
    else { saveMonth(d.slice(0, 7), { hp: { [d]: o } }); saveMain({ healthMsg: '' }); refresh(); toast('Health-Werte sind da'); }
    db.collection('coach').doc(raw.healthCode).set({ h: '' }, { merge: true }).catch(() => { }); // nichts liegen lassen
  }, e => console.warn('Health', e));
}
function healthOn() { const a = new Uint8Array(20); crypto.getRandomValues(a); saveMain({ healthCode: [...a].map(x => x.toString(16).padStart(2, '0')).join('') }); healthStart(); drawSheets(); }
function healthOff() { if (!confirm('Verbindung trennen? Deine gespeicherten Werte bleiben.')) return; hpUnsub?.(); hpUnsub = null; saveMain({ healthCode: null }); drawSheets(); }
const hpUrl = () => `https://firestore.googleapis.com/v1/projects/${CFG.firebase.projectId}/databases/(default)/documents/coach/${raw.healthCode}?updateMask.fieldPaths=h&key=${CFG.firebase.apiKey}`;
const hpText = () => 'phase=\nvon=\nbis=\nhrv=\npuls=';
const hpWeek = () => Array.from({ length: 7 }, (_, n) => addD(today(), -n)).map(d => [d, hpOf(d)]).filter(x => x[1]);
const copy = t => navigator.clipboard.writeText(t).then(() => toast('Kopiert')).catch(() => prompt('Kopieren:', t));
function shHealth() {
  const h = hpOf(today()), last = h || Array.from({ length: 14 }, (_, n) => hpOf(addD(today(), -n - 1))).find(Boolean);
  if (!raw.healthCode) return { title: 'Apple Health', html: `<h1>Werte vom iPhone</h1><div class="stack" style="margin-top:12px"><p style="padding:0 4px">Bettzeit, Schlaf, HRV und Ruhepuls kommen jeden Morgen automatisch hierher. Daraus wird deine Bereitschaft, und das Team plant damit.</p><p class="sub" style="padding:0 4px">Webseiten dürfen Health nicht direkt lesen. Deshalb schickt ein Kurzbefehl auf deinem iPhone die Zahlen. Einmal einrichten, etwa 10 Minuten.</p><button class="btn" onclick="healthOn()">Einrichten</button></div>` };
  const step = (t, x = '') => `<li><div>${t}</div>${x}</li>`, cp = (l, f) => `<button class="btn soft" style="margin-top:8px" onclick="copy(${f}())">${l}</button>`;
  return { title: 'Apple Health', html: `<h1>${last ? 'Verbunden' : 'Kurzbefehl bauen'}</h1>${last ? `<div class="vals" style="margin:14px 4px">${hpCells(last)}</div>` : '<p class="sub" style="margin:2px 4px 14px">Am iPhone in der App Kurzbefehle, neuer Kurzbefehl „MatchMind Health“.</p>'}${raw.healthMsg ? `<p class="card pad" style="margin-bottom:12px">${esc(raw.healthMsg)}</p>` : ''}
    ${hpWeek().length ? `<div class="card" style="margin-bottom:12px">${hpWeek().map(([d, x]) => `<div class="row" style="--inset:16px"><span class="g"><span class="t" style="display:block">${short(d)}</span><span class="s num">${[x.bett && `${x.bett} bis ${x.auf}`, x.puls && `Puls ${x.puls}`, x.hrv && `HRV ${Math.round(x.hrv)}`].filter(Boolean).join(', ')}</span></span><b class="num">${x.schlaf ? val(x.schlaf, 1) + ' h' : ''}</b></div>`).join('')}</div>` : ''}${last ? '<details><summary class="link">Anleitung</summary>' : ''}<div class="card"><ol class="rules steps">
    ${step('Aktion <b>Health-Messungen suchen</b>. Typ ist <b>Schlaf</b>. Startdatum innerhalb der letzten 7 Tage. Sortieren nach Startdatum, älteste zuerst.')}
    ${step('Dieselbe Aktion noch einmal. Typ: <b>Herzfrequenzvariabilität</b>, letzter 1 Tag.')}
    ${step('Und noch einmal. Typ: <b>Ruheherzfrequenz</b>, letzte 2 Tage.')}
    ${step('Aktion <b>Text</b>: Vorlage einfügen. Hinter jedes = kommt eine Variable. Variable antippen und die Eigenschaft wählen:<br>phase = Schlaf, <b>Wert</b><br>von = Schlaf, <b>Startdatum</b><br>bis = Schlaf, <b>Enddatum</b><br>hrv = Variabilität, <b>Wert</b><br>puls = Ruheherzfrequenz, <b>Wert</b>', cp('Vorlage kopieren', 'hpText'))}
    ${step('Aktion <b>Inhalte von URL abrufen</b>: Adresse einfügen. Mehr anzeigen, Methode <b>PATCH</b>, Anfragetext <b>JSON</b>.', cp('Adresse kopieren', 'hpUrl'))}
    ${step('Im JSON drei Felder ineinander: Wörterbuch <b>fields</b>, darin Wörterbuch <b>h</b>, darin Text <b>stringValue</b>. Als Wert die Variable <b>Text</b>.')}
    ${step('Einmal starten, alles erlauben, dann MatchMind öffnen. Hier erscheint „Health-Werte sind da“.')}
    ${step('Automation, <b>Tageszeit</b>, 7:10 Uhr, täglich, <b>Sofort ausführen</b>. Das iPhone muss dabei entsperrt sein, sonst gibt Health nichts her.')}
    </ol></div>${last ? '</details>' : ''}<p class="small" style="padding:10px 4px">Fehlt dir ein Wert, lass ihn weg. Die Adresse ist geheim, also nicht teilen. Nach dem Lesen wird der Zwischenspeicher geleert.</p><button class="btn red" onclick="healthOff()">Trennen</button>` };
}
const hpCells = h => (h.bett ? `<div><b>${h.bett}</b><span>Im Bett</span></div>` : '') + ['schlaf', 'hrv', 'puls', 'schritte', 'gewicht'].filter(k => h[k]).slice(0, h.bett ? 3 : 4).map(k => `<div><b>${val(h[k], HP[k][2])}</b><span>${HP[k][0]}${HP[k][1] ? ` in ${HP[k][1]}` : ''}</span></div>`).join('');
