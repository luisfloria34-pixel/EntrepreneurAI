# packs player, scenes and voices of the clean films for the app
import json,base64,glob,os,re
A='../../assets/voice-clean';O='../../src/video/clean.ts';os.makedirs(A,exist_ok=True)
h=open('player.html').read().replace('/*FONT*/','data:font/woff2;base64,'+base64.b64encode(open('it.woff2','rb').read()).decode()).replace('/*ENGINE*/',open('bull.js').read()+open('engine.js').read()+'/*SCENES*/')
ids=sorted(int(os.path.basename(p)) for p in glob.glob('films/*') if os.path.exists(f'cache/{os.path.basename(p)}.en.json'))
o='// built by video-src/clean/build.py, do not edit\nexport const PLAYER = '+json.dumps(h,ensure_ascii=False)+';\nexport const SCENES: Record<number, string> = {\n'+''.join(f'  {i}: {json.dumps(open(f"films/{i}/scenes.js").read(),ensure_ascii=False)},\n' for i in ids)+'};\n'
o+='export const DATA: Record<number, Record<string, number>> = {\n'
def subs(i):
    # captions and task texts in all five languages: de and en from the films themselves, the others from subs.json
    r=json.load(open(f'films/{i}/subs.json'))
    for l in('de','en'):
        d=json.load(open(f'cache/{i}.{l}.json'));t=json.loads(json.dumps(d['tasks']))
        for x in t.values():
            if 'pairs' in x:x['pairs']=[b for _,b in x['pairs']]
            if 'cards' in x:x['cards']=[c for c,_ in x['cards']]
        r[l]={'title':d['title'],'lines':{k:' '.join(y[2] for y in w if y and y[2]) for k,_,_,w in d['lines']},'tasks':t}
    k0=set(r['de']['lines']);n0={n:sorted(x) for n,x in r['de']['tasks'].items()}
    for l in('fr','es','pt'):
        assert set(r[l]['lines'])==k0,(i,l,k0^set(r[l]['lines']))
        for n,x in r['de']['tasks'].items():
            y=r[l]['tasks'][n]
            for a in('cards','pairs','wrong','file','post'):assert a not in x or len(x[a])==len(y[a]),(i,l,n,a)
            for a in('q','tip','why','low','left','right','who','msg'):assert a not in x or a in y or n in('spot',),(i,l,n,a)
    return r
for i in ids:
    R=subs(i)
    for l in('de','en'):
        d=json.load(open(f'cache/{i}.{l}.json'));d['lang']=l;d['subs']={k:v for k,v in R.items() if k!=l};json.dump(d,open(f'{A}/{i}.{l}.voice','w'),ensure_ascii=False,separators=(',',':'))
    o+=f"  {i}: {{ de: require('../../assets/voice-clean/{i}.de.voice'), en: require('../../assets/voice-clean/{i}.en.voice') }},\n"
open(O,'w').write(o+'};\n');print(ids,os.path.getsize(O)//1024,'KB')

# the old film of a mission goes away as soon as the new one is there
V='../../src/video/voices.ts';v=open(V).read()
for i in ids:
    v=re.sub(rf"  {i}: require\('[^']+'\),\n",'',v)
    for d in('voice','voice-en'):
        p=f'../../assets/{d}/{i}.voice'
        if os.path.exists(p):os.remove(p)
open(V,'w').write(v)
