// MatchMind – BEISPIEL-PROFIL. Kopiere den Ordner nach profile/ und passe alles an dich an.
// profile/ ist in .gitignore und bleibt privat.
// Plan, Trainerteam, Kernregeln, Meilensteine, Einheiten. Nach Änderungen: node tools/build.mjs

// Spielerprofil – wird vom täglichen Coach-Check gelesen
export const PLAYER = {
  name: 'Alex',
  about: 'Beispiel-Profil: ambitionierter Turnierspieler, gute Athletik.',
  level: 'UTR 8', goal: 'UTR 10 in 12 Monaten',
  weaknesses: ['Zweiter Aufschlag unter Druck', 'Erster Satz', 'Overthinking'],
  strengths: ['Athletik', 'Vorhand'],
  timezone: 'Europe/Berlin',
};

// ===========================================================================
// PHASEN
// ===========================================================================
export const PHASES = [
  { id: 'p1', name: 'Block 1 · Serve & Basis', short: 'Serve & Basis', from: '2026-11-27', to: '2026-12-14',
    goal: 'Eine feste Aufschlagbewegung. Tiefe mit großen Margen.' },
  { id: 'p2', name: 'Zuhause · Erhalt', short: 'Zuhause', from: '2026-12-15', to: '2027-01-09',
    goal: 'Fitness halten, Video, lesen, Kopf frei.' },
  { id: 'p3', name: 'Pre-Season · Match-Härte', short: 'Pre-Season', from: '2027-01-10', to: '2027-02-14',
    goal: 'Serve unter Druck, erster Satz, Matchplay.' },
];

// ===========================================================================
// TRAINERTEAM – wer ist wofür zuständig, Fokus pro Phase
// ===========================================================================
export const TEAM = [
  { id: 'head', role: 'Head Coach', area: 'Gesamtplan', cats: ['allgemein'],
    focus: { p1: 'Jede Einheit mit einem Ziel.', p2: 'Weniger, aber sauber.', p3: 'Matchhärte vor Perfektion.' } },
  { id: 'serve', role: 'Serve-Coach', area: 'Aufschlag', cats: ['serve'],
    focus: { p1: 'Eine Bewegung festlegen.', p2: 'Schatten-Serves, Video.', p3: '2. Aufschlag unter Druck.' } },
  { id: 'technik', role: 'Technik-Coach', area: 'Grundschläge & Netz', cats: ['vorhand', 'rueckhand', 'netz', 'return'],
    focus: { p1: 'Vorhand-Tiefe, Return 2. Aufschlag.', p2: 'Video: VH-Vorbereitung.', p3: 'Serve+1 und Return+1.' } },
  { id: 'taktik', role: 'Taktik & Scouting', area: 'Spielpläne', cats: ['taktik'],
    focus: { p1: 'Cross-Regel, große Margen.', p2: 'Plan A / Plan B, Gegner-Bögen.', p3: 'Schlüsselmomente, Game Plans.' } },
  { id: 'mental', role: 'Mental-Coach', area: 'Kopf', cats: ['mental', 'reset'],
    focus: { p1: 'Präsenz, Inner Game.', p2: 'Lesen: Inner Game, Winning Ugly.', p3: 'Druck, Pre-Match-Routine.' } },
  { id: 'athletik', role: 'S&C-Coach', area: 'Kraft & Power', cats: ['fitness'],
    focus: { p1: 'Kraft halten, Power aufbauen.', p2: 'Grundlage und Kraft.', p3: 'Speed, wenig Volumen.' } },
  { id: 'speed', role: 'Speed & Footwork', area: 'Bewegung', cats: ['footwork'],
    focus: { p1: 'Setup-Schritte, Split-Step.', p2: 'Footwork trocken, Leiter.', p3: 'Reaktion und Antizipation.' } },
  { id: 'physio', role: 'Physio', area: 'Prävention', cats: ['recovery'],
    focus: { p1: 'Schulter-Prehab, unterer Rücken.', p2: 'Spagat-Ziel.', p3: 'Belastung steuern.' } },
  { id: 'food', role: 'Ernährung & Schlaf', area: 'Energie', cats: ['equipment'],
    focus: { p1: '22:15 ins Bett. Nichts Süßes, genug essen.', p2: 'Feiertage genießen, Rhythmus halten.', p3: 'Matchtag-Essen testen.' } },
  { id: 'analyst', role: 'Performance-Analyst', area: 'Tests & Daten', cats: [],
    focus: { p1: 'Serve-Test 40 jede Woche.', p2: 'Fitness-Tests.', p3: 'Match-Statistik ab dem ersten Match.' } },
];

// ===========================================================================
// KERNREGELN pro Bereich – die Zusammenfassung über allen Notizen
// ===========================================================================
export const SUMMARIES = {
  serve: ['Beine zuerst: hoch und nach vorne springen, Arm locker.', 'Nach vorne lehnen – auch beim Zurückgehen.', 'Toss platzieren, sofort explodieren, am höchsten Punkt treffen.', 'Im Match nie die Bewegung ändern. Nur Ball und Ziel.'],
  return: ['Auf den 2. Aufschlag einen Schritt rein und durchschwingen.', 'Auf den 1. Aufschlag kurz und tief in die Mitte.'],
  vorhand: ['Rippen und committen: hoch, tief, auf die Cones.', 'Defense hoch und tief, Angriff flacher an die Linie.', 'Platz schaffen und nach vorne in den Ball.'],
  rueckhand: ['Vertrau ihr – sie ist eine Waffe.', 'Tief bleiben, im Aufsteigen nehmen, linker Arm führt.', 'Tief spielen, nicht überziehen.'],
  netz: ['Kurzer Ball = Angriff und Netz.', 'Pro Spiel mindestens einmal Netz oder Stopp.', 'Weniger defensiver Slice.'],
  footwork: ['Kleine Schritte vor dem Ball, dann Gewicht nach vorne.', 'Schneller als der Ball. Stay low.', 'Fertig sein, wenn der Ball aufspringt.'],
  taktik: ['Line Rule: cross, bis der kurze Ball kommt.', 'Große Margen: hoch, tief, Spin.', 'Plan A und Plan B. Ein verlierendes Spiel ändern.', 'In den Gegner versetzen: Was mag er nicht?'],
  mental: ['Fire & Ice: Hunger und Ruhe zugleich.', 'Nur der jetzige Ball.', 'Aus Freude am Gewinnen spielen, nicht aus Angst.', 'Fehler beobachten, nicht bewerten.'],
  reset: ['Reagieren – Erholen – Planen – Ritual.', 'Zweimal lang ausatmen.', 'Rückstand ist nur Information.'],
  fitness: ['Power vor Volumen.', 'Intervalle tennis-spezifisch.', 'Zone 2 wirklich locker.'],
  recovery: ['22:15 ins Bett, 8 Stunden.', 'Mobility morgens und abends.', 'Schulter und Arm pflegen.'],
  equipment: ['Spannung testen: 22–23 kg, 1.25 mm.'],
  allgemein: ['Ein Detail pro 1–2 Wochen.', 'Nie nur hitten – immer mit Ziel.'],
};

