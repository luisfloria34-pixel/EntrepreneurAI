auto(L([["a", "chat", "Marke", ["<50 € für einen Post über unsere Diät-Pillen!", "-Klar!"]],
 ["b", "list", "Partner-Check", ["Nutze ich selbst", "Hilft meinen Leuten", "Ich darf ehrlich sein"]],
 ["c", "chat", "Post", ["-#danke #liebe #ad (ganz unten)", ">Anzeige · Mein Lieblingstopf für 2-Euro-Rezepte"]],
 ["d", "sum", "Angebot · Beispiel", ["Drehen, 2 Std.>40 €", "Schneiden, 1 Std.>20 €", "Nutzung, 3 Monate>30 €", "=Preis>90 €"]]],
[["a", "chat", "Brand", ["<€50 for a post about our diet pills!", "-Sure!"]],
 ["b", "list", "Partner check", ["I use it myself", "Helps my people", "I may be honest"]],
 ["c", "chat", "Post", ["-#thanks #love #ad (at the very end)", ">Ad · My favourite pot for 2-euro recipes"]],
 ["d", "sum", "Offer · example", ["Filming, 2 h>€40", "Editing, 1 h>€20", "Usage, 3 months>€30", "=Price>€90"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','sort');
start(["a", "b", "c", "d"]);
