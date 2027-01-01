// MatchMind – Build. Liest config.json + profile/ (privat; sonst examples/profile/) + data/ und erzeugt public/{config.js,plan.json,training.ics,coach/coach_io.py,img/mob}
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { createCipheriv, createHash, randomBytes } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { EXERCISES, GROUPS, AREAS } from '../data/exercises.mjs';
import { BASE } from '../data/base.mjs';

const P = (...a) => join(dirname(fileURLToPath(import.meta.url)), '..', ...a);
const own = existsSync(P('config.json'));
if (!own) console.warn('⚠  Keine config.json – nutze config.example.json.');
const cfg = JSON.parse(readFileSync(P(own ? 'config.json' : 'config.example.json'), 'utf8'));
const fb = cfg.firebase, HOST = cfg.host || `${fb.projectId}.web.app`, APP = `https://${HOST}`;
const mine = existsSync(P('profile', 'plan.mjs')), DIR = mine ? P('profile') : P('examples', 'profile');
if (!mine) console.warn('⚠  Kein eigenes Profil – nutze das Beispiel.');
const load = f => import(pathToFileURL(join(DIR, f)).href);
const pr = await load('plan.mjs'), { LEARNINGS, LEARN_NEW } = await load('learnings.mjs'), { SESSIONS } = await load('sessions.mjs'), { MENTAL, MENTAL_SPECIAL } = await load('mental.mjs');
const legacy = existsSync(join(DIR, 'legacy.json')) ? JSON.parse(readFileSync(join(DIR, 'legacy.json'), 'utf8')).legacy : {};

// ---------- Einheiten prüfen ----------
const S = { ...SESSIONS };
for (const e of EXERCISES) if (pr.CUES?.[e.id]) e.cue = pr.CUES[e.id];
for (const l of [...MENTAL, ...MENTAL_SPECIAL]) S[l.id] = l;
const exIds = new Set(EXERCISES.map(e => e.id)), PROG = pr.PROG || {}, step = {}, obj = x => Array.isArray(x) ? { e: x[0], ...(x[1] ? { t: x[1] } : {}), ...(x[2] ? { h: x[2] } : {}) } : { e: x };
for (const [k, l] of Object.entries(PROG)) for (const v of l) for (const x of v.x) if (!S[k] || !exIds.has(obj(x).e)) throw new Error(`PROG ${k}: ${obj(x).e}`);
for (const [k, s] of Object.entries(S)) for (const x of s.x || []) { const id = Array.isArray(x) ? x[0] : x; if (!exIds.has(id)) throw new Error(`Unbekannte Übung ${id} in ${k}`); }

