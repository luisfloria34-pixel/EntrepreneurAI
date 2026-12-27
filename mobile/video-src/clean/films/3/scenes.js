auto(L([["a", "paper", "Anzeige", ["Verkaufe Sachen", "Schönes Teil!!!", "Bei Interesse melden"]],
 ["b", "list", "Checkliste", ["Was", "Zustand", "Preis", "Übergabe"]],
 ["c", "chat", "Suche", [">🔍 jeansjacke herren m", "<1 Treffer: Jeansjacke Herren M blau"]],
 ["d", "paper", "Anzeige", ["Jeansjacke Herren M", "Kleiner Fleck am Ärmel, siehe Foto 3", "*22 €, Versand oder Abholung"]]],
[["a", "paper", "Ad", ["Selling stuff", "Nice thing!!!", "Text me"]],
 ["b", "list", "Checklist", ["What", "Condition", "Price", "Handover"]],
 ["c", "chat", "Search", [">🔍 denim jacket men m", "<1 match: Denim jacket men M blue"]],
 ["d", "paper", "Ad", ["Denim jacket men M", "Small stain on the sleeve, see photo 3", "*€22, shipping or pick-up"]]]));
at_('b.e+.25','t1','sort');at_('c.e+.25','t2','choice');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d"]);
