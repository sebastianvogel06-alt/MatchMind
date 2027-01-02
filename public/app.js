/* MatchMind – ein Tag, ein Blick. Kein Framework, kein Bundler. */
'use strict';
const CFG = window.MATCHMIND_CONFIG || {}, IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); }, today = () => iso(new Date()), monday = s => addD(s, -((day(s).getDay() + 6) % 7));
const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const nice = s => { const d = day(s); return `${WD[d.getDay()]}, ${d.getDate()}. ${MO[d.getMonth()]}`; }, short = s => { const d = day(s); return `${WD[d.getDay()].slice(0, 2)}, ${d.getDate()}.${d.getMonth() + 1}.`; };
let seq = 0; const nid = p => `${p}_${Date.now().toString(36)}${(++seq).toString(36)}`;
const KIND = { gym: 'Gym', tennis: 'Tennis', cardio: 'Ausdauer', mobility: 'Dehnen', mental: 'Mental', match: 'Match', rest: 'Frei', other: 'Sonstiges' };
const ICON = {
  gym: '<path d="M3 9.500v5M6 7v10M18 7v10M21 9.500v5M6 12h12"/>', tennis: '<circle cx="12" cy="12" r="8.500"/><path d="M5.500 6.500c3.500 3 3.500 8 0 11M18.500 6.500c-3.500 3-3.500 8 0 11"/>',
  cardio: '<path d="M3 13h4l2.500-6 4 11 2.500-5h5"/>', mobility: '<circle cx="12" cy="4.500" r="1.800"/><path d="M12 7.500v6M4.500 9.500 12 8.500l7.500 1M12 13.500 7 20M12 13.500 17 20"/>',
  mental: '<path d="M20 14.500A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10.500z"/>', match: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H4c0 3 1.200 4.500 3.500 4.500M17 5.500h3c0 3-1.200 4.500-3.500 4.500M12 14v4M8.500 20h7"/>',
  rest: '<path d="M4 18v-9M4 15h16v3M20 15v-2a3 3 0 0 0-3-3h-6v5"/><circle cx="7.500" cy="11.500" r="1.500"/>', other: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.500 2"/>' };
const icon = k => `<span class="ic" style="--c:var(--${k in ICON ? k : 'other'})"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.other}</svg></span>`;

// ---------- Zustand ----------
let db, auth, root, raw = {}, months = {}, photos = {}, PLAN = null, EX = {}, LOGS = {}, ready = { main: false, m: false }, tab = 'heute', view = today(), weekOf = monday(today()), stale = false;
let segs = { plan: 'woche', kopf: 'ueben', stand: 'ueber' };
const learnings = () => raw.learnings || [], rulesOf = k => (raw.rules2 || {})[k] || (PLAN?.rules || {})[k] || [];
function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 2600); }

// ---------- Speichern ----------
const fail = e => { console.error('Speichern', e); toast(e.code === 'permission-denied' ? 'Keine Berechtigung. Bitte auch die Firestore-Regeln deployen.' : 'Nicht gespeichert: ' + (e.message || e.code)); };
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
const merge = (a, b) => { for (const k in b) isObj(b[k]) && isObj(a[k]) ? merge(a[k], b[k]) : a[k] = b[k]; return a; };
function saveMain(f) { merge(raw, JSON.parse(JSON.stringify(f))); for (const k in f) if (Array.isArray(f[k])) raw[k] = f[k]; coachPush(); return root.set({ ...f, updatedAt: new Date().toISOString() }, { merge: true }).catch(fail); }
function saveMonth(ym, f) { f = JSON.parse(JSON.stringify(f)); merge(months[ym] = months[ym] || {}, f); index(); coachPush(); return root.collection('m').doc(ym).set(f, { merge: true }).catch(fail); }
// Einträge aus der alten Version und dem Profil werden nur angezeigt, nie verändert
function oldLogs() {
  const out = {}; if (!PLAN) return out;
  (PLAN.seedlogs || []).forEach(l => out[l.id] = { ...l, done: true });
  const kind = (c, t) => c === 'mo' || c === 'em' ? 'mobility' : c === 'mt' ? 'mental' : c === 'tl' ? 'gym' : /match|turnier/i.test(t) ? 'match' : /upper|lower|gym|kraft|core|legs|beine/i.test(t) ? 'gym' : /zone|rad|intervall|ausdauer/i.test(t) ? 'cardio' : /rest|frei/i.test(t) ? 'rest' : /mobil|dehn/i.test(t) ? 'mobility' : 'tennis';
  const row = (d, c) => { const key = `${d}_${c}`, [t, dur] = PLAN.legacy?.[key] || [], cs = (raw.customSlots?.[d] || []).find(x => 'c_' + x.id === c), title = t || cs?.title || cs?.type || 'Einheit'; return out['old_' + key] = out['old_' + key] || { id: 'old_' + key, date: d, k: kind(c, title), title, dur: dur || 0 }; };
  for (const [key, l] of Object.entries(raw.planLog || {})) if (l?.done) { const r = row(key.slice(0, 10), key.slice(11)); r.done = true; if (l.rpe) r.rpe = +l.rpe; if (l.note) r.did = l.note; }
  [...(raw.journal || [])].reverse().forEach(j => { if (!j?.date) return; const r = row(j.date, j.slot || 'j'); if (j.title && r.title === 'Einheit') r.title = j.title; r.did = [r.did, j.text].filter(Boolean).join('\n'); });
  return out;
}
function index() { LOGS = oldLogs(); for (const ym in months) for (const [id, l] of Object.entries(months[ym].logs || {})) if (l?.off) delete LOGS[id]; else if (l) LOGS[id] = { ...l, id, ym }; }
const allLogs = () => Object.values(LOGS).filter(l => l.done || l.did || l.good || l.bad || l.next || l.aim || l.foc || l.q || Object.values(l.tags || {}).some(Boolean) || Object.values(l.a || {}).some(Boolean)).sort((a, b) => b.date.localeCompare(a.date) || (b.t || '').localeCompare(a.t || ''));

// ---------- Tagesplan ----------
const clone = o => JSON.parse(JSON.stringify(o));
function items(d) { const o = months[d.slice(0, 7)]?.days?.[d]; if (o) try { return JSON.parse(o); } catch (e) { } return [...clone(PLAN?.days?.[d] || []), ...(d >= '2027-01-01' ? (raw.customSlots?.[d] || []).map(c => ({ i: 'c_' + c.id, t: c.time || '12:00', s: c.type === 'physio' ? 'physio' : /match|turnier/.test(c.type) ? 'match' : 'other', ...(/match|turnier/.test(c.type) ? { m: { opp: c.note || c.title || 'Turnier' } } : { n: c.title || c.note || 'Termin' }) })) : [])].sort((a, b) => a.t.localeCompare(b.t)); }
const edited = d => !!months[d.slice(0, 7)]?.days?.[d];
const setItems = (d, l) => saveMonth(d.slice(0, 7), { days: { [d]: l ? JSON.stringify(l.sort((a, b) => a.t.localeCompare(b.t))) : null } });
const tplX = sid => { try { return raw.tpl?.[sid] ? JSON.parse(raw.tpl[sid]) : null; } catch (e) { return null; } };
function info(it, d) {
  if (it.s === 'match') { const m = it.m || PLAN.matches[it.md || d] || {}; return { k: 'match', n: m.opp ? (/^Gegner|^Turnier/.test(m.opp) ? m.opp : `gegen ${m.opp}`) : 'Match', cue: [m.loc, m.conf ? 'HCAC' : '', m.time || it.m ? '' : 'Uhrzeit offen'].filter(Boolean).join(' · '), d: 150, x: [], opp: m.opp || '' }; }
  const b = PLAN.sessions[it.s] || PLAN.sessions.other;
  return { ...b, ...(it.o || {}), n: it.n || b.n, d: it.d ?? b.d, x: (it.x || tplX(it.s) || b.x || []).map(x => Array.isArray(x) ? { e: x[0], t: x[1], h: x[2] } : typeof x === 'string' ? { e: x } : x) };
}
const find = (d, i) => items(d).find(x => x.i === i);
const phaseOf = d => PLAN.phases.find(p => d >= p.from && d <= p.to);

// ---------- Protokoll ----------
function saveLog(id, d, patch) {
  const old = LOGS[id], it = find(d, id), s = it ? info(it, d) : {};
  const base = old?.ym ? {} : old ? strip(old) : { date: d, t: it?.t || '', sid: it?.s || '', k: s.k || 'other', title: s.n || '', dur: s.d || 0 };
  return saveMonth(old?.ym || d.slice(0, 7), { logs: { [id]: { ...base, ...patch, at: new Date().toISOString() } } });
}
let deb = {};
function field(id, d, key, el) { grow(el); const k = id + key, v = el.value; clearTimeout(deb[k]?.t); const go = () => { clearTimeout(deb[k]?.t); delete deb[k]; saveLog(id, d, /^[ma]\./.test(key) ? { [key[0]]: { [key.slice(2)]: v } } : { [key]: v }); }; deb[k] = { go, t: setTimeout(go, 500) }; el.onblur = () => deb[k]?.go(); }
const flushAll = () => { Object.values(deb).forEach(x => x.go()); const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.id !== 'q') a.blur(); };
function grow(el) { if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; } }

