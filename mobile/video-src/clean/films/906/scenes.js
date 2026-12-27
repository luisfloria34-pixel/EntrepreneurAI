auto(L([["a", "chat", "Du", ["<Verkauft: 15!", "<Übrig: … äh."]],
 ["b", "sum", "Jacke", ["Einkauf>− 5 €", "Verkauf>+ 14 €", "Versand>− 2 €", "=Gewinn>7 €"]],
 ["c", "bars", "Gewinn pro Teil · Beispiel", ["**Spiele>7 €", "Kleidung>2 €"]],
 ["d", "list", "Sauber bleiben", ["Liste führen", "Belege aufheben", "Mit Eltern Gewerbe klären"]]],
[["a", "chat", "You", ["<Sold: 15!", "<Left over: … er."]],
 ["b", "sum", "Jacket", ["Bought>− €5", "Sold>+ €14", "Shipping>− €2", "=Profit>€7"]],
 ["c", "bars", "Profit per item · example", ["**Games>€7", "Clothes>€2"]],
 ["d", "list", "Keep it clean", ["Keep a list", "Keep receipts", "Sort registration with parents"]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
