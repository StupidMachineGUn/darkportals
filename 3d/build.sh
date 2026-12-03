#!/bin/sh
# builds dist/3d-test.html (needs: npm i three esbuild in /tmp/v3)
set -e
D=$(cd "$(dirname "$0")" && pwd); R=$D/..
cd /tmp/v3 && NODE_PATH=/tmp/v3/node_modules npx esbuild "$D/main.js" --bundle --minify --format=iife --outfile=/tmp/v3/out.js --log-level=warning
python3 - "$D" "$R" <<'P'
import sys
d,r=sys.argv[1:]
h=open(d+'/page.html').read()
a=open(r+'/client/artdata.js').read()
m=open('/tmp/v3/out.js').read().replace('</script','<\\/script')
h=h.replace('/*ART*/',a).replace('/*MAIN*/',m)
open(r+'/dist/3d-test.html','w').write(h)
print(len(h))
P
