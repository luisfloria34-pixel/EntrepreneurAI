// lists every spoken line per lesson for voice.py
const L=require('./lessons.js'),K=new Set(['say','q','why','tip','after','hint']),o={};
const walk=(x,k,s)=>{if(typeof x==='string'){if(K.has(k))s.add(x)}else if(Array.isArray(x)){if(x[0]==='say'&&k!=='say')s.add(x[1]);x.forEach(y=>walk(y,k==='steps'?'':k,s))}else if(x&&typeof x==='object')for(const q in x)walk(x[q],q,s)};
for(const i in L){const s=new Set();walk(L[i].scenes,'',s);for(const c of L[i].scenes)for(const r of c.rounds||[])s.add(r[1]);o[i]=[...s]}
console.log(JSON.stringify(o));
