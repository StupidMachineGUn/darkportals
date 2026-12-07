# rebuild the sculpt worker string (run before the main g3 bundle)
cd "$(dirname "$0")" && npx esbuild sculpt.worker.js --bundle --minify --format=iife --outfile=/tmp/sw.js --log-level=warning && python3 -c "import json;open('sculpt.worker.str.js','w').write('export default '+json.dumps(open('/tmp/sw.js').read())+';\n')"
