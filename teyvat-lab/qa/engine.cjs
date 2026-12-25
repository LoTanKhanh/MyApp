const fs=require('fs'),A=require('assert')
const file=fs.readFileSync('index.html','utf8')
const scripts=[...file.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(([a,b])=>b)
global.self=globalThis
const DB=JSON.parse(scripts[0]),cache=new Map(JSON.parse(scripts[1]))
eval(fs.readFileSync('core.js','utf8')+'\n'+scripts[2]+`
;(async()=>{
 let s=defaults()
 let messages=[]
 self.postMessage=(x)=>{if(x.err)throw Error(x.err);messages.push(x.result)}
 await self.onmessage({data:{binary:scripts[3],jobs:s.teams.map(t=>config(t,s)),trials:20,full:true,id:42}})
 for(let [i,t]of s.teams.entries()){let m=messages[i];console.log("Team",i, m.dps,m.tot,m.apps);A(Math.abs(m.dps-cache.get(config(t,s)).dps)<.0001)}
 A(messages[0].events.some(e=>e[3]==='Polestar'&&parseInt(e[4],10)>=7),'Preset 0 Polestar did not reach >=7 stacks')
 let x=preset(0)
 for(let k of ['silverdawn','jadevista','thefirstgreatmagic']){x.party[1].w=k;let r=run(config(x,s),4);console.log('Upgrade',k,Math.round(r.dps))}
 s.enemy=Object.keys(DB.e)[2];s.targets=3;console.log('3 targets',run(config(x,s),2).dps);s=defaults()
 let errs=0
 const test=(t,key)=>{try{let o=run(config(t,s),1,false);if(!Number.isFinite(o.dps))throw Error('NaN')}catch(e){errs++;console.error('ERR',key,e.message.split('\\n')[0].slice(0,135))}}
 for(let [k,v] of Object.entries(DB.c)){if(!v.sim)continue;let y={name:k,party:[build(k)],dur:8,rot:[[0,"E",1]]};test(y,k)}
 for(let [k,v] of Object.entries(DB.w)){if(!v.sim)continue;let y={name:k,party:[build(({WEAPON_SWORD_ONE_HAND:'kaeya',WEAPON_BOW:'fischl',WEAPON_POLE:'rosaria',WEAPON_CLAYMORE:'diluc',WEAPON_CATALYST:'lisa'})[v.weaponType])],dur:8,rot:[[0,'E',1]]};y.party[0].w=k;y.party[0].wl=v.s.promotion.at(-1).maxlevel;test(y,k)}
 for(let [k,v] of Object.entries(DB.a)){if(v.sim){x.party[0].a=k;test(x,k)}}
 if(errs>0){console.error('FAILED:',errs,'errors');process.exit(1)}
 console.log('ALL CHECKED')
})().catch(e=>{console.error('ERROR!',e.stack||e);process.exit(1)})
`)
