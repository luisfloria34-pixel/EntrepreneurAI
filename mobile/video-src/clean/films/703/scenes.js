auto(L([["a", "big", "Verkaufspreis", ["*22 €", "Gehört noch nicht dir."]],
 ["b", "sum", "Pro Shirt · Beispiel", ["Druck>− 10 €", "Versand>− 4 €", "Gebühr>− 2 €", "=Bleibt>6 €"]],
 ["c", "bars", "Gewinn pro Shirt", ["**Ohne Rabatt>6,00 €", "10 % Rabatt>3,80 €"]],
 ["d", "list", "Vor dem Listen", ["Alle Kosten notiert", "Gewinn mindestens 5 €", "Rabatt eingeplant"]]],
[["a", "big", "Selling price", ["*€22", "Not yours yet."]],
 ["b", "sum", "Per shirt · example", ["Print>− €10", "Shipping>− €4", "Fee>− €2", "=Left>€6"]],
 ["c", "bars", "Profit per shirt", ["**No discount>€6.00", "10 % off>€3.80"]],
 ["d", "list", "Before listing", ["All costs noted", "Profit at least €5", "Discount planned"]]]));
at_('b.e+.25','t1','slide',{a:L('Preis','Price'),b:L('Kosten','Costs'),c:L('Gewinn','Profit'),max:32,from:18,right:24,f:v=>[EUR(v),EUR(16),EUR(v-16),v<24]});at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
