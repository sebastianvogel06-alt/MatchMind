/* Fokus-Übungen: kurz, interaktiv, mit einem Messwert. */
'use strict';
const TOOLS = {
  punkt: ['16-Sekunden-Reset', '8 Punkte, nach jedem zurück auf null', '%', 'high', 'Wie oft warst du beim Ritual wirklich da?'],
  reakt: ['Reaktion', '14 Bälle, bei Rot nicht tippen', 'ms', 'low', 'Durchschnitt deiner richtigen Treffer.'],
  zaehlen: ['Atem zählen', '3 Minuten, Abschweifen antippen', 'mal weg', 'low', 'Merken und zurückkommen ist die Übung.'],
  atem: ['Runterkommen', '3 Minuten, 4 ein und 6 aus', '', '', 'Vor dem Match, beim Seitenwechsel, abends im Bett.'],
};
const mindOf = k => (raw.mind || []).filter(x => x.k === k);
function mindSave(k, v) { saveMain({ mind: [...(raw.mind || []), { date: today(), k, v }].slice(-300) }); }
const mindTxt = k => { const l = mindOf(k), t = TOOLS[k]; if (!l.length) return t[1]; if (!t[2]) return `${l.length} mal gemacht`; const v = l.map(x => x.v), b = t[3] === 'high' ? Math.max(...v) : Math.min(...v); return `Zuletzt ${v[v.length - 1]} ${t[2]}, bester Wert ${b}`; };
function vKopf() {
  const h = head('Kopf') + (segs.kopf === 'rep' ? '' : segBar('kopf', { ueben: 'Üben', saetze: 'Merksätze' }));
  if (segs.kopf === 'rep') return h + `<button class="link" onclick="seg('kopf','saetze')">Zurück</button>` + vRep(); if (segs.kopf === 'saetze') return h + vSaetze();
  const foc = allLogs().filter(l => l.foc).slice(0, 12), avg = foc.length ? foc.reduce((s, l) => s + +l.foc, 0) / foc.length : null, d = today(), m = items(d).find(x => info(x, d).k === 'mental');
  return h + `<div class="stack">${m ? `<div class="card">${itemRow(m, d)}</div>` : ''}<div class="card">${Object.entries(TOOLS).map(([k, t]) => `<button class="row chev" style="--inset:16px" onclick="tool('${k}')"><span class="g"><span class="t" style="display:block">${t[0]}</span><span class="s">${esc(mindTxt(k))}</span></span></button>`).join('')}</div>
    <div class="card"><button class="row chev" style="--inset:16px" onclick="openS(shLessons)"><span class="g t">Alle Lektionen</span><span class="s num">${lessons().length}</span></button><button class="row chev" style="--inset:16px" onclick="openS(shHow)"><span class="g t">So trainierst du den Kopf</span></button></div>
    ${avg ? `<p class="sub" style="padding:0 4px">Fokus in den letzten ${foc.length} Einheiten: ${val(avg)} von 5</p>` : ''}</div>`;
}
const lessons = () => Object.entries(PLAN.sessions).filter(([, s]) => s.k === 'mental');
const shLessons = () => { const done = new Set(allLogs().filter(l => l.done).map(l => l.sid)); return { title: 'Lektionen', html: `<div class="card">${lessons().map(([id, s]) => `<button class="row chev" style="--inset:16px" onclick="openS(()=>shLesson('${id}'))"><span class="g"><span class="t" style="display:block">${esc(s.n)}</span><span class="s">${s.d} min${done.has(id) ? ', gemacht' : ''}</span></span></button>`).join('')}</div>` }; };
function shLesson(id) { const s = PLAN.sessions[id]; return { title: 'Lektion', html: `<h1>${esc(s.n)}</h1><p class="sub" style="margin:0 4px 14px">${esc(s.cue || '')}</p><div class="stack"><button class="btn" onclick="lessonGo('${id}')">Heute Abend machen</button><div class="card">${(s.s || []).map(([m, n, t]) => `<div class="row" style="--inset:62px;align-items:flex-start"><span class="num sub" style="width:34px;padding-top:1px">${m}′</span><div class="g"><div class="t">${esc(n)}</div><div class="s">${esc(t)}</div></div></div>`).join('')}</div></div>` }; }
function lessonGo(id) { const d = today(), m = items(d).find(x => info(x, d).k === 'mental' && !LOGS[x.i]?.done); put(d, { i: nid(d), t: m?.t || '21:10', s: id }, m?.i); }
const shHow = () => ({ title: 'So geht es', html: '<div class="card"><ul class="rules"><li><b>Vorher</b><br>Ein Ziel für die Einheit eintragen. Nur eins.</li><li><b>Auf dem Platz</b><br>16-Sekunden-Reset nach jedem Punkt, auch im Training.</li><li><b>Danach</b><br>Fokus bewerten, ein Satz dazu.</li><li><b>Abends</b><br>Die Lektion, danach eine kurze Übung.</li></ul></div>' });
let fk = null;
const fkBox = (h, top = '') => { const p = $('player'); p.hidden = false; p.className = 'fk'; p.innerHTML = `<div class="fkt"><button class="link" onclick="fkEnd()">Beenden</button><span class="num">${top}</span></div>${h}`; };
function fkEnd() { if (fk) { clearTimeout(fk.t); clearInterval(fk.iv); } fk = null; wake?.release?.(); wake = null; const p = $('player'); p.hidden = true; p.className = ''; p.innerHTML = ''; render(); drawSheets(); }
function fkDone(k, v, t) { clearInterval(fk.iv); clearTimeout(fk.t); mindSave(k, v); const vs = mindOf(k).slice(-8); fkBox(`<div class="fkm"><p class="fkbig num">${t}</p><p class="sub">${TOOLS[k][4]}</p>${vs.length > 1 && TOOLS[k][2] ? `<p class="sub num">Verlauf: ${vs.map(x => x.v).join(', ')}</p>` : ''}</div><div class="btns fkb"><button class="btn soft" onclick="fkEnd();tool('${k}')">Nochmal</button><button class="btn" onclick="fkEnd()">Fertig</button></div>`); }
function tool(k) { fkEnd(); beep(1); navigator.wakeLock?.request('screen').then(w => wake = w).catch(() => { }); fk = { k }; ({ atem: fkBreath, zaehlen: fkBreath, punkt: fkPoint, reakt: fkReact })[k](); }
// ---- Atem: der Kreis führt, beim Zählen führst du
function fkBreath() {
  const cnt = fk.k === 'zaehlen', end = Date.now() + 180000; let t0 = Date.now(), was = ''; fk.n = 0;
  fkBox(`<div class="fkm"><div class="orb" id="orb"></div><p class="fkbig" id="fkw">${cnt ? 'Zähl deine Ausatmer, 1 bis 10' : 'Ein'}</p></div>${cnt ? '<div class="btns fkb"><button class="btn" onclick="fk.n++;navigator.vibrate?.(20);$(\'fkn\').textContent=\'Gut gemerkt. Zurück zu 1.\'">Ich war weg</button></div><p class="sub" id="fkn" style="min-height:24px;margin-top:10px"></p>' : ''}`, '3:00');
  const go = () => { const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)), top = document.querySelector('.fkt .num'); if (!fk || !top) return; top.textContent = clock(l); if (!l) { beep(940); return fkDone(fk.k, cnt ? fk.n : 1, cnt ? `${fk.n} mal weg` : 'Ruhig'); } const s = ((Date.now() - t0) / 1000) % 10, p = s < 4 ? 'Ein' : 'Aus'; if (p !== was) { was = p; const o = $('orb'); o.style.transitionDuration = p === 'Ein' ? '4s' : '6s'; o.classList.toggle('in', p === 'Ein'); if (!cnt) $('fkw').textContent = p; } };
  go(); fk.iv = setInterval(go, 200);
}
// ---- Zwischen den Punkten: 4 Phasen, echter Spielstand, ehrliche Antwort
const SC = ['30:40, zweiter Aufschlag', '40:30, dein Aufschlag', '5:5, Einstand', '0:30 gleich zu Beginn', '4:5, 30:30', 'Tiebreak, 5:6', 'Breakball für dich', '5:3, du servierst zum Satz', 'Tiebreak, 3:3', '15:40, zweiter Aufschlag'];
const LP = ['Doppelfehler.', 'Leichte Vorhand ins Netz.', 'Netzroller gegen dich.', 'Dein Ass.', 'Langer Ballwechsel, verloren.', 'Langer Ballwechsel, gewonnen.', 'Er schreit seinen Punkt raus.', 'Der Ball war knapp aus.', 'Starker Return von ihm.', 'Dein Passierball sitzt.'];
const PH = [['Abhaken', 3, 'Umdrehen. Schultern hoch, Schläger in die linke Hand.'], ['Null', 6, 'Blick auf die Saiten, zwei lange Ausatmer. Der Punkt ist weg.'], ['Planen', 3, 'Wohin, und was kommt danach.'], ['Ritual', 4, 'Prellen. Nur noch Ball und Ziel.']];
function fkPoint() { fk.p = 0; fk.y = 0; fk.sc = [...SC].sort(() => Math.random() - .5); fk.lp = [...LP].sort(() => Math.random() - .5); fkPt(); }
function fkPt() {
  if (fk.p >= 8) return fkDone('punkt', Math.round(fk.y / 8 * 100), `${fk.y} von 8`); let k = 0, l = PH[0][1];
  const draw = () => fkBox(`<div class="fkm"><p class="sub">${fk.lp[fk.p]}</p><p class="fkbig">${fk.sc[fk.p]}</p><div class="phs">${PH.map((x, i) => `<div class="${i < k ? 'ok' : i === k ? 'on' : ''}" style="flex:${x[1]}"><i style="${i === k ? `animation-duration:${x[1]}s` : ''}"></i></div>`).join('')}</div><h1>${PH[k][0]}</h1><p style="max-width:20em">${PH[k][2]}</p></div>`, `Punkt ${fk.p + 1} von 8`);
  draw(); beep(520); fk.iv = setInterval(() => { if (--l > 0) return; if (++k < PH.length) { l = PH[k][1]; draw(); return beep(520 + k * 90); } clearInterval(fk.iv); beep(940); fkBox(`<div class="fkm"><p class="fkbig">Warst du beim Ritual ganz da?</p></div><div class="btns fkb"><button class="btn soft" onclick="fk.p++;fkPt()">Noch nicht</button><button class="btn" onclick="fk.y++;fk.p++;fkPt()">Ja</button></div>`, `Punkt ${fk.p + 1} von 8`); }, 1000);
}
// ---- Reaktion: gelb tippen, rot lassen
function fkReact() { fk.i = 0; fk.ms = []; fk.bad = 0; fkBox('<div class="react" id="rc"><button aria-label="Links" onpointerdown="fkTap(0)"></button><button aria-label="Rechts" onpointerdown="fkTap(1)"></button></div><p class="sub" id="rn" style="margin-top:12px">Gelb: sofort auf die Seite tippen. Rot: Hände weg.</p>', '14'); fkNext(1600); }
function fkNext(w) { fk.on = null; document.querySelectorAll('#rc button').forEach(b => b.className = ''); if (fk.i >= 14) { const a = fk.ms.length ? Math.round(fk.ms.reduce((x, y) => x + y) / fk.ms.length) : 999; return fkDone('reakt', a, `${a} ms${fk.bad ? `, ${fk.bad} Fehler` : ''}`); } document.querySelector('.fkt .num').textContent = `${14 - fk.i}`; fk.t = setTimeout(() => { fk.i++; const s = Math.random() < .5 ? 0 : 1, red = Math.random() < .22; fk.on = { s, red, t: performance.now() }; document.querySelectorAll('#rc button')[s].className = red ? 'r' : 'y'; fk.t = setTimeout(() => { if (!red) { fk.bad++; $('rn').textContent = 'Zu spät'; } else $('rn').textContent = 'Gut gelassen'; fkNext(700); }, 1100); }, w + Math.random() * 1500); }
function fkTap(s) { if (!fk?.on) { if (fk) $('rn').textContent = 'Zu früh'; return; } clearTimeout(fk.t); const o = fk.on; if (o.red || o.s !== s) { fk.bad++; $('rn').textContent = o.red ? 'Rot heißt: lassen' : 'Falsche Seite'; } else { const m = Math.round(performance.now() - o.t); fk.ms.push(m); $('rn').textContent = `${m} ms`; } fkNext(600); }
