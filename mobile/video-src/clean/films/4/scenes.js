auto(L([["a", "sum", "Rechnung", ["Einkauf>4 €", "Verkauf>15 €"]],
 ["b", "sum", "Rechnung", ["Versand>− 6 €", "Karton>− 2 €", "=Bleibt>3 €"]],
 ["c", "list", "Kosten", ["Einkauf", "Versand", "Gebühren", "Deine Zeit"]],
 ["d", "bars", "Gleiche Lampe · Beispiel", ["Wunsch>40", "**Verkauft>22"]],
 ["e", "bull", "Merksatz", ["Erst rechnen, dann verkaufen."]]],
[["a", "sum", "Maths", ["Purchase>€4", "Sale>€15"]],
 ["b", "sum", "Maths", ["Shipping>− €6", "Box>− €2", "=Left>€3"]],
 ["c", "list", "Costs", ["Purchase", "Shipping", "Fees", "Your time"]],
 ["d", "bars", "Same lamp · example", ["Wish>40", "**Sold>22"]],
 ["e", "bull", "Remember", ["Do the maths, then sell."]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','slide',{a:L('Preis','Price'),b:L('Einkauf','Purchase'),c:L('Gewinn','Profit'),max:20,from:6,right:12,f:v=>[EUR(v),EUR(4),EUR(v-4),v<12]});at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d", "e"]);
