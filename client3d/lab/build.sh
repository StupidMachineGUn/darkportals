cd "$(dirname "$0")/.." && npx esbuild lab/lab.js --bundle --minify --format=iife --outfile=lab/lab.bundle.js --log-level=warning && python3 - <<'P'
b=open('lab/lab.bundle.js').read().replace('</script>','<\\/script>')
h=open('lab/index.html').read().replace('/*BUNDLE*/',b)
open('../dist/model-lab.html','w').write(h)
P
