// Beispiel-Lektionen. s = Schritte [Minuten, Titel, Anleitung, [Antwortfelder]?]
const box = [2, 'Box-Atmung', '4 Sekunden einatmen, 4 halten, 4 ausatmen, 4 halten.'];
const L = (id, n, cue, s, apply = '') => ({ id, k: 'mental', n, cue, d: s.reduce((a, x) => a + x[0], 0), s, apply });
export const MENTAL = [
  L('me01', 'Atem zählen', 'Merken, dass du weg bist, ist der Treffer.', [box, [8, 'Zählen', 'Jeden Ausatmer zählen, 1 bis 10. Gedanke kommt: zurück zu 1.']], 'Zwischen zwei Bällen einmal lang ausatmen.'),
  L('me02', 'Schlag sehen', 'Zeig es dem Körper.', [box, [8, 'Zehn Bälle', 'Sieh und fühle zehn perfekte Aufschläge in Echtzeit.']], 'Vor dem Aufschlag erst das Bild.'),
  L('me03', 'Zwischen den Punkten', 'Reagieren, erholen, planen, Ritual.', [box, [8, 'Durchspielen', '15 Punkte im Kopf, mit der ganzen Pause dazwischen.']], 'Im Training jede Pause so.'),
];
export const MENTAL_SPECIAL = [
  L('me_review', 'Wochenrückblick', 'Ein Fokus.', [[6, 'Tagebuch lesen', 'Was kommt mehrmals vor?'], [4, 'Ein Fokus', 'Genau eine Sache für die nächste Woche.', ['Mein Fokus']]]),
  L('me_pre', 'Matchplan für morgen', 'Ich weiß, was ich tue.', [box, [8, 'Erste drei Spiele', 'In Echtzeit im Kopf spielen.']]),
  L('me_post', 'Nach dem Match', 'Lernen, nicht urteilen.', [[5, 'Vier Stichpunkte', 'Beim Match eintragen.'], [3, 'Abschließen', 'Das Match ist vorbei.']]),
];
