auto(L([["a", "bull", "Hallo", ["Schön, dass du da bist."]],
 ["b", "steps", "", ["Ansehen", "Mitdenken", "*Selbst machen"]],
 ["c", "bars", "Was bleibt · vereinfacht", ["Nie>2", "**Kurz, oft>8", "Lang, einmal>4"]],
 ["d", "big", "Dein Plan", ["Pro Tag", "*10 Min.", "Eine Lektion, dann Pause."]]],
[["a", "bull", "Hello", ["Good to have you here."]],
 ["b", "steps", "", ["Watch", "Think along", "*Do it yourself"]],
 ["c", "bars", "What sticks · simplified", ["Never>2", "**Short, often>8", "Long, once>4"]],
 ["d", "big", "Your plan", ["Per day", "*10 min", "One lesson, then a break."]]]));
at_('b.e+.25','t1','choice');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
