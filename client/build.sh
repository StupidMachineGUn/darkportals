#!/bin/sh
# Builds the single-file client into ../dist/index.html (and server/public/index.html)
set -e
cd "$(dirname "$0")"
V=$(cat ../VERSION)
mkdir -p ../dist ../server/public
# optional 3D renderer (three.js bundle). Rebuilt only if client3d/node_modules exists; the committed bundle is used otherwise.
if [ -d ../client3d/node_modules ]; then (cd ../client3d && sh build-worker.sh && npx esbuild g3.js --bundle --minify --format=iife --outfile=g3.bundle.js --log-level=warning); fi
cat a.html b.js artdata.js art.js c.js d.js f.js x.js n.js s.js p.js w.js ../client3d/g3.bundle.js e.js | sed "s/__VERSION__/$V/g" > ../dist/index.html
cp ../dist/index.html ../server/public/index.html
echo "built v$V ($(wc -c < ../dist/index.html) bytes)"
