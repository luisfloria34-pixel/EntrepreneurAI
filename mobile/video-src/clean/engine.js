// Clean film player: a film that follows the voice and stops where the viewer has to think.
const F=window.DATA,DE=F.lang==='de',L=(d,e)=>DE?d:e,EUR=n=>DE?n.toLocaleString('de-DE')+' €':'€'+n.toLocaleString('en-US');
const CL={},EN={},ST={},CUE={};F.lines.forEach(([k,s,e,w])=>{CL[k]=w;EN[k]=e;ST[k]=s;w.forEach(x=>{if(x&&x[0])CUE[k+'.'+x[0]]=x[3]})});
// moments: 'e' line starts, 'e.e' line ends, 'e.pay' the word marked ^pay; plus or minus seconds
const T=e=>{if(typeof e=='number')return e;const m=e.match(/^(\w+?)(?:\.(\w+))?([+-][\d.]+)?$/),v=m&&(!m[2]?ST[m[1]]:m[2]=='e'?EN[m[1]]:CUE[m[1]+'.'+m[2]]);if(v==null)throw Error('cue '+e);return v+(m[3]?+m[3]:0)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lp=(a,b,k)=>a+(b-a)*k,out=(t,a,b)=>1-(1-cl((t-a)/(b-a)))**4,io=k=>k<.5?16*k**5:1-(-2*k+2)**5/2,back=(t,a,b)=>{const k=cl((t-a)/(b-a))-1;return 1+2.2*k**3+1.2*k*k};
// all words of a line; the size shrinks until the block fits into the height
const SC={'':'','*':'b','_':'b acc','#':'hl'};const say=(l,top,h=800,o={})=>`<div class="say ${o.cls||''}" data-fit="${h}" style="top:${top}px;font-size:${o.sz||128}px;${o.css||''}">`+CL[l].map(w=>w?w[2]?`<span class="w ${o.dark&&w[1]=='#'?'hlw':SC[w[1]]}" data-t="${w[3]}">${w[2]}</span>`:'':'<div style="height:.32em"></div>').join(' ')+'</div>';
const at=(e,k,html,css='',cls='')=>`<div class="abs ${cls}" data-in="${T(e)}" data-k="${k}" style="${css}">${html}</div>`;
const win=(a,b,html)=>`<div data-win="${T(a)},${T(b)}">${html}</div>`;
const cnt=(a,b,e0,e1,pre='',suf='')=>`<span data-cnt="${a},${b},${T(e0)},${T(e1)}" data-pre="${pre}" data-suf="${suf}"></span>`;
const ty=(e,cps,s)=>`<span data-ty="${T(e)},${cps}" data-s="${s}"></span>`;
const card=(css,tag,html)=>`<div class=card style="${css}">${tag?`<div class="abs tag" style="left:50px;top:44px"><i></i>${tag}</div>`:''}${html}</div>`;
const chk=(e,ok=1)=>`<svg width=76 height=76 viewBox="0 0 92 92"><circle cx=46 cy=46 r=42 fill=none stroke="var(--line)" stroke-width=6 /><g data-pop="${T(e)}"><circle cx=46 cy=46 r=45 fill="${ok?'#1f5cff':'#5b616e'}"/><path d="${ok?'M27 47L41 61L66 33':'M31 31L61 61M61 31L31 61'}" fill=none stroke="#fff" stroke-width=9 stroke-linecap=round stroke-linejoin=round /></g></svg>`;
let BN=0;const bull=s=>{BN++;return `<svg viewBox="0 0 220 240" width=${s} height=${s*1.09}>${BULL.replace(/(id="|url\(#)(bb|bh)/g,'$1$2'+BN)}</svg>`};
// shared pieces: place(n) = n-th picture on the big canvas, side = card on the right, list = rows [text, right side, cue], file = the file that comes with the film
const POS=[[0,0,0],[2700,150,3],[2900,2000,-3],[100,2200,2],[-2700,2100,-3],[-2800,-100,3],[-2600,-2300,-2],[200,-2500,3],[3000,-2300,-3],[5900,-1700,2]];
const place=(n,html)=>cell(...POS[n],html),side=(tag,html,h=860)=>card(`left:1010px;top:${540-h/2+15}px;width:790px;height:${h}px`,tag,html);
const list=(rows,top=150,step=150,sz=60)=>rows.map(([s,x,c],i)=>`<div class=row style="top:${top+i*step}px;font-size:${sz}px;font-weight:660;height:110px"><span>${s}</span>${x===1||x===0?chk(c,x):`<span data-in="${T(c)}" data-k=pop>${x}</span>`}</div>`).join('');
const file=(md,up,name,sub)=>at(md,'up',`<div class=abs style="left:50px;top:56px;width:150px;height:180px;border-radius:26px;background:#1f5cff;color:#fff;font-size:52px;font-weight:760;text-align:center;line-height:180px">.md</div><div class=abs style="left:236px;top:76px;font-size:56px;font-weight:700;white-space:nowrap">${name}</div><div class=abs style="left:236px;top:156px;font-size:38px;color:var(--mut)">${sub}</div>`,'left:990px;top:200px;width:830px;height:300px','card')+at(up,'pop',bull(400),'left:1230px;top:550px');
const CE=[];const cell=(x,y,r,html)=>CE.push({x,y,r,html});const dark='<div class=dark></div>';
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
let K,WD,IN,CC,LN,WN,CN,TY,PP,MV,PL;
function start(keys){
  const cam=document.getElementById('cam');let P='';for(let i=0;i<150;i++)P+=`<div class=plus style="left:${-5600+(i*1777)%14600}px;top:${-4600+(i*1493)%11200}px"></div>`;
  cam.innerHTML=P+CE.map((c,i)=>`<div class=cell data-c=${i} style="left:${c.x}px;top:${c.y}px;transform:rotate(${c.r}deg)">${c.html}</div>`).join('');
  K=keys.map((e,i)=>({e:T(e)+.08,c:i,d:.5}));K[0].e=-1;
  WD=$$('.w').map(e=>({e,t:+e.dataset.t-.05}));IN=$$('[data-in]').map(e=>({e,s:+e.dataset.in-.05,k:e.dataset.k}));CC=$$('.cell');
  LN=$$('[data-line]').map(e=>{const [s,d]=e.dataset.line.split(',').map(Number);e.setAttribute('pathLength',1);e.style.strokeDasharray='1 1.1';return{e,s,d}});
  WN=$$('[data-win]').map(e=>{const [a,b]=e.dataset.win.split(',').map(Number);return{e,a,b}});CN=$$('[data-cnt]').map(e=>{const [a,b,s,z]=e.dataset.cnt.split(',').map(Number);return{e,a,b,s,z}});
  TY=$$('[data-ty]').map(e=>{const [s,c]=e.dataset.ty.split(',').map(Number);return{e,s,c,x:e.dataset.s}});PP=$$('[data-pop]').map(e=>({e,s:+e.dataset.pop}));
  MV=$$('[data-mv]').map(e=>{const [s,d,x,y,r=0,o=1]=e.dataset.mv.split(',').map(Number);return{e,s,d,x,y,r,o}});PL=$$('[data-grow]').map(e=>{const [s,d]=e.dataset.grow.split(',').map(Number);return{e,s,d,h:e.dataset.ax=='x'}});
  document.fonts.load('700 40px IT').then(()=>document.fonts.ready).catch(()=>{}).then(()=>{
    $$('[data-fit]').forEach(e=>{let s=parseFloat(e.style.fontSize);while(s>50&&(e.scrollHeight>+e.dataset.fit||e.scrollWidth>e.clientWidth+4)){s-=4;e.style.fontSize=s+'px'}});
    boot()});
}
function seek(t){
  let i=0;while(i+1<K.length&&t>=K[i+1].e-K[i+1].d)i++;const A=K[Math.max(0,i-1)],B=K[i],k=i?io(cl((t-B.e+B.d)/B.d)):1,a=CE[A.c],b=CE[B.c],nx=K[i+1]?K[i+1].e-K[i+1].d:F.end,dr=(t-B.e)/Math.max(1,nx-B.e);
  const z=(1-.22*Math.sin(Math.PI*k)*(i?1:0))*(1+.035*cl(dr,0,1.2)*k),x=lp(a.x,b.x,k),y=lp(a.y,b.y,k)-14*cl(dr,-1,1.2)*k,r=lp(a.r,b.r,k)+(1.1*(1-cl(dr)))*(B.c%2?1:-1)*k;
  document.getElementById('cam').style.transform=`scale(${z}) rotate(${-r}deg) translate(${-x}px,${-y}px)`;
  CC.forEach((c,j)=>c.style.display=(j==B.c||(j==A.c&&k<1))?'':'none');
  for(const {e,t:s} of WD){const q=out(t,s,s+.26);e.style.opacity=q<.02?0:Math.min(1,q*1.3);e.style.transform=q>=1?'none':`translateY(${(1-q)*.42}em)`;e.style.filter=q<.95?`blur(${(1-q)*9}px)`:'none'}
  for(const {e,s,k} of IN){const q=out(t,s,s+.4);e.style.opacity=q<.01?0:Math.min(1,q*1.6);e.style.transform=k=='up'?`translateY(${(1-q)*120}px) rotate(${(1-q)*3}deg)`:k=='pop'?`scale(${q<=0?.01:.6+.4*back(t,s,s+.35)})`:k=='left'?`translateX(${(1-q)*160}px)`:'none'}
  for(const {e,s,d} of LN){const q=t<s?0:io(cl((t-s)/d));e.style.strokeDashoffset=1-q;e.style.opacity=q>0?1:0}
  for(const {e,a,b} of WN)e.style.visibility=t>=a-.08&&t<b-.08?'':'hidden';
  for(const {e,a,b,s,z} of CN){const q=cl((t-s)/(z-s));e.textContent=e.dataset.pre+Math.round(lp(a,b,1-(1-q)**3)).toLocaleString(DE?'de-DE':'en-US')+e.dataset.suf}
  for(const {e,s,c,x} of TY){const n=Math.floor(cl((t-s)*c,0,x.length));e.textContent=x.slice(0,n)+(n<x.length&&t>=s?'|':'')}
  for(const {e,s} of PP){const g=t<s?0:back(t,s,s+.28);e.style.transformOrigin='center';e.style.transformBox='fill-box';e.style.transform=`scale(${Math.max(0,g)})`;e.style.opacity=g?1:0}
  for(const {e,s,d,x,y,r,o} of MV){const q=io(cl((t-s)/d));e.style.transform=`translate(${x*q}px,${y*q}px) rotate(${r*q}deg)`;if(o!=1)e.style.opacity=lp(1,o,q)}
  for(const {e,s,d,h} of PL){const q=out(t,s,s+d);e.style.transformOrigin=h?'0 50%':'50% 100%';e.style.transform=h?`scaleX(${q})`:`scaleY(${q})`}
}


// ---------- clock: the voice is the clock; without sound a timer takes over ----------
const el=s=>document.querySelector(s),stage=el('#stage'),task=el('#task'),au=new Audio(),vo=new Audio();let scale=1,rot=false,t=0,run=false,paused=true,sound=true,last=0,TK=[],busy=false,cellNow=-1,mistakes=0;
const send=m=>{try{(window.ReactNativeWebView||{postMessage(){}}).postMessage(JSON.stringify(m))}catch(e){}};
function fit(){const w=innerWidth,h=innerHeight;rot=h>w;const W=rot?h:w,H=rot?w:h;scale=Math.min(W/1920,H/1080);stage.style.transform=`rotate(${rot?90:0}deg) scale(${scale}) translate(-960px,-540px)`}addEventListener('resize',fit);
const local=e=>{const x=(e.clientX-innerWidth/2)/scale,y=(e.clientY-innerHeight/2)/scale;return rot?{x:y+960,y:-x+540}:{x:x+960,y:y+540}};
function tick(now){const dt=Math.min(.06,(now-last)/1000);last=now;
  if(run&&!paused&&!busy){t+=dt;const df=au.currentTime-t;if(!au.paused&&au.currentTime>0&&Math.abs(df)>.07){if(Math.abs(df)<1.2)t=au.currentTime;else try{au.currentTime=t}catch(e){}} // far off: the seek has not arrived yet
    const g=TK.find(x=>!x.done&&t>=x.at);if(g){t=g.at;au.pause();open_(g)}
    if(t>=F.end){t=F.end;run=false;finish()}
    seek(t);const i=K.reduce((a,k,n)=>t>=k.e-k.d?n:a,0);if(i>cellNow){cellNow=i;send({t:'pos',i});sfx('whoosh')}
    [...el('#segs').children].forEach((s,n)=>{const a=n?K[n].e:0,b=K[n+1]?K[n+1].e:F.end;s.firstChild.style.width=100*cl((t-a)/(b-a))+'%'});caption()}
  requestAnimationFrame(tick)}
const resume=()=>{if(!run||paused||busy)return;try{au.currentTime=t}catch(e){}au.play().catch(()=>{})};
function clip(text){try{vo.pause()}catch(e){}const src=F.clips[text];return new Promise(res=>{const n=setTimeout(res,src?9000:700+text.length*55);if(!src)return;vo.src='data:audio/mpeg;base64,'+src;vo.muted=!sound;vo.onended=()=>{clearTimeout(n);res()};vo.play().catch(()=>{clearTimeout(n);setTimeout(res,700+text.length*55)})})}
// captions: the language of the app when the film speaks another one, otherwise off; the button offers all five
let cc=window.SUB||(window.LANG&&window.LANG!==F.lang?window.LANG:'off');const TRS=()=>cc!=='off'&&cc!==F.lang?F.subs[cc]:null,own=k=>F.lines.find(x=>x[0]===k)[3].filter(Boolean).map(w=>w[2]).filter(Boolean).join(' ');
// one sentence at a time; its moment comes from the spoken words, or from the length when the number of sentences differs
const CP={};function parts(l,s){const k=cc+l[0];if(CP[k])return CP[k];const cut=x=>x.match(/[^.!?]+(?:[.!?](?![\s»”"]|$)[^.!?]*)*[.!?]*[\s»”"]*/g)||[x],p=cut(s).map(x=>x.trim()).filter(Boolean),w=l[3].filter(x=>x&&x[2]),b=[l[1]];w.forEach((x,i)=>{if(/[.!?]["”»]?$/.test(x[2])&&w[i+1])b.push(w[i+1][3])});let n=0;return CP[k]=p.map((x,i)=>{const at=b.length===p.length?b[i]:l[1]+(l[2]-l[1])*n/s.length;n+=x.length;return[at,x]})}
function caption(){const c=el('#cap');el('#film').classList.toggle('sm',cc!=='off'&&!busy&&run);if(cc==='off'||busy||!run){c.style.display='none';return}const l=F.lines.find(x=>t>=x[1]-.1&&t<x[2]+.25);c.style.display=l?'block':'none';if(l){const x=TRS(),a=parts(l,x?x.lines[l[0]]:own(l[0])),s=a.reduce((r,q)=>t>=q[0]-.1?q[1]:r,a[0][1]);if(c.textContent!==s)c.textContent=s}}
let ac;const sfx=k=>{if(!sound||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime,P={ok:[700,1050,.16,.12],no:[210,150,.2,.1],pop:[420,900,.08,.07],whoosh:[120,70,.25,.05]}[k];o.type=k==='no'?'triangle':'sine';o.frequency.setValueAtTime(P[0],n);o.frequency.exponentialRampToValueAtTime(P[1],n+P[2]*.6);g.gain.setValueAtTime(P[3],n);g.gain.exponentialRampToValueAtTime(.0001,n+P[2]);o.connect(g);g.connect(ac.destination);o.start();o.stop(n+P[2])};
// ---------- tasks: the film waits for the viewer ----------
const X=F.tasks,shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const div=(html,css,cls='',p=task)=>{const d=document.createElement('div');d.className=cls;d.style.cssText=css;d.innerHTML=html;p.appendChild(d);return d};
const H=(x,y)=>x+(y?`<small>${y}</small>`:'');let Y={}; // Y: the open task in the caption language
function at_(cue,name,kind,o={}){TK.push({at:T(cue),d:X[name],kind,o,name})}
async function open_(g){busy=true;caption();task.innerHTML='';task.style.display='block';if(g.kind!=='find'){el('#film').style.opacity=0}task.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
  const tx=TRS();Y=tx?tx.tasks[g.name]:{};document.body.classList.toggle('tr',!!tx);clip(g.d.q);const run_=TASK[g.kind](g.d,g.o);task.querySelectorAll('.pan').forEach(p=>{const m=(+p.dataset.end||1066)-p.offsetTop;if(p.offsetHeight>m)p.style.transform=`scale(${m/p.offsetHeight})`});await run_;await new Promise(r=>setTimeout(r,250));g.done=true;busy=false;task.style.display='none';task.innerHTML='';el('#film').style.opacity=1;resume()}
const say_=(f,ok,text)=>{f.className='fb'+(ok?'':' bad');f.innerHTML=`<b>${ok?L('Richtig.','Right.'):L('Fast.','Almost.')}</b> ${H(text,Y[ok?'why':text===Y.lowOf?'low':'tip'])}`;sfx(ok?'ok':'no');if(!ok)mistakes++;return clip(text)};
const shake=e=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')};
const TASK={
 choice:d=>new Promise(res=>{const p=div(`${d.msg?`<div class="tag" style="margin-bottom:12px"><i></i>${d.who}${Y.who?' · '+Y.who:''}</div><div class="bub bl" style="position:relative;display:inline-block;margin-bottom:22px;font-size:48px;padding:22px 36px">${H(d.msg,Y.msg)}</div>`:''}<div class=q>${H(d.q,Y.q)}</div><div class=os></div><div class=fb></div>`,'left:290px;top:120px;width:1340px;padding:42px 70px 20px','pan'),f=p.querySelector('.fb');
  const tl={[d.right]:Y.right};d.wrong.forEach((x,i)=>tl[x]=Y.wrong&&Y.wrong[i]);shuffle([d.right,...d.wrong]).forEach(x=>{const b=document.createElement('button');b.className='opt';b.innerHTML=H(x,tl[x]);b.onclick=async()=>{if(p.done||b.classList.contains('no'))return;if(x===d.right){p.done=1;b.classList.add('ok');await say_(f,1,d.why);res()}else{b.classList.add('no');shake(b);say_(f,0,d.tip)}};p.querySelector('.os').appendChild(b)})}),
 // tap the right spot in the picture of the film; o.spots = [x,y,w,h], the last one is right
 find:(d,o)=>new Promise(res=>{const p=div(`<div class=q style="font-size:62px">${H(d.q,Y.q)}</div><div class=fb></div>`,'left:90px;top:560px;width:880px;padding:44px 56px 26px','pan'),f=p.querySelector('.fb');let over=0;
  o.spots.forEach(([x,y,w,h],i)=>{const s=div('',`left:${x}px;top:${y}px;width:${w}px;height:${h}px`,'hot');s.onclick=async()=>{if(over||s.classList.contains('no'))return;if(i===o.spots.length-1){over=1;s.classList.add('ok');await say_(f,1,d.why);res()}else{s.classList.add('no');shake(s);say_(f,0,d.tip)}}})}),
 sort:d=>new Promise(res=>{div(H(d.q,Y.q),'left:160px;right:160px;top:130px;text-align:center;position:absolute','q');const A=div(H(d.left,Y.left),'left:70px','bin'),B=div(H(d.right,Y.right),'right:70px','bin'),f=div('','position:absolute;left:260px;width:1400px;top:890px;text-align:center','fb');let i=0;
  const next=()=>{if(i>=d.cards.length){say_(f,1,d.why).then(res);return}const [text,side]=d.cards[i++],c=div(H(text,Y.cards&&Y.cards[i-1]),'left:610px;top:380px;width:700px;height:400px','drag');sfx('pop');c.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none'}],{duration:240});let s=null,dx=0,over=0;
   const drop=async w=>{if(over)return;if(w===side){over=1;sfx('ok');c.style.transition='transform .28s,opacity .28s';c.style.transform=`translate(${w?640:-640}px,120px) scale(.35)`;c.style.opacity=0;f.innerHTML='';setTimeout(()=>{c.remove();next()},260)}else{c.style.transition='transform .25s';c.style.transform='none';say_(f,0,d.tip)}[A,B].forEach(b=>b.classList.remove('hi'))};
   c.onpointerdown=e=>{s=local(e);c.style.transition='none';try{c.setPointerCapture(e.pointerId)}catch(x){}};c.onpointermove=e=>{if(!s||over)return;const q=local(e);dx=q.x-s.x;c.style.transform=`translate(${dx}px,${(q.y-s.y)*.4}px) rotate(${dx/50}deg)`;A.classList.toggle('hi',dx<-150);B.classList.toggle('hi',dx>150)};
   c.onpointerup=c.onpointercancel=()=>{if(!s)return;s=null;if(Math.abs(dx)>150)drop(dx>0?1:0);else{c.style.transition='transform .2s';c.style.transform='none'}dx=0};A.onclick=()=>drop(0);B.onclick=()=>drop(1)};next()}),
 // hours and money while the slider moves
 slide:(d,o)=>new Promise(res=>{const p=div(`<div class=q>${H(d.q,Y.q)}</div><div style="display:flex;gap:60px;margin:44px 0 40px"><div style="flex:1"><div class=tag>${o.a}</div><div class=v1 style="font-size:116px;font-weight:760;line-height:1.1;white-space:nowrap"></div></div><div style="flex:1"><div class=tag>${o.b}</div><div class=v2 style="font-size:116px;font-weight:760;line-height:1.1;white-space:nowrap"></div></div><div style="flex:1.2"><div class=tag>${o.c}</div><div class=v3 style="font-size:116px;font-weight:760;line-height:1.1;white-space:nowrap"></div></div></div><div style="padding:30px 0"><input type=range min=1 max=${o.max} value=${o.from||2} aria-label="${o.a}"></div><div style="display:flex;align-items:center;gap:40px;margin-top:20px"><div class=fb style="flex:1;margin:0"></div><button class=go>${L('Prüfen','Check')}</button></div>`,'left:240px;top:130px;width:1440px;padding:56px 72px 44px','pan'),s=p.querySelector('input'),f=p.querySelector('.fb');
  const show=()=>{const v=+s.value;if(o.f){const x=o.f(v);[1,2,3].forEach(i=>p.querySelector('.v'+i).textContent=x[i-1]);p.querySelector('.v3').style.color=x[3]?'#e5484d':'';return}const h=v*o.per;p.querySelector('.v1').textContent=v;p.querySelector('.v2').textContent=h;p.querySelector('.v2').style.color=h>o.limit?'#e5484d':'';p.querySelector('.v3').textContent=EUR(v*o.money)};
  if(rot){s.style.pointerEvents='none';const box=s.parentNode,mv=e=>{const r=s.getBoundingClientRect(),h=52*r.height/s.offsetWidth;s.value=Math.round(1+cl((e.clientY-r.top-h)/(r.height-2*h))*(o.max-1));show()};box.style.touchAction='none';let on=0;box.onpointerdown=e=>{on=1;mv(e)};box.onpointermove=e=>on&&mv(e);box.onpointerup=box.onpointercancel=()=>on=0}
  s.oninput=show;show();p.querySelector('.go').onclick=async()=>{if(p.done)return;const v=+s.value;if(v===o.right){p.done=1;await say_(f,1,d.why);res()}else{shake(p);(Y.lowOf=d.low,say_(f,0,v<o.right?d.low:d.tip))}}}),
 match:d=>new Promise(res=>{const p=div(`<div class=q>${H(d.q,Y.q)}</div><div style="display:flex;gap:50px;margin-top:10px"><div class=l style="flex:.8"></div><div class=r style="flex:1"></div></div><div class=fb></div>`,'left:210px;top:112px;width:1500px;padding:44px 64px 16px','pan'),f=p.querySelector('.fb');let pick=null,n=0;
  const mk=(x,i,side)=>{const b=document.createElement('button');b.className='opt';b.style.padding='27px 40px';b.innerHTML=side==='.r'?H(x,Y.pairs&&Y.pairs[i]):x;p.querySelector(side).appendChild(b);b.onclick=async()=>{if(b.classList.contains('ok'))return;if(side==='.l'){p.querySelectorAll('.l .on').forEach(y=>y.classList.remove('on'));b.classList.add('on');pick={b,i};sfx('pop');return}if(!pick){shake(p.querySelector('.l'));return}
    if(pick.i===i){b.classList.add('ok');pick.b.classList.remove('on');pick.b.classList.add('ok');pick=null;f.innerHTML='';sfx('ok');if(++n===d.pairs.length){await say_(f,1,d.why);res()}}else{shake(b);say_(f,0,d.tip)}}};
  d.pairs.forEach(([a],i)=>mk(a,i,'.l'));shuffle(d.pairs.map(([,b],i)=>[b,i])).forEach(([b,i])=>mk(b,i,'.r'))}),
 spot:d=>new Promise(res=>{div(H(d.q,Y.q),'left:140px;right:140px;top:122px;text-align:center;font-size:58px;position:absolute','q');div(`<div class=tag style="margin-bottom:26px"><i></i>${L('Deine Datei','Your file')}</div>${d.file.map((x,i)=>`<div style="font-size:48px;font-weight:600;padding:22px 0;border-top:3px solid var(--line)">${H(x,Y.file&&Y.file[i])}</div>`).join('')}`,'left:120px;top:300px;width:700px;padding:44px 50px','pan');
  const p=div(`<div class=tag><i></i>${L('Text vom Chatbot','Text from the chatbot')}</div><div class=os></div>`,'left:870px;top:300px;width:930px;padding:44px 50px','pan'),f=div('','position:absolute;left:160px;width:1600px;top:928px;text-align:center;margin:0','fb');task.querySelectorAll('.pan').forEach(x=>x.dataset.end=912);
  d.post.forEach((x,i)=>{const b=document.createElement('button');b.className='opt';b.style.cssText='font-size:44px;padding:24px 34px;margin-top:18px';b.innerHTML=H(x,Y.post&&Y.post[i]);b.onclick=async()=>{if(p.done||b.classList.contains('no'))return;if(i===d.right){p.done=1;b.style.cssText+=';background:#e5484d22;box-shadow:inset 0 0 0 6px #e5484d;text-decoration:line-through';await say_(f,1,d.why);res()}else{shake(b);b.style.opacity=.45;say_(f,0,d.tip)}};p.querySelector('.os').appendChild(b)})})};
// ---------- start, end, buttons ----------
const ic=d=>`<svg width=36 height=36 viewBox="0 0 20 20" fill=none stroke="currentColor" stroke-width=2.4 stroke-linecap=round stroke-linejoin=round>${d}</svg>`;
const icons=()=>{el('#pz').innerHTML=ic(paused?'<path d="M6 4l10 6-10 6z" fill="currentColor"/>':'<path d="M7 4v12M13 4v12"/>');el('#snd').innerHTML=ic('<path d="M3 8v4h3l4 3V5L6 8z" fill="currentColor"/>'+(sound?'<path d="M13 7c2 2 2 4 0 6"/>':'<path d="M14 8l4 4M18 8l-4 4"/>'));el('#cc').textContent='CC '+(cc==='off'?'–':cc.toUpperCase());el('#th').innerHTML=ic('<circle cx=10 cy=10 r=7 /><path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor"/>')};
function begin(i){t=i?K[i].e:0;TK.forEach(g=>g.done=g.at<t-.2);try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}el('#start').style.display='none';paused=false;run=true;cellNow=-1;icons();resume()}
function finish(){send({t:'done'});sfx('ok');const s=el('#start');s.style.display='flex';s.innerHTML=`${bull(360)}<div style="font-size:104px;font-weight:760">${mistakes?L('Geschafft!','Done!'):L('Fehlerfrei!','No mistakes!')}</div>`;const b=document.createElement('button');b.className='go';b.textContent=window.CFG.end||F.next;b.onclick=()=>send({t:'next'});s.appendChild(b);const a=document.createElement('button');a.className='hb';a.textContent=L('Nochmal ansehen','Watch again');a.onclick=()=>{mistakes=0;begin(0)};s.appendChild(a)}
function boot(){document.documentElement.dataset.th=window.DARK?'dark':'light';
  // colours are variables: in drawings they only work as style, not as attribute
  $$('[stroke^="var"],[fill^="var"]').forEach(e=>['stroke','fill'].forEach(a=>{const v=e.getAttribute(a);if(v&&v.startsWith('var'))e.style[a]=v}));TK.sort((a,b)=>a.at-b.at);fit();seek(.01);el('#segs').innerHTML=K.map(()=>'<i><b></b></i>').join('');el('#x').innerHTML=ic('<path d="M4 4l12 12M16 4L4 16"/>');icons();au.src='data:audio/mpeg;base64,'+F.track;au.preload='auto';
  const s=el('#start'),from=window.CFG.start>0&&window.CFG.start<K.length?window.CFG.start:0;s.innerHTML=`${bull(330)}<div style="font-size:112px;font-weight:760;text-align:center;padding:0 160px;line-height:1.05">${H(F.title,TRS()&&TRS().title)}</div><div style="font-size:46px;color:var(--mut)">${L('Schau zu und denk mit.','Watch and think along.')}</div>`;
  const b=document.createElement('button');b.className='go';b.textContent=from?L('Weiterlernen','Continue'):L('Starten','Start');b.onclick=()=>begin(from);s.appendChild(b);if(from){const a=document.createElement('button');a.className='hb';a.textContent=L('Von vorne','From the start');a.onclick=()=>begin(0);s.appendChild(a)}
  el('#x').onclick=()=>{paused=true;au.pause();vo.pause();send({t:'close'})};el('#pz').onclick=()=>{if(!run)return;paused=!paused;icons();if(paused){au.pause();vo.pause()}else{resume();if(busy&&vo.src&&!vo.ended)vo.play().catch(()=>{})}};
  el('#snd').onclick=()=>{sound=!sound;au.muted=vo.muted=!sound;icons()};const M=el('#ccm');el('#cc').onclick=()=>{if(M.style.display==='flex'){M.style.display='none';return}M.innerHTML='';for(const [c,n] of [['de','Deutsch'],['en','English'],['fr','Français'],['es','Español'],['pt','Português'],['off',L('Aus','Off')]]){const b=document.createElement('button');b.className='hb';b.style.cssText='height:92px;font-size:38px;min-width:300px'+(c===cc?';background:var(--acc);color:#fff':'');b.textContent=n;b.onclick=()=>{cc=c;M.style.display='none';icons();caption();send({t:'sub',s:c})};M.appendChild(b)}M.style.display='flex'};
  el('#th').onclick=()=>{const d=document.documentElement,k=d.dataset.th!=='dark';d.dataset.th=k?'dark':'light';send({t:'dark',on:k})};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&run&&!paused){paused=true;au.pause();vo.pause();icons()}});requestAnimationFrame(n=>{last=n;tick(n)});window.ready=1}
window.onerror=m=>send({t:'error',m:String(m)});
