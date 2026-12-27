# usage: voice.py <mission> [lang...] -> cache/<mission>.<lang>.json: track, word times and the spoken parts of the tasks
import sys,json,re,difflib,os,hashlib,subprocess,base64,numpy as np,soundfile as sf,scipy.signal as ss
MS=sys.argv[1].split(',');LS=sys.argv[2:] or ['de','en']
sr=44100;tts=st=wm=None
def load(): # slow to start, only needed for new sentences
    global tts,st,wm
    if tts:return
    from supertonic import TTS
    from faster_whisper import WhisperModel
    tts=TTS();st=tts.get_voice_style('M1');wm=WhisperModel('small',device='cpu',compute_type='int8');assert tts.sample_rate==sr
os.makedirs('cache/wav',exist_ok=True)
TEMPO,GAP,BREATH=.87,.45,.38 # calm: stretched voice, longer pauses between lines and between sentences
n=lambda s:re.sub(r'\W','',s.lower());low=[]
def parse(line): # [cue, style, spoken, shown]; shown None = new paragraph
    o=[]
    for w in line.split():
        if w=='|':o.append(None);continue
        m=re.match(r'^(?:\^(\w+):)?([*_#]?)([^=]+)(?:=(.*))?$',w);o.append([m[1],m[2],m[3].replace('~',' '),(m[4] if m[4] is not None else m[3]).replace('~',' ')])
    return o
K=lambda say,lg:'cache/wav/'+hashlib.md5((lg+say).encode()).hexdigest()[:12]
def prepare(says,lg):
    # speaks everything first, then listens to it in blocks of up to 26 seconds; unclear sentences get a new take
    todo=[s for s in dict.fromkeys(says) if not os.path.exists(K(s,lg)+'.json')];best={}
    if todo:load()
    for sd in range(4):
        if not todo:break
        X={}
        for s in todo:
            x=tts.synthesize(re.sub('[„“”«»]','',s),voice_style=st,lang=lg,total_steps=16,speed=1.08)[0][0];on=np.where(np.abs(x)>.012)[0];X[s]=x[max(0,on[0]-int(.03*sr)):on[-1]+int(.08*sr)]
        B=[[]]
        for s in todo:
            if B[-1] and sum(len(X[q])/sr+.8 for q in B[-1])+len(X[s])/sr>26:B.append([])
            B[-1].append(s)
        for b in B:
            y=[];pos={};t=0
            for s in b:pos[s]=t;y+=[X[s],np.zeros(int(.8*sr))];t+=len(X[s])/sr+.8
            W=[(w.word,w.start,w.end) for g in wm.transcribe(ss.resample_poly(np.concatenate(y),16000,sr).astype(np.float32),language=lg,word_timestamps=True,beam_size=5,condition_on_previous_text=False)[0] for w in g.words]
            for s in b:
                a=pos[s]-.4;z=pos[s]+len(X[s])/sr+.4;w=[(q,max(0,u-pos[s]),max(0,v-pos[s])) for q,u,v in W if a<=(u+v)/2<z];h=''.join(q[0] for q in w);r=difflib.SequenceMatcher(None,n(s),n(h)).ratio()
                if s not in best or r>best[s][0]:best[s]=(r,X[s],w,h)
        todo=[s for s in todo if best[s][0]<(.72 if re.search(r'\d',best[s][3]) else .95)]
    for s,(r,x,w,h) in best.items():
        if r<(.72 if re.search(r'\d',h) else .9):low.append((lg,round(r,2),s,'->',h))
        sf.write(K(s,lg)+'.wav',x,sr);json.dump(w,open(K(s,lg)+'.json','w'))
def speak(say,lg):
    # adds a breath after every sentence inside a line, in the quietest spot between the two words
    f=f'{K(say,lg)}.{TEMPO}.wav'
    if not os.path.exists(f):subprocess.run(['ffmpeg','-y','-v','error','-i',K(say,lg)+'.wav','-af',f'apad=pad_dur=0.15,rubberband=tempo={TEMPO}:formant=preserved:pitchq=quality:window=standard','-ar',str(sr),f],check=True)
    x=sf.read(f)[0];on=np.where(np.abs(x)>.012)[0];x=x[:on[-1]+int(.08*sr)];W=[(w,a/TEMPO,b/TEMPO) for w,a,b in json.load(open(K(say,lg)+'.json'))];out=[];sh=0;cut=0;A=[]
    for i,(w,a,b) in enumerate(W):
        out.append((w,a+sh,b+sh))
        if re.search(r'[.!?:]["”»]?$',w.strip()) and i+1<len(W):
            u,v=int(max(0,b-.12)*sr),int((W[i+1][1]+.12)*sr);e=np.convolve(np.abs(x[u:v]),np.ones(int(.03*sr)),'same')
            if len(e)<int(.05*sr) or e.min()/(.03*sr)>.012:continue # no quiet spot: leave it alone
            m=u+int(e.argmin());A+=[x[cut:m],np.zeros(int(BREATH*sr))];cut=m;sh+=BREATH
    return np.concatenate(A+[x[cut:]]),out
def mp3(x,f):
    x=x*(.12/np.sqrt(np.mean(x[np.abs(x)>.02]**2)));sf.write('/tmp/q.wav',np.clip(x,-1,1),sr)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/q.wav','-ar','24000','-ac','1','-b:a','32k',f],check=True);return base64.b64encode(open(f,'rb').read()).decode()
for M in MS:
  S=json.load(open(f'films/{M}/script.json'));low.clear()
  for lg in LS:
      prepare([' '.join(w[2] for w in parse(x) if w) for _,x,_ in S[lg]['lines']]+[g[q] for g in S[lg]['tasks'].values() for q in('q','tip','low','why') if g.get(q)],lg)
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
          O.append([k,round(t,3),round(t+dur,3),out]);gap+=GAP;A+=[x,np.zeros(int(gap*sr))];t+=dur+gap
      clips={}
      for g in S[lg]['tasks'].values():
          for q in('q','tip','low','why'):
              if g.get(q):clips[g[q]]=mp3(speak(g[q],lg)[0],'/tmp/q.mp3')
      json.dump(dict(lines=O,end=round(t+.4,2),track=mp3(np.concatenate(A),'/tmp/t.mp3'),clips=clips,tasks=S[lg]['tasks'],title=S[lg]['title'],next=S[lg]['next']),open(f'cache/{M}.{lg}.json','w'),ensure_ascii=False)
      print(M,lg,round(t,1),'s',os.path.getsize(f'cache/{M}.{lg}.json')//1024,'KB')
  for l in low:print('unclear',*l,flush=True)
