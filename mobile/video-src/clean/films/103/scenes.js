auto(L([["a", "chat", "Kundin", ["<Was kostet Rasenmähen?", "-Hm, mal sehen …"]],
 ["b", "sum", "Rasen, kleiner Garten", ["Arbeit, 1 Std.>12 €", "Weg>2 €", "Benzin>1 €", "=Festpreis>15 €"]],
 ["c", "chat", "Kundin", [">15 €, Rasen und Kanten. Hecke kostet extra.", "<Prima, bis Samstag!"]],
 ["d", "list", "Danach", ["Preis halten", "Zeit notieren", "Nächstes Mal anpassen"]]],
[["a", "chat", "Customer", ["<How much to mow the lawn?", "-Hm, let's see …"]],
 ["b", "sum", "Lawn, small garden", ["Work, 1 h>€12", "Travel>€2", "Fuel>€1", "=Fixed price>€15"]],
 ["c", "chat", "Customer", [">€15, lawn and edges. The hedge is extra.", "<Great, see you Saturday!"]],
 ["d", "list", "Afterwards", ["Keep the price", "Note the time", "Adjust next time"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','choice');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d"]);
