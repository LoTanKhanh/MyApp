const keys=Object.keys, rows=Object.entries, clone=x=>JSON.parse(JSON.stringify(x)), cap=(x,min,max)=>Math.min(max,Math.max(min,+x||0))
const types={cryo:'Băng',electro:'Lôi',pyro:'Hỏa',anemo:'Phong',geo:'Nham',hydro:'Thủy',dendro:'Thảo',physical:'Vật lý'}
const labels={atk:'ATK',atkp:'ATK %',hp:'HP',hpp:'HP %',def:'DEF',defp:'DEF %',cr:'Tỷ lệ bạo %',cd:'ST bạo %',er:'Nạp %',em:'Tinh thông',el:'ST hệ %',phys:'ST vật lý %',heal:'Trị liệu %'}
const tnames={E:'Kỹ năng',H:'Giữ E',Q:'Nộ',N:'Đánh thường',C:'Trọng kích',A:'Ngắm bắn',D:'Lướt',J:'Nhảy',P:'Đáp cao',L:'Đáp thấp',W:'Chờ'}
const commands={E:'skill',H:'skill[hold=1]',Q:'burst',N:'attack',C:'charge',A:'aim',D:'dash',J:'jump',P:'high_plunge',L:'low_plunge'}
const expIds=['anastasya','vesna','danica']
const examples=[
 ['Sandrone','sandrone anastasya odette alyosha','1E 1Q 3E 3Q 2Q 2E 0C 0E 0C 0E 0C 0E 0Q'],
 ['Băng Thần','anastasya odette danica alyosha','2E 1Q 1E 2Q 3E 3Q 0H 0N3 0Q 0N5 0E 0E 0E 0N5'],
 ['Vesna','vesna anastasya odette vodyanitsa','1E 1Q 2Q 2E 3E 3Q 0E 0E 0N2 0E 0Q3 0N2 0E 0N2 0E 0N2 0E'],
 ['Zibai','zibai columbina linnea gorou','1E 1Q 2E 2Q 3E 3Q 0E 0N4 0E 0Q 0N4 0E 0N4 0E'],
 ['Mavuika','mavuika xilonen citlali bennett','0E 1E 1N2 3E 3Q 2E 2Q 0Q 0C 0C 0C 0C 0C 0C 0C 0C 0C 0C'],
 ['Vesna – Qiqi','vesna anastasya odette qiqi','1E 1Q 2Q 2E 3E 0E 0E 0N2 0E 0Q3 0N2 0E 0N2 0E 0N2 0E'],
 ['Sandrone – Danica','sandrone odette danica alyosha','2E 1Q 1E 2Q 3E 3Q 0C 0E 0C 0E 0C 0E 0Q'],
 ['Sandrone · Băng Thần + Danica','sandrone anastasya danica alyosha','2E 1E 1Q 2Q 3E 3Q 0C 0E 0C 0E 0C 0E 0Q'],
 ['Vesna · Odette + Main','vesna odette luminecryo vodyanitsa','2E 2Q 1Q 1E 3E 3Q 0E 0E 0N2 0E 0Q3 0N2 0E 0N2 0E 0N2 0E'],
 ['Vesna · Băng Thần + Main','vesna anastasya luminecryo vodyanitsa','1E 1Q 2E 2Q 3E 3Q 0E 0E 0N2 0E 0Q3 0N2 0E 0N2 0E 0N2 0E'],
 ['Vesna · Faruzan + Qiqi','vesna odette qiqi faruzan','2E 1Q 1E 3E 3Q 0E 0E 0N2 0E 0Q3 0N2 0E 0N2 0E 0N2 0E'],
 ['Tứ quốc','xiangling xingqiu bennett sucrose','1Q 1E 2Q 2E 3N 3E 0Q 0E 0N4 1N4 2E 0N4 0N4']
]
const gear={
 sandrone:['ateaspoonoftranscendence','disenchantmentindeepshadow',0,{atkp:110,cr:41,cd:138}],
 anastasya:['thefirstgreatmagic','epochaladvent',0,{atkp:112,cr:51,cd:113}],
 odette:['azurelight','heartofthefurnace',0,{atkp:113,cr:55,cd:104}],
 alyosha:['favoniuslance','noblesseoblige',6,{atkp:73,er:72,cr:53,cd:90}],
 danica:['tidalshadow','tenacityofthemillelith',0,{atkp:115,cr:56,cd:90,er:52}],
 vesna:['beyondthechrysalis','scarletproof',0,{atkp:111,cr:40,cd:140}],
 qiqi:['sacrificialsword','tenacityofthemillelith',5],
 vodyanitsa:['prototypeamber','noblesseoblige',0,{em:95,hpp:95,atkp:12,er:68,cr:38,cd:78}],
 faruzan:['favoniuswarbow','noblesseoblige',6],
 luminecryo:['favoniussword','tenacityofthemillelith',6],
 aethercryo:['favoniussword','tenacityofthemillelith',6],
 zibai:['urakumisugiri','nightoftheskysunveiling',1,{atkp:0,defp:132,em:128,cr:40,cd:98}],
 columbina:['prototypeamber','silkenmoonsserenade',0,{atkp:0,hpp:103,er:55}],
 linnea:['favoniuswarbow','aubadeofmorningstarandmoon',0,{atkp:0,defp:130}],
 gorou:['favoniuswarbow','noblesseoblige',6,{atkp:0,er:98,defp:106,cd:50}],
 mavuika:['athousandblazingsuns','obsidiancodex',0,{em:235,el:46.6,atkp:16,cr:33,cd:144}],
 xilonen:['peakpatrolsong','scrolloftheheroofcindercity',0,{defp:145,atkp:0}],
 citlali:['starcallerswatch','tenacityofthemillelith',0,{em:630,atkp:0,cr:22,cd:50}],
 bennett:['aquilafavonia','noblesseoblige',6,{er:105}],
 xiangling:['thecatch','emblemofseveredfate',6,{er:74,el:46.6,atkp:25}],
 xingqiu:['sacrificialsword','emblemofseveredfate',6,{el:46.6,atkp:65,er:50}],
 sucrose:['thrillingtalesofdragonslayers','viridescentvenerer',6,{em:700,atkp:0,cr:12,cd:25}]
}
function build(k){
 const [w,a,c,extra]=gear[k]||[],ch=DB.c[k],wp=DB.w[w]?.weaponType===ch.weaponType?w:keys(DB.w).find(z=>DB.w[z].sim&&DB.w[z].weaponType===ch.weaponType&&DB.w[z].rarity==4)
 return {k,w:wp,a:a||'gladiatorsfinale',a2:'',c:c||0,r:1,l:k=='zibai'?95:90,wl:90,n:9,e:10,q:10,stat:{...Object.fromEntries(keys(labels).map(z=>[z,0])),hp:4780,atk:311,atkp:68,cr:51,cd:110,er:30,em:60,...extra}}
}
function preset(i){let [name,ids,str]=examples[i];return {name,party:ids.split(' ').map(build),rot:str.split(' ').map(v=>[+v[0],v[1],+v.slice(2)||1]),dur:22}}
const defaults=()=>({teams:[preset(0),preset(1)],trials:20,enemy:'',lvl:100,res:10,targets:1})
function maxLv(l,weapon=false){return [20,40,50,60,70,80,90,95,100].find(n=>n>l||l>=90&&l<=n)||100}
function config(t,s){
 let lines=['options iteration='+s.trials+' duration='+t.dur+';']
 const resist=s.enemy?rows(DB.e[s.enemy].s).filter(([k])=>types[k]).map(([k,v])=>k+'='+v).join(' '):'resist='+s.res/100
 for(let i=0;i<s.targets;i++)lines.push('target lvl='+s.lvl+' '+resist+' pos='+[0,-.75,.75][i]+',2;')
 for(let m of t.party){
 let {k,w,l,wl,c,r,n,e,q,a,a2,stat}=m
 let h=DB.c[k],wp=DB.w[w]
 if(!h?.sim||!wp?.sim||!DB.a[a]?.sim||a2&&!DB.a[a2]?.sim)throw Error('Chỉ có dữ liệu tra cứu. Cần chọn lại nhân vật hoặc trang bị.')
 if(h.weaponType!=wp.weaponType)throw Error('Vũ khí không phù hợp với '+h.name)
 lines.push(k+' char lvl='+l+'/'+(m.asc===l?l:maxLv(l))+' cons='+c+' talent='+[n,e,q].join(',')+';',k+' add weapon="'+w+'" refine='+r+' lvl='+wl+'/'+Math.min(m.wa===wl?wl:maxLv(wl),wp.s.promotion.at(-1).maxlevel)+';')
 if(a!='no_set')lines.push(k+' add set="'+a+'" count='+(a2?2:4)+';')
 if(a2&&a2!='two_only')lines.push(k+' add set="'+a2+'" count=2;')
 let ss=rows(stat).filter(([key,x])=>x>0).map(([key,x])=>({atkp:'atk%',hpp:'hp%',defp:'def%',phys:'phys%',el:(m.goblet||h.el)+'%'}[key]||key)+'='+(['hp','atk','def','em'].includes(key)?x:+(x/100).toFixed(6)))
 if(ss.length)lines.push(k+' add stats '+ss.join(' ')+';')
 }
 let first=t.rot.find(x=>x[1]!='W')
 if(!first)throw Error('Thêm ít nhất một đòn đánh vào vòng xoay.')
 lines.push('active '+t.party[first[0]].k+';')
 for(let [i,act,n] of t.rot){
 let k=t.party[i].k
 if(act=='W'){lines.push('wait('+Math.round(n*60)+');');continue}
 let cmd=commands[act]
 if(k=='vesna'&&act=='Q')cmd+='[hits='+n+']'
 else if(k=='sandrone'&&act=='C'&&n>1)cmd+='[frames='+n+']'
 else if(act=='N'&&n>1)cmd+=':'+n
 lines.push(k+' '+cmd+';')
 }
 lines.push('wait(7800);')
 return lines.join('\n')
}
