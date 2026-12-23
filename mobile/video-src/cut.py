# The films use the ElevenLabs voice "Chris Beck - Edutainment" (eleven_v4, about 60 lines per take, [long pause] between lines).
# cut(take, lines, outdir) splits one long take into its lines: it looks for the pauses that best fit the line lengths.
import json,sys,subprocess,hashlib,re,glob,os
key=lambda t:hashlib.md5(t.encode()).hexdigest()[:10]
def cut(src,texts,out,test=False):
    e=subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=n=-42dB:d=0.2','-f','null','-'],capture_output=True,text=True).stderr
    a=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',e)];b=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',e)]
    D=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src]))
    s=[(x,y) for x,y in zip(a,b+[D]) if x>0.05 and y<D-0.05]
    st=b[0] if a and a[0]<=.05 else 0
    fin=a[-1] if a and (len(b)<len(a) or b[-1]>D-.05) else D
    P=[(st,st)]+[p for p in s if p[0]>st and p[1]<fin]+[(fin,fin)]
    w=lambda t:len(re.sub(r'\d+',lambda m:'x'*(6*len(m[0])),t.replace('€','Euro')))+5*len(re.findall(r'[.!?:]\s',t))+2*t.count(',')
    W=[w(t) for t in texts];sil=sum(min(y-x,9) for x,y in sorted(P,key=lambda p:p[0]-p[1])[:len(texts)-1])
    rate=(fin-st-sil)/sum(W);n=len(texts);INF=1e18
    C=[[INF]*len(P) for _ in range(n+1)];B=[[0]*len(P) for _ in range(n+1)];C[0][0]=0
    for i in range(1,n+1):
        e=W[i-1]*rate
        for k in range(i,len(P)):
            g=P[k][1]-P[k][0];last=k==len(P)-1
            if last!=(i==n):continue
            for q in range(k-1,max(-1,k-9),-1):
                if C[i-1][q]>=INF:continue
                d=P[k][0]-P[q][1]
                c=C[i-1][q]+((d-e)/(.18*e+.15))**2-(0 if last else 14*min(g,1))
                if c<C[i][k]:C[i][k]=c;B[i][k]=q
    k=len(P)-1;path=[k]
    for i in range(n,0,-1):k=B[i][k];path.append(k)
    path=path[::-1];ed=[P[k][1] for k in path[:-1]];en=[P[k][0] for k in path[1:]]
    gs=[round(P[k][1]-P[k][0],2) for k in path[1:-1]];used=set(path);print(os.path.basename(src)[:6],'kleinste Schnittpause',min(gs),'größte innen',max([round(p[1]-p[0],2) for i,p in enumerate(P) if i not in used]or[0]))
    r=[]
    for t,x,y in zip(texts,ed,en):
        x=max(0,x-.06);y=min(D,y+.12);r.append((y-x)/len(t)*1000)
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{x:.3f}','-to',f'{y:.3f}','-i',src,'-ac','1',f'{out}/{key(t)}.wav'],check=True)
        if test:print(round(y-x,2),round(r[-1]),t)
if __name__=='__main__':
    f=sys.argv[1];s=open(f).read();j=json.loads(s[s.index('{'):s.rindex('}')+1]);m=j['media'][0]
    subprocess.run(['curl','-sSLf','-o','probe.mp3',m['url']],check=True);os.makedirs('w',exist_ok=True)
    cut('probe.mp3',[t for t in m['prompt'].split('\n\n') if t!='[long pause]'],'w',True)
