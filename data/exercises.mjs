// Übungsdatenbank. Bilder: public/img/ex/<id>-0.webp / -1.webp
//   src = Bildquelle aus free-exercise-db (gemeinfrei) · mob = eigene Fotos (privat, profile/img)
//   avoid = bei Beschwerden in diesem Bereich ausblenden · c = Platz-Skizze für Tennis-Drills
const E = (id, name, group, scheme, cue, o = {}) => ({ id, name, group, scheme, cue, ...o });

export const GROUPS = {
  power: 'Explosivkraft', push: 'Brust & Arme', pull: 'Rücken', shoulder: 'Schulter', legs: 'Beine', plyo: 'Sprünge', core: 'Core & Rotation',
  lowback: 'Hüfte & unterer Rücken', cardio: 'Ausdauer', speed: 'Footwork & Speed', serve: 'Aufschlag', ground: 'Grundschläge', ret: 'Return', net: 'Netz', play: 'Spielformen',
  mlow: 'Dehnen Unterkörper', mmid: 'Dehnen Rücken & Bauch', mup: 'Dehnen Oberkörper',
};
export const AREAS = { schulter: 'Schulter', ruecken: 'Rücken', knie: 'Knie', arm: 'Arm & Handgelenk' };

export const EXERCISES = [
  // ---------- Explosivkraft ----------
  E('mb_supine', 'Med-Ball-Wurf im Liegen', 'power', '4 × 5', 'Rücken am Boden, Ball aus der Brust so hoch wie möglich stoßen, fangen, Pause.', { src: 'Medicine_Ball_Chest_Pass' }),
  E('mb_rot', 'Med-Ball-Rotationswurf', 'power', '4 × 5 pro Seite', 'Seitlich zur Wand. Hüfte dreht zuerst, Arme folgen. Wie Vorhand und Rückhand.', { src: 'Medicine_Ball_Scoop_Throw' }),
  E('mb_slam', 'Med-Ball-Slam', 'power', '4 × 6', 'Ganz lang machen, dann mit Bauch und Lat nach unten beschleunigen. Aufschlagkette.', { src: 'Overhead_Slam' }),
  E('mb_back', 'Med-Ball-Wurf rückwärts über Kopf', 'power', '4 × 4', 'Tief laden, Hüfte explosiv strecken, Ball weit nach hinten werfen.', { src: 'Backward_Medicine_Ball_Throw', avoid: ['ruecken'] }),
  E('lm_press', 'Explosives Landmine-Drücken', 'power', '4 × 5 pro Seite', 'Langhantel im Boden. Aus den Beinen, volle Beschleunigung bis zur Streckung.', { src: 'Landmine_Linear_Jammer' }),
  E('hang_clean', 'Hang Clean', 'power', '4 × 3', 'Nur mit sauberer Technik. Hüfte schnell strecken, Ellbogen durch.', { src: 'Hang_Clean', avoid: ['ruecken', 'arm'] }),
  E('kb_swing', 'Kettlebell-Swing', 'power', '4 × 10', 'Hüftschnapp, kein Hocken. Arme sind nur Seile.', { src: 'One-Arm_Kettlebell_Swings', avoid: ['ruecken'] }),
  // ---------- Brust & Arme ----------
  E('db_bench', 'Brustdrücken mit Kurzhanteln', 'push', '4 × 6', 'Schulterblätter hinten unten, schnell hoch, 2 Sekunden runter.', { src: 'Dumbbell_Bench_Press', avoid: ['schulter'] }),
  E('incline', 'Schrägbankdrücken', 'push', '3 × 8', 'Bank etwa 30°. Ellbogen 45° zum Körper.', { src: 'Incline_Dumbbell_Press', avoid: ['schulter'] }),
  E('dips', 'Dips mit Gewicht', 'push', '3 × 8', 'Nur so tief, wie die Schulter ruhig bleibt.', { src: 'Dips_-_Chest_Version', avoid: ['schulter'] }),
  E('pushup', 'Liegestütze', 'push', '3 × 20', 'Körper wie ein Brett, volle Bewegung.', { src: 'Pushups' }),
  E('plyo_pushup', 'Gesprungene Liegestütze', 'power', '4 × 5', 'Hände verlassen den Boden. Volle Pause, jede Wiederholung maximal schnell.', { src: 'Plyo_Push-up', avoid: ['schulter', 'arm'] }),
  E('curls', 'Bizeps-Curls', 'push', '3 × 10', 'Ohne Schwung, langsam ab.', { src: 'Dumbbell_Bicep_Curl', avoid: ['arm'] }),
  E('triceps', 'Trizepsdrücken am Kabel', 'push', '3 × 12', 'Ellbogen fest am Körper.', { src: 'Triceps_Pushdown_-_Rope_Attachment', avoid: ['arm'] }),
  E('forearm', 'Unterarm: Pronation und Supination', 'push', '2 × 12 pro Seite', 'Leichte Hantel an einem Ende halten, langsam drehen. Schützt den Ellbogen.', { src: 'Dumbbell_Lying_Pronation' }),
  // ---------- Rücken ----------
  E('pullup', 'Klimmzüge', 'pull', '4 × 6', 'Aus dem Hang, Brust zur Stange. Mit Gewicht, wenn 8 sauber gehen.', { src: 'Pullups' }),
  E('row', 'Einarmiges Rudern', 'pull', '3 × 8 pro Seite', 'Ein Knie auf der Bank, Ellbogen zur Hüfte ziehen.', { src: 'One-Arm_Dumbbell_Row' }),
  E('inv_row', 'Umgekehrtes Rudern', 'pull', '3 × 12', 'Körper gerade, Brust zur Stange. Schont den Rücken.', { src: 'Inverted_Row' }),
  // ---------- Schulter ----------
  E('ohp', 'Schulterpresse', 'shoulder', '4 × 6', 'Rippen unten lassen, kein Hohlkreuz.', { src: 'Dumbbell_Shoulder_Press', avoid: ['schulter'] }),
  E('ext_rot', 'Außenrotation', 'shoulder', '3 × 12 pro Seite', 'Ellbogen fest, langsam zurück. Schützt den Aufschlagarm.', { src: 'External_Rotation_with_Cable' }),
  E('face_pull', 'Face Pull', 'shoulder', '3 × 15', 'Zur Stirn ziehen, Daumen nach hinten.', { src: 'Face_Pull' }),
  E('rear_delt', 'Hintere Schulter', 'shoulder', '3 × 12', 'Vorgebeugt, Arme leicht gebeugt, ohne Schwung.', { src: 'Seated_Bent-Over_Rear_Delt_Raise' }),
  // ---------- Beine ----------
  E('bulgarian', 'Bulgarian Split Squat', 'legs', '4 × 6 pro Seite', 'Vorderer Fuß flach, tief, schnell hoch.', { src: 'Split_Squat_with_Dumbbells', avoid: ['knie'] }),
  E('nordic', 'Nordic Curls', 'legs', '3 × 5', 'So langsam wie möglich ablassen. Schutz für den Oberschenkel.', { src: 'Natural_Glute_Ham_Raise' }),
  E('stepup', 'Step-ups', 'legs', '3 × 8 pro Seite', 'Aus dem oberen Bein drücken, unten nicht abstoßen.', { src: 'Dumbbell_Step_Ups', avoid: ['knie'] }),
  E('side_squat', 'Seitliche Kniebeuge', 'legs', '3 × 8 pro Seite', 'Weit zur Seite, Ferse bleibt unten. Die Bewegung in der Defense.', { src: 'Barbell_Side_Split_Squat', avoid: ['knie'] }),
  E('trapbar', 'Trap-Bar-Kreuzheben', 'legs', '4 × 4', 'Rücken lang, Boden wegdrücken, oben schnell.', { src: 'Trap_Bar_Deadlift', avoid: ['ruecken'] }),
  E('calf', 'Wadenheben', 'legs', '3 × 12', 'Oben 1 Sekunde halten, tief ablassen.', { src: 'Standing_Dumbbell_Calf_Raise' }),
  E('sled', 'Schlitten schieben', 'legs', '6 × 15 m', 'Tief, kurze schnelle Schritte. Gelenkschonend.', { src: 'Sled_Push' }),
  E('squat_bw', 'Kniebeugen ohne Gewicht', 'legs', '3 × 15', 'Tief, aufrecht, flüssig.', { src: 'Bodyweight_Squat' }),
  // ---------- Sprünge ----------
  E('box_jump', 'Box Jumps', 'plyo', '4 × 4', 'Maximal hoch abspringen, weich landen, runtersteigen.', { src: 'Front_Box_Jump', avoid: ['knie'] }),
  E('broad_jump', 'Weitsprung aus dem Stand', 'plyo', '4 × 3', 'Arme schwingen mit, Landung 2 Sekunden halten.', { src: 'Standing_Long_Jump', avoid: ['knie'] }),
  E('lat_bound', 'Seitliche Sprünge', 'plyo', '4 × 5 pro Seite', 'Von Bein zu Bein, Landung stabil. Erster Schritt zur Seite.', { src: 'Lateral_Bound', avoid: ['knie'] }),
  E('lat_box', 'Seitlicher Box Jump', 'plyo', '3 × 4 pro Seite', 'Seitlich abspringen, kontrolliert landen.', { src: 'Lateral_Box_Jump', avoid: ['knie'] }),
  E('split_jump', 'Gesprungene Ausfallschritte', 'plyo', '3 × 5 pro Seite', 'In der Luft wechseln, tief landen, sofort wieder hoch.', { src: 'Split_Jump', avoid: ['knie'] }),
  E('depth_jump', 'Tiefsprung', 'plyo', '3 × 4', 'Von niedriger Box fallen lassen, Bodenkontakt so kurz wie möglich.', { src: 'Depth_Jump_Leap', avoid: ['knie', 'ruecken'] }),
  E('cone_hops', 'Seitliche Hütchensprünge', 'plyo', '4 × 10', 'Kurzer Bodenkontakt, nur aus den Sprunggelenken.', { src: 'Lateral_Cone_Hops' }),
  // ---------- Core ----------
  E('abwheel', 'Ab Wheel', 'core', '4 × 8', 'Rippen runter, Po fest, nur so weit wie der Rücken gerade bleibt.', { src: 'Ab_Roller', avoid: ['ruecken'] }),
  E('side_plank', 'Side Plank mit Gewicht und Drehung', 'core', '3 × 40 s pro Seite', 'Unterarm auf dem Med-Ball, Hüfte hoch, obere Schulter dreht ein und auf.', { src: 'Side_Bridge' }),
  E('ttb', 'Beinheben zur Stange', 'core', '3 × 10', 'Ohne Schwung, Becken einrollen.', { src: 'Hanging_Leg_Raise' }),
  E('situp_twist', 'Sit-ups mit Russian Twist', 'core', '3 × 15', 'Oben links und rechts drehen, Füße in der Luft.', { src: 'Russian_Twist', avoid: ['ruecken'] }),
  E('lm_rot', 'Landmine-Rotation', 'core', '3 × 8 pro Seite', 'Arme lang, Drehung aus Hüfte und Fuß.', { src: 'Landmine_180s', avoid: ['ruecken'] }),
  E('mb_twist', 'Med-Ball-Drehwurf sitzend', 'core', '3 × 10 pro Seite', 'Rumpf dreht, Arme bleiben ruhig.', { src: 'Medicine_Ball_Full_Twist' }),
  E('pallof', 'Pallof Press', 'core', '3 × 10 pro Seite', 'Das Kabel will dich drehen. Lass es nicht zu.', { src: 'Pallof_Press' }),
  E('dead_bug', 'Dead Bug', 'core', '3 × 8 pro Seite', 'Unterer Rücken klebt am Boden.', { src: 'Dead_Bug' }),
  E('plank', 'Plank', 'core', '3 × 60 s', 'Po fest, Bauch fest, ruhig atmen.', { src: 'Plank' }),
  // ---------- Hüfte & unterer Rücken ----------
  E('hip_flexor', 'Hüftbeuger auf der Bank', 'lowback', '3 × 10 pro Seite', 'Fuß an der Hantel einklemmen, auf der Bank zurücklehnen, Knie explosiv hochziehen.', { src: 'Kneeling_Hip_Flexor', srcNote: 'Bild zeigt die Dehnposition' }),
  E('good_morning', 'Good Mornings', 'lowback', '3 × 8', 'Leicht beginnen. Hüfte nach hinten, Rücken bleibt lang.', { src: 'Good_Morning', avoid: ['ruecken'] }),
  E('back_ext', 'Rückenstrecker', 'lowback', '3 × 12', 'Bis zur geraden Linie, nicht überstrecken.', { src: 'Hyperextensions_Back_Extensions' }),
  E('superman', 'Superman', 'lowback', '3 × 12', 'Arme und Beine gleichzeitig heben, 2 Sekunden halten.', { src: 'Superman' }),
  E('side_lunge', 'Seitliche Ausfallschritte', 'lowback', '2 × 8 pro Seite', 'Langsam und tief. Öffnet die Leiste und entlastet den unteren Rücken.', { mob: 'low12' }),
  E('adductor', 'Copenhagen Plank', 'lowback', '2 × 20 s pro Seite', 'Oberes Bein auf der Bank, Hüfte hoch. Schutz für die Leiste.', { yt: 'copenhagen plank adductor' }),
  // ---------- Ausdauer ----------
  E('bike_int', 'Rad-Intervalle', 'cardio', '8 × 2 min hart / 1 min locker', 'Die harten Minuten bei 8 bis 9 von 10.', { src: 'Bicycling_Stationary' }),
  E('bike_long', 'Lange Radeinheit', 'cardio', '60 bis 75 min', 'Du kannst dabei reden.', { src: 'Bicycling' }),
  E('run_int', 'Lauf-Intervalle', 'cardio', '8 × 400 m / 90 s Pause', 'Gleichmäßig, letzte so schnell wie die erste.', { src: 'Running_Treadmill' }),
  E('cindy', 'Cindy', 'cardio', '20 min so viele Runden wie möglich', '5 Klimmzüge, 10 Liegestütze, 15 Kniebeugen. Rundenzahl notieren.', { src: 'Pullups' }),
  E('court_int', 'Court-Intervalle', 'cardio', '3 × 8 (20 s an / 25 s Pause)', 'Schattentennis mit vollem Tempo, wie ein harter Ballwechsel.', { c: { p: [[5.5, 23.4]], a: [[5.5, 23.2, 2, 22.6, 'm'], [2, 22.6, 9, 22.6, 'm'], [9, 22.6, 6, 18, 'm']] } }),
  E('rope', 'Seilspringen', 'cardio', '5 × 1 min', 'Leichte Füße, Oberkörper locker.', { src: 'Rope_Jumping' }),
  // ---------- Footwork & Speed ----------
  E('split_react', 'Split-Step und erster Schritt', 'speed', '6 × 20 s', 'Partner oder Handy gibt die Seite an. Landung, sofort explodieren.', { c: { p: [[5.5, 23.4]], a: [[5.5, 23.2, 2.4, 22.4, 'm'], [5.5, 23.2, 8.6, 22.4, 'm']] } }),
  E('spider', 'Spider Run', 'speed', '4 Durchgänge', '5 Bälle einzeln holen und zur Mitte legen. Zeit stoppen.', { c: { p: [[5.5, 23.5]], t: [[1.2, 23.3, .5, .5], [9.3, 23.3, .5, .5], [1.2, 18, .5, .5], [9.3, 18, .5, .5], [5.25, 18, .5, .5]], a: [[5.5, 23.3, 9.4, 18.4, 'm'], [5.5, 23.3, 5.5, 18.6, 'm'], [5.5, 23.3, 1.6, 18.4, 'm']] } }),
  E('shadow_fw', 'Schattentennis', 'speed', '6 × 45 s', 'Ohne Ball: Split, Setup-Schritte, Schlag, zurück. 9 bis 12 kleine Schritte zwischen zwei Schlägen.', { c: { p: [[5.5, 23.4]], a: [[5.5, 23.2, 2, 22.8, 'm'], [2.2, 22.4, 5.3, 22.9, 'm'], [5.7, 23.2, 9, 22.8, 'm']] } }),
  E('recover_deep', 'Zurück und wieder rein', 'speed', '5 × 5', 'Tiefer Ball drückt dich zurück, Schlag, sofort wieder an die Grundlinie. Nie hinten stehen bleiben.', { c: { p: [[5.5, 22.8]], a: [[5.5, 23, 4, 24.6, 'm'], [4.4, 24.4, 5.6, 22.4, 'm']] } }),
  E('sprints', 'Kurze Sprints', 'speed', '8 × 10 m', 'Volle Pause. Erste drei Schritte zählen.', { src: 'Single-Cone_Sprint_Drill' }),
  // ---------- Aufschlag ----------
  E('sv_shadow', 'Schatten-Aufschläge', 'serve', '3 × 8', 'Ohne Ball vor Spiegel oder Kamera. Immer dieselbe Bewegung.', { yt: 'tennis serve shadow swings drill' }),
  E('sv_upright', 'Aufrechter Start', 'serve', '2 × 10', 'Gewicht auf den vorderen Fuß, Brust bleibt oben. Erst dann Toss.', { yt: 'tennis serve starting stance weight front foot' }),
  E('sv_rhythm', 'Schlagarm später', 'serve', '2 × 10', 'Arme gemeinsam: runter, auseinander, hoch. Der Schläger wartet nicht.', { yt: 'tennis serve rhythm down together up together' }),
  E('sv_hip', 'Hüfte nach vorne', 'serve', '2 × 10', 'Beim Laden die vordere Hüfte ins Feld schieben, nicht hinsetzen. Dann aus den Beinen hoch.', { yt: 'tennis serve hip lead trophy position drill' }),
  E('sv_eyes', 'Kopf oben bis zum Treffpunkt', 'serve', '2 × 10', 'Blick bleibt beim Treffpunkt, bis der Ball weg ist. Linker Arm zieht erst danach ein.', { yt: 'tennis serve keep head up drill' }),
  E('sv_toss', 'Toss-Drill', 'serve', '20 Würfe', 'Ball fallen lassen. Er landet immer am selben Fleck vor dem vorderen Fuß.', { yt: 'tennis serve toss consistency drill' }),
  E('sv_targets', 'Aufschlag auf 4 Ziele', 'serve', '4 × 8', 'T und außen, von beiden Seiten. 85 % Tempo, volle Routine.', { c: { p: [[6.3, 23.9], [4.7, 23.9]], t: [[4.5, 5.6, .9, 1.5], [1.4, 6.3, .9, 1.5], [5.55, 5.6, .9, 1.5], [8.65, 6.3, .9, 1.5]], a: [[6.3, 23.5, 4.95, 6.4], [6.3, 23.5, 1.9, 7], [4.7, 23.5, 6, 6.4], [4.7, 23.5, 9.1, 7]] } }),
  E('sv_kick', 'Kick auf die Rückhand', 'serve', '20 Bälle', 'Hoch übers Netz, voll beschleunigen. Nie vorsichtig werden.', { c: { p: [[4.7, 23.9]], t: [[7.6, 5.6, 1.9, 2.4]], a: [[4.7, 23.5, 8.5, 6.8]] } }),
  E('sv_ladder', '2. Aufschlag: 5 in Folge', 'serve', 'bis 5 in Folge', 'Fehler heißt: von vorne. Spielstand laut ansagen, 30:40.', { c: { p: [[6.3, 23.9]], t: [[1.5, 5.6, 1.9, 2.4]], a: [[6.3, 23.5, 2.5, 6.8]] } }),
  E('sv_tired', 'Aufschlag unter Müdigkeit', 'serve', '4 Runden', '30 Sekunden Sprints, sofort 6 Aufschläge mit voller Routine.', { c: { p: [[6.3, 23.9]], t: [[1.4, 5.6, 4, 2.4]], a: [[6.3, 23.5, 3.4, 6.8], [6.3, 24, 9.6, 24, 'm']] } }),
  E('sv_plus1', 'Aufschlag plus Vorhand', 'serve', '20 Punkte', 'Nach dem Aufschlag sofort Split. Nächster Ball: Vorhand in die offene Ecke.', { c: { p: [[6.3, 23.9]], t: [[7.4, 1, 2, 3]], a: [[6.3, 23.5, 2, 7], [2, 7, 5, 22, 'o'], [5, 22, 8.4, 2.4]] } }),
  // ---------- Grundschläge ----------
  E('fh_wall', 'Schnelle Vorhand gegen die Wand', 'ground', '6 × 40 s', 'Indoor, 5 bis 6 m Abstand. Kurze Ausholbewegung, vor dem Körper treffen, tief bleiben.', { yt: 'tennis wall drills forehand fast' }),
  E('fh_fast', 'Vorhand gegen Tempo', 'ground', '5 × 12', 'Ballmaschine schnell und tief. Früh drehen, halbe Ausholbewegung, Tempo umleiten.', { c: { p: [[7.6, 23.4]], t: [[1.6, .6, 3, 4]], a: [[7, .6, 7.8, 22.6, 'o'], [7.6, 23, 3, 2.6]] } }),
  E('fh_defend', 'Vorhand-Verteidigung hoch und tief', 'ground', '4 × 10', 'Weit außen: Ball hoch übers Netz, tief ins Feld, Zeit gewinnen, zurück zur Mitte.', { c: { p: [[9.8, 23.9]], t: [[1.6, .5, 4, 3.4]], a: [[3, 1, 9.8, 23, 'o'], [9.8, 23.5, 3.6, 2], [9.6, 24, 6, 23.4, 'm']] } }),
  E('fh_spacing', 'Vorhand-Abstand', 'ground', '4 × 10', 'Schläger auf Armlänge zum Ball. Letzter Schritt klein. Linker Arm vorne, tief, durchschwingen.', { c: { p: [[7, 23.2]], t: [[1.6, .8, 2.6, 3.6]], a: [[7, 22.8, 2.8, 2.6]] } }),
  E('fh_io', 'Vorhand inside-out', 'ground', '4 × 10', 'Rückhandseite umlaufen, in die Rückhand des Gegners.', { c: { p: [[3, 23]], t: [[1.5, 1, 2, 3.4]], a: [[5.2, 23.2, 3.2, 23, 'm'], [3, 22.6, 2.4, 2.6]] } }),
  E('fh_flow', 'Vorhand voll durchschwingen', 'ground', '3 × 15', 'Schwung nie abbremsen. Große Marge, voller Spin, lieber lang als ins Netz.', { c: { p: [[7.4, 23.2]], t: [[1.5, .6, 3.6, 4]], a: [[7.4, 22.8, 3.2, 2.6]] } }),
  E('bh_trust', 'Rückhand cross, tief', 'ground', '4 × 12', 'Hoch und tief, mehr aus der linken Hand, im Aufsteigen.', { c: { p: [[3, 23.2]], t: [[7, .8, 2.4, 3.6]], a: [[3, 22.8, 8.2, 2.6]] } }),
  E('cross_rally', 'Cross-Rallye auf Tiefe', 'ground', '4 × 5 min', 'Nur Bälle hinter der Aufschlaglinie zählen. Längste Serie notieren.', { c: { p: [[8.4, 23.4]], t: [[1.5, .4, 4, 4.8]], a: [[8.4, 23, 2.8, 2.6], [2.8, 2.6, 8, 22.6, 'o']] } }),
  E('ccl', 'Cross, cross, longline', 'ground', '20 Durchgänge', 'Zweimal cross tief, der dritte longline mit Angriff. Erst Geduld, dann zuschlagen.', { c: { p: [[8.2, 23.4]], t: [[1.5, .8, 2.4, 3.4], [7.4, .8, 2.1, 3.4]], a: [[8.2, 23, 2.6, 2.6], [8.2, 23, 8.4, 2.6]] } }),
  E('short_ball', 'Kurzen Ball bestrafen', 'ground', '20 Bälle', 'Voll drauf, Vorhand oder Rückhand, und direkt ans Netz.', { c: { p: [[5.5, 23]], t: [[1.5, .8, 2, 3]], a: [[5.5, 22.6, 6, 18.6, 'm'], [6, 18.4, 2.5, 2.4], [6, 18, 5, 14, 'm']] } }),
  E('depth_volume', 'Tiefe vor Tempo', 'ground', '5 min pro Seite', 'Punkte mit Höhe und Tiefe gewinnen, nicht mit Speed.', { c: { p: [[5.5, 23.4]], t: [[1.5, .4, 8, 3.4]], a: [[5.5, 23, 3, 2], [5.5, 23, 8, 2]] } }),
  // ---------- Return ----------
  E('ret_2nd', 'Return auf den 2. Aufschlag', 'ret', '20 Bälle', 'Einen Schritt rein, durchschwingen, tief.', { c: { p: [[9.2, 22.6]], t: [[1.6, .8, 6, 3.6]], a: [[4.7, .4, 8.8, 17.4, 'o'], [9.2, 22.2, 4, 2.6]] } }),
  E('ret_fh', 'Return mit Vorhandgriff', 'ret', '20 Bälle', 'In der Bereitschaft den Vorhandgriff halten. Nur bei Rückhand umgreifen.', { c: { p: [[8.8, 23.6]], t: [[3, .6, 5, 3.6]], a: [[4.7, .4, 8.6, 17.6, 'o'], [8.8, 23.2, 5.4, 2.4]] } }),
  E('ret_block', 'Return gegen Tempo: blocken', 'ret', '15 Bälle', 'Keine Ausholbewegung, fester Griff, tief in die Mitte.', { c: { p: [[8.8, 23.9]], t: [[3.4, .6, 4.2, 3.4]], a: [[4.7, .4, 8.6, 17.6, 'o'], [8.8, 23.5, 5.5, 2.4]] } }),
  // ---------- Netz ----------
  E('approach', 'Angriff und erster Volley', 'net', '16 Bälle', 'Angriff tief longline, Split vor der Aufschlaglinie, Volley in die offene Ecke.', { c: { p: [[7.8, 20]], t: [[7.6, .8, 1.9, 3], [1.6, 3, 2, 3]], a: [[7.8, 19.6, 8.4, 2.4], [7.8, 19.4, 6, 14.6, 'm'], [6, 14.2, 2.6, 4.4]] } }),
  E('volley_ref', 'Volley-Reflexe', 'net', '4 × 60 s', 'Aus der Nähe mit vollem Tempo auf dich. Schläger vorne, keine Ausholbewegung.', { c: { p: [[5.5, 14.4]], a: [[5.5, 6, 5, 13.8, 'o'], [5.5, 14, 6.6, 7]] } }),
  E('drop_mix', 'Stopp und Variation', 'net', '15 Bälle', 'Stopp nur aus gutem Stand, danach nachrücken.', { c: { p: [[5.5, 20.5]], t: [[1.6, 9.4, 2, 1.8]], a: [[5.5, 20, 2.6, 10.2], [5.5, 20, 4.4, 15.4, 'm']] } }),
  // ---------- Spielformen ----------
  E('team', 'Teamtraining', 'play', 'nach Coach', 'Dein eigener Fokus steht oben. Nimm nur den einen mit.', {}),
  E('pts_down', 'Spiele ab 0:30', 'play', '6 Spiele', 'Rückstand üben, bis er normal ist. Zwischen den Punkten volle Routine.', {}),
  E('tiebreaks', 'Tiebreaks', 'play', '4 Tiebreaks', 'Jeder Aufschlag mit Routine, Muster vorher festlegen.', {}),
  E('first_games', 'Die ersten drei Spiele', 'play', '3 × 3 Spiele', 'Immer wieder Satzanfang. Frei, große Margen, schnelle Füße.', {}),
  E('sets', 'Sätze spielen', 'play', '2 Sätze', 'Vorher Plan A und B festlegen, danach vier Stichpunkte eintragen.', {}),
  E('hit_to_win', 'Spielen, um zu gewinnen', 'play', '3 Spiele bis 11', 'Ein passiver Ball kostet einen Punkt. Fehler nach vorne sind erlaubt.', {}),
  // ---------- Dehnen ----------
  ...[['calf_walk', 'Waden im Stand', 'Ferse abwechselnd tief drücken.'], ['mid_split', 'Seitliche Grätsche', 'Hüfte sinkt mit jedem Ausatmen.'], ['pigeon', 'Taube', 'Becken gerade, Oberkörper lang nach vorne.'], ['butterfly', 'Schmetterling', 'Knie sinken lassen, nicht drücken.'], ['quad_kneel', 'Oberschenkel im Kniestand', 'Po fest, Hüfte nach vorne.'], ['s9090', '90/90-Hüfte', 'Brust über das vordere Schienbein.'], ['ham_ext', 'Hintere Oberschenkel im Liegen', 'Bein langsam strecken, Hüfte bleibt unten.'], ['calf_wall', 'Waden und Hüfte an der Wand', 'Hintere Ferse am Boden.'], ['ankle', 'Sprunggelenk', 'Knie über die Zehen schieben.'], ['lunge_rot', 'Tiefer Ausfallschritt mit Drehung', 'Vom Boden zur Decke öffnen.'], ['garland', 'Tiefe Hocke', 'Ellbogen drücken die Knie auf.'], ['inner_thigh', 'Innenschenkel', 'Seitlich tief, Rücken lang.'], ['pancake', 'Grätsche sitzend nach vorne', 'Aus der Hüfte kippen.'], ['half_frog', 'Halber Frosch', 'Ein Knie gebeugt, anderes Bein lang.'], ['front_split', 'Spagat', 'Hüfte gerade, langsam tiefer.'], ['toe_touch', 'Zehen berühren sitzend', 'Ein Bein lang, eins angewinkelt.'], ['calf_extra', 'Extra für Wade und Hüfte', 'Wo es heute am meisten zieht.']].map(([id, n, c], i) => E('m_' + id, n, 'mlow', '2 × 25 s', c, { mob: 'low' + (i + 1) })),
  ...[['cobra', 'Hund und Kobra', 'Langsam wechseln, Rücken wellenförmig.'], ['twist_back', 'Drehung auf dem Rücken', 'Beide Schultern am Boden.'], ['twist_front', 'Hüftdrehung auf dem Bauch', 'Fuß zur Gegenseite.'], ['side_bend', 'Seitbeuge im Stand', 'Lang nach oben, dann zur Seite.'], ['wheel', 'Rückbeuge im Stand', 'Hüfte vor, Po fest.'], ['cat', 'Katze und Kuh', 'Mit dem Atem bewegen.'], ['frog', 'Frosch', 'Knie weit, Hüfte nach hinten schieben.'], ['hip_rot', 'Hüftrotation im Liegen', 'Knie locker zur Seite fallen lassen.']].map(([id, n, c], i) => E('m_' + id, n, 'mmid', '2 × 25 s', c, { mob: 'mid' + (i + 1) })),
  ...[['chest', 'Brust einarmig', 'Hand an die Wand, vom Arm wegdrehen.'], ['cross_sh', 'Schulter vor der Brust', 'Schulter bleibt unten.'], ['tricep_s', 'Trizeps', 'Ellbogen zeigt zur Decke.'], ['forearm_s', 'Unterarm', 'Arm lang, Finger sanft ziehen. Beide Richtungen.'], ['wrist_s', 'Handgelenk', 'Gewicht langsam über die Hände.'], ['child_rot', 'Kindhaltung mit Drehung', 'Arm durchfädeln, dann öffnen.'], ['shoulder_s', 'Schulter auf dem Bauch', 'Arm unter die Brust, langsam sinken.'], ['upper_back', 'Oberer Rücken', 'Rund machen, Schulterblätter auseinander.']].map(([id, n, c], i) => E('m_' + id, n, 'mup', '2 × 25 s', c, { mob: 'up' + (i + 1) })),
  E('m_hipflex', 'Hüftbeuger im Kniestand', 'mlow', '2 × 30 s', 'Hinteres Knie am Boden, Po fest, Hüfte nach vorne.', { src: 'Kneeling_Hip_Flexor' }),
  E('m_couch', 'Couch Stretch', 'mlow', '2 × 40 s', 'Hinterer Fuß an der Wand. Der stärkste Hüftbeuger-Stretch.', { src: 'Intermediate_Hip_Flexor_and_Quad_Stretch' }),
  E('m_sidelunge', 'Seitliche Ausfallschritte, langsam', 'mlow', '2 × 6 pro Seite', 'Unten 3 Sekunden halten. Entlastet den unteren Rücken.', { mob: 'low12' }),
  E('m_knees', 'Knie zur Brust', 'mmid', '2 × 30 s', 'Unterer Rücken wird lang.', { src: 'Hug_Knees_To_Chest' }),
  E('m_foam', 'Rolle: Beine und Rücken', 'mlow', '3 min', 'Langsam, an festen Stellen bleiben.', { src: 'Quadriceps-SMR' }),
];
