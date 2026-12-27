import sys,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
from playwright.sync_api import sync_playwright
shots=eval(sys.argv[1]);vw,vh=(int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '1000x640').split('x'))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':vw,'height':vh}).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:400]));pg.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    pg.goto('file://'+ROOT+'/dist/model-lab-painted.html');pg.wait_for_timeout(1500)
    if errs: print(errs[:3])
    pg.evaluate("LAB.S.noLoop=true;LAB.S.frozen=true")
    if vw==1000: pg.add_style_tag(content='#top,#styles,#help,#acts,#js{display:none!important}')
    for js,f in shots:
        pg.evaluate(js);pg.evaluate("LAB.render()");pg.screenshot(path=f)
    print(errs[:5]);b.close()
