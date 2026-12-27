auto(L([["a", "chat", "Ups", ["<Wo ist meine Rechnung?", "<Und wann kommst du?"]],
 ["b", "list", "Ablauf Fenster", ["Einmal aufschreiben", "Bestätigen", "Putzen", "Foto und Rechnung"]],
 ["c", "paper", "Vorlage", ["Bestätigung", "Hallo [Name], ich komme am [Tag] um [Uhrzeit]. Preis: [Preis].", "*30 Sekunden statt 5 Minuten"]],
 ["d", "tiles", "Prüfen", ["🔁 Jede Woche", "✂️ Weglassen?", "📄 Vorlage?", "🤖 Computer?"]]],
[["a", "chat", "Oops", ["<Where is my invoice?", "<And when are you coming?"]],
 ["b", "list", "Window routine", ["Write it once", "Confirm", "Clean", "Photo and invoice"]],
 ["c", "paper", "Template", ["Confirmation", "Hi [name], I will come on [day] at [time]. Price: [price].", "*30 seconds instead of 5 minutes"]],
 ["d", "tiles", "Check", ["🔁 Every week", "✂️ Drop it?", "📄 Template?", "🤖 Computer?"]]]));
at_('b.e+.25','t1','match');at_('c.e+.25','t2','choice');at_('d.e+.25','t3','sort');
start(["a", "b", "c", "d"]);
