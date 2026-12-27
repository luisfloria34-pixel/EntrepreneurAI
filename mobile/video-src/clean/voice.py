# voice.py text <mission> <lang>  -> the text for ElevenLabs (one take for the whole film: lines first, then the task sentences)
# voice.py <mission> [lang...]    -> cache/<mission>.<lang>.json from cache/el/<mission>.<lang>.mp3: track, word times, spoken parts of the tasks
# voices: de = Chris Beck SfAtBxtKeIJ5PJmhPaty, en = Liam TX3LPaxmHKxFdv7VOQHJ, model eleven_v4
import sys,json,re,difflib,os,subprocess,base64,numpy as np
n=lambda s:re.sub(r'\W','',s.lower())
def parse(line): # [cue, style, spoken, shown]; None = new paragraph
    o=[]
    for w in line.split():
        if w=='|':o.append(None);continue
        m=re.match(r'^(?:\^(\w+):)?([*_#]?)([^=]+)(?:=(.*))?$',w);o.append([m[1],m[2],m[3].replace('~',' '),(m[4] if m[4] is not None else m[3]).replace('~',' ')])
    return o
def segments(M,lg):
    S=json.load(open(f'films/{M}/script.json'))[lg];s=[' '.join(w[2] for w in parse(t) if w) for _,t,_ in S['lines']]
    for g in S['tasks'].values():
        for q in('q','tip','low','why'):
            if g.get(q) and g[q] not in s:s.append(g[q])
    return S,s
if sys.argv[1]=='text':print('\n\n[pause] '.join(segments(sys.argv[2],sys.argv[3])[1]));sys.exit()
import soundfile as sf
from faster_whisper import WhisperModel
M=sys.argv[1];LS=sys.argv[2:] or ['de','en'];sr=44100;wm=WhisperModel('small',device='cpu',compute_type='int8')
def mp3(x):
    x=x*(.12/np.sqrt(np.mean(x[np.abs(x)>.02]**2)));sf.write('/tmp/q.wav',np.clip(x,-.97,.97),sr)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/q.wav','-ar','24000','-ac','1','-b:a','40k','/tmp/q.mp3'],check=True);return base64.b64encode(open('/tmp/q.mp3','rb').read()).decode()
for lg in LS:
    S,seg=segments(M,lg);src=f'cache/el/{M}.{lg}.mp3'
    subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-ar',str(sr),'-ac','1','/tmp/f.wav'],check=True);subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-ar','16000','-ac','1','/tmp/g.wav'],check=True)
    X=sf.read('/tmp/f.wav')[0];G=sf.read('/tmp/g.wav')[0].astype(np.float32);hop=441;E=np.array([np.sqrt(np.mean(X[i:i+hop]**2)) for i in range(0,len(X)-hop,hop)]) # loudness every 10 ms
    H='';pos=[]
    for s in wm.transcribe(G,language=lg,word_timestamps=True,beam_size=5,condition_on_previous_text=False)[0]:
        for w in s.words:
            c=n(w.word);pos+=[w.start+(w.end-w.start)*i/max(1,len(c)) for i in range(len(c))];H+=c
    T=''.join(map(n,seg));m={}
    for a,b,s in difflib.SequenceMatcher(None,T,H,autojunk=False).get_matching_blocks():
        for i in range(s):m[a+i]=pos[b+i]
    ks=sorted(m);at=lambda p:float(np.interp(p,ks,[m[k] for k in ks]))
    # cut in the longest silence near every border
    quiet=E<.006;cuts=[0.];p=0
    for s in seg[:-1]:
        p+=len(n(s));c=at(p);a,b=int(max(cuts[-1]+.2,at(p-1)-.4)*100),int((c+.5)*100);best=(0,int(c*100));r=0
        for i in range(a,min(b,len(quiet))):
            r=r+1 if quiet[i] else 0
            if r>best[0]:best=(r,i-r//2)
        if best[0]<12:print('short pause',lg,best,s[-40:])
        cuts.append(best[1]/100)
    cuts.append(len(X)/sr);part=[];p=0
    for i,s in enumerate(seg):
        a,b=int(cuts[i]*100),int(cuts[i+1]*100);on=np.where(E[a:b]>.012)[0];a0=(a+on[0])/100-.05;b0=(a+on[-1])/100+.12;L=len(n(s))
        got=sum(k in m for k in range(p,p+L))/L
        if got<.9:print('unclear',lg,round(got,2),s)
        x=X[int(max(0,a0)*sr):int(b0*sr)].copy();f=int(.012*sr);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);part.append((x,max(0,a0),p));p+=L
    A=[np.zeros(int(.25*sr))];t=.25;O=[]
    for (k,txt,gap),(x,a0,p) in zip(S['lines'],part):
        dur=len(x)/sr;out=[];last=t-.05;first=1
        for w in parse(txt):
            if not w:out.append(None);continue
            s=t+.03 if first else max(t+min(max(0,at(p)-a0),dur),last+.05);first=0;last=s;out.append([w[0],w[1],w[3],round(s,3)]);p+=len(n(w[2]))
        O.append([k,round(t,3),round(t+dur,3),out]);A+=[x,np.zeros(int(gap*sr))];t+=dur+gap
    clips={s:mp3(part[i][0]) for i,s in enumerate(seg) if i>=len(S['lines'])}
    json.dump(dict(lines=O,end=round(t+.4,2),track=mp3(np.concatenate(A)),clips=clips,tasks=S['tasks'],title=S['title'],next=S['next']),open(f'cache/{M}.{lg}.json','w'),ensure_ascii=False)
    print(M,lg,round(t,1),'s',os.path.getsize(f'cache/{M}.{lg}.json')//1024,'KB')
