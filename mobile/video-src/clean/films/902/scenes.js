auto(L([["a", "bars", "Gleiche Jacke · Beispiel", ["Angeboten>40", "**Verkauft>22"]],
 ["b", "paper", "Verkauft", ["18 € · 20 € · 22 € · 24 € · 60 €", "*Mitte: 22 €", "60 € war neu mit Etikett"]],
 ["c", "sum", "Dein Höchstpreis", ["Verkauf>22 €", "Versand>− 5 €", "Gewinn>− 7 €", "=Einkauf bis>10 €"]],
 ["d", "chat", "Flohmarkt", ["<15 €, letzter Preis!", ">Danke, dann nicht. Schönen Tag!"]]],
[["a", "bars", "Same jacket · example", ["Listed>40", "**Sold>22"]],
 ["b", "paper", "Sold", ["€18 · €20 · €22 · €24 · €60", "*Middle: €22", "€60 was new with tags"]],
 ["c", "sum", "Your top price", ["Sale>€22", "Shipping>− €5", "Profit>− €7", "=Pay up to>€10"]],
 ["d", "chat", "Flea market", ["<€15, final price!", ">Thanks, I'll pass. Have a nice day!"]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','slide',{a:L('Einkauf','Purchase'),b:L('Verkauf','Sale'),c:L('Gewinn','Profit'),max:25,from:20,right:15,f:v=>[EUR(v),EUR(30),EUR(25-v),v>15]});
start(["a", "b", "c", "d"]);
