# look.py <mission> <lang>: picture sheet of the film and of every task -> /tmp/look.<mission>.<lang>.png
import sys,json,base64,numpy as np,cv2
from playwright.sync_api import sync_playwright
M,l=sys.argv[1:3];d=json.load(open(f'cache/{M}.{l}.json'));d['lang']=l
h=open('player.html').read().replace('/*FONT*/','data:font/woff2;base64,'+base64.b64encode(open('it.woff2','rb').read()).decode()).replace('/*DATA*/',f'window.DATA={json.dumps(d)};window.CFG={{"start":0}};window.SUB=null').replace('/*ENGINE*/',open('bull.js').read()+open('engine.js').read()+open(f'films/{M}/scenes.js').read())
open('/tmp/look.html','w').write(h)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport=dict(width=960,height=540));g.on('pageerror',lambda e:print('ERR',e));g.goto('file:///tmp/look.html');g.wait_for_function('window.ready',timeout=9000)
    S=lambda:cv2.resize(cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1),(640,360),interpolation=cv2.INTER_AREA);im=[S()];g.evaluate("el('#start').style.display='none'")
    for t in g.evaluate("K.map((k,i)=>(K[i+1]?K[i+1].e-.62:F.end-.2))"):g.evaluate(f'seek({t})');im.append(S())
    for i in range(g.evaluate('TK.length')):
        g.evaluate(f"(()=>{{const x=TK[{i}];seek(x.at);open_(x)}})()");g.wait_for_timeout(500);im.append(S());g.evaluate("task.innerHTML='';el('#film').style.opacity=1")
    while len(im)%4:im.append(im[0]*0)
    cv2.imwrite(f'/tmp/look.{M}.{l}.png',np.vstack([np.hstack(im[i:i+4]) for i in range(0,len(im),4)]));b.close()
