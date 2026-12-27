auto(L([["a", "chat", "Mia", ["<Hallo, ist die Jacke noch da?"]],
 ["b", "list", "Antwort", ["Am selben Tag", "Freundlich", "Frage am Ende"]],
 ["c", "chat", "Mia", ["<Letzter Preis? Ich gebe 5 €.", "!Wunsch 18 € · Grenze 15 €"]],
 ["d", "chat", "Tom", ["<Nee, dann doch nicht.", ">Kein Problem, danke dir!"]],
 ["e", "list", "Sicher treffen", ["Belebter Ort", "Bei Tageslicht", "Zu zweit", "Eltern wissen Bescheid"]]],
[["a", "chat", "Mia", ["<Hi, is the jacket still available?"]],
 ["b", "list", "Answer", ["Same day", "Friendly", "Question at the end"]],
 ["c", "chat", "Mia", ["<Lowest price? I'll give €5.", "!Goal €18 · Limit €15"]],
 ["d", "chat", "Tom", ["<No, I changed my mind.", ">No problem, thank you!"]],
 ["e", "list", "Meet safely", ["Busy place", "In daylight", "Bring someone", "Parents know"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','choice');at_('e.e+.25','t3','sort');
start(["a", "b", "c", "d", "e"]);
