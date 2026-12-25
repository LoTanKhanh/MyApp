const fs=require("fs"),DB=require('./lib.json');require('./go/lib/wasm/wasm_exec.js');const go=new Go()
eval(fs.readFileSync('../core.js','utf8')+fs.readFileSync('../run.js','utf8')+`
WebAssembly.instantiate(fs.readFileSync('test.wasm'),go.importObject).then(({instance})=>{go.run(instance)
let res=[],errs=0
for(let i=0;i<examples.length;i++){
 let cfg=config(preset(i),defaults());try{let o=run(cfg,20,true);res.push([cfg,o]);console.log(i,Math.round(o.dps),o.hits,o.apps,o.actions,o.parts.map(s=>Math.round(s.dps)),o.parts[0].skills[0])}catch(e){errs++;console.error('ERR',i,e.message.slice(0,130))}
}
if(errs>0||res.length!==examples.length){console.error('Cache failed:',errs,'errors,',res.length+'/'+examples.length,'presets built');process.exit(1)}
fs.writeFileSync('cache.json',JSON.stringify(res))
}).catch(e=>{console.error(e);process.exit(1)})
`)
