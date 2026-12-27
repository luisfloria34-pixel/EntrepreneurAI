auto(L([["a", "tiles", "Dein Studio", ["📱 Handy", "🪟 Fenster", "📚 Bücherstapel", "🤫 Ruhe"]],
 ["b", "chat", "Position", ["-Fenster hinter dir: Schatten", ">Fenster vor dir: klares Gesicht"]],
 ["c", "list", "Vor der Aufnahme", ["Fenster vorne", "Ruhiges Zimmer", "Linse geputzt", "Flugmodus an"]],
 ["d", "steps", "", ["Aufnehmen in 3 Teilen", "Pausen rausschneiden", "*Untertitel dazu"]]],
[["a", "tiles", "Your studio", ["📱 Phone", "🪟 Window", "📚 Pile of books", "🤫 Quiet"]],
 ["b", "chat", "Position", ["-Window behind you: shadow", ">Window in front: clear face"]],
 ["c", "list", "Before recording", ["Window in front", "Quiet room", "Lens cleaned", "Flight mode on"]],
 ["d", "steps", "", ["Record in 3 parts", "Cut the pauses", "*Add captions"]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','sort');
start(["a", "b", "c", "d"]);
