let d=require('./package/src/min/data.min.json'),fs=require("fs");for (let [key,val] of Object.entries({vi:d.data.Vietnamese,en:d.data.English,stats:d.stats,curve:d.curve,img:d.image,ver:d.version})) {
let o={}; for(let k of ["characters","talents","artifacts","weapons","constellations","enemies"]) if(val[k])o[k]=val[k];fs.writeFileSync(key+".json",JSON.stringify(o))
}
