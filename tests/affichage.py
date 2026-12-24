"""Contrôle d'affichage d'Iqra : aucun texte ne doit déborder, être coupé ou se superposer,
sur petit et grand écran, en français et en arabe, avec un texte normal ou très agrandi."""
import asyncio,json,sys,os
from playwright.async_api import async_playwright
JS=open(os.path.join(os.path.dirname(__file__),'affichage.js')).read()
c=lambda s:f"document.querySelector('{s}').click()"
RAZ="document.querySelectorAll('.sheet.on,.lis.on').forEach(e=>e.classList.remove('on'));if(document.querySelector('#reader.on'))document.querySelector('#rClose').click();document.body.classList.remove('noscroll');location.hash='#accueil'"
E=[('accueil','1',300),('apprendre',"location.hash='#apprendre'",800),('coran',"location.hash='#coran'",1200),('khatma',"location.hash='#khatma'",800),('mp3',"location.hash='#mp3'",1300),
('lecteur',"location.hash='#coran';setTimeout(()=>"+c('#qList [data-s="112"]')+",900)",2600)]+[('outil '+t,c(f'[data-tool={t}]'),1500) for t in('hd','tf','dua','tas','pri','mem','rew','prof')]+[('calendrier',c('#calOpen'),700),('réglages',c('#openSet'),700)]
GRAVES=('PAGE','COUPE','DEBORDE','HORS-ECRAN','CHEVAUCHE','DEFILE-LARGE')
async def main():
    mal=0
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for lang in('fr','ar'):
            for w,h,ui in((320,568,100),(390,844,100),(390,844,150),(1440,900,100)):
                pg=await b.new_page(viewport={'width':w,'height':h});await pg.route("**/*supabase.co/**",lambda r:r.abort())
                st={"v":2,"name":"Abdoulkarim Moussa","ui":ui,"lang":lang,"installed":True,"tour":1,"prog":{"placed":True,"level":2,"best":{}},"updatedAt":1}
                await pg.add_init_script("localStorage.setItem('iqra2',%s)"%json.dumps(json.dumps(st)))
                await pg.goto('http://localhost:8768/index.html#accueil');await pg.wait_for_timeout(3000)
                for nom,js,t in E:
                    await pg.evaluate("()=>{"+RAZ+"}");await pg.wait_for_timeout(300);await pg.evaluate("()=>{"+js+"}");await pg.wait_for_timeout(t)
                    r=[x for x in await pg.evaluate(JS) if x.startswith(GRAVES)]
                    for x in r:mal+=1;print(f'{lang} {w}px texte {ui} % · {nom} :',x)
                await pg.close()
        await b.close()
    print('défauts',mal);sys.exit(1 if mal else 0)
asyncio.run(main())
