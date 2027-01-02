/* Fortschritt: Anzeige im Cockpit-Stil. Zählt jede Verbesserung und macht den nächsten Schritt planbar. */
'use strict';
// ---------- Jede echte Verbesserung, automatisch gefunden ----------
function wins(from = YEAR() + '-01-01') {
  const out = [], run = (n, pts, low, f = v => val(v), go = '') => { let b = null; pts.filter(p => p.v != null && isFinite(p.v)).sort((x, y) => x.date.localeCompare(y.date)).forEach(p => { if (b && (low ? p.v < b.v : p.v > b.v) && p.date >= from) out.push({ date: p.date, n, a: f(b.v, b), b: f(p.v, p), go }); if (!b || (low ? p.v < b.v : p.v > b.v)) b = p; }); };
  (PLAN.base || []).filter(b => b.better).forEach(b => run(b.n, baseOf(b).map(x => ({ date: x.date, v: +x.v })), b.better === 'low', v => val(v) + (b.u ? ' ' + b.u : ''), `shBase('${b.id}')`));
  tests().forEach(t => t.kind === 'zones' ? run(t.name, (t.results || []).map(r => ({ date: r.date, v: zt(t, r).ziel })), false, v => v + ' % im Ziel', `shTest('${t.id}')`) : t.metrics?.forEach((m, i) => run(m.name, (t.results || []).map(r => ({ date: r.date, v: r.v?.[i] })), m.better === 'low', undefined, `shTest('${t.id}')`)));
  const ex = {}; (PLAN.seedpr || []).forEach(p => (ex[p.ex] = ex[p.ex] || []).push({ date: p.date, v: p.w * (1 + p.r / 30), w: p.w, r: p.r }));
  allLogs().forEach(l => Object.entries(l.ex || {}).forEach(([id, s]) => { const t = s.filter(x => +x.w || +x.r).map(x => ({ date: l.date, w: x.w, r: x.r, v: (+x.w || 0) * (1 + (+x.r || 0) / 30) || +x.r })).sort((a, b) => b.v - a.v)[0]; if (t) (ex[id] = ex[id] || []).push(t); }));
  for (const id in ex) if (EX[id]) { const w = ex[id].some(p => +p.w); run(EX[id].name, ex[id].filter(p => !w || +p.w), false, (v, p) => setTxt(p), `shEx('${id}')`); } // Gewicht nur mit Gewicht vergleichen
  run('UTR', [...(PLAN.goal ? [{ date: PLAN.goal.from[0], v: PLAN.goal.from[1] }] : []), ...utrs().map(u => ({ date: u.date, v: +u.v }))], false, v => val(v, 2));
  Object.entries(TOOLS).filter(([, t]) => t[3]).forEach(([k, t]) => run(t[0], mindOf(k).map(x => ({ date: x.date, v: x.v })), t[3] === 'low', v => `${v} ${t[2]}`));
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
const winRow = w => `<button class="row" style="--inset:16px" ${w.go ? `onclick="openS(()=>${w.go})"` : ''}><span class="g"><span class="t" style="display:block">${esc(w.n)}</span><span class="s num">${short(w.date)}, vorher ${esc(w.a)}</span></span><b class="num up">${esc(w.b)}</b></button>`;
const shWins = () => ({ title: 'Verbesserungen', html: `<div class="card">${wins().map(winRow).join('')}</div>` });

// ---------- Nächste Schritte: aus Video, Tagebuch und Werten, mit einem Tipp im Plan ----------
const CATG = { serve: 'serve', return: 'ret', vorhand: 'ground', rueckhand: 'ground', netz: 'net', footwork: 'speed', taktik: 'play' };
function slotFor(e) { let any = null; for (let n = 1; n <= 21; n++) { const d = addD(today(), n); for (const it of items(d)) { const s = info(it, d); if (s.k !== 'tennis' || /^team/.test(it.s) || LOGS[it.i]?.done || !s.x.length) continue; if (s.x.some(x => x.e === e.id)) return { d, i: it.i, n: s.n, in: true }; if (!any && s.x.some(x => EX[x.e]?.group === e.group)) any = { d, i: it.i, n: s.n }; } } return any; }
function nextSteps() {
  const out = [], add = (t, why, id) => { const e = EX[id]; if (!e || out.length >= 3 || out.some(o => o.e.id === id)) return; out.push({ t, why, e, at: slotFor(e) }); };
  const pickEx = (g, text) => { const q = toks(text); return Object.values(EX).filter(e => e.group === g && !out.some(o => o.e.id === e.id)).map(e => [e, [...toks(e.name + ' ' + e.cue)].filter(x => q.has(x)).length]).sort((a, b) => b[1] - a[1])[0]?.[0].id; };
  const vid = (a, b) => (analyses()[0]?.fix || []).slice(a, b).forEach(f => { const [t, , e] = Array.isArray(f) ? f : [f.t, f.d, f.e]; add(t, 'Aus deinem letzten Video', e); });
  vid(0, 1);
  TEN.forEach(([k, n]) => { const c = allLogs().filter(l => l.date >= addD(today(), -14) && l.tags?.[k] === -1).length; if (c > 1 && CATG[k]) add(n, `${c} Mal nicht gut in zwei Wochen`, pickEx(CATG[k], n)); });
  vid(1, 2);
  allLogs().filter(l => l.bad && l.date >= addD(today(), -30)).forEach(l => l.bad.split(/[.\n]+/).map(s => s.trim()).filter(s => s.length > 6).forEach(s => { const c = classify(s); if (CATG[c]) add(s, `Tagebuch, ${short(l.date)}`, pickEx(CATG[c], s)); }));
  const df = (PLAN.base || []).find(b => b.id === 'df'), v = df && baseOf(df).slice(-1)[0]; if (v?.v > 4) add('Weniger Doppelfehler', `Zuletzt ${val(v.v)} pro Match`, pickEx('serve', 'zweiter Aufschlag Kick sicher Druck'));
  return out;
}
function stepGo(id) { const e = EX[id], s = slotFor(e); if (!s || s.in) return; patchItem(s.d, s.i, (it, x) => { it.x = [...slim(x.x), { e: id }]; }); render(); toast(`Eingeplant am ${short(s.d)}`); }

// ---------- Anzeige ----------
const ring = (r, f, c, w = 7) => { const L = 2 * Math.PI * r; return `<circle cx="160" cy="160" r="${r}" stroke="var(--sep)" stroke-width="${w}"/>${f > 0 ? `<circle class="arc" cx="160" cy="160" r="${r}" stroke="${c}" style="color:${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(L * Math.min(1, f)).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 160 160)"/>` : ''}`; };
function weekPart(mental) { const m = monday(today()); let a = 0, b = 0; for (let n = 0; n < 7; n++) { const d = addD(m, n); items(d).forEach(it => { const k = info(it, d).k; if (mental ? k === 'mental' : /^(gym|tennis|cardio|match)$/.test(k)) { b++; if (LOGS[it.i]?.done) a++; } }); } return [a, b]; }
function vUeber() {
  const y = YEAR(), s = stats(y + '-01-01', y + '-12-31'), g = PLAN.goal, cur = +(utrs().slice(-1)[0]?.v || g?.from[1] || 0), end = g ? g.steps[g.steps.length - 1][1] : cur, f = g ? Math.max(0, (cur - g.from[1]) / (end - g.from[1] || 1)) : 0;
  const [ta, tb] = weekPart(), [ma, mb] = weekPart(true), W = wins(), N = nextSteps(), nx = g?.steps.find(p => p[0] >= today()), miss = baseMiss()[0], mon = monday(today()), wk = stats(mon, addD(mon, 6));
  const ticks = Array.from({ length: 72 }, (_, i) => `<path d="M160 ${i % 6 ? 9 : 4}V14" transform="rotate(${i * 5} 160 160)" opacity="${i % 6 ? .35 : .9}"/>`).join('');
  return `<div class="cock"><button class="hud" onclick="addUtr()" aria-label="UTR ${val(cur, 2)}, Ziel ${val(end)}. Tippen zum Eintragen"><svg viewBox="0 0 320 320" aria-hidden="true"><g class="dial" stroke="var(--tint)" stroke-width="1.5">${ticks}</g><g fill="none">${ring(134, f, 'var(--h1)')}${ring(118, tb ? ta / tb : 0, 'var(--h2)')}${ring(102, mb ? ma / mb : 0, 'var(--h3)')}</g>${g ? g.steps.slice(0, -1).map(p => `<path d="M160 20V32" stroke="var(--ink)" stroke-width="2" transform="rotate(${(p[1] - g.from[1]) / (end - g.from[1]) * 360} 160 160)"/>`).join('') : ''}</svg><span class="core"><span>UTR</span><b class="num">${val(cur, 2)}</b><span>${nx ? `${val(nx[1])} bis ${day(nx[0]).getDate()}. ${MO[+nx[0].slice(5, 7) - 1]}` : `Ziel ${val(end)}`}</span></span></button>
    <div class="keys"><div><i style="background:var(--h1)"></i><span>Weg zu ${val(end)}</span><b class="num">${Math.round(f * 100)} %</b></div><div><i style="background:var(--h2)"></i><span>Training, Woche</span><b class="num">${ta} von ${tb}</b></div><div><i style="background:var(--h3)"></i><span>Kopf, Woche</span><b class="num">${ma} von ${mb}</b></div></div></div>
    ${bodyCard()}
    <h2>Training</h2><div class="card pad"><p class="small" style="margin-bottom:6px"><i class="dot" style="background:var(--tint)"></i>Tennis <i class="dot" style="background:var(--ink3);margin-left:8px"></i>Rest, Stunden pro Woche</p>${weekBars()}</div><div class="tri"><div><b class="num">${val(wk.h)}</b><span>Stunden, Woche</span></div><div><b class="num">${streak()}</b><span>Tage am Stück</span></div><div><b class="num">${s.w}:${s.l}</b><span>Matches ${y}</span></div></div>
    ${N.length || miss ? `<h2>Als Nächstes besser</h2><div class="card">${N.map(o => `<div class="row" style="--inset:16px"><button class="g" onclick="openS(()=>shEx('${o.e.id}'))"><span class="t" style="display:block">${esc(o.t)}</span><span class="s" style="display:block">${esc(o.e.name)}. ${esc(o.why)}</span></button>${o.at?.in ? `<span class="small num planned">Im Plan ${day(o.at.d).getDate()}.${day(o.at.d).getMonth() + 1}.</span>` : o.at ? `<button class="pill go" onclick="stepGo('${o.e.id}')">Einplanen</button>` : ''}</div>`).join('')}${miss ? `<div class="row" style="--inset:16px"><button class="g" onclick="seg('stand','tests')"><span class="t" style="display:block">${esc(miss.n)}</span><span class="s">Fehlt noch. Alle Werte ansehen</span></button><button class="link" onclick="skipBase('${miss.id}')">Später</button><button class="pill go" onclick="openS(()=>shBase('${miss.id}'))">Eintragen</button></div>` : ''}</div>` : ''}
    <div class="card" style="margin-top:24px"><button class="row ${W.length ? 'chev' : ''}" ${W.length ? 'onclick="openS(shWins)"' : ''}><b class="count num">${W.length}</b><span class="g"><span class="t" style="display:block">${W.length === 1 ? 'Verbesserung' : 'Verbesserungen'} ${y}</span><span class="s">${W.length ? 'Jeder neue Bestwert zählt' : 'Dein erster neuer Bestwert erscheint hier'}</span></span></button>${W.slice(0, 3).map(winRow).join('')}</div>
    <h2>UTR</h2><div class="card pad">${utrChart()}<p class="small" style="margin-top:6px">Gestrichelt ist der Weg zum Ziel.</p></div>
    <div class="card" style="margin-top:12px"><button class="row chev" onclick="openS(shYear)"><span class="g"><span class="t" style="display:block">Rückblick ${y}</span><span class="s">${units(s.n)}, ${val(s.h, 0)} Stunden, ${s.w}:${s.l} Matches</span></span></button></div>`;
}
