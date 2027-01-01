// MatchMind – SwingVision: Excel- oder CSV-Export direkt am Gerät lesen. Es gibt keine offene Schnittstelle, deshalb über die Datei.
// Spalten werden an ihren Namen erkannt, damit kleine Änderungen am Export nicht stören.
async function svUnzip(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf), T = new TextDecoder(), out = {}; let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip');
  for (let p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); n--;) {
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = T.decode(u.subarray(p + 46, p + 46 + nl));
    if (/\.(xml|rels)$/.test(name)) { const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = u.subarray(s, s + size); out[name] = how ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : T.decode(raw); }
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
async function svSheets(file) {
  if (/\.csv$/i.test(file.name)) return [svCsv(await file.text())];
  const z = await svUnzip(await file.arrayBuffer()), X = s => new DOMParser().parseFromString(s, 'text/xml'), all = (n, t) => [...n.getElementsByTagNameNS('*', t)], txt = n => all(n, 't').map(t => t.textContent).join('');
  const sst = z['xl/sharedStrings.xml'] ? all(X(z['xl/sharedStrings.xml']), 'si').map(txt) : [];
  return Object.keys(z).filter(k => /^xl\/worksheets\/[^/]+\.xml$/.test(k)).map(k => all(X(z[k]), 'row').map(r => { const o = []; all(r, 'c').forEach((c, n) => { const ref = (c.getAttribute('r') || '').replace(/\d/g, ''), i = ref ? [...ref].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1 : n, t = c.getAttribute('t'), val = all(c, 'v')[0]?.textContent ?? ''; o[i] = t === 's' ? sst[+val] : t === 'inlineStr' ? txt(c) : val; }); return o; }));
}
function svCsv(s) { const sep = (s.split('\n')[0].match(/;/g) || []).length > 2 ? ';' : ',', rows = [[]]; let c = '', q = false; for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === sep) { rows.at(-1).push(c); c = ''; } else if (x === '\n') { rows.at(-1).push(c.replace(/\r$/, '')); c = ''; rows.push([]); } else c += x; } rows.at(-1).push(c); return rows; }

