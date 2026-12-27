auto(L([["a", "big", "Konto", ["*200 €", "Davon ist nicht alles dein Geld."]],
 ["b", "sum", "Mai · Beispiel", ["Kosten>− 70 €", "Rücklage>− 40 €", "=Bleibt>90 €"]],
 ["c", "list", "Letzter Sonntag im Monat", ["Einnahmen", "Ausgaben", "Rücklage", "Ein Satz: Was lief gut?"]],
 ["d", "bull", "Tipp", ["Jeden Beleg fotografieren. Sofort."]]],
[["a", "big", "Account", ["*€200", "Not all of it is your money."]],
 ["b", "sum", "May · example", ["Costs>− €70", "Savings>− €40", "=Left>€90"]],
 ["c", "list", "Last Sunday of the month", ["Income", "Costs", "Savings", "One sentence: what went well?"]],
 ["d", "bull", "Tip", ["Photograph every receipt. Right away."]]]));
at_('a.e+.25','t1','choice');at_('b.e+.25','t2','sort');at_('c.e+.25','t3','choice');
start(["a", "b", "c", "d"]);
