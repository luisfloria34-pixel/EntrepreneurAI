auto(L([["a", "tiles", "Vergleich", ["💻 Hell", "👕 Dunkel"]],
 ["b", "steps", "", ["Anziehen", "Waschen", "*Noch mal ansehen"]],
 ["c", "list", "Musterprüfung", ["Farbe wie gedacht", "Größe fällt normal aus", "Stoff fühlt sich gut an", "Lieferung in 6 Tagen"]],
 ["d", "chat", "Kundin", ["<Das sieht ja echt aus! Bestellt."]]],
[["a", "tiles", "Compare", ["💻 Bright", "👕 Dark"]],
 ["b", "steps", "", ["Wear it", "Wash it", "*Look again"]],
 ["c", "list", "Sample check", ["Colour as planned", "Size fits as usual", "Fabric feels good", "Delivered in 6 days"]],
 ["d", "chat", "Customer", ["<That looks so real! Ordered."]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','sort');
start(["a", "b", "c", "d"]);
