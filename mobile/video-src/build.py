"""Packs player and voices for the app. usage: build.py lines.json voicedir"""
import sys,json,hashlib,base64
lines=json.load(open(sys.argv[1]));h=open('shell.html').read()
h=h.replace('/*LESSONS*/',open('lessons.js').read().split('if(typeof module')[0]).replace('/*ENGINE*/',open('engine.js').read())
open('../src/video/player.ts','w').write('// built by video-src/build.py, do not edit\nexport const PLAYER = '+json.dumps(h,ensure_ascii=False)+';\n')
for i,ls in lines.items():
    v={t:base64.b64encode(open(f"{sys.argv[2]}/{hashlib.md5(t.encode()).hexdigest()[:10]}.mp3",'rb').read()).decode() for t in ls}
    json.dump(v,open(f'../src/video/voice/{i}.json','w'),ensure_ascii=False)