// ===========================================================================
// MEILENSTEINE – werden in der App live aus deinen Tests berechnet
// ===========================================================================
export const MILESTONES = [
  { phase: 'Block 1', due: '2026-12-14', items: [
    { id: 'm1', text: 'Serve-Test 40: Startwert', type: 'testCount', test: 'Serve-Test 40', target: 1 },
    { id: 'm2', text: 'Serve-Test: +10 Punkte Ziel-Quote', type: 'testImprove', test: 'Serve-Test 40', target: 10 },
    { id: 'm3', text: 'Aufschlagbewegung per Video festgelegt', type: 'manual' },
  ] },
  { phase: 'Zuhause', due: '2027-01-09', items: [
    { id: 'm4', text: 'Inner Game und Winning Ugly gelesen', type: 'manual' },
    { id: 'm5', text: 'Plan A und Plan B aufgeschrieben', type: 'manual' },
    { id: 'm6', text: 'Spider-Run unter 17 s', type: 'metricLast', test: 'Athletik-Tests', metric: 'Spider-Run (s)', target: 17, better: 'low' },
  ] },
  { phase: 'Saisonstart', due: '2027-02-14', items: [
    { id: 'm7', text: 'Serve-Test: 55 % Ziel', type: 'testZiel', test: 'Serve-Test 40', target: 55 },
    { id: 'm8', text: 'Serve-Test: 85 % im Feld', type: 'testIn', test: 'Serve-Test 40', target: 85 },
    { id: 'm9', text: 'Kick: 8 von 10 im Feld', type: 'zoneIn', test: 'Serve-Test 40', zone: 'Kick (2nd)', target: 80 },
    { id: 'm10', text: 'Pre-Match-Routine steht', type: 'manual' },
  ] },
  { phase: 'Saison', due: '2027-05-15', items: [
    { id: 'm11', text: 'Ø höchstens 3 Doppelfehler', type: 'metricAvg', test: 'Match-Statistik', metric: 'Doppelfehler', target: 3, better: 'low' },
    { id: 'm12', text: 'Ø 60 % erste Aufschläge', type: 'metricAvg', test: 'Match-Statistik', metric: '1. Aufschlag %', target: 60, better: 'high' },
    { id: 'm13', text: 'Ersten Satz in jedem 2. Match gewinnen', type: 'metricAvg', test: 'Match-Statistik', metric: '1. Satz gewonnen (1/0)', target: 0.5, better: 'high' },
    { id: 'm14', text: 'Ziel-Rating der Saison', type: 'manual' },
  ] },
  { phase: 'Langfristig', due: '2027-11-30', items: [
    { id: 'm15', text: 'Zwischenziel', type: 'manual' },
    { id: 'm16', text: 'Langfristiges Ziel', type: 'manual' },
  ] },
];

// ===========================================================================
// EINHEITEN. coach = wer sie verantwortet. blocks: [Minuten, Inhalt]
// ===========================================================================
const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const yoga = q => yt('Yoga with Adriene ' + q);

