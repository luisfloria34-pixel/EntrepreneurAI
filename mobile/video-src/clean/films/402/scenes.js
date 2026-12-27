auto(L([["a", "bull", "Probestunde", ["Zeig mir deine letzte Arbeit."]],
 ["b", "bars", "Fehler in der Arbeit · Beispiel", ["Rechtschreibung>1", "**Brüche>3", "Zeit>1"]],
 ["c", "chat", "Tim, 6b", [">Wo hörst du meistens auf?", "<Wenn unten zwei verschiedene Zahlen stehen."]],
 ["d", "paper", "Nach 45 Minuten", ["Brüche mit verschiedenem Nenner", "4 Stunden, erst Pizza, dann Zahlen", "*Dienstag, 16 Uhr"]]],
[["a", "bull", "Trial lesson", ["Show me your last test."]],
 ["b", "bars", "Mistakes in the test · example", ["Spelling>1", "**Fractions>3", "Time>1"]],
 ["c", "chat", "Tim, 6b", [">Where do you usually get stuck?", "<When there are two different numbers at the bottom."]],
 ["d", "paper", "After 45 minutes", ["Fractions with different bottoms", "4 lessons, first pizza, then numbers", "*Tuesday, 4 pm"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','sort');
start(["a", "b", "c", "d"]);
