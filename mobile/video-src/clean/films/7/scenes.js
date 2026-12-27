auto(L([["a", "chat", "Ben", ["<Hab bezahlt! 🧾 Zahlung.jpg", "!Dein Konto: noch nichts da"]],
 ["b", "steps", "", ["Verpacken", "Adresse prüfen", "*Beleg aufheben"]],
 ["c", "chat", "Unbekannt", ["<Hol dein Geld ab: bit.xy/geld24", "!Löschen und melden"]],
 ["d", "chat", "Ben", ["<Angekommen, super!", ">Freut mich! Magst du mich bewerten?"]],
 ["e", "sum", "Kassenbuch", ["Jacke verkauft>+ 17 €", "Karton>− 2 €", "Datum>12. Mai", "=Gewinn>15 €"]]],
[["a", "chat", "Ben", ["<Paid! 🧾 payment.jpg", "!Your account: nothing yet"]],
 ["b", "steps", "", ["Pack it", "Check address", "*Keep receipt"]],
 ["c", "chat", "Unknown", ["<Collect your money: bit.xy/cash24", "!Delete and report"]],
 ["d", "chat", "Ben", ["<It arrived, great!", ">Glad to hear! Would you leave a review?"]],
 ["e", "sum", "Cash book", ["Jacket sold>+ €17", "Box>− €2", "Date>12 May", "=Profit>€15"]]]));
at_('a.e+.25','t1','choice');at_('b.e+.25','t2','match');at_('c.e+.25','t3','sort');
start(["a", "b", "c", "d", "e"]);
