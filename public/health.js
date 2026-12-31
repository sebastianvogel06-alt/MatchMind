/* Apple Health: Ein Kurzbefehl auf dem iPhone schickt morgens ein paar Werte an einen eigenen, geheimen Code. */
'use strict';
const HP = { schlaf: ['Schlaf', 'h', 1, 1, 16], hrv: ['HRV', 'ms', 0, 5, 250], puls: ['Ruhepuls', '', 0, 25, 120], schritte: ['Schritte', '', 0, 0, 100000], gewicht: ['Gewicht', 'kg', 1, 35, 200] };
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
function hpParse(s) {
  const o = {}; let d = today();
  String(s).split(/[;\n]/).forEach(p => { const i = p.indexOf('='); if (i < 0) return; const k = p.slice(0, i).trim().toLowerCase(), t = p.slice(i + 1); if (k === 'datum') { const m = t.match(/\d{4}-\d\d-\d\d/); if (m && m[0] <= addD(today(), 1)) d = m[0]; return; } if (!HP[k]) return; const v = hpNum(k, t); if (v != null && v >= HP[k][3] && v <= HP[k][4]) o[k] = Math.round(v * 10) / 10; });
  return [d, o];
}
let hpUnsub = null;
function healthStart() {
  if (hpUnsub || !raw.healthCode || !ok()) return;
  hpUnsub = db.collection('coach').doc(raw.healthCode).onSnapshot(s => {
    const t = s.data()?.h; if (!t || !ok()) return; const [d, o] = hpParse(t);
    if (!Object.keys(o).length) { console.warn('Health: keine lesbaren Werte'); saveMain({ healthMsg: 'Angekommen, aber ohne lesbare Zahlen: ' + String(t).slice(0, 120) }); }
    else { saveMonth(d.slice(0, 7), { hp: { [d]: o } }); saveMain({ healthMsg: '' }); refresh(); toast('Health-Werte sind da'); }
    db.collection('coach').doc(raw.healthCode).set({ h: '' }, { merge: true }).catch(() => { }); // nichts liegen lassen
  }, e => console.warn('Health', e));
}
function healthOn() { const a = new Uint8Array(20); crypto.getRandomValues(a); saveMain({ healthCode: [...a].map(x => x.toString(16).padStart(2, '0')).join('') }); healthStart(); drawSheets(); }
function healthOff() { if (!confirm('Verbindung trennen? Deine gespeicherten Werte bleiben.')) return; hpUnsub?.(); hpUnsub = null; saveMain({ healthCode: null }); drawSheets(); }
const hpUrl = () => `https://firestore.googleapis.com/v1/projects/${CFG.firebase.projectId}/databases/(default)/documents/coach/${raw.healthCode}?updateMask.fieldPaths=h&key=${CFG.firebase.apiKey}`;
const hpText = () => '{"fields":{"h":{"stringValue":"schlaf=SCHLAF;hrv=HRV;puls=PULS"}}}';
const copy = t => navigator.clipboard.writeText(t).then(() => toast('Kopiert')).catch(() => prompt('Kopieren:', t));
function shHealth() {
  const h = hpOf(today()), last = h || Array.from({ length: 14 }, (_, n) => hpOf(addD(today(), -n - 1))).find(Boolean);
  if (!raw.healthCode) return { title: 'Apple Health', html: `<h1>Werte vom iPhone</h1><div class="stack" style="margin-top:12px"><p style="padding:0 4px">Schlaf, HRV und Ruhepuls kommen jeden Morgen automatisch hierher. Daraus wird deine Bereitschaft, und das Team plant damit.</p><p class="sub" style="padding:0 4px">Webseiten dürfen Health nicht direkt lesen. Deshalb schickt ein Kurzbefehl auf deinem iPhone die Zahlen. Einmal einrichten, etwa 10 Minuten.</p><button class="btn" onclick="healthOn()">Einrichten</button></div>` };
  const step = (t, x = '') => `<li><div>${t}</div>${x}</li>`, cp = (l, f) => `<button class="btn soft" style="margin-top:8px" onclick="copy(${f}())">${l}</button>`;
  return { title: 'Apple Health', html: `<h1>${last ? 'Verbunden' : 'Kurzbefehl bauen'}</h1>${last ? `<div class="vals" style="margin:14px 4px">${hpCells(last)}</div>` : '<p class="sub" style="margin:2px 4px 14px">Am iPhone in der App Kurzbefehle, neuer Kurzbefehl „MatchMind Health“.</p>'}${raw.healthMsg ? `<p class="card pad" style="margin-bottom:12px">${esc(raw.healthMsg)}</p>` : ''}
    <div class="card"><ol class="rules steps">
    ${step('Aktion <b>Health-Messungen suchen</b>: Typ Schlafanalyse, Filter „Startdatum in den letzten 1 Tagen“ und „Wert ist nicht Wach“, „Wert ist nicht Im Bett“.')}
    ${step('Aktion <b>Statistik berechnen</b>: Summe von <b>Dauer</b> dieser Messungen.')}
    ${step('Noch einmal <b>Health-Messungen suchen</b>: Herzfrequenzvariabilität, letzter 1 Tag. Danach <b>Statistik berechnen</b>: Durchschnitt.')}
    ${step('Dasselbe mit <b>Ruheherzfrequenz</b>.')}
    ${step('Aktion <b>Text</b>: Vorlage einfügen. Dann SCHLAF, HRV und PULS durch die drei Statistik-Ergebnisse ersetzen.', cp('Vorlage kopieren', 'hpText'))}
    ${step('Aktion <b>Inhalte von URL abrufen</b>: Adresse einfügen. Methode <b>PATCH</b>, Anfragetext <b>Datei</b>, als Datei den Text wählen.', cp('Adresse kopieren', 'hpUrl'))}
    ${step('Einmal starten und Health erlauben. Hier erscheint „Health-Werte sind da“.')}
    ${step('Automation, <b>Tageszeit</b>, zum Beispiel 7:15 Uhr, täglich, <b>Sofort ausführen</b>, diesen Kurzbefehl wählen.')}
    </ol></div><p class="small" style="padding:10px 4px">Fehlt dir ein Wert, lass ihn weg. Die Adresse ist geheim, also nicht teilen. Nach dem Lesen wird der Zwischenspeicher geleert.</p><button class="btn red" onclick="healthOff()">Trennen</button>` };
}
const hpCells = h => ['schlaf', 'hrv', 'puls', 'schritte', 'gewicht'].filter(k => h[k]).slice(0, 4).map(k => `<div><b>${val(h[k], HP[k][2])}</b><span>${HP[k][0]}${HP[k][1] ? ` in ${HP[k][1]}` : ''}</span></div>`).join('');
