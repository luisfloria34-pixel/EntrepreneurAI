auto(L([["a", "chat", "Am Stand", ["<Süß! Gibt es den auch in Blau?", "<Hm, etwas groß für meinen Schlüssel."]],
 ["b", "list", "Packliste", ["10 Stück", "Preisschild, gut lesbar", "30 € Wechselgeld", "Notizblock"]],
 ["c", "chat", "Am Stand", ["-Kann ich helfen?", ">Für wen suchen Sie etwas?", "<Für meine Enkelin!"]],
 ["d", "bars", "Ein Samstag · Beispiel", ["Angefasst>25", "Gekauft>6", "**„Gibt es Blau?“>9"]]],
[["a", "chat", "At the stall", ["<Cute! Do you have it in blue?", "<Hm, a bit big for my keys."]],
 ["b", "list", "Packing list", ["10 pieces", "Clear price tag", "€30 in change", "Notepad"]],
 ["c", "chat", "At the stall", ["-Can I help?", ">Who are you looking for?", "<For my granddaughter!"]],
 ["d", "bars", "One Saturday · example", ["Picked up>25", "Bought>6", "**“In blue?”>9"]]]));
at_('c.e+.25','t1','choice');at_('d.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
