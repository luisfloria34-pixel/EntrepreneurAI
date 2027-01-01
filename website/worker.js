import {count,privacy,quick} from './count.js';
import {notes} from './notes.js';
import {PAGES,NAMES,EN_NAMES,KEY,CSS as GCSS,guide,sitemap,llms,ld} from './pages.js';
import {fresh} from './fresh.js';
// Stands in front of the static site: brings texts up to date (prices, chapter 1 free, launch offer). Everything else passes through.
const N='\u00a0';
const T={
de:{o:['100 Plätze','1 Woche Plus geschenkt','Für die ersten 100, die beides machen. Ab App-Start.','Hier eintragen und E-Mail bestätigen.','Mach, was in unserem Beitrag auf Instagram steht. Dann schicken wir dir deinen Code.','So läuft es: Im Beitrag von @entrepreneurai.app steht, was zu tun ist. Den Code bekommst du danach als Nachricht. Gib ihn in der App bei der Anmeldung ein: 7 Tage Plus starten sofort. Es zählen die ersten 100 Einlösungen, einmal pro Konto, ab 16. Keine Zahlungsdaten nötig, die Woche endet von selbst. Teilst du dafür etwas, schreib „Anzeige“ dazu. TikTok und Instagram haben mit der Aktion nichts zu tun.'],
r:[['Lernen ist gratis.','Kapitel 1 ist gratis.'],['Plus und Pro geben dir mehr Coach.','Neue Konten testen 3 Tage Plus, ohne Zahlung.']],
p:['Kapitel 1: Videos und Prüfung','Dein Business-Modell komplett','Alle 10 Modelle komplett'],
t:[[' sind kostenlos. Plus und Pro erhöhen die Zahl der täglichen Fragen an den KI-Coach: 3 ohne Abo, 30 mit Plus, 100 mit Pro.',': Kapitel 1 ist kostenlos. Plus öffnet dein ganzes Business-Modell, Pro alle zehn. Fragen an den KI-Coach pro Tag: 3 ohne Abo, 30 mit Plus, 100 mit Pro. Neue Konten können Plus einmalig 3 Tage testen, ohne Zahlung. Der Test endet von selbst.']]},
en:{o:['100 spots','1 week of Plus, free','For the first 100 people who do both. Starts at app launch.','Sign up here and confirm your email.','Do what our Instagram post says. Then we send you your code.','How it works: the post by @entrepreneurai.app says what to do. After that you get the code as a message. Enter it in the app when you sign in, and 7 days of Plus start right away. The first 100 redemptions count, once per account, from age 16. No payment details needed, the week ends by itself. If you share something for it, please write “Ad”. TikTok and Instagram have nothing to do with this offer.'],
r:[['Learning is free.','Chapter 1 is free.'],['Plus and Pro give you more coach.','New accounts try Plus for 3 days, no payment.'],['Spoken in German for now, AI-generated voice.','English or German voice, AI-generated.']],
p:['Chapter 1: videos and exam','Your business model, complete','All 10 models, complete'],
t:[[' are free. Plus and Pro raise the daily number of questions to the AI coach: 3 without a subscription, 30 with Plus, 100 with Pro.',': chapter 1 is free. Plus opens your whole business model, Pro all ten. Questions to the AI coach per day: 3 without a subscription, 30 with Plus, 100 with Pro. New accounts can try Plus once for 3 days without payment. The trial ends by itself.']]},
fr:{o:['100 places','1 semaine de Plus offerte','Pour les 100 premiers qui font les deux. Dès la sortie de l’app.','Inscris-toi ici et confirme ton e-mail.','Fais ce que demande notre publication Instagram. Ensuite, on t’envoie ton code.','Comment ça marche : la publication de @entrepreneurai.app explique quoi faire. Tu reçois ensuite le code par message. Saisis-le dans l’app à la connexion : 7 jours de Plus commencent aussitôt. Les 100 premières utilisations comptent, une fois par compte, dès 16 ans. Aucune donnée de paiement, la semaine se termine toute seule. Si tu partages quelque chose pour cela, écris « Publicité ». TikTok et Instagram ne sont pas liés à cette offre.'],
r:[['Apprendre est gratuit.','Le chapitre 1 est gratuit.'],['Plus et Pro te donnent plus de coach.','Nouveau compte : 3 jours de Plus, sans paiement.'],['En allemand pour l’instant, voix générée par IA.','Voix anglaise générée par IA, sous-titres français.']],
p:['Chapitre 1 : vidéos et examen','Ton modèle de business complet','Les 10 modèles complets'],
t:[[' sont gratuites. Plus et Pro augmentent le nombre de questions quotidiennes au coach IA : 3 sans abonnement, 30 avec Plus, 100 avec Pro.',' : le chapitre 1 est gratuit. Plus ouvre tout ton modèle de business, Pro les dix. Questions au coach IA par jour : 3 sans abonnement, 30 avec Plus, 100 avec Pro. Un nouveau compte peut essayer Plus une fois pendant 3 jours, sans paiement. L’essai se termine tout seul.']]},
es:{o:['100 plazas','1 semana de Plus gratis','Para las primeras 100 personas que hagan las dos cosas. Desde el lanzamiento.','Apúntate aquí y confirma tu correo.','Haz lo que pide nuestra publicación de Instagram. Después te enviamos tu código.','Cómo funciona: la publicación de @entrepreneurai.app dice qué hacer. Después recibes el código por mensaje. Escríbelo en la app al iniciar sesión y empiezan 7 días de Plus. Cuentan los primeros 100 canjes, una vez por cuenta, desde 16 años. Sin datos de pago, la semana termina sola. Si compartes algo para ello, escribe «Publicidad». TikTok e Instagram no tienen relación con esta oferta.'],
r:[['Aprender es gratis.','El capítulo 1 es gratis.'],['Plus y Pro te dan más coach.','Cuenta nueva: 3 días de Plus, sin pagar.'],['Por ahora en alemán, voz generada por IA.','Voz en inglés generada por IA, subtítulos en español.']],
p:['Capítulo 1: vídeos y examen','Tu modelo de negocio completo','Los 10 modelos completos'],
t:[[' son gratis. Plus y Pro aumentan las preguntas diarias al coach de IA: 3 sin suscripción, 30 con Plus, 100 con Pro.',': el capítulo 1 es gratis. Plus abre todo tu modelo de negocio, Pro los diez. Preguntas al coach de IA al día: 3 sin suscripción, 30 con Plus, 100 con Pro. Una cuenta nueva puede probar Plus una vez durante 3 días, sin pagar. La prueba termina sola.']]},
pt:{o:['100 vagas','1 semana de Plus grátis','Para as primeiras 100 pessoas que fizerem os dois. A partir do lançamento.','Inscreva-se aqui e confirme seu e-mail.','Faça o que pede a nossa publicação no Instagram. Depois enviamos seu código.','Como funciona: a publicação de @entrepreneurai.app diz o que fazer. Depois você recebe o código por mensagem. Digite-o no app ao entrar e 7 dias de Plus começam na hora. Valem os primeiros 100 resgates, uma vez por conta, a partir de 16 anos. Sem dados de pagamento, a semana termina sozinha. Se você compartilhar algo para isso, escreva “Publicidade”. TikTok e Instagram não têm ligação com esta oferta.'],
r:[['Aprender é grátis.','O capítulo 1 é grátis.'],['Plus e Pro dão mais coach.','Conta nova: 3 dias de Plus, sem pagar.'],['Por enquanto em alemão, voz gerada por IA.','Voz em inglês gerada por IA, legendas em português.']],
p:['Capítulo 1: vídeos e prova','Seu modelo de negócio completo','Os 10 modelos completos'],
t:[[' são grátis. Plus e Pro aumentam as perguntas diárias ao coach de IA: 3 sem assinatura, 30 com Plus, 100 com Pro.',': o capítulo 1 é grátis. O Plus abre todo o seu modelo de negócio, o Pro os dez. Perguntas ao coach de IA por dia: 3 sem assinatura, 30 com Plus, 100 com Pro. Uma conta nova pode testar o Plus uma vez por 3 dias, sem pagar. O teste termina sozinho.']]}
};
// Instagram button and heading of the small print
const INSTA='https://www.instagram.com/entrepreneurai.app/',BTN={de:['Unser Instagram öffnen','So läuft es genau'],en:['Open our Instagram','How it works in detail'],fr:['Voir notre Instagram','Le détail de l’offre'],es:['Abrir nuestro Instagram','Cómo funciona en detalle'],pt:['Abrir nosso Instagram','Como funciona em detalhe']};
const PRICES=[['134,99','239,99'],['15,99','29,99'],['8,99','14,99'],['37,88','59,89'],['56,89','119,89'],['70','119,99']];
const swap=(h,list)=>{for(const [a,b] of list)h=h.split(a).join('\u0001'+b+'\u0002');return h.replace(/[\u0001\u0002]/g,'')};
const prices=(h,l)=>swap(h,PRICES.flatMap(([a,b])=>l==='en'?[['€'+a.replace(',','.'),'€'+b.replace(',','.')]]:[[a+N+'€',b+N+'€'],[a+' €',b+' €']]));
const CSS='.offer{margin-top:26px;padding:20px 22px;max-width:480px;border-radius:24px;background:#0A1230e6;box-shadow:0 0 0 1.5px #C2C7D0;display:grid;gap:6px;text-decoration:none;color:inherit}.offer b{font:800 clamp(25px,3.4vw,32px)/1.1 var(--display)}.offer i{justify-self:start;font-style:normal;font-weight:700;font-size:14px;padding:4px 12px;border-radius:20px;background:var(--ag);color:#08090C}.offer span{color:var(--soft);line-height:1.4}.deal{margin-top:28px;max-width:560px;padding:26px 24px;border-radius:28px;background:#0A1230f2;box-shadow:0 0 0 1.5px #C2C7D0;display:grid;gap:14px}.deal h3{font-size:clamp(28px,4vw,38px);line-height:1.05}.deal ol{list-style:none;margin:0;padding:0;display:grid;gap:12px;counter-reset:d}.deal li{counter-increment:d;display:grid;grid-template-columns:38px 1fr;gap:12px;align-items:center;line-height:1.4;font-weight:600}.deal li::before{content:counter(d);width:38px;height:38px;border-radius:50%;background:var(--ag);color:#08090C;display:grid;place-items:center;font-weight:800}.deal .note{color:var(--soft);padding-top:10px}.deal .insta{display:inline-flex;align-items:center;min-height:44px;margin-top:8px;padding:0 18px;border-radius:14px;box-shadow:inset 0 0 0 1.5px #C2C7D0;text-decoration:none;color:inherit;font-weight:700}.deal summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;color:var(--soft);text-decoration:underline;text-underline-offset:4px}@media(max-width:700px){.offer{margin-top:17svh}}.gets{font-weight:600;color:inherit;opacity:.82;line-height:1.35;min-height:2.7em}';
export function change(html,path){
  const l=(path.match(/^\/(de|en|fr|es|pt)(\/|$)/)||[])[1],d=T[l];if(!d)return html;
  html=prices(html,l);
  if(!/^\/\w\w\/?$/.test(path))return swap(html,d.t);
  const o=d.o;html=swap(html,d.r);
  ['Free','Plus','Pro'].forEach((n,i)=>{html=html.replace('<h3>'+n+'</h3>','<h3>'+n+'</h3><p class="gets">'+d.p[i]+'</p>')});
  html=html.replace('</head>','<link rel="stylesheet" href="/offer.css"></head>');
  html=html.replace(/(<p class="go">.*?<\/p>\s*<p class="note">.*?<\/p>)/s,m=>m+'<a class="offer" href="#beta"><i>'+o[0]+'</i><b>'+o[1]+'</b><span>'+o[2]+'</span></a>');
  return html.replace(/(<section class="end" id="beta">.*?<p class="lead">.*?<\/p>)/s,m=>m+'<div class="deal" id="offer"><h3>'+o[1]+'</h3><p>'+o[2]+'</p><ol><li>'+o[3]+'</li><li><span>'+o[4]+'<br><a class="insta" href="'+INSTA+'" rel="noopener" target="_blank">'+BTN[l][0]+'</a></span></li></ol><details><summary>'+BTN[l][1]+'</summary><p class="note">'+o[5]+'</p></details></div>');
}
// Moving to an own domain: connect it to this Worker, then change ORIGIN only. The old address then forwards with 301.
const OLD='https://app.entrepreneurai.workers.dev',ORIGIN=OLD;
const HOME={
de:['Business für Anfänger lernen: die App | EntrepreneurAI','Business für Anfänger, Schritt für Schritt: passendes Geschäftsmodell finden, täglich kurz lernen, echte Aufgaben machen. Mit KI-Coach. Kapitel 1 ist gratis.','Die App zeigt dir jeden Tag den nächsten Schritt. Für alle, die bei null anfangen.','Business für Anfänger: Die App zeigt dir jeden Tag den nächsten Schritt.'],
en:['Learn Business for Beginners: the App | EntrepreneurAI','Business for beginners, step by step: find a model that fits you, learn a little every day, do real tasks. With an AI coach. Chapter 1 is free.','The app shows you the next step every day. For everyone starting from zero.','Business for beginners: the app shows you the next step every day.'],
fr:['Business pour débutants : l’app | EntrepreneurAI'],es:['Negocios para principiantes: la app | EntrepreneurAI'],pt:['Negócios para iniciantes: o app | EntrepreneurAI']};
const GUIDE={de:['Ratgeber','/de/business-fuer-anfaenger','Business für Anfänger','/de/geschaeftsideen-fuer-anfaenger','Geschäftsideen','Alle zehn Ideen im Vergleich'],en:['Guide','/en/business-for-beginners','Business for beginners','/en/business-ideas-for-beginners','Business ideas','Compare all ten ideas']};
export function links(html,path){
  const g=GUIDE[path.slice(1,3)];if(!g)return html;
  return html.replace(/<a href="[^"]*#faq">[^<]*<\/a>/g,m=>m+'<a href="'+g[1]+'">'+g[0]+'</a>').replace('<nav aria-label="Footer">',m=>m+'<a href="'+g[1]+'">'+g[2]+'</a><a href="'+g[3]+'">'+g[4]+'</a>');
}
export function seo(html,path){
  const l=path.slice(1,3),h=HOME[l],g=GUIDE[l];
  if(path==='/')return html.replace('</head>',()=>ld({'@context':'https://schema.org','@type':'WebSite',name:'EntrepreneurAI',url:OLD+'/',publisher:{'@type':'Organization',name:'EntrepreneurAI',url:OLD+'/',logo:OLD+'/apple-touch-icon.png'}})+'</head>');
  if(!h||!/^\/\w\w\/?$/.test(path))return html;
  const old=(html.match(/<title>(.*?)<\/title>/)||[])[1],desc=(html.match(/<meta name="description" content="([^"]*)"/)||[])[1];
  if(old)html=html.split(old).join(h[0]);
  if(h[1]&&desc)html=html.split(desc).join(h[1]);
  if(h[2])html=html.replace(h[2],h[3]);
  if(g)html=html.replace(/(<section class="models".*?<\/h2>)/s,m=>m+'<p class="all"><a href="'+g[3]+'">'+g[5]+'</a></p>').replace('</head>','<link rel="stylesheet" href="/guide.css"></head>');
  const names={de:NAMES,en:EN_NAMES}[l]||{};for(const n in names)html=html.replace('<li>'+n+'</li>','<li><a href="/'+l+'/'+names[n]+'">'+n+'</a></li>');
  return html.replace('/assets/site.js','/site.js');
}
const own=s=>ORIGIN===OLD?s:s.split(OLD).join(ORIGIN);
const file=(body,type)=>new Response(body,{headers:{'content-type':type+'; charset=utf-8','cache-control':'public, max-age=300','x-content-type-options':'nosniff'}});
export default{async fetch(req,env){
  const u=new URL(req.url),p=u.pathname,read=req.method==='GET'||req.method==='HEAD';
  if(ORIGIN!==OLD&&u.origin===OLD&&read)return Response.redirect(ORIGIN+p+u.search,301);
  if(p==='/offer.css')return file(CSS,'text/css');
  if(p==='/guide.css')return file(GCSS,'text/css');
  if(p==='/'+KEY+'.txt')return file(KEY,'text/plain');
  if(read&&p==='/site.js'){const r=await env.ASSETS.fetch(new Request(u.origin+'/assets/site.js'));return r.ok?file(quick(await r.text()),'text/javascript'):r}
  if(p==='/llms.txt')return file(own(llms(OLD)),'text/plain');
  if(read&&p.endsWith('/')&&Object.hasOwn(PAGES,p.slice(0,-1)))return Response.redirect(u.origin+p.slice(0,-1)+u.search,301);
  if(p.startsWith('/m/')){const r=await env.MEDIA.fetch(req);if(r.status>=400)return r;const h=new Headers(r.headers);h.set('cache-control','public, max-age=86400');h.set('x-content-type-options','nosniff');
    // iPhones only play a clip that is sent in parts
    const part=p.endsWith('.mp4')&&/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'');if(p.endsWith('.mp4'))h.set('accept-ranges','bytes');
    if(part&&r.status===200&&req.method==='GET'){const b=await r.arrayBuffer(),n=b.byteLength,from=+part[1],to=Math.min(part[2]?+part[2]:n-1,n-1);if(from>to)return new Response(null,{status:416,headers:{'content-range':'bytes */'+n}});h.delete('content-length');h.set('content-range','bytes '+from+'-'+to+'/'+n);return new Response(b.slice(from,to+1),{status:206,headers:h})}
    return new Response(r.body,{status:r.status,headers:h})}
  const g=read&&Object.hasOwn(PAGES,p),plain=p==='/sitemap.xml'||p==='/robots.txt';
  // no conditional request: a cached old page would answer 304 and keep the old texts
  const q=new Headers(req.headers);if(g||plain||p==='/'||T[p.slice(1,3)]){q.delete('if-none-match');q.delete('if-modified-since')}
  const r=await env.ASSETS.fetch(g?new Request(u.origin+p.slice(0,4)+'support',{headers:q}):new Request(req,{headers:q}));
  if((req.method!=='GET'&&!g)||r.status!==200)return r;
  const h=new Headers(r.headers);h.delete('etag');h.delete('content-length');
  if(plain){let s=await r.text();if(p==='/sitemap.xml')s=s.replace('</urlset>',()=>sitemap(OLD)+'\n</urlset>');return new Response(own(s),{status:200,headers:h})}
  if(!(r.headers.get('content-type')||'').includes('text/html'))return r;
  const t=await r.text();count(env,req,u);
  return new Response(own(notes(links(g?guide(t,p,OLD):privacy(seo(fresh(change(t,p),p),p),p),p),p)),{status:200,headers:h});
}};
