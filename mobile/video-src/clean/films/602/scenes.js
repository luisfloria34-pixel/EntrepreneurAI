auto(L([["a", "big", "Der teure Weg", ["*3 Monate", "Verkauft: 0"]],
 ["b", "paper", "Version 1", ["Prüfungswoche", "Mo–Fr, je 3 Felder", "Heute zuerst: ______", "*Fertig in 2 Stunden gebaut"]],
 ["c", "chat", "Später", ["-12 Farben zur Wahl", "-Bonus: Rezepte", ">Ein klarer Wochenplan"]],
 ["d", "steps", "", ["Bauen", "Selbst nutzen", "*Verbessern"]]],
[["a", "big", "The expensive way", ["*3 months", "Sold: 0"]],
 ["b", "paper", "Version 1", ["Exam week", "Mon–Fri, 3 boxes each", "First today: ______", "*Built in 2 hours"]],
 ["c", "chat", "Later", ["-12 colours to choose", "-Bonus: recipes", ">One clear week plan"]],
 ["d", "steps", "", ["Build", "Use it yourself", "*Improve"]]]));
at_('c.e+.25','t1','sort');at_('d.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
