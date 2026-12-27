const F=window.DATA,CL={};F.lines.forEach(l=>CL[l.k]=l.w);const EN={};F.lines.forEach(l=>EN[l.k]=l.e);
const T=e=>{if(typeof e=='number')return e;const m=e.match(/^(\w+)\.(\d+|e)([+-][\d.]+)?$/);if(!m||!CL[m[1]]||(m[2]!='e'&&!CL[m[1]][+m[2]]))throw Error('cue '+e);return (m[2]=='e'?EN[m[1]]:CL[m[1]][+m[2]].s)+(m[3]?+m[3]:0)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lp=(a,b,k)=>a+(b-a)*k,out=(t,a,b)=>1-(1-cl((t-a)/(b-a)))**4,io=k=>k<.5?16*k**5:1-(-2*k+2)**5/2,back=(t,a,b)=>{const k=cl((t-a)/(b-a))-1;return 1+2.2*k**3+1.2*k*k};
const say=(l,a,b,top,sz=92,o={},css='',c='')=>`<div class="say ${c}" style="top:${top}px;font-size:${sz}px;${css}">`+CL[l].slice(a,b).map((w,i)=>{const q=o[a+i]||[];return `<span class="w ${q[1]||''}" data-t="${w.s}">${q[0]??w.t}</span>`}).join(' ')+'</div>';
const at=(e,k,html,css='',cls='')=>`<div class="abs ${cls}" data-in="${T(e)}" data-k="${k}" style="${css}">${html}</div>`;
const win=(a,b,html)=>`<div data-win="${T(a)},${T(b)}">${html}</div>`;
const cnt=(a,b,e0,e1,pre='',suf='')=>`<span data-cnt="${a},${b},${T(e0)},${T(e1)}" data-pre="${pre}" data-suf="${suf}"></span>`;
const ty=(e,cps,s)=>`<span data-ty="${T(e)},${cps}" data-s="${s}"></span>`;
const card=(css,tag,html)=>`<div class=card style="${css}">${tag?`<div class="abs tag" style="left:50px;top:44px"><i></i>${tag}</div>`:''}${html}</div>`;
const chk=(e,ok=1)=>`<svg width=76 height=76 viewBox="0 0 92 92"><circle cx=46 cy=46 r=42 fill=none stroke="#d5d8df" stroke-width=6 /><g data-pop="${T(e)}"><circle cx=46 cy=46 r=45 fill="${ok?'#1f5cff':'#0c0d10'}"/><path d="${ok?'M27 47L41 61L66 33':'M31 31L61 61M61 31L31 61'}" fill=none stroke="#fff" stroke-width=9 stroke-linecap=round stroke-linejoin=round /></g></svg>`;
let BN=0;const bull=s=>{BN++;return `<svg viewBox="0 0 220 240" width=${s} height=${s*1.09}>${BULL.replace(/(id="|url\(#)(bb|bh)/g,'$1$2'+BN)}</svg>`};
const CE=[];const cell=(x,y,r,html)=>CE.push({x,y,r,html});const dark='<div class=dark></div>';
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
let K,WD,IN,CC,LN,WN,CN,TY,PP,MV,PL;
function start(keys){
  const cam=document.getElementById('cam');let P='';for(let i=0;i<150;i++)P+=`<div class=plus style="left:${-5600+(i*1777)%14600}px;top:${-4600+(i*1493)%11200}px"></div>`;
  cam.innerHTML=P+CE.map((c,i)=>`<div class=cell data-c=${i} style="left:${c.x}px;top:${c.y}px;transform:rotate(${c.r}deg)">${c.html}</div>`).join('');
  K=keys.map((e,i)=>({e:T(e)+.08,c:i,d:.5}));K[0].e=-1;window.whips=K.slice(1).map(k=>[k.e-k.d+.03,k.e-.02]);
  WD=$$('.w').map(e=>({e,t:+e.dataset.t-.05}));IN=$$('[data-in]').map(e=>({e,s:+e.dataset.in-.05,k:e.dataset.k}));CC=$$('.cell');
  LN=$$('[data-line]').map(e=>{const [s,d]=e.dataset.line.split(',').map(Number);e.setAttribute('pathLength',1);e.style.strokeDasharray='1 1.1';return{e,s,d}});
  WN=$$('[data-win]').map(e=>{const [a,b]=e.dataset.win.split(',').map(Number);return{e,a,b}});CN=$$('[data-cnt]').map(e=>{const [a,b,s,z]=e.dataset.cnt.split(',').map(Number);return{e,a,b,s,z}});
  TY=$$('[data-ty]').map(e=>{const [s,c]=e.dataset.ty.split(',').map(Number);return{e,s,c,x:e.dataset.s}});PP=$$('[data-pop]').map(e=>({e,s:+e.dataset.pop}));
  MV=$$('[data-mv]').map(e=>{const [s,d,x,y,r=0,o=1]=e.dataset.mv.split(',').map(Number);return{e,s,d,x,y,r,o}});PL=$$('[data-grow]').map(e=>{const [s,d]=e.dataset.grow.split(',').map(Number);return{e,s,d,h:e.dataset.ax=='x'}});
  document.fonts.load('700 40px IT').then(()=>document.fonts.ready).then(()=>{seek(0);window.ready=1});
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
  for(const {e,a,b,s,z} of CN){const q=cl((t-s)/(z-s));e.textContent=e.dataset.pre+Math.round(lp(a,b,1-(1-q)**3)).toLocaleString('de-DE')+e.dataset.suf}
  for(const {e,s,c,x} of TY){const n=Math.floor(cl((t-s)*c,0,x.length));e.textContent=x.slice(0,n)+(n<x.length&&t>=s?'|':'')}
  for(const {e,s} of PP){const g=t<s?0:back(t,s,s+.28);e.style.transformOrigin='center';e.style.transformBox='fill-box';e.style.transform=`scale(${Math.max(0,g)})`;e.style.opacity=g?1:0}
  for(const {e,s,d,x,y,r,o} of MV){const q=io(cl((t-s)/d));e.style.transform=`translate(${x*q}px,${y*q}px) rotate(${r*q}deg)`;if(o!=1)e.style.opacity=lp(1,o,q)}
  for(const {e,s,d,h} of PL){const q=out(t,s,s+d);e.style.transformOrigin=h?'0 50%':'50% 100%';e.style.transform=h?`scaleX(${q})`:`scaleY(${q})`}
}
window.seek=seek;
