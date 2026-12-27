# picture behind the play button: second scene of every finished film, German and English -> assets/film/<id>.<de|en>.jpg, src/video/stills.ts
import re,json,os,glob,cv2,numpy as np
from playwright.sync_api import sync_playwright
s=open('../../src/video/clean.ts').read();P=json.loads(re.search(r'export const PLAYER = (".*?");\nexport const SCENES',s,re.S)[1]);SC={int(m[0]):json.loads(m[1]) for m in re.findall(r'^  (\d+): (".*"),$',s,re.M)}
with sync_playwright() as p:
    b=p.chromium.launch()
    for i in SC:
        for l in('de','en'):
            d=json.load(open(f'../../assets/voice-clean/{i}.{l}.voice'));d['track']='';d['clips']={}
            g=b.new_page(viewport=dict(width=960,height=540));g.set_content(P.replace('/*DATA*/',f'window.DATA={json.dumps(d)};window.CFG={{"start":0}};window.SUB=null;window.DARK=true'.replace('</','<\\/')).replace('/*SCENES*/',SC[i]));g.wait_for_function('window.ready')
            g.evaluate("el('#start').style.display='none';el('#hud').style.display='none';seek(EN[F.lines[1][0]])");g.wait_for_timeout(60)
            a=cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1);cv2.imwrite(f'../../assets/film/{i}.{l}.jpg',cv2.resize(a,(480,270),interpolation=cv2.INTER_AREA),[1,80]);g.close()
            q=f'../../assets/film/{i}.jpg'
            if os.path.exists(q):os.remove(q)
    b.close()
o="// built by video-src/clean/stills.py: the picture behind the play button\nconst STILLS: Record<number, { de: number; en: number }> = {\n"+''.join(f"  {i}: {{ de: require('../../assets/film/{i}.de.jpg'), en: require('../../assets/film/{i}.en.jpg') }},\n" for i in SC)+"};\nexport const still = (mission: number, lang: string): number | undefined => STILLS[mission]?.[lang === 'de' ? 'de' : 'en'];\n"
open('../../src/video/stills.ts','w').write(o);print(len(SC))
