auto(L([["a", "tiles", "Bild", ["😨 1/3 + 1/4", "🍕 Pizza"]],
 ["b", "steps", "", ["Ich zeige", "Wir zusammen", "*Du allein"]],
 ["c", "bars", "Redezeit · Ziel", ["Du>30 %", "**Schüler>70 %"]],
 ["d", "chat", "Tim, 6b", ["<Kommt 2/7 raus?", ">Zeig mir mal Zeile zwei."]]],
[["a", "tiles", "Picture", ["😨 1/3 + 1/4", "🍕 Pizza"]],
 ["b", "steps", "", ["I show", "We together", "*You alone"]],
 ["c", "bars", "Talking time · goal", ["You>30 %", "**Pupil>70 %"]],
 ["d", "chat", "Tim, 6b", ["<Is it 2/7?", ">Show me line two."]]]));
at_('b.e+.25','t1','match');at_('c.e+.25','t2','choice');
start(["a", "b", "c", "d"]);
