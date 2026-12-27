# usage: voice.py <mission> [lang...] -> cache/<mission>.<lang>.json: track, word times and the spoken parts of the tasks
import sys,json,re,difflib,os,hashlib,subprocess,base64,numpy as np,soundfile as sf,scipy.signal as ss
from supertonic import TTS
from faster_whisper import WhisperModel
M=sys.argv[1];LS=sys.argv[2:] or ['de','en'];S=json.load(open(f'films/{M}/script.json'))
tts=TTS();st=tts.get_voice_style('M1');sr=tts.sample_rate;wm=WhisperModel('small',device='cpu',compute_type='int8');os.makedirs('cache/wav',exist_ok=True)
n=lambda s:re.sub(r'\W','',s.lower());low=[]
def parse(line): # [cue, style, spoken, shown]; shown None = new paragraph
    o=[]
    for w in line.split():
        if w=='|':o.append(None);continue
        m=re.match(r'^(?:\^(\w+):)?([*_#]?)([^=]+)(?:=(.*))?$',w);o.append([m[1],m[2],m[3].replace('~',' '),(m[4] if m[4] is not None else m[3]).replace('~',' ')])
    return o
def speak(say,lg):
    f='cache/wav/'+hashlib.md5((lg+say).encode()).hexdigest()[:12]
    if os.path.exists(f+'.json'):return sf.read(f+'.wav')[0],json.load(open(f+'.json'))
    best=None
    for sd in range(4): # a few takes, the clearest one wins
        x=tts.synthesize(say,voice_style=st,lang=lg,total_steps=16,speed=1.08)[0][0];on=np.where(np.abs(x)>.012)[0];x=x[max(0,on[0]-int(.03*sr)):on[-1]+int(.08*sr)]
        sg,_=wm.transcribe(ss.resample_poly(x,16000,sr).astype(np.float32),language=lg,word_timestamps=True,beam_size=5)
        W=[(w.word,w.start,w.end) for s in sg for w in s.words];r=difflib.SequenceMatcher(None,n(say),n(''.join(w[0] for w in W))).ratio()
        if best is None or r>best[0]:best=(r,x,W)
        if r>.97:break
    r,x,W=best
    if r<.9:low.append((lg,round(r,2),say,'->',''.join(w[0] for w in W)))
    sf.write(f+'.wav',x,sr);json.dump(W,open(f+'.json','w'));return x,W
def mp3(x,f):
    x=x*(.12/np.sqrt(np.mean(x[np.abs(x)>.02]**2)));sf.write('/tmp/q.wav',np.clip(x,-1,1),sr)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/q.wav','-ar','24000','-ac','1','-b:a','32k',f],check=True);return base64.b64encode(open(f,'rb').read()).decode()
for lg in LS:
    A=[np.zeros(int(.25*sr))];t=.25;O=[]
    for k,txt,gap in S[lg]['lines']:
        P=parse(txt);say=' '.join(w[2] for w in P if w);x,W=speak(say,lg);H='';pos=[]
        for w,a,b in W:
            c=n(w);pos+=[a+(b-a)*i/max(1,len(c)) for i in range(len(c))];H+=c
        T=n(say);m={}
        for a,b,s in difflib.SequenceMatcher(None,T,H,autojunk=False).get_matching_blocks():
            for i in range(s):m[a+i]=pos[b+i]
        dur=len(x)/sr;ks=sorted(m);p=0;out=[];last=t-.05
        for w in P:
            if not w:out.append(None);continue
            s=m.get(p);s=float(np.interp(p,ks or [0],[m[q] for q in ks] or [0])) if s is None else s
            s=t if p==0 else max(t+min(s,dur),last+.05);last=s;out.append([w[0],w[1],w[3],round(s,3)]);p+=len(n(w[2]))
        O.append([k,round(t,3),round(t+dur,3),out]);A+=[x,np.zeros(int(gap*sr))];t+=dur+gap
    clips={}
    for g in S[lg]['tasks'].values():
        for q in('q','tip','low','why'):
            if g.get(q):clips[g[q]]=mp3(speak(g[q],lg)[0],'/tmp/q.mp3')
    json.dump(dict(lines=O,end=round(t+.4,2),track=mp3(np.concatenate(A),'/tmp/t.mp3'),clips=clips,tasks=S[lg]['tasks'],title=S[lg]['title'],next=S[lg]['next']),open(f'cache/{M}.{lg}.json','w'),ensure_ascii=False)
    print(M,lg,round(t,1),'s',os.path.getsize(f'cache/{M}.{lg}.json')//1024,'KB')
for l in low:print('unclear',*l)
