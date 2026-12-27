auto(L([["a", "list", "Signale", ["Woche ausgebucht", "Niemand handelt", "Warteliste"]],
 ["b", "bars", "Umsatz pro Woche", ["10 × 15 €>150 €", "**9 × 18 €>162 €"]],
 ["c", "chat", "Nachricht", [">Ab 1. März kostet es 18 €. Danke für Ihr Vertrauen!", "<Alles klar, bis Samstag."]],
 ["d", "sum", "Preisplan", ["Neue Kunden, ab heute>18 €", "Alte Kunden, bis Februar>15 €", "Alle, ab März>18 €"]]],
[["a", "list", "Signals", ["Week fully booked", "Nobody haggles", "Waiting list"]],
 ["b", "bars", "Revenue per week", ["10 × €15>€150", "**9 × €18>€162"]],
 ["c", "chat", "Message", [">From 1 March it is €18. Thank you for your trust!", "<All right, see you Saturday."]],
 ["d", "sum", "Price plan", ["New customers, from today>€18", "Old customers, until February>€15", "Everyone, from March>€18"]]]));
at_('a.e+.25','t1','slide',{a:L('Kunden','Customers'),b:L('Vorher','Before'),c:L('Jetzt','Now'),max:10,from:5,right:9,f:v=>[v,EUR(150),EUR(v*18),v<9]});at_('b.e+.25','t2','choice');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d"]);
