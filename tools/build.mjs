// MatchMind – Build
// Liest config.json + profile/ (dein privates Profil; ohne Profil: examples/profile/)
// und erzeugt alles, was in public/ deployt wird:
//   public/config.js, public/plan.json, public/training.ics, public/learnings.json, public/coach/coach_io.py
//   profile/coach-prompt.txt (dein persönlicher Prompt für den täglichen Coach-Check)
//
//   node tools/build.mjs
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => join(ROOT, ...a);

// ---------- Konfiguration ----------
const cfgPath = existsSync(P('config.json')) ? P('config.json') : P('config.example.json');
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
if (cfgPath.endsWith('example.json')) console.warn('⚠  Keine config.json gefunden – nutze config.example.json (nur zum Ausprobieren).');
const fb = cfg.firebase;
const HOST = cfg.host || `${fb.projectId}.web.app`;
const APP = `https://${HOST}`;

// ---------- Profil ----------
const profileDir = existsSync(P('profile', 'plan.mjs')) ? P('profile') : P('examples', 'profile');
if (profileDir.includes('examples')) console.warn('⚠  Kein eigenes Profil in profile/ – nutze das Beispiel-Profil.');
const prof = await import(pathToFileURL(join(profileDir, 'plan.mjs')).href);
const { PLAYER, PHASES, TEAM, SUMMARIES, MILESTONES, S, ALT = {}, T, WEEK, MENTAL_SEQ, MENTAL_FIRST = {}, MENTAL_SUNDAY = 'mt_review', EVENING_MOB, OVERRIDES = {}, ROUTINE_START = null, MENTAL_START = null } = prof;
for (const [alt, ids] of Object.entries(ALT)) for (const id of ids) { if (!S[id]) throw new Error('ALT: ' + id); S[id].alt = alt; }

// ---------- plan.json ----------
function* dateRange(from, to) {
  const d = new Date(from + 'T12:00:00Z'), end = new Date(to + 'T12:00:00Z');
  while (d <= end) { yield new Date(d); d.setUTCDate(d.getUTCDate() + 1); }
}
const iso = d => d.toISOString().slice(0, 10);
const days = {};
for (const ph of PHASES) {
  let lesson = 0; // Mental-Lektionen der Reihe nach, ab Routinen-Start
  for (const d of dateRange(ph.from, ph.to)) {
    const key = iso(d), wd = d.getUTCDay();
    const ov = OVERRIDES[key];
    let e1, e2, tl, mtOv, moOv, times = {};
    if (ov && !Array.isArray(ov)) ({ e1, e2, tl, mt: mtOv, mo: moOv, times = {} } = ov);
    else [e1, e2, tl, mtOv] = ov || WEEK[ph.id][wd];
    const routines = !ROUTINE_START || key >= ROUTINE_START;
    const s = [];
    if (routines) s.push(['mo', times.mo || T.mo, moOv || 'mob_morning']);
    s.push(['e1', times.e1 || T.e1, e1]);
    if (e2) s.push(['e2', times.e2 || T.e2, e2]);
    if (tl) s.push(['tl', times.tl || T.tl, tl]);
    s.sort((a, b) => a[1].localeCompare(b[1]));
    const mentalOn = routines && (!MENTAL_START || key >= MENTAL_START);
    if (routines) {
      let mt = mentalOn ? mtOv : 'mt_off';
      if (mentalOn && !mt) {
        if (wd === 0) mt = MENTAL_SUNDAY;
        else { const seq = MENTAL_SEQ[ph.id]; mt = (lesson === 0 && MENTAL_FIRST[ph.id]) ? MENTAL_FIRST[ph.id] : seq[(lesson - (MENTAL_FIRST[ph.id] ? 1 : 0)) % seq.length]; lesson++; }
      }
      if (mt && mt !== 'mt_off') s.push(['mt', T.mt, mt]);
      s.push(['ab', T.ab, EVENING_MOB[wd]]);
    }
    days[key] = { p: ph.id, s };
  }
}
for (const id of new Set(Object.values(days).flatMap(d => d.s.map(x => x[2])))) if (!S[id]) throw new Error('Unbekannte Einheit: ' + id);
const plan = { version: 4, generatedAt: new Date().toISOString(), player: { name: PLAYER.name, goal: PLAYER.goal }, phases: PHASES, team: TEAM, summaries: SUMMARIES, milestones: MILESTONES, sessions: S, days };
writeFileSync(P('public', 'plan.json'), JSON.stringify(plan));

