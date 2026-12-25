const fs=require("fs"),DB=require('./lib.json');require('./go/lib/wasm/wasm_exec.js');const go=new Go()
eval(fs.readFileSync('../core.js','utf8')+fs.readFileSync('../run.js','utf8')+`
WebAssembly.instantiate(fs.readFileSync('test.wasm'),go.importObject).then(({instance})=>{go.run(instance)
let res=[]
for(let i=0;i<examples.length;i++){
 let cfg=config(preset(i),defaults());try{let o=run(cfg,20,true);res.push([cfg,o]);console.log(i,Math.round(o.dps),o.hits,o.apps,o.actions,o.parts.map(s=>Math.round(s.dps)),o.parts[0].skills[0]);fs.writeFileSync('cache.json',JSON.stringify(res))}catch(e){console.log(i,e.message.slice(0,130))}
}
})
`)
