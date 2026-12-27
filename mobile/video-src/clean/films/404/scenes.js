auto(L([["a", "chat", "Mutter", ["<Ups, Tim ist beim Fußball. Sorry!"]],
 ["b", "paper", "Regeln", ["15 € für 60 Minuten", "Bei Tim zu Hause", "*Absage bis 18 Uhr am Vortag, sonst halber Preis"]],
 ["c", "chat", "Mutter", [">15 € pro Stunde. Absage bitte bis 18 Uhr am Vortag. Passt das?", "<Passt, bis Dienstag!"]],
 ["d", "tiles", "Gute Orte", ["📚 Bibliothek", "🏫 Schule", "🏠 Eltern da"]]],
[["a", "chat", "Mother", ["<Oops, Tim is at football. Sorry!"]],
 ["b", "paper", "Rules", ["€15 for 60 minutes", "At Tim's home", "*Cancel by 6 pm the day before, or half price"]],
 ["c", "chat", "Mother", [">€15 per lesson. Please cancel by 6 pm the day before. Okay?", "<Okay, see you Tuesday!"]],
 ["d", "tiles", "Good places", ["📚 Library", "🏫 School", "🏠 Parents home"]]]));
at_('b.e+.25','t1','choice');at_('d.e+.25','t2','sort');
start(["a", "b", "c", "d"]);
