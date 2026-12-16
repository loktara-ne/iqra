"""Test de fumée d'Iqra : touche chaque bouton de chaque écran et échoue à la moindre erreur JavaScript."""
import asyncio,json,sys
from playwright.async_api import async_playwright
MP3=b''
SKIP=['Se déconnecter','Supprimer','supprimer','Quitter le groupe','Réinitialiser','Effacer','Tout le Coran','Recommencer depuis']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);ctx=await b.new_context(viewport={'width':390,'height':844});pg=await ctx.new_page()
        errs=[];cur=['']
        pg.on('pageerror',lambda e:errs.append((cur[0],str(e)[:200])))
        pg.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and 'net::' not in m.text and errs.append((cur[0],'console: '+m.text[:200])))
        pg.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
        async def au(r): await r.abort()
        await pg.route("**/everyayah.com/**",au);await pg.route("**/cdn.mp3quran.net/**",au)
        await pg.route("**/*supabase.co/**",lambda r:r.abort());await pg.route("**/raw.githubusercontent.com/**",lambda r:r.abort())
        stv={"v":2,"name":"Testeur","installed":True,"tour":1,"prog":{"placed":True,"level":3,"best":{}},"updatedAt":1}
        await pg.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('iqra2',%s)}"%json.dumps(json.dumps(stv)))
        await pg.goto('http://localhost:8768/index.html?csp=1#accueil');await pg.wait_for_timeout(2500)
        async def reset():
            await pg.evaluate("""()=>{document.querySelectorAll('.sheet.on,.ovl.on').forEach(e=>e.classList.remove('on'));for(const id of ['rClose','lClose']){const e=document.getElementById(id);if(e&&e.offsetParent)e.click()};const t=document.getElementById('tour');if(t)t.hidden=true;const u=document.getElementById('updBar');if(u)u.remove()}""")
        total=0
        for tab in ['accueil','apprendre','coran','khatma','prof']:
            await reset();await pg.evaluate(f"location.hash='#{tab}'");await pg.wait_for_timeout(900)
            labels=await pg.evaluate(f"""()=>[...document.querySelectorAll('#{tab} button, #{tab} [role=button], header button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0).map((e,i)=>[i,(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,40)])""")
            for i,lab in labels:
                if any(k in lab for k in SKIP):continue
                await reset();await pg.evaluate(f"location.hash='#{tab}'");await pg.wait_for_timeout(250)
                cur[0]=f'{tab} › {lab}'
                ok=await pg.evaluate(f"""()=>{{const els=[...document.querySelectorAll('#{tab} button, #{tab} [role=button], header button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0);const e=els[{i}];if(!e)return false;e.scrollIntoView({{block:'center'}});e.click();return true}}""")
                if ok: total+=1;await pg.wait_for_timeout(450)
                # inside opened sheet: click its buttons too (one level)
                sub=await pg.evaluate("""()=>{const s=document.querySelector('.sheet.on .box, #lis.on, #reader.on');if(!s)return [];return [...s.querySelectorAll('button,select')].filter(e=>e.offsetParent&&!e.matches('[data-close]')).map(e=>(e.innerText||e.getAttribute('aria-label')||e.id||'').trim().slice(0,30))}""")
                for j,sl in enumerate(sub[:12]):
                    if any(k in sl for k in SKIP):continue
                    cur[0]=f'{tab} › {lab} › {sl}'
                    await pg.evaluate(f"""()=>{{const s=document.querySelector('.sheet.on .box, #lis.on, #reader.on');if(!s)return;const els=[...s.querySelectorAll('button,select')].filter(e=>e.offsetParent&&!e.matches('[data-close]'));const e=els[{j}];if(!e)return;if(e.tagName==='SELECT'){{if(e.options.length>1){{e.selectedIndex=(e.selectedIndex+1)%e.options.length;e.dispatchEvent(new Event('change',{{bubbles:true}}))}}}}else e.click()}}""")
                    total+=1;await pg.wait_for_timeout(200)
        print('clicks',total);print('errors',len(errs))
        seen=set()
        for w,e in errs:
            k=e[:120]
            if k in seen:continue
            seen.add(k);print('-',w,'::',e)
        await b.close()
        if errs: sys.exit(1)
asyncio.run(main())
