auto(L([["a", "chat", "Mutter", ["<Lernt Tim überhaupt etwas?"]],
 ["b", "paper", "Nach 4 Stunden", ["Kurzer Stand", "Brüche addieren klappt.", "Textaufgaben haken noch.", "*Nächste Woche üben wir genau die."]],
 ["c", "bull", "Ehrlich", ["Ich verspreche Übung, keine Eins."]],
 ["d", "chat", "Mutter", [">Tim hat heute eine schwere Aufgabe dreimal versucht. Dann saß sie.", "<Das freut mich so!"]]],
[["a", "chat", "Mother", ["<Is Tim learning anything at all?"]],
 ["b", "paper", "After 4 lessons", ["Short update", "Adding fractions works.", "Word problems are still hard.", "*Next week we practise exactly those."]],
 ["c", "bull", "Honest", ["I promise practice, not top marks."]],
 ["d", "chat", "Mother", [">Tim tried a hard task three times today. Then he got it.", "<That makes me so happy!"]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
