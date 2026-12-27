# usage: voice.py film.json VOICE LANG -> out/<film>.wav + words.json. Line by line, real word times from the audio.
import sys,json,re,difflib,numpy as np,soundfile as sf
from supertonic import TTS
from faster_whisper import WhisperModel
import scipy.signal as ss
f,V,LG=sys.argv[1:4];L=json.load(open(f+'.json'))['lines'];tts=TTS(auto_download=True);st=tts.get_voice_style(V);sr=tts.sample_rate
wm=WhisperModel('small',device='cpu',compute_type='int8')
n=lambda s:re.sub(r'\W','',s.lower())
A=[np.zeros(int(.25*sr))];t=.25;O=[];low=[]
for k,txt,gap in L:
    say=txt.replace('|',' ');best=None
    for sd in range(3): # a few takes, the clearest one wins
        x=tts.synthesize(say,voice_style=st,lang=LG,total_steps=16,speed=1.08)[0][0]
        e=np.abs(x);on=np.where(e>.012)[0];x=x[max(0,on[0]-int(.03*sr)):on[-1]+int(.08*sr)]
        y=ss.resample_poly(x,16000,sr).astype(np.float32);sg,_=wm.transcribe(y,language=LG,word_timestamps=True,beam_size=5)
        W=[w for s in sg for w in s.words];r=difflib.SequenceMatcher(None,n(say),n(''.join(w.word for w in W))).ratio()
        if best is None or r>best[0]:best=(r,x,W)
        if r>.97:break
    r,x,W=best
    if r<.93:low.append((k,round(r,2),''.join(w.word for w in W)))
    # map by characters: every written word starts where its first letter is heard
    H='';pos=[]
    for w in W:
        c=n(w.word)
        for i in range(len(c)):pos.append(w.start+(w.end-w.start)*i/max(1,len(c)))
        H+=c
    T=n(say);m={}
    for a,b,s in difflib.SequenceMatcher(None,T,H,autojunk=False).get_matching_blocks():
        for i in range(s):m[a+i]=pos[b+i]
    dur=len(x)/sr;ks=sorted(m);p=0;out=[]
    for w in say.split():
        c=len(n(w));s=m.get(p)
        if s is None:s=float(np.interp(p,ks or [0],[m[q] for q in ks] or [0]))
        out.append(dict(t=w,s=round(t+min(s,dur),3)));p+=c
    out[0]['s']=round(t,3)
    for i in range(1,len(out)):out[i]['s']=max(out[i]['s'],out[i-1]['s']+.05)
    O.append(dict(k=k,w=out,e=round(t+dur,3)));A+=[x,np.zeros(int(gap*sr))];t+=dur+gap
a=np.concatenate(A);sf.write(f+'.wav',a,sr);json.dump(dict(lines=O,end=t+1.0),open(f+'.words.json','w'),ensure_ascii=False);print(f,V,round(t,1),'low',low)
