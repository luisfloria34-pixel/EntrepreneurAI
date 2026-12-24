"""Packs player, lessons, voices and translations for the app. usage: build.py lines.json english_dir [german_dir]
Lesson data stays German. The voice is German for German, else English; screen text and captions
are swapped at page build from i18n/<lang>.json. Voice assets map the German line to mp3."""
import sys,json,hashlib,base64,os,subprocess,re,glob
lines=json.load(open(sys.argv[1]));h=open('shell.html').read().replace('/*ENGINE*/',open('engine.js').read())
lessons=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./load.js")))']))
note='// built by video-src/build.py, do not edit\n'
open('../src/video/player.ts','w').write(note+'export const PLAYER = '+json.dumps(h,ensure_ascii=False)+';\n')
json.dump(lessons,open('../src/video/lessons.json','w'),ensure_ascii=False,separators=(',',':'))
en=json.load(open('i18n/en.json'))
spoken=lambda t:re.sub(r'<[^>]+>','',t).replace('…','...')
def pack(folder,clip):
    os.makedirs(folder,exist_ok=True)
    for i,ls in lines.items():
        v={t:base64.b64encode(open(f"{clip}/{hashlib.md5(k(t).encode()).hexdigest()[:10]}.mp3",'rb').read()).decode() for t in ls}
        json.dump(v,open(f'{folder}/{i}.voice','w'),ensure_ascii=False)
ids=sorted(map(int,lessons))
k=lambda t:spoken(en[t]);pack('../assets/voice-en',sys.argv[2])
if len(sys.argv)>3: k=lambda t:t;pack('../assets/voice',sys.argv[3])  # German takes, only when re-recorded
table=lambda name,d:f'export const {name}: Record<number, number> = {{\n'+''.join(f"  {i}: require('../../assets/{d}/{i}.voice'),\n" for i in ids)+'};\n'
open('../src/video/voices.ts','w').write(note+table('VOICES','voice')+table('VOICES_EN','voice-en'))
langs=[l for l in ('en','fr','es','pt') if os.path.exists(f'i18n/{l}.json')]
for l in langs:
    d={**json.load(open(f'i18n/{l}.json')),**json.load(open(f'i18n/ui.{l}.json'))}
    json.dump(d,open(f'../src/video/tr.{l}.json','w'),ensure_ascii=False,separators=(',',':'))
print('lessons',len(lines),'languages',langs)