// ---------- training.ics (floating time: 10:00 bleibt 10:00, egal in welcher Zeitzone) ----------
const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function fold(line) {
  if (Buffer.byteLength(line, 'utf8') <= 75) return line;
  const out = []; let cur = '', len = 0, limit = 75;
  for (const ch of line) { const l = Buffer.byteLength(ch, 'utf8'); if (len + l > limit) { out.push(cur); cur = ''; len = 0; limit = 74; } cur += ch; len += l; }
  out.push(cur); return out.join('\r\n ');
}
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
const addMin = (t, m) => { const [h, mm] = t.split(':').map(Number); const x = h * 60 + mm + m; return String(Math.floor(x / 60)).padStart(2, '0') + String(x % 60).padStart(2, '0'); };
const ICON = { mo: '🧘 ', ab: '🧘 ', mt: '🧠 ', tl: '🏋️ ', e1: '🎾 ', e2: '🎾 ' };
const iconFor = (s, code) => s.rest ? '🛌 ' : s.match ? '' : ICON[code];
const ROLE = Object.fromEntries(TEAM.map(t => [t.id, t.role]));
const uidHost = fb.projectId;
const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MatchMind//Trainingsplan//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'X-WR-CALNAME:🎾 MatchMind Training', 'X-WR-CALDESC:Dein Trainingsplan aus MatchMind', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H'];
for (const [date, day] of Object.entries(days)) for (const [code, time, id] of day.s) {
  const s = S[id], d = date.replace(/-/g, '');
  if (!s.dur) continue; // z. B. „Kein Tennis heute“ – kein Kalendertermin
  const desc = [`→ ${s.cue}`, s.focus, '', ...s.blocks.map(([m, t]) => `${m}′  ${t}`), ...(s.why ? ['', 'Warum: ' + s.why] : []), ...(s.apply ? ['Morgen: ' + s.apply] : []), ...((s.links || []).map(([l, u]) => `${l}: ${u}`)), '', ROLE[s.coach] || '', `${APP}/#heute`].join('\n');
  lines.push('BEGIN:VEVENT', `UID:mm-${date}-${code}@${uidHost}`, `DTSTAMP:${stamp}`,
    `DTSTART:${d}T${time.replace(':', '')}00`, `DTEND:${d}T${addMin(time, s.dur)}00`,
    `SUMMARY:${esc(iconFor(s, code) + s.title)}`, `DESCRIPTION:${esc(desc)}`, `URL:${APP}/#heute`, 'END:VEVENT');
}
lines.push('END:VCALENDAR');
writeFileSync(P('public', 'training.ics'), lines.map(fold).join('\r\n') + '\r\n');

// ---------- learnings.json ----------
const { LEARNINGS } = await import(pathToFileURL(join(profileDir, 'learnings.mjs')).href);
const items = [];
for (const [cat, list] of Object.entries(LEARNINGS)) list.forEach((t, i) => {
  const pinned = t.startsWith('★ ');
  items.push({ id: `c_${cat}_${i + 1}`, cat, text: t.replace(/^★ /, ''), ...(pinned ? { pinned: true } : {}) });
});
writeFileSync(P('public', 'learnings.json'), JSON.stringify({ version: 1, items }));

// ---------- config.js für die App ----------
writeFileSync(P('public', 'config.js'), `// generiert von tools/build.mjs – nicht bearbeiten\nwindow.MATCHMIND_CONFIG = ${JSON.stringify({ firebase: fb, host: HOST })};\n`);

// ---------- Coach-Helfer + persönlicher Prompt ----------
mkdirSync(P('public', 'coach'), { recursive: true });
writeFileSync(P('public', 'coach', 'coach_io.py'), readFileSync(P('tools', 'coach_io.template.py'), 'utf8')
  .replaceAll('{{API_KEY}}', fb.apiKey).replaceAll('{{PROJECT_ID}}', fb.projectId));
const code = cfg.coachCode || '<DEIN-40-STELLIGER-CODE>';
const prompt = readFileSync(P('tools', 'coach-prompt.template.md'), 'utf8')
  .replaceAll('{{APP}}', APP).replaceAll('{{CODE}}', code)
  .replaceAll('{{PLAYER}}', `${PLAYER.name}: ${PLAYER.about} Level ${PLAYER.level}, Ziel ${PLAYER.goal}. Schwächen: ${PLAYER.weaknesses.join('; ')}. Stärken: ${PLAYER.strengths.join(', ')}.`)
  .replaceAll('{{TEAM}}', TEAM.map(t => t.role).join(', '));
if (!profileDir.includes('examples')) writeFileSync(P('profile', 'coach-prompt.txt'), prompt);

console.log(`✓ ${Object.keys(days).length} Tage, ${Object.values(days).reduce((a, d) => a + d.s.length, 0)} Termine, ${items.length} Learnings · Profil: ${profileDir.includes('examples') ? 'Beispiel' : 'persönlich'} · Host: ${HOST}`);