// ---------- Kalender bauen ----------
const D = s => new Date(s + 'T12:00:00Z'), iso = d => d.toISOString().slice(0, 10), add = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }, wd = s => D(s).getUTCDay();
const matches = Object.fromEntries((pr.MATCHES || []).map(m => [m[0], { date: m[0], time: m[1], opp: m[2], loc: m[3], conf: m[4] }]));
const isMatch = d => !!matches[d], legs = /^gym_legs/;
const days = {}; let lesson = 0, st = 0;
for (const ph of pr.PHASES) for (let d = ph.from; d <= ph.to; d = add(d, 1)) {
  let main = (pr.DAYS?.[d] || pr.WEEK[ph.id]?.[wd(d)] || []).map(x => [...x]);
  let mental = null; const we = wd(d) % 6 === 0, pm = pr.PREMATCH || {};
  if (isMatch(d)) { main = [[matches[d].time || '12:00', 'match']]; mental = 'me_post'; }
  else if (isMatch(add(d, 1))) {
    main = pr.TRAVEL?.[d] ? [['10:00', 'travel']] : we ? [['12:00', 'prematch']] : [[pm.weekday || '12:00', 'prematch'], [pm.team || '16:00', 'team_light']]; mental = 'me_pre';
  } else if (isMatch(add(d, -1))) main = we ? [['11:00', 'recovery']] : [[pm.recovery || '10:00', 'recovery'], [pm.team || '16:00', 'team_light']];
  else if (isMatch(add(d, 2))) main = main.map(x => legs.test(x[1]) ? [x[0], 'gym_core_s', x[2] && { ...x[2], n: x[2].n?.replace(/:.*/, ': Core') }] : x).filter(x => !/^cardio_(int|long)/.test(x[1])); // 48 h vor dem Match keine Beine, keine Intervalle
  const m = pr.DAILY, items = [];
  items.push([pr.MORNING_FROM?.[ph.id] || m.morning[0], m.morning[1]], ...main);
  if (!main.some(x => /^mob_|recovery/.test(x[1]))) items.push([m.stretch[0], m.stretch[1][st++ % m.stretch[1].length]]);
  if (!mental) mental = wd(d) === 0 ? 'me_review' : MENTAL[lesson++ % MENTAL.length].id;
  items.push([m.mental, mental]);
  const seen = {};
  days[d] = items.map(([t, s, o]) => { if (s !== 'match' && !S[s]) throw new Error('Unbekannte Einheit ' + s); seen[s] = (seen[s] || 0) + 1; return { i: `${d}_${s}${seen[s] > 1 ? seen[s] : ''}`, t, s, ...(o || {}), ...(PROG[s] ? { o: (v => ({ cue: v.cue, x: v.x.map(obj) }))(PROG[s][(step[s] = (step[s] ?? -1) + 1) % PROG[s].length]) } : {}) }; }).sort((a, b) => a.t.localeCompare(b.t));
}
// Videoaufträge: jede Woche einer, meistens Aufschlag, jede FILM.match-te Woche ein Match
if (pr.FILM) for (let w = pr.FILM.from, n = 0; days[w]; w = add(w, 7), n++) {
  const wk = Array.from({ length: 7 }, (_, k) => add(w, k)).flatMap(d => (days[d] || []).map(it => ({ d, it })));
  const big = n % (pr.FILM.match || 2) === (pr.FILM.match || 2) - 1, hit = big ? wk.find(x => x.it.s === 'match' && /zuhause/.test(matches[x.d].loc)) || wk.find(x => x.it.s === 'matchplay') || wk.find(x => x.it.s === 'match') : wk.find(x => /^serve_(a|b)/.test(x.it.s));
  if (hit) hit.it.f = big ? 'match' : 'serve';
}
const mob = existsSync(join(DIR, 'img'));
const photos = mob ? Object.fromEntries(readdirSync(join(DIR, 'img')).filter(f => f.endsWith('.webp')).map(f => [f.slice(0, -5), 'data:image/webp;base64,' + readFileSync(join(DIR, 'img', f)).toString('base64')])) : {};
const ex = EXERCISES.map(e => { const { mob: b, ...r } = e; return b && mob ? { ...r, mob: b } : r; });
const flat = o => Object.entries(o).flatMap(([cat, l]) => l.map(text => ({ cat, text }))), learn = flat(LEARNINGS), learnNew = LEARN_NEW ? { v: LEARN_NEW.v, l: flat(LEARN_NEW.l) } : undefined;
const out = { v: 10, built: new Date().toISOString(), player: pr.PLAYER, goal: pr.GOAL, phases: pr.PHASES, days, matches, sessions: S, exercises: ex, groups: GROUPS, areas: AREAS,
  late: pr.LATE || null, gameplans: pr.GAMEPLANS, rules: pr.RULES, analyses: pr.ANALYSES || [], seedlogs: pr.SEEDLOGS || [], seedpr: pr.SEEDPR || [], learn, learnNew, legacy, photos,
  base: BASE.map(([id, n, u, better, why, how]) => ({ id, n, u, better, why, how, ...(pr.BASE_SEED?.[id] ? { seed: pr.BASE_SEED[id] } : {}) })), fuel: pr.FUEL || null, chat: pr.CHAT || null };
