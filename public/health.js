/* Apple Health: Ein Kurzbefehl auf dem iPhone schickt morgens ein paar Werte an einen eigenen, geheimen Code. */
'use strict';
const HP = { schlaf: ['Schlaf', 'h', 1, 1, 16], hrv: ['HRV', 'ms', 0, 5, 250], puls: ['Ruhepuls', '', 0, 25, 120], schritte: ['Schritte', '', 0, 0, 100000], gewicht: ['Gewicht', 'kg', 1, 35, 200], tief: ['Tief', 'h', 1, .05, 8], rem: ['REM', 'h', 1, .05, 8] };
// Mehr als 80 % Tief und REM gibt es nicht: Dann lagen mehrere Nächte übereinander, der Schlaf zählt nicht
const hpOdd = h => h?.schlaf && ((h.tief || 0) + (h.rem || 0)) / h.schlaf > .8;
function hpOf(d) { const h = months[d.slice(0, 7)]?.hp?.[d]; if (!h) return null; if (!hpOdd(h)) return h; const { schlaf, tief, rem, bett, auf, ...o } = h; return Object.keys(o).length ? o : null; }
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
function hpDayAt(now, t) { const z = String(t).match(/\d{4}-\d\d-\d\d/); if (z) return z[0]; const rel = String(t).match(/vorgestern|gestern|heute|yesterday|today|vor (\d+) tag/i); if (rel) return addD(now, rel[1] ? -rel[1] : /vorg/i.test(rel[0]) ? -2 : /gest|yest/i.test(rel[0]) ? -1 : 0); const x = String(t).replace(/\d{1,2}:\d\d(:\d\d)?/g, ' ').replace(/(\d{1,2})([.\/-])\s?(\d{1,2})\2\s?\d{2,4}/, '$1 $3'), n = (x.match(/\d+/g) || []).map(Number), word = /[a-zäöü]{3}/i.test(x.replace(/\b(um|at|uhr|am|pm)\b/gi, '')); for (let k = 0; k < 15; k++) { const d = addD(now, -k), q = [...n], di = q.indexOf(+d.slice(8)); if (di < 0) continue; q.splice(di, 1); if (word || q.includes(+d.slice(5, 7))) return d; } return null; }
// Nächte aus einzelnen Abschnitten: Uhr und iPhone überlappen sich, deshalb Zeiten vereinigen statt addieren.
// Ergebnis: neueste Nacht zuerst. Ab 15 Uhr gehört ein Abschnitt zum nächsten Morgen. null = mehrere Nächte, aber ohne Datum
function hpNights(val, von, bis, fix) {
  const all = von.map((v, i) => { const d = hpDay(v), a = hpMin(v); return { a, b: hpMin(bis[i]), w: String(val[i] || '').toLowerCase(), day: d && a != null ? (a >= 900 ? addD(d, 1) : d) : '' }; }).filter(x => x.a != null && x.b != null); if (!all.length) return [];
  if (fix || !all.some(x => x.day)) { const at = all.map(x => (x.a - 900 + 1440) % 1440); if (!fix && at.some((x, i) => i && x < at[i - 1] - 45)) return null; const n = hpOne(all); return n ? [{ ...n, day: fix || today() }] : []; }
  const L = [...new Set(all.map(x => x.day))].filter(Boolean).sort().reverse().map(d => { const n = hpOne(all.filter(x => x.day === d)); return n && { ...n, day: d }; }).filter(Boolean), long = L.filter(n => n.len >= 180); return long.length ? long : L.slice(0, 1);
}
function hpOne(all) {
  const at = m => (m - 900 + 1440) % 1440, L = all.map(x => { const a = at(x.a); return { ...x, a, b: a + (x.b - x.a + 1440) % 1440 }; }).filter(x => x.b > x.a).sort((x, y) => x.a - y.a);
  const blocks = []; L.forEach(x => { const c = blocks.at(-1); if (c && x.a - c.b <= 90) { c.l.push(x); c.b = Math.max(c.b, x.b); } else blocks.push({ a: x.a, b: x.b, l: [x] }); });
  const N = blocks.sort((x, y) => (y.b - y.a) - (x.b - x.a))[0]; if (!N) return null;
  const sum = l => { let e = -1, n = 0; l.forEach(x => { const a = Math.max(x.a, e); if (x.b > a) { n += x.b - a; e = x.b; } }); return n / 60; };
  const inBed = /bett|bed/, awake = /wach|awake/, sl = N.l.filter(x => !inBed.test(x.w) && !awake.test(x.w)), pick = re => sum(N.l.filter(x => re.test(x.w))), use = sl.length ? sl : N.l.filter(x => inBed.test(x.w));
  return { schlaf: sum(use), tief: pick(/tief|deep/), rem: pick(/rem/), bett: hpClock((N.a + 900) % 1440), auf: hpClock((Math.max(...(use.length ? use : N.l).map(x => x.b)) + 900) % 1440), len: N.b - N.a };
}
// Alles, was der Kurzbefehl geschickt hat, nach Tagen sortiert: { days, main = neuester Tag, msg }
function hpParseAll(s) {
  const f = {}, days = {}; let key = '', msg = '';
  String(s).split(/[;\n]/).forEach(p => { const m = p.match(/^\s*([a-zäöü]+)\s*=(.*)$/i); if (m) { key = m[1].toLowerCase(); f[key] = []; p = m[2]; } if (key && p.trim()) f[key].push(p.trim()); });
  const put = (d, k, v) => { if (v != null && v >= HP[k][3] && v <= HP[k][4]) (days[d] = days[d] || {})[k] = Math.round(v * 10) / 10; }, avg = (k, v) => k === 'schritte' ? v.reduce((a, b) => a + b) : k === 'puls' ? v.at(-1) : v.reduce((a, b) => a + b) / v.length;
  const dm = f.datum?.[0]?.match(/\d{4}-\d\d-\d\d/), fix = dm && dm[0] <= addD(today(), 1) ? dm[0] : ''; let main = fix || today();
  if (f.von && f.bis) { const N = hpNights(f.phase || [], f.von, f.bis, fix); if (!N) msg = 'Beim Schlaf fehlt das Datum, deshalb lassen sich die Nächte nicht trennen. Im Kurzbefehl in der Aktion Text auf Startdatum tippen und bei Datumsformat „Kurz“ wählen, bei Zeitformat auch „Kurz“. Dasselbe beim Enddatum.'; else { N.forEach(n => { if (hpOdd(n)) return; for (const k of ['schlaf', 'tief', 'rem']) put(n.day, k, n[k]); if (days[n.day]) Object.assign(days[n.day], { bett: n.bett, auf: n.auf }); }); if (N.length) main = N[0].day; } }
  for (const k in f) if (HP[k]) {
    const v = f[k].map(t => hpNum(k, t)), z = (f[k + 'zeit'] || []).map(hpDay);
    if (z.length === v.length && z.every(Boolean)) { const g = {}; v.forEach((x, i) => { if (x != null) (g[z[i]] = g[z[i]] || []).push(x); }); for (const d in g) put(d, k, avg(k, g[d])); }
    else { const l = v.filter(x => x != null); if (l.length) put(main, k, avg(k, l)); }
  }
  return { days, main, msg };
}
const hpParse = s => { const r = hpParseAll(s); return [r.main, r.days[r.main] || {}]; };
// Nur die Form der Daten, damit das Team sieht, woran es hakt
const hpSample = s => String(s).split(/\n(?=[a-z]+=)/i).map(b => { const l = b.split('\n'); return l.length > 2 ? `${l[0]} … ${l[l.length - 1]} (${l.length})` : l.join(' | '); }).join('\n').slice(0, 900);
let hpUnsub = null;
function healthStart() {
  if (hpUnsub || !raw.healthCode || !ok()) return;
  hpUnsub = db.collection('coach').doc(raw.healthCode).onSnapshot(s => {
    const t = s.data()?.h; if (!t || !ok()) return; const { days, msg } = hpParseAll(t), D = Object.keys(days), M = {};
    D.forEach(d => { (M[d.slice(0, 7)] = M[d.slice(0, 7)] || {})[d] = days[d]; }); Object.entries(M).forEach(([ym, hp]) => saveMonth(ym, { hp }));
    saveMain({ healthMsg: msg || (D.length ? '' : 'Angekommen, aber ohne lesbare Zahlen: ' + String(t).slice(0, 300)), healthSample: hpSample(t) });
    refresh(); if (D.length) toast(msg ? 'Teilweise angekommen' : D.length > 1 ? `Health: ${D.length} Tage da` : 'Health-Werte sind da');
    db.collection('coach').doc(raw.healthCode).set({ h: '' }, { merge: true }).catch(() => { }); // nichts liegen lassen
  }, e => console.warn('Health', e));
}
function healthOn() { const a = new Uint8Array(20); crypto.getRandomValues(a); saveMain({ healthCode: [...a].map(x => x.toString(16).padStart(2, '0')).join('') }); healthStart(); drawSheets(); }
function healthOff() { if (!confirm('Verbindung trennen? Deine gespeicherten Werte bleiben.')) return; hpUnsub?.(); hpUnsub = null; saveMain({ healthCode: null }); drawSheets(); }
const hpUrl = () => `https://firestore.googleapis.com/v1/projects/${CFG.firebase.projectId}/databases/(default)/documents/coach/${raw.healthCode}?updateMask.fieldPaths=h&key=${CFG.firebase.apiKey}`;
const hpText = () => 'phase=\nvon=\nbis=\nhrv=\nhrvzeit=\npuls=\npulszeit=';
const hpWeek = () => Array.from({ length: 7 }, (_, n) => addD(today(), -n)).map(d => [d, hpOf(d)]).filter(x => x[1]);
const copy = t => navigator.clipboard.writeText(t).then(() => toast('Kopiert')).catch(() => prompt('Kopieren:', t));
function shHealth() {
  const h = hpOf(today()), last = h || Array.from({ length: 14 }, (_, n) => hpOf(addD(today(), -n - 1))).find(Boolean);
  if (!raw.healthCode) return { title: 'Apple Health', html: `<h1>Werte vom iPhone</h1><div class="stack" style="margin-top:12px"><p style="padding:0 4px">Bettzeit, Schlaf, HRV und Ruhepuls kommen jeden Morgen automatisch hierher. Daraus wird deine Bereitschaft, und das Team plant damit.</p><p class="sub" style="padding:0 4px">Webseiten dürfen Health nicht direkt lesen. Deshalb schickt ein Kurzbefehl auf deinem iPhone die Zahlen. Einmal einrichten, etwa 10 Minuten.</p><button class="btn" onclick="healthOn()">Einrichten</button></div>` };
  const step = (t, x = '') => `<li><div>${t}</div>${x}</li>`, cp = (l, f) => `<button class="btn soft" style="margin-top:8px" onclick="copy(${f}())">${l}</button>`;
  return { title: 'Apple Health', html: `<h1>${last ? 'Verbunden' : 'Kurzbefehl bauen'}</h1>${last ? `<div class="vals" style="margin:14px 4px">${hpCells(last)}</div>` : '<p class="sub" style="margin:2px 4px 14px">Am iPhone in der App Kurzbefehle, neuer Kurzbefehl „MatchMind Health“.</p>'}${raw.healthMsg ? `<p class="card pad" style="margin-bottom:12px">${esc(raw.healthMsg)}</p>` : ''}
    ${last ? '<button class="btn" style="margin-bottom:12px" onclick="bodyOpen(\'schlaf\')">Verlauf ansehen</button>' : ''}${hpWeek().length ? `<div class="card" style="margin-bottom:12px">${hpWeek().map(([d, x]) => `<div class="row" style="--inset:16px"><span class="g"><span class="t" style="display:block">${short(d)}</span><span class="s num">${[x.bett && `${x.bett} bis ${x.auf}`, x.puls && `Puls ${x.puls}`, x.hrv && `HRV ${Math.round(x.hrv)}`].filter(Boolean).join(', ')}</span></span><b class="num">${x.schlaf ? val(x.schlaf, 1) + ' h' : ''}</b></div>`).join('')}</div>` : ''}${last ? '<details><summary class="link">Anleitung</summary>' : ''}<div class="card"><ol class="rules steps">
    ${step('Aktion <b>Health-Messungen suchen</b>. Typ ist <b>Schlaf</b>. Startdatum innerhalb der letzten 7 Tage. Sortieren nach Startdatum, älteste zuerst.')}
    ${step('Dieselbe Aktion noch einmal. Typ: <b>Herzfrequenzvariabilität</b>, letzte 7 Tage.')}
    ${step('Und noch einmal. Typ: <b>Ruheherzfrequenz</b>, letzte 7 Tage.')}
    ${step('Aktion <b>Text</b>: Vorlage einfügen. Hinter jedes = kommt eine Variable. Variable antippen und die Eigenschaft wählen:<br>phase = Schlaf, <b>Wert</b><br>von = Schlaf, <b>Startdatum</b><br>bis = Schlaf, <b>Enddatum</b><br>hrv = Variabilität, <b>Wert</b><br>hrvzeit = Variabilität, <b>Startdatum</b><br>puls = Ruheherzfrequenz, <b>Wert</b><br>pulszeit = Ruheherzfrequenz, <b>Startdatum</b><br>Bei jedem Datum: Datumsformat <b>Kurz</b>, Zeitformat <b>Kurz</b>', cp('Vorlage kopieren', 'hpText'))}
    ${step('Aktion <b>Inhalte von URL abrufen</b>: Adresse einfügen. Mehr anzeigen, Methode <b>PATCH</b>, Anfragetext <b>JSON</b>.', cp('Adresse kopieren', 'hpUrl'))}
    ${step('Im JSON drei Felder ineinander: Wörterbuch <b>fields</b>, darin Wörterbuch <b>h</b>, darin Text <b>stringValue</b>. Als Wert die Variable <b>Text</b>.')}
    ${step('Einmal starten, alles erlauben, dann MatchMind öffnen. Hier erscheint „Health-Werte sind da“.')}
    ${step('Automation, <b>Tageszeit</b>, 7:10 Uhr, täglich, <b>Sofort ausführen</b>. Das iPhone muss dabei entsperrt sein, sonst gibt Health nichts her.')}
    </ol></div>${last ? '</details>' : ''}<p class="small" style="padding:10px 4px">Fehlt dir ein Wert, lass ihn weg. Die Adresse ist geheim, also nicht teilen. Nach dem Lesen wird der Zwischenspeicher geleert.</p><button class="btn red" onclick="healthOff()">Trennen</button>` };
}
const hpCells = h => (h.bett ? `<div><b>${h.bett}</b><span>Im Bett</span></div>` : '') + ['schlaf', 'hrv', 'puls', 'schritte', 'gewicht'].filter(k => h[k]).slice(0, h.bett ? 3 : 4).map(k => `<div><b>${val(h[k], HP[k][2])}</b><span>${HP[k][0]}${HP[k][1] ? ` in ${HP[k][1]}` : ''}</span></div>`).join('');
