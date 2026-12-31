import asyncio,sys,tempfile,http.server,threading,functools
from playwright.async_api import async_playwright
root,port=sys.argv[1],int(sys.argv[2])
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','max-age=0');super().end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
L=f'http://localhost:{port}/';I=L+'iqra/index.html'
async def main():
    async with async_playwright() as p:
        async def suite(nom,ordre):
            print('##',nom);c=await p.chromium.launch_persistent_context(tempfile.mkdtemp(),viewport={'width':390,'height':844})
            pass
            for k in ordre:
                if k=='audio':
                    pg=await c.new_page();await pg.goto(L+'version.json');await pg.evaluate("caches.open('iqra-audio').then(c=>c.put('/iqra-audio/x.mp3',new Response('son')))");await pg.close();continue
                pg=await c.new_page()
                await pg.goto(L if k=='L' else I);await pg.wait_for_timeout(6000)
                t=await pg.title();ks=await pg.evaluate('caches.keys()');a=await pg.evaluate("caches.has('iqra-audio').then(h=>h&&caches.open('iqra-audio').then(c=>c.keys()).then(k=>k.length))")
                sw=await pg.evaluate("navigator.serviceWorker.controller?navigator.serviceWorker.controller.scriptURL:null")
                att='Loktara' if k=='L' else 'Iqra';vu='Iqra' if 'Iqra' in t else 'Loktara' if 'oktara' in t else t
                print(f"  touche {att:8} -> s'ouvre {vu:8} {'OK' if att==vu else '*** MAUVAISE APPLICATION'} | {t[:40]} | {ks} sons:{a}",flush=True);await pg.close()
            await c.close()
        await suite('Loktara puis Iqra','LILILI');await suite('Iqra puis Loktara','ILILIL')
        await suite('sons Iqra telecharges puis Loktara',['I','audio','I','L','I','L'])
asyncio.run(main())
