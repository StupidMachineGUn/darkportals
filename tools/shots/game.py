import sys,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
from playwright.sync_api import sync_playwright
js=sys.argv[1];out=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':1100,'height':700}).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type in('error','warning') and errs.append(m.text[:200]))
    pg.add_init_script("localStorage.setItem('dp.dev','1')")
    pg.goto('file://'+ROOT+'/dist/index.html');pg.wait_for_timeout(2500)
    for sel in ['#wbOff','#woffgo']:
        try: pg.click(sel,timeout=3000)
        except: pass
    pg.wait_for_timeout(1500)
    pg.evaluate("(()=>{const e=document.querySelector('#stSkip');if(e)e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const t=document.querySelector('#tut');if(t)t.remove();P.app={sx:0,hs:0,hc:'#15110e',sk:'#d9a47e',bd:1}})()")
    for i in range(60):
        pg.wait_for_timeout(1000)
        if pg.evaluate("!document.getElementById('ld3')||document.getElementById('ld3').style.opacity==='0'"):break
    print('loaded after',i,'s busy',pg.evaluate("G3.scBusy()"))
    pg.evaluate("(()=>{const c=document.getElementById('cc');if(c)c.remove();if(G3.cc)G3.cc(false);G3.setQ('high');P.god=true;E.length=0})()")
    print('js->',pg.evaluate(js))
    pg.wait_for_timeout(4000)
    pg.screenshot(path=out);print(errs[:8]);b.close()
