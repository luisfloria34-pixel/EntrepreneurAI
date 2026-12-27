auto(L([["a", "tiles", "Markt", ["📦 Alles", "👕 Kinder"]],
 ["b", "list", "Kunde", ["Eltern, 30 bis 40", "Gute Hosen, wenig Geld", "Kita-Flohmarkt"]],
 ["c", "chat", "Für wen?", ["-Für alle Menschen", ">Für Eltern in der Nordstadt"]],
 ["d", "tiles", "Deine Welt", ["🎮 Hobby", "🎒 Schule", "🏠 Familie"]]],
[["a", "tiles", "Market", ["📦 Everything", "👕 Kids"]],
 ["b", "list", "Customer", ["Parents, 30 to 40", "Good trousers, low budget", "Nursery flea market"]],
 ["c", "chat", "For whom?", ["-For all people", ">For parents in Northtown"]],
 ["d", "tiles", "Your world", ["🎮 Hobby", "🎒 School", "🏠 Family"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','sort');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d"]);
