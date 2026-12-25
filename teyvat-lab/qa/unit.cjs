const fs=require("fs"),A=require('assert'),{parseHTML}=require("linkedom")
const file=fs.readFileSync('Genshin-DPS-Lab.html','utf8')
const scripts=[...file.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(([a,b])=>b)
const {document,window}=parseHTML(file.replace(scripts[3],''))
let box=document.getElementById('modal');box.showModal=()=>box.open=true;box.close=()=>box.open=false;window.scrollTo=()=>{}
let localStorage={setItem(){},getItem(){return null}}
eval(scripts.at(-1)+`
console.log('dashboard',screenEl.textContent.slice(0,135));A.equal(CACHE.size,examples.length)
for(let [cfg,r] of CACHE)A(Math.abs(r.dps*r.dur-r.tot)<.01)
for(let i=0;i<examples.length;i++){let t=preset(i);A(CACHE.has(config(t,state)));A.deepEqual(validTeam(t),t)}
for(let p of ['lib','save','vs','team']){page=p;render();console.log(p,screenEl.textContent.length)}
for(let k of keys(DB.c))for(let l of [1,40,80,90,95,100])A(charBase(k,l).every(Number.isFinite),k)
for(let k of keys(DB.w))for(let l of [1,40,70,90])A(wpBase(k,l).every(Number.isFinite),k)
for(let a of ['c','a','e','w']){
 section=a;page='lib';render()
 for(let k of keys(DB[a])){ref(k);A(!/NaN/.test(modal.textContent),k)}
}
page='team';render()
const press=x=>{let el=document.querySelector('[data-go="'+x+'"]');A(el,x);el.click()}
press('edit:1');A(modal.textContent.includes('Anastasya'));press('pick');press('choose:qiqi');press('editok');A.equal(pp().party[1].k,'qiqi');press('preset');press('use:0')
press('side:1');A(match()[side]);press('rot');press('rsel:2');press('dupe');press('rotok');A.equal(pp().rot.length,preset(1).rot.length+1)
press('side:0');press('detail:0');press('close');press('log');press('logMode:icd');press('close');press('env');press('envok');A.equal(state.res,10);A.equal(state.trials,20);A.equal(state.lvl,100);A.equal(pp().dur,22)
press('save');press('saveok');press('page:save');A.equal(saved.length,1);press('load:0');press('help');press('close')
console.log('UI tests ok')`)
