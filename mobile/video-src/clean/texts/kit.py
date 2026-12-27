# compact films: everything in one string per text, languages split by ¦ (de ¦ en ¦ fr ¦ es ¦ pt), items by //
import json,os
B=os.path.abspath(os.path.dirname(__file__)+'/../../..')+'/'
R=B+'video-src/clean/films/';LG=['de','en','fr','es','pt']
p=lambda s,n=5:(lambda x:x if len(x)==n else (_ for _ in ()).throw(Exception((len(x),s))))([a.strip() for a in s.split('¦')])
f2=lambda s:p(s,2) if '¦' in s else [s,s]
def C(after,q,right,w1,w2,tip,why,who=None,msg=None):return after,'choice',dict(q=q,right=right,wrong=[w1,w2],tip=tip,why=why,**(dict(who=who,msg=msg) if msg else {})),''
def S(after,q,left,right,cards,tip,why):return after,'sort',dict(q=q,left=left,right=right,cards=cards,tip=tip,why=why),''
def M(after,q,pairs,tip,why):return after,'match',dict(q=q,pairs=pairs,tip=tip,why=why),''
def D(after,q,opts,low,tip,why):return after,'slide',dict(q=q,low=low,tip=tip,why=why),','+opts
def film(m,title,lines,tasks,nx=('Zur Mission','To the mission')):
    T=p(title);Q=[p(x[1]) for x in lines];os.makedirs(R+str(m),exist_ok=True);S_={};U={};names=[f't{i+1}' for i in range(len(tasks))]
    five=lambda s:p(s) if '¦' in s else [s]*5
    for i,l in enumerate(LG):
        K={}
        for n,(_,_,t,_) in zip(names,tasks):
            o={}
            for k,v in t.items():
                if k=='pairs':o[k]=[[f2(a)[i],five(b)[i]] if i<2 else five(b)[i] for a,b in v]
                elif k=='cards':o[k]=[[five(c)[i],s] if i<2 else five(c)[i] for c,s in v]
                elif k=='wrong':o[k]=[five(x)[i] for x in v]
                else:o[k]=five(v)[i]
            K[n]=o
        if i<2:S_[l]=dict(title=T[i],next=nx[i],lines=[[x[0],Q[j][i],.55 if j<len(lines)-1 else .8] for j,x in enumerate(lines)],tasks=K)
        else:U[l]=dict(title=T[i],lines={x[0]:Q[j][i] for j,x in enumerate(lines)},tasks=K)
    json.dump(S_,open(f'{R}{m}/script.json','w'),ensure_ascii=False,indent=1);json.dump(U,open(f'{R}{m}/subs.json','w'),ensure_ascii=False,indent=1)
    sp=[[[x[0],x[2],f2(x[3])[i],[y.strip() for y in f2(x[4])[i].split('//')]] for x in lines] for i in(0,1)]
    js=lambda x:json.dumps(x,ensure_ascii=False)
    open(f'{R}{m}/scenes.js','w').write('auto(L('+',\n'.join('['+',\n '.join(js(y) for y in s)+']' for s in sp)+'));\n'+''.join(f"at_('{a}.e+.25','{n}','{k}'{o});" for n,(a,k,_,o) in zip(names,tasks))+'\nstart('+js([x[0] for x in lines])+');\n')
_C={l:json.load(open(B+f'src/content/{l}.json')) for l in LG}
def flm(m,lines,tasks): # title comes from the lesson
    k='LOSTWDPHRC'[m//100-1];film(m,' ¦ '.join(_C[l][k][m%100][0] for l in LG),[(chr(97+i),*x) for i,x in enumerate(lines)],tasks)
