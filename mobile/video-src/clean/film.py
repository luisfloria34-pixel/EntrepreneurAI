import sys,json,subprocess,numpy as np,cv2,soundfile as sf
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
f=sys.argv[1];FPS=30;D='./';data=json.load(open(D+f+'.words.json'));E=data['end']
open(D+f+'.html','w').write(open(D+'head.html').read()+f'<script>window.DATA={json.dumps(data,ensure_ascii=False)}</script><script src=bull.js></script><script src=core.js></script><script src={f}.js></script>')
def page(p):
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g=b.new_page(viewport=dict(width=1920,height=1080));g.on('pageerror',lambda e:print('ERR',e,flush=True));g.goto(f'file://{D}{f}.html');g.wait_for_function('window.ready',timeout=8000);return b,g
def snap(g,t):g.evaluate('t=>seek(t)',max(0,t));return cv2.imdecode(np.frombuffer(g.screenshot(type='jpeg',quality=95),np.uint8),1)
def part(a):
    i,k0,k1=a
    with sync_playwright() as p:
        b,g=page(p);W=g.evaluate('whips');q=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s 1920x1080 -r {FPS} -i - -c:v libx264 -preset veryfast -crf 12 -vf scale=out_color_matrix=bt709:out_range=tv -pix_fmt yuv420p /tmp/film/{f}_{i}.mp4'.split(),stdin=subprocess.PIPE)
        for k in range(k0,k1):
            t=k/FPS
            if any(x<=t<=y for x,y in W):
                m=np.zeros((1080,1920,3),np.uint16)
                for s in range(12):m+=snap(g,t+(s-5.5)/12*.6/FPS)
                m=((m+6)//12).astype(np.uint8)
            else:m=snap(g,t)
            q.stdin.write(m.tobytes())
        q.stdin.close();q.wait();b.close()
def sound(X):
    v,sr=sf.read(D+f+'.wav');b=np.zeros(int((E+.2)*sr));rng=np.random.default_rng(1);Tt=lambda d:np.arange(int(d*sr))/sr
    import scipy.signal as ss
    def nz(d,lo,hi):return ss.sosfilt(ss.butter(2,[lo,hi],'band',fs=sr,output='sos'),rng.standard_normal(int(d*sr)))
    S=dict(whoosh=lambda:nz(.5,300,2600)*np.sin(np.pi*Tt(.5)/.5)**2*.5,pop=lambda:np.sin(2*np.pi*(420*Tt(.09)+2400*Tt(.09)**2))*np.exp(-Tt(.09)*42),tick=lambda:np.sin(2*np.pi*1500*Tt(.05))*np.exp(-Tt(.05)*120),thud=lambda:np.sin(2*np.pi*(95*Tt(.35)-60*Tt(.35)**2))*np.exp(-Tt(.35)*13),ding=lambda:sum(np.sin(2*np.pi*h*Tt(1))*np.exp(-Tt(1)*k)*g for h,k,g in((1568,5,.4),(2349,7,.15))))
    G=dict(whoosh=.12,pop=.1,tick=.07,thud=.3,ding=.09)
    for k,ts in X.items():
        for t in ts:
            x=S[k]()*G[k];a=max(0,int((t-(.35 if k=='whoosh' else .05))*sr));x=x[:len(b)-a];b[a:a+len(x)]+=x
    v=v*(.13/np.sqrt(np.mean(v[np.abs(v)>.02]**2)));b[:len(v)]+=v[:len(b)];sf.write(D+f+'.mix.wav',np.clip(b,-1,1),sr)
if __name__=='__main__':
    if sys.argv[2]=='sheet':
        with sync_playwright() as p:
            b,g=page(p);K=g.evaluate('K.map(k=>k.e)')+[E];TT=[x for a,z in zip([.0]+K[1:-1],K[1:]) for x in(a+(z-a)*.45,z-.65)]
            im=[cv2.resize(snap(g,t),(640,360),interpolation=cv2.INTER_AREA) for t in TT];b.close()
        while len(im)%4:im.append(im[0]*0)
        cv2.imwrite(D+f+'.png',np.vstack([np.hstack(im[i:i+4]) for i in range(0,len(im),4)]));print(E,len(im));sys.exit()
    with sync_playwright() as p:b,g=page(p);X=g.evaluate('Object.fromEntries(Object.entries(SFX).map(([k,v])=>[k,v.map(T)]))');b.close()
    sound(X);N=int(E*FPS);
    with Pool(2) as P:P.map(part,[(0,0,N//2),(1,N//2,N)])
    open(D+f+'.txt','w').write(f"file '{D}{f}_0.mp4'\nfile '{D}{f}_1.mp4'\n")
    subprocess.run(f'ffmpeg -y -loglevel error -f concat -safe 0 -i {D}{f}.txt -i {D}{f}.mix.wav -c:v libx264 -preset medium -crf 19 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -pix_fmt yuv420p -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 160k -shortest -movflags +faststart {sys.argv[2]}'.split(),check=True);print('ok')
