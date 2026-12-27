auto(L([["a", "big", "Tag 1", ["*0", "Besucher, weil es keiner weiß"]],
 ["b", "steps", "", ["Tipp: 3 Fächer pro Tag", "Beispiel zeigen", "*Link zur Vorlage"]],
 ["c", "bars", "Beispiel", ["Besucher>100", "Angeschaut>30", "**Gekauft>2"]],
 ["d", "chat", "Lerngruppe", [">Darf ich hier meine Vorlage zeigen?", "<Klar, freitags ist Vorstellungstag."]]],
[["a", "big", "Day 1", ["*0", "visitors, because nobody knows"]],
 ["b", "steps", "", ["Tip: 3 subjects a day", "Show an example", "*Link to the template"]],
 ["c", "bars", "Example", ["Visitors>100", "Looked>30", "**Bought>2"]],
 ["d", "chat", "Study group", [">May I show my template here?", "<Sure, Friday is show-and-tell."]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