export const S = {
  // ---------------- Block 1 ----------------
  p1_mo1: { title: 'Serve A · Technik', coach: 'serve', cat: 'serve', dur: 80, cue: 'Nach vorne lehnen, Toss platzieren, explodieren.',
    focus: 'Einziger Tag, an dem an der Technik gearbeitet wird.',
    blocks: [[10, 'Warm-up + Schulter-Band'], [8, 'Schatten-Serves 3×10 mit Video → Link in Fortschritt › Videos'], [5, 'Toss-Drill: 20×, fangen wenn nicht perfekt'],
      [20, '1. Aufschlag @85 %: 4 Ziele × 10'], [12, 'Kick 20 aufs Rückhand-Ziel'], [20, 'Footwork: Spider 4× · Split-Step-Reaktion 6×20 s'], [5, 'Video kurz anschauen']] },
  team90_serve1: { title: 'Team · Fokus Serve+1', coach: 'technik', cat: 'taktik', dur: 90, cue: 'Serve – Split-Step – Vorhand rippen.',
    focus: 'Nach jedem 1. Aufschlag: Vorhand in die offene Ecke.', blocks: [[90, 'Teamtraining']] },
  p1_di1: { title: 'Ballmaschine · Tiefe & Attack', coach: 'technik', cat: 'taktik', dur: 85, cue: 'Hoch, tief, früh vorbereitet.',
    focus: 'Jeder Ball mit Ziel.',
    blocks: [[10, 'Warm-up'], [15, 'VH cross 3×30 hinter die Servicelinie'], [15, 'RH cross 3×30, im Aufsteigen'],
      [15, 'Kurzer Ball → Angriff an die Linie + Netz, 20×'], [10, 'Inner Game: 10′ „bounce – hit“ laut'], [20, 'Reaktion: Reaktionsball 6×30 s · Shuffle']] },
  team_tiefe: { title: 'Team · Fokus Tiefe', coach: 'taktik', cat: 'taktik', dur: 120, cue: 'Cross – warten – zuschlagen.',
    focus: 'Line Rule: cross bis zum kurzen Ball.', blocks: [[120, 'Teamtraining']] },
  p1_mi1: { title: 'Serve-Test 40 + Serve+1', coach: 'analyst', cat: 'serve', dur: 70, cue: 'Gleiche Routine, jeder Ball.',
    focus: 'Ergebnis ehrlich eintragen – das ist deine Kurve.',
    blocks: [[10, 'Warm-up + 10 Einschlag-Serves'], [20, 'Serve-Test 40 → in MatchMind'], [20, 'Serve+1: Aufschlag + VH, 30×'], [20, 'Core: Pallof · Dead Bug · Rotation · Seitstütz']] },
  team90_rueck: { title: 'Team · Fokus Rückstand', coach: 'mental', cat: 'mental', dur: 90, cue: 'Stand ist nur Information.',
    focus: 'Jedes Spiel innerlich bei 0-30 beginnen.', blocks: [[90, 'Teamtraining']] },
  tl_upper: { title: 'Team Lift · Upper', coach: 'athletik', cat: 'fitness', dur: 60, cue: 'Erst explosiv, dann schwer.',
    focus: 'Für Tennis: mehr ziehen als drücken, Rotation, gesunde Schulter.',
    blocks: [[8, 'Warm-up: Band-Pull-Aparts 2×15 · Außenrotation 2×12 · 5 Liegestütze langsam'],
      [10, 'Power: Med-Ball-Brustwurf liegend 4×5 · Rotations-Wurf an die Wand 3×5/Seite'],
      [6, 'Plyo-Liegestütze 3×5 – volle Explosion, volle Pause'],
      [12, 'KH-Bankdrücken einarmig im Wechsel 4×6 (Rumpf stabil = tennis-spezifisch)'],
      [12, 'Klimmzüge 4×5 (mit Gewicht wenn möglich) + KH-Rudern einarmig 3×8'],
      [6, 'Dips 3×8 nur schmerzfrei und nicht zu tief – sonst Liegestütze mit Pause'],
      [6, 'Statt Curls: Unterarm – Hammer-Pronation/Supination 2×12 + Wrist Roller 2×']],
    swap: 'Dips/Curls sind okay, bringen für Tennis aber wenig. Wichtiger: Rotation, Zug, Außenrotation.' },
  tl_lower: { title: 'Team Lift · Lower', coach: 'athletik', cat: 'fitness', dur: 60, cue: 'Schwer und sauber.',
    focus: 'Schwerster Bein-Tag. Danach 1 Tag kein intensives Bein-Training.',
    blocks: [[8, 'Warm-up: Hüfte, 2× Sprungserie locker'],
      [8, 'Power zuerst: Box Jumps 4×3 · Lateral Bounds 3×4/Seite (Stick the landing)'],
      [12, 'Trap-Bar-Deadlift 4×4 (schnell hoch)'],
      [10, 'Bulgarian Split Squat 3×6/Seite – schwer, du kannst es'],
      [8, 'Cossack Squat / Lateral Lunge 2×6/Seite – Seitwärtskraft'],
      [8, 'Nordic Hamstring 3×4 + Copenhagen Plank 2×20 s – Verletzungsschutz'],
      [6, 'Einbeinige Wadenheber 2×12 + unterer Rücken: Back Extension 2×10']] },
  p1_do1: { title: 'Serve B · Druck + Prehab', coach: 'serve', cat: 'serve', dur: 80, cue: 'Ball. Ziel. Los.',
    focus: 'Bewegung wird nicht verändert.',
    blocks: [[10, 'Warm-up'], [15, 'Routine-Serves, Spielstand laut ansagen'], [15, '2nd-Serve-Leiter: 5 Kicks in Folge, DF = 3 Sprints'],
      [10, '„Nur ein Aufschlag“: 10 Punkte'],
      [30, 'Power/Prehab: Med-Ball-Overhead-Wurf 4×5 (Serve-Kette) · Landmine-Rotation 3×6 · 90/90-Außenrotation 3×12 · Pallof 3×10']] },
  team_return: { title: 'Team · Fokus Return', coach: 'technik', cat: 'return', dur: 120, cue: 'Rein und durchschwingen.',
    focus: 'Auf den 2. Aufschlag Druck machen.', blocks: [[120, 'Teamtraining']] },
  p1_fr1: { title: 'Intervalle + Netz', coach: 'speed', cat: 'fitness', dur: 75, cue: 'Müde? Füße bleiben oben.',
    focus: 'Hoch intensiv, saubere Technik.',
    blocks: [[10, 'Warm-up + Sprints'], [25, 'Court-Intervalle 3×10 (20 s an / 25 s Pause)'], [25, 'Ballmaschine: Volleys · Swinging Volley · Smash'], [15, 'Mobility Hüfte']] },
  team_var: { title: 'Team · Fokus Variation', coach: 'taktik', cat: 'netz', dur: 120, cue: 'Stell ihm Fragen.',
    focus: 'Pro Spiel mindestens 2× Netz oder Stopp.', blocks: [[120, 'Teamtraining']] },
  p1_sa1: { title: 'Speed, Sprünge & Sled', coach: 'speed', cat: 'fitness', dur: 60, cue: 'Explosiv, dann Rest Day.',
    focus: 'Schnell, nicht schwer.',
    blocks: [[10, 'Warm-up'], [15, 'Sprints 6×10 m + 4×20 m'], [10, 'Sprünge: Broad Jump 4×3 · Lateral Bounds 3×6'], [15, 'Sled Push 6×20 m'], [10, 'Spagat-Programm']] },
  p1_sa2: { title: 'Rad Zone 2 + Recovery', coach: 'physio', cat: 'recovery', dur: 85, cue: 'Gesprächstempo.',
    focus: 'Wirklich locker, nicht auf Tempo.', blocks: [[55, 'Rad Zone 2'], [15, 'Boots / Rolle / Massagegun'], [15, 'Dehnen + Spagat']] },
  rest: { title: 'Rest Day', coach: 'physio', cat: 'recovery', dur: 30, rest: true, cue: 'Erholen ist Training.',
    focus: 'Kein schlechtes Gewissen.', blocks: [[30, 'Spaziergang, Familie anrufen, ohne Handy']] },

  // ---------------- Zuhause ----------------
  p2_mo1: { title: 'Upper + Schatten-Serves', coach: 'athletik', cat: 'fitness', dur: 70, cue: 'Locker lassen.',
    focus: 'Kraft und Bewegung halten.', blocks: [[10, 'Warm-up'], [45, 'Upper wie Team Lift'], [15, 'Schatten-Serves 3×10 + Toss-Drill']] },
  p2_tennis: { title: 'Tennis – sonst Rad Z2', coach: 'serve', cat: 'serve', dur: 60, cue: 'Spaß haben.',
    focus: 'Mit Platz: 60 Aufschläge + Tiefe. Ohne: Rad 45′.', blocks: [[60, 'Tennis ODER Rad Zone 2']] },
  p2_di1: { title: 'Intervall-Lauf', coach: 'athletik', cat: 'fitness', dur: 60, cue: 'Durchziehen.',
    focus: 'Kurz und hart.', blocks: [[15, 'Einlaufen'], [30, '8×400 m oder Bike 6×3′'], [15, 'Auslaufen']] },
  p2_core: { title: 'Core + Mobility', coach: 'physio', cat: 'recovery', dur: 40, cue: 'Ruhig atmen.',
    focus: 'Rumpf und Hüfte.', blocks: [[20, 'Core-Zirkel 3 Runden'], [20, 'Mobility + Spagat']] },
  p2_mi1: { title: 'Lower + Sprünge', coach: 'athletik', cat: 'fitness', dur: 65, cue: 'Schnell vom Boden.',
    focus: 'Explosiv, wenig Volumen.', blocks: [[10, 'Warm-up'], [45, 'Squat 3×5 · Bulgarian 3×8 · Box Jumps 4×4'], [10, 'Dehnen']] },
  p2_fw: { title: 'Tennis – sonst Footwork trocken', coach: 'speed', cat: 'footwork', dur: 45, cue: 'Schneller als der Ball.',
    focus: 'Ohne Platz: Leiter, Spider, Schatten-Patterns.', blocks: [[45, 'Tennis ODER Footwork trocken']] },
  p2_do1: { title: 'Rad oder Lauf Zone 2', coach: 'athletik', cat: 'fitness', dur: 45, cue: 'Gesprächstempo.',
    focus: 'Grundlage.', blocks: [[45, 'Zone 2']] },
  p2_video: { title: 'Video-Analyse', coach: 'serve', cat: 'serve', dur: 30, cue: 'Analysieren, nicht bewerten.',
    focus: 'Toss, Lehnen, Treffpunkt.', blocks: [[20, 'Eigene Serve-Videos'], [10, '1 Ziel für Januar → Learning']] },
  p2_fr1: { title: 'Power + Prehab', coach: 'athletik', cat: 'fitness', dur: 60, cue: 'Explosiv.',
    focus: 'Schnell und sauber.', blocks: [[10, 'Warm-up'], [35, 'Med-Ball · KB-Swing · Landmine · Sprünge'], [15, 'Schulter-Prehab']] },
  p2_sa1: { title: 'CrossFit-Workout', coach: 'athletik', cat: 'fitness', dur: 50, cue: 'All out.',
    focus: 'Wie du es magst.', blocks: [[10, 'Warm-up'], [30, 'AMRAP: Burpees · KB-Swings · Box Jumps · Rudern'], [10, 'Dehnen']] },
  p2_mob: { title: 'Mobility + Spagat', coach: 'physio', cat: 'recovery', dur: 30, cue: 'Ausatmen.',
    focus: 'Spagat-Ziel.', blocks: [[30, 'Mobility + Spagat-Programm']] },
  holiday: { title: 'Feiertag', coach: 'physio', cat: 'recovery', dur: 30, rest: true, cue: 'Familie.',
    focus: 'Genießen.', blocks: [[20, 'Optional: Spaziergang + Dehnen']] },
  travel: { title: 'Reisetag', coach: 'physio', cat: 'recovery', dur: 30, rest: true, cue: 'Ankommen.',
    focus: 'Viel trinken, Beine bewegen.', blocks: [[20, 'Nach Ankunft: Spaziergang + Mobility']] },

  // ---------------- Pre-Season ----------------
  p3_mo1: { title: 'Serve A · Feinschliff + Return', coach: 'serve', cat: 'serve', dur: 75, cue: 'Nach vorne, explodieren.',
    focus: 'Nur noch Feinschliff.', blocks: [[10, 'Warm-up'], [30, '1st 4 Ziele × 10 · Kick 15 · Slice 15'], [30, 'Return 2nd Serve: rein + durch, 40×'], [5, 'Video']] },
  team90_s1r: { title: 'Team · Fokus erste zwei Schläge', coach: 'technik', cat: 'taktik', dur: 90, cue: 'Erster Schlag mit Absicht.',
    focus: 'Serve+1 und Return+1.', blocks: [[90, 'Teamtraining']] },
  p3_di1: { title: 'Ballmaschine · Patterns', coach: 'taktik', cat: 'taktik', dur: 75, cue: 'Geduld, dann zuschlagen.',
    focus: 'Cross – Cross – Line.', blocks: [[10, 'Warm-up'], [40, 'Patterns: 2× cross tief, 3. Ball line + Netz'], [20, 'Footwork + Reaktion'], [5, 'Mobility']] },
  p3_mi1: { title: 'Serve-Test 40 + Szenarien', coach: 'mental', cat: 'mental', dur: 75, cue: 'Nächster Punkt.',
    focus: 'Druck simulieren.', blocks: [[10, 'Warm-up'], [20, 'Serve-Test 40 → eintragen'], [45, 'Tiebreak ab 3-5 · Spiel ab 0-30 · Satz ab 0-2']] },
  team90_start: { title: 'Team · Start-Protokoll', coach: 'mental', cat: 'mental', dur: 90, cue: 'Spiel wie im zweiten Satz.',
    focus: 'Jeden Übungssatz mit Start-Protokoll beginnen.', blocks: [[90, 'Teamtraining']] },
  p3_do1: { title: 'Serve B · Druck + Prehab', coach: 'serve', cat: 'serve', dur: 75, cue: 'Ball. Ziel. Los.',
    focus: 'Doppelfehler kosten.', blocks: [[10, 'Warm-up'], [30, '2nd-Serve-Leiter + „Nur ein Aufschlag“'], [35, 'Power/Prehab']] },
  team_netz: { title: 'Team · Fokus Netz', coach: 'technik', cat: 'netz', dur: 120, cue: 'Rein und zumachen.',
    focus: 'Nach jedem kurzen Ball ans Netz.', blocks: [[120, 'Teamtraining']] },
  p3_fr1: { title: 'Intervalle kurz + Reaktion', coach: 'speed', cat: 'fitness', dur: 60, cue: 'Frisch und schnell.',
    focus: 'Spritzigkeit, nicht Müdigkeit.', blocks: [[10, 'Warm-up'], [20, 'Court-Sprints 2×8'], [20, 'Reaktionsball · Volley-Reflex'], [10, 'Mobility']] },
  team_match: { title: 'Team · Matchplay', coach: 'mental', cat: 'mental', dur: 120, cue: 'Reagieren – Erholen – Planen – Ritual.',
    focus: 'Routine bei jedem Punkt.', blocks: [[120, 'Matchplay']] },
  p3_sa1: { title: 'Speed & Sled', coach: 'speed', cat: 'fitness', dur: 55, cue: 'Explosiv.',
    focus: 'Wenig Volumen, viel Speed.', blocks: [[10, 'Warm-up'], [15, 'Sprints'], [10, 'Sprünge'], [12, 'Sled 4×15 m'], [8, 'Spagat']] },
  p3_sa2: { title: 'Satz-Matchplay oder Rad Z2', coach: 'mental', cat: 'mental', dur: 90, cue: 'Spiel wie im zweiten Satz.',
    focus: 'Mit Partner: 2 Sätze mit Start-Protokoll.', blocks: [[90, 'Matchplay ODER Rad Z2']] },

  // ---------------- Tagesrahmen ----------------
  mob_morning: { title: 'Morgen-Mobility', coach: 'physio', cat: 'recovery', dur: 15, cue: 'Langsam atmen.',
    focus: 'Danach Frühstück.',
    blocks: [[3, 'Cat-Cow 10× + Kindhaltung'], [3, "World's Greatest Stretch 5×/Seite"], [3, '90/90-Hüfte, 5 Wechsel'], [3, 'BWS-Rotation 8×/Seite + Band-Dislocates 10×'], [3, 'Sprunggelenk an der Wand + tiefe Hocke 60 s']],
    links: [['Video: 15-Min Morning Mobility', yt('15 minute morning mobility routine athletes')]] },
  mob_a: { title: 'Abend-Mobility · Hüfte & Spagat', coach: 'physio', cat: 'recovery', dur: 20, cue: 'In die Dehnung ausatmen.',
    focus: 'Spagat-Ziel. Jede Position ruhig atmen, nicht wippen.',
    blocks: [[4, 'Hamstrings, Fuß auf Box 2×45 s'], [4, 'Couch-Stretch 2×45 s'], [4, 'Taube 2×45 s'], [5, 'Front-Split mit Rolle 3×30 s/Seite'], [3, 'Rotation vom Bett 30 s/Seite']],
    links: [['Video: Front-Split-Routine', yt('front splits routine follow along 20 minutes')], ['Video: Yoga für Hüfte', yoga('yoga for hips 20 minutes')]] },
  mob_b: { title: 'Abend-Mobility · Schulter & Rücken', coach: 'physio', cat: 'recovery', dur: 20, cue: 'Locker lassen.',
    focus: 'Aufschlag-Arm und unterer Rücken.',
    blocks: [[4, 'Unterarm/Schulter mit Ball oder Massagegun'], [4, 'Sleeper-Stretch + Türrahmen-Brust 2×30 s'], [4, 'Lat-Dehnung + Thread the Needle'], [4, 'Unterer Rücken: Knie zur Brust, Rotationslage'], [4, 'Hip 3×30 s + Beine an die Wand']],
    links: [['Video: Yoga für Tennisspieler', yoga('yoga for tennis players')], ['Video: Yoga unterer Rücken', yoga('yoga for lower back 20 minutes')]] },

  // ---------------- Mental (21:00, 15′) ----------------
  // why = warum es wirkt · apply = was du morgen auf dem Platz damit machst
  mt_p1_1: { title: 'Atem & Präsenz', coach: 'mental', cat: 'reset', dur: 15, cue: 'Zurück zum Atem.',
    focus: 'Sitzen, Augen zu, Handy weg.',
    blocks: [[3, 'Box-Atmung: 4 s ein · 4 halten · 4 aus · 4 halten – 6 Runden'], [10, 'Atemzüge 1–10 zählen. Gedanke kommt → leise „Denken“ → zurück zu 1'], [2, 'Zahl notieren: wie oft bei 1 neu gestartet']],
    why: 'Du trainierst genau den Moment, in dem du merkst „ich bin weg“ – und zurückkommst. Das ist Fokus.',
    apply: 'Morgen zwischen den Punkten: zweimal lang ausatmen, Blick auf die Saiten.',
    links: [['Video: Box Breathing geführt', yt('box breathing guided 5 minutes')]] },
  mt_p1_2: { title: 'Inner Game · Self 1 vs. Self 2', coach: 'mental', cat: 'mental', dur: 15, cue: 'Beobachten, nicht bewerten.',
    focus: 'Self 1 urteilt und befiehlt. Self 2 ist der Körper, der es kann.',
    blocks: [[8, '3 Urteile von heute aufschreiben („schlecht“, „du musst…“)'], [5, 'Jedes als reine Beobachtung umschreiben: „Ball 30 cm lang, Treffpunkt spät“'], [2, 'Eine Beobachtung als Fokus für morgen wählen']],
    why: 'Urteile erzeugen Spannung, Beobachtungen erzeugen Korrektur. Das ist der Kern von Gallweys Methode.',
    apply: 'Morgen nach Fehlern nur beschreiben, nie bewerten.',
    links: [['Video: Inner Game – Gallwey erklärt', yt('Timothy Gallwey inner game of tennis explained')]] },
  mt_p1_3: { title: 'Visualisierung · erster Satz', coach: 'mental', cat: 'mental', dur: 15, cue: 'Spiel wie im zweiten Satz.',
    focus: 'PETTLEP: stehend in Bereitschaftsstellung, Schläger in der Hand, Ich-Perspektive, Echtzeit.',
    blocks: [[2, '5 ruhige Atemzüge, Schläger in die Hand'], [11, 'Erste 3 Spiele in Echtzeit erleben: Geräusch des Balls, Füße, Atmung, jede Aufschlag-Routine, frei schwingen'], [2, 'Ein Wort notieren, das sich richtig anfühlt']],
    why: 'Je realistischer (Haltung, Schläger, Tempo), desto stärker überträgt sich Visualisierung aufs Match.',
    apply: 'Morgen den ersten Übungssatz mit genau diesem Gefühl starten.',
    links: [['Video: Visualisierung für Athleten', yt('PETTLEP imagery athletes visualization')]] },
  mt_p1_4: { title: 'Inner Game · Ball-Meditation', coach: 'mental', cat: 'mental', dur: 15, cue: 'Bounce – Hit.',
    focus: 'Volle Aufmerksamkeit auf den Ball lässt keinen Platz für Grübeln.',
    blocks: [[5, 'Ball in der Hand: Nähte, Filz, Gewicht – nur wahrnehmen'], [10, 'Match-Video: bei jedem Aufspringen „bounce“, bei jedem Treffpunkt „hit“ sagen']],
    why: 'Bounce-Hit beschäftigt Self 1, damit Self 2 frei spielen kann.',
    apply: 'Morgen in der Ballmaschine 10 Minuten bounce-hit laut sagen.',
    links: [['Video: Bounce-Hit Übung', yt('bounce hit drill inner game tennis')]] },
  mt_p1_5: { title: 'Visualisierung · Rückstand', coach: 'mental', cat: 'mental', dur: 15, cue: 'Nächster Punkt.',
    focus: 'Rückstand-Skript so oft durchspielen, bis es automatisch läuft.',
    blocks: [[2, 'Box-Atmung'], [11, '3 Szenen je 3×: 0-30 bei eigenem Aufschlag · Breakball gegen dich · 2-4 im Satz. Doppelfehler → Handtuch → Skript → Punkt gewinnen'], [2, 'Schwerste Szene notieren']],
    why: 'Dein Kopf kennt die Situation dann schon – im Match ist sie nicht mehr neu.',
    apply: 'Morgen im Team jedes Spiel innerlich bei 0-30 starten.' },
  mt_p1_6: { title: 'Selbstbild & Dankbarkeit', coach: 'mental', cat: 'mental', dur: 15, cue: 'Ich bin der Spieler, der…',
    focus: 'Identität statt Ergebnis.',
    blocks: [[4, 'Body-Scan von Kopf bis Fuß'], [5, '3 gute Dinge von heute – Tennis und Leben'], [6, '„Ich in 12 Monaten“: Wie bewegt er sich, wie atmet er bei 4-5? 5 Sätze schreiben']],
    why: 'Wer sich als ruhigen, mutigen Spieler sieht, handelt unter Druck auch so.',
    apply: 'Morgen einen Satz daraus als Cue nehmen.',
    links: [['Video: Body Scan 5 Min', yt('body scan meditation 5 minutes')]] },
  mt_review: { title: 'Wochen-Review', coach: 'head', cat: 'mental', dur: 15, cue: 'Ein Ding nach dem anderen.',
    focus: 'Das ganze Team schaut auf deine Woche.',
    blocks: [[5, 'Learnings der Woche: ★ für die wichtigsten'], [4, 'Tests + erledigte Einheiten + „Wie war’s“ ansehen'], [4, 'Was lief mental gut, wo hat Self 1 übernommen?'], [2, 'EIN Fokus für nächste Woche → Checkliste']],
    why: 'Ohne Review wiederholst du Fehler. Mit Review wird jede Woche besser als die letzte.',
    apply: 'Backup oder 3 Sätze Feedback an Claude → Plan wird angepasst.' },
  mt_p2_1: { title: 'Lesen · Inner Game', coach: 'mental', cat: 'mental', dur: 15, cue: 'Ein Satz zum Mitnehmen.',
    focus: 'Ein Kapitel, langsam.', blocks: [[13, 'Lesen'], [2, 'Den wichtigsten Gedanken als Learning']],
    why: 'Die Grundlage deines Mental-Trainings – im Original verstanden wirkt es tiefer.', apply: 'Den Gedanken morgen einmal bewusst anwenden.' },
  mt_p2_2: { title: 'Winning Ugly · Scouting', coach: 'taktik', cat: 'taktik', dur: 15, cue: 'Was mag er nicht?',
    focus: 'Ein Gegner aus Team oder Conference.',
    blocks: [[10, 'Bogen: Stärke · Schwäche · Lieblingsmuster · unter Druck · was hasst er'], [5, '3-Punkte-Plan → Learning #taktik']],
    why: 'Brad Gilberts Kernidee: Matches werden vor dem ersten Ball vorbereitet.', apply: 'Plan im nächsten Übungsmatch gegen ihn testen.',
    links: [['Video: Brad Gilbert über Taktik', yt('Brad Gilbert winning ugly tactics')]] },
  mt_p2_3: { title: 'Lesen · Winning Ugly', coach: 'taktik', cat: 'taktik', dur: 15, cue: 'Ein Satz zum Mitnehmen.',
    focus: 'Ein Kapitel.', blocks: [[13, 'Lesen'], [2, 'Wichtigsten Gedanken als Learning']],
    why: 'Smarter spielen statt nur härter.', apply: 'Einen Gedanken in der nächsten Einheit testen.' },
  mt_p2_4: { title: 'A-Game und Plan B', coach: 'taktik', cat: 'taktik', dur: 15, cue: 'Verlierendes Spiel ändern.',
    focus: 'Womit gewinnst du – und was, wenn es nicht läuft?',
    blocks: [[5, 'A-Game: deine 3 Punkt-Muster'], [5, 'Plan B: Tempo, Höhe, Netz, Slice, Return-Position'], [5, 'Beides in die Checkliste']],
    why: 'Wer einen fertigen Plan B hat, gerät bei Rückstand nicht in Panik.', apply: 'Im nächsten Satz bewusst 2 Spiele Plan B spielen.' },
  mt_p2_5: { title: 'Atem & Präsenz (lang)', coach: 'mental', cat: 'reset', dur: 15, cue: 'Zurück zum Atem.',
    focus: 'Länger am Stück präsent.', blocks: [[15, 'Atemzählen ohne Pause, Abschweifungen zählen']],
    why: 'Die Zahl der Abschweifungen ist dein Mental-Messwert – sie sinkt mit Training.', apply: 'Zahl in Fortschritt › Mental-Check eintragen.',
    links: [['Video: 15-Min Atem-Meditation', yt('15 minute breath meditation guided')]] },
  mt_p2_6: { title: 'Visualisierung · perfektes Match', coach: 'mental', cat: 'mental', dur: 15, cue: 'Ruhig und bereit.',
    focus: 'PETTLEP, Ich-Perspektive.', blocks: [[15, 'Ankunft · Warm-up · Start-Protokoll · enger Satz · Handschlag']],
    why: 'Der ganze Ablauf wird vertraut – Nervosität sinkt.', apply: 'Pre-Match-Routine daraus ableiten.' },
  mt_p3_1: { title: 'Schlüsselmomente', coach: 'taktik', cat: 'taktik', dur: 15, cue: 'Jetzt zählt es – genieß es.',
    focus: 'Nicht jeder Punkt wiegt gleich.',
    blocks: [[10, 'Je 1 Satz Plan: 1. Spiel · 30-30 · Spiel nach eigenem Break · Aufschlag zum Satz · 1. Spiel neuer Satz · Tiebreak'], [5, 'Zwei davon visualisieren']],
    why: 'Bei den großen Punkten entscheidet ein vorbereiteter Plan, nicht Mut allein.', apply: 'Im Team-Matchplay die Momente laut benennen.' },
  mt_p3_2: { title: 'Visualisierung · 2nd Serve bei 30-40', coach: 'serve', cat: 'serve', dur: 15, cue: 'Ball. Ziel. Los.',
    focus: 'Stehend, Ball in der Hand, echte Routine.',
    blocks: [[2, 'Atmen'], [13, '10× im Kopf mit echter Routine: prellen, Ziel, Toss, Kick voll durch, Ball landet im Ziel']],
    why: 'Doppelfehler entstehen durch einen vorsichtigen Arm. Visualisierung trainiert volle Beschleunigung.', apply: 'Morgen 2nd-Serve-Leiter mit derselben Routine.' },
  mt_p3_3: { title: 'Inner Game · Vertrauen', coach: 'mental', cat: 'mental', dur: 15, cue: 'Lass es passieren.',
    focus: 'Self 2 kann es.', blocks: [[3, 'Box-Atmung'], [10, 'Die 5 besten Schläge der Woche in Zeitlupe erleben'], [2, 'Ein Anker-Bild wählen']],
    why: 'Erinnerte Erfolge sind der stärkste Vertrauens-Booster.', apply: 'Anker-Bild vor dem ersten Aufschlag aufrufen.' },
  mt_p3_4: { title: 'Winning Ugly · umstellen', coach: 'taktik', cat: 'taktik', dur: 15, cue: 'Analysieren, nicht grübeln.',
    focus: 'Plan B für 3 Situationen.', blocks: [[12, 'Gegner drischt · Gegner schiebt · meine VH läuft nicht'], [3, '→ Checkliste']],
    why: 'Umstellen ist eine Fähigkeit, keine Schwäche.', apply: 'Im Matchplay einmal bewusst umstellen.' },
  mt_p3_5: { title: 'Pre-Match-Routine', coach: 'mental', cat: 'mental', dur: 15, cue: 'Routine trägt dich.',
    focus: 'Gleicher Ablauf vor jedem Match.', blocks: [[15, 'Abend vorher · Morgen · Fahrt (Gegner, Plan, 2 Cues) · Warm-up · letzte 2 Minuten – aufschreiben']],
    why: 'Profis gewinnen den Kopf, bevor das Match beginnt.', apply: 'Beim nächsten Übungsmatch komplett durchziehen.' },
  mt_p3_6: { title: 'Präsenz & Dankbarkeit', coach: 'mental', cat: 'reset', dur: 15, cue: 'Druck ist ein Privileg.',
    focus: 'Im Jetzt.', blocks: [[8, 'Atemzählen'], [7, '3 gute Dinge + worauf du dich in der Saison freust']],
    why: 'Dankbarkeit senkt Cortisol – Druck fühlt sich wie Chance an.', apply: 'Vor dem Training einmal kurz bewusst dankbar sein.' },

  // ---------------- Alternativen: Regen / Halle belegt / kein Team ----------------
  alt_serve: { title: 'Ohne Platz · Serve trocken', coach: 'serve', cat: 'serve', dur: 60, cue: 'Bewegung ohne Ball perfektionieren.',
    focus: 'Gym oder Zuhause, mit Spiegel oder Video.',
    blocks: [[10, 'Warm-up + Schulter-Band'], [15, 'Schatten-Serves 4×10 mit Video'], [10, 'Toss-Drill: 30 Tosses, Ziel = Fleck auf dem Boden'], [15, 'Med-Ball-Overhead-Wurf 4×5 + Rotations-Wurf 3×5'], [10, 'Footwork trocken: Split-Step + erste 2 Schritte']] },
  alt_court: { title: 'Ohne Platz · Footwork & Schatten', coach: 'speed', cat: 'footwork', dur: 60, cue: 'Schneller als der Ball.',
    focus: 'Halle zu oder Regen – Bewegung trotzdem trainieren.',
    blocks: [[10, 'Warm-up'], [20, 'Schatten-Patterns VH/RH mit Split-Step 6×45 s'], [15, 'Leiter + Spider + Reaktionsball an der Wand'], [15, 'Ballwand, falls vorhanden – sonst Core']] },
  alt_team: { title: 'Kein Teamtraining · Wand + Kondition', coach: 'speed', cat: 'fitness', dur: 60, cue: 'Trotzdem Qualität.',
    focus: 'Wenn Team ausfällt.',
    blocks: [[30, 'Ballwand oder Ballmaschine: Tiefe + Volleys'], [20, 'Bike-Intervalle 6×2′ hart / 1′ locker'], [10, 'Mobility']] },
  alt_bike: { title: 'Indoor-Bike Zone 2', coach: 'athletik', cat: 'fitness', dur: 50, cue: 'Gesprächstempo.',
    focus: 'Bei Regen drinnen.', blocks: [[45, 'Indoor-Bike Zone 2'], [5, 'Dehnen']] },
};

