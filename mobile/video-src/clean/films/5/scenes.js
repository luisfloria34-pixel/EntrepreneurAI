auto(L([["a", "big", "Keller", ["40 Hüllen", "*200 €", "Verkauft: 0"]],
 ["b", "steps", "", ["1 Stück", "7 Tage", "*3 Anfragen"]],
 ["c", "list", "Reihenfolge", ["Eins nach dem anderen", "Foto", "Titel", "Preis"]],
 ["d", "bars", "Anfragen pro Woche · Beispiel", ["Altes Foto>0", "**Neues Foto>4"]],
 ["e", "sum", "Vergleich", ["Blind gekauft>− 200 €", "Erst getestet>− 5 €"]]],
[["a", "big", "Basement", ["40 cases", "*€200", "Sold: 0"]],
 ["b", "steps", "", ["1 piece", "7 days", "*3 requests"]],
 ["c", "list", "Order", ["One at a time", "Photo", "Title", "Price"]],
 ["d", "bars", "Requests per week · example", ["Old photo>0", "**New photo>4"]],
 ["e", "sum", "Compare", ["Bought blind>− €200", "Tested first>− €5"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','choice');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d", "e"]);
