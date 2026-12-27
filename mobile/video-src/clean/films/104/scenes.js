auto(L([["a", "bull", "Dein Ruf", ["Wer kommt, wenn er sagt, er kommt, bleibt im Kopf."]],
 ["b", "chat", "Frau Klein", [">Samstag, 10 Uhr, steht fest.", ">Bis morgen um 10!", ">Ist alles gut geworden?"]],
 ["c", "steps", "", ["Sofort schreiben", "*Neuer Termin"]],
 ["d", "tiles", "Fotos", ["📷 Vorher", "✨ Nachher"]]],
[["a", "bull", "Your name", ["Show up when you said you would. People remember."]],
 ["b", "chat", "Ms Klein", [">Saturday, 10 am, is fixed.", ">See you tomorrow at 10!", ">Is everything fine?"]],
 ["c", "steps", "", ["Write at once", "*New date"]],
 ["d", "tiles", "Photos", ["📷 Before", "✨ After"]]]));
at_('b.e+.25','t1','match');at_('c.e+.25','t2','choice');at_('d.e+.25','t3','choice');
start(["a", "b", "c", "d"]);
