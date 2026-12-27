auto(L([["a", "chat", "Unbekannt", ["<Zahle sofort! Klick hier: post-geld.xy", "!Nicht klicken"]],
 ["b", "list", "So tricksen sie", ["Druck machen", "Link statt App", "„Zu viel gezahlt, schick zurück“", "„Zahl als Freunde“"]],
 ["c", "chat", "Käufer", ["<Gib mir deine Nummer, dann per WhatsApp", ">Lieber hier im Chat."]],
 ["d", "steps", "", ["Eltern Bescheid sagen", "Bank anrufen", "*Passwort ändern"]]],
[["a", "chat", "Unknown", ["<Paying now! Click: post-cash.xy", "!Don't click"]],
 ["b", "list", "How they trick you", ["Create pressure", "Link instead of the app", "“Paid too much, send it back”", "“Pay as friends”"]],
 ["c", "chat", "Buyer", ["<Give me your number, let's use WhatsApp", ">I'd rather stay in this chat."]],
 ["d", "steps", "", ["Tell your parents", "Call the bank", "*Change password"]]]));
at_('b.e+.25','t1','sort');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