const SVC = { who: /^(player|hitter|spieler)/, type: /^(type|shot type)$/, stroke: /^stroke/, speed: /^(speed|velocity|ball speed)/, res: /^(result|outcome)/ };
function svShots(sheets) {
  for (const rows of sheets) for (let h = 0; h < Math.min(rows.length, 12); h++) {
    const H = Array.from(rows[h] || [], x => String(x ?? '').trim().toLowerCase()), c = Object.fromEntries(Object.entries(SVC).map(([k, r]) => [k, H.findIndex(x => r.test(x))]));
    if (c.who < 0 || c.res < 0 || c.stroke < 0 && c.type < 0) continue;
    const mph = /mph/.test(H[c.speed] || ''), kmh = /km/.test(H[c.speed] || ''), g = (r, k) => c[k] < 0 ? '' : String(r[c[k]] ?? '').trim();
    const shots = rows.slice(h + 1).map(r => ({ who: g(r, 'who'), t: `${g(r, 'type')} ${g(r, 'stroke')}`.toLowerCase().replace(/_/g, ' '), res: g(r, 'res').toLowerCase(), v: parseFloat(g(r, 'speed').replace(',', '.')) * (mph ? 1.60934 : 1) })).filter(s => s.who && s.res);
    if (shots.length) return { shots, unit: mph || kmh ? 'km/h' : '' };
  }
  return null;
}
function svStats({ shots, unit }, who) {
  const S = shots.filter(s => s.who === who), ok = s => /^(in|winner|ace|made|good)\b/.test(s.res), pct = l => l.length ? Math.round(l.filter(ok).length / l.length * 100) : null, sp = l => l.map(s => s.v).filter(x => x > 0), avg = l => { const a = sp(l); return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null; };
  const one = S.filter(s => /(first|1st) serve/.test(s.t) && !/return/.test(s.t)), two = S.filter(s => /(second|2nd) serve/.test(s.t) && !/return/.test(s.t)), ground = r => S.filter(s => r.test(s.t) && !/serve(?! plus| \+)|volley|overhead/.test(s.t.replace(/serve return/, ''))), fh = ground(/forehand/), bh = ground(/backhand/);
  const o = { n: S.length, unit, fs: pct(one), ss: pct(two), df: two.length ? two.filter(s => !ok(s)).length : null, v1: avg(one), vmax: sp(one).length ? Math.round(Math.max(...sp(one))) : null, v2: avg(two), fh: pct(fh), bh: pct(bh), vf: avg(fh), vb: avg(bh) };
  return Object.fromEntries(Object.entries(o).filter(([, x]) => x !== null));
}
const SVR = [['fs', '1. Aufschlag im Feld', '%', 1], ['ss', '2. Aufschlag im Feld', '%', 1], ['df', 'Doppelfehler', '', -1], ['v1', '1. Aufschlag im Schnitt', 'u', 1], ['vmax', 'Schnellster Aufschlag', 'u', 1], ['v2', '2. Aufschlag im Schnitt', 'u', 1], ['fh', 'Vorhand im Feld', '%', 1], ['bh', 'Rückhand im Feld', '%', 1], ['vf', 'Vorhand im Schnitt', 'u', 1], ['vb', 'Rückhand im Schnitt', 'u', 1]];
const svLogs = () => allLogs().filter(l => l.sv);
function svCard(sv, date) {
  const old = svLogs().find(l => l.date < date)?.sv;
  return `<div class="card">${SVR.filter(([k]) => sv[k] !== undefined).map(([k, n, u, dir]) => { const w = old?.[k], d = w === undefined || w === sv[k] ? '' : `Vorher ${w}${(sv[k] - w) * dir > 0 ? ', besser' : ''}`; return `<div class="row" style="--inset:16px"><span class="g"><span class="t" style="display:block">${n}</span>${d ? `<span class="s">${d}</span>` : ''}</span><b class="num">${sv[k]}${u === 'u' ? (sv.unit ? ' ' + sv.unit : '') : u ? ' ' + u : ''}</b></div>`; }).join('')}</div>`;
}
let svNow = null;
async function svLoad(el, d, i) {
  const f = el.files[0]; if (!f) return; el.value = '';
  try { const r = svShots(await svSheets(f)); if (!r) throw new Error('format'); const names = [...new Set(r.shots.map(s => s.who))]; svNow = { ...r, d, i, names, who: names.includes(raw.svName) ? raw.svName : names.length === 1 ? names[0] : '' }; openS(shSv); }
  catch (e) { console.warn('SwingVision', e); toast('Diese Datei kenne ich nicht. Schick sie dem Team im Chat.'); }
}
function shSv() {
  const s = svNow; if (!s) return null; const st = s.who && svStats(s, s.who);
  return { title: 'SwingVision', html: `<div class="stack">${s.names.length > 1 ? `<div><label>Wer bist du?</label><div class="wrap">${s.names.map((n, k) => `<button class="pill ${n === s.who ? 'on' : ''}" onclick="svNow.who=svNow.names[${k}];drawSheets()">${esc(n)}</button>`).join('')}</div></div>` : ''}${st ? `${svCard(st, s.d)}<button class="btn" onclick="svSave()">Übernehmen</button>` : ''}</div>` };
}
function svSave() {
  const { d, i, who } = svNow, sv = svStats(svNow, who), match = info(find(d, i) || {}, d).k === 'match' || /^matchplay/.test(find(d, i)?.s || ''), m = {}, old = LOGS[i]?.m || {};
  if (match) for (const k of ['fs', 'df']) if (sv[k] !== undefined && !old[k]) m[k] = String(sv[k]);
  saveLog(i, d, { sv, ...(info(find(d, i) || {}, d).k === 'match' && Object.keys(m).length ? { m } : {}), done: true });
  const base = {}; if (match) for (const k of ['fs', 'df']) if (sv[k] !== undefined && (PLAN.base || []).some(b => b.id === k)) base[k] = [...(raw.base?.[k] || []).filter(x => x.date !== d), { date: d, v: sv[k] }];
  saveMain({ svName: who, ...(Object.keys(base).length ? { base } : {}) }); svNow = null; closeS(); toast('Übernommen');
}
const svBtn = (d, i) => `<label class="btn soft" style="margin:0;cursor:pointer;font-size:17px">SwingVision-Datei laden<input type="file" accept=".xlsx,.csv" hidden onchange="svLoad(this,'${d}','${i}')"></label>`;
const FILM = {
  serve: ['Heute filmen: Aufschlag', 'Fünf Aufschläge nach dem Einspielen, Zeitlupe. Handy auf Hüfthöhe, immer dieselbe Stelle, ganzer Körper im Bild.'],
  match: ['Heute filmen: Match', 'Handy hoch hinter der Grundlinie, ganzer Platz im Bild, SwingVision mitlaufen lassen. Schick dem Team im Chat drei bis fünf Ballwechsel, am besten verlorene.'],
};
const filmCard = f => FILM[f] ? `<div class="card pad"><h3>${FILM[f][0]}</h3><p class="sub">${FILM[f][1]}</p></div>` : '';
