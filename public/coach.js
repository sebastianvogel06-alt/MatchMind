/* Videoanalyse ohne Kosten: zwölf Bilder aus dem Video, das Trainerteam liest sie im Chat oder beim Morgen-Check. */
'use strict';
try { ['mm_key', 'mm_talk'].forEach(k => localStorage.removeItem(k)); } catch (e) { } // Reste der alten Version
const chatWeb = () => /^https:\/\/claude\.ai\//.test(PLAN?.chat || '') ? PLAN.chat : 'https://claude.ai/new';
// Am Handy öffnet claude:// direkt die Claude-App, am Computer der Browser
const onPhone = () => /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const chatId = () => (chatWeb().match(/^https:\/\/claude\.ai\/code\/([\w-]+)/) || [])[1];
const chatApp = () => onPhone() && !!chatId(), chatUrl = () => chatApp() ? 'claude://code/' + chatId() : chatWeb();
const chatAttr = () => `href="${esc(chatUrl())}"${chatApp() ? '' : ' target="_blank" rel="noopener"'}`;
let film = null;
const SHOT = { serve: ['Aufschlag', 1.7, .5], fh: ['Vorhand', 1, .6], bh: ['Rückhand', 1, .6], ret: ['Return', 1.2, .6], net: ['Volley', .8, .5], move: ['Beinarbeit', 1.5, 1.5] };
const films = () => raw.films || [], filmsOpen = () => films().filter(f => !analyses().some(a => a.id === f.id));
function shFilm() {
  if (!film) return { title: 'Videoanalyse', html: `<h1>Zeig dem Team einen Schlag</h1><div class="stack" style="margin-top:12px"><div class="card"><ul class="rules"><li>Ganzer Körper im Bild, Handy ruhig.</li><li>Aufschlag am besten von der Seite.</li><li>Zeitlupe ist ideal.</li></ul></div><label class="btn" style="font-size:17px;color:var(--on);margin:0;cursor:pointer">Video wählen<input type="file" accept="video/*" hidden onchange="filmLoad(this)"></label></div>` };
  return { title: 'Videoanalyse', right: '<button class="link" onclick="filmDrop()">Neu</button>', html: `<div class="stack"><div class="film"><video id="fv" src="${film.url}" playsinline muted preload="auto" onloadedmetadata="filmMeta(this)" onerror="toast('Dieses Video kann der Browser nicht lesen. Nimm Safari am iPhone.')"></video></div>
    <div><label for="fr">Schieb zum Moment, in dem du den Ball triffst</label><input id="fr" type="range" min="0" max="${film.dur || 1}" step="0.01" value="${film.t}" oninput="filmAt(+this.value)"></div><div class="btns" style="grid-template-columns:repeat(4,1fr)">${[[-.5, '−0,5 s'], [-.04, 'ein Bild zurück'], [.04, 'ein Bild vor'], [.5, '+0,5 s']].map(([s, n], i) => `<button class="btn soft" style="padding:10px 4px" aria-label="${n}" onclick="filmAt(film.t+${s})">${['−½ s', '−1', '+1', '+½ s'][i]}</button>`).join('')}</div>
    <div class="wrap">${Object.entries(SHOT).map(([k, s]) => `<button class="pill ${film.k === k ? 'on' : ''}" onclick="film.k='${k}';drawSheets()">${s[0]}</button>`).join('')}</div>
    <div class="wrap">${[[1, 'Normal'], [4, 'Zeitlupe 4×'], [8, 'Zeitlupe 8×']].map(([v, n]) => `<button class="pill ${film.slow === v ? 'on' : ''}" onclick="film.slow=${v};drawSheets()">${n}</button>`).join('')}</div>
    <textarea id="fq" rows="1" placeholder="Worauf soll das Team achten? (freiwillig)" aria-label="Frage" oninput="film.q=this.value;grow(this)">${esc(film.q)}</textarea><button class="btn" id="fgo" onclick="filmGo()">An das Team geben</button><p class="small" style="padding:0 4px">Nur 12 Einzelbilder werden gespeichert, nicht das Video.</p></div>` };
}
function filmLoad(el) { const f = el.files[0]; if (!f) return; film = { url: URL.createObjectURL(f), t: 0, dur: 0, k: 'serve', slow: 1, q: '' }; drawSheets(); }
function filmDrop() { if (film) URL.revokeObjectURL(film.url); film = null; drawSheets(); }
function filmMeta(v) { film.dur = isFinite(v.duration) ? v.duration : 60; $('fr').max = film.dur; v.play?.().then(() => { v.pause(); v.currentTime = film.t; }).catch(() => { }); }
function filmAt(t) { film.t = Math.max(0, Math.min(film.dur, t)); const v = $('fv'); if (v) v.currentTime = film.t; $('fr').value = film.t; }
const seek = (v, t) => new Promise(r => { let d = false; const go = () => { if (!d) { d = true; r(); } }; if (Math.abs(v.currentTime - t) < .001 && v.readyState >= 2) return go(); v.addEventListener('seeked', () => setTimeout(go, 40), { once: true }); setTimeout(go, 3000); v.currentTime = t; });
async function filmStrip() {
  const v = $('fv'), [, a, b] = SHOT[film.k], N = 12, k = 420 / Math.max(v.videoWidth, v.videoHeight), w = Math.round(v.videoWidth * k), h = Math.round(v.videoHeight * k); if (!w || !h) throw new Error('Das Video ist noch nicht geladen.');
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w * 4; c.height = h * 3; g.font = '600 15px -apple-system,sans-serif';
  for (let n = 0; n < N; n++) { const r = -a + (a + b) * n / (N - 1), t = Math.max(0, Math.min(film.dur - .02, film.t + r * film.slow)), x = n % 4 * w, y = Math.floor(n / 4) * h, l = `${n + 1}   ${r.toFixed(2).replace('.', ',')} s`; await seek(v, t); g.drawImage(v, x, y, w, h); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y, g.measureText(l).width + 14, 24); g.fillStyle = '#fff'; g.fillText(l, x + 7, y + 17); }
  for (const q of [.78, .6, .42]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 480000) return u; } throw new Error('Die Bilder sind zu groß.'); // ein Firestore-Dokument fasst 1 MB
}
async function filmGo() {
  const b = $('fgo'); b.disabled = true; b.textContent = 'Bilder werden gezogen …'; let img; try { img = await filmStrip(); } catch (e) { drawSheets(); return toast(e.message); }
  const f = { id: nid('film'), date: today(), k: film.k, slow: film.slow, q: (film.q || '').trim() }; photos[f.id] = { img }; root.collection('ex').doc(f.id).set({ img }, { merge: true }).catch(fail);
  URL.revokeObjectURL(film.url); film = null; saveMain({ films: [f, ...films()].slice(0, 40) }); filmPush(); closeS(true); openS(() => shFilmed(f.id));
}
// Das neueste offene Video liegt für das Team bereit, nach der Analyse wird es dort gelöscht
function filmPush() { if (!raw.coachToken || !ok()) return; const f = filmsOpen().find(x => photos[x.id]?.img); cref().set({ film: f ? JSON.stringify({ ...f, shot: SHOT[f.k]?.[0] || f.k, img: photos[f.id].img }) : '' }, { merge: true }).catch(e => console.warn('Film', e)); }
function shFilmed(id) {
  const f = films().find(x => x.id === id); if (!f) return null; if (analyses().some(a => a.id === id)) return shAna(id); const img = photos[id]?.img;
  return { title: 'Videoanalyse', html: `<h1>${SHOT[f.k]?.[0] || 'Video'}</h1><p class="sub" style="margin:0 4px 14px">${nice(f.date)}${f.q ? `<br>${esc(f.q)}` : ''}</p><div class="stack">${img ? `<div class="card"><img src="${img}" alt="Zwölf Bilder aus dem Video, der Reihe nach" style="width:100%;display:block"></div>` : ''}
    ${raw.coachToken ? '<p style="padding:0 4px">Das Team hat die Bilder. Die Analyse kommt mit dem nächsten Morgen-Check. Schneller geht es im Chat.</p>' : '<p style="padding:0 4px">Teile das Bild und häng es im Chat an.</p>'}
    <a class="btn" ${chatAttr()} onclick="filmAsk('${id}')">Jetzt im Chat analysieren</a><p class="small" style="padding:0 4px">Die Frage ist dann schon kopiert. Im Chat nur einfügen und senden.</p><button class="btn soft" onclick="filmShare('${id}')">Bild sichern oder teilen</button><button class="link" style="color:var(--red)" onclick="filmDel('${id}')">Löschen</button></div>` };
}
function filmAsk(id) { const f = films().find(x => x.id === id); navigator.clipboard?.writeText(`Analysiere mein neues Video in MatchMind: ${SHOT[f.k]?.[0]}, ${f.id}.${f.q ? ` Achte auf: ${f.q}.` : ''} Schreib das Ergebnis in die App.`).catch(() => { }); }
async function filmShare(id) { try { const b = await (await fetch(photos[id].img)).blob(), x = new File([b], `${id}.jpg`, { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [x] })) return await navigator.share({ files: [x] }); const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = x.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); } catch (e) { if (e.name !== 'AbortError') toast('Teilen hat nicht geklappt'); } }
function filmDel(id) { if (!confirm('Dieses Video löschen?')) return; delete photos[id]; root.collection('ex').doc(id).set({ img: null }, { merge: true }).catch(fail); saveMain({ films: films().filter(f => f.id !== id) }); filmPush(); closeS(); }
