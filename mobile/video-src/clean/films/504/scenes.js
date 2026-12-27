auto(L([["a", "bull", "Halt", ["Ohne Pflichtseiten gehen wir nicht online."]],
 ["b", "list", "Fußzeile", ["Impressum", "Datenschutz", "Auf jeder Seite verlinkt"]],
 ["c", "chat", "Bilder", ["-Aus der Bildersuche", ">Selbst fotografiert", ">Mit Lizenz gekauft"]],
 ["d", "chat", "Salon Aras", [">Bitte schick mir Impressum und Datenschutz. Dein Verband oder ein Anwalt hilft dabei.", "<Mache ich!"]]],
[["a", "bull", "Stop", ["We don't go online without the legal pages."]],
 ["b", "list", "Footer", ["Company details", "Privacy policy", "Linked on every page"]],
 ["c", "chat", "Pictures", ["-From image search", ">Taken yourself", ">Bought with a licence"]],
 ["d", "chat", "Salon Aras", [">Please send me your legal texts. Your trade body or a lawyer can help.", "<Will do!"]]]));
at_('c.e+.25','t1','sort');at_('d.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
