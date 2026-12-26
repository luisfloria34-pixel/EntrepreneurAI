exec(open('/tmp/shot.py').read().split('async def main')[0])
import json,datetime as d,re
R='/tmp/ea/mobile/src/'
J=lambda p:json.load(open(R+p))
PL=open(R+'video/player.ts').read();PL=json.loads(PL[PL.index('export const PLAYER = ')+22:].strip().rstrip(';'))
LES=J('video/lessons.json')
def tr(x,t):
    return t.get(x,x) if isinstance(x,str) else [tr(y,t) for y in x] if isinstance(x,list) else {k:tr(v,t) for k,v in x.items()} if isinstance(x,dict) else x
GOAL={'de':'gp1','en':'gp1','fr':'gp1','es':'gp1','pt':'gp1'}
U='http://127.0.0.1:8765/'
now=d.datetime(2026,12,26,10,30)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for l in ['de','en','fr','es','pt']:
            D=J(f'i18n/{l}.json');T=J(f'video/tr.{l}.json') if l!='de' else {}
            S={'lang':l,'ageBand':'16plus','coachName':'Max','name':'Alex','paywallSeen':'2026-12-26','goalSeen':'2026-12-26','model':'S','done':[1,2,3],'streak':4,'lastDay':'2026-12-25','xp':150,'aiConsent':True,'preview':'pro','goal':{'text':D['gp1'],'amount':0,'why':0,'start':'2026-12-01','end':'2027-12-01'},'videoAt':{'4':-1},'exams':{},'proofs':{'1':'2026-12-23','2':'2026-12-24','3':'2026-12-25'}}
            async def page(s,u,look=None):
                cx=await b.new_context(viewport={'width':440,'height':956},device_scale_factor=3,locale=l,timezone_id='Europe/Berlin');pg=await cx.new_page()
                await pg.clock.install(time=now)
                s={**S,**s,**({'look':look} if look else {})}
                await pg.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('state.v2',%s);localStorage.setItem('todo.v1',JSON.stringify({uid:'11111111-1111-4111-8111-111111111111',ops:[]}))}"%json.dumps(json.dumps(s)))
                await pg.add_init_script("const g=window.getComputedStyle;window.getComputedStyle=(e,p)=>{const c=g.call(window,e,p);return e.style&&/safe-area/.test(e.getAttribute('style')||'')?{paddingTop:'52px',paddingBottom:'24px',paddingLeft:'0px',paddingRight:'0px',getPropertyValue:(x)=>c.getPropertyValue(x)}:c}")
                await pg.goto(U+u);await pg.clock.run_for(3000);await pg.wait_for_timeout(1500);await pg.clock.run_for(2000);await pg.wait_for_timeout(300);return pg
            async def shot(pg,n,close=True):
                await pg.screenshot(path=f'/tmp/ss/raw/{l}_{n}.png')
                if close: await pg.context.close()
            await shot(await page({},''),'home')
            for k in ('ruby','emerald'): await shot(await page({},'',k),'home_'+k)
            await shot(await page({'videoAt':{}},'lesson/4'),'lesson')
            pg=await page({},'lesson/4?step=task')
            async with pg.expect_file_chooser() as fc: await pg.get_by_role('button',name=D['pickPhoto'],exact=True).click()
            await (await fc.value).set_files('/tmp/note.jpg');await pg.wait_for_timeout(700);await pg.clock.run_for(1000);await shot(pg,'proof',False)
            await pg.get_by_role('button',name=D['sendPhoto'],exact=True).click();
            for _ in range(8): await pg.clock.run_for(400);await pg.wait_for_timeout(120)
            await shot(pg,'done',False)
            h=await pg.evaluate_handle("()=>[...document.querySelectorAll('div')].filter(e=>{const c=getComputedStyle(e).backgroundColor,r=e.getBoundingClientRect();return r.width>200&&r.height>200&&/^rgb\\(2[45]\\d, 2[34]\\d, 2[1-5]\\d\\)$/.test(c)})[0]")
            if h.as_element(): await h.as_element().screenshot(path=f'/tmp/ss/raw/{l}_bon.png')
            else: print('no bon',l)
            await pg.context.close()
            pg=await page({},'courses');await pg.clock.run_for(2000);
            for _ in range(6):
                if not await pg.get_by_text(D['firstStep'],exact=True).count(): break
                await pg.clock.run_for(900);await pg.get_by_text(D['activeCourse'],exact=True).first.click();await pg.clock.run_for(900);await pg.wait_for_timeout(200)
            await shot(pg,'courses');await shot(await page({},'today'),'today')
            # exam
            CT=J(f'content/{l}.json');Rr=set()
            for m in 'LOSTWDPHRCX':
                for r in CT[m]:
                    if len(r)==9: Rr.add(r[5])
            Rr|={D[f'l{i}o1'] for i in range(1,8)}|{D[k] for k in D if re.match(r'^l\d+a$',k)}
            W={D[f'g{n}']:D[f'g{n}d'] for n in range(18)}
            pg=await page({'done':[1,2,3,4,5,6,7],'lastDay':'2026-12-26','streak':8},'exam/1')
            await pg.get_by_role('button',name=D['examStart'],exact=True).click()
            for i in range(10):
                await pg.clock.run_for(700);await pg.wait_for_timeout(150)
                bs=pg.get_by_role('button');c=await bs.count();tx=[(await bs.nth(j).inner_text()).strip() for j in range(c)]
                body=await pg.inner_text('body');w=next((W[k] for k in sorted(W,key=len,reverse=True) if D['examWord'].replace('{w}',k) in body),None)
                o=[j for j,x in enumerate(tx) if x and (x==w if w else x in Rr)]
                if i==2: await pg.screenshot(path=f'/tmp/ss/raw/{l}_question.png')
                if len(o)!=1: print('?',l,o,tx)
                await bs.nth(o[0] if o else 1).click();await pg.clock.run_for(700);await pg.wait_for_timeout(120);await bs.last.click()
            for _ in range(5): await pg.clock.run_for(500);await pg.wait_for_timeout(100)
            await shot(pg,'exam')
            # film
            cx=await b.new_context(viewport={'width':960,'height':540},device_scale_factor=2);pg=await cx.new_page()
            data=f"window.LANG='{l}';window.SUB=null;window.SUBS={{}};window.TR={json.dumps(T)};window.CFG={{id:4,start:0,end:'x'}};window.LESSON={json.dumps(tr(LES['4'],T))};window.VOICE={{}};"
            open('/tmp/ss/film.html','w').write(PL.replace('/*DATA*/',data));await pg.goto('file:///tmp/ss/film.html');await pg.wait_for_timeout(800)
            await pg.mouse.click(480,270);await pg.wait_for_timeout(300)
            bt=pg.locator('#go button').first
            if await bt.count(): await bt.click()
            for k in range(5): await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/tmp/ss/raw/{l}_film{k}.png')
            await cx.close();print(l)
        await b.close()
asyncio.run(main())
