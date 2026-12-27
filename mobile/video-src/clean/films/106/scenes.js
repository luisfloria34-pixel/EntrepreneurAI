auto(L([["a", "chat", "Frau Klein", ["<Mein Nachbar hat gefragt, wer das so gut macht!"]],
 ["b", "chat", "Frau Klein", [">Wer im Haus hat auch schmutzige Fenster?", "<Herr Demir, zweiter Stock!"]],
 ["c", "bars", "Rechenbeispiel", ["Start>1", "Dann>2", "**Danach>4"]],
 ["d", "list", "Danke", ["Nachricht am selben Tag", "3 € weniger beim nächsten Mal", "Ehrlich gemeint"]],
 ["e", "list", "Sauber bleiben", ["Gewerbe prüfen", "Einnahmen notieren", "Eltern fragen"]]],
[["a", "chat", "Ms Klein", ["<My neighbour asked who does such good work!"]],
 ["b", "chat", "Ms Klein", [">Who else here has dirty windows?", "<Mr Demir, second floor!"]],
 ["c", "bars", "Example", ["Start>1", "Then>2", "**After>4"]],
 ["d", "list", "Thank you", ["Message the same day", "€3 off next time", "Honestly meant"]],
 ["e", "list", "Keep it clean", ["Check registration", "Note your income", "Ask your parents"]]]));
at_('a.e+.25','t1','choice');at_('d.e+.25','t2','sort');at_('b.e+.25','t3','choice');
start(["a", "b", "c", "d", "e"]);
