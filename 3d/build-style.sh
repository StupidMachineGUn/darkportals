#!/bin/sh
set -e
D=$(cd "$(dirname "$0")" && pwd); R=$D/..
cd /tmp/v3 && NODE_PATH=/tmp/v3/node_modules npx esbuild "$D/style.js" --bundle --minify --format=iife --outfile=/tmp/v3/style.out.js --log-level=warning
python3 - "$D" "$R" <<'P'
import sys
d,r=sys.argv[1:]
h=open(d+'/style.html').read().replace('/*MAIN*/',open('/tmp/v3/style.out.js').read().replace('</script','<\\/script'))
open(r+'/dist/3d-style.html','w').write(h);print(len(h))
P
