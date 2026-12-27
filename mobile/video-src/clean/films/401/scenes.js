auto(L([["a", "steps", "", ["Schüler: Klasse 6", "Klasse 7", "*Du: Klasse 8"]],
 ["b", "paper", "Aushang", ["Mathe, Klasse 5 bis 7", "Brüche, Prozent, Textaufgaben", "*Dienstag und Donnerstag"]],
 ["c", "list", "Selbsttest", ["Ohne Buch", "Mit Beispiel", "In 2 Minuten"]],
 ["d", "bars", "Vorbereitung pro Stunde · Beispiel", ["Alle Fächer>50 Min.", "**Ein Fach>10 Min."]]],
[["a", "steps", "", ["Pupil: year 6", "Year 7", "*You: year 8"]],
 ["b", "paper", "Notice", ["Maths, years 5 to 7", "Fractions, percent, word problems", "*Tuesday and Thursday"]],
 ["c", "list", "Self-test", ["Without a book", "With an example", "In 2 minutes"]],
 ["d", "bars", "Preparation per lesson · example", ["All subjects>50 min", "**One subject>10 min"]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
