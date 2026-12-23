// Interactive lesson player. Always landscape; the stage is 960x540 and scales to the screen.
const $=(s,r=document)=>r.querySelector(s), stage=$('#stage'), world=$('#scene');let scene=world;
let rot=false,scale=1;
function fit(){const w=innerWidth,h=innerHeight;rot=h>w;scale=Math.min((rot?h:w)/960,(rot?w:h)/540);stage.style.transform=`translate(-50%,-50%) rotate(${rot?90:0}deg) scale(${scale})`}
addEventListener('resize',fit);fit();
function local(e){const r=stage.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/scale,dy=(e.clientY-cy)/scale;if(rot){[dx,dy]=[dy,-dx]}return{x:dx+480,y:dy+270}}
// ---------- clock (pausable) ----------
let T=0,paused=false,last=performance.now(),run=0;const jobs=new Set();
const E={out:t=>1-Math.pow(1-t,3),io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},lin:t=>t};
function frame(now){const dt=Math.min(50,now-last);last=now;if(!paused){T+=dt;for(const j of [...jobs])j(dt)}drawBg();drawFx(paused?0:dt);requestAnimationFrame(frame)}
function tween(ms,fn,ease=E.out){const me=run;return new Promise(res=>{let t=0;const j=dt=>{if(me!==run){jobs.delete(j);return}t+=dt;const k=Math.min(1,t/ms);fn(ease(k),k);if(k>=1){jobs.delete(j);res()}};jobs.add(j)})}
const wait=ms=>tween(ms,()=>{},E.lin);
function every(fn){const me=run;const j=dt=>{if(me!==run){jobs.delete(j);return}fn(dt)};jobs.add(j);return()=>jobs.delete(j)}
function el(html,parent){parent=parent||scene;const d=document.createElement('div');d.innerHTML=html.trim();const n=d.firstElementChild;parent.appendChild(n);return n}
function place(n,x,y,s=1,r=0,o=1){n.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;n.style.opacity=o}
function move(n,from,to,ms,ease){const f={x:0,y:0,s:1,r:0,o:1,...from},t={...f,...to};place(n,f.x,f.y,f.s,f.r,f.o);return tween(ms,k=>{const v=p=>f[p]+(t[p]-f[p])*k;place(n,v('x'),v('y'),v('s'),v('r'),v('o'))},ease)}
// ---------- the night market: three layers, drawn once, moved by the camera ----------
const bgc=$('#bg');bgc.width=1500;bgc.height=675;const bg=bgc.getContext('2d');bg.scale(1.25,1.25);bg.translate(120,0);
let cam=0,warm=0,warmTo=0;const LW=1920,GY=440;
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
function layer(q,draw){const c=document.createElement('canvas');c.width=LW*q;c.height=540*q;const x=c.getContext('2d');x.scale(q,q);draw(x);return c}
const glow=(x,X,Y,r,c,a)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)};
const far=layer(.5,x=>{for(let X=0;X<LW;){const w=70+rnd()*90,h=150+rnd()*190;if(X+w>LW)break;x.fillStyle=rnd()>.5?'#0B1534':'#0E1A40';x.fillRect(X,GY-h,w,h);x.fillStyle='#152450';x.fillRect(X,GY-h,w,4);
  for(let a=X+12;a<X+w-14;a+=20)for(let b=GY-h+18;b<GY-60;b+=26)if(rnd()>.62){x.fillStyle=rnd()>.35?'rgba(255,196,110,.55)':'rgba(150,180,255,.4)';x.fillRect(a,b,9,13)}X+=w+2}});
// stalls in low resolution: soft, like the background of a photo
const mid=layer(.3,x=>{const cols=['#27407E','#7A3038','#2C5A52','#5A4080','#8A5A24'];for(let i=0;i<8;i++){const X=i*240+18,w=196,top=262;glow(x,X+w/2,330,170,'255,178,84',.5);x.fillStyle='#1A1424';x.fillRect(X+6,top,6,GY-top);x.fillRect(X+w-12,top,6,GY-top);
  x.fillStyle='#2A1E2C';x.fillRect(X,380,w,60);for(let k=0;k<6;k++){x.fillStyle=cols[Math.floor(rnd()*5)];const h=14+rnd()*26;x.fillRect(X+12+k*30,380-h,22,h)}
  for(let k=0;k<8;k++){x.fillStyle=k%2?'#C9CEDA':cols[i%5];x.beginPath();x.moveTo(X-8+k*26.5,top);x.lineTo(X+k*26.5*.93+6,top-40);x.lineTo(X+(k+1)*26.5*.93+6,top-40);x.lineTo(X-8+(k+1)*26.5,top);x.arc(X-8+(k+.5)*26.5,top,13.2,0,Math.PI);x.fill()}
  glow(x,X+w/2,300,50,'255,226,160',.95);
  for(let k=0;k<2;k++){const px=X+20+rnd()*150;x.fillStyle='#0C1022';x.beginPath();x.arc(px,350,13,0,7);x.fill();x.fillRect(px-17,362,34,80)}}});
const bulbs=[];for(let i=0;i<24;i++)bulbs.push({x:i*80+40,y:64+Math.sin(((i%6)+.5)/6*Math.PI)*44});
const halo=layer(1,x=>glow(x,40,40,40,'255,205,120',.9));
function tile(img,f){const o=-120-((((cam-120)*f)%LW)+LW)%LW;bg.drawImage(img,o,0,LW,540);if(o+LW<1080)bg.drawImage(img,o+LW,0,LW,540)}
let place0='market';
function drawBg(){if(place0==='room')return drawRoom();warm+=(warmTo-warm)*.05;let g=bg.createLinearGradient(0,0,0,540);g.addColorStop(0,'#050A20');g.addColorStop(.75,'#152352');g.addColorStop(1,'#060A1A');bg.globalAlpha=1;bg.fillStyle=g;bg.fillRect(-120,0,1200,540);
 tile(far,.15);tile(mid,.45);
 g=bg.createLinearGradient(0,GY,0,540);g.addColorStop(0,'#1A2348');g.addColorStop(1,'#070B1C');bg.fillStyle=g;bg.fillRect(-120,GY,1200,100);
 // wet ground mirrors the stalls
 bg.save();bg.globalAlpha=.22;bg.translate(0,2*GY);bg.scale(1,-1);bg.beginPath();bg.rect(-120,GY-100,1200,100);bg.clip();tile(mid,.45);bg.restore();
 const o=(((cam*.75)%LW)+LW)%LW;bg.strokeStyle='#0A0F22';bg.lineWidth=2;
 for(const b of bulbs){let X=b.x-o;if(X<-180)X+=LW;if(X>1140)continue;const sw=Math.sin(T/1400+b.x)*2;bg.globalAlpha=.55+.45*warm;bg.drawImage(halo,0,0,80,80,X-40+sw,b.y-34,80,80);bg.globalAlpha=1;bg.fillStyle='#FFE9B8';bg.beginPath();bg.arc(X+sw,b.y+6,4.5,0,7);bg.fill();bg.beginPath();bg.moveTo(X-40,b.y-4);bg.lineTo(X,b.y);bg.lineTo(X+40,b.y-4);bg.stroke()}
 // quiet the backdrop so the foreground reads
 bg.fillStyle=`rgba(4,7,20,${.62-.27*warm})`;bg.fillRect(-120,0,1200,540);g=bg.createRadialGradient(480,270,240,480,270,720);g.addColorStop(0,'rgba(3,5,14,0)');g.addColorStop(1,'rgba(3,5,14,.75)');bg.fillStyle=g;bg.fillRect(-120,0,1200,540)}
// a teenager's room at night, for lessons at home
const room=layer(1,x=>{let g=x.createLinearGradient(0,0,0,440);g.addColorStop(0,'#141B3E');g.addColorStop(1,'#26305E');x.fillStyle=g;x.fillRect(0,0,LW,540);
 for(let i=0;i<2;i++){const X=i*960;x.save();x.beginPath();x.rect(X+360,84,250,190);x.clip();x.fillStyle='#08102A';x.fillRect(X+360,84,250,190);x.drawImage(far,X?500:0,200,500,540*.5*1.4,X+300,40,420,310);x.restore();x.strokeStyle='#C2C7D0';x.lineWidth=8;x.strokeRect(X+360,84,250,190);x.beginPath();x.moveTo(X+485,84);x.lineTo(X+485,274);x.stroke();
  x.fillStyle='#7A3038';x.beginPath();x.moveTo(X+318,70);x.lineTo(X+392,70);x.quadraticCurveTo(X+380,200,X+342,306);x.lineTo(X+318,306);x.fill();x.beginPath();x.moveTo(X+652,70);x.lineTo(X+578,70);x.quadraticCurveTo(X+590,200,X+628,306);x.lineTo(X+652,306);x.fill();x.fillStyle='#8F96A2';x.fillRect(X+300,64,370,7);
  // bed
  x.fillStyle='#0E1634';x.fillRect(X+690,330,300,110);x.fillStyle='#3A5BA8';x.beginPath();x.roundRect(X+700,344,290,66,16);x.fill();x.fillStyle='#E4E8F0';x.beginPath();x.roundRect(X+890,322,86,40,14);x.fill();
  // desk lamp
  x.fillStyle='#3A2A26';x.fillRect(X+20,352,250,14);x.fillRect(X+34,366,10,74);x.fillRect(X+246,366,10,74);x.strokeStyle='#C2C7D0';x.lineWidth=5;x.beginPath();x.moveTo(X+70,352);x.lineTo(X+58,290);x.lineTo(X+100,256);x.stroke();x.fillStyle='#E9C07E';x.beginPath();x.moveTo(X+88,246);x.lineTo(X+124,262);x.lineTo(X+104,290);x.lineTo(X+76,268);x.fill();glow(x,X+130,310,240,'255,196,110',.55);if(!i)glow(x,LW+130,310,240,'255,196,110',.55)}
 g=x.createLinearGradient(0,440,0,540);g.addColorStop(0,'#3A2B33');g.addColorStop(1,'#120E1B');x.fillStyle=g;x.fillRect(0,440,LW,100);x.fillStyle='#0E1430';x.fillRect(0,434,LW,8)});
