import asyncio, playwright.async_api as pw
async def main():
    async with pw.async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':1440,'height':900}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        pg.on('console',lambda m:errs.append(m.text[:150]) if m.type=='error' and 'dexscreener' not in m.text else None)
        await pg.goto('http://127.0.0.1:8814/',wait_until='load'); await pg.wait_for_timeout(5000)
        print('hero clip t',await pg.evaluate('(document.querySelector(".hero video.mss-clipmedia")||{}).currentTime'))
        H=await pg.evaluate('document.documentElement.scrollHeight'); mx=0; ys=[]
        y=0
        while y<H:
            y+=700; await pg.evaluate(f'window.scrollTo({{top:{y},behavior:"instant"}})'); await pg.wait_for_timeout(350)
            n=await pg.evaluate('[...document.querySelectorAll("video")].filter(v=>!v.paused).length'); mx=max(mx,n); ys.append(round(await pg.evaluate('scrollY')))
        print('max playing',mx,'reached',ys[-1],'of',H-900,'monotonic',all(b>=a for a,b in zip(ys,ys[1:])))
        print('scenes',await pg.evaluate('[...document.querySelectorAll(".mss-scene")].map(s=>[s.id,s.offsetHeight])'))
        await pg.screenshot(path='/workspace/czjak2-shots/speed_after_bottom.jpg',type='jpeg',quality=75)
        await pg.evaluate('window.scrollTo(0,0)'); await pg.wait_for_timeout(4500)
        await pg.screenshot(path='/workspace/czjak2-shots/speed_after_hero.jpg',type='jpeg',quality=75)
        print('errors',errs[:6]); await br.close()
asyncio.run(main())
