auto(L([["a", "bull", "Frage", ["Wen nervt gerade etwas?"]],
 ["b", "chat", "Nachbar", ["<Neu kostet das 32 €!", ">Ich habe es noch. Kaum benutzt."]],
 ["c", "list", "Problem-Check", ["Kommt oft vor", "Nervt wirklich", "Jemand zahlt schon"]],
 ["d", "chat", "Fragen", ["-Findest du meine Idee gut?", ">Was hat dich zuletzt genervt?"]],
 ["e", "paper", "Notizen", ["Drei Gespräche", "Oma: Handy zu kompliziert", "Herr Demir: Rad quietscht", "*Frau Klein: Rad quietscht auch"]]],
[["a", "bull", "Question", ["Who is annoyed right now?"]],
 ["b", "chat", "Neighbour", ["<A new one is €32!", ">I still have it. Hardly used."]],
 ["c", "list", "Problem check", ["Happens often", "Really annoys", "Someone already pays"]],
 ["d", "chat", "Questions", ["-Do you like my idea?", ">What annoyed you lately?"]],
 ["e", "paper", "Notes", ["Three talks", "Grandma: phone too complicated", "Mr Demir: bike squeaks", "*Ms Klein: bike squeaks too"]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','sort');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d", "e"]);
