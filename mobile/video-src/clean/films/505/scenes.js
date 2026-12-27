auto(L([["a", "chat", "Herr Aras", ["<Mach mal schnell eine Website. Was kostet das?", ">Was soll drauf? Dann rechne ich."]],
 ["b", "paper", "Angebot", ["1 Seite, 4 Bausteine", "10 Fotos, mache ich", "240 €", "*Fertig 14. Juni, 2 Korrekturen"]],
 ["c", "sum", "Rechnung", ["Aufbau>7 Std.", "Fotos>2 Std.", "Korrekturen>3 Std.", "=Zusammen>12 Std."]],
 ["d", "sum", "Zahlung", ["Zum Start>120 €", "Nach Abgabe>120 €", "=Gesamt>240 €"]]],
[["a", "chat", "Mr Aras", ["<Just make a quick website. How much?", ">What should be on it? Then I'll work it out."]],
 ["b", "paper", "Offer", ["1 page, 4 blocks", "10 photos, by me", "€240", "*Done 14 June, 2 changes"]],
 ["c", "sum", "Maths", ["Building>7 h", "Photos>2 h", "Changes>3 h", "=Total>12 h"]],
 ["d", "sum", "Payment", ["At the start>€120", "On delivery>€120", "=Total>€240"]]]));
at_('c.e+.25','t1','choice');at_('d.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
