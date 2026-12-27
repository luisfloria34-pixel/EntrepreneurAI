auto(L([["a", "chat", "Herr Demir", ["<Die Fenster sind voller Streifen! Unmöglich!", "!2 Minuten warten"]],
 ["b", "steps", "", ["Verstehen", "Lösung mit Datum", "*Einhalten"]],
 ["c", "chat", "Herr Demir", [">Das ärgert mich auch.", ">Ich komme morgen um 9 und mache es neu.", "<Okay. Danke."]],
 ["d", "list", "Deine Grenze", ["Sachlich bleiben", "Grenze sagen", "Eltern oder Freunde holen"]]],
[["a", "chat", "Mr Demir", ["<The windows are full of streaks! Unbelievable!", "!Wait 2 minutes"]],
 ["b", "steps", "", ["Understand", "Fix with a date", "*Keep it"]],
 ["c", "chat", "Mr Demir", [">That annoys me too.", ">I will come tomorrow at 9 and redo it.", "<Okay. Thanks."]],
 ["d", "list", "Your limit", ["Stay factual", "Say your limit", "Bring in parents or friends"]]]));
at_('a.e+.25','t1','choice');at_('b.e+.25','t2','choice');at_('d.e+.25','t3','sort');
start(["a", "b", "c", "d"]);
