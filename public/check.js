/* Check-in: wie geht es dir, was heißt das für heute, und der Tag passt sich mit einem Tipp an. */
'use strict';
const WELL = [['sleep', 'Schlaf', 'schlecht bis tief'], ['energy', 'Energie', 'leer bis voll'], ['legs', 'Beine', 'schwer bis frisch'], ['mind', 'Kopf', 'unruhig bis klar']];
const WELLX = [['arm', 'Arm', 'müde bis frei'], ['mood', 'Lust', 'keine bis riesig']];
const SICK = { '': 'Gesund', kopf: 'Schnupfen, Hals', koerper: 'Fieber, Husten, Glieder' }, PAINN = { 2: 'Leicht', 5: 'Mittel', 8: 'Stark' };
const wellOf = d => { const w = months[d.slice(0, 7)]?.well?.[d]; return w && (w.sick || WELL.every(([k]) => +w[k])) ? w : null; };
// Ergebnis: [Titel, was das heißt, Stufe 1 bis 3, Punkte 0 bis 100]
function ready4(w, d = today()) {
  const h = +w?.hours || hpOf(d)?.schlaf || 0, v = w ? [...WELL, ...WELLX].map(([k]) => +w[k]).filter(Boolean) : [];
  let s = v.length ? (v.reduce((a, b) => a + b) / v.length - 1) / 4 * 100 : 75;
  if (h && h < 7) s -= h < 6 ? 25 : 12; s += hpScore(d) * 25;
  if (w?.pain) { s -= w.painN == 2 ? 8 : 18; if (w.painN == 8) s = Math.min(s, 40); }
  if (w?.sick === 'kopf') s = Math.min(s, 40); if (w?.sick === 'koerper') s = Math.min(s, 10); s = Math.round(Math.max(0, Math.min(100, s)));
  return w?.sick === 'koerper' ? ['Pause', 'Kein Sport, bis du einen ganzen Tag ohne Beschwerden bist. Bei Brustschmerz, Atemnot oder anhaltendem Fieber zum Arzt.', 1, s]
    : w?.sick ? ['Auskurieren', 'Spazieren und Dehnen reichen. Wird es dabei schlechter, hör auf.', 1, s]
    : s >= 67 ? ['Bereit', 'Trainiere wie geplant.', 3, s] : s >= 42 ? ['Etwas müde', 'Etwas weniger Umfang, Technik sauber.', 2, s] : ['Heute ruhig', 'Locker bewegen, dehnen, Kopf trainieren.', 1, s];
}
// Was würde das Team heute ändern? Matches, Erledigtes und Termine bleiben immer stehen.
function adapt(d) {
  const w = wellOf(d), txt = [], L = []; if (!w) return { txt, L }; const lv = ready4(w, d)[2], rest = [];
  for (const it of clone(items(d))) {
    const s = info(it, d), k = it.s === 'ski' ? 'cardio' : s.k, cue = c => it.o = { ...(it.o || {}), cue: c }, cut = f => it.d = Math.round(s.d * f / 5) * 5;
    if (LOGS[it.i]?.done || !/^(gym|tennis|cardio)$/.test(k)) { L.push(it); continue; }
    if (w.sick || (lv === 1 && k !== 'tennis')) { rest.push(it); txt.push(`${s.n} entfällt`); continue; }
    if (lv === 1) { cut(.5); cue('Nur locker und sauber. Kein Tempo.'); txt.push(`${s.n}: nur ${it.d} min, locker${+w.arm && +w.arm <= 2 && /^serve/.test(it.s) ? ', höchstens 40 Aufschläge' : ''}`); }
    else if (lv === 2 && k !== 'tennis') { cut(.75); cue('Ein Satz weniger, zwei Wiederholungen Reserve.'); txt.push(`${s.n}: ${it.d} min, ein Satz weniger`); }
    if (lv > 1 && +w.arm && +w.arm <= 2 && /^serve/.test(it.s)) { cue('Höchstens 40 Aufschläge, halbes Tempo.'); txt.push(`${s.n}: höchstens 40 Aufschläge`); }
    let sw = 0; const used = new Set(s.x.map(x => x.e)), bad = e => (w.pain && e?.avoid?.includes(w.pain)) || (+w.legs && +w.legs <= 2 && e?.group === 'plyo');
    const x = slim(s.x).map(o => { const e = EX[o.e]; if (!bad(e)) return o; sw++; const r = Object.values(EX).find(y => y.group === e.group && !used.has(y.id) && !bad(y)); if (r) used.add(r.id); return r ? { e: r.id } : null; }).filter(Boolean);
    if (sw) { it.x = x; txt.push(`${s.n}: ${sw === 1 ? 'eine Übung' : sw + ' Übungen'} getauscht`); } L.push(it);
  }
  if (rest.length && w.sick !== 'koerper') { const r = PLAN.sessions.recovery; L.push({ i: nid(d), t: rest[0].t, s: r ? 'recovery' : 'other', n: 'Spaziergang und Dehnen', d: 30, ...(r ? { x: slim(info({ s: 'recovery' }, d).x).filter(x => EX[x.e]?.group !== 'cardio') } : {}), o: { cue: '15 Minuten an die Luft, dann locker dehnen.' } }); txt.push('Dafür Spaziergang und Dehnen'); }
  return { txt, L };
}
const setWell = (k, v) => { const d = today(); saveMonth(d.slice(0, 7), { well: { [d]: { [k]: v } } }); drawSheets(); };
function adaptGo() { const d = today(), { txt, L } = adapt(d); if (!txt.length) return; saveMonth(d.slice(0, 7), { days: { [d]: JSON.stringify(L.sort((a, b) => a.t.localeCompare(b.t))) }, well: { [d]: { undo: JSON.stringify(items(d)) } } }); closeS(true); toast('Dein Tag ist angepasst'); }
function adaptUndo() { const d = today(), u = wellOf(d)?.undo; if (!u) return; saveMonth(d.slice(0, 7), { days: { [d]: u }, well: { [d]: { undo: '' } } }); drawSheets(); toast('Zurück zum Plan'); }
const pillRow = (k, o, cur) => `<div class="wrap">${Object.entries(o).map(([v, n]) => `<button class="pill ${String(cur || '') === v ? 'on' : ''}" aria-pressed="${String(cur || '') === v}" onclick="setWell('${k}','${v}')">${n}</button>`).join('')}</div>`;
function shWell() {
  const d = today(), w = months[d.slice(0, 7)]?.well?.[d] || {}, done = wellOf(d), r = done && ready4(done, d), ch = done && !w.undo ? adapt(d).txt : [];
  return { title: 'Check-in', right: '<button class="link" onclick="closeS()">Fertig</button>', html: `<div class="stack"><div class="card ck">${[...WELL, ...WELLX].map(([k, n, t]) => `<div><span class="g"><span class="t">${n}</span><span class="small">${t}</span></span><span class="five">${[1, 2, 3, 4, 5].map(v => `<button class="${+w[k] === v ? 'on' : ''}" aria-label="${n} ${v} von 5" aria-pressed="${+w[k] === v}" onclick="setWell('${k}',${v})">${v}</button>`).join('')}</span></div>`).join('')}<div><label class="g t" for="wh">Stunden Schlaf</label><input id="wh" type="number" inputmode="decimal" step=".5" value="${esc(w.hours || hpOf(d)?.schlaf || '')}" onchange="setWell('hours',this.value)"></div></div>
    <h2>Krank?</h2>${pillRow('sick', SICK, w.sick)}<h2>Tut etwas weh?</h2>${pillRow('pain', { '': 'Nein', ...PLAN.areas }, w.pain)}${w.pain ? pillRow('painN', PAINN, w.painN) : ''}
    <textarea id="wn" rows="1" placeholder="Noch etwas für das Team?" aria-label="Notiz" oninput="grow(this)" onchange="setWell('note',this.value.trim())">${esc(w.note)}</textarea>
    ${r ? `<div class="card pad res"><div><b class="mega num">${r[3]}</b><span class="g"><h3>${r[0]}</h3><span class="sub">${r[1]}</span></span></div>${ch.length ? `<ul>${ch.map(x => `<li>${esc(x)}</li>`).join('')}</ul><button class="btn" onclick="adaptGo()">Tag so anpassen</button>` : w.undo ? '<button class="btn soft" onclick="adaptUndo()">Anpassung zurücknehmen</button>' : ''}</div>` : '<p class="small" style="padding:0 4px">Nach den ersten vier Antworten siehst du, was das für heute heißt.</p>'}
    <button class="link" onclick="openS(shHealth)">Apple Health ${raw.healthCode ? 'ansehen' : 'verbinden'}</button></div>` };
}
