auto(L([["a", "paper", "Zettel", ["Hilfe rund ums Haus", "Putzen, Garten, Einkauf, Computer, Umzug, Hunde …"]],
 ["b", "list", "Service-Check", ["Kann ich sicher", "Oft gebraucht", "Unter 2 Stunden"]],
 ["c", "sum", "Rad putzen", ["Preis>15 €", "Arbeit>60 Min.", "Weg>30 Min.", "=Zeit>1,5 Std."]],
 ["d", "bars", "Pro Stunde · Beispiel", ["Quer durch die Stadt>10 €", "**Eine Straße>14 €"]],
 ["e", "paper", "Zettel", ["Saubere Fahrräder", "Nordstadt, samstags", "*15 € pro Rad"]]],
[["a", "paper", "Flyer", ["Help around the house", "Cleaning, garden, shopping, computers, moving, dogs …"]],
 ["b", "list", "Service check", ["I can do it safely", "Often needed", "Under 2 hours"]],
 ["c", "sum", "Bike cleaning", ["Price>€15", "Work>60 min", "Travel>30 min", "=Time>1.5 h"]],
 ["d", "bars", "Per hour · example", ["Across town>€10", "**One street>€14"]],
 ["e", "paper", "Flyer", ["Clean bikes", "Northtown, Saturdays", "*€15 per bike"]]]));
at_('b.e+.25','t1','sort');at_('c.e+.25','t2','choice');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d", "e"]);