// Alternative bei Regen / Halle belegt / Team fällt aus
export const ALT = {
  alt_serve: ['p1_mo1', 'p1_mi1', 'p1_do1', 'p3_mo1', 'p3_do1', 'p2_tennis', 'p2_video'],
  alt_court: ['p1_di1', 'p1_fr1', 'p3_di1', 'p3_mi1', 'p3_fr1', 'p2_fw', 'p3_sa2'],
  alt_team: ['team90_serve1', 'team_tiefe', 'team90_rueck', 'team_return', 'team_var', 'team90_s1r', 'team90_start', 'team_netz', 'team_match'],
  alt_bike: ['p1_sa2', 'p2_do1', 'p2_di1'],
};

// ===========================================================================
// WOCHENSTRUKTUR. Slot-Codes: mo 07:00 · e1 10:00 · e2 16:00 · tl 17:30 · mt 21:00 · ab 21:20
// ===========================================================================
export const T = { mo: '07:00', e1: '10:00', e2: '16:00', tl: '17:30', mt: '21:00', ab: '21:20' };
// [e1, e2, teamLift?]
export const WEEK = {
  p1: { 1: ['p1_mo1', 'team90_serve1', 'tl_upper'], 2: ['p1_di1', 'team_tiefe'], 3: ['p1_mi1', 'team90_rueck', 'tl_lower'],
        4: ['p1_do1', 'team_return'], 5: ['p1_fr1', 'team_var'], 6: ['p1_sa1', 'p1_sa2'], 0: ['rest'] },
  p2: { 1: ['p2_mo1', 'p2_tennis'], 2: ['p2_di1', 'p2_core'], 3: ['p2_mi1', 'p2_fw'], 4: ['p2_do1', 'p2_video'],
        5: ['p2_fr1', 'p2_fw'], 6: ['p2_sa1', 'p2_mob'], 0: ['rest'] },
  p3: { 1: ['p3_mo1', 'team90_s1r', 'tl_upper'], 2: ['p3_di1', 'team_tiefe'], 3: ['p3_mi1', 'team90_start', 'tl_lower'],
        4: ['p3_do1', 'team_netz'], 5: ['p3_fr1', 'team_match'], 6: ['p3_sa1', 'p3_sa2'], 0: ['rest'] },
};
// Mental-Lektionen laufen der Reihe nach. Sonntag = Wochen-Review.
export const MENTAL_SEQ = {
  p1: ['mt_p1_1', 'mt_p1_2', 'mt_p1_3', 'mt_p1_4', 'mt_p1_5', 'mt_p1_6'],
  p2: ['mt_p2_1', 'mt_p2_2', 'mt_p2_3', 'mt_p2_4', 'mt_p2_5', 'mt_p2_6'],
  p3: ['mt_p3_1', 'mt_p3_2', 'mt_p3_3', 'mt_p3_4', 'mt_p3_5', 'mt_p3_6'],
};
export const MENTAL_FIRST = {};
export const MENTAL_SUNDAY = 'mt_review';
// Optional: Routinen (Mobility, Mental) erst ab diesem Datum
export const ROUTINE_START = null;
export const EVENING_MOB = { 1: 'mob_b', 2: 'mob_a', 3: 'mob_b', 4: 'mob_a', 5: 'mob_b', 6: 'mob_a', 0: 'mob_a' };
export const OVERRIDES = {
  '2026-12-15': ['travel'], '2026-12-24': ['holiday'], '2026-12-25': ['holiday'], '2026-12-26': ['p2_mob'],
  '2026-12-31': ['p2_do1'], '2027-01-01': ['holiday'], '2027-01-09': ['travel'],
};

