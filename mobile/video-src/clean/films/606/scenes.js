auto(L([["a", "chat", "Käufer", ["<Wie drucke ich das aus?", "<Passt das auf A5?", "<Drucken geht nicht?"]],
 ["b", "paper", "Neu auf Seite 1", ["So druckst du richtig", "A4, 100 %, Farbe aus", "*Fragen seitdem: 0"]],
 ["c", "list", "Version 2", ["Druckanleitung", "Größere Felder", "Gratis für alte Käufer"]],
 ["d", "steps", "", ["Lernplan läuft", "Käufer fragen", "*Notenrechner"]]],
[["a", "chat", "Buyers", ["<How do I print this?", "<Does it fit A5?", "<Printing doesn't work?"]],
 ["b", "paper", "New on page 1", ["How to print", "A4, 100 %, colour off", "*Questions since: 0"]],
 ["c", "list", "Version 2", ["Printing guide", "Bigger boxes", "Free for old buyers"]],
 ["d", "steps", "", ["Study plan works", "Ask buyers", "*Grade calculator"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','sort');
start(["a", "b", "c", "d"]);
