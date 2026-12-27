auto(L([["a", "chat", "Mutter", ["<Er hat eine Drei! Danke!!"]],
 ["b", "chat", "Mutter", [">Hat jemand aus Tims Klasse gerade Mühe mit Mathe?", "<Ja, Lena! Ich gebe ihrer Mutter deine Nummer."]],
 ["c", "bars", "Pro Stunde · Beispiel", ["Tim allein>15 €", "**Tim und Lena>20 €"]],
 ["d", "list", "Fair", ["Über die Eltern", "Niemanden drängen", "Einnahmen notieren"]]],
[["a", "chat", "Mother", ["<He passed! Thank you!!"]],
 ["b", "chat", "Mother", [">Is anyone in Tim's class struggling with maths?", "<Yes, Lena! I'll give her mother your number."]],
 ["c", "bars", "Per hour · example", ["Tim alone>€15", "**Tim and Lena>€20"]],
 ["d", "list", "Fair", ["Through the parents", "Never push", "Note your income"]]]));
at_('a.e+.25','t1','choice');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
