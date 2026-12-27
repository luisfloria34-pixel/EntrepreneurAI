auto(L([["a", "chat", "Café", ["<Und noch eine Farbe?", "<Und noch ein Entwurf?", "<Und das Schild auch?"]],
 ["b", "paper", "Paket Speisekarte", ["1 Karte, 2 Seiten", "60 €", "Fertig in 7 Tagen", "*2 Korrekturen inklusive"]],
 ["c", "sum", "Rechnung", ["Preis>60 €", "Zeit>4 Std.", "=Pro Stunde>15 €"]],
 ["d", "chat", "Café", ["<Noch ein Schild dazu?", ">Gern! Das kostet 20 € extra."]]],
[["a", "chat", "Café", ["<Another colour?", "<Another draft?", "<And the sign too?"]],
 ["b", "paper", "Menu package", ["1 menu, 2 pages", "€60", "Done in 7 days", "*2 changes included"]],
 ["c", "sum", "Maths", ["Price>€60", "Time>4 h", "=Per hour>€15"]],
 ["d", "chat", "Café", ["<A sign as well?", ">Sure! That is €20 extra."]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','slide',{a:L('Stunden','Hours'),b:L('Paket','Package'),c:L('Pro Stunde','Per hour'),max:10,from:8,right:5,f:v=>[v,EUR(60),EUR(Math.round(60/v)),v>5]});
start(["a", "b", "c", "d"]);
