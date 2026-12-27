# packs player, scenes and voices of the clean films for the app
import json,base64,glob,os,re
A='../../assets/voice-clean';O='../../src/video/clean.ts';os.makedirs(A,exist_ok=True)
h=open('player.html').read().replace('/*FONT*/','data:font/woff2;base64,'+base64.b64encode(open('it.woff2','rb').read()).decode()).replace('/*ENGINE*/',open('bull.js').read()+open('engine.js').read()+'/*SCENES*/')
ids=sorted(int(os.path.basename(p)) for p in glob.glob('films/*'))
o='// built by video-src/clean/build.py, do not edit\nexport const PLAYER = '+json.dumps(h,ensure_ascii=False)+';\nexport const SCENES: Record<number, string> = {\n'+''.join(f'  {i}: {json.dumps(open(f"films/{i}/scenes.js").read(),ensure_ascii=False)},\n' for i in ids)+'};\n'
o+='export const DATA: Record<number, Record<string, number>> = {\n'
for i in ids:
    for l in('de','en'):
        d=json.load(open(f'cache/{i}.{l}.json'));d['lang']=l;json.dump(d,open(f'{A}/{i}.{l}.voice','w'),ensure_ascii=False,separators=(',',':'))
    o+=f"  {i}: {{ de: require('../../assets/voice-clean/{i}.de.voice'), en: require('../../assets/voice-clean/{i}.en.voice') }},\n"
open(O,'w').write(o+'};\n');print(ids,os.path.getsize(O)//1024,'KB')
