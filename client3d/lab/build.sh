cd "$(dirname "$0")/.." && npx esbuild lab/lab.js --bundle --minify --format=iife --outfile=lab/lab.bundle.js --log-level=warning && python3 - <<'P'
b=open('lab/lab.bundle.js').read().replace('</script>','<\\/script>')
h=open('lab/index.html').read().replace('/*BUNDLE*/',b)
open('../dist/model-lab.html','w').write(h)
P
npx esbuild lab/blocky.js --bundle --minify --format=iife --outfile=/tmp/bl.js --log-level=warning && python3 -c "
b=open('/tmp/bl.js').read().replace('</script>','<\\\\/script>');h=open('lab/blocky.html').read().replace('/*BUNDLE*/',b);open('../dist/model-lab-blocky.html','w').write(h)"
npx esbuild lab/painted.js --bundle --minify --format=iife --outfile=/tmp/pt.js --log-level=warning && python3 -c "
b=open('/tmp/pt.js').read().replace('</script>','<\\\\/script>');h=open('lab/painted.html').read().replace('/*BUNDLE*/',b);open('../dist/model-lab-painted.html','w').write(h)"
npx esbuild lab/loader.js --bundle --minify --format=iife --outfile=/tmp/ld.js --log-level=warning && python3 -c "
b=open('/tmp/ld.js').read().replace('</script>','<\\\\/script>');h=open('lab/loader.html').read().replace('/*BUNDLE*/',b);open('../dist/loading-test.html','w').write(h)"
