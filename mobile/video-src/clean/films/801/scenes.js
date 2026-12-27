auto(L([["a", "tiles", "Zwei Wege", ["🏰 1 Stück", "🔑 40 Stück"]],
 ["b", "list", "Produkt-Check", ["Unter 30 Minuten", "Jedes Mal gleich gut", "Passt in einen Umschlag"]],
 ["c", "chat", "Schlüsselanhänger", ["<Geht der auch mit „Mila“?", ">Klar, 2 € mehr!"]],
 ["d", "tiles", "Erst informieren", ["🧸 Spielzeug", "🧼 Seife", "🍪 Kekse", "📋 Regeln"]]],
[["a", "tiles", "Two ways", ["🏰 1 piece", "🔑 40 pieces"]],
 ["b", "list", "Product check", ["Under 30 minutes", "Same quality each time", "Fits in an envelope"]],
 ["c", "chat", "Key ring", ["<Can it say “Mila”?", ">Sure, €2 more!"]],
 ["d", "tiles", "Read up first", ["🧸 Toys", "🧼 Soap", "🍪 Cookies", "📋 Rules"]]]));
at_('b.e+.25','t1','sort');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
