auto(L([["a", "bars", "Schauen noch zu · Beispiel", ["Start>100 %", "Nach „Hallo Leute“>40 %"]],
 ["b", "chat", "3 Einstiege", [">Abendessen für 2 Euro.", ">Warum klebt dein Reis?", ">Diesen Fehler machte ich ein Jahr."]],
 ["c", "steps", "", ["0–2 Sek.: Versprechen", "2–15 Sek.: Zeigen", "*Ende: Ein Satz zum Merken"]],
 ["d", "chat", "Kommentar", ["<Und wo war jetzt das Rezept??", "!Vertrauen weg"]]],
[["a", "bars", "Still watching · example", ["Start>100 %", "After “hey guys”>40 %"]],
 ["b", "chat", "3 openings", [">Dinner for 2 euros.", ">Why is your rice sticky?", ">I made this mistake for a year."]],
 ["c", "steps", "", ["0–2 s: promise", "2–15 s: show", "*End: one line to remember"]],
 ["d", "chat", "Comment", ["<So where was the recipe??", "!Trust gone"]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','match');
start(["a", "b", "c", "d"]);
