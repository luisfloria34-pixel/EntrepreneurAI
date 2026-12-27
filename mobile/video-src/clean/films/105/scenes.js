auto(L([["a", "big", "Ein Kunde", ["*15 €", "× 26 Besuche im Jahr"]],
 ["b", "bars", "Umsatz im Jahr · Beispiel", ["Einmal>15 €", "**Alle 2 Wochen>390 €"]],
 ["c", "chat", "Frau Klein", ["<Wow, die glänzen ja!", ">Soll ich in zwei Wochen wiederkommen?"]],
 ["d", "list", "Abo für Fenster", ["Jeder zweite Samstag", "Immer 15 €", "Jederzeit kündbar"]]],
[["a", "big", "One customer", ["*€15", "× 26 visits a year"]],
 ["b", "bars", "Revenue a year · example", ["Once>€15", "**Every 2 weeks>€390"]],
 ["c", "chat", "Ms Klein", ["<Wow, they shine!", ">Shall I come back in two weeks?"]],
 ["d", "list", "Window plan", ["Every second Saturday", "Always €15", "Cancel any time"]]]));
at_('a.e+.25','t1','choice');at_('b.e+.25','t2','choice');at_('d.e+.25','t3','sort');
start(["a", "b", "c", "d"]);