// Mit eigenem Coach-Code wird der Plan verschlüsselt ausgeliefert (AES-256-GCM). Lesen kann ihn nur, wer angemeldet ist und den Code hat.
const code = /^[a-f0-9]{40}$/.test(cfg.coachCode || '') ? cfg.coachCode : null;
rmSync(P('public', 'plan.enc'), { force: true });
if (code) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', createHash('sha256').update('matchmind:' + code).digest(), iv);
  writeFileSync(P('public', 'plan.enc'), Buffer.concat([iv, c.update(JSON.stringify(out)), c.final(), c.getAuthTag()]));
}
writeFileSync(P('public', 'plan.json'), code ? '{"enc":1}' : JSON.stringify(out));

// ---------- Kalender-Abo ----------
const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = line => { const o = []; let c = '', n = 0, lim = 75; for (const ch of line) { const l = Buffer.byteLength(ch); if (n + l > lim) { o.push(c); c = ''; n = 0; lim = 74; } c += ch; n += l; } o.push(c); return o.join('\r\n '); };
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z'), exName = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const end = (t, m) => { const [h, mm] = t.split(':').map(Number), x = Math.min(h * 60 + mm + m, 1439); return String(Math.floor(x / 60)).padStart(2, '0') + String(x % 60).padStart(2, '0'); };
const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MatchMind//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:MatchMind', 'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H'];
let ev = 0;
for (const [d, list] of Object.entries(days)) for (const it of list) {
  const m = it.s === 'match' ? matches[d] : null, s = m ? { n: `Match gegen ${m.opp}${m.conf ? ' (HCAC)' : ''}`, cue: m.loc + (m.time ? '' : ' · Uhrzeit offen'), d: 180 } : { ...S[it.s], ...(it.o || {}), ...(it.n ? { n: it.n } : {}), ...(it.d ? { d: it.d } : {}) };
  if (!s.d) continue; ev++;
  const body = [s.cue, '', ...(s.x || []).map(x => { const { e: id, t: sc } = x.e ? x : obj(x), e = exName[id]; return `${e.name}: ${sc || e.scheme}`; }), ...(s.s || []).map(x => `${x[0]} min ${x[1]}`), '', APP].join('\n');
  L.push('BEGIN:VEVENT', `UID:${it.i}@${fb.projectId}`, `DTSTAMP:${stamp}`, `DTSTART:${d.replace(/-/g, '')}T${it.t.replace(':', '')}00`, `DTEND:${d.replace(/-/g, '')}T${end(it.t, s.d)}00`, `SUMMARY:${esc(s.n)}`, `DESCRIPTION:${esc(body)}`, 'END:VEVENT');
}
L.push('END:VCALENDAR');
writeFileSync(P('public', 'training.ics'), L.map(fold).join('\r\n') + '\r\n');
writeFileSync(P('public', 'config.js'), `// generiert von tools/build.mjs\nwindow.MATCHMIND_CONFIG = ${JSON.stringify({ firebase: fb, host: HOST })};\n`);
mkdirSync(P('public', 'coach'), { recursive: true });
writeFileSync(P('public', 'coach', 'coach_io.py'), readFileSync(P('tools', 'coach_io.template.py'), 'utf8').replaceAll('{{API_KEY}}', fb.apiKey).replaceAll('{{PROJECT_ID}}', fb.projectId));
if (mine) writeFileSync(P('profile', 'coach-prompt.txt'), readFileSync(P('tools', 'coach-prompt.template.md'), 'utf8').replaceAll('{{APP}}', APP).replaceAll('{{CODE}}', cfg.coachCode || '<CODE>')
  .replaceAll('{{PLAYER}}', `${pr.PLAYER.name}: ${pr.PLAYER.about} Level ${pr.PLAYER.level}, Ziel ${pr.PLAYER.goal}. Schwächen: ${pr.PLAYER.weaknesses.join('; ')}. Stärken: ${pr.PLAYER.strengths.join(', ')}.${pr.PLAYER.week ? ` Woche: ${pr.PLAYER.week}` : ''}`));
console.log(`✓ ${Object.keys(days).length} Tage, ${ev} Termine, ${ex.length} Übungen, ${Object.keys(S).length} Einheiten · ${mine ? 'eigenes Profil' : 'Beispiel'} · ${HOST}`);
