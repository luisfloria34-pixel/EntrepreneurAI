auto(L([["a", "chat", "Fremder", ["<Schöne Aussicht. Lindenstraße, oder?", "!Blockieren, Eltern sagen"]],
 ["b", "list", "Hintergrund-Check", ["Keine Straße im Fenster", "Keine Briefe, kein Ausweis", "Kein Schullogo", "Standort aus"]],
 ["c", "chat", "Freund", [">Du bist kurz im Bild. Okay so?", "<Lieber nicht.", ">Alles klar, schneide ich raus."]],
 ["d", "steps", "", ["Screenshot", "Blockieren", "*Eltern oder Lehrer"]]],
[["a", "chat", "Stranger", ["<Nice view. Linden Street, right?", "!Block, tell your parents"]],
 ["b", "list", "Background check", ["No street in the window", "No letters, no ID", "No school logo", "Location off"]],
 ["c", "chat", "Friend", [">You're in it for a second. Okay?", "<Rather not.", ">No problem, I'll cut it."]],
 ["d", "steps", "", ["Screenshot", "Block", "*Parents or teacher"]]]));
at_('b.e+.25','t1','sort');at_('d.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
