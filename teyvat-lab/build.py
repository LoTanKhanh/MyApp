from pathlib import Path as P
import gzip,base64,json
r=lambda path:P(path).read_text()
def safe(path):return r(path).replace('<','\\u003c')
wasm=base64.b64encode(gzip.compress(P('data/test.wasm').read_bytes(),6,mtime=0)).decode()
out=r('page.html')
for key,val in [('UI',r('ui.js')),('ENKA',r('enka.js').replace('__ENKA_MAP__',safe('data/enka-map.json'))),('CORE',r('core.js')),('CACHE',safe('data/cache.json')),('DATA',safe('data/lib.json')),('ENGINE','\n'.join([r('data/go/lib/wasm/wasm_exec.js'),r('run.js'),r('worker.js')])),('WASM',wasm)]:
 out=out.replace('__'+key+'__',val)
P('lab/dist/index.html').write_text(out)
P('Genshin-DPS-Lab.html').write_text(out)
print(len(out))
