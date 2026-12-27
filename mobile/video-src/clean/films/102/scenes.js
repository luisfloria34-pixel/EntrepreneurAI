auto(L([["a", "big", "Aushang", ["*3 Sek.", "Lesen oder weitergehen?"]],
 ["b", "paper", "Zettel", ["Fenster schmutzig?", "Ich putze sie samstags", "15 € pro Wohnung", "*Frag nach Lina: 0123 …"]],
 ["c", "tiles", "Orte", ["🛒 Supermarkt", "⚽ Verein", "🏢 Hausflur", "🙋 Erst fragen"]],
 ["d", "chat", "Familie", [">Ich putze samstags Fenster. Wer braucht das?", "<Tante Ayla sucht gerade jemanden!"]],
 ["e", "list", "Sicherheit", ["Nur Vorname", "Keine Adresse", "Nummer der Eltern"]]],
[["a", "big", "Notice board", ["*3 sec", "Read or walk on?"]],
 ["b", "paper", "Flyer", ["Dirty windows?", "I clean them on Saturdays", "€15 per flat", "*Ask for Lina: 0123 …"]],
 ["c", "tiles", "Places", ["🛒 Supermarket", "⚽ Club", "🏢 Hallway", "🙋 Ask first"]],
 ["d", "chat", "Family", [">I clean windows on Saturdays. Who needs that?", "<Aunt Ayla is looking for someone!"]],
 ["e", "list", "Safety", ["First name only", "No address", "Parents' number"]]]));
at_('b.e+.25','t1','sort');at_('c.e+.25','t2','choice');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d", "e"]);
