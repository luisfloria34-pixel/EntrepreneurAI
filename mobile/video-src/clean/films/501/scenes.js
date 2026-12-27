auto(L([["a", "chat", "Suche", [">🔍 Friseur Nordstadt offen?", "<Keine Website gefunden"]],
 ["b", "list", "Zeichen", ["Keine eigene Seite", "Falsche Öffnungszeiten", "Laden ist voll"]],
 ["c", "tiles", "Kunde", ["🔍 Sucht", "🤷 Findet nichts", "🏃 Geht weiter"]],
 ["d", "paper", "Liste", ["Salon Aras", "Keine Seite, Zeiten falsch", "*Dienstag vorbeigehen"]]],
[["a", "chat", "Search", [">🔍 hairdresser Northtown open?", "<No website found"]],
 ["b", "list", "Signs", ["No own site", "Wrong opening hours", "Shop is busy"]],
 ["c", "tiles", "Customer", ["🔍 Searches", "🤷 Finds nothing", "🏃 Moves on"]],
 ["d", "paper", "List", ["Salon Aras", "No site, wrong hours", "*Drop by on Tuesday"]]]));
at_('b.e+.25','t1','sort');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
