# usage: python3 hero.py steps.js out.png [WxH]  (steps.js drives window.T from hero.js)
import sys,os,subprocess,tempfile
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
from playwright.sync_api import sync_playwright
d=tempfile.mkdtemp();js=os.path.join(d,'hero.bundle.js')
subprocess.run(['npx','esbuild',ROOT+'/tools/shots/hero.js','--bundle','--format=iife','--outfile='+js,'--log-level=warning'],cwd=ROOT+'/client3d',check=True,env=dict(os.environ,NODE_PATH=ROOT+'/client3d/node_modules'))
open(d+'/i.html','w').write('<body><script src="hero.bundle.js"></script>')
vw,vh=(int(x) for x in (sys.argv[3] if len(sys.argv)>3 else '1200x800').split('x'))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':vw,'height':vh}).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:600]));pg.on('console',lambda m:m.type in('error','warning') and errs.append(m.text[:300]))
    pg.goto('file://'+d+'/i.html');pg.wait_for_timeout(500)
    r=pg.evaluate(open(sys.argv[1]).read())
    if r: print(r)
    pg.screenshot(path=sys.argv[2]);print(errs[:6]);b.close()
