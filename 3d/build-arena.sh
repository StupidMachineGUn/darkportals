#!/bin/sh
set -e
D=$(cd "$(dirname "$0")" && pwd); R=$D/..
cd /tmp/v3 && NODE_PATH=/tmp/v3/node_modules npx esbuild "$D/arena.js" --bundle --minify --format=iife --outfile=/tmp/v3/arena.out.js --log-level=warning
python3 - "$D" "$R" <<'P'
import sys
d,r=sys.argv[1:]
h=open(d+'/arena.html').read().replace('/*MAIN*/',open('/tmp/v3/arena.out.js').read().replace('</script','<\\/script'))
open(r+'/dist/3d-arena.html','w').write(h);print(len(h))
P
