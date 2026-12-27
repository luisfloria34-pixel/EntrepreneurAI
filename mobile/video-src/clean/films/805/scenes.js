auto(L([["a", "chat", "Kundin", ["<Leider kaputt angekommen 😢"]],
 ["b", "steps", "", ["Einpacken", "Schütteln", "*Fallen lassen"]],
 ["c", "list", "Vor dem ersten Paket", ["Verpackungsregeln geprüft", "Registriert", "Porto verglichen"]],
 ["d", "paper", "Karte im Paket", ["Danke, Frau Klein!", "Von Hand gemacht von Lina", "*Noch einen? Schreib mir einfach."]]],
[["a", "chat", "Customer", ["<Sadly it arrived broken 😢"]],
 ["b", "steps", "", ["Pack", "Shake", "*Drop"]],
 ["c", "list", "Before the first parcel", ["Packaging rules checked", "Registered", "Postage compared"]],
 ["d", "paper", "Card in the parcel", ["Thank you, Ms Klein!", "Handmade by Lina", "*Want another? Just message me."]]]));
at_('a.e+.25','t1','choice');at_('b.e+.25','t2','match');
start(["a", "b", "c", "d"]);