// ---------- Bilder ----------
function court(c) {
  const a = (c.a || []).map(([x1, y1, x2, y2, t]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${t === 'm' ? '#fff' : t === 'o' ? '#ffb0a0' : '#f2ff5c'}" stroke-width=".18" ${t === 'm' ? 'stroke-dasharray=".4 .3"' : ''} marker-end="url(#a${t || 'b'})"/>`).join('');
  const mk = (i, f) => `<marker id="a${i}" viewBox="0 0 6 6" refX="4.500" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 6 3 0 6z" fill="${f}"/></marker>`;
  return `<svg class="court" viewBox="-1.300 -.900 13.570 26.400" role="img" aria-label="Platzskizze"><defs>${mk('b', '#f2ff5c')}${mk('m', '#fff')}${mk('o', '#ffb0a0')}</defs><g fill="none" stroke="#fff" stroke-width=".09" opacity=".9"><path d="M0 0H10.970V23.770H0zM1.370 0V23.770M9.600 0V23.770M1.370 5.485H9.600M1.370 18.285H9.600M5.485 5.485V18.285"/><path d="M-.500 11.885H11.470" stroke-width=".16"/></g>${(c.t || []).map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".2" fill="#f2ff5c" opacity=".38"/>`).join('')}${a}${(c.p || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".45" fill="#fff"/>`).join('')}</svg>`;
}
const srcs = e => !e ? [] : photos[e.id]?.img ? [photos[e.id].img] : e.mob && PLAN.photos?.[e.mob + '-0'] ? [PLAN.photos[e.mob + '-0'], PLAN.photos[e.mob + '-1']] : e.src ? [`${IMG}${e.src}/0.jpg`, `${IMG}${e.src}/1.jpg`] : [];
const thumb = e => { const s = srcs(e); return `<span class="thumb">${s[0] ? `<img src="${s[0]}" alt="" loading="lazy" onerror="this.remove()">` : e?.c?.p ? court(e.c) : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICON.tennis}</svg>`}</span>`; };
const hero = e => { const s = srcs(e); return s[0] ? `<div class="hero ${e.mob || photos[e.id] ? 'photo' : ''}"><img src="${s[0]}" alt="${esc(e.name)}, Startposition">${s[1] ? `<img class="flip" src="${s[1]}" alt="Endposition" onerror="this.remove()">` : ''}</div>` : e.c?.p ? `<div class="hero tall">${court(e.c)}</div>` : ''; };
setInterval(() => document.querySelectorAll('.flip').forEach(i => i.style.opacity = i.style.opacity === '0' ? 1 : 0), 1500);
const yt = e => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(e.yt || (e.src ? e.src.replace(/[_-]+/g, ' ') + ' technique' : e.name + (/^(serve|ground|ret|net|speed|play)$/.test(e.group) ? ' tennis drill' : ' übung')));

// ---------- Fenster ----------
let sheets = [];
function openS(fn) { sheets.push({ fn }); drawSheets(true); }
function closeS(all) { document.activeElement?.blur?.(); all ? sheets = [] : sheets.pop(); drawSheets(true); render(); }
function drawSheets(fresh) {
  flushAll();
  const box = $('sheets'), old = box.querySelector('.sheet'), y = old?.scrollTop || 0;
  document.body.style.overflow = sheets.length ? 'hidden' : '';
  if (!sheets.length) { box.innerHTML = ''; return; }
  const s = sheets[sheets.length - 1], r = s.fn();
  if (!r) { sheets.pop(); return drawSheets(true); }
  box.innerHTML = `<div class="sheet-bg" onclick="if(event.target===this)closeS()" ${fresh && !s.shown ? '' : 'style="animation:none"'}><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(r.title || 'Details')}" ${fresh && !s.shown ? '' : 'style="animation:none"'}>
    <div class="sheet-top"><button class="link" onclick="closeS()">${sheets.length > 1 ? 'Zurück' : 'Schließen'}</button><b>${esc(r.title || '')}</b>${r.right || '<span class="link" aria-hidden="true"></span>'}</div>${r.html}</div></div>`;
  const n = box.querySelector('.sheet'); n.scrollTop = s.shown ? (fresh ? s.y || 0 : y) : 0; s.shown = true; n.onscroll = () => s.y = n.scrollTop;
  n.querySelectorAll('textarea').forEach(grow);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && sheets.length) closeS(); });
// Nie neu zeichnen, während du tippst
const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.id !== 'q'; };
function refresh() { if (typing() || (sheets.length && film) || !$('player').hidden) { stale = true; return; } stale = false; render(); if (sheets.length) drawSheets(); }
document.addEventListener('focusout', () => setTimeout(() => { if (stale) refresh(); }, 250));
function go(t) { tab = t; view = today(); weekOf = monday(today()); render(); scrollTo(0, 0); }
function seg(area, v) { segs[area] = v; render(); scrollTo(0, 0); }
const segBar = (area, o) => `<div class="seg" role="tablist">${Object.entries(o).map(([k, n]) => `<button role="tab" aria-selected="${segs[area] === k}" class="${segs[area] === k ? 'on' : ''}" onclick="seg('${area}','${k}')">${n}</button>`).join('')}</div>`;
function render() {
  flushAll();
  document.querySelectorAll('#tabs button').forEach(b => { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-current', b.dataset.tab === tab ? 'page' : 'false'); });
  if (!PLAN) { if (!$('kc')) $('view').innerHTML = '<p class="empty">Lädt …</p>'; return; }
  document.body.dataset.tab = tab; document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.dataset.c = m.dataset.c || m.content; m.content = tab === 'stand' ? '#030a12' : m.dataset.c; });
  $('view').innerHTML = { heute: vHeute, plan: vPlan, kopf: vKopf, stand: vStand }[tab]();
  $('view').querySelectorAll('textarea').forEach(grow);
}
const head = (t, s) => `<header class="head"><div>${s ? `<p class="sub">${s}</p>` : ''}<h1>${t}</h1></div><a class="avatar" style="margin-left:auto" ${chatAttr()} aria-label="Mit dem Trainerteam schreiben"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H12l-4.500 4v-4h-1A2.500 2.500 0 0 1 4 13.500z"/></svg></a><button class="avatar" aria-label="Einstellungen" onclick="openS(shSettings)">${esc((PLAN.player.name || '?')[0])}</button></header>`;

// ---------- Heute ----------
function itemRow(it, d) {
  const s = info(it, d), l = LOGS[it.i];
  return `<div class="row ${l?.done ? 'done' : ''}"><span class="hh num">${it.t}</span><button class="g" onclick="openItem('${d}','${it.i}')"><div class="t">${esc(s.n)}</div><div class="s num">${s.k === 'match' ? esc(s.cue) : s.d ? `${s.d} min` : ''}${it.f && !l?.done ? `${s.k === 'match' || s.d ? ', ' : ''}heute filmen` : ''}</div></button>
    ${s.k === 'rest' ? '<span class="tick" style="visibility:hidden"></span>' : `<button class="tick ${l?.done ? 'on' : ''}" aria-label="${esc(s.n)} ${l?.done ? 'erledigt' : 'abhaken'}" onclick="toggleDone('${d}','${it.i}')"></button>`}</div>`;
}
const openItem = (d, i) => { editing = false; openS(() => shItem(d, i)); };
function toggleDone(d, i) { const on = !LOGS[i]?.done; saveLog(i, d, { done: on }); render(); if (on && !LOGS[i].did && !LOGS[i].good) { const k = info(find(d, i), d).k; if (/tennis|gym|match|cardio/.test(k)) openItem(d, i); } }
function vHeute() {
  const d = view, l = items(d), w = wellOf(d), h = hpOf(d), msg = coachToday(), r = w || h ? ready4(w, d) : null, body = l.filter(x => info(x, d).k !== 'mental'), mind = l.filter(x => info(x, d).k === 'mental');
  return head('Heute', nice(d)) + `<div class="card"><button class="row chev" style="--inset:16px" onclick="openS(shWell)"><span class="g t">${w ? r[0] : 'Check-in'}${h ? `<span class="s num" style="display:block;font-weight:400">${[h.schlaf && `Schlaf ${hm(h.schlaf)}`, h.puls && `Puls ${val(h.puls, 0)}`, h.hrv && `HRV ${val(h.hrv, 0)}`].filter(Boolean).join(', ')}</span>` : ''}</span><span class="s num">${w ? `${r[3]} von 100` : 'Wie geht’s dir?'}</span></button>${msg ? `<button class="row chev" style="--inset:16px" onclick="openS(shCoach)"><span class="g t one">${esc(msg.focus || 'Nachricht vom Team')}</span><span class="s">Trainerteam</span></button>` : ''}</div>
    <h2>Training</h2><div class="card">${body.length ? body.map(it => itemRow(it, d)).join('') : `<p class="empty">${d > PLAN.phases[PLAN.phases.length - 1].to ? 'Der Plan ist zu Ende. Frag das Team nach dem nächsten.' : 'Nichts geplant.'}</p>`}</div>
    ${mind.length ? `<h2>Kopf</h2><div class="card">${mind.map(it => itemRow(it, d)).join('')}</div>` : ''}<button class="link" style="margin-top:6px" onclick="openS(()=>shAdd('${d}'))">Einheit hinzufügen</button>`;
}

// ---------- Merksätze: Bereiche, Zuordnung, Ähnlichkeit ----------
const CATS = [
  {k:'serve', l:'Serve', c:'#C9D92E', kw:['aufschlag','aufschläg','serve','serven','servier','toss','kick','doppelfehler','first serve','second serve','1st','2nd','plus one','plus 1','serve+1']},
  {k:'return', l:'Return', c:'#E0B341', kw:['return']},
  {k:'vorhand', l:'Vorhand', c:'#E8833A', kw:['vorhand','forehand','vh']},
  {k:'rueckhand', l:'Rückhand', c:'#C9663E', kw:['rückhand','backhand','rh','brachland']},
  {k:'netz', l:'Netz & Variation', c:'#4EC3B4', kw:['netz','volley','smash','stopp','stops','drop','serve & volley','mix it','nix it','variation','variier','variante']},
  {k:'footwork', l:'Footwork', c:'#6CC36B', kw:['footwork','beinarbeit','steps','split','beweg','movement','stay low','low bleiben','schneller als','weight transfer','weighttransfer','gewichts','positionier','füße','feet']},
  {k:'taktik', l:'Taktik & Shot Choice', c:'#4E8FE8', kw:['shot choice','shotchoice','shot choice','cross','line rule','linien regel','linie','pattern','gegner','margin','margen','depth','tiefe','tief','deep','angreif','attack','kurze bäll','kurz wird','bestraf','punish','game plan','schach','taktik','grind','antizip','lese','punkte aufbauen']},
  {k:'mental', l:'Mental', c:'#B48CE8', kw:['mental','positiv','fokus','focus','spaß','druck','pressure','angst','nervös','confident','vertrau','glaube','believe','im jetzt','lächel','delusional','enjoy','zweifel','selbstvertrauen','genieß']},
  {k:'reset', l:'Mental-Reset', c:'#8E9C9A', kw:['reset','atmen','atmung','atem','breath','innehalten','inne halten','zwischen den punkt','ritual','routine','mentale recovery','mental recovery','beruhig','distanz','take distance']},
  {k:'fitness', l:'Fitness', c:'#D0654A', kw:['gym','ausdauer','intervall','sprint','kraft','sprung','sprünge','plyo','sled','rad ','radfahren','bike','laufen','running','crossfit','athletik','workout','squat','reaktion']},
  {k:'recovery', l:'Recovery', c:'#7FA8C9', kw:['recovery','dehn','mobility','schlaf','stretch','boots','blackroll','massag','physio','spagat','verletz','insury','injury','schulter','rücken','elektrolyt','magnesium']},
  {k:'equipment', l:'Equipment', c:'#A89F8A', kw:['saite','strings','string','tension','bespann','schläger','griff']},
  {k:'allgemein', l:'Allgemein', c:'#5E6B67', kw:[]}
];
const CAT = Object.fromEntries(CATS.map(c=>[c.k,c]));
const TAG_ALIASES = {serve:'serve',aufschlag:'serve',return:'return',vh:'vorhand',vorhand:'vorhand',forehand:'vorhand',rh:'rueckhand','rückhand':'rueckhand',rueckhand:'rueckhand',backhand:'rueckhand',netz:'netz',volley:'netz',variation:'netz',footwork:'footwork',fw:'footwork',beinarbeit:'footwork',taktik:'taktik',shotchoice:'taktik',mental:'mental',reset:'reset',fitness:'fitness',gym:'fitness',recovery:'recovery',mobility:'recovery',equipment:'equipment',saiten:'equipment',allgemein:'allgemein'};
const KW_RE = CATS.map(c=>({k:c.k, res:c.kw.map(w=> new RegExp('(^|[^a-zäöüß0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'))}));

function tagCategory(text){
  const m = text.match(/#([a-zäöüß]+)/i);
  return m ? (TAG_ALIASES[m[1].toLowerCase()]||null) : null;
}
function classify(text, fallback){
  const tagged = tagCategory(text); if(tagged) return tagged;
  let best=null, bestScore=0;
  for(const c of KW_RE){
    let s=0; for(const re of c.res) if(re.test(text)) s++;
    if(s>bestScore){ best=c.k; bestScore=s; }
  }
  return best || fallback || 'allgemein';
}
function normKey(t){ return t.toLowerCase().replace(/#[a-zäöüß]+/g,'').replace(/[^a-z0-9äöüß]+/g,' ').trim(); }
function cleanLine(l){
  return l.replace(/^[\s ]*([*•·\-–—]+>?|\d+[.)]|☐|☑|✓|✔)?\s*/,'').replace(/^—>\s*/,'').trim();
}
// Zerlegt Text (z.B. aus Apple Notizen) in einzelne Learnings mit Kategorie
function parseLearnings(raw, fallbackCat){
  const out=[]; let ctx=null;
  for(const rawLine of String(raw).split(/\r?\n/)){
    const line = cleanLine(rawLine);
    if(!line){ ctx=null; continue; }
    if(line.replace(/[.…!?\s]/g,'').length<3) continue;
    const isTagOnly = /^#[a-zäöüß]+$/i.test(line);
    const isHeading = isTagOnly || (/:$/.test(line) && line.length<=32);
    if(isHeading){
      const c = tagCategory(line) || classify(line, null);
      if(c && c!=='allgemein'){ ctx=c; continue; }
    }
    const cat = tagCategory(line) || ctx || classify(line, fallbackCat);
    const text = line.replace(/\s*#[a-zäöüß]+/gi,'').trim();
    if(text.length<3) continue;
    out.push({text, cat});
  }
  return out;
}
const STOP = new Set('der die das den dem des und oder aber mit ohne ein eine einen einem einer im in am an auf aus zu zum zur nicht nie immer mehr viel noch auch ich du er mich mir dich dir dein deine mein meine es ist sind sein bei beim von vom für als wie wenn dann so nur sehr ganz gut einfach mal ab bis nach vor über unter dass weil man the a an to and of be is it on for my your you i in at with'.split(' '));
function stemTok(w){ return w.length>5 ? w.replace(/(ungen|ung|en|er|es|em|e|n|s)$/,'') : w; }
function toks(t){ return new Set(String(t).toLowerCase().replace(/#[a-zäöüß]+/g,'').split(/[^a-z0-9äöüß]+/).filter(w=>w.length>2 && !STOP.has(w)).map(stemTok)); }
function similar(a,b){
  const A=toks(a), B=toks(b); if(!A.size||!B.size) return false;
  let inter=0; A.forEach(x=>{ if(B.has(x)) inter++; });
  const minS=Math.min(A.size,B.size), uni=A.size+B.size-inter;
  if(minS<2) return inter===minS && minS===Math.max(A.size,B.size);
  return inter/minS>=0.6 && inter/uni>=0.34;
}
function findSimilar(text, cat, list){
  const key=normKey(text);
  return (list||learnings()).find(l=> l.key===key || (l.cat===cat && similar(l.text, text)));
}

const PRESET_TESTS = [
  {name:'Serve-Test 40', cat:'serve', kind:'zones', zones:[['1st Deuce T',5],['1st Deuce Wide',5],['1st Ad T',5],['1st Ad Wide',5],['Kick (2nd)',10],['Slice (2nd)',10]],
    protocol:['Zielzonen 1,5 × 1,5 m in den Ecken (T und Wide) mit Cones markieren.','2. Aufschlag: Zielzone = hinteres Drittel auf der Rückhand.','Volle Routine vor jedem Ball, erster Aufschlag im Match-Tempo.','Am Platz den Live-Modus nutzen. Einmal pro Woche, gleiche Bedingungen.']},
  {name:'Grundschlag-Tiefe 40', cat:'vorhand', kind:'zones', zones:[['VH cross',10],['VH inside-out',10],['RH cross',10],['RH longline',10]],
    protocol:['Ballmaschine: mittleres Tempo, Topspin, auf die Grundlinie.','Ziel = hinter der Servicelinie und 1 m innerhalb der Seitenlinie.','Im Feld = Ball drin. Jeder Ball mit Match-Intensität.']},
  {name:'Angriff & Netz 20', cat:'netz', kind:'zones', zones:[['VH-Angriff + Volley',10],['RH-Angriff + Volley',10]],
    protocol:['Ballmaschine: kurzer Ball, dann ein Passierball.','Im Feld = Angriffsball drin. Ziel = Volley in die offene Ecke, Punkt beendet.']},
  {name:'Return 2. Aufschlag 20', cat:'return', kind:'zones', zones:[['Deuce',10],['Ad',10]],
    protocol:['Partner oder Ballmaschine mit Kick.','Ziel = tief, hinter der Servicelinie. Ein Schritt rein, durchschwingen.']},
  {name:'Rally-Toleranz', cat:'taktik', kind:'values', metrics:[['VH cross am Stück','high'],['RH cross am Stück','high']],
    protocol:['Ballmaschine oder Partner, cross.','Nur Bälle hinter der Servicelinie zählen. Bester von 3 Versuchen.']},
  {name:'Serve-Speed', cat:'serve', kind:'values', metrics:[['Ø 1. Aufschlag (km/h)','high'],['Max (km/h)','high'],['Ø Kick (km/h)','high']],
    protocol:['Mit SwingVision oder Radar messen.','10 erste und 10 Kick-Aufschläge, Durchschnitt eintragen.']},
  {name:'Athletik-Tests', cat:'fitness', kind:'values', metrics:[['Spider-Run (s)','low'],['5-10-5 (s)','low'],['20 m Sprint (s)','low'],['CMJ Sprunghöhe (cm)','high'],['Med-Ball Rotationswurf (m)','high'],['Yo-Yo IR1 (Level)','high']],
    protocol:['Alle 4 Wochen, ausgeruht, nach dem Warm-up.','Spider-Run: 5 Bälle auf der Grundlinie / T-Linie, aus der Mitte holen und zurück.','5-10-5: Pro-Agility-Test, bester von 2.','CMJ: Sprung aus dem Stand, z. B. mit der App „My Jump“.','Med-Ball 3 kg: seitlicher Wurf, bester von 3 pro Seite.']},
  {name:'Match-Statistik', cat:'mental', kind:'values', metrics:[['Doppelfehler','low'],['1. Aufschlag %','high'],['1. Satz gewonnen (1/0)','high'],['Mental-Note 1–10','high']],
    protocol:['Nach jedem Match, 30 Sekunden.','Werte aus SwingVision oder vom Teamkollegen mitzählen lassen.']},
  {name:'Mental-Check', cat:'reset', kind:'values', metrics:[['Abschweifungen beim Atemzählen','low'],['Präsenz 1–10','high'],['Ruhe unter Druck 1–10','high']],
    protocol:['Sonntag nach dem Wochen-Review.','Abschweifungen: Zahl aus der letzten Atem-Session.']},
];

// ---------- Einheit ----------
let editing = false;
const coachToday = () => { const m = (raw.coachMsgs || [])[0]; return m && m.date >= addD(today(), -1) ? m : null; };
const F4 = [['did', 'Gemacht', 'Was hast du gemacht?'], ['good', 'Gut', 'Was war gut?'], ['bad', 'Nicht gut', 'Was hat nicht geklappt?'], ['next', 'Nächstes Mal', 'Eine Sache']];
function logFields(id, d, l) { return F4.map(([k, n, p]) => `<div><label for="f_${k}">${n}</label><textarea id="f_${k}" rows="1" placeholder="${p}" oninput="field('${id}','${d}','${k}',this)">${esc(l[k])}</textarea></div>`).join(''); }
// Felder direkt unter den Fragen einer Lektion. Schritt = [Minuten, Titel, Text, [Felder]] oder 'match' für die Stichpunkte zum Match
function askFields(id, d, k, ask, pre = '') {
  if (!ask) return ''; const l = LOGS[id] || {};
  if (ask === 'match') { const m = items(d).find(x => x.s === 'match'); return logFields(m?.i || id, d, (m ? LOGS[m.i] : l) || {}); }
  return ask.map((n, j) => `<div><label for="${pre}a_${k}_${j}">${esc(n)}</label><textarea id="${pre}a_${k}_${j}" rows="1" placeholder="Schreib es hier" oninput="field('${id}','${d}','a.${k}_${j}',this)">${esc(l.a?.[`${k}_${j}`])}</textarea></div>`).join('');
}
const answers = l => Object.entries(l.a || {}).filter(([, v]) => v).sort(([x], [y]) => x.localeCompare(y, undefined, { numeric: true })).map(([key, v]) => { const [k, j] = key.split('_'), s = PLAN.sessions[l.sid]?.s?.[k]; return [s ? (s[3]?.length > 1 ? `${s[1]}: ${s[3][j] || ''}` : s[1]) : 'Notiz', v]; });
const mindFields = (id, d, l) => F4.filter(([k]) => k === 'did' || l[k]).map(([k, n]) => `<div><label for="f_${k}">${k === 'did' ? 'Notiz' : n}</label><textarea id="f_${k}" rows="1" placeholder="Noch etwas?" oninput="field('${id}','${d}','${k}',this)">${esc(l[k])}</textarea></div>`).join('');
function rpeBar(id, d, l) { return `<div><label>Wie hart war es? 1 leicht, 10 maximal</label><div class="rpe">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<button class="${+l.rpe === v ? 'on' : ''}" aria-label="Anstrengung ${v}" onclick="saveLog('${id}','${d}',{rpe:${v}});drawSheets()">${v}</button>`).join('')}</div></div>`; }
// Ankreuzen: einmal tippen gut, zweimal nicht gut, dreimal leer
const TEN = [['serve', 'Aufschlag'], ['return', 'Return'], ['vorhand', 'Vorhand'], ['rueckhand', 'Rückhand'], ['netz', 'Netz'], ['footwork', 'Beine'], ['mental', 'Kopf']];
const TAGS = { tennis: TEN, match: TEN, gym: [['kraft', 'Kraft'], ['technik', 'Technik'], ['explosiv', 'Explosiv'], ['energie', 'Energie'], ['mental', 'Kopf']], cardio: [['tempo', 'Tempo'], ['energie', 'Energie'], ['mental', 'Kopf']] };
const tagNames = (l, v) => (TAGS[l.k] || []).filter(([k]) => l.tags?.[k] === v).map(x => x[1]);
function rateBar(id, d, l, k) {
  return `<div><label>Wie gut war es? 1 schwach, 5 top</label><div class="rpe" style="grid-template-columns:repeat(5,1fr)">${[1, 2, 3, 4, 5].map(v => `<button class="${+l.q === v ? 'on' : ''}" aria-label="Note ${v} von 5" onclick="saveLog('${id}','${d}',{q:${v}});drawSheets()">${v}</button>`).join('')}</div></div>${TAGS[k] ? `<div><label>Einmal tippen: gut. Zweimal: nicht gut.</label><div class="wrap">${TAGS[k].map(([t, n]) => { const v = l.tags?.[t] || 0; return `<button class="pill ${v > 0 ? 'yes' : v < 0 ? 'no' : ''}" aria-label="${n}: ${v > 0 ? 'gut' : v < 0 ? 'nicht gut' : 'offen'}" onclick="saveLog('${id}','${d}',{tags:{${t}:${v > 0 ? -1 : v < 0 ? 0 : 1}}});drawSheets()">${v > 0 ? '✓ ' : v < 0 ? '✗ ' : ''}${n}</button>`; }).join('')}</div></div>` : ''}`;
}
function matchFields(id, d, l, s) {
  const m = l.m || {}, f = (k, n, a = '') => `<div><label for="m_${k}">${n}</label><input id="m_${k}" value="${esc(m[k] || (k === 'opp' ? s.opp : ''))}" ${a} oninput="field('${id}','${d}','m.${k}',this)"></div>`;
  return `<div class="two">${f('opp', 'Gegner')}${f('score', 'Ergebnis', 'placeholder="6:4 3:6 10:7"')}</div><div class="seg" style="margin:0">${[['W', 'Gewonnen'], ['L', 'Verloren']].map(([v, n]) => `<button class="${m.res === v ? 'on' : ''}" onclick="saveLog('${id}','${d}',{m:{res:'${v}'}});drawSheets()">${n}</button>`).join('')}</div>
  <div class="two">${f('fs', '1. Aufschlag in %', 'inputmode="numeric"')}${f('df', 'Doppelfehler', 'inputmode="numeric"')}</div><div class="two">${f('surface', 'Belag')}${f('set1', '1. Satz', 'placeholder="6:4"')}</div>`;
}
function shItem(d, i) {
  const it = find(d, i); if (!it) return null;
  const s = info(it, d), l = LOGS[i] || {}, timed = s.k === 'mobility' || s.k === 'mental', q = `'${d}','${i}'`;
  const rows = (s.x || []).map((x, n) => {
    const e = EX[x.e] || { name: x.n || 'Übung', cue: '' }, has = l.ex?.[x.e]?.length;
    return `<div class="row" style="--inset:84px"><button class="g" style="display:flex;gap:12px;align-items:center" onclick="openS(()=>shEx('${x.e}',${q},${n}))">${thumb(e)}<span class="g"><span class="t" style="display:block">${esc(e.name)}</span><span class="s" style="display:block">${esc(x.t || e.scheme)}${x.h ? `. ${esc(x.h)}` : ''}${has ? `. ${l.ex[x.e].map(y => y.w ? `${esc(y.w)}×${esc(y.r)}` : esc(y.r)).join(', ')}` : ''}</span></span></button>
      ${editing ? `<button class="link" aria-label="${esc(e.name)} nach oben" ${n ? '' : 'style="visibility:hidden"'} onclick="moveEx(${q},${n})">↑</button><button class="link" style="color:var(--red)" onclick="dropEx(${q},${n})">Weg</button>` : ''}</div>`;
  }).join('');
  const steps = (s.s || []).map(([m, n, t, ask], k) => `<div class="row" style="--inset:62px;align-items:flex-start"><span class="num sub" style="width:34px;padding-top:1px">${m}′</span><div class="g"><div class="t">${esc(n)}</div><div class="s">${esc(t)}</div>${ask && s.k === 'mental' ? `<div class="asks">${askFields(i, d, k, ask)}</div>` : ''}</div></div>`).join('');
  return { title: KIND[s.k], right: s.x?.length || editing ? `<button class="link" onclick="editing=!editing;drawSheets()">${editing ? 'Fertig' : 'Ändern'}</button>` : '', html: `
    <h1>${esc(s.n)}</h1><p class="sub" style="margin:0 4px 14px"><span class="num">${short(d)} ${it.t}${s.d ? `, ${s.d} min` : ''}</span>${s.cue ? `<br>${esc(s.cue)}` : ''}</p>
    <div class="stack">${it.s === 'mob_am' && coachToday() ? `<div class="card pad"><p class="small">Dein Coach-Team</p>${coachToday().focus ? `<h3>${esc(coachToday().focus)}</h3>` : ''}<p style="white-space:pre-wrap">${esc(coachToday().message)}</p></div>` : ''}${s.w ? `<div class="card pad sub">${esc(s.w)}</div>` : ''}
    ${timed ? `<button class="btn" onclick="play(${q})">Starten</button>` : ''}${s.tool ? `<button class="btn soft" onclick="tool('${s.tool}')">Dazu üben: ${TOOLS[s.tool][0]}</button>` : ''}
    ${/tennis|match|gym|cardio/.test(s.k) ? `<div><label for="f_aim">Mein eines Ziel</label><textarea id="f_aim" rows="1" placeholder="${esc(s.cue || 'Eine Sache, nicht fünf')}" oninput="field('${i}','${d}','aim',this)">${esc(l.aim)}</textarea></div>` : ''}
    ${filmCard(it.f)}${/^serve/.test(it.s) ? '<button class="btn soft" onclick="openS(shFilm)">Aufschlag filmen und analysieren</button>' : ''}
    ${s.k === 'match' || /^matchplay/.test(it.s) ? svBtn(d, i) + (l.sv ? svCard(l.sv, d) : '') : ''}
    ${s.k === 'match' ? `<button class="btn soft" onclick="openS(()=>shScout('${it.md || d}'))">Spielplan gegen ${esc(s.opp || 'den Gegner')}</button>` : ''}
    ${PLAN.late && /^team/.test(it.s) ? `<button class="btn soft" onclick="setLate(${q},${it.t !== PLAN.late.late})">${it.t === PLAN.late.late ? `Doch um ${PLAN.late.early} Uhr` : `Heute erst um ${PLAN.late.late} Uhr`}</button>` : ''}
    ${rows || steps ? `<div class="card">${rows}${steps}</div>` : ''}
    ${editing ? `<div class="btns"><button class="btn soft" onclick="openS(()=>shPick(${q},-1))">Übung dazu</button><button class="btn soft" onclick="keepTpl(${q})">Immer so</button></div>` : ''}
    ${s.mine?.length ? `<div class="card pad"><p class="small">Deine Sätze dazu</p>${s.mine.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}
    ${s.apply ? `<div class="card pad"><p class="small">Morgen auf dem Platz</p><p>${esc(s.apply)}</p></div>` : ''}
    <h2>${s.k === 'match' ? 'Mein Match' : 'Tagebuch'}</h2>
    ${s.k === 'match' ? matchFields(i, d, l, s) : ''}${rateBar(i, d, l, s.k)}${s.k === 'mental' || s.k === 'mobility' ? '' : rpeBar(i, d, l)}${/tennis|match|gym|cardio/.test(s.k) ? `<div><label>Fokus. 1 abgelenkt, 5 ganz da</label><div class="rpe" style="grid-template-columns:repeat(5,1fr)">${[1, 2, 3, 4, 5].map(v => `<button class="${+l.foc === v ? 'on' : ''}" aria-label="Fokus ${v} von 5" onclick="saveLog('${i}','${d}',{foc:${v}});drawSheets()">${v}</button>`).join('')}</div></div>` : ''}
    ${s.k === 'mental' ? mindFields(i, d, l) : logFields(i, d, l)}
    <button class="btn ${l.done ? 'soft' : ''}" onclick="saveLog('${i}','${d}',{done:${!l.done}});${l.done ? 'drawSheets()' : 'closeS()'}">${l.done ? 'Doch nicht erledigt' : 'Erledigt'}</button>
    <div class="card" style="margin-top:26px"><button class="row chev" style="--inset:16px" onclick="openS(()=>shMove(${q}))"><span class="g">Verschieben</span></button><button class="row chev" style="--inset:16px" onclick="openS(()=>shAdd('${d}','${i}'))"><span class="g">Durch andere Einheit ersetzen</span></button><button class="row" style="--inset:16px;color:var(--red)" onclick="dropItem(${q})"><span class="g">Aus dem Tag entfernen</span></button></div></div>` };
}
function patchItem(d, i, fn) { const l = items(d), it = l.find(x => x.i === i); if (!it) return; fn(it, info(it, d)); setItems(d, l); }
// Spätes Teamtraining: Dehnen und Mental davor, beim Zurückstellen wieder auf die Planzeiten
function setLate(d, i, on) {
  const L = PLAN.late, l = items(d), base = PLAN.days[d] || [], it = l.find(x => x.i === i); if (!it) return;
  it.t = on ? L.late : L.early; const b = base.find(x => x.i === i); if (on) it.d = 120; else if (b?.d) it.d = b.d; else delete it.d;
  l.forEach(x => { if (LOGS[x.i]?.done) return; const k = info(x, d).k, t = k === 'mental' ? L.mental : k === 'mobility' && x.s !== 'mob_am' && x.t >= '19:00' ? L.stretch : null; if (t) x.t = on ? t : base.find(y => y.i === x.i)?.t || x.t; });
  setItems(d, l); drawSheets(); toast(on ? 'Dehnen und Mental liegen jetzt davor' : 'Zurück auf die normale Zeit');
}
const slim = x => x.map(o => ({ e: o.e, ...(o.t ? { t: o.t } : {}), ...(o.h ? { h: o.h } : {}) }));
const setX = (d, i, fn) => { patchItem(d, i, (it, s) => { const x = slim(s.x); fn(x); it.x = x; }); drawSheets(); };
const moveEx = (d, i, n) => setX(d, i, x => x.splice(n - 1, 0, x.splice(n, 1)[0])), dropEx = (d, i, n) => setX(d, i, x => x.splice(n, 1));
function keepTpl(d, i) { const it = find(d, i), s = info(it, d); saveMain({ tpl: { [it.s]: JSON.stringify(slim(s.x)) } }); toast('Gilt ab jetzt immer'); }
function dropItem(d, i) { if (LOGS[i]?.done && !confirm('Die Einheit ist schon erledigt. Der Eintrag bleibt im Tagebuch. Entfernen?')) return; setItems(d, items(d).filter(x => x.i !== i)); closeS(true); toast('Entfernt'); }

// ---------- Verschieben, Hinzufügen ----------
let mv = null;
function shMove(d, i) {
  const it = find(d, i); if (!it) return null; if (!mv || mv.i !== i) mv = { i, d, t: it.t };
  const s = info(it, d);
  return { title: 'Verschieben', right: `<button class="link" onclick="doMove('${d}','${i}')">Fertig</button>`, html: `<h1>${esc(s.n)}</h1><div class="stack" style="margin-top:14px"><div class="card">${Array.from({ length: 10 }, (_, n) => addD(d < today() ? d : today(), n)).map(x => `<button class="row" style="--inset:16px;min-height:50px" onclick="mv.d='${x}';drawSheets()"><span class="g"><span class="t">${short(x)}</span> <span class="s">${esc(items(x).filter(y => y.i !== i && !/mobility|mental/.test(info(y, x).k)).map(y => info(y, x).n).join(', ') || 'frei')}</span></span>${mv.d === x ? '<span class="tick on"></span>' : ''}</button>`).join('')}</div>
    <div class="two"><div><label for="md">Anderes Datum</label><input id="md" type="date" value="${mv.d}" onchange="mv.d=this.value||mv.d"></div><div><label for="mt">Uhrzeit</label><input id="mt" type="time" value="${mv.t}" onchange="mv.t=this.value||mv.t"></div></div></div>` };
}
function doMove(d, i) {
  document.activeElement?.blur?.(); const l = items(d), it = l.find(x => x.i === i); if (!it) return closeS(); it.t = $('mt')?.value || mv.t; const to = $('md')?.value || mv.d;
  if (it.s === 'match' && !it.m && !it.md) it.md = d;
  if (to === d) setItems(d, l); else { setItems(d, l.filter(x => x.i !== i)); setItems(to, [...items(to), it]); if (LOGS[i]) saveMonth(LOGS[i].ym, { logs: { [i]: { date: to } } }); }
  mv = null; closeS(true); toast(`Verschoben auf ${short(to)} ${it.t}`);
}
function shAdd(d, repl) {
  const by = {}; Object.entries(PLAN.sessions).forEach(([id, s]) => { if (!/^me/.test(id) || id === 'me_review') (by[s.k] = by[s.k] || []).push([id, s]); });
  return { title: repl ? 'Ersetzen' : short(d), html: `<div class="stack"><div class="card"><button class="row chev" style="--inset:62px" onclick="addMatch('${d}','${repl || ''}')">${icon('match')}<span class="g t">Match</span></button>${['physio', 'other'].map(id => `<button class="row" onclick="addIt('${d}','${id}','${repl || ''}')">${icon('other')}<span class="g t">${PLAN.sessions[id].n}</span></button>`).join('')}</div></div>
    ${['tennis', 'gym', 'cardio', 'mobility', 'mental'].map(k => `<h2>${KIND[k]}</h2><div class="card">${(by[k] || []).map(([id, s]) => `<button class="row" onclick="addIt('${d}','${id}','${repl || ''}')">${icon(k)}<span class="g"><span class="t" style="display:block">${esc(s.n)}</span><span class="s">${s.d} min</span></span></button>`).join('')}</div>`).join('')}` };
}
function put(d, it, repl) { let l = items(d); const o = repl && l.find(x => x.i === repl); if (o) { it.t = o.t; l = l.filter(x => x.i !== repl); } setItems(d, [...l, it]); closeS(true); setTimeout(() => openItem(d, it.i), 30); }
function addIt(d, s, repl) { let n; if (s === 'other') { n = prompt('Wie heißt die Einheit?'); if (!n) return; } const h = new Date().getHours(); put(d, { i: nid(d), t: d === today() ? pad(Math.min(h + 1, 22)) + ':00' : '12:00', s, ...(n ? { n } : {}) }, repl); }
function addMatch(d, repl) { const opp = prompt('Gegen wen?'); if (opp === null) return; put(d, { i: nid(d), t: '12:00', s: 'match', m: { opp: opp || 'Gegner offen' } }, repl); }

// ---------- Übungen ----------
const lastSets = (id, not) => allLogs().find(l => l.id !== not && l.ex?.[id]?.some(s => s.r || s.w));
const best = id => { let b = null; allLogs().forEach(l => (l.ex?.[id] || []).forEach(s => { const v = (+s.w || 0) * (1 + (+s.r || 0) / 30) || +s.r || 0; if (v && (!b || v > b.v)) b = { v, ...s, date: l.date }; })); (PLAN.seedpr || []).filter(p => p.ex === id).forEach(p => { const v = p.w * (1 + p.r / 30); if (!b || v > b.v) b = { v, ...p }; }); return b; };
// Alle Sätze geschafft und nicht am Limit: beim nächsten Mal etwas mehr
function nextW(id, l, t) { const m = String(t || '').match(/(\d+)\s*×\s*(\d+)(?!\s*s)/), s = (l?.ex?.[id] || []).filter(x => +x.w && +x.r); return m && s.length >= +m[1] - 1 && s.length && s.every(x => +x.r >= +m[2]) && !(+l.rpe >= 9) ? Math.max(...s.map(x => +x.w)) + (Math.max(...s.map(x => +x.w)) >= 60 ? 5 : 2.5) : null; }
const setTxt = s => s.w ? `${s.w} × ${s.r || '?'}` : `${s.r}`;
function shEx(id, d, i, n) {
  const e = EX[id]; if (!e) return null; const l = i && LOGS[i], cur = l?.ex?.[id] || [], prev = lastSets(id, i), b = best(id), it = i && find(d, i), x = it ? info(it, d).x[n] : null, count = /^(gym|cardio)$/.test(it ? info(it, d).k : '') || /^(power|push|pull|shoulder|legs|plyo|core|lowback|cardio)$/.test(e.group);
  const rows = [...cur, ...(cur.length ? [] : [{}])], q = `'${id}','${d}','${i}'`;
  return { title: PLAN.groups[e.group] || 'Übung', html: `<div class="stack">${hero(e)}<div><h1>${esc(e.name)}</h1><p class="sub" style="margin:0 4px">${esc(x?.t || e.scheme)}</p></div><p style="padding:0 4px">${esc(e.cue)}</p>
    ${i && count ? `<div class="card" style="padding:8px 0 12px"><div class="sets small"><span></span><span class="small">Gewicht</span><span class="small">Wdh.</span><span></span></div>${rows.map((s, k) => `<div class="sets"><span class="small num">${k + 1}</span><input inputmode="decimal" aria-label="Gewicht Satz ${k + 1}" value="${esc(s.w)}" placeholder="${esc(prev?.ex[id][k]?.w || '')}" onchange="setSet(${q},${k},'w',this.value)"><input inputmode="numeric" aria-label="Wiederholungen Satz ${k + 1}" value="${esc(s.r)}" placeholder="${esc(prev?.ex[id][k]?.r || '')}" onchange="setSet(${q},${k},'r',this.value)"><button class="small" style="min-height:40px" aria-label="Satz ${k + 1} löschen" onclick="delSet(${q},${k})">✕</button></div>`).join('')}<div style="padding:8px 16px 0"><button class="link" onclick="addSet(${q})">Satz dazu</button></div></div>` : ''}
    ${prev || b ? `<p class="small" style="padding:0 4px">${prev ? `Letztes Mal am ${short(prev.date)}: ${prev.ex[id].map(setTxt).join(', ')}. ` : ''}${b ? `Bestwert: ${setTxt(b)}.` : ''}</p>` : ''}${i && nextW(id, prev, x?.t || e.scheme) ? `<p style="padding:0 4px"><b>Heute ${val(nextW(id, prev, x?.t || e.scheme))} probieren.</b> Letztes Mal hast du alle Wiederholungen geschafft.</p>` : ''}
    <div class="btns"><a class="btn soft" href="${yt(e)}" target="_blank" rel="noopener">Video suchen</a>${i ? `<button class="btn soft" onclick="openS(()=>shPick('${d}','${i}',${n}))">Tauschen</button>` : ''}</div>
    <label class="link" style="font-size:17px;color:var(--tint);display:inline-block">Eigenes Foto<input type="file" accept="image/*" hidden onchange="ownPhoto('${id}',this)"></label>${photos[id]?.img ? `<button class="link" style="color:var(--red);margin-left:18px" onclick="delPhoto('${id}')">Foto entfernen</button>` : ''}</div>` };
}
const curSets = (id, i) => clone(LOGS[i]?.ex?.[id] || []);
function setSet(id, d, i, k, f, v) { const s = curSets(id, i); while (s.length <= k) s.push({}); s[k][f] = v.replace(',', '.'); saveLog(i, d, { ex: { [id]: s } }); }
function addSet(id, d, i) { const s = curSets(id, i); s.push(s.length ? { ...s[s.length - 1] } : {}); saveLog(i, d, { ex: { [id]: s } }); drawSheets(); }
function delSet(id, d, i, k) { const s = curSets(id, i); s.splice(k, 1); saveLog(i, d, { ex: { [id]: s } }); drawSheets(); }
function ownPhoto(id, el) { const f = el.files[0]; if (!f) return; const im = new Image(); im.onload = () => { const k = 640 / Math.max(im.width, im.height), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const img = c.toDataURL('image/jpeg', .72); photos[id] = { ...photos[id], img }; root.collection('ex').doc(id).set({ img }, { merge: true }).catch(fail); URL.revokeObjectURL(im.src); drawSheets(); }; im.onerror = () => toast('Dieses Bild lässt sich nicht öffnen.'); im.src = URL.createObjectURL(f); }
function delPhoto(id) { delete photos[id].img; root.collection('ex').doc(id).set({ img: null }, { merge: true }).catch(fail); drawSheets(); }
let pick = { area: '', q: '', g: '' };
const areaPick = () => `<select aria-label="Beschwerden" onchange="pick.area=this.value;drawSheets()"><option value="">Keine Beschwerden</option>${Object.entries(PLAN.areas).map(([k, n]) => `<option value="${k}" ${pick.area === k ? 'selected' : ''}>Schont: ${n}</option>`).join('')}</select>`;
function exList(tap, g, noQ) {
  const q = noQ ? '' : pick.q.toLowerCase(), l = Object.values(EX).filter(e => (!pick.area || !(e.avoid || []).includes(pick.area)) && (q ? (e.name + ' ' + (PLAN.groups[e.group] || '')).toLowerCase().includes(q) : !g || e.group === g));
  return l.length ? `<div class="card">${l.map(e => `<button class="row chev" style="--inset:84px" onclick="${tap(e)}">${thumb(e)}<span class="g"><span class="t" style="display:block">${esc(e.name)}</span><span class="s">${esc(e.scheme)}</span></span></button>`).join('')}</div>` : '<p class="empty">Nichts gefunden.</p>';
}
const exFilter = g => `<input id="q" type="search" placeholder="Übung suchen" aria-label="Übung suchen" value="${esc(pick.q)}" oninput="pick.q=this.value;exRedraw()"><div class="pills">${Object.entries(PLAN.groups).map(([k, n]) => `<button class="pill ${!pick.q && g === k ? 'on' : ''}" onclick="pick.q='';pick.g='${k}';exRedraw()">${n}</button>`).join('')}</div>${areaPick()}`;
function exRedraw() { const c = document.activeElement?.id === 'q' ? $('q').selectionStart : -1; sheets.length ? drawSheets() : render(); if (c >= 0) { $('q')?.focus(); try { $('q').setSelectionRange(c, c); } catch (e) { } } }
function shPick(d, i, n) {
  const it = find(d, i); if (!it) return null; const x = n >= 0 ? info(it, d).x[n] : null, g = pick.g || (x ? EX[x.e]?.group : 'power');
  return { title: x ? `Statt ${EX[x.e]?.name}` : 'Übung dazu', html: `<div class="stack">${exFilter(g)}${exList(e => `useEx('${d}','${i}',${n},'${e.id}')`, g)}<button class="link" onclick="newEx()">Neue Übung anlegen</button></div>` };
}
function useEx(d, i, n, id) { sheets = sheets.slice(0, 1); pick = { area: pick.area, q: '', g: '' }; patchItem(d, i, (it, s) => { const x = slim(s.x); n >= 0 ? x.splice(n, 1, { e: id }) : x.push({ e: id }); it.x = x; }); drawSheets(true); toast('Gilt nur für heute'); }
function newEx() { const name = prompt('Name der Übung'); if (!name) return; const id = nid('own'), e = { name, group: pick.g || 'other', scheme: prompt('Umfang, zum Beispiel 3 × 10') || '', cue: prompt('Worauf achten?') || '', own: true }; EX[id] = { id, ...e }; photos[id] = e; root.collection('ex').doc(id).set(e).catch(fail); PLAN.groups.other = PLAN.groups.other || 'Eigene'; exRedraw(); toast('Angelegt'); }

// ---------- Geführtes Training ----------
let pl = null, wake = null, ac = null;
const beep = f => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .36); } catch (e) { } };
function play(d, i) {
  const s = info(find(d, i), d), q = [];
  (s.s || []).forEach(([m, n, t, ask], k) => q.push({ n, t, sec: m * 60, ...(ask && s.k === 'mental' ? { ask, k } : {}) }));
  s.x.forEach(x => { const e = EX[x.e]; if (!e) return; const t = x.t || e.scheme, m = t.match(/(\d+)\s*×\s*(\d+)\s*s/), mn = t.match(/(\d+)\s*min/), sec = m ? +m[2] : mn ? +mn[1] * 60 : 40, r = m ? +m[1] : /pro Seite/.test(t) ? 2 : 1; for (let k = 0; k < r; k++) q.push({ n: e.name, t: r === 2 ? (k ? 'Andere Seite oder zweiter Durchgang' : e.cue) : e.cue, sec, img: srcs(e) }); });
  if (!q.length) return; pl = { q, k: 0, left: q[0].sec, on: true, d, i }; beep(1); navigator.wakeLock?.request('screen').then(w => wake = w).catch(() => { }); drawPl(); clearInterval(play.t); pl.end = Date.now() + pl.left * 1000; play.t = setInterval(tickPl, 250);
}
function tickPl() { if (!pl?.on) return; const l = Math.max(0, Math.ceil((pl.end - Date.now()) / 1000)); if (l === pl.left) return; pl.left = l; if (l > 0 && l <= 3) beep(620); if (l === 0) { beep(940); navigator.vibrate?.(80); if (!pl.q[pl.k].ask) return stepPl(1); pl.on = false; plBtn(); } const t = document.querySelector('#player .time'); if (t) t.textContent = clock(l); }
const clock = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
function stepPl(n) { flushAll(); const k = pl.k + n; pl.on = true; if (k >= pl.q.length) return endPl(true); pl.k = Math.max(0, k); pl.left = pl.q[pl.k].sec; pl.end = Date.now() + pl.left * 1000; drawPl(); }
const plBtn = () => { const b = $('plgo'); if (b) b.textContent = pl.on ? 'Pause' : 'Weiter'; };
// Wer schreibt, hat Zeit: Die Uhr hält an
function plType() { if (pl?.on) { pl.on = false; plBtn(); } }
function pausePl() { if (!pl.on && !pl.left) return stepPl(1); pl.on = !pl.on; if (pl.on) pl.end = Date.now() + pl.left * 1000; drawPl(); }
function endPl(done) { flushAll(); clearInterval(play.t); { const s = PLAN.sessions[find(pl.d, pl.i)?.s], v = s?.keep && LOGS[pl.i]?.a?.[s.keep[0]]; if (done && v && !LOGS[pl.i].kept) { addTexts(v, s.keep[1], 'mental'); saveLog(pl.i, pl.d, { kept: true }); } } wake?.release?.(); wake = null; const { d, i } = pl, was = find(d, i)?.s; pl = null; $('player').hidden = true; $('player').innerHTML = ''; if (done) { saveLog(i, d, { done: true }); toast('Geschafft'); } render(); drawSheets(); if (done && was === 'mob_am' && coachToday()) openS(shCoach); }
function drawPl() {
  const s = pl.q[pl.k], p = $('player'); p.hidden = false;
  p.classList.toggle('ask', !!s.ask);
  p.innerHTML = `<div style="display:flex;justify-content:space-between;width:100%;max-width:460px"><button class="link" onclick="endPl(false)">Beenden</button><span class="sub num" style="align-self:center">${pl.k + 1} von ${pl.q.length}</span></div><div class="prog"><i style="width:${pl.k / pl.q.length * 100}%"></i></div>
    ${s.ask ? `<div class="askbox" onfocusin="plType()"><h1>${esc(s.n)}</h1><p>${esc(s.t)}</p>${askFields(pl.i, pl.d, s.k, s.ask, 'p')}</div><div class="time">${clock(pl.left)}</div>` : `<div class="img">${s.img?.[0] ? `<img src="${s.img[0]}" alt="">${s.img[1] ? `<img class="flip" src="${s.img[1]}" alt="">` : ''}` : `<p style="font-size:20px;line-height:1.45;max-width:24em;padding:0 6px">${esc(s.t)}</p>`}</div>
    <h1 style="font-size:26px">${esc(s.n)}</h1>${s.img?.[0] ? `<p class="sub">${esc(s.t)}</p>` : ''}<div class="time">${clock(pl.left)}</div>`}
    <div class="btns" style="grid-template-columns:1fr 1.400fr 1fr"><button class="btn soft" onclick="stepPl(-1)">Zurück</button><button class="btn" id="plgo" onclick="pausePl()">${pl.on ? 'Pause' : 'Weiter'}</button><button class="btn soft" onclick="stepPl(1)">Nächste</button></div>`;
  p.querySelectorAll('textarea').forEach(grow);
}

// ---------- Plan ----------
function vPlan() {
  let h = head('Plan', phaseOf(weekOf < today() && addD(weekOf, 6) >= today() ? today() : weekOf)?.n || '') + segBar('plan', { woche: 'Woche', matches: 'Matches', spiel: 'Spielpläne' });
  if (segs.plan === 'matches') {
    const l = Object.values(PLAN.matches);
    return h + `<div class="card">${l.map(m => { const it = items(m.date).find(x => x.s === 'match'), lg = it && LOGS[it.i]; return `<button class="row chev" style="--inset:16px" onclick="${it ? `openItem('${m.date}','${it.i}')` : `openS(()=>shScout('${m.date}'))`}"><span class="g"><span class="t" style="display:block">${esc(m.opp)}${lg?.m?.score ? ` ${esc(lg.m.score)}` : ''}</span><span class="s num">${short(m.date)} ${m.time || 'Zeit offen'}, ${esc(m.loc)}${m.conf ? ', HCAC' : ''}</span></span></button>`; }).join('')}</div>`;
  }
  if (segs.plan === 'spiel') return h + `<div class="card">${['A', 'B', 'C'].map(k => `<button class="row chev" style="--inset:62px" onclick="openS(()=>shGp('${k}'))"><b class="abc">${k}</b><span class="g"><span class="t" style="display:block">${esc(gp(k).n)}</span><span class="s">${esc(gp(k).when)}</span></span></button>`).join('')}</div><div class="card" style="margin-top:12px"><button class="row chev" onclick="openS(shCheckl)"><span class="g t">Beim Seitenwechsel</span><span class="s num">${(raw.checklist || []).length}</span></button></div>`;
  const end = addD(weekOf, 6), a = day(weekOf), b = day(end);
  h += `<div class="head" style="align-items:center;margin-bottom:0"><button class="pill" aria-label="Vorige Woche" onclick="weekOf=addD(weekOf,-7);render()">‹</button><b class="num">${a.getDate()}.${a.getMonth() + 1}. bis ${b.getDate()}.${b.getMonth() + 1}.</b><button class="pill" aria-label="Nächste Woche" onclick="weekOf=addD(weekOf,7);render()">›</button></div>`;
  for (let n = 0; n < 7; n++) { const d = addD(weekOf, n), l = items(d); h += `<section class="day ${d === today() ? 'now' : ''}"><h3><span>${WD[day(d).getDay()]} <span class="sub num">${day(d).getDate()}.</span></span><button class="dayadd" aria-label="Einheit am ${short(d)} hinzufügen" onclick="openS(()=>shAdd('${d}'))">Hinzufügen</button></h3><div class="card">${l.length ? l.map(it => itemRow(it, d)).join('') : '<p class="empty">Nichts geplant</p>'}</div>${edited(d) && PLAN.days[d] ? `<button class="dayadd" onclick="if(confirm('Deine Änderungen an diesem Tag verwerfen?')){setItems('${d}',null);render()}">Auf den ursprünglichen Plan zurücksetzen</button>` : ''}</section>`; }
  return h;
}

// ---------- Spielpläne ----------
const shGp = k => { const g = gp(k); return { title: `Plan ${k}`, html: `<div class="stack"><div><label>Name</label>${editable('gp.' + k + '.n', g.n)}</div><div><label>Wann</label>${editable('gp.' + k + '.when', g.when)}</div><div class="card">${editList('gpr.' + k, g.r)}</div></div>` }; };
const shCheckl = () => ({ title: 'Beim Seitenwechsel', html: `<p class="sub" style="margin:0 4px 10px">Kurz lesen, dann weiterspielen. Nicht mehr als fünf.</p><div class="card">${editList('check', (raw.checklist || []).map(c => c.text))}</div>` });

const gp = k => ({ ...PLAN.gameplans[k], ...(raw.gp?.[k] || {}) });
const editable = (key, v) => `<input class="edit" value="${esc(v)}" aria-label="Bearbeiten" onchange="editSave('${key}',this.value)">`;
const editList = (key, l) => `<ul class="rules">${[...l, ''].map((t, n) => `<li><textarea class="edit" rows="1" aria-label="${t ? 'Regel bearbeiten' : 'Neue Regel'}" placeholder="Hinzufügen" oninput="grow(this)" onchange="editItem('${key}',this)">${esc(t)}</textarea></li>`).join('')}</ul>`;
function editSave(key, v) { const [, k, f] = key.split('.'); saveMain({ gp: { [k]: { [f]: v } } }); }
function editItem(key, el) {
  const v = el.value.trim(), was = el.defaultValue; const [a, k] = key.split('.'); let l = a === 'gpr' ? [...gp(k).r] : a === 'rule' ? [...rulesOf(k)] : (raw.checklist || []).map(c => c.text);
  const n = was ? l.indexOf(was) : l.length; if (n < 0) return; v ? l[n] = v : l.splice(n, 1); l = l.filter(Boolean); el.defaultValue = v;
  saveMain(a === 'gpr' ? { gp: { [k]: { r: l } } } : a === 'rule' ? { rules2: { [k]: l } } : { checklist: l.map((text, i) => ({ id: raw.checklist?.[i]?.id || nid('cl'), text, checked: false })) }); stale = true;
}
function shScout(d) {
  const m = PLAN.matches[d] || { opp: items(d).find(x => x.s === 'match')?.m?.opp || 'Gegner' }, s = raw.scout?.[d] || {};
  const f = (k, n, p) => `<div><label for="s_${k}">${n}</label><textarea id="s_${k}" rows="1" placeholder="${p}" oninput="grow(this)" onchange="saveMain({scout:{'${d}':{${k}:this.value}}})">${esc(s[k])}</textarea></div>`;
  return { title: 'Spielplan', html: `<h1>${esc(m.opp)}</h1><p class="sub" style="margin:0 4px 14px">${nice(d)}${m.time ? `, ${m.time}` : ''}${m.loc ? `, ${esc(m.loc)}` : ''}</p><div class="stack">${f('strong', 'Stärke', 'Womit gewinnt er Punkte?')}${f('weak', 'Schwäche', 'Was mag er nicht?')}${f('press', 'Unter Druck', 'Was macht er bei 30:30?')}${f('plan', 'Mein Plan in einem Satz', '')}
    <div><label>Damit fange ich an</label><div class="seg" style="margin:0">${['A', 'B', 'C'].map(k => `<button class="${(s.start || 'A') === k ? 'on' : ''}" onclick="saveMain({scout:{'${d}':{start:'${k}'}}});drawSheets()">${k}: ${esc(gp(k).n)}</button>`).join('')}</div></div>
    <div class="card"><ul class="rules">${gp(s.start || 'A').r.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>${raw.checklist?.length ? `<h2>Im Match</h2><div class="card"><ul class="rules">${raw.checklist.slice(0, 8).map(c => `<li>${esc(c.text)}</li>`).join('')}</ul></div>` : ''}</div>` };
}
function vSaetze() {
  const l = learnings();
  return `<div class="stack"><textarea id="nl" rows="1" placeholder="Neuer Merksatz" aria-label="Neuer Merksatz" oninput="grow(this);$('nb').hidden=!this.value.trim()"></textarea><button class="btn" id="nb" hidden onclick="addNew()">Speichern</button><div class="card"><button class="row chev" style="--inset:16px" onclick="seg('kopf','rep')"><span class="g t">Wiederholen</span><span class="s num">${Math.min(8, dueCards().length)} für heute</span></button></div>
    <div class="card">${CATS.map(c => [c, l.filter(y => (CAT[y.cat] ? y.cat : 'allgemein') === c.k).length, rulesOf(c.k).length]).filter(x => x[1] + x[2]).map(([c, n, r]) => `<button class="row chev" style="--inset:16px;min-height:52px" onclick="openS(()=>shCat('${c.k}'))"><span class="g t">${c.l}</span><span class="s num">${n + r}</span></button>`).join('')}</div></div>`;
}
function shCat(k) {
  const l = learnings().filter(x => (CAT[x.cat] ? x.cat : 'allgemein') === k).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.n || 1) - (a.n || 1)), R = rulesOf(k); if (!l.length && !R.length) return null;
  return { title: CAT[k].l, html: `<div class="card">${editList('rule.' + k, R)}</div>${l.length ? '<h2>Notizen</h2>' : ''}<div class="stack">${l.map(x => `<div class="card pad"><textarea class="edit" rows="1" aria-label="Notiz bearbeiten" oninput="grow(this)" onchange="patchL('${x.id}',{text:this.value.trim()})">${esc(x.text)}</textarea><div style="display:flex;gap:18px;align-items:center;margin-top:6px"><button class="small" style="min-height:36px;color:var(--tint)" onclick="patchL('${x.id}',{pinned:${!x.pinned}})">${x.pinned ? 'Nicht mehr wichtig' : 'Wichtig'}</button><select class="small" style="width:auto;min-height:36px;padding:4px 8px;background:var(--card2)" aria-label="Bereich" onchange="patchL('${x.id}',{cat:this.value})">${CATS.map(c => `<option value="${c.k}" ${c.k === k ? 'selected' : ''}>${c.l}</option>`).join('')}</select><button class="small" style="min-height:36px;color:var(--red);margin-left:auto" onclick="if(confirm('Notiz löschen?'))patchL('${x.id}',null)">Löschen</button></div></div>`).join('')}</div>` };
}
function patchL(id, p) { saveMain({ learnings: p ? learnings().map(l => l.id === id ? { ...l, ...p, ...(p.text ? { key: normKey(p.text) } : {}) } : l) : learnings().filter(l => l.id !== id) }); document.activeElement?.blur?.(); sheets.length ? drawSheets() : render(); }
function addTexts(text, cat, source) { const l = clone(learnings()), fresh = []; let add = 0, dup = 0; parseLearnings(text, cat).forEach(x => { const h = findSimilar(x.text, x.cat, fresh.concat(l)); if (h) { h.n = (h.n || 1) + 1; dup++; } else { add++; fresh.push({ id: nid('l'), text: x.text, cat: x.cat, date: today(), source, key: normKey(x.text), n: 1 }); } }); if (add || dup) saveMain({ learnings: fresh.concat(l) }); return [add, dup]; }
function addNew() { const e = $('nl'); if (!e.value.trim()) return; const [a, b] = addTexts(e.value, null, 'app'); e.value = ''; render(); toast(a ? `${a} gespeichert${b ? `, ${b} zusammengeführt` : ''}` : 'Gab es schon, zusammengeführt'); }
// Wiederholen: wächst von 1 Tag bis 90 Tage
const STEP = [1, 3, 7, 16, 35, 90], dueCards = () => learnings().filter(l => !l.due || l.due <= today()).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (a.due || '9').localeCompare(b.due || '9') || (b.n || 1) - (a.n || 1));
let repN = 0;
function vRep() { const l = dueCards(); if (!l.length || repN >= 8) return `<div class="card flash"><p>Für heute reicht es.</p><span class="sub">${l.length ? `${l.length} warten noch.` : 'Morgen kommen neue.'}</span>${l.length ? '<button class="btn soft" onclick="repN=0;render()">Noch acht</button>' : ''}</div>`; const x = l[0]; return `<p class="small num" style="text-align:center;margin-bottom:8px">${repN + 1} von ${Math.min(8, repN + l.length)}</p><div class="card flash"><span class="sub">${CAT[x.cat]?.l || ''}</span><p>${esc(x.text)}</p></div><p class="sub" style="text-align:center;margin:14px 0">Setzt du das gerade um?</p><div class="btns"><button class="btn soft" onclick="rate('${x.id}',0)">Noch nicht</button><button class="btn" onclick="rate('${x.id}',1)">Ja, sitzt</button></div>`; }
function rate(id, ok) { const l = learnings().find(x => x.id === id), b = ok ? Math.min((l.box ?? -1) + 1, 5) : 0; repN++; patchL(id, { box: b, due: addD(today(), ok ? STEP[b] : 1) }); }

