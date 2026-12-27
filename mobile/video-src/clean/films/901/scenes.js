auto(L([["a", "tiles", "Zu Hause", ["🎮 Altes Spiel", "🧥 Jacke", "📚 Buch"]],
 ["b", "list", "Schrank-Check", ["Ein Jahr nicht benutzt", "Funktioniert", "Gehört wirklich mir"]],
 ["c", "steps", "", ["3 Teile wählen", "Fotografieren", "*Einstellen"]],
 ["d", "sum", "Erste Woche · Beispiel", ["Spiel>12 €", "Jacke>18 €", "Buch>5 €", "=Startkapital>35 €"]]],
[["a", "tiles", "At home", ["🎮 Old game", "🧥 Jacket", "📚 Book"]],
 ["b", "list", "Wardrobe check", ["Unused for a year", "Works", "Really mine"]],
 ["c", "steps", "", ["Pick 3 items", "Take photos", "*List them"]],
 ["d", "sum", "First week · example", ["Game>€12", "Jacket>€18", "Book>€5", "=Capital>€35"]]]));
at_('b.e+.25','t1','sort');at_('d.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
