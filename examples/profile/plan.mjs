// Beispiel-Profil. Kopiere examples/profile nach profile/ und passe es an.
export const PLAYER = { name: 'Alex', about: 'Ambitionierter Clubspieler.', level: 'UTR 6', goal: 'UTR 7 bis Ende 2027', weaknesses: ['Zweiter Aufschlag'], strengths: ['Laufstark'] };
export const GOAL = { from: ['2027-01-01', 6], steps: [['2027-12-31', 7, 'Jahresziel']] };
export const PHASES = [
  { id: 'build', n: 'Aufbau', from: '2027-01-04', to: '2027-02-28', goal: 'Kraft und Technik.' },
  { id: 'season', n: 'Saison', from: '2027-03-01', to: '2027-05-30', goal: 'Frisch in die Matches.' },
];
const week = { 1: [['08:00', 'gym_upper'], ['17:00', 'ground']], 2: [['17:00', 'serve']], 3: [['08:00', 'gym_legs'], ['17:00', 'returns']], 4: [['08:00', 'cardio_int']], 5: [['17:00', 'serve']], 6: [['11:00', 'matchplay']], 0: [['10:00', 'cardio_long']] };
export const WEEK = { build: week, season: week };
export const DAYS = {};
export const DAILY = { morning: ['07:00', 'mob_am'], stretch: ['20:40', ['mob_low', 'mob_up']], mental: '21:10' };
export const MATCHES = [['2027-03-13', '12:00', 'TC Beispiel', 'zuhause', false], ['2027-04-10', null, 'SV Muster', 'auswärts', true]];
export const GAMEPLANS = {
  A: { n: 'Druck aufbauen', when: 'Mein Standard.', r: ['Cross und tief.', 'Kurzer Ball: ans Netz.'] },
  B: { n: 'Sicher', when: 'Bei zu vielen Fehlern.', r: ['Einen Meter höher übers Netz.'] },
  C: { n: 'Rhythmus brechen', when: 'Gegen viel Tempo.', r: ['Return blocken.', 'Höhe wechseln.'] },
};
export const RULES = { serve: ['Beine zuerst.'], mental: ['Nur der nächste Ball.'] };
