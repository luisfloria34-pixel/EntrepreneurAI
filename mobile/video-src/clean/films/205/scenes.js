auto(L([["a", "chat", "Frau Linde", ["<Hm. Ich dachte an etwas ganz anderes."]],
 ["b", "steps", "", ["Tag 1: Skizze", "Tag 3: Entwurf", "*Tag 7: Fertig"]],
 ["c", "chat", "Feedback", ["-Gefällt es Ihnen?", ">Was soll der Gast zuerst sehen?"]],
 ["d", "list", "Übergabe", ["PDF zum Drucken", "So bestellst du nach", "Rechnung", "Pünktlich"]]],
[["a", "chat", "Ms Linde", ["<Hm. I had something totally different in mind."]],
 ["b", "steps", "", ["Day 1: sketch", "Day 3: draft", "*Day 7: final"]],
 ["c", "chat", "Feedback", ["-Do you like it?", ">What should the guest see first?"]],
 ["d", "list", "Handover", ["PDF for print", "How to reorder", "Invoice", "On time"]]]));
at_('a.e+.25','t1','choice');at_('d.e+.25','t2','match');
start(["a", "b", "c", "d"]);
