const fs=require("fs"),A=require('assert'),{parseHTML}=require("linkedom")
const file=fs.readFileSync('index.html','utf8')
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
// Ayaka & Mona combatsp at tl=10 should show real numbers (no em-dash)
section='c';page='lib';render()
for(let k of ['kamisatoayaka','mona']){
 ref(k);A.equal(tl,10)
 let spName=DB.t[k].skill.combatsp.name
 let d=[...modal.querySelectorAll('details')].find(el=>el.querySelector('summary')?.textContent===spName)
 A(d,'missing combatsp details for '+k)
 A(!d.textContent.includes('—'),'combatsp has — for '+k+': '+d.textContent)
 A(d.textContent.includes('10')&&d.textContent.includes('15'),'unexpected combatsp values for '+k+': '+d.textContent)
}
// refLevel change must not turn refine/tl into NaN
section='c';ref('odette');refine=3;tl=10
{let el=$('[data-field="refLevel"]');el.value='80';el.dispatchEvent(new window.Event('change',{bubbles:true}));A.equal(lv,80);A(Number.isFinite(refine)&&refine===3,'refine became '+refine);A(Number.isFinite(tl)&&tl===10,'tl became '+tl)}
section='w';ref('beyondthechrysalis');tl=10;$('[data-field="refine"]').options[1].selected=true;refine=2
{let el=$('[data-field="refLevel"]');el.value='70';el.dispatchEvent(new window.Event('change',{bubbles:true}));A.equal(lv,70);A(Number.isFinite(tl)&&tl===10,'tl became '+tl);A(Number.isFinite(refine)&&refine===2,'refine became '+refine)}
page='team';render()
const press=x=>{let el=document.querySelector('[data-go="'+x+'"]');A(el,x);el.click()}
press('edit:1');A(modal.textContent.includes('Anastasya'));press('pick');press('choose:qiqi');press('editok');A.equal(pp().party[1].k,'qiqi');press('preset');press('use:0')
// Duplicate Traveler blocked in list() picker and validTeam()
{let t=preset(8);state.teams[0]=clone(t);side=0;render();press('edit:0');press('pick');A(!document.querySelector('[data-go^="choose:lumine"]'),'duplicate lumine shown');A(!document.querySelector('[data-go^="choose:aether"]'),'duplicate aether shown');press('close');let dup=clone(t);dup.party[0]=build('aethercryo');A.throws(()=>validTeam(dup))}
// warns() checks m.a2 as well as m.a
{let t=preset(11);A(!warns(t));t.party[0].a2='epochaladvent';A(warns(t),'warns missed epochaladvent in a2')}
// Odette 2pc stat preview, EM precision & clarified wording
{member={k:'odette',w:'beyondthechrysalis',a:'disenchantmentindeepshadow',a2:'',l:90,wl:90,c:0,r:1,n:9,e:10,q:10,stat:{atk:329,atkp:128.8,hp:5527,hpp:29.73,def:16,defp:0,cr:39.7,cd:136.8,er:0,em:60.61,el:0,phys:0,heal:0}};let p=previewMember();A(p.includes('2.820')||p.includes('2.819'),'Odette ATK mismatch: '+p);A(p.includes('22.367')||p.includes('22.368'),'Odette HP mismatch: '+p);A(p.includes('Tinh thông'),'Odette EM missing');A(p.includes('Chỉ số cơ bản (đã gồm bộ 2 món)'),'previewMember heading mismatch');A(p.includes('khi bấm Tính DPS, mô phỏng vẫn tính đầy đủ'),'previewMember explanation missing')}
// Weapon & artifact icon coverage and 5★ -> 4★ -> 3★ sorting
A.equal(keys(DB.w).filter(k=>!DB.w[k].pic).length,0,'missing weapon pic')
A.equal(keys(DB.a).filter(k=>!DB.a[k].pic).length,0,'missing artifact pic')
{section='w';page='lib';filter='';search='';render();let cards=[...document.querySelectorAll('#results .gearcard')];A.equal(cards.length,keys(DB.w).length);A(cards.every(el=>el.querySelector('img')),'missing img in weapon library');let rars=cards.map(el=>DB.w[el.dataset.go.split(':')[1]].rarity);for(let i=1;i<rars.length;i++)A(rars[i]<=rars[i-1],'weapon library not sorted by rarity at '+i+': '+rars[i-1]+' -> '+rars[i])}
{section='a';page='lib';filter='';search='';render();let cards=[...document.querySelectorAll('#results .gearcard')];A.equal(cards.length,keys(DB.a).length);A(cards.every(el=>el.querySelector('img')),'missing img in artifact library')}
{page='team';render();rankIndex=0;sortMode='w';let html=rankPick();A(html.includes('<img'),'rankPick missing weapon img');let vals=[...html.matchAll(/value="([^"]+)"/g)].map(m=>m[1]);let rars=vals.map(k=>DB.w[k].rarity);for(let i=1;i<rars.length;i++)A(rars[i]<=rars[i-1],'rankPick weapons not sorted by rarity at '+i+': '+rars[i-1]+' -> '+rars[i])}
// Visual gear pickers in edit()
{press('preset');press('use:0');press('edit:0');member.wa=70;member.wl=70;press('pickw');let wcards=[...modal.querySelectorAll('.gearcard')];A(wcards.length>0&&wcards.every(el=>el.querySelector('img')),'pickw missing imgs');let wrars=wcards.map(el=>DB.w[el.dataset.go.split(':')[1]].rarity);for(let i=1;i<wrars.length;i++)A(wrars[i]<=wrars[i-1],'pickw not sorted by rarity');let pickKey=wcards.map(el=>el.dataset.go.split(':')[1]).find(k=>k!==member.w);A(pickKey);press('choosew:'+pickKey);A.equal(member.w,pickKey);A.equal(member.wa,undefined,'choosew should clear wa');press('picka');A([...modal.querySelectorAll('.gearcard')].some(el=>el.querySelector('img')),'picka missing imgs');press('choosea:gladiatorsfinale');A.equal(member.a,'gladiatorsfinale');press('picka2');A([...modal.querySelectorAll('.gearcard')].some(el=>el.querySelector('img')),'picka2 missing imgs');press('choosea2:noblesseoblige');A.equal(member.a2,'noblesseoblige');press('close')}
// Manual character swap in editok converts C -> A (Sandrone -> Ganyu) and H -> E (Anastasya -> Fischl)
press('preset');press('use:0');press('edit:0');press('pick');press('choose:ganyu');press('editok');A.equal(pp().party[0].k,'ganyu');A(!pp().rot.some(([i,a])=>i===0&&a==='C'),'Sandrone C not converted');A(pp().rot.some(([i,a])=>i===0&&a==='A'),'Ganyu A missing')
press('preset');press('use:1');press('edit:0');press('pick');press('choose:fischl');press('editok');A.equal(pp().party[0].k,'fischl');A(!pp().rot.some(([i,a])=>i===0&&a==='H'),'Anastasya H not converted');A(pp().rot.some(([i,a])=>i===0&&a==='E'),'Fischl E missing')
// rankPick() allows 4pc m.a when wearing 2+2, and runRank() preserves baseline wa at i===0
{press('preset');press('use:0');pp().party[0].a='gladiatorsfinale';pp().party[0].a2='noblesseoblige';pp().party[0].wl=70;pp().party[0].wa=70;rankIndex=0;sortMode='a';A(rankPick().includes('value="gladiatorsfinale"'),'rankPick should allow 4pc m.a from 2+2');page='vs';render();if(!$('#ranks').scrollIntoView)$('#ranks').scrollIntoView=()=>{};let origSim=simulateGroup,captured=[];simulateGroup=(profiles,full,done)=>{captured=profiles;done(profiles.map((_,i)=>({dps:1000+i,dur:22,parts:profiles[i].party.map(()=>({dps:250}))})))};runRank();A(captured.length>=2);A($('#ranks').textContent.includes(' + '),'runRank missing 2+2 label');pp().party[0].a2='two_only';runRank();A($('#ranks').textContent.includes('(2 món)'),'runRank missing 2 món label');sortMode='w';render();if(!$('#ranks').scrollIntoView)$('#ranks').scrollIntoView=()=>{};captured=[];runRank();A.equal(captured[0].party[0].wa,70,'baseline wa dropped');A.equal(captured[1].party[0].wa,undefined,'candidate wa kept');A($('#ranks').innerHTML.includes('<img'),'runRank missing weapon img');simulateGroup=origSim;page='team';render()}
press('preset');press('use:0')
press('side:1');A(match()[side]);press('rot');press('rsel:2');press('dupe');press('rotok');A.equal(pp().rot.length,preset(1).rot.length+1)
press('side:0');press('detail:0');press('close');press('log');press('logMode:icd');press('close');press('env');press('envok');A.equal(state.res,10);A.equal(state.trials,20);A.equal(state.lvl,100);A.equal(pp().dur,22)
press('save');press('saveok');press('page:save');A.equal(saved.length,1);press('load:0');press('help');press('close')
console.log('UI tests ok')`)
