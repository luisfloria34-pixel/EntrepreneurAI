auto(L([["a", "chat", "Herr Aras", ["<Kannst du schnell die Zeiten ändern?", ">Klar, ist in deinem Pflegepaket."]],
 ["b", "list", "Pflegepaket", ["2 Änderungen im Monat", "Neue Fotos", "Seite prüfen", "15 € im Monat"]],
 ["c", "bars", "Pflege pro Monat", ["1 Kunde>15 €", "5 Kunden>75 €", "**10 Kunden>150 €"]],
 ["d", "chat", "Herr Aras", ["<Sieht super aus!", ">Soll ich mich auch ums Aktuelle kümmern? 15 € im Monat, jederzeit kündbar."]]],
[["a", "chat", "Mr Aras", ["<Can you quickly change the hours?", ">Sure, it's in your care plan."]],
 ["b", "list", "Care plan", ["2 changes a month", "New photos", "Check the site", "€15 a month"]],
 ["c", "bars", "Care per month", ["1 customer>€15", "5 customers>€75", "**10 customers>€150"]],
 ["d", "chat", "Mr Aras", ["<Looks great!", ">Shall I keep it up to date? €15 a month, cancel any time."]]]));
at_('b.e+.25','t1','choice');at_('d.e+.25','t2','sort');
start(["a", "b", "c", "d"]);