function drawRoom(){warm+=(warmTo-warm)*.05;tile(room,.6);bg.fillStyle=`rgba(4,7,20,${.6-.3*warm})`;bg.fillRect(-120,0,1200,540);const g=bg.createRadialGradient(480,270,260,480,270,720);g.addColorStop(0,'rgba(3,5,14,0)');g.addColorStop(1,'rgba(3,5,14,.7)');bg.fillStyle=g;bg.fillRect(-120,0,1200,540)}
// ---------- particles: only for impact and reward ----------
const fx=$('#fx').getContext('2d');fx.scale(1.25,1.25);fx.translate(120,0);let parts=[],dirty=false;
function burst(x,y,color,n=18,force=1){for(let i=0;i<n;i++){const a=Math.random()*7,v=(.08+Math.random()*.28)*force;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.12*force,l:600+Math.random()*300,c:color,s:2+Math.random()*4})}}
function drawFx(dt){if(!parts.length){if(dirty){fx.clearRect(-120,0,1200,540);dirty=false}return}dirty=true;fx.clearRect(-120,0,1200,540);parts=parts.filter(p=>p.l>0);for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.0007*dt;fx.globalAlpha=Math.max(0,Math.min(1,p.l/400));fx.fillStyle=p.c;fx.fillRect(p.x,p.y,p.s,p.s)}fx.globalAlpha=1}
function shake(n,amp=8){return tween(280,(k)=>{n.style.translate=`${Math.sin(k*30)*amp*(1-k)}px ${Math.cos(k*26)*amp*.5*(1-k)}px`},E.lin)}
// ---------- sound: few, each tied to an event ----------
let ac=null,sound=true;
function tone(f,d,type='sine',v=.12,slide=0,delay=0){if(!sound||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const sfx={thud:()=>tone(150,.22,'sine',.35,45),coin:(i=0)=>tone(1250+i*45,.09,'triangle',.07),ok:()=>{tone(660,.12,'sine',.12);tone(990,.22,'sine',.12,0,.09)},no:()=>tone(220,.2,'sine',.1,150),tick:()=>tone(900,.03,'square',.025)};
// ---------- drawings ----------
let uid=0;
const garment=(w,c1,c2,c3,denim)=>{const k='g'+(++uid);return `<svg width="${w}" viewBox="0 0 240 270" style="display:block;overflow:visible">
<defs><linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>
<pattern id="${k}p" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0h5" stroke="#fff" stroke-opacity=".13" stroke-width="1.4"/></pattern></defs>
<path d="M120 40c0-10 14-10 14-24 0-18-28-18-28 0" fill="none" stroke="#C2C7D0" stroke-width="5" stroke-linecap="round"/>
<path d="M62 76 120 50l58 26" fill="none" stroke="#C2C7D0" stroke-width="6" stroke-linecap="round"/>
<g id="b"><path d="M76 66C60 70 50 74 45 84 32 128 20 170 11 212c10 6 24 9 36 11 9-26 15-52 22-82-1 40-2 78-5 118 36 7 76 7 112 0-3-40-4-78-5-118 7 30 13 56 22 82 12-2 26-5 36-11-9-42-21-84-34-128-5-10-15-14-31-18l-22-8h-44z" fill="url(#${k})"/>
${denim?`<path d="M76 66C60 70 50 74 45 84 32 128 20 170 11 212c10 6 24 9 36 11 9-26 15-52 22-82-1 40-2 78-5 118 36 7 76 7 112 0-3-40-4-78-5-118 7 30 13 56 22 82 12-2 26-5 36-11-9-42-21-84-34-128-5-10-15-14-31-18l-22-8h-44z" fill="url(#${k}p)"/>`:''}
<path d="M69 141c-2 40-3 78-5 118 12 2 22 4 32 5-12-40-20-80-27-123zM171 141c2 40 3 78 5 118-12 2-22 4-32 5 12-40 20-80 27-123z" fill="#000" opacity=".2"/>
<path d="M46 86C34 128 22 170 13 210" fill="none" stroke="#FFC98A" stroke-opacity=".75" stroke-width="3"/>
<path d="M98 58 76 66l26 46 18-26zM142 58l22 8-26 46-18-26z" fill="${c1}" stroke="${c3}" stroke-width="2.5" stroke-linejoin="round"/><path d="M120 86v177" stroke="${c3}" stroke-width="3"/></g>
${denim?`<path d="M72 122l34 12h28l34-12M80 148h31v30l-15.5 9-15.5-9zM129 148h31v30l-15.5 9-15.5-9zM66 240h108M125 92v168M80 153h31M129 153h31" fill="none" stroke="#F0C275" stroke-width="1.8" stroke-dasharray="5 3.5"/><g fill="#E9C07E" stroke="#70501d" stroke-width="1.5"><circle cx="119" cy="114" r="5"/><circle cx="119" cy="146" r="5"/><circle cx="119" cy="180" r="5"/><circle cx="119" cy="214" r="5"/><circle cx="119" cy="247" r="5"/></g>`:''}</svg>`};
const jacket=(w=240)=>garment(w,'#86B2F2','#3F6EBC','#1D3868',true);
const tag=(t)=>`<svg width="130" height="150" viewBox="0 0 130 150" style="display:block;overflow:visible;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))"><path d="M65 0v42" stroke="#E9C07E" stroke-width="2.5"/><path d="M38 34h54l26 24v82a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8V58z" fill="#FBF6EA"/><path d="M12 128h106v12a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="#E4DAC2"/><circle cx="65" cy="54" r="8" fill="#0A1022" stroke="#C2A56A" stroke-width="3"/><text x="65" y="112" text-anchor="middle" font-size="40" font-weight="800" fill="#14130F">${t}</text></svg>`;
// people: jointed legs and arms, a face that reacts
const HAIR={short:'<path d="M27 30c-3-24 38-27 38-2 0 3-1 5-1 7-4-9-9-12-18-12-8 0-15 3-17 12z"/>',bun:'<circle cx="46" cy="4" r="9"/><path d="M25 40c-5-34 44-37 42 0-3-10-8-16-21-16s-18 6-21 16z"/>',beanie:'<path d="M25 26c0-26 42-26 42 0z"/><rect x="23" y="22" width="46" height="9" rx="4.5"/>',curly:'<g><circle cx="30" cy="22" r="9"/><circle cx="40" cy="13" r="10"/><circle cx="53" cy="14" r="10"/><circle cx="62" cy="23" r="9"/></g>'};
const person=o=>`<svg width="112" height="224" viewBox="-10 -8 112 206" style="display:block;overflow:visible">
<ellipse cx="46" cy="192" rx="36" ry="6" fill="#000" opacity=".45"/>
<g class="l1" style="transform-origin:39px 122px"><path d="M31 118h16v64H31z" fill="${o.pants}"/><path d="M29 180h24a5 5 0 0 1 5 6v5H29z" fill="#E8EAF0"/></g>
<g class="l2" style="transform-origin:54px 122px"><path d="M46 118h16v64H46z" fill="${o.pants}"/><path d="M46 118h16v64H46z" fill="#000" opacity=".22"/><path d="M44 180h24a5 5 0 0 1 5 6v5H44z" fill="#C9CEDA"/></g>
<g class="a2" style="transform-origin:66px 70px"><path d="M59 66c8-3 15 2 16 10l5 40-13 2z" fill="${o.top}"/><path d="M59 66c8-3 15 2 16 10l5 40-13 2z" fill="#000" opacity=".25"/><circle cx="74" cy="121" r="7" fill="${o.skin}"/></g>
<path d="M22 78c0-13 9-19 24-19s24 6 24 19l1 48H21z" fill="${o.top}"/><path d="M54 60c10 3 16 8 16 18l1 48H57z" fill="#000" opacity=".18"/><path d="M23 76c0-10 6-15 14-16" fill="none" stroke="#FFC98A" stroke-opacity=".7" stroke-width="2.5"/>
<path d="M39 48h14v14c-4 5-10 5-14 0z" fill="${o.skin}"/><path d="M39 54c4 5 10 5 14 0v5c-4 5-10 5-14 0z" fill="#000" opacity=".18"/>
<g class="hd" style="transform-origin:46px 52px"><path d="M27 29c0-25 38-25 38 0 0 16-8 25-19 25S27 45 27 29z" fill="${o.skin}"/><g fill="${o.hair}">${HAIR[o.style]}</g>
<g fill="#14130F"><circle cx="39" cy="33" r="2.4"/><circle cx="54" cy="33" r="2.4"/></g><path class="m" d="M40 43q6 0 13 0" fill="none" stroke="#14130F" stroke-width="2.4" stroke-linecap="round"/></g>
<g class="a1" style="transform-origin:28px 70px"><path d="M33 66c-8-3-15 2-16 10l-5 40 13 2z" fill="${o.top}"/><circle cx="18" cy="121" r="7" fill="${o.skin}"/></g></svg>`;
const LOOK=[{skin:'#E8B48C',hair:'#2B1A12',top:'#B8434B',pants:'#26304F',style:'bun'},{skin:'#8A5A3C',hair:'#15100E',top:'#D9A441',pants:'#2B2F3E',style:'curly'},{skin:'#F0C6A4',hair:'#3E6C64',top:'#4B7D74',pants:'#3A3350',style:'beanie'},{skin:'#D59C74',hair:'#5A3A22',top:'#6A5599',pants:'#22304A',style:'short'}];
function actor(o,x,y,s=1){const n=el(`<div class="a" style="transform-origin:56px 214px">${person(o)}</div>`);const q=c=>$('.'+c,n);const A={n,x,y,s,tx:x,ph:Math.random()*6,mood:0,flip:1,arm:0,armT:0,shake:0,speed:190};
 every(dt=>{const d=dt/1000,dx=A.tx-A.x,go=Math.abs(dx)>2;if(go){A.x+=Math.sign(dx)*Math.min(Math.abs(dx),A.speed*d);A.flip=dx>0?1:-1;A.ph+=d*9}const k=go?Math.sin(A.ph):0;
  q('l1').style.transform=`rotate(${k*24}deg)`;q('l2').style.transform=`rotate(${-k*24}deg)`;A.arm+=(A.armT-A.arm)*Math.min(1,d*9);q('a1').style.transform=`rotate(${-k*20}deg)`;q('a2').style.transform=`rotate(${k*20-A.arm}deg)`;
  A.shake=Math.max(0,A.shake-d);q('hd').style.transform=`translateX(${A.shake>0?Math.sin(A.shake*22)*4:0}px) rotate(${Math.sin(T/900+A.ph)*1.5}deg)`;
  n.style.transform=`translate(${A.x}px,${A.y-Math.abs(k)*4}px) scale(${A.s*A.flip},${A.s*(1+Math.sin(T/700+A.ph)*.004)})`});
 A.face=m=>q('m').setAttribute('d',m>0?'M39 41q7 9 15 0':m<0?'M40 46q6 -6 13 0':'M40 43q6 0 13 0');return A}
const arrive=A=>new Promise(r=>{const st=every(()=>{if(Math.abs(A.tx-A.x)<3){st();r()}})});
const coinHTML=`<svg width="42" height="46" viewBox="0 0 42 46" style="display:block;overflow:visible"><circle cx="21" cy="25" r="20" fill="#7A581A"/><circle cx="21" cy="21" r="20" fill="#D9AE4E"/><circle cx="21" cy="21" r="15.5" fill="#F6DA8A" stroke="#B98B2E" stroke-width="1.5"/><path d="M8 14A15 15 0 0 1 22 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><text x="21" y="28" text-anchor="middle" font-size="19" font-weight="800" fill="#7a5615">€</text></svg>`;
const van=`<svg width="210" height="124" viewBox="0 0 210 124" style="display:block;overflow:visible"><ellipse cx="104" cy="117" rx="98" ry="7" fill="#000" opacity=".45"/><path d="M8 18a8 8 0 0 1 8-8h112v92H8z" fill="#E3E7EF"/><path d="M8 74h120v28H8z" fill="#B7BECC"/><path d="M128 32h38c8 0 12 4 15 11l12 28c6 2 9 5 9 12v19h-74z" fill="#2F56A6"/><path d="M140 42h24c5 0 7 2 9 7l8 20h-41z" fill="#BFE0FF"/><path d="M34 34h50v36H34z" fill="#C89454"/><path d="M55 34h8v36h-8z" fill="#E9D3A6"/><rect x="194" y="78" width="9" height="10" rx="3" fill="#FFE9B8"/><g class="w"><circle cx="48" cy="102" r="16" fill="#12151F"/><circle cx="48" cy="102" r="7" fill="#C2C7D0"/><circle cx="160" cy="102" r="16" fill="#12151F"/><circle cx="160" cy="102" r="7" fill="#C2C7D0"/></g></svg>`;
const box3=`<svg width="130" height="124" viewBox="0 0 130 124" style="display:block;overflow:visible"><ellipse cx="65" cy="117" rx="62" ry="7" fill="#000" opacity=".45"/><path d="M12 50h106v66H12z" fill="#C89454"/><path d="M12 50h106v14H12z" fill="#000" opacity=".22"/><path d="M57 50h16v66H57z" fill="#E9D3A6" opacity=".7"/><path class="f1" d="M12 50h53L53 30H-4z" fill="#DDAD6C" style="transform-origin:12px 50px"/><path class="f2" d="M118 50H65l12-20h57z" fill="#B98344" style="transform-origin:118px 50px"/></svg>`;
// ---------- voice + captions: real audio, words light up with it ----------
const CFG=window.CFG||{id:902,start:0,end:'Zur Mission'},VOICE=window.VOICE||{};
const send=m=>{try{(window.ReactNativeWebView||{postMessage(){}}).postMessage(JSON.stringify(m))}catch(e){}};
const cap=$('#cap'),au=new Audio();let talk=0;
function quiet(){talk++;try{au.pause()}catch(e){}}
// resolves when the line is over; f(0..1) reports progress
function voice(text,f){quiet();const me=run,my=talk,src=VOICE[text],guess=600+text.length*66;let ended=false,t0=T;
 if(src){au.onended=()=>{if(my===talk)ended=true};au.src='data:audio/mpeg;base64,'+src;au.muted=!sound;au.play().catch(()=>{})}
 return new Promise(res=>{const stop=every(()=>{if(my!==talk){stop();return res()}const live=src&&au.duration&&au.currentTime>0;const k=ended?1:live?au.currentTime/au.duration:src&&T-t0<1500?0:(T-t0)/guess;
  if(f)f(Math.min(1,k));if(k>=1){stop();if(me===run)res()}})})}
async function say(text){const w=text.split(' ');cap.innerHTML=w.map(x=>`<span>${x}</span>`).join(' ');cap.style.opacity=1;const sp=[...cap.children],n=text.length+6;let at=0;const start=w.map(x=>{const a=at/n;at+=x.length+1+(/[.,!?:]$/.test(x)?4:0);return a});
 await voice(text,k=>sp.forEach((s,i)=>s.classList.toggle('on',k>=start[i]*.97)));await wait(320)}
const hush=()=>{cap.style.opacity=0};
async function lines(a){for(const x of a||[])await say(x);hush()}
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
let mistakes=0;
const centre=n=>{const r=n.getBoundingClientRect();return local({clientX:r.left+r.width/2,clientY:r.top+r.height/2})};
const button=(label,x,y,w=240)=>el(`<button class="a silver" style="left:${x}px;top:${y}px;width:${w}px;height:54px;border-radius:27px;font-size:20px;z-index:16">${label}</button>`);
const click=b=>new Promise(r=>b.onclick=()=>{b.onclick=null;r()});
function ask(p){hush();const box=el(`<div class="a" style="left:478px;top:92px;width:440px;z-index:10"><h2 style="margin-bottom:16px">${p.q}</h2></div>`);
 const fb=document.createElement('div');fb.style.cssText='font-size:19px;font-weight:600;text-shadow:0 1px 6px #000;margin-top:2px';if(!p.quiet)voice(p.q);
 return new Promise(res=>{shuffle([p.right,...p.wrong]).forEach((t,i)=>{const b=el(`<button class="opt">${t}</button>`,box);move(b,{x:60,o:0},{x:0,o:1},320+i*110,E.back);
  b.onclick=()=>{if(t===p.right){box.querySelectorAll('.opt').forEach(x=>x.onclick=null);b.classList.add('ok');sfx.ok();const m=centre(b);burst(m.x,m.y,'#3ECF8E',26);fb.innerHTML=`<b style="color:#3ECF8E">Richtig.</b> ${p.why}`;wait(250).then(()=>voice(p.why)).then(()=>wait(500)).then(()=>{box.remove();res()})}
   else{mistakes++;b.classList.add('no');b.onclick=null;sfx.no();shake(b);fb.innerHTML=`<b style="color:#FFB340">Fast.</b> ${p.tip}`;voice(p.tip)}}});box.appendChild(fb)})}

// ---------- props ----------
const S=(w,h,b)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible">${b}</svg>`;
const lg=(a,b,c,v)=>{const k='l'+(++uid);return[`<defs><linearGradient id="${k}" x1="0" y1="0" x2="${v?0:1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>`,`url(#${k})`]};
const bookSvg=(c1,c2,w=92,h=118,t='')=>{const[d,f]=lg(c1,c2,'#0E2A24');return S(w,h,`${d}<path d="M10 6h${w-18}v${h-14}H10z" fill="#EDE6D3"/><path d="M4 2h${w-12}a5 5 0 0 1 5 5v${h-20}H9a6 6 0 0 0-6 6z" fill="${f}"/><path d="M4 2h11v${h-16}H4z" fill="#000" opacity=".22"/><path d="M8 ${h-8}h${w-16}" stroke="#C9BFA4" stroke-width="3"/><rect x="26" y="20" width="${w-46}" height="30" rx="4" fill="#F5F0E0"/><text x="${26+(w-46)/2}" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#14130F">${t}</text>`)};
function shoeSvg(fake){const[d,f]=lg('#F4F5F8','#C9D0DE','#8791A8');return S(380,240,`${d}<ellipse cx="190" cy="222" rx="176" ry="10" fill="#000" opacity=".45"/><path d="M22 178c-4-40 6-84 22-112 14-10 60-12 78 0 14 26 44 42 84 54 50 14 116 18 144 46 8 8 8 18 6 28z" fill="${f}"/><path d="M44 66c14-10 60-12 78 0l6 12c-22 12-62 12-88 2z" fill="#27468A"/><path d="M122 66c14 26 44 42 84 54l-30 34c-40-10-72-34-84-72z" fill="#DDE2EC"/><g stroke="#27468A" stroke-width="7" stroke-linecap="round"><path d="M112 98l34-20M128 118l36-20M150 134l34-20M174 146l30-18"/></g><path d="M250 140c34 6 76 10 102 32l3 22H262z" fill="#E9ECF3"/><path d="M30 120c40 40 90 52 146 52" fill="none" stroke="#27468A" stroke-width="13" stroke-linecap="round"/><path d="M18 178h340c8 0 10 6 8 14l-4 12c-2 8-8 12-16 12H34c-10 0-15-5-16-14z" fill="#fff"/><path d="M18 194h348l-4 10c-2 8-8 12-16 12H34c-10 0-15-5-16-14z" fill="#C2C7D0"/>
${fake?`<rect x="190" y="88" width="76" height="28" rx="5" fill="#14130F" transform="rotate(12 226 104)"/><text x="228" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" transform="rotate(12 226 104)">ORIGNAL</text><path d="M66 122l12 14 4-10 12 20 6-8 14 24" fill="none" stroke="#B8434B" stroke-width="3.5" stroke-dasharray="6 3"/><path d="M286 178c4 14 12 6 16 18s12 2 18 10 14-6 18-14 12-4 14-14z" fill="#E9C74A"/>`:''}`)}
const flaws=()=>`<div style="position:relative;width:240px">${jacket(240)}<svg class="a" style="left:0;top:0;overflow:visible" width="240" height="270"><path d="M24 168c8-6 18-2 18 7s2 15-7 17-16-2-16-10 1-11 5-14z" fill="#4A2E1C"/><circle cx="119" cy="180" r="9" fill="#2B4F8C"/><path d="M119 176v12m0-4 5 9" stroke="#E9C07E" stroke-width="2"/></svg></div>`;
const phoneBox=(inner)=>`<div class="phone" style="position:relative;padding:22px 16px;font-size:16px">${inner}</div>`;
const stand=(col,name,goods)=>`<div style="position:relative;width:330px;height:310px">${S(330,310,`<ellipse cx="165" cy="304" rx="160" ry="8" fill="#000" opacity=".5"/><rect x="18" y="60" width="8" height="244" fill="#C2C7D0"/><rect x="304" y="60" width="8" height="244" fill="#C2C7D0"/><path d="M8 206h314v98H8z" fill="#33263A"/><path d="M8 206h314v12H8z" fill="#5A4660"/>${Array.from({length:8},(_,i)=>`<path d="M${i*41} 62L${20+i*36} 14h36l${41*(i+1)-(56+i*36)} 48a20.5 15 0 0 1-41 0z" fill="${i%2?'#E9ECF2':col}"/>`).join('')}`)}<div class="a" style="left:22px;top:96px;width:286px;height:112px;display:flex;align-items:flex-end;justify-content:center;gap:10px">${goods}</div><div class="a" style="left:24px;top:234px;width:282px;text-align:center;font-weight:800;font-size:21px">${name}</div></div>`;
const kid=(w=60,a='#F2B8A0',b='#D9705E',c='#7A3038')=>garment(w,a,b,c);
const cardIcon=(bgc,body)=>S(110,110,`<rect width="110" height="110" rx="24" fill="${bgc}"/>${body}`);
const gameSvg=(w=96)=>{const[d,f]=lg('#C9CEDA','#8F96A2','#565D6E');return`<svg width="${w}" viewBox="0 0 96 104" style="display:block;overflow:visible">${d}<path d="M6 0h84a6 6 0 0 1 6 6v98H0V6a6 6 0 0 1 6-6z" fill="${f}"/><path d="M14 0h68v8H14z" fill="#565D6E"/><rect x="12" y="20" width="72" height="60" rx="6" fill="#27468A"/><path d="M12 66l22-22 16 14 14-20 20 24v12a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z" fill="#D9A441"/><circle cx="66" cy="32" r="6" fill="#F6DA8A"/><path d="M36 90h24l-12 9z" fill="#3D4352"/></svg>`};
const PROP={
 jacket:()=>jacket(220),jacketFlaws:()=>flaws(),
 book:()=>bookSvg('#5FC79C','#2E8F69',100,126,'MATHE'),game:()=>gameSvg(100),
 console:()=>S(150,84,`<ellipse cx="75" cy="80" rx="72" ry="6" fill="#000" opacity=".4"/><rect x="4" y="16" width="142" height="58" rx="12" fill="#2B3350"/><rect x="4" y="16" width="142" height="22" rx="11" fill="#46517E"/><rect x="26" y="26" width="66" height="6" rx="3" fill="#0A1022"/><circle cx="122" cy="54" r="8" fill="#3ECF8E"/><rect x="18" y="50" width="40" height="12" rx="6" fill="#0A1022"/>`),
 headphones:()=>S(110,110,`<path d="M16 68a39 39 0 0 1 78 0" fill="none" stroke="#C2C7D0" stroke-width="9"/><rect x="6" y="60" width="24" height="42" rx="12" fill="#B8434B"/><rect x="80" y="60" width="24" height="42" rx="12" fill="#B8434B"/><rect x="24" y="62" width="9" height="38" rx="4" fill="#14130F"/><rect x="77" y="62" width="9" height="38" rx="4" fill="#14130F"/>`),
 light:()=>S(110,110,`<path d="M58 40L108 14v82L58 70z" fill="#F6DA8A" opacity=".45"/><rect x="8" y="38" width="40" height="34" rx="8" fill="#2B3350"/><path d="M46 34h12a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H46z" fill="#C2C7D0"/><rect x="18" y="72" width="14" height="22" rx="5" fill="#8F96A2"/><circle cx="24" cy="50" r="5" fill="#3ECF8E"/>`),
 kids:()=>kid(84),
 lamp:()=>{const[d,f]=lg('#FFE3A6','#E9B45E','#9A6A2A');return S(150,236,`${d}<ellipse cx="75" cy="230" rx="56" ry="7" fill="#000" opacity=".45"/><path d="M38 6h74l34 88H4z" fill="${f}"/><path d="M4 94h142l-6 8H10z" fill="#7A501C"/><path d="M70 100h10v96H70z" fill="#C2C7D0"/><path d="M34 196h82a8 8 0 0 1 8 8v22H26v-22a8 8 0 0 1 8-8z" fill="#8F96A2"/><path d="M20 102L-20 228h190L130 102z" fill="#FFD98A" opacity=".12"/>`)},
 ring:()=>S(110,110,`<circle cx="55" cy="66" r="30" fill="none" stroke="#D9AE4E" stroke-width="10"/><path d="M55 8l20 16-20 20-20-20z" fill="#CFE7FF"/><path d="M55 8l20 16H35z" fill="#fff"/>`),
 bag:()=>S(110,110,`<path d="M34 44c0-34 42-34 42 0" fill="none" stroke="#7a5615" stroke-width="7"/><path d="M14 40h82l8 62H6z" fill="#A5673F"/><path d="M14 40h82l3 22H11z" fill="#7F4A29"/><rect x="47" y="54" width="16" height="14" rx="3" fill="#F6DA8A"/>`),
 box:()=>box3,label:()=>S(110,110,`<path d="M12 26h86v70H12z" fill="#C89454"/><path d="M12 26h86v12H12z" fill="#000" opacity=".2"/><rect x="28" y="48" width="58" height="38" rx="3" fill="#FBF6EA"/><path d="M34 58h28M34 66h36M34 74h22" stroke="#14130F" stroke-width="3"/><path d="M74 56v20M79 56v20" stroke="#14130F" stroke-width="2"/>`),
 receipt:()=>S(110,110,`<path d="M24 6h62v96l-8-7-8 7-8-7-8 7-7-7-8 7-8-7-7 7z" fill="#FBF9F3"/><path d="M34 24h42M34 38h42M34 52h26M34 72h42" stroke="#14130F" stroke-width="4"/>`),
 app:()=>cardIcon('#1F7A4D','<rect x="34" y="16" width="42" height="78" rx="9" fill="#07120E"/><path d="M44 56l8 9 15-19" fill="none" stroke="#3ECF8E" stroke-width="7" stroke-linecap="round"/>'),
 link:()=>cardIcon('#7A3038','<g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M48 62a14 14 0 0 1 0-20l10-10a14 14 0 0 1 20 20l-5 5"/><path d="M62 48a14 14 0 0 1 0 20L52 78a14 14 0 0 1-20-20l5-5"/></g>'),
 code:()=>cardIcon('#27468A','<rect x="14" y="36" width="82" height="38" rx="9" fill="#F5F5EF"/><text x="55" y="63" text-anchor="middle" font-size="22" font-weight="800" fill="#14130F">4 8 1 2</text>'),
 sun:()=>cardIcon('#7FB2EA','<circle cx="55" cy="48" r="20" fill="#F6DA8A"/><path d="M0 84h110v2a24 24 0 0 1-24 24H24A24 24 0 0 1 0 86z" fill="#4B9A6A"/>'),
 moon:()=>cardIcon('#0B1128','<path d="M64 22a30 30 0 1 0 20 48 26 26 0 0 1-20-48z" fill="#DDE1E7"/>'),
 tower:()=>`<div style="position:relative;width:300px;height:330px">${Array.from({length:10},(_,i)=>{const r=i<4?0:i<7?1:i<9?2:3,k=i-[0,4,7,9][r];return`<div class="a bx" style="left:${k*74+r*37}px;top:${252-r*74}px">${S(74,78,'<path d="M2 4h70v72H2z" fill="#C89454"/><path d="M2 4h70v12H2z" fill="#000" opacity=".2"/><path d="M31 4h12v72H31z" fill="#E9D3A6" opacity=".7"/><path d="M2 4h70v72H2z" fill="none" stroke="#8A5E2C" stroke-width="2"/>')}</div>`}).join('')}</div>`,
 shoe:()=>shoeSvg(0),shoeFake:()=>shoeSvg(1),
 standA:()=>stand('#8A5A24','Alles Mögliche',`${gameSvg(44)}${bookSvg('#D9705E','#9A3B45',50,64)}<div style="width:60px">${jacket(60)}</div><div style="transform:scale(.45);transform-origin:50% 100%;margin:0 -44px">${S(150,236,'<path d="M38 6h74l34 88H4z" fill="#E9B45E"/><path d="M70 94h10v110H70zM30 204h90v26H30z" fill="#8F96A2"/>')}</div>`),
 standB:()=>stand('#3E8F78','Kinderkleidung',kid(62)+kid(62,'#A8D8C6','#4B9A84','#1F4F44')+kid(62,'#F6DA8A','#D9A441','#7a5615')+kid(62,'#B9C6F2','#5B78C8','#27386E')),
 shelf:()=>shelf(1),
 adBad:()=>phoneBox('<div style="height:170px;border-radius:16px;background:#070A16;display:flex;align-items:center;justify-content:center;opacity:.9"><div style="filter:brightness(.25) blur(3px);transform:rotate(24deg)">'+jacket(110)+'</div></div><div style="font-weight:800;font-size:21px;margin-top:16px">Verkaufe Sachen</div><div style="color:#9CA3AF;margin-top:6px">Bei Interesse melden.</div><div style="color:#9CA3AF;margin-top:44px;font-size:15px">0 Nachrichten · 14 Tage online</div>'),
 phoneSearch:()=>phoneBox(`<div style="height:46px;border-radius:23px;background:#F5F5EF;color:#14130F;font-weight:700;display:flex;align-items:center;padding:0 16px">jeansjacke herren m</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">${['#DCE3F0','#EADFCB','#D5E4DC','#E8D6D8'].map(c=>`<div style="background:${c};border-radius:14px;height:136px;display:flex;align-items:center;justify-content:center">${jacket(92)}</div>`).join('')}</div>`),
 ledger:()=>`<div style="width:330px;height:330px;background:#FBF6EA;color:#14130F;border-radius:10px;box-shadow:inset 26px 0 0 #B8434B;padding:24px 22px 0 48px;font-size:21px;font-weight:700"><div style="font-size:25px;font-weight:800;margin-bottom:18px">Meine Kasse</div>${[['Verkauf','+14 €'],['Einkauf','−5 €'],['Versand','−3 €']].map(r=>`<div style="display:flex;justify-content:space-between;border-bottom:2px solid #D8CDB2;padding:11px 0"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}<div style="display:flex;justify-content:space-between;padding:16px 0;font-size:27px;font-weight:800"><span>Gewinn</span><span>?</span></div></div>`};
// shelf with one green school book; k scales it
const shelf=k=>`<svg width="${360*k}" height="${330*k}" viewBox="0 0 360 330" style="display:block;overflow:visible"><ellipse cx="180" cy="326" rx="184" ry="8" fill="#000" opacity=".45"/><path d="M0 0h360v326H0z" fill="#4A3226"/><path d="M12 12h336v302H12z" fill="#241712"/>${[108,212,314].map(y=>`<path d="M12 ${y}h336v10H12z" fill="#6B4936"/>`).join('')}
${[[20,30,'#B8434B'],[50,24,'#D9A441'],[74,34,'#4C78C0'],[108,22,'#C2C7D0'],[132,30,'#6A5599'],[162,26,'#8A5A24'],[192,30,'#4C78C0']].map(b=>`<path d="M${b[0]} 30h${b[1]-3}v78h-${b[1]-3}z" fill="${b[2]}"/><path d="M${b[0]} 44h${b[1]-3}v6h-${b[1]-3}z" fill="#fff" opacity=".5"/>`).join('')}<g><path d="M242 24h40v84h-40z" fill="#3FA97C"/><path d="M242 24h8v84h-8z" fill="#000" opacity=".2"/><rect x="254" y="36" width="24" height="42" rx="3" fill="#F5F0E0"/><text x="266" y="57" text-anchor="middle" font-size="8" font-weight="800" fill="#14130F" transform="rotate(-90 266 57)" >MATHE</text></g><path d="M292 40l24-6 18 70-24 6z" fill="#D9705E"/>
<g transform="translate(26 132) scale(.76)">${gameSvg(96).replace(/<svg[^>]*>|<\/svg>/g,'')}</g><g transform="translate(116 140)"><rect width="92" height="70" rx="8" fill="#C2C7D0"/><rect x="8" y="8" width="76" height="54" rx="4" fill="#27468A"/><path d="M8 50l22-20 18 16 14-12 22 20v4a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#4B9A84"/></g><path d="M240 212c-10-30-8-52 20-60 28 8 30 30 20 60z" fill="#D9A441"/><path d="M252 152c-16-26 4-30 8-14 6-18 24-10 10 14" fill="#4B9A6A"/>
<path d="M24 250h110v62H24z" fill="#C89454"/><path d="M24 250h110v12H24z" fill="#000" opacity=".2"/>${[[160,26,'#C2C7D0'],[188,30,'#B8434B'],[220,24,'#D9A441'],[246,30,'#6A5599'],[278,26,'#4C78C0']].map(b=>`<path d="M${b[0]} 238h${b[1]-3}v74h-${b[1]-3}z" fill="${b[2]}"/>`).join('')}</svg>`;
PROP.shelfBig=()=>shelf(1.12);

function bubble(A,text){const b=el(`<div class="a bub">${text}</div>`);const w=b.offsetWidth,h=b.offsetHeight;let k=0;tween(260,v=>k=v,E.back);b.style.transformOrigin='50% 100%';every(()=>{const x=Math.max(-20,Math.min(980-w,A.x+56*1-w/2));b.style.transform=`translate(${x}px,${A.y+214-206*A.s-h-6}px) scale(${k})`});b.style.zIndex=6;return b}
function put(p){if(p.a!==undefined){const A=actor(LOOK[p.a],p.x>480?1160:-280,226,p.s||1);A.speed=420;A.tx=p.x;arrive(A).then(()=>{A.flip=p.flip||(p.x>480?-1:1);if(p.mood)A.face(p.mood);if(p.mood>0){A.armT=150;wait(900).then(()=>A.armT=0)}if(p.b)bubble(A,p.b)});return A}
 if(p.tag){const g=el(`<div class="a">${tag(p.tag)}</div>`);g.style.zIndex=4;const st=swing(g,65,0,()=>({x:p.x,y:p.y}));st.v=120;return g}
 const n=el(`<div class="a sh">${PROP[p.p]()}</div>`);n.style.transformOrigin='0 0';move(n,{x:p.x,y:p.y-36,s:p.s||1,o:0},{y:p.y,o:1},420,E.back);
 if(p.p==='tower')[...n.querySelectorAll('.bx')].forEach((b,i)=>{move(b,{y:-420,o:0},{y:0,o:1},380+i*110,t=>t*t).then(()=>{sfx.thud()})});return n}
const title=t=>el(`<div class="a ttl"><h2>${t}</h2></div>`);
function slider(X0,X1,Y,min,max,start,on){const X=p=>X0+(p-min)/(max-min)*(X1-X0);const tr=el(`<div class="a" style="left:${X0}px;top:${Y-6}px;width:${X1-X0}px;height:12px;border-radius:6px;background:#22305C;border:1px solid #3B5290"></div>`);const fill=el(`<div style="height:10px;border-radius:5px;background:linear-gradient(90deg,#fff,#8F96A2,#fff)"></div>`,tr);
 const kn=el(`<div class="a silver" style="width:46px;height:46px;border-radius:23px;box-shadow:0 4px 0 #7D8595,0 8px 18px #000;display:flex;align-items:center;justify-content:center;font-size:19px">↔</div>`);let v=null,kx=X(start);
 const set=p=>{p=Math.max(min,Math.min(max,Math.round(p)));if(p===v)return;const o=v;v=p;if(o!==null)sfx.tick();on(p,o)};every(dt=>{kx+=(X(v)-kx)*Math.min(1,dt/1000*20);kn.style.transform=`translate(${kx-23}px,${Y-23}px)`;fill.style.width=Math.max(0,kx-X0)+'px'});
 const hit=el(`<div class="a sl" style="left:${X0-30}px;top:${Y-42}px;width:${X1-X0+60}px;height:84px;cursor:grab;z-index:6"></div>`);let down=false;const dr=e=>set(min+(local(e).x-X0)/(X1-X0)*(max-min));hit.onpointerdown=e=>{down=true;hit.setPointerCapture(e.pointerId);dr(e)};hit.onpointermove=e=>down&&dr(e);hit.onpointerup=hit.onpointercancel=()=>down=false;set(start);return hit}
const enable=(b,on)=>{b.style.opacity=on?1:.35;b.style.pointerEvents=on?'auto':'none'};
const infoLine=(x,y,w)=>el(`<div class="a" style="left:${x}px;top:${y}px;width:${w}px;text-align:center;font-size:21px;font-weight:800;text-shadow:0 1px 6px #000"></div>`);

// ================= SCENE KINDS =================
const KIND={
async story(p){const at=n=>p.props.filter(x=>(x.at||0)===n).forEach(put);const L=p.say||[];at(0);if(!L.length)await wait(600);
 for(let i=0;i<L.length;i++){if(i)at(i);await say(L[i])}hush();if(p.q)await ask(p);else await wait(200);await lines(p.after)},

async sort(p){const bins=[[60,p.left,'#1F7A4D'],[640,p.right,'#8A3A42']].map(([x,l,c],i)=>{const b=el(`<button class="a" style="left:${x}px;top:262px;width:260px;height:180px;background:none;border:0;cursor:pointer;padding:0">${S(260,180,`<ellipse cx="130" cy="176" rx="126" ry="8" fill="#000" opacity=".5"/><path d="M4 40h252l-14 136H18z" fill="#6B4936"/><path d="M4 40h252l-2 22H6zM10 84h240l-2 22H12zM15 128h230l-2 22H17z" fill="#8F6446"/><path d="M4 40h252v8H4z" fill="#fff" opacity=".18"/>`)}<span style="position:absolute;left:24px;right:24px;top:88px;height:50px;border-radius:12px;background:${c};color:#fff;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center">${l}</span></button>`);move(b,{y:200,o:0},{y:0,o:1},420,E.back);return b});
 await wait(300);await lines(p.say);title(p.title);const tip=infoLine(300,440,360);
 for(const [pic,txt,side] of p.cards){const c=el(`<div class="a card" style="width:200px;height:216px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;touch-action:none;cursor:grab;z-index:8;box-shadow:0 16px 30px rgba(0,0,0,.5)"><div class="fitp" style="height:112px;display:flex;align-items:center;justify-content:center"></div><b style="font-size:18px;text-align:center;padding:0 10px">${txt}</b></div>`);fitProp($('.fitp',c),pic,120,108);
  await move(c,{x:380,y:-240},{y:118},420,E.back);
  await new Promise(res=>{let sx=0,sy=0,d=false,px=380,py=118;const drop=async k=>{if(d==='lock')return;d='lock';if(k===side){sfx.thud();await move(c,{x:px,y:py},{x:k?670:90,y:200,s:.45,r:k?10:-10},300,E.io);c.remove();const m=centre(bins[k]);burst(m.x,m.y-60,k?'#FF8A8A':'#3ECF8E',12);tip.textContent='';shake(bins[k],4);res()}else{mistakes++;sfx.no();tip.textContent=p.tip;voice(p.tip);await move(c,{x:px,y:py},{x:380,y:118,r:0},300,E.back);px=380;py=118;d=false}};
   c.onpointerdown=e=>{if(d==='lock')return;d=true;const q=local(e);sx=q.x-px;sy=q.y-py;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(d!==true)return;const q=local(e);px=q.x-sx;py=q.y-sy;place(c,px,py,1,(px-380)/18)};
   c.onpointerup=c.onpointercancel=()=>{if(d!==true)return;d=false;if(px<290)drop(0);else if(px>470)drop(1);else move(c,{x:px,y:py},{x:380,y:118,r:0},250,E.back).then(()=>{px=380;py=118})};bins.forEach((b,k)=>b.onclick=()=>drop(k))})}
 sfx.ok();tip.textContent='';await lines(p.after)},

async find(p){const n=el(`<div class="a sh" style="z-index:3">${PROP[p.pic]()}</div>`);const big=p.pic==='jacketFlaws'?1.38:1,ox=p.pic==='shelfBig'?70:80,oy=p.pic==='shoeFake'?170:p.pic==='shelfBig'?78:72;n.style.transformOrigin='0 0';await move(n,{x:ox,y:oy+30,s:big,o:0},{y:oy,o:1},400,E.back);await lines(p.say);el(`<div class="a" style="left:560px;top:66px;width:380px"><h2 style="font-size:26px">${p.title}</h2></div>`);
 const list=el(`<div class="a" style="left:560px;top:146px;width:340px"></div>`);const rows=p.spots.map((s,i)=>el(`<div class="card" style="height:62px;border-radius:16px;margin-bottom:12px;display:flex;align-items:center;gap:14px;padding:0 18px;font-size:19px;font-weight:700;color:#7480A0"><span style="width:30px;height:30px;border-radius:15px;border:2px solid #3B5290;display:flex;align-items:center;justify-content:center;font-size:16px">${i+1}</span><span>???</span></div>`,list));
 const tip=el(`<div style="font-size:18px;font-weight:600;color:#FFB340;text-shadow:0 1px 6px #000"></div>`,list);
 await new Promise(res=>{let left=p.spots.length,wrong=0;const area=el(`<div class="a" style="left:20px;top:70px;width:520px;height:400px;z-index:5;cursor:crosshair"></div>`);const found=new Set();
  const pos=s=>{const k=p.pic==='shelfBig'?1.12:p.pic==='jacketFlaws'?1:1;return{x:ox+s[0]*k,y:oy+s[1]*k}};
  const ring=(q,c)=>{const r=el(`<div class="a" style="width:76px;height:76px;border-radius:38px;border:5px solid ${c};z-index:6;pointer-events:none"></div>`);move(r,{x:q.x-38,y:q.y-38,s:1.9,o:0},{s:1,o:1},260,E.out);return r};
  area.onclick=e=>{const q=local(e);const i=p.spots.findIndex((s,i)=>!found.has(i)&&Math.hypot(q.x-pos(s).x,q.y-pos(s).y)<48);
   if(i<0){sfx.no();if(++wrong===2){mistakes++;tip.textContent=p.hint;voice(p.hint);const s=p.spots.findIndex((_,i)=>!found.has(i));if(s>=0){const r=ring(pos(p.spots[s]),'#FFB340');wait(1400).then(()=>r.remove())}wrong=0}return}
   found.add(i);sfx.ok();ring(pos(p.spots[i]),'#3ECF8E');burst(pos(p.spots[i]).x,pos(p.spots[i]).y,'#3ECF8E',16);const r=rows[found.size-1];r.style.color='#F5F5EF';r.lastChild.textContent=p.spots[i][2];r.firstChild.textContent='✓';r.firstChild.style.cssText+=';background:#1F7A4D;border-color:#3ECF8E;color:#fff';tip.textContent='';if(--left===0)wait(700).then(res)}});await lines(p.after)},

async match(p){await lines(p.say);title(p.title);const tiles=p.items.map((it,i)=>{const b=el(`<button class="a tile" style="left:${470+(i%2)*214}px;top:${122+Math.floor(i/2)*166}px;width:200px;height:150px"><div class="fitp"></div></button>`);fitProp($('.fitp',b),it,130,112);move(b,{y:60,o:0},{y:0,o:1},300+i*90,E.back);return b});const tip=infoLine(470,456,414);
 for(const [look,text,right] of p.rounds){const A=actor(LOOK[look],-280,226);A.speed=420;A.tx=190;await arrive(A);A.flip=1;const bb=bubble(A,text);voice(text);await new Promise(res=>tiles.forEach((b,i)=>b.onclick=async()=>{if(i!==right){mistakes++;sfx.no();shake(b);tip.style.color='#FFB340';tip.textContent=p.tip;voice(p.tip);A.shake=.8;return}
   tiles.forEach(t=>t.onclick=null);tip.textContent='';sfx.ok();b.style.borderColor='#3ECF8E';const m=centre(b),f=el(`<div class="a" style="z-index:9"><div class="fitp"></div></div>`);fitProp($('.fitp',f),p.items[i],100,90);await move(f,{x:m.x-50,y:m.y-45},{x:236,y:320,s:.8},520,E.io);A.face(1);A.armT=150;burst(270,340,'#3ECF8E',18);bb.remove();await wait(650);b.style.borderColor='';f.remove();A.armT=0;A.tx=-300;await wait(500);res()}))}
 await lines(p.after)},

async crowd(p){put({p:'standA',x:-20,y:130,s:.72});put({p:'standB',x:222,y:130,s:.72});const A=actor(LOOK[0],-280,226);A.speed=300;A.tx=170;A.y=236;await lines(p.say);A.shake=1.2;await ask(p);A.tx=330;A.face(1);await arrive(A);A.armT=150;burst(380,300,'#3ECF8E',18);await lines(p.after)},

async chat(p){const ph=el(`<div class="a phone" style="z-index:3"><div style="height:62px;background:#141E40;display:flex;align-items:center;gap:10px;padding:0 18px;font-weight:800;font-size:18px"><span style="width:36px;height:36px;border-radius:18px;background:#4C78C0;display:flex;align-items:center;justify-content:center">${p.name[0]}</span>${p.name}</div><div id="ms" style="height:344px;display:flex;flex-direction:column;justify-content:flex-end;padding:0 14px 18px"></div></div>`);
 await move(ph,{x:100,y:600},{y:52},600,E.back);const ms=$('#ms',ph);const add=async(t,me)=>{if(!me){const d=el(`<div class="m in">…</div>`,ms);await wait(700);d.remove()}const m=el(`<div class="m ${me?'me':'in'}">${t}</div>`,ms);sfx.tick();await move(m,{y:20,o:0},{y:0,o:1},220);await wait(me?300:500)};
 cap.style.left='660px';cap.style.maxWidth='500px';for(const [k,v] of p.steps){if(k==='in')await add(v);else if(k==='say'){await say(v);hush()}else{await ask(v);if(!v.quiet)await add(v.right,1)}}await wait(500)},

async order(p){let n=0;const tip=infoLine(180,300,600);const V=el(`<div class="a">${van}</div>`);move(V,{x:-400,y:326},{x:375},900);await lines(p.say);title(p.title);
 const pos=shuffle([0,1,2]);await new Promise(res=>p.cards.forEach(([pic,t],i)=>{const b=el(`<button class="a tile" style="left:${110+pos[i]*254}px;top:118px;width:232px;height:176px;gap:10px;font-size:19px"><div class="fitp"></div>${t}</button>`);fitProp($('.fitp',b),pic,110,100);move(b,{y:50,o:0},{y:0,o:1},300+pos[i]*90,E.back);
  b.onclick=()=>{if(i!==n){mistakes++;sfx.no();shake(b);tip.style.color='#FFB340';tip.textContent=p.tip;voice(p.tip);return}n++;b.onclick=null;sfx.thud();tip.textContent='';b.style.borderColor='#3ECF8E';el(`<span style="position:absolute;right:10px;top:10px;width:40px;height:40px;border-radius:20px;background:#3ECF8E;color:#06120D;font-size:22px;font-weight:800;display:flex;align-items:center;justify-content:center">${n}</span>`,b);const m=centre(b);burst(m.x,m.y,'#3ECF8E',14);if(n===3)wait(500).then(res)}}));
 const bx=el(`<div class="a" style="z-index:2">${box3}</div>`);bx.style.transformOrigin='0 0';await move(bx,{x:700,y:326},{x:440,y:356,s:.4},600,E.io);bx.remove();sfx.thud();tone(90,.8,'sawtooth',.05,140);move(V,{x:375,y:326},{x:1300},1300,t=>t*t);await lines(p.after)},

async build(p){const ph=el(`<div class="a" style="z-index:3">${phoneBox(`<div style="height:178px;border-radius:16px;background:#DCE3F0;display:flex;align-items:center;justify-content:center">${jacket(140)}</div><div id="ad" style="margin-top:14px"></div>`)}</div>`);await move(ph,{x:40,y:600},{y:52},600,E.back);cap.style.left='660px';cap.style.maxWidth='500px';await lines(p.say);el(`<div class="a" style="left:376px;top:60px;width:556px"><h2>${p.title}</h2></div>`);
 const tip=infoLine(370,456,560);const good=p.chips.filter(c=>c[1]).length;let n=0;const crew=[0,1,2,3];
 await new Promise(res=>shuffle(p.chips).forEach(([t,ok],i)=>{const b=el(`<button class="a tile" style="left:${376+(i%2)*284}px;top:${112+Math.floor(i/2)*62}px;width:272px;height:54px;border-radius:16px;font-size:16px;border-bottom-width:4px">${t}</button>`);move(b,{x:40,o:0},{x:0,o:1},260+i*70,E.back);
  b.onclick=async()=>{if(!ok){mistakes++;sfx.no();shake(b);tip.style.color='#FFB340';tip.textContent=p.tip;voice(p.tip);return}b.onclick=null;sfx.thud();tip.textContent='';b.style.zIndex=9;const k=n++;await move(b,{},{x:80-(376+(i%2)*284),y:266+k*28-(112+Math.floor(i/2)*62),s:.5,o:.3},380,E.io);b.remove();const r=el(`<div style="font-size:15px;font-weight:700;margin-bottom:7px;order:${t.includes('€')?0:1}">✓ ${t}</div>`,$('#ad',ph));move(r,{o:0},{o:1},200);const A=actor(LOOK[crew[k]],1160,226,.62);A.speed=420;A.tx=430+k*110;arrive(A).then(()=>{A.flip=-1;A.face(1);A.armT=150});if(n===good)wait(1600).then(res)}}));await lines(p.after)},

async test(p){put({p:'game',x:120,y:180,s:1.7});put({tag:'25 €',x:250,y:250});await lines(p.say);title(p.title);const opts=[['Neues Foto',2],['Klarer Titel',2],['25 € auf 19 €',3]];let done=0,k=0;const inf=infoLine(420,400,500);inf.style.color='#3ECF8E';
 await new Promise(res=>opts.forEach(([t,add],i)=>{const b=el(`<button class="a opt" style="left:470px;top:${110+i*68}px;width:400px;text-align:center">${t}</button>`);b.onclick=()=>{b.onclick=null;b.classList.add('ok');sfx.ok();if(i===2){const g=[...scene.querySelectorAll('svg text')].find(x=>x.textContent==='25 €');if(g)g.textContent='19 €'}
   for(let j=0;j<(i===2?2:1);j++){const A=actor(LOOK[k%4],1160+j*90,250,.72);A.speed=420;A.tx=350+k*120;k++;arrive(A).then(()=>{A.flip=-1;A.face(1);A.armT=150})}if(++done===3)wait(1700).then(res)}}));await lines(p.after)},

async light(p){const fr=el(`<div class="a" style="left:90px;top:104px;width:440px;height:310px;border-radius:14px;overflow:hidden;border:10px solid #F5F5EF;box-shadow:0 20px 40px rgba(0,0,0,.6)"><div style="position:absolute;inset:0;background:linear-gradient(#DCE6F4,#F4EFE4 60%,#D9C8A8 61%,#C8B48E)"></div><div class="a" style="left:120px;top:6px" id="jj">${jacket(200)}</div><div id="dk" style="position:absolute;inset:0;background:#05070F"></div></div>`);
 const A=actor(LOOK[0],1160,226);A.speed=420;A.tx=700;const jj=$('#jj',fr),dk=$('#dk',fr);const show=v=>{dk.style.opacity=.93*(1-v/100);jj.style.transform=`rotate(${26*(1-v/100)}deg) translateY(${60*(1-v/100)}px)`;jj.style.filter=`blur(${4*(1-v/100)}px)`};show(8);await arrive(A);A.flip=-1;A.face(-1);
 await lines(p.say);el(`<div class="a" style="left:560px;top:76px;width:380px"><h2 style="font-size:26px">${p.title}</h2></div>`);const nb=button('Weiter',752,468,168);let g=null;slider(140,480,466,0,100,8,v=>{show(v);const ok=v>=85;if(ok!==g){g=ok;A.face(ok?1:v>45?0:-1);A.armT=ok?150:0;if(ok){sfx.ok()}}enable(nb,ok)});await click(nb);await lines(p.after)},

async profit(p){const info=infoLine(180,100,600);const g=el(`<div class="a">${tag('')}</div>`);g.style.zIndex=4;const st=swing(g,65,0,()=>({x:110,y:170}));el(`<div class="a sh" style="left:60px;top:200px">${PROP.lamp()}</div>`);g.style.marginLeft='90px';$('text',g).textContent=p.start+' €';await wait(300);await lines(p.say);title(p.title);
 const cs=Array.from({length:p.max},(_,i)=>{const c=el(`<div class="a">${coinHTML}</div>`);c.style.left=370+(i%8)*62+'px';c.style.top=160+Math.floor(i/8)*66+'px';return c});const nb=button('Weiter',752,468,168);
 slider(330,700,496,p.min,p.max,p.start,(v,o)=>{if(o)st.v+=(v-o)*30;$('text',g).textContent=v+' €';cs.forEach((c,i)=>{c.style.opacity=i<v?1:.08;c.style.filter=i<p.cost?'hue-rotate(-45deg) saturate(1.6) brightness(.8)':''});const w=v-p.cost,ok=w>=p.goal;info.innerHTML=`<span style="color:#FF8A8A">${p.cost} € Einkauf</span> · <span style="color:${ok?'#3ECF8E':'#FFB340'}">${w} € Gewinn</span>`;enable(nb,ok)});await click(nb);sfx.ok();await lines(p.after)},

async bon(p){warmTo=.9;const clip=el(`<div class="a" style="left:120px;top:56px;width:300px;height:296px;overflow:hidden"></div>`),bon=el(`<div class="a mono" style="width:300px;height:310px;background:#FBF9F3;color:#161513;padding:18px 20px;font-size:17px;font-weight:700"><div style="text-align:center;font-size:18px;margin-bottom:10px">${CUR.t.toUpperCase()}</div></div>`,clip);place(bon,0,300);
 for(const [a,b] of p.rows)el(`<div style="display:flex;justify-content:space-between;padding:3px 0"><span>${a}</span><span>${b}</span></div>`,bon);el(`<div style="display:flex;justify-content:space-between;border-top:2px dashed #161513;margin-top:8px;padding-top:8px;font-size:25px"><span>${p.total[0]}</span><span>${p.total[1]}</span></div>`,bon);el(`<div style="text-align:center;margin-top:12px;font-size:13px">Fehler: ${mistakes} · Beispielpreise</div>`,bon);
 el(`<svg class="a" style="left:70px;top:330px" width="400" height="122" viewBox="0 0 400 122"><defs><linearGradient id="kg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6F7F9"/><stop offset=".5" stop-color="#AEB5C1"/><stop offset="1" stop-color="#6B7282"/></linearGradient></defs><ellipse cx="200" cy="114" rx="196" ry="8" fill="#000" opacity=".5"/><path d="M30 14h340l22 92a6 6 0 0 1-6 7H14a6 6 0 0 1-6-7z" fill="url(#kg)"/><rect x="42" y="14" width="316" height="12" rx="6" fill="#0A1022"/>${Array.from({length:10},(_,i)=>`<rect x="${66+(i%5)*30}" y="${40+Math.floor(i/5)*24}" width="24" height="17" rx="5" fill="#1F3A6E"/>`).join('')}<rect x="242" y="40" width="96" height="41" rx="8" fill="#07120E"/><text x="328" y="69" text-anchor="end" font-size="25" font-weight="800" fill="#3ECF8E">${p.total[1]}</text><rect x="20" y="94" width="360" height="5" fill="#5B6170"/></svg>`);
 for(let i=0;i<8;i++){const a=300-i*37.5;await tween(120,k=>place(bon,0,a-37.5*k),E.lin);tone(180,.05,'square',.03);await wait(60)}tone(1320,.35,'triangle',.1);
 const w=actor({...LOOK[0],top:'#4C7ED0'},1160,226);w.face(1);w.speed=300;w.tx=830;send({t:'done',id:CFG.id,mistakes});
 const side=el(`<div class="a" style="left:520px;top:84px;width:360px"><h2 style="font-size:42px">Stark.</h2><p style="font-size:22px;line-height:1.35;margin-top:8px;font-weight:600">Deine Mission:<br>${p.mission.join('<br>')}</p></div>`);move(side,{y:20,o:0},{y:0,o:1},400);
 const b=button(CFG.end,520,304,270),c=el(`<button class="a hb" style="left:520px;top:374px;width:270px;height:46px;border-radius:23px;z-index:16">Nochmal ansehen</button>`);b.onclick=()=>{quiet();send({t:'next',id:CFG.id})};w.armT=150;lines(p.say);await click(c);mistakes=0;play(0)}
};
// draws a prop scaled into a box
function fitProp(box,name,w,h){box.style.width=w+'px';box.style.height=h+'px';box.style.position='relative';const d=document.createElement('div');d.className='a';d.innerHTML=PROP[name]();box.appendChild(d);const c=d.firstElementChild;const cw=parseFloat(c.getAttribute&&c.getAttribute('width'))||c.offsetWidth||w,vb=c.getAttribute&&c.getAttribute('viewBox');const ch=parseFloat(c.getAttribute&&c.getAttribute('height'))||(vb?cw*vb.split(' ')[3]/vb.split(' ')[2]:c.offsetHeight)||h;const k=Math.min(w/cw,h/ch);d.style.transformOrigin='0 0';d.style.transform=`translate(${(w-cw*k)/2}px,${(h-ch*k)/2}px) scale(${k})`}
function swing(n,ox,oy,pos,k=22,damp=2.2,gain=14){const S={a:0,v:0};let px=pos().x;every(dt=>{const d=dt/1000,p=pos();S.v+=(-k*S.a-damp*S.v+(p.x-px)*gain)*d;S.a=Math.max(-32,Math.min(32,S.a+S.v*d));px=p.x;n.style.transform=`translate(${p.x}px,${p.y}px) rotate(${S.a}deg)`});n.style.transformOrigin=`${ox}px ${oy}px`;return S}
function rack(x){const r=el(`<div class="a" style="width:560px;height:400px"></div>`);
 r.innerHTML=`<svg class="a" style="left:-20px;top:46px" width="600" height="410" viewBox="0 0 600 410"><defs><linearGradient id="met" x1="0" x2="1"><stop offset="0" stop-color="#7D8595"/><stop offset=".4" stop-color="#F6F7F9"/><stop offset="1" stop-color="#7D8595"/></linearGradient></defs><ellipse cx="300" cy="396" rx="290" ry="9" fill="#000" opacity=".5"/>
 <rect x="36" y="60" width="9" height="334" fill="url(#met)"/><rect x="556" y="60" width="9" height="334" fill="url(#met)"/><rect x="22" y="104" width="556" height="8" rx="4" fill="#DDE1E7"/><rect x="22" y="109" width="556" height="3" fill="#7D8595"/>
 ${Array.from({length:12},(_,i)=>`<path d="M${i*50} 62 ${i*46+24} 6h46l${4+i*0+0} 56v0a25 20 0 0 1-50 0z" fill="none"/><path d="M${i*50} 60 L${24+i*46} 8 L${24+(i+1)*46} 8 L${(i+1)*50} 60 A25 18 0 0 1 ${i*50} 60z" fill="${i%2?'#E9ECF2':'#27468A'}"/>`).join('')}<path d="M0 60h600" stroke="#000" stroke-opacity=".25" stroke-width="6"/></svg>`;
 const P={x,tx:x};every(dt=>{P.x+=(P.tx-P.x)*Math.min(1,dt/1000*4);r.style.transform=`translate(${P.x}px,0)`});
 [[26,'#C98A5E','#8A5230','#472613'],[92,'#8FB6A6','#46786A','#1F3F38'],[356,'#D58A90','#9A3B45','#4E1820'],[420,'#C9C2E2','#6F62A4','#372E5C']].forEach(([gx,a,b,c],i)=>{const g=el(`<div class="a" style="filter:brightness(.62)">${garment(150,a,b,c)}</div>`,r);swing(g,75,8,()=>({x:P.x+gx,y:146}),20+i*2);const w=g;every(()=>{w.style.marginLeft=-P.x+'px'})});
 const j=el(`<div class="a" style="filter:drop-shadow(0 14px 18px rgba(0,0,0,.55))">${jacket(236)}</div>`,r),J=swing(j,118,14,()=>({x:P.x+170,y:138}));every(()=>{j.style.marginLeft=-P.x+'px'});
 return{r,P,j,J}}

KIND.rack=async function(p){warmTo=1;const R=rack(200);
 const g=el(`<div class="a">${tag('6 €')}</div>`,R.r);g.style.transformOrigin='65px 0';every(()=>{const a=R.J.a;g.style.transform=`translate(${298-Math.sin(a/57)*130}px,250px) rotate(${-a*1.4}deg)`});R.J.v=60;
 const man=actor(LOOK[3],1160,226);man.tx=800;arrive(man).then(()=>{man.flip=-1;man.face(1);man.armT=95;wait(900).then(()=>man.armT=0)});
 await say(p.say[0]);R.J.v=40;
 await say(p.say[1]);hush();man.tx=1200;R.P.tx=-120;await wait(500);
 await ask(p)}
KIND.search=async function(p){warmTo=.8;cap.style.left='630px';cap.style.maxWidth='600px';const R=rack(-120);
 const phone=el(`<div class="a" style="width:300px;height:436px;border-radius:44px;background:#05070F;padding:9px;box-shadow:0 0 0 2px #868D99,0 0 0 5px #20283F,0 30px 60px rgba(0,0,0,.7)"><div id="scr" style="position:relative;width:282px;height:418px;border-radius:36px;overflow:hidden;background:rgba(12,18,38,0)"></div></div>`);
 phone.style.background='transparent';phone.style.border='9px solid #05070F';phone.style.padding='0';
 const scr=$('#scr',phone);const vf=el(`<div class="a" style="inset:0"><svg width="282" height="418"><g fill="none" stroke="#fff" stroke-width="4"><path d="M30 80V56h24M252 80V56h-24M30 300v24h24M252 300v24h-24"/></g><circle cx="141" cy="374" r="26" fill="#fff"/><circle cx="141" cy="374" r="32" fill="none" stroke="#fff" stroke-width="3"/></svg></div>`,scr);
 const start=move(phone,{x:18,y:600},{x:18,y:58},750,E.back);await start;
 await say(p.say[0]);hush();
 const fl=el(`<div class="a" style="inset:0;background:#fff;z-index:9"></div>`,scr);tone(1800,.04,'square',.05);tone(900,.05,'square',.05,0,.06);vf.remove();scr.style.background='#0C1226';
 el(`<div style="padding:20px 18px 0;font-weight:800;font-size:17px;display:flex;align-items:center;gap:10px"><span style="background:#DCE3F0;border-radius:10px;padding:4px">${jacket(34)}</span>Jeansjacke, Größe M</div>`,scr);
 const list=el(`<div class="a" style="left:0;top:74px;width:282px;height:344px;overflow:hidden"></div>`,scr);
 const tint=['#DCE3F0','#EADFCB','#D5E4DC','#E8D6D8','#DAD6EA'];
 const rows=[[45,0],[24,1],[39,0],[22,1],[19,1]].map(([p,sold],i)=>{const r=el(`<div class="a" style="width:254px;height:58px;border-radius:14px;background:#18244A;display:flex;align-items:center;gap:12px;padding:0 14px 0 6px"><span style="background:${tint[i]};border-radius:10px;width:46px;height:46px;display:flex;align-items:center;justify-content:center">${jacket(34)}</span><span style="flex:1;font-size:15px;color:#C6CDDC">Jacke M</span><b style="font-size:23px">${p} €</b></div>`,list);place(r,300,4+i*66);return{r,p,sold,y:4+i*66}});
 tween(420,k=>fl.style.opacity=1-k).then(()=>fl.remove());
 for(const q of rows){move(q.r,{x:300,y:q.y},{x:14},420,E.back);sfx.tick();await wait(120)}
 await say(p.say[1]);hush();
 const side=el(`<div class="a" style="left:478px;top:150px;width:430px"><h2>Zeig nur, was wirklich verkauft wurde.</h2></div>`);move(side,{x:60,o:0},{x:0,o:1},400);
 const sw=el(`<button class="a" style="left:478px;top:262px;width:400px;height:78px;border-radius:39px;border:2px solid #2B4A8C;background:#0A1022;color:#F5F5EF;font-size:21px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:0 14px 0 28px">Nur verkaufte<span style="width:96px;height:50px;border-radius:25px;background:#2A3560;display:block;position:relative"><i style="position:absolute;left:5px;top:5px;width:40px;height:40px;border-radius:20px;background:linear-gradient(135deg,#fff,#AEB5C1);display:block"></i></span></button>`);
 await click(sw);const knob=$('i',sw);sfx.tick();await tween(200,k=>{knob.style.left=5+46*k+'px';knob.parentNode.style.background=k>.5?'#1F7A4D':'#2A3560'});
 list.style.overflow='visible';scr.style.overflow='visible';
 for(const q of rows.filter(q=>!q.sold)){q.r.style.zIndex=9;move(q.r,{x:14,y:q.y},{x:40,y:q.y+560,r:26},760,t=>t*t);tone(400,.25,'sine',.06,90);await wait(180)}
 await wait(480);const sold=rows.filter(q=>q.sold);await Promise.all(sold.map((q,n)=>move(q.r,{x:14,y:q.y},{y:10+n*92},450,E.back)));
 for(const [n,q] of sold.entries()){const st=el(`<div class="a mono" style="width:150px;text-align:center;border:4px solid #3ECF8E;border-radius:8px;color:#3ECF8E;font-weight:800;font-size:22px;padding:2px 0;background:rgba(5,30,20,.92);z-index:5">VERKAUFT</div>`,list);await move(st,{x:44,y:52+n*92,s:2.8,r:-7,o:0},{s:1,o:1},170,E.lin);sfx.thud();shake(phone,6);burst(147,58+74+70+n*92,'#3ECF8E',14,.8);await wait(200)}
 sw.remove();side.innerHTML='<h2 style="font-size:46px">24 €, 22 €, 19 €</h2><h2 style="color:#3ECF8E;margin-top:10px">Das wurde wirklich bezahlt.</h2>';
 await lines(p.after)}

KIND.price=async function(p){warmTo=.7;
 el(`<svg class="a" style="left:60px;top:120px" width="240" height="330" viewBox="0 0 240 330"><ellipse cx="120" cy="322" rx="84" ry="7" fill="#000" opacity=".5"/><path d="M116 10h8v308h-8z" fill="#C2C7D0"/><path d="M60 320l60-26 60 26" fill="none" stroke="#C2C7D0" stroke-width="7" stroke-linecap="round"/></svg>`);
 el(`<div class="a" style="left:66px;top:108px;filter:drop-shadow(0 14px 16px rgba(0,0,0,.5))">${jacket(228)}</div>`);
 const tg=el(`<div class="a" style="z-index:4">${tag(p.start+' €')}</div>`);tg.style.transformOrigin='65px 0';let kick={a:0,v:0};every(dt=>{const d=dt/1000;kick.v+=(-60*kick.a-5*kick.v)*d;kick.a+=kick.v*d;tg.style.transform=`translate(196px,216px) rotate(${kick.a}deg) scale(1.08)`});
 const head=el(`<div class="a" style="left:330px;top:62px;width:590px;text-align:center"><h2></h2></div>`);
 const info=el(`<div class="a" style="left:330px;top:102px;width:590px;text-align:center;font-size:21px;font-weight:800;text-shadow:0 1px 6px #000"></div>`);
 const B=p.buyers.map((m,i)=>[m,p.buyers.length>1?390+i*170:560]).map(([max,x],i)=>{const A=actor(LOOK[i],1160+i*110,226);A.speed=300;A.tx=x;const b=el(`<div class="a" style="width:128px;height:44px;border-radius:22px;background:#F5F5EF;color:#14130F;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;opacity:0">${p.limit?'mehr als 5 €':'bis '+max+' €'}</div>`);every(()=>{b.style.transform=`translate(${A.x-8}px,${A.y-54}px)`});return{A,b,max,x,on:null}});
 const talk=say(p.say[0]);await Promise.all(B.map(b=>arrive(b.A)));for(const b of B){b.A.flip=-1;await tween(160,k=>b.b.style.opacity=k);sfx.coin()}await talk;
 await say(p.say[1]);hush();head.innerHTML=`<h2>${p.title}</h2>`;
 const nb=button('Weiter',752,468,168);let price=p.start;
 const hit=slider(330,700,496,p.min,p.max,p.start,(v,o)=>{price=v;if(o!==null)kick.v+=(v-o)*14;$('text',tg).textContent=v+' €';let n=0;
  for(const b of B){const on=v<=b.max;n+=on;if(on!==b.on){b.on=on;b.A.face(on?1:-1);b.A.armT=on?150:0;if(!on)b.A.shake=.8;b.b.style.background=on?'#3ECF8E':'#F5F5EF';b.A.n.style.filter=on?'':'brightness(.6)'}}
  const good=v>=p.lo&&v<=p.hi;info.textContent=good?(B.length>1?n+' von '+B.length+' kaufen. ':'')+p.msg[2]:v>p.hi?p.msg[0]:p.msg[1];info.style.color=good?'#3ECF8E':'#FFB340';enable(nb,good)});
 await click(nb);hit.remove();sfx.ok();const win=B.find(b=>b.max>=price&&b.on);burst(262,300,'#3ECF8E',26);win.b.remove();win.A.speed=260;win.A.tx=300;await arrive(win.A);win.A.armT=0;await wait(300);await lines(p.after)}

KIND.coins=async function(p){warmTo=.55;
 const title=el(`<div class="a" style="left:60px;top:58px;width:840px;text-align:center"><h2>${p.title}</h2></div>`);
 const tray=el(`<div class="a" style="left:178px;top:104px;width:604px;height:124px;border-radius:20px;background:linear-gradient(#0C1430,#16224C);border:3px solid #8F96A2;box-shadow:inset 0 8px 20px rgba(0,0,0,.6),0 14px 24px rgba(0,0,0,.45)"></div>`);
 const coins=[];const fly=(c,to,ms)=>{const f={...c.pos};c.pos=to;return tween(ms,k=>{const h=Math.sin(k*Math.PI)*-70;c.style.transform=`translate(${f.x+(to.x-f.x)*k}px,${f.y+(to.y-f.y)*k+h}px) scale(${Math.cos(k*Math.PI*2)*(to.s||1)},${to.s||1})`},E.io)};
 for(let i=0;i<p.total;i++){const c=el(`<div class="a" style="z-index:3">${coinHTML}</div>`);const x=204+(i%11)*51,y=118+Math.floor(i/11)*52;c.pos={x,y};coins.push(c);move(c,{x,y:-70},{y},380+i%3*40,t=>t*t).then(()=>sfx.coin(i%6));await wait(48)}
 await wait(400);await say(p.say[0]);
 const big=el(`<div class="a" style="left:330px;top:232px;width:300px;text-align:center;font-size:42px;font-weight:800;text-shadow:0 2px 10px #000">${p.total} €</div>`);
 const seller=actor(LOOK[3],-280,226);seller.tx=130;const v=el(`<div class="a">${van}</div>`),bx=el(`<div class="a">${box3}</div>`);move(v,{x:-400,y:326},{x:372},900);move(bx,{x:720,y:120,o:0},{y:326,o:1},520,t=>t*t).then(()=>{sfx.thud()});
 const lb=i=>`${p.costs[i][0]} −${p.costs[i][1]} €`;const D=[{n:p.costs[0][1],label:lb(0),x:86,w:200,to:{x:165,y:330},end:()=>{seller.face(1);seller.armT=150}},{n:p.costs[1][1],label:lb(1),x:380,w:200,to:{x:430,y:372},end:()=>{tone(90,.7,'sawtooth',.05,140);move(v,{x:372,y:326},{x:1300},1100,t=>t*t)}},{n:p.costs[2][1],label:lb(2),x:684,w:200,to:{x:764,y:360},end:()=>{tween(300,k=>{$('.f1',bx).style.transform=`scaleY(${1-k*.95})`;$('.f2',bx).style.transform=`scaleY(${1-k*.95})`})}}];
 await say(p.say[1]);hush();let left=p.total;
 await new Promise(res=>{let paid=0;D.forEach((d,k)=>{const b=el(`<button class="a" style="left:${d.x}px;top:230px;width:${d.w}px;height:290px;background:none;border:0;cursor:pointer;z-index:4;padding:0"><span style="position:absolute;left:0;right:0;bottom:14px;height:50px;border-radius:25px;background:#0A1022;border:2px solid #FFB340;color:#F5F5EF;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center">${d.label}</span></button>`);
   b.onclick=async()=>{b.onclick=null;const sp=b.firstElementChild;sp.style.borderColor='#3B5290';for(let i=0;i<d.n;i++){const c=coins.pop();fly(c,{...d.to,s:.75},560).then(()=>{c.remove();sfx.coin(i);burst(d.to.x+20,d.to.y+20,'#F6DA8A',4,.5)});big.textContent=--left+' €';await wait(110)}await wait(650);sp.style.color='#8F96A2';d.end();if(++paid===3){await wait(1000);res()}}})});
 scene.querySelectorAll('button').forEach(b=>b.remove());bx.remove();v.remove();seller.speed=420;seller.tx=-300;
 title.style.width='400px';title.style.left='70px';title.style.top='92px';title.innerHTML='<h2>Zähl, was übrig ist.</h2>';big.textContent='? €';tray.style.opacity=0;
 coins.forEach((c,i)=>fly(c,{x:134+(i%5)*62,y:196+Math.floor(i/5)*66,s:1.3},620));big.style.left='134px';big.style.top='338px';big.style.width='290px';big.style.fontSize='54px';
await ask(p);
 big.textContent=p.right;big.style.color='#3ECF8E';coins.forEach((c,i)=>wait(i*70).then(()=>{sfx.coin(i);const p=c.pos;tween(260,k=>{c.style.transform=`translate(${p.x}px,${p.y-Math.sin(k*Math.PI)*22}px) scale(1.3)`},E.lin)}));
 await lines(p.after)}


// ================= PLAYER =================
let CUR=LESSONS[CFG.id];
$('#segs').innerHTML=CUR.scenes.map(()=>'<i><b></b></i>').join('');
function reset(){run++;jobs.clear();parts=[];world.innerHTML='';scene=world;hush();quiet();$('#go').style.display='none'}
async function play(from){reset();const me=run;for(let i=from;i<CUR.scenes.length;i++){const p=CUR.scenes[i];[...$('#segs').children].forEach((s,n)=>s.firstChild.style.width=n<=i?'100%':'0');
  send({t:'pos',id:CFG.id,i});parts=[];hush();cap.style.left='50%';cap.style.maxWidth='820px';const old=scene!==world?scene:null,nu=document.createElement('div');nu.className='a';nu.style.cssText='width:960px;height:540px';world.appendChild(nu);scene=nu;
  // the camera walks on; a new place is a short dip to dark
  const place1=p.bg||place0,same=place1===place0,c0=cam;warmTo=.75;
  if(old&&p.cut)old.remove();else if(old&&same)tween(900,k=>{cam=c0+1200*k;old.style.transform=`translateX(${-1200*k}px)`;nu.style.transform=`translateX(${1200-1200*k}px)`},E.io).then(()=>{old.remove();nu.style.transform=''});
  else if(old){nu.style.opacity=0;await tween(220,k=>stage.style.opacity=1-k);old.remove();place0=place1;nu.style.opacity=1;tween(300,k=>stage.style.opacity=k)}
  place0=place1;await KIND[p.k](p);if(me!==run)return}}
function start(){place0=CUR.scenes[0].bg;warmTo=.8;const go=$('#go'),s=CFG.start>0&&CFG.start<CUR.scenes.length?CFG.start:0;go.innerHTML=`<div style="position:absolute;left:0;top:150px;width:960px;text-align:center"><h2 style="font-size:54px">${CUR.t}</h2><p style="color:#DDE1E7;font-size:20px;font-weight:600;margin-top:10px;text-shadow:0 1px 6px #000">Schau zu und mach mit.</p></div>`;
 const add=(t,y,f)=>{const b=document.createElement('button');b.className=y<350?'silver':'hb';b.style.cssText=`position:absolute;left:350px;top:${y}px;width:260px;height:56px;border-radius:28px;font-size:21px`;b.textContent=t;b.onclick=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}f()};go.appendChild(b)};
 add(s?'Weiterlernen':'Starten',300,()=>play(s));if(s)add('Von vorne',372,()=>play(0))}
const ico=d=>`<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#F5F5EF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto">${d}</svg>`;
const icons=()=>{$('#pz').innerHTML=ico(paused?'<path d="M6 4l10 6-10 6z" fill="#F5F5EF"/>':'<path d="M7 4v12M13 4v12"/>');$('#snd').innerHTML=ico('<path d="M3 8v4h3l4 3V5L6 8z" fill="#F5F5EF"/>'+(sound?'<path d="M13 7c2 2 2 4 0 6M15.5 5c3 3 3 7 0 10"/>':'<path d="M14 8l4 4M18 8l-4 4"/>'))};
function setPause(v){paused=v;icons();world.style.pointerEvents=v?'none':'';if(v)au.pause();else if(au.src&&!au.ended&&au.currentTime>0)au.play().catch(()=>{})}
$('#pz').onclick=()=>setPause(!paused);$('#snd').onclick=()=>{sound=!sound;au.muted=!sound;icons()};$('#x').onclick=()=>{quiet();send({t:'close'})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});
window.onerror=m=>send({t:'error',m:String(m)});
icons();requestAnimationFrame(frame);start();