// ---------- Fortschritt ----------
const val = (n, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ',');
const utrs = () => [...(raw.utr || [])].sort((a, b) => a.date.localeCompare(b.date));
const units = n => n === 1 ? '1 Einheit' : `${n} Einheiten`;
const YEAR = () => String(Math.max(2027, new Date().getFullYear()));
function stats(from, to) { const l = allLogs().filter(x => x.done && x.date >= from && x.date <= to), m = allLogs().filter(x => x.k === 'match' && x.date >= from && x.date <= to), h = f => l.filter(f).reduce((s, x) => s + (+x.dur || 0), 0) / 60; return { n: l.length, h: h(() => true), tennis: h(x => /tennis|match/.test(x.k)), gym: l.filter(x => x.k === 'gym').length, mental: l.filter(x => x.k === 'mental').length, w: m.filter(x => x.m?.res === 'W').length, l: m.filter(x => x.m?.res === 'L').length }; }
function streak() { const s = new Set(allLogs().filter(l => l.done).map(l => l.date)); let d = today(), n = 0; if (!s.has(d)) d = addD(d, -1); while (s.has(d)) { n++; d = addD(d, -1); } return n; }
function utrChart() {
  const g = PLAN.goal; if (!g) return ''; const pts = [g.from, ...g.steps], t = s => day(s).getTime(), a = t(g.from[0]), b = t(pts[pts.length - 1][0]), have = utrs().filter(u => u.date >= g.from[0]), all = [...pts.map(p => p[1]), ...have.map(u => +u.v)], lo = Math.floor(Math.min(...all) * 2) / 2, hi = Math.ceil(Math.max(...all) * 2) / 2;
  const X = s => 30 + Math.max(0, Math.min(1, (t(s) - a) / (b - a))) * 270, Y = v => 122 - (v - lo) / (hi - lo || 1) * 104, line = l => l.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
  const real = [g.from, ...have.map(u => [u.date, +u.v])], ticks = []; for (let v = lo; v <= hi + .01; v += .5) ticks.push(v);
  return `<svg viewBox="0 0 316 144" style="width:100%;display:block" role="img" aria-label="UTR-Verlauf mit Ziel ${val(pts[pts.length - 1][1])}"><g font-size="10" fill="var(--ink2)">${ticks.map(v => `<line x1="30" x2="300" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--sep)" stroke-width=".7"/><text x="24" y="${Y(v) + 3.5}" text-anchor="end">${val(v)}</text>`).join('')}${['01', '04', '07', '10'].map(m => `<text x="${X(YEAR() + '-' + m + '-01')}" y="140">${MO[+m - 1].slice(0, 3)}</text>`).join('')}</g><path d="${line(pts)}" fill="none" stroke="var(--ink3)" stroke-width="1.6" stroke-dasharray="4 4"/><path d="${line(real)}" fill="none" stroke="var(--tint)" stroke-width="2.4" stroke-linejoin="round"/>${real.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.6" fill="var(--tint)"/>`).join('')}</svg>`;
}
function vStand() {
  const h = head('Fortschritt') + segBar('stand', { ueber: 'Überblick', log: 'Tagebuch', tests: 'Werte', video: 'Videos' });
  return h + { ueber: vUeber, log: vLog, tests: vTests, video: vVideo }[segs.stand]();
}
function weekBars() {
  const m = monday(today()), W = Array.from({ length: 10 }, (_, n) => { const a = addD(m, -7 * (9 - n)), z = stats(a, addD(a, 6)); return { a, t: z.tennis, o: Math.max(0, z.h - z.tennis) }; }), mx = Math.max(4, ...W.map(w => w.t + w.o));
  return `<svg viewBox="0 0 320 116" style="width:100%;display:block" role="img" aria-label="Stunden pro Woche, Tennis und Rest">${W.map((w, i) => { const x = 4 + i * 32, h = v => v / mx * 78, t = h(w.t), o = h(w.o), sum = w.t + w.o; return `<rect x="${x}" y="${96 - t}" width="22" height="${t}" rx="${Math.min(4, t / 2)}" fill="var(--tint)"/>${o ? `<rect x="${x}" y="${96 - t - o - (t ? 2 : 0)}" width="22" height="${o}" rx="${Math.min(4, o / 2)}" fill="var(--ink3)"/>` : ''}${sum ? `<text x="${x + 11}" y="${88 - t - o - 3}" text-anchor="middle" font-size="10" fill="var(--ink2)">${val(sum, 0)}</text>` : `<rect x="${x}" y="95" width="22" height="1.500" fill="var(--sep)"/>`}<text x="${x + 11}" y="111" text-anchor="middle" font-size="9.500" fill="var(--ink2)">${day(w.a).getDate()}.${day(w.a).getMonth() + 1}.</text>`; }).join('')}</svg>`;
}
// ---------- Werte, die das Team braucht ----------
const baseOf = b => { const l = [...(raw.base?.[b.id] || [])].sort((x, y) => x.date.localeCompare(y.date)); return b.seed && !l.length ? [{ date: b.seed[0], v: b.seed[1], alt: true }] : l; };
const baseSkip = id => (raw.baseSkip?.[id] || '') > today(), baseMiss = all => (PLAN.base || []).filter(b => !baseOf(b).length && (all || !baseSkip(b.id)));
function skipBase(id) { saveMain({ baseSkip: { [id]: addD(today(), 28) } }); sheets.length ? closeS() : render(); toast('Kommt in vier Wochen wieder'); }
const baseTxt = (b, x) => `${val(x.v, 1)}${b.u ? ' ' + b.u : ''}`;
function vBase() {
  const L = PLAN.base || []; if (!L.length) return ''; const miss = baseMiss(), have = L.filter(b => baseOf(b).length), later = L.filter(b => !baseOf(b).length && baseSkip(b.id));
  return `${miss.length ? `<h2 style="margin-top:6px">Das brauchen wir von dir</h2><div class="card">${miss.map(b => `<button class="row chev" style="--inset:16px" onclick="openS(()=>shBase('${b.id}'))"><span class="g"><span class="t" style="display:block">${esc(b.n)}</span><span class="s">${esc(b.why)}</span></span></button>`).join('')}</div>` : ''}${have.length ? `<h2>Deine Werte</h2><div class="card">${have.map(b => { const l = baseOf(b), x = l[l.length - 1]; return `<button class="row chev" style="--inset:16px" onclick="openS(()=>shBase('${b.id}'))"><span class="g"><span class="t" style="display:block">${esc(b.n)}</span><span class="s">${x.alt ? 'Aus deinen Notizen, bitte bestätigen' : short(x.date)}</span></span><b class="num">${esc(baseTxt(b, x))}</b></button>`; }).join('')}</div>` : ''}${later.length ? `<h2>Später</h2><div class="card">${later.map(b => `<button class="row chev" style="--inset:16px" onclick="openS(()=>shBase('${b.id}'))"><span class="g t">${esc(b.n)}</span></button>`).join('')}</div>` : ''}<h2>Tests</h2>`;
}
function shBase(id) {
  const b = PLAN.base.find(x => x.id === id), l = baseOf(b).reverse();
  return { title: 'Wert', html: `<h1>${esc(b.n)}</h1><p class="sub" style="margin:2px 4px 14px">${esc(b.why)} ${esc(b.how)}</p><div class="stack"><div><label for="bv">Neuer Wert${b.u ? ` in ${esc(b.u)}` : ''}</label><input id="bv" inputmode="decimal" placeholder="${l[0] ? val(l[0].v) : ''}"></div><button class="btn" onclick="saveBase('${id}')">Speichern</button>${l.length || baseSkip(id) ? '' : `<button class="btn soft" onclick="skipBase('${id}')">Weiß ich noch nicht, überspringen</button>`}${l.length ? `<div class="card">${l.map((x, i) => `<div class="row" style="--inset:16px"><span class="g"><span class="t">${esc(baseTxt(b, x))}</span> <span class="s">${x.alt ? 'aus deinen Notizen' : short(x.date)}</span></span>${x.alt ? '' : `<button class="small" style="min-height:40px;color:var(--red)" onclick="delBase('${id}',${l.length - 1 - i})">Löschen</button>`}</div>`).join('')}</div>` : ''}</div>` };
}
function saveBase(id) { let t = $('bv').value.trim().replace(',', '.'); const m = t.match(/^(\d+):(\d\d)$/); const v = m ? +m[1] + m[2] / 60 : +t; if (!t || !(v >= 0)) return toast('Bitte eine Zahl eintragen'); const l = (raw.base?.[id] || []).filter(x => x.date !== today()); saveMain({ base: { [id]: [...l, { date: today(), v }] } }); closeS(); toast('Gespeichert'); }
function delBase(id, i) { const l = [...raw.base[id]].sort((x, y) => x.date.localeCompare(y.date)); l.splice(i, 1); saveMain({ base: { [id]: l } }); drawSheets(); }
const shFuel = () => ({ title: 'Essen', html: `<h1 style="margin-bottom:12px">Essen und Supplemente</h1><div class="stack">${PLAN.fuel.map(f => `<div class="card pad"><h3>${esc(f.n)}</h3><p class="small" style="margin-bottom:4px">${esc(f.s)}</p><p>${esc(f.t)}</p></div>`).join('')}<p class="small" style="padding:0 4px">Allgemeine Empfehlungen, kein Ersatz für ärztlichen Rat.</p></div>` });
function addUtr() { const v = parseFloat((prompt('Dein UTR heute, zum Beispiel 9,2') || '').replace(',', '.')); if (!(v > 1 && v < 17)) return; saveMain({ utr: [...utrs().filter(u => u.date !== today()), { date: today(), v }] }); render(); }
function shYear() {
  const y = YEAR(), tot = stats(y + '-01-01', y + '-12-31');
  return { title: `Rückblick ${y}`, html: `<div class="stack"><div class="stat"><div><b>${tot.n}</b><span class="small">Einheiten</span></div><div><b>${val(tot.tennis, 0)}</b><span class="small">Std. Tennis</span></div><div><b>${tot.w}:${tot.l}</b><span class="small">Matches</span></div><div><b>${tot.gym}</b><span class="small">Gym</span></div><div><b>${tot.mental}</b><span class="small">Mental</span></div><div><b>${val(tot.h, 0)}</b><span class="small">Std. gesamt</span></div></div>
    <div class="card">${MO.map((n, i) => { const ym = `${y}-${pad(i + 1)}`, s = stats(ym + '-01', ym + '-31'); return `<button class="row chev" style="--inset:16px;min-height:52px" onclick="openS(()=>shMonth('${ym}'))"><span class="g">${n}</span><span class="s num">${s.n ? `${units(s.n)}${s.w + s.l ? `, ${s.w}:${s.l}` : ''}` : ''}</span></button>`; }).join('')}</div></div>` };
}
const logRow = l => `<button class="row chev" style="align-items:flex-start" onclick="openS(()=>shLog('${l.id}'))">${icon(l.k)}<span class="g"><span class="t" style="display:block">${esc(l.title || 'Einheit')}${l.m?.score && !(l.title || '').includes(l.m.score) ? ` ${esc(l.m.score)}` : ''}</span><span class="s num" style="display:block">${short(l.date)}${l.q ? `, Note ${l.q} von 5` : ''}${l.rpe ? `, Härte ${l.rpe}` : ''}${l.foc ? `, Fokus ${l.foc}` : ''}</span>${l.aim ? `<span class="s" style="display:block">Ziel: ${esc(l.aim)}</span>` : ''}${[['Gut', 1, l.good], ['Nicht gut', -1, l.bad]].map(([n, v, t]) => { const x = [tagNames(l, v).join(', '), t].filter(Boolean).join('. '); return x ? `<span class="s" style="display:block">${n}: ${esc(x)}</span>` : ''; }).join('')}${l.k === 'mental' && answers(l).length ? `<span class="s" style="display:block">${esc((x => x.length > 90 ? x.slice(0, 90) + '…' : x)(answers(l).map(x => x[1]).join('. ')))}</span>` : ''}</span></button>`;
function shMonth(ym) { const l = allLogs().filter(x => x.date.startsWith(ym)), pickF = k => l.filter(x => x[k]).map(x => `<li>${esc(x[k])}<div class="small">${short(x.date)}</div></li>`).join(''); return { title: MO[+ym.slice(5) - 1], html: l.length ? `${[['good', 'Was gut war'], ['bad', 'Was nicht gut war']].map(([k, n]) => pickF(k) ? `<h2>${n}</h2><div class="card"><ul class="rules">${pickF(k)}</ul></div>` : '').join('')}<h2>Alle Einheiten</h2><div class="card">${l.map(logRow).join('')}</div>` : '<p class="empty">Noch keine Einträge.</p>' }; }
let logQ = '', logK = '', logMax = 40;
function vLog() {
  const q = logQ.toLowerCase(), l = allLogs().filter(x => (!logK || x.k === logK) && (!q || [x.title, x.aim, x.did, x.good, x.bad, x.next, ...Object.values(x.a || {}), x.m?.opp, x.m?.score].join(' ').toLowerCase().includes(q)));
  return `<div class="stack"><input id="q" type="search" placeholder="Suchen" aria-label="Tagebuch durchsuchen" value="${esc(logQ)}" oninput="logQ=this.value;exRedraw()"><div class="pills">${Object.entries({ '': 'Alle', ...KIND }).filter(([k]) => k !== 'rest').map(([k, n]) => `<button class="pill ${logK === k ? 'on' : ''}" onclick="logK='${k}';render()">${n}</button>`).join('')}</div>
    ${l.length ? `<div class="card">${l.slice(0, logMax).map(logRow).join('')}</div>` : '<p class="empty">Noch nichts eingetragen.</p>'}${l.length > logMax ? '<button class="btn soft" onclick="logMax+=60;render()">Mehr</button>' : ''}</div>`;
}
function shLog(id) {
  const l = LOGS[id]; if (!l) return null; const ex = Object.entries(l.ex || {}).filter(([, s]) => s.length);
  return { title: KIND[l.k] || 'Eintrag', html: `<h1>${esc(l.title)}</h1><p class="sub" style="margin:0 4px 14px">${nice(l.date)}</p><div class="stack">${l.aim ? `<div class="card pad"><p class="small">Ziel</p><p>${esc(l.aim)}</p></div>` : ''}${l.k === 'match' ? matchFields(id, l.date, l, { opp: '' }) : ''}${answers(l).length ? `<div class="card"><ul class="rules">${answers(l).map(([n, v]) => `<li><div class="small">${esc(n)}</div><div style="white-space:pre-wrap">${esc(v)}</div></li>`).join('')}</ul></div>` : ''}${rateBar(id, l.date, l, l.k)}${l.k === 'mental' ? mindFields(id, l.date, l) : logFields(id, l.date, l)}${ex.length ? `<div class="card"><ul class="rules">${ex.map(([e, s]) => `<li><b>${esc(EX[e]?.name || e)}</b><div class="s sub">${s.map(setTxt).join(', ')}</div></li>`).join('')}</ul></div>` : ''}<button class="btn red" onclick="if(confirm('Eintrag löschen?')){saveLog('${id}','${l.date}',{off:true});closeS()}">Eintrag löschen</button></div>` };
}

