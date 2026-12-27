auto(L([["a", "chat", "Spam", ["-Sehr geehrte Damen und Herren, wir bieten …"]],
 ["b", "tiles", "Wege", ["🚶 Vorbeigehen", "👋 Bekannte", "🔎 Gesuche"]],
 ["c", "chat", "Café Linde", [">Ihre Karte ist im Dunkeln schwer lesbar.", ">Ich habe eine Seite neu gebaut.", ">Darf ich sie zeigen?"]],
 ["d", "steps", "", ["Nachfragen", "Eine Woche warten", "*Weitergehen"]]],
[["a", "chat", "Spam", ["-Dear Sir or Madam, we offer …"]],
 ["b", "tiles", "Ways", ["🚶 Walk in", "👋 Friends", "🔎 Requests"]],
 ["c", "chat", "Café Linde", [">Your menu is hard to read in the dark.", ">I rebuilt one page.", ">May I show you?"]],
 ["d", "steps", "", ["Follow up", "Wait a week", "*Move on"]]]));
at_('b.e+.25','t1','choice');at_('d.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
