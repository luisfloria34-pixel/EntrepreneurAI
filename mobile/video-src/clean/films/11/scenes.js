auto(L([["a", "bars", "Aufwand · Beispiel", ["Neu gewinnen>5 Std.", "**Behalten>10 Min."]],
 ["b", "steps", "", ["3 Tage: Alles gut?", "4 Wochen: Wieder nötig?", "*Vor der Saison"]],
 ["c", "paper", "Kundenliste", ["Frau Klein", "Hund heißt Bruno", "Klingel kaputt, klopfen", "*Nächster Anruf: 1. März"]],
 ["d", "chat", "Herr Demir", [">Was hätte besser sein können?", "<Ehrlich? Du kamst zweimal zu spät."]]],
[["a", "bars", "Effort · example", ["Win new>5 h", "**Keep>10 min"]],
 ["b", "steps", "", ["3 days: all good?", "4 weeks: need more?", "*Before the season"]],
 ["c", "paper", "Customer list", ["Ms Klein", "Dog is called Bruno", "Bell broken, knock", "*Next call: 1 March"]],
 ["d", "chat", "Mr Demir", [">What could have been better?", "<Honestly? You were late twice."]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','sort');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d"]);