// ---------- Tests ----------
const tests = () => raw.tests || [];
const zt = (t, r) => { let n = 0, i = 0, z = 0; t.zones.forEach((q, k) => { const v = (r.z || [])[k] || {}; n += +q.n; i += +v.in || 0; z += +v.ziel || 0; }); return { ziel: n ? Math.round(z / n * 100) : 0, in: n ? Math.round(i / n * 100) : 0 }; };
const res = t => [...(t.results || [])].sort((a, b) => a.date.localeCompare(b.date));
const resTxt = (t, r) => !r ? 'Noch kein Wert' : t.kind === 'zones' ? `${zt(t, r).ziel} % im Ziel, ${zt(t, r).in} % im Feld` : t.metrics.map((m, i) => r.v?.[i] != null ? `${m.name}: ${val(r.v[i])}` : '').filter(Boolean).join(', ');
function vTests() {
  const prs = Object.keys(EX).map(id => [id, best(id)]).filter(x => x[1]?.w).sort((a, b) => b[1].date.localeCompare(a[1].date)).slice(0, 8);
  return vBase() + `<div class="card">${tests().map(t => `<button class="row chev" style="--inset:16px" onclick="openS(()=>shTest('${t.id}'))"><span class="g"><span class="t" style="display:block">${esc(t.name)}</span><span class="s">${esc(resTxt(t, res(t).slice(-1)[0]))}</span></span></button>`).join('')}</div>` + (prs.length ? `<h2>Bestwerte im Gym</h2><div class="card">${prs.map(([id, b]) => `<button class="row chev" style="--inset:16px" onclick="openS(()=>shEx('${id}'))"><span class="g"><span class="t" style="display:block">${esc(EX[id].name)}</span><span class="s">${short(b.date)}</span></span><b class="num">${setTxt(b)}</b></button>`).join('')}</div>` : '') + (PLAN.fuel ? '<div class="card" style="margin-top:12px"><button class="row chev" onclick="openS(shFuel)"><span class="g t">Essen und Supplemente</span></button></div>' : '');
}
function shTest(id) {
  const t = tests().find(x => x.id === id); if (!t) return null; const r = res(t).reverse();
  return { title: 'Test', html: `<h1>${esc(t.name)}</h1><div class="stack" style="margin-top:12px">${t.protocol?.length ? `<div class="card"><ul class="rules">${t.protocol.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
    ${t.kind === 'zones' ? `<button class="btn" onclick="startLive('${id}')">Test starten</button>` : `${t.metrics.map((m, i) => `<div><label for="tv${i}">${esc(m.name)}</label><input id="tv${i}" inputmode="decimal" placeholder="${r[0]?.v?.[i] ?? ''}"></div>`).join('')}<button class="btn" onclick="saveValues('${id}')">Speichern</button>`}
    ${r.length ? `<h2>Ergebnisse</h2><div class="card">${r.map(x => `<div class="row" style="--inset:16px"><span class="g"><span class="t" style="display:block">${esc(resTxt(t, x))}</span><span class="s">${short(x.date)}</span></span><button class="small" style="min-height:40px;color:var(--red)" onclick="delResult('${id}','${x.id}')">Löschen</button></div>`).join('')}</div>` : ''}</div>` };
}
const addResult = (id, r) => saveMain({ tests: tests().map(t => t.id === id ? { ...t, results: [...(t.results || []), { id: nid('r'), date: today(), ...r }] } : t) });
function saveValues(id) { const t = tests().find(x => x.id === id), v = t.metrics.map((m, i) => { const s = $('tv' + i).value.trim().replace(',', '.'); return s === '' || isNaN(+s) ? null : +s; }); if (v.every(x => x === null)) return toast('Bitte einen Wert eintragen'); addResult(id, { v }); drawSheets(); toast('Gespeichert'); }
function delResult(id, rid) { if (!confirm('Ergebnis löschen?')) return; saveMain({ tests: tests().map(t => t.id === id ? { ...t, results: t.results.filter(r => r.id !== rid) } : t) }); drawSheets(); }
let live = null;
function startLive(id) { live = { id, hits: [] }; openS(shLive); }
function shLive() {
  const t = tests().find(x => x.id === live?.id); if (!t) return null; let k = live.hits.length, z = 0; while (z < t.zones.length && k >= +t.zones[z].n) k -= +t.zones[z++].n;
  const all = live.hits, total = t.zones.reduce((s, q) => s + +q.n, 0), undo = all.length ? '<button class="btn soft" onclick="live.hits.pop();drawSheets()">Letzten Ball zurück</button>' : '';
  if (z >= t.zones.length) return { title: t.name, html: `<div class="flash"><p>${Math.round(all.filter(h => h === 2).length / total * 100)} % im Ziel</p><span class="sub">${Math.round(all.filter(Boolean).length / total * 100)} % im Feld</span></div><div class="stack"><button class="btn" onclick="saveLive()">Speichern</button>${undo}</div>` };
  return { title: t.name, html: `<div style="text-align:center;padding-top:20px"><p class="sub">${esc(t.zones[z].name)}</p><h1 class="num" style="font-size:44px">${k + 1} von ${t.zones[z].n}</h1></div><div class="live"><button class="f" onclick="hit(0)">Fehler</button><button onclick="hit(1)">Im Feld</button><button class="z" onclick="hit(2)">Ziel</button></div>${undo}` };
}
function hit(v) { live.hits.push(v); navigator.vibrate?.(15); drawSheets(); }
function saveLive() { const t = tests().find(x => x.id === live.id); let p = 0; addResult(live.id, { z: t.zones.map(q => { const h = live.hits.slice(p, p += +q.n); return { in: h.filter(Boolean).length, ziel: h.filter(x => x === 2).length }; }) }); live = null; closeS(); toast('Test gespeichert'); }

// ---------- Videos ----------
const analyses = () => { let c = []; try { c = JSON.parse(raw.analysesJson || '[]'); } catch (e) { } return [...c, ...(PLAN.analyses || [])].sort((a, b) => b.date.localeCompare(a.date)); };
function vVideo() {
  const v = raw.videos || [];
  return `<button class="btn" style="margin-bottom:12px" onclick="openS(shFilm)">Video analysieren</button><div class="card">${filmsOpen().map(f => `<button class="row chev" style="--inset:16px" onclick="openS(()=>shFilmed('${f.id}'))"><span class="g"><span class="t" style="display:block">${SHOT[f.k]?.[0] || 'Video'}</span><span class="s">Wartet auf die Analyse, ${short(f.date)}</span></span></button>`).join('')}${analyses().map(a => `<button class="row chev" style="--inset:16px" onclick="openS(()=>shAna('${esc(a.id)}'))"><span class="g"><span class="t" style="display:block">${esc(a.title)}</span><span class="s">Analyse, ${short(a.date)}</span></span></button>`).join('') || (filmsOpen().length ? '' : '<p class="empty">Noch keine Analyse.</p>')}</div>
    ${svLogs().length ? `<h2>SwingVision</h2><div class="card">${svLogs().map(l => `<button class="row chev" style="--inset:16px" onclick="openItem('${l.date}','${l.id}')"><span class="g"><span class="t" style="display:block">${esc(l.title || 'Match')}</span><span class="s num">${short(l.date)}${l.sv.fs !== undefined ? `, 1. Aufschlag ${l.sv.fs} %` : ''}</span></span></button>`).join('')}</div>` : ''}
    <h2>Meine Videos</h2><div class="stack"><button class="btn soft" onclick="addVideo()">Video-Link hinzufügen</button>${v.length ? `<div class="card">${v.map(x => `<div class="row" style="--inset:16px"><a class="g" style="color:inherit;text-decoration:none" href="${/^https?:/.test(x.url) ? esc(x.url) : '#'}" target="_blank" rel="noopener"><span class="t" style="display:block">${esc(x.note || 'Video')}</span><span class="s">${short(x.date)}</span></a><button class="small" style="min-height:40px;color:var(--red)" onclick="if(confirm('Link löschen?')){saveMain({videos:raw.videos.filter(y=>y.id!=='${x.id}')});render()}">Löschen</button></div>`).join('')}</div>` : ''}
    </div>`;
}
function addVideo() { const url = (prompt('Link, zum Beispiel aus Fotos, Teilen, iCloud-Link kopieren') || '').trim(); if (!url) return; if (!/^https?:\/\//.test(url)) return toast('Das ist kein Link'); saveMain({ videos: [{ id: nid('v'), date: today(), url, note: prompt('Was sieht man?') || '' }, ...(raw.videos || [])] }); render(); }
const anaSrc = k => k && (PLAN.photos?.[k] || photos[k]?.img);
const anaPic = k => anaSrc(k) ? `<button class="card" style="display:block;width:100%;padding:0" aria-label="Bild groß ansehen" onclick="openS(()=>anaBig('${esc(k)}'))"><img src="${anaSrc(k)}" alt="Bilder aus dem Video, der Reihe nach" style="width:100%;display:block"></button>` : '';
const anaBig = k => ({ title: 'Bild', html: `<div style="overflow:auto;margin:0 -16px"><img src="${anaSrc(k)}" alt="Bilder aus dem Video, groß" style="width:230%;max-width:none;display:block"></div>` });
// Messwerte [Name, Wert, Einheit, Ziel, 'low' | 'high' | '']: gleicher Name in einer älteren Analyse ergibt den Vergleich
function anaVals(a) {
  if (!Array.isArray(a.m) || !a.m.length) return ''; const older = analyses().filter(x => x.id !== a.id && x.date <= a.date && Array.isArray(x.m)), prev = older.find(x => x.m.some(y => a.m.some(z => z[0] === y[0])));
  return `<h2>Gemessen</h2><div class="card">${a.m.map(([n, v, u, z, b]) => { const o = prev?.m.find(y => y[0] === n), d = o ? Math.round((v - o[1]) * 100) / 100 : 0, up = d && b ? (b === 'low' ? d < 0 : d > 0) : null; return `<div class="row" style="--inset:16px"><span class="g"><span class="t" style="display:block">${esc(n)}</span><span class="s">${o ? `Vorher ${val(o[1], 2)}${d ? up === null ? '' : up ? ', besser' : ', noch nicht besser' : ', gleich'}` : esc(z || '')}${o && z ? `. ${esc(z)}` : ''}</span></span><b>${val(v, 2)}${u === '°' ? '' : ' '}${esc(u || '')}</b></div>`; }).join('')}</div>${prev ? `<div class="stack" style="margin-top:12px"><button class="btn soft" onclick="openS(()=>shAna('${esc(prev.id)}'))">Vorher ansehen, ${short(prev.date)}</button></div>` : ''}`;
}
function shAna(id) { const a = analyses().find(x => x.id === id); if (!a) return null; return { title: 'Analyse', html: `<h1>${esc(a.title)}</h1><p class="sub" style="margin:0 4px 14px">${nice(a.date)}${a.view ? `, ${esc(a.view)}` : ''}</p><div class="stack">${[a.img, a.img2].map(anaPic).join('')}</div>${anaVals(a)}<h2>Das ist gut</h2><div class="card"><ul class="rules">${(a.good || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><h2>Das bringt am meisten</h2><div class="card">${(a.fix || []).map((f, i) => { const [t, d, e] = Array.isArray(f) ? f : [f.t, f.d, f.e]; return `<div class="row" style="--inset:44px;align-items:flex-start"><b class="num">${i + 1}</b><div class="g"><div class="t">${esc(t)}</div><div class="s">${esc(d)}</div>${EX[e] ? `<button class="link" onclick="openS(()=>shEx('${e}'))">Übung: ${esc(EX[e].name)}</button>` : ''}</div></div>`; }).join('')}</div>${a.next ? `<h2>Nächster Schritt</h2><div class="card pad">${esc(a.next)}</div>` : ''}` }; }

// ---------- Coach ----------
let coachUnsub = null, pushT = null; const ok = () => ready.main && ready.m && PLAN;
const cref = () => raw.coachToken ? db.collection('coach').doc(raw.coachToken) : null;
function shCoach() {
  return { title: 'Trainerteam', html: `<div class="stack"><a class="btn" ${chatAttr()}>Im Chat schreiben</a>${chatApp() ? `<a class="btn soft" href="${esc(chatWeb())}" target="_blank" rel="noopener">Im Browser öffnen</a>` : ''}${(raw.coachMsgs || []).slice(0, 7).map(m => `<div class="card pad"><p class="small">${short(m.date)}</p>${m.focus ? `<h3>${esc(m.focus)}</h3>` : ''}<p style="white-space:pre-wrap">${esc(m.message)}</p></div>`).join('') || '<p class="empty">Die erste Nachricht kommt morgen früh.</p>'}
    <div><label for="cn">Nachricht an das Team</label><textarea id="cn" rows="2" placeholder="Was soll das Team wissen?" oninput="grow(this)"></textarea></div><button class="btn" onclick="sendNote()">Senden</button><p class="small" style="padding:0 4px">Wird beim nächsten Morgen-Check gelesen.</p></div>` };
}
function sendNote() { const t = $('cn').value.trim(); if (!t) return; $('cn').value = ''; saveMain({ coachNotes: [{ date: today(), text: t }, ...(raw.coachNotes || [])].slice(0, 30) }); toast('Gesendet'); drawSheets(); }
function coachStart() { if (coachUnsub || !raw.coachToken) return; coachUnsub = cref().onSnapshot(s => onOut(s.data()?.out), e => console.warn('Coach', e)); coachPush(true); }
const onOut = o => { if (o && ok()) try { applyCoach(JSON.parse(o)); } catch (e) { console.warn('Coach-Antwort', e); } };
const coachPull = () => { if (raw.coachToken && ok()) cref().get({ source: 'server' }).then(s => onOut(s.data()?.out)).catch(() => { }); };
function coachPush(now) { if (!raw.coachToken || !ok()) return; clearTimeout(pushT); pushT = setTimeout(() => cref()?.set({ snap: JSON.stringify(snap()), updatedAt: new Date().toISOString() }, { merge: true }).catch(e => console.warn('Coach', e)), now ? 600 : 8000); }
function snap() {
  const T = today(), days = {}, from = addD(T, -21); for (let n = -7; n <= 10; n++) { const d = addD(T, n); days[d] = items(d).map(it => { const s = info(it, d); return { i: it.i, t: it.t, s: it.s, title: s.n, k: s.k, dur: s.d, ...(it.n ? { n: it.n } : {}), done: !!LOGS[it.i]?.done, ...(it.f ? { f: it.f } : {}), ...(it.x || tplX(it.s) ? { x: s.x.map(x => x.e) } : {}) }; }); }
  const well = {}; for (let n = -14; n <= 0; n++) { const d = addD(T, n), w = months[d.slice(0, 7)]?.well?.[d]; if (w) { const { undo, ...x } = w; well[d] = { ...x, ready: wellOf(d) ? ready4(w, d)[3] : null, ...(undo ? { adapted: true } : {}) }; } }
  const catalog = { sessions: Object.fromEntries(Object.entries(PLAN.sessions).map(([id, s]) => [id, `${s.n} (${KIND[s.k]}, ${s.d} min)`])), exercises: Object.fromEntries(Object.values(EX).map(e => [e.id, e.name])) };
  return { v: 2, catalog, player: PLAN.player, goal: PLAN.goal, generated: new Date().toISOString(), today: T, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, phase: phaseOf(T) || null, days, logs: allLogs().filter(l => l.date >= from).map(({ a, ...l }) => a ? { ...l, answers: answers({ ...l, a }) .map(([f, t]) => `${f}: ${t}`) } : l), wellness: well, healthSample: raw.healthSample || '', healthMsg: raw.healthMsg || '', health: Object.fromEntries(Array.from({ length: 21 }, (_, n) => addD(T, -n)).map(d => [d, hpOf(d)]).filter(x => x[1])), values: Object.fromEntries((PLAN.base || []).map(b => [b.n + (b.u ? ` (${b.u})` : ''), !baseOf(b).length && baseSkip(b.id) ? ['übersprungen bis ' + raw.baseSkip[b.id]] : baseOf(b).slice(-3).map(x => `${x.date}: ${x.v}`)])), focusTools: (raw.mind || []).slice(-12), matches: Object.values(PLAN.matches).filter(m => m.date >= T).slice(0, 5), gameplans: { A: gp('A'), B: gp('B'), C: gp('C') }, scout: raw.scout || {}, utr: utrs(), year: stats(YEAR() + '-01-01', T),
    learnings: learnings().map(({ id, text, cat, n, pinned, date, box }) => ({ id, text, cat, n: n || 1, pinned: !!pinned, date, box: box ?? null })), rules: Object.fromEntries(CATS.map(c => [c.k, rulesOf(c.k)])), checklist: (raw.checklist || []).map(c => c.text),
    tests: tests().map(t => ({ name: t.name, last: res(t).slice(-3).map(r => ({ date: r.date, text: resTxt(t, r) })) })), analyses: analyses().slice(0, 3).map(a => ({ id: a.id, date: a.date, title: a.title, ...(a.m ? { m: a.m.map(x => `${x[0]}: ${x[1]} ${x[2] || ''}`.trim()) } : {}) })), openFilms: filmsOpen().slice(0, 5), improvements: wins().slice(0, 12), nextSteps: nextSteps().map(o => ({ what: o.t, ex: o.e.id, planned: o.at?.in ? o.at.d : null })), notesToCoach: (raw.coachNotes || []).slice(0, 15), applied: (raw.coachApplied || []).slice(-5) };
}
// Jede Antwort genau einmal, alles in einem Schreibvorgang. Vergangenes und Erledigtes bleibt unangetastet.
function applyCoach(out) {
  const applied = raw.coachApplied || []; if (!out?.id || applied.includes(out.id)) return;
  const L = clone(learnings()), F = {}, M = {}, X = [], D = {}, T = today(), byId = id => L.find(l => l.id === id), get = d => D[d] = D[d] || items(d), isD = d => /^\d{4}-\d\d-\d\d$/.test(d || '');
  const good = o => { if (!PLAN.sessions[o.s]) return null; const r = { i: nid(T), t: /^\d\d:\d\d$/.test(o.t) ? o.t : '12:00', s: o.s }; if (o.n) r.n = String(o.n); if (+o.d) r.d = +o.d; if (o.cue) r.o = { cue: String(o.cue) }; if (Array.isArray(o.x)) r.x = o.x.map(x => typeof x === 'string' ? { e: x } : { e: x.e, ...(x.t ? { t: x.t } : {}), ...(x.h ? { h: x.h } : {}) }).filter(x => EX[x.e]); return r; };
  for (const a of out.actions || []) try {
    switch (a.type) {
      case 'mergeLearnings': { const k = byId(a.keep); if (!k) break; (a.remove || []).forEach(id => { const i = L.findIndex(l => l.id === id); if (i >= 0 && id !== a.keep) { k.n = (k.n || 1) + (L[i].n || 1); if (L[i].pinned) k.pinned = true; L.splice(i, 1); } }); if (a.text) { k.text = a.text; k.key = normKey(a.text); } break; }
      case 'editLearning': { const l = byId(a.id); if (!l) break; if (a.text) { l.text = a.text; l.key = normKey(a.text); } if (CAT[a.cat]) l.cat = a.cat; if (typeof a.pinned === 'boolean') l.pinned = a.pinned; break; }
      case 'addLearning': if (a.text && !findSimilar(a.text, a.cat, L)) L.unshift({ id: nid('l'), text: a.text, cat: CAT[a.cat] ? a.cat : 'allgemein', date: T, source: 'coach', key: normKey(a.text), n: 1, ...(a.pinned ? { pinned: true } : {}) }); break;
      case 'setRules': if (CAT[a.cat] && Array.isArray(a.rules)) (F.rules2 = F.rules2 || {})[a.cat] = a.rules.map(String).slice(0, 5); break;
      case 'setDay': { if (!isD(a.date) || a.date < T || !Array.isArray(a.items)) break; const old = get(a.date), neu = a.items.map(o => { const e = old.find(x => x.i === o.i || (!o.i && x.s === o.s)); const g = good({ ...(e || {}), ...o }); if (g && e) { g.i = e.i; for (const k of ['m', 'md', 'x', 'n', 'o', 'f']) if (!(k in g) && e[k]) g[k] = e[k]; } return g; }).filter(Boolean), keep = old.filter(x => (LOGS[x.i]?.done || x.s === 'match') && !neu.some(y => y.i === x.i)); if (neu.length || !a.items.length) D[a.date] = [...neu, ...keep]; break; }
      case 'addItem': { const g = isD(a.date) && a.date >= T && good(a); if (g) get(a.date).push(g); break; }
      case 'removeItem': if (isD(a.date) && !LOGS[a.i]?.done) D[a.date] = get(a.date).filter(x => x.i !== a.i); break;
      case 'setExercises': { const it = isD(a.date) && a.date >= T && !LOGS[a.i]?.done && get(a.date).find(x => x.i === a.i), x = (a.x || []).filter(e => EX[e]).map(e => ({ e })); if (it && x.length) it.x = x; break; }
      case 'moveItem': { const it = get(a.date).find(x => x.i === a.i); if (!it || LOGS[a.i]?.done || !isD(a.to) || a.to < T) break; if (/^\d\d:\d\d$/.test(a.t)) it.t = a.t; if (it.s === 'match' && !it.m && !it.md) it.md = a.date; if (a.to !== a.date) { D[a.date] = D[a.date].filter(x => x !== it); get(a.to).push(it); } break; }
      case 'log': { if (!isD(a.date)) break; const id = a.i || nid('log'), old = LOGS[id], it = find(a.date, id), s = it ? info(it, a.date) : {}, e = {}; for (const k of ['did', 'good', 'bad', 'next']) if (a[k] && !old?.[k]) e[k] = String(a[k]); const ym = (old?.ym || a.date.slice(0, 7)); ((M[ym] = M[ym] || {}).logs = M[ym].logs || {})[id] = { ...(old ? strip(old) : { date: a.date, t: it?.t || '', sid: it?.s || '', k: a.k || s.k || 'other', title: a.title || s.n || 'Einheit', dur: +a.dur || s.d || 0 }), done: true, ...(+a.rpe && !old?.rpe ? { rpe: +a.rpe } : {}), ...e, ...(a.m ? { m: { ...a.m, ...(old?.m || {}) } } : {}), at: new Date().toISOString() }; break; }
      case 'addExercise': if (/^[a-z0-9_]{3,40}$/.test(a.id) && !EX[a.id] && a.name) { const e = { name: a.name, group: PLAN.groups[a.group] ? a.group : 'power', scheme: a.scheme || '', cue: a.cue || '', ...(a.src ? { src: a.src } : {}), ...(a.yt ? { yt: a.yt } : {}), own: true }; EX[a.id] = { id: a.id, ...e }; X.push([a.id, e]); } break;
      case 'setGameplan': if (/^[ABC]$/.test(a.k)) (F.gp = F.gp || {})[a.k] = { ...(a.n ? { n: a.n } : {}), ...(a.when ? { when: a.when } : {}), ...(Array.isArray(a.r) ? { r: a.r.slice(0, 4) } : {}) }; break;
      case 'addAnalysis': if (a.analysis?.id && a.analysis.title) { const pic = a.analysis.pic; delete a.analysis.pic; if (/^data:image\/(jpeg|webp|png);base64,/.test(pic || '') && pic.length < 700000) { const pid = 'ana_' + a.analysis.id; photos[pid] = { img: pic }; X.push([pid, { img: pic }]); if (photos[a.analysis.id]?.img) a.analysis.img2 = a.analysis.id; a.analysis.img = pid; } let c = []; try { c = JSON.parse(raw.analysesJson || '[]'); } catch (e) { } F.analysesJson = JSON.stringify([{ date: T, ...(photos[a.analysis.id]?.img ? { img: a.analysis.id } : {}), ...a.analysis }, ...c.filter(x => x.id !== a.analysis.id)].slice(0, 30)); } break;
    }
  } catch (e) { console.warn('Coach-Aktion übersprungen', a, e); }
  for (const d in D) { const ym = d.slice(0, 7); ((M[ym] = M[ym] || {}).days = M[ym].days || {})[d] = JSON.stringify(D[d].sort((x, y) => x.t.localeCompare(y.t))); }
  Object.assign(F, { learnings: L, coachApplied: [...applied, out.id].slice(-30), ...({ coachMsgs: [{ id: out.id, date: isD(out.date) ? out.date : T, message: String(out.message || ''), focus: String(out.focus || '') }, ...(raw.coachMsgs || []).filter(m => m.id !== out.id)].slice(0, 14) }), updatedAt: new Date().toISOString() });
  const b = db.batch(); b.set(root, clone(F), { merge: true }); for (const ym in M) b.set(root.collection('m').doc(ym), clone(M[ym]), { merge: true }); X.forEach(([id, e]) => b.set(root.collection('ex').doc(id), e, { merge: true }));
  for (const k in F) isObj(F[k]) && isObj(raw[k]) ? merge(raw[k], F[k]) : raw[k] = F[k]; for (const ym in M) merge(months[ym] = months[ym] || {}, clone(M[ym])); index();
  b.commit().then(() => { coachPush(true); if (F.analysesJson) filmPush(); }).catch(fail); refresh(); toast(F.analysesJson ? 'Deine Videoanalyse ist da' : 'Dein Trainerteam hat geschrieben');
}
const strip = ({ id, ym, ...l }) => l;

// ---------- Einstellungen ----------
function shSettings() {
  const u = auth?.currentUser, h = CFG.host || location.host;
  return { title: 'Einstellungen', html: `<div class="card"><button class="row chev" style="--inset:16px" onclick="openS(shCoach)"><span class="g">Nachrichten vom Trainerteam</span></button><button class="row chev" style="--inset:16px" onclick="openS(shHealth)"><span class="g">Apple Health</span><span class="s">${raw.healthCode ? 'An' : 'Aus'}</span></button><a class="row chev" style="--inset:16px;color:inherit;text-decoration:none" href="webcal://${h}/training.ics"><span class="g">Apple Kalender abonnieren</span></a></div>
    <p class="small" style="padding:8px 4px">Der Kalender zeigt den Grundplan. Was du in der App verschiebst, steht nur in der App.</p>
    <h2>Täglicher Check</h2><div class="stack">${raw.coachToken ? '<div class="card pad">Verbunden</div><button class="btn red" onclick="coachOff()">Trennen</button>' : '<input id="cc" placeholder="40-stelliger Code" aria-label="Coach-Code" autocapitalize="off" autocomplete="off"><button class="btn" onclick="coachOn()">Verbinden</button>'}</div>
    <h2>Apple Notizen</h2><div class="card pad sub">Dein Kurzbefehl funktioniert wie bisher. Er öffnet https://${h}/#inbox= mit deinem Text, und die Zeilen werden als Merksätze einsortiert.</div>
    <h2>Daten</h2><div class="stack"><button class="btn soft" onclick="backup()">Backup herunterladen</button><label class="btn soft" style="font-size:17px;color:var(--ink);margin:0;cursor:pointer">Backup ergänzen<input type="file" accept="application/json" hidden onchange="restore(this)"></label></div>
    <h2>Konto</h2><div class="stack"><p class="sub" style="padding:0 4px">${esc(u?.email || '')}</p><button class="btn red" onclick="if(confirm('Wirklich abmelden?')){auth.signOut()}">Abmelden</button></div>` };
}
function coachOn() { const v = $('cc').value.trim().toLowerCase(); if (!/^[a-f0-9]{40}$/.test(v)) return toast('Der Code hat 40 Zeichen'); saveMain({ coachToken: v }); coachStart(); drawSheets(); toast('Verbunden'); }
function coachOff() { if (!confirm('Verbindung trennen?')) return; coachUnsub?.(); coachUnsub = null; saveMain({ planKey: raw.planKey || raw.coachToken, coachToken: null }); drawSheets(); }
function backup() { const u = URL.createObjectURL(new Blob([JSON.stringify({ ...raw, coachToken: undefined, healthCode: undefined, planKey: undefined, months, ex: photos, exportedAt: new Date().toISOString() }, null, 1)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `matchmind-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
// Ergänzt nur, was fehlt. Überschreibt nichts.
async function restore(el) {
  try {
    const x = JSON.parse(await el.files[0].text()), f = {}, b = db.batch();
    for (const k of ['learnings', 'tests', 'videos', 'films', 'checklist', 'journal', 'notizen', 'trainingseinheiten', 'matches', 'sessions']) if (Array.isArray(x[k])) { const cur = raw[k] || [], ids = new Set(cur.map(y => y.id)), keys = new Set(cur.map(y => y.key).filter(Boolean)), add = x[k].filter(y => y.id ? !ids.has(y.id) && !keys.has(y.key) : !cur.length); if (add.length) f[k] = [...cur, ...add]; }
    for (const k of ['planLog', 'customSlots', 'scout', 'gp', 'rules2', 'tpl', 'base']) if (isObj(x[k])) f[k] = { ...x[k], ...(raw[k] || {}) }; if (x.utr && !raw.utr) f.utr = x.utr; if (x.mind && !raw.mind) f.mind = x.mind; if (x.analysesJson && !raw.analysesJson) f.analysesJson = x.analysesJson;
    b.set(root, { ...f, updatedAt: new Date().toISOString() }, { merge: true });
    for (const ym in x.months || {}) { const m = {}; for (const p of ['days', 'logs', 'well', 'hp']) for (const id in x.months[ym][p] || {}) if (months[ym]?.[p]?.[id] == null && x.months[ym][p][id] != null) (m[p] = m[p] || {})[id] = x.months[ym][p][id]; if (Object.keys(m).length) b.set(root.collection('m').doc(ym), m, { merge: true }); }
    for (const id in x.ex || {}) if (!photos[id]) b.set(root.collection('ex').doc(id), x.ex[id], { merge: true });
    await b.commit(); toast('Backup ergänzt');
  } catch (e) { console.error(e); toast('Diese Datei konnte nicht gelesen werden'); }
}

// ---------- Start ----------
let inbox = null;
if (location.hash.startsWith('#inbox=')) { try { inbox = decodeURIComponent(location.hash.slice(7)); } catch (e) { inbox = location.hash.slice(7); } try { sessionStorage.setItem('mm_inbox', inbox); } catch (e) { } history.replaceState(null, '', location.pathname); } else try { inbox = sessionStorage.getItem('mm_inbox'); } catch (e) { }
let setup = false;
function onReady() {
  if (!ok()) return; coachStart(); healthStart(); coachPull();
  if (setup) return; setup = true; const f = {};
  if (!raw.curatedV2) {
    const L = clone(learnings()), fresh = [], old = raw.rules || {}, add = (text, cat, source) => { const h = findSimilar(text, cat, fresh.concat(L)); if (h) h.n = (h.n || 1) + 1; else fresh.push({ id: nid('l'), text, cat, date: today(), source, key: normKey(text), n: 1 }); };
    PLAN.learn.forEach(x => add(x.text, x.cat, 'kern'));
    CATS.forEach(c => (old[c.k] || []).forEach(t => { if (!findSimilar(t, c.k, fresh.concat(L)) && !(PLAN.rules?.[c.k] || []).some(r => similar(r, t))) add(t, c.k, 'regel'); }));
    f.learnings = fresh.concat(L); f.curatedV2 = true;
  }
  const nw = PLAN.learnNew; if (nw && raw.learnV !== nw.v) { const L = f.learnings || clone(learnings()); nw.l.forEach(x => { if (!findSimilar(x.text, x.cat, L)) L.unshift({ id: nid('l'), text: x.text, cat: x.cat, date: today(), source: 'kern', key: normKey(x.text), n: 1 }); }); f.learnings = L; f.learnV = nw.v; }
  const have = new Set(tests().map(t => t.name)); if (!raw.testsV2) { f.tests = [...tests(), ...PRESET_TESTS.filter(p => !have.has(p.name)).map(p => ({ id: nid('t'), name: p.name, cat: p.cat, kind: p.kind, protocol: p.protocol || [], results: [], ...(p.zones ? { zones: p.zones.map(([name, n]) => ({ name, n })) } : {}), ...(p.metrics ? { metrics: p.metrics.map(([name, better]) => ({ name, better })) } : {}) }))]; f.testsV2 = true; }
  if (Object.keys(f).length) saveMain(f);
  if (inbox) { const t = inbox; inbox = null; try { sessionStorage.removeItem('mm_inbox'); } catch (e) { } const [a, b] = addTexts(t, null, 'notizen'); tab = 'kopf'; segs.kopf = 'saetze'; toast(a ? `${a} neu einsortiert${b ? `, ${b} zusammengeführt` : ''}` : 'Nichts Neues'); }
  render();
}
const msg = t => $('loginMsg').textContent = t, AERR = { 'auth/email-already-in-use': 'Diese E-Mail ist schon registriert.', 'auth/invalid-email': 'Ungültige E-Mail.', 'auth/weak-password': 'Mindestens 6 Zeichen.', 'auth/user-not-found': 'Kein Konto gefunden.', 'auth/wrong-password': 'Falsches Passwort.', 'auth/invalid-credential': 'E-Mail oder Passwort falsch.', 'auth/too-many-requests': 'Zu viele Versuche. Bitte kurz warten.', 'auth/missing-email': 'Bitte zuerst die E-Mail eintragen.' }, aerr = e => msg(AERR[e.code] || e.message);
const login = () => auth.signInWithEmailAndPassword($('em').value.trim(), $('pw').value).catch(aerr);
const register = () => auth.createUserWithEmailAndPassword($('em').value.trim(), $('pw').value).then(c => c.user.sendEmailVerification()).catch(aerr);
const loginGoogle = () => auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider()).catch(aerr);
const resetPw = () => auth.sendPasswordResetEmail($('em').value.trim()).then(() => msg('E-Mail ist unterwegs.')).catch(aerr);
async function loadPlan() {
  try { const p = await (await fetch('plan.json', { cache: 'no-cache' })).json(); if (p.enc) { enc = new Uint8Array(await (await fetch('plan.enc', { cache: 'no-cache' })).arrayBuffer()); return unlock(); } PLAN = p; } catch (e) { $('view').innerHTML = '<p class="empty">Der Plan konnte nicht geladen werden. Bitte neu laden.</p>'; return; }
  buildEx(); index(); render(); onReady();
}
// Verschlüsselter Plan: der Schlüssel liegt nur in deinem Konto
let enc = null, busy = false;
async function unlock() {
  if (!enc || PLAN || busy) return; const code = raw.planKey || raw.coachToken; if (!code) { if (ready.main) askCode(''); return; } busy = true;
  try {
    const k = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('matchmind:' + code)), 'AES-GCM', false, ['decrypt']);
    PLAN = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: enc.slice(0, 12) }, k, enc.slice(12))));
  } catch (e) { busy = false; return askCode('Der Code passt nicht zu diesem Plan.'); }
  busy = false; buildEx(); index(); render(); onReady();
}
function askCode(t) { if ($('kc')) return; $('view').innerHTML = `<div class="stack" style="padding-top:18vh"><h1>Code eingeben</h1><p class="sub">${t || 'Dein Plan ist geschützt. Der Code steht in deiner config.json unter coachCode.'}</p><input id="kc" placeholder="40 Zeichen" aria-label="Code" autocapitalize="off" autocomplete="off"><button class="btn" onclick="saveKey()">Öffnen</button></div>`; }
function saveKey() { const v = $('kc').value.trim().toLowerCase(); if (!/^[a-f0-9]{40}$/.test(v)) return toast('Der Code hat 40 Zeichen'); saveMain({ planKey: v, coachToken: v }); $('view').innerHTML = '<p class="empty">Lädt …</p>'; unlock(); }
function buildEx() { if (!PLAN) return; EX = Object.fromEntries(PLAN.exercises.map(e => [e.id, e])); for (const id in photos) if (photos[id].own) { EX[id] = { id, ...photos[id] }; if (!PLAN.groups[EX[id].group]) PLAN.groups[EX[id].group] = 'Eigene'; } }
let unsubs = [];
(function start() {
  $('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
  if ('serviceWorker' in navigator) {
    // Neue Version: offene App lädt sich selbst neu, aber nie mitten in einer Eingabe, oder Übung
    const sw = navigator.serviceWorker; let had = !!sw.controller, neu = false;
    const re = () => { if (neu && !typing() && !sheets.length && $('player').hidden) { neu = false; location.reload(); } };
    sw.addEventListener('controllerchange', () => { if (had) { neu = true; re(); } had = true; });
    sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) { r.update().catch(() => { }); re(); } })).catch(() => { });
  }
  if (typeof firebase === 'undefined' || !CFG.firebase?.projectId) { $('login').hidden = false; msg('Keine Verbindung. Bitte neu laden.'); return; }
  firebase.initializeApp(CFG.firebase); db = firebase.firestore(); db.enablePersistence({ synchronizeTabs: true }).catch(() => { }); auth = firebase.auth(); auth.getRedirectResult().catch(aerr); loadPlan();
  auth.onAuthStateChanged(u => {
    unsubs.forEach(f => f()); unsubs = []; coachUnsub?.(); coachUnsub = null; hpUnsub?.(); hpUnsub = null; ready = { main: false, m: false }; setup = false; raw = {}; months = {}; photos = {}; sheets = []; drawSheets(); $('login').hidden = !!u; if (!u) return;
    root = db.collection('journals').doc(u.uid); const bad = e => { console.error('Sync', e); if (e.code === 'permission-denied') toast('Bitte auch die Firestore-Regeln deployen'); };
    unsubs.push(root.onSnapshot({ includeMetadataChanges: true }, s => { raw = s.exists ? s.data() : {}; if (!s.metadata.fromCache) ready.main = true; index(); refresh(); onReady(); unlock(); }, bad),
      root.collection('m').onSnapshot({ includeMetadataChanges: true }, s => { months = {}; s.docs.forEach(d => months[d.id] = d.data()); if (!s.metadata.fromCache) ready.m = true; index(); refresh(); onReady(); }, bad),
      root.collection('ex').onSnapshot(s => { photos = {}; s.docs.forEach(d => photos[d.id] = d.data()); buildEx(); refresh(); }, bad));
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return flushAll(); if (view !== today()) { view = today(); weekOf = monday(view); refresh(); } coachPull(); });
})();
