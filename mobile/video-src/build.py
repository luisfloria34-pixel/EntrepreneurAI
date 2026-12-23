"""Packs player, lessons and voices for the app. usage: build.py lines.json voicedir
Voices become one asset per lesson (assets/voice/<id>.voice, JSON of base64 mp3) so the app bundle stays small."""
import sys,json,hashlib,base64,os,subprocess
lines=json.load(open(sys.argv[1]));h=open('shell.html').read().replace('/*ENGINE*/',open('engine.js').read())
lessons=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./load.js")))']))
note='// built by video-src/build.py, do not edit\n'
open('../src/video/player.ts','w').write(note+'export const PLAYER = '+json.dumps(h,ensure_ascii=False)+';\n')
json.dump(lessons,open('../src/video/lessons.json','w'),ensure_ascii=False,separators=(',',':'))
os.makedirs('../assets/voice',exist_ok=True)
for i,ls in lines.items():
    v={t:base64.b64encode(open(f"{sys.argv[2]}/{hashlib.md5(t.encode()).hexdigest()[:10]}.mp3",'rb').read()).decode() for t in ls}
    json.dump(v,open(f'../assets/voice/{i}.voice','w'),ensure_ascii=False)
ids=sorted(map(int,lessons))
open('../src/video/voices.ts','w').write(note+'export const VOICES: Record<number, number> = {\n'+''.join(f"  {i}: require('../../assets/voice/{i}.voice'),\n" for i in ids)+'};\n')
