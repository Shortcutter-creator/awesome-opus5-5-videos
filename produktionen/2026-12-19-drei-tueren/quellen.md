# Quellen · Monty-Hall-Rätsel (drei Türen)

## Beleg 1 – das Rätsel und die Lösung
Aussage im Video: Drei Türen, hinter einer ein Auto, hinter den anderen Ziegen. Du wählst Tür 1, der Moderator (weiß, wo das Auto steht) öffnet Tür 3 mit einer Ziege. Wechseln gewinnt in zwei von drei Fällen.
Quelle: Marilyn vos Savant, Kolumne „Ask Marilyn“, Parade, 9. September 1990 (Leserfrage von Craig Whitaker). Wiedergegeben u. a. in John Tierney, „Behind Monty Hall's Doors: Puzzle, Debate and Answer?“, The New York Times, 21. Juli 1991, § 1, S. 1. https://www.nytimes.com/1991/07/21/us/behind-monty-hall-s-doors-puzzle-debate-and-answer.html
Zweitberichte: https://www2.math.upenn.edu/~kazdan/210/notes-misc/Monty_Hall.html · https://www.usu.edu/math/schneit/StatsHistory/ProbabilityPrompts/MontyHall
Wörtlich (Monty Hall laut NYT 1991): „So her answer's right: you should switch.“
Wichtige Annahme (im Video gesagt): Der Moderator weiß, wo das Auto steht, und öffnet nie die Auto-Tür.

## Beleg 2 – „rund 10.000 Briefe, die meisten sagten, sie liegt falsch“
Quelle: Tierney, NYT 1991 (s. o.). Wörtlich: „Since she gave her answer, Ms. vos Savant estimates she has received 10,000 letters, the great majority disagreeing with her.“ Weiter: „close to 1,000 carried signatures with Ph.D.'s“.
Formulierung im Video „rund 10.000“, weil es ihre eigene Schätzung ist.

## Beleg 3 – „Die meisten liegen hier falsch“ / „Das denken die meisten“
Quellen: Granberg, D. & Brown, T. A. (1995), „The Monty Hall dilemma“, Personality and Social Psychology Bulletin 21 (7), 711–723: In der ersten Runde wechselten nur rund 12 % (Zweitbericht: „50 trials of the MHD increased the switch rate from 12% to 55%“). Krauss, S. & Wang, X. T. (2003), „The psychology of the Monty Hall problem“, Journal of Experimental Psychology: General 132 (1), 3–22: Mehrheit bleibt bei der ersten Tür („stayers“). Dazu die Briefe aus Beleg 2 („the great majority disagreeing“).
Im Video nur „die meisten“, keine Prozentzahl.

## Eigene Rechnung (Prüfblock in Video.tsx)
- Auto mit 1/3 hinter Tür 1. Bleiben gewinnt nur dann: 1/3.
- Mit 2/3 hinter Tür 2 oder 3. Der Moderator öffnet die Ziegentür von beiden, das Auto steht dann hinter der verbliebenen Tür. Wechseln gewinnt: 2/3.
- Im Code alle 3 Auto-Positionen durchgespielt: Wechseln gewinnt 2 von 3, Bleiben 1 von 3.
- Bonus: 100 Türen, 98 Ziegen gehen auf → Wechseln gewinnt 99 von 100. Nicht im Video aufgelöst.
