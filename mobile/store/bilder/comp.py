import json,asyncio,re,sys,os
from playwright.async_api import async_playwright
UI=open('/tmp/ea/mobile/src/ui.tsx').read();LOGO=re.search(r"LOGO = '([^']+)'",UI)[1]
TX={
'de':['Business lernen,|von null','Film ansehen,|selbst machen','Dein Beweis|wird zum Bon','Dein Coach|bleibt dran','Prüfung nach|jedem Kapitel','Zehn Wege|ins Business','Dein Ziel,|jeden Tag','Vier Looks|zur Wahl'],
'en':['Learn business|from zero','Watch a film,|then do it','Your proof|becomes a receipt','Your coach|stays on it','An exam after|every chapter','Ten ways|into business','Your goal,|every day','Four looks|to pick from'],
'fr':['Le business,|en partant de zéro','Regarde,|puis fais-le','Ta preuve|devient un ticket','Ton coach|ne te lâche pas','Un examen|par chapitre','Dix façons|de te lancer','Ton objectif,|chaque jour','Quatre styles|au choix'],
'es':['Aprende negocios|desde cero','Mira el vídeo|y hazlo','Tu prueba|se vuelve ticket','Tu coach|no te suelta','Un examen|por capítulo','Diez formas|de empezar','Tu meta,|cada día','Cuatro estilos|a elegir'],
'pt':['Aprenda negócios|do zero','Veja o vídeo|e faça','Sua prova|vira recibo','Seu coach|não te larga','Uma prova|por capítulo','Dez jeitos|de começar','Sua meta,|todo dia','Quatro estilos|para escolher'],
}
SIL='linear-gradient(135deg,#fff,#DDE1E7 22%,#8F96A2 46%,#F6F7F9 62%,#C2C7D0 80%,#868D99)'
FACE={'calm':'M8 9.5v.5M16 9.5v.5M7 15q5 5 10 0','happy':'M7 10.5q1.2-2 2.4 0M14.6 10.5q1.2-2 2.4 0M7 14q5 6.5 10 0z'}
def html(l,W,H):
    D=json.load(open(f'/tmp/ea/mobile/src/i18n/{l}.json'));k=W/1320;raw=lambda n:f'file:///tmp/ss/raw/{l}_{n}.png'
    top=int(H*.262) if H/W>2.1 else int(H*.25)
    def phone(n,x,y,rot,w=930,z=2,op=1):
        return f'<div class="ph" style="left:{x}px;top:{y}px;width:{w}px;height:{int(w*956/440)}px;transform:rotate({rot}deg);z-index:{z}"><img src="{raw(n)}"><i class="isl"></i><b class="clk">9:41</b></div>'
    def bubble(t,x,y,mood='calm',rot=-3,w=960):
        return f'<div class="bub" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({rot}deg)"><div class="av"><svg viewBox="0 0 24 24" fill="none" stroke="#08090C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="{FACE[mood]}"/></svg></div><div class="bt"><small>Max</small>{t}</div></div>'
    def tile(inner,x,y,rot,extra=''): return f'<div class="tile" style="left:{x}px;top:{y}px;transform:rotate({rot}deg);{extra}">{inner}</div>'
    coin=lambda x,y,s,r,f=1:f'<div class="coin" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;transform:rotate({r}deg) scaleX({f})"><svg viewBox="232 256 600 512" width="46%"><path d="{LOGO}" fill="#4a505c"/></svg></div>'
    P=[]
    X=lambda i:i*1320
    y0=760
    P.append(phone('home',X(0)+195,y0,-4)+bubble(D['cl_first'].replace('{c}','Max').replace('{v}',D['l1t']),X(0)+150,2230,rot=2,w=1080))
    P.append(phone('lesson',X(1)+195,y0+40,4)+f'<img class="film" src="{raw("film0")}" style="left:{X(1)+70}px;top:{1290}px;transform:rotate(-3deg)">')
    P.append(phone('done',X(2)+195,y0+20,-5)+f'<img class="bon" src="{raw("bon")}" style="left:{X(2)+170}px;top:1200px;transform:rotate(5deg)">')
    P.append(phone('proof',X(3)+195,y0+30,3)+bubble(D['cl_proofN'].replace('{n}','5'),X(3)+110,2290,'happy',-3,1000))
    P.append(phone('question',X(4)+195,y0+10,-3)+tile(f'<div class="cr"><svg viewBox="0 0 24 24" fill="none" stroke="#08090C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17L3 7l5 4 4-6 4 6 5-4-1 10zM5 20h14"/></svg></div><div><b>10 / 10</b><span>{D["examPassed"]}</span></div>',X(4)+250,1890,4))
    P.append(phone('courses',X(5)+195,y0+40,5))
    st=''.join(f'<i class="{"on" if n<5 else ""}">{"✓" if n<5 else ""}</i>' for n in range(7))
    P.append(phone('today',X(6)+195,y0+10,-4)+tile(f'<div style="width:100%"><small>Streak</small><b>5</b><div class="wk">{st}</div></div>',X(6)+200,1960,3,'width:920px'))
    P.append(phone('home_emerald',X(7)-170,y0+330,-9,760,1)+phone('home_ruby',X(7)+730,y0+330,9,760,1)+phone('home',X(7)+260,y0+90,0,800,3))
    T=''.join(f'<h1 style="left:{X(i)}px">'+'<br>'.join(t.split('|'))+'</h1>' for i,t in enumerate(TX[l]))
    path='M-200 1500 C 500 700, 1100 2700, 1900 2050 S 3100 700, 3900 1500 S 5200 2900, 6000 1900 S 7300 700, 8100 1500 S 9500 2800, 10800 1700'
    rib=f'<svg class="rib" viewBox="0 0 10560 2868"><defs><linearGradient id="g" x1="0" y1="0" x2="10560" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="reflect">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in [(0,'#C2C7D0'),(.04,'#F6F7F9'),(.08,'#F6F7F9'),(.13,'#5b6679'),(.2,'#C2C7D0'),(.27,'#868D99'),(.32,'#fff'),(.38,'#8F96A2'),(.46,'#DDE1E7'),(.55,'#C2C7D0'),(.6,'#F6F7F9'),(.66,'#4a5670'),(.74,'#C2C7D0'),(.82,'#DDE1E7'),(.88,'#868D99'),(1,'#F6F7F9')])+f'</linearGradient></defs><path d="{path}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="250" transform="translate(0 60)" style="filter:blur(40px)"/><path d="{path}" fill="none" stroke="url(#g)" stroke-width="200"/><path d="{path}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="10" transform="translate(0 -88)"/><path d="{path}" fill="none" stroke="#050a18" stroke-opacity=".5" stroke-width="34" transform="translate(0 84)" style="filter:blur(10px)"/></svg>'
    coins=coin(1210,1010,230,-12)+coin(3830,2480,270,14,.8)+coin(6500,960,210,20,.7)+coin(7830,2420,250,-10)+coin(5180,2560,180,8,.6)
    return f'''<style>*{{margin:0;box-sizing:border-box}}body{{width:10560px;height:2868px;overflow:hidden;background:#03040A;font-family:Inter;color:#F5F5EF;position:relative}}
.bg{{position:absolute;top:0;width:2640px;height:2868px;background:url(file:///tmp/ea/mobile/assets/bg.jpg) center/cover;filter:brightness(1.7)}}
.shade{{position:absolute;inset:0;background:linear-gradient(#03040a88 0,#03040a44 22%,#03040a00 45%,#03040a88 100%)}}
.rib{{position:absolute;left:0;top:0;width:10560px;height:2868px}}
h1{{position:absolute;top:165px;width:1320px;padding:0 60px;text-align:center;font-size:132px;line-height:1.08;font-weight:800;letter-spacing:-4px;z-index:9;background:linear-gradient(#fff 30%,#b9c0cc 75%,#eef0f4);-webkit-background-clip:text;color:transparent}}
.ph{{position:absolute;border-radius:150px;border:20px solid #0b0d13;box-shadow:0 0 0 5px #9aa1ad,0 0 0 9px #2a2f3a,0 90px 140px #000c;overflow:hidden;background:#03040A}}
.ph img{{width:100%;height:100%;display:block}}.isl{{position:absolute;left:50%;top:26px;width:27%;height:68px;margin-left:-13.5%;border-radius:40px;background:#000}}.clk{{position:absolute;left:100px;top:36px;font-size:38px;font-weight:700}}
.bub{{position:absolute;display:flex;align-items:flex-end;gap:26px;z-index:6}}.av{{width:190px;height:190px;border-radius:50%;background:{SIL};flex:none;display:flex;align-items:center;justify-content:center;box-shadow:0 30px 60px #000a}}.av svg{{width:62%}}
.bt{{flex:1;background:linear-gradient(140deg,#2b4f96,#101c40);border:3px solid #aabef055;border-radius:60px 60px 60px 14px;padding:36px 46px;font-size:52px;line-height:1.25;font-weight:750;box-shadow:0 50px 90px #000c}}.bt small{{display:block;font-size:36px;color:#C8CED8;font-weight:500;margin-bottom:6px}}
.film{{position:absolute;width:1180px;border-radius:48px;border:6px solid #C8CED8;box-shadow:0 60px 110px #000d;z-index:6}}
.bon{{position:absolute;width:980px;z-index:6;filter:drop-shadow(0 60px 70px #000c)}}
.tile{{position:absolute;z-index:6;background:linear-gradient(140deg,#2b4f96,#101c40);border:3px solid #aabef055;border-radius:64px;padding:48px 60px;display:flex;gap:44px;align-items:center;box-shadow:0 60px 110px #000d}}.tile b{{display:block;font-size:130px;line-height:1;font-weight:800;letter-spacing:-4px}}.tile span{{font-size:54px;color:#C8CED8;font-weight:600}}.tile small{{font-size:46px;color:#C8CED8}}
.cr{{width:200px;height:200px;border-radius:56px;background:{SIL};display:flex;align-items:center;justify-content:center}}.cr svg{{width:56%}}
.wk{{display:flex;justify-content:space-between;margin-top:30px}}.wk i{{width:98px;height:98px;border-radius:50%;border:6px solid #96afeb66;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:50px;font-weight:800;color:#08090C}}.wk .on{{background:{SIL};border:0}}
.coin{{position:absolute;border-radius:50%;background:{SIL};box-shadow:inset 0 0 0 10px #ffffff66,inset 0 0 0 16px #6f778844,0 40px 60px #000b;display:flex;align-items:center;justify-content:center;z-index:7}}</style>
'''+''.join(f'<div class="bg" style="left:{i*2640}px;transform:scaleX({-1 if i%2 else 1})"></div>' for i in range(4))+rib+'<div class="shade"></div>'+T+''.join(P)+coins
async def main():
    from PIL import Image
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':10560,'height':2868})
        for l in (sys.argv[1:] or TX):
            open('/tmp/ss/p.html','w').write('<meta charset=utf-8>'+html(l,1320,2868));await pg.goto('file:///tmp/ss/p.html');await pg.wait_for_timeout(1500)
            f=f'/tmp/ss/out/{l}.png';await pg.screenshot(path=f)
            im=Image.open(f).convert('RGB')
            for i in range(8):
                q=im.crop((i*1320,0,i*1320+1320,2868));os.makedirs(f'/tmp/ss/out/apple/{l}',exist_ok=True);os.makedirs(f'/tmp/ss/out/google/{l}',exist_ok=True)
                q.save(f'/tmp/ss/out/apple/{l}/{i+1}.png');q.crop((0,40,1320,2680)).resize((1080,2160),Image.LANCZOS).save(f'/tmp/ss/out/google/{l}/{i+1}.png')
            im.resize((2640,717),Image.LANCZOS).save(f'/tmp/ss/out/{l}_view.png');print(l)
        # Google Play banner
        D={'de':'Business lernen, von null','en':'Learn business from zero','fr':'Le business, en partant de zéro','es':'Aprende negocios desde cero','pt':'Aprenda negócios do zero'}
        fp=await b.new_page(viewport={'width':1024,'height':500})
        for l in D:
            open('/tmp/ss/p.html','w').write(f'''<meta charset=utf-8><style>*{{margin:0}}body{{width:1024px;height:500px;overflow:hidden;background:url(file:///tmp/ea/mobile/assets/bg.jpg) center/cover #03040A;font-family:Inter;color:#F5F5EF;position:relative}}.p{{position:absolute;width:250px;border-radius:38px;border:6px solid #0b0d13;box-shadow:0 0 0 2px #9aa1ad,0 30px 60px #000c;overflow:hidden}}.p img{{width:100%;display:block}}</style><div style="position:absolute;left:64px;top:128px;width:500px"><svg viewBox="232 256 600 512" width="92"><defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".46" stop-color="#8F96A2"/><stop offset=".62" stop-color="#F6F7F9"/><stop offset="1" stop-color="#868D99"/></linearGradient></defs><path d="{LOGO}" fill="url(#s)"/></svg><div style="font-size:50px;font-weight:800;letter-spacing:-1.5px;margin-top:20px">EntrepreneurAI</div><div style="font-size:27px;font-weight:500;color:#C8CED8;margin-top:8px">{D[l]}</div></div><div class="p" style="left:600px;top:70px;transform:rotate(-7deg)"><img src="file:///tmp/ss/raw/{l}_lesson.png"></div><div class="p" style="left:790px;top:40px;transform:rotate(6deg)"><img src="file:///tmp/ss/raw/{l}_home.png"></div>''')
            await fp.goto('file:///tmp/ss/p.html');await fp.wait_for_timeout(500);await fp.screenshot(path=f'/tmp/ss/out/google/{l}/banner.png')
        await b.close()
asyncio.run(main())
