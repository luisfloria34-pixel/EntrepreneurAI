// Brings the static pages up to the current state of the app: screens, films, certificates, business cockpit, flame discount, terms. Pictures come from the Worker app-media (/m/).
// l: lesson line · c: certificate step [old title, new title, old line, new line] · f: film line · a: film label · r: flame line · y: price line · t: two tiles [title, line, picture] · g: free/plus lines [old, new] · q: extra questions
const X={
de:{l:['Zwei Sätze Theorie. Dann bist du dran.','Video ansehen, machen, Beweisfoto schicken.'],c:['Bon holen','Zertifikat holen','Für alles, was du wirklich gemacht hast.','10 Fragen je Kapitel. Ab 8 richtigen bestanden.'],
f:'74 Videos. Stimme Deutsch oder Englisch, KI-erzeugt. Untertitel in fünf Sprachen.',a:'Ausschnitt aus Video 1: Jedes Geschäft löst ein Problem. Play / Pause',
r:'7 Tage dranbleiben plus Prüfung 1: −30 %. 30 Tage: −50 %. Aufs Jahres-Abo. Dazu eine Community, die mitlernt.',y:'Mit brennender Flamme sparst du bis zu 50 % aufs Jahres-Abo.',
t:[['Kenne deine Zahlen.','Gewinn, Kunden und 10 Business-Fälle zum Rechnen.','business'],['Prompt-Dateien zum Mitnehmen.','23 Vorlagen für ChatGPT, Claude und andere Chatbots.','prompt']],
g:[['Kapitel 1: Videos und Prüfung','Kapitel 1 mit Prüfung, 3 Business-Fälle'],['Dein Business-Modell komplett','Dein Modell komplett, alle Business-Fälle']],
q:[['Was ist gratis?','Kapitel 1 mit allen Videos und Prüfung, 3 Business-Fälle und 3 Coach-Fragen am Tag. Neue Konten testen dazu 3 Tage Plus.'],['In welchen Sprachen gibt es die App?','Deutsch, Englisch, Französisch, Spanisch und Portugiesisch. Die Videos sprechen Deutsch oder Englisch, Untertitel gibt es in allen fünf.']],
shot:'App-Screen',d:['25. Dezember 2026','27. Dezember 2026'],w:['Der Test endet von selbst.','3 der 10 Business-Fälle sind kostenlos, alle gibt es mit Plus und Pro.'],
b:'Solange dein Streak läuft, sind neue Jahres-Abos günstiger: 30 % ab 7 Tagen Streak mit bestandener Prüfung zu Kapitel 1, 50 % ab 30 Tagen Streak. Es zählt der höhere Rabatt. Den Preis zeigt dir der Store vor dem Kauf. Er bleibt, solange das Abo ohne Unterbrechung läuft. Keine Barauszahlung. XP und Zertifikate haben keinen Geldwert. Zertifikate sind kein staatlich anerkannter Abschluss.',
v:['selbst eingetragene Einnahmen','selbst eingetragene Einnahmen, Prüfungen, gelöste Business-Fälle, Zahlen deines Business','Kundenliste im Bereich Business: bleibt nur auf deinem Handy']},
en:{l:['Two sentences of theory. Then it’s your turn.','Watch the video, do it, send a proof photo.'],c:['Get your receipt','Get your certificate','For everything you actually did.','10 questions per chapter. 8 right means passed.'],
f:'74 videos. German or English voice, AI-generated. Captions in five languages.',a:'Clip from video 1: every business solves a problem. Play / Pause',
r:'Keep going for 7 days and pass exam 1: −30%. 30 days: −50%. On the yearly plan. Plus a community that learns with you.',y:'While your flame burns, you save up to 50% on the yearly plan.',
t:[['Know your numbers.','Profit, customers and 10 business cases to work out.','business'],['Prompt files to keep.','23 templates for ChatGPT, Claude and other chatbots.','prompt']],
g:[['Chapter 1: videos and exam','Chapter 1 with exam, 3 business cases'],['Your business model, complete','Your model, complete, all business cases']],
q:[['What is free?','Chapter 1 with all its videos and the exam, 3 business cases and 3 coach questions a day. New accounts also try Plus for 3 days.'],['Which languages does the app have?','German, English, French, Spanish and Portuguese. The videos speak German or English, with captions in all five.']],
shot:'App screen',d:['25 December 2026','27 December 2026'],w:['The trial ends by itself.','3 of the 10 business cases are free, all of them come with Plus and Pro.'],
b:'While your streak is alive, new yearly plans cost less: 30% off from a 7-day streak with a passed chapter 1 exam, 50% off from a 30-day streak. The higher discount counts. The store shows you the price before you buy. It stays as long as the subscription runs without a break. No cash value. XP and certificates have no monetary value. Certificates are not a state-recognised qualification.',
v:['earnings you enter yourself','earnings you enter yourself, exams, solved business cases, the numbers of your business','Customer list in the Business area: stays on your phone only']},
fr:{l:['Deux phrases de théorie. Puis à toi.','Regarde la vidéo, passe à l’action, envoie une photo.'],c:['Prends ton ticket','Obtiens ton certificat','Pour tout ce que tu as vraiment fait.','10 questions par chapitre. Réussi dès 8 bonnes réponses.'],
f:'74 vidéos. Voix allemande ou anglaise générée par IA. Sous-titres en cinq langues.',a:'Extrait de la vidéo 1 : chaque business résout un problème. Play / Pause',
r:'7 jours d’affilée et examen 1 réussi : −30 %. 30 jours : −50 %. Sur l’abonnement annuel. Et une communauté qui apprend avec toi.',y:'Tant que ta flamme brûle, jusqu’à 50 % de réduction sur l’abonnement annuel.',
t:[['Connais tes chiffres.','Bénéfice, clients et 10 cas pratiques à calculer.','business'],['Des fichiers de prompts à garder.','23 modèles pour ChatGPT, Claude et d’autres chatbots.','prompt']],
g:[['Chapitre 1 : vidéos et examen','Chapitre 1 avec examen, 3 cas pratiques'],['Ton modèle de business complet','Ton modèle complet, tous les cas pratiques']],
q:[['Qu’est-ce qui est gratuit ?','Le chapitre 1 avec toutes ses vidéos et l’examen, 3 cas pratiques et 3 questions au coach par jour. Les nouveaux comptes essaient aussi Plus pendant 3 jours.'],['En quelles langues existe l’app ?','Allemand, anglais, français, espagnol et portugais. Les vidéos parlent allemand ou anglais, avec des sous-titres dans les cinq langues.']],
shot:'Écran de l’app',d:['25 décembre 2026','27 décembre 2026'],w:['L’essai se termine tout seul.','3 des 10 cas pratiques sont gratuits, tous sont inclus dans Plus et Pro.'],
b:'Tant que ta série continue, les nouveaux abonnements annuels coûtent moins cher : 30 % dès 7 jours de série avec l’examen du chapitre 1 réussi, 50 % dès 30 jours de série. La réduction la plus élevée compte. Le store affiche le prix avant l’achat. Il reste valable tant que l’abonnement continue sans interruption. Pas de paiement en espèces. Les XP et les certificats n’ont aucune valeur monétaire. Les certificats ne sont pas un diplôme reconnu par l’État.',
v:['revenus saisis par toi','revenus saisis par toi, examens, cas pratiques résolus, chiffres de ton business','Liste de clients dans l’espace Business : reste uniquement sur ton téléphone']},
es:{l:['Dos frases de teoría. Luego te toca.','Mira el vídeo, hazlo y envía una foto.'],c:['Recoge tu tique','Consigue tu certificado','Por todo lo que has hecho de verdad.','10 preguntas por capítulo. Apruebas con 8 aciertos.'],
f:'74 vídeos. Voz en alemán o inglés generada por IA. Subtítulos en cinco idiomas.',a:'Fragmento del vídeo 1: todo negocio resuelve un problema. Play / Pause',
r:'7 días seguidos y el examen 1 aprobado: −30 %. 30 días: −50 %. En el plan anual. Y una comunidad que aprende contigo.',y:'Mientras tu llama arda, ahorras hasta un 50 % en el plan anual.',
t:[['Conoce tus números.','Beneficio, clientes y 10 casos de negocio para calcular.','business'],['Archivos de prompts para ti.','23 plantillas para ChatGPT, Claude y otros chatbots.','prompt']],
g:[['Capítulo 1: vídeos y examen','Capítulo 1 con examen, 3 casos de negocio'],['Tu modelo de negocio completo','Tu modelo completo, todos los casos de negocio']],
q:[['¿Qué es gratis?','El capítulo 1 con todos sus vídeos y el examen, 3 casos de negocio y 3 preguntas al coach al día. Las cuentas nuevas también prueban Plus 3 días.'],['¿En qué idiomas está la app?','Alemán, inglés, francés, español y portugués. Los vídeos hablan alemán o inglés, con subtítulos en los cinco idiomas.']],
shot:'Pantalla de la app',d:['25 de diciembre de 2026','27 de diciembre de 2026'],w:['La prueba termina sola.','3 de los 10 casos de negocio son gratis, todos vienen con Plus y Pro.'],
b:'Mientras siga tu racha, los nuevos planes anuales cuestan menos: un 30 % desde 7 días de racha con el examen del capítulo 1 aprobado y un 50 % desde 30 días de racha. Cuenta el descuento más alto. La tienda te muestra el precio antes de comprar. Se mantiene mientras la suscripción siga sin interrupción. No canjeable por dinero. Los XP y los certificados no tienen valor monetario. Los certificados no son un título oficial.',
v:['ingresos que anotas tú','ingresos que anotas tú, exámenes, casos de negocio resueltos, números de tu negocio','Lista de clientes en la sección de negocio: se queda solo en tu móvil']},
pt:{l:['Duas frases de teoria. Depois é com você.','Veja o vídeo, faça e envie uma foto.'],c:['Pegue seu recibo','Ganhe seu certificado','Por tudo o que você fez de verdade.','10 perguntas por capítulo. Com 8 certas, você passa.'],
f:'74 vídeos. Voz em alemão ou inglês gerada por IA. Legendas em cinco idiomas.',a:'Trecho do vídeo 1: todo negócio resolve um problema. Play / Pause',
r:'7 dias seguidos e a prova 1 concluída: −30%. 30 dias: −50%. No plano anual. E uma comunidade que aprende com você.',y:'Enquanto sua chama estiver acesa, você economiza até 50% no plano anual.',
t:[['Conheça seus números.','Lucro, clientes e 10 casos de negócio para calcular.','business'],['Arquivos de prompts para levar.','23 modelos para ChatGPT, Claude e outros chatbots.','prompt']],
g:[['Capítulo 1: vídeos e prova','Capítulo 1 com prova, 3 casos de negócio'],['Seu modelo de negócio completo','Seu modelo completo, todos os casos de negócio']],
q:[['O que é grátis?','O capítulo 1 com todos os vídeos e a prova, 3 casos de negócio e 3 perguntas ao coach por dia. Contas novas também testam o Plus por 3 dias.'],['Em quais idiomas o app existe?','Alemão, inglês, francês, espanhol e português. Os vídeos falam alemão ou inglês, com legendas nos cinco idiomas.']],
shot:'Tela do app',d:['25 de dezembro de 2026','27 de dezembro de 2026'],w:['O teste termina sozinho.','3 dos 10 casos de negócio são grátis, todos vêm com Plus e Pro.'],
b:'Enquanto sua sequência continuar, novos planos anuais custam menos: 30% a partir de 7 dias de sequência com a prova do capítulo 1 concluída, 50% a partir de 30 dias de sequência. Vale o desconto maior. A loja mostra o preço antes da compra. Ele continua enquanto a assinatura seguir sem interrupção. Sem troca por dinheiro. XP e certificados não têm valor monetário. Os certificados não são um diploma reconhecido pelo Estado.',
v:['ganhos anotados por você','ganhos anotados por você, provas, casos de negócio resolvidos, números do seu negócio','Lista de clientes na área de negócio: fica só no seu celular']}
};
export function fresh(html,path){
  const l=(path.match(/^\/(de|en|fr|es|pt)(\/|$)/)||[])[1],x=X[l];if(!x)return html;
  const all=(a,b)=>{html=html.split(a).join(b)},one=(re,f)=>{html=html.replace(re,f)};
  if(!/^\/\w\w\/?$/.test(path)){ // terms and privacy
    const terms=/<h2>10\. [^<]*<\/h2>\s*<p>[^<]*(?:500 XP)[^<]*<\/p>/;
    if(terms.test(html)){one(terms,m=>m.replace(/<p>[^<]*<\/p>/,()=>'<p>'+x.b+'</p>'));one(x.w[0],()=>x.w[0]+' '+x.w[1]);all(x.d[0],x.d[1])}
    else if(html.includes(x.v[0]+'</li>')){one(x.v[0]+'</li>',()=>x.v[1]+'</li><li>'+x.v[2]+'</li>');all(x.d[0],x.d[1])}
    return html;
  }
  const pic=(n,alt)=>'<span class="phone"><img src="/m/'+l+'-'+n+'.webp" width="640" height="1385" alt="'+x.shot+': '+alt+'" loading="lazy"></span>';
  all(x.l[0],x.l[1]);all(x.c[0],x.c[1]);all(x.c[2],x.c[3]);for(const [a,b] of x.g)all(a,b);
  one(/\/assets\/s\/(\w\w)-(\w+)\.webp/g,(m,a,n)=>'/m/'+a+'-'+({bon:'cert',coach:'home'}[n]||n)+'.webp');
  const v=l==='de'?'de':'en';
  one(/(<section class="films".*?<p class="lead">).*?(<\/p>)/s,(m,a,b)=>a+x.f+b);
  one(/(<button type="button" class="phone wide" aria-label=")[^"]*"/,(m,a)=>a+x.a+'"');
  all('/assets/film.mp4','/m/film-'+v+'.mp4');all('/assets/film.webp','/m/film-'+v+'.webp');
  one(/(<div id="rewards">.*?<p class="lead">).*?(<\/p>)/s,(m,a,b)=>a+x.r+b);
  one(/<\/div><\/div><\/section>\s*<section class="prices"/,m=>'</div>'+x.t.map(([h,p,n])=>'<div><h2>'+h+'</h2><p class="lead">'+p+'</p>'+pic(n,h)+'</div>').join('')+'</div></section>\n<section class="prices"');
  one(/(<section class="prices".*?<p class="lead">.*?)(<\/p>)/s,(m,a,b)=>a+' '+x.y+b);
  one(/(<section class="faq".*)(<\/div><\/div><\/section>\s*<section class="end")/s,(m,a,b)=>a+x.q.map(([q,t])=>'<details><summary>'+q+'</summary><p>'+t+'</p></details>').join('')+b);
  return html;
}
