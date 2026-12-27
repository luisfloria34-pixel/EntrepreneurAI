auto(L([["a", "chat", "Rechnung", ["-8 € − 2 € = 6 € Gewinn", "!Und deine Zeit?"]],
 ["b", "sum", "Pro Anhänger", ["Verpackung>− 1 €", "Gebühr>− 1 €", "Arbeit>30 Min.", "=Bleibt>4 €"]],
 ["c", "big", "Dein Stundenlohn", ["*8 €", "Zufrieden damit?"]],
 ["d", "bars", "Minuten pro Stück · Beispiel", ["Einzeln>30", "**Zehn auf einmal>18"]]],
[["a", "chat", "Maths", ["-€8 − €2 = €6 profit", "!And your time?"]],
 ["b", "sum", "Per key ring", ["Packaging>− €1", "Fee>− €1", "Work>30 min", "=Left>€4"]],
 ["c", "big", "Your hourly pay", ["*€8", "Happy with that?"]],
 ["d", "bars", "Minutes per piece · example", ["One by one>30", "**Ten at once>18"]]]));
at_('b.e+.25','t1','choice');at_('d.e+.25','t2','slide',{a:L('Preis','Price'),b:L('Kosten','Cost'),c:L('Pro Stunde','Per hour'),max:14,from:6,right:9,f:v=>[EUR(v),EUR(4),EUR((v-4)*3),v<9]});
start(["a", "b", "c", "d"]);
