const fs=require('fs'),A=require('assert'),{parseHTML}=require('linkedom')
const file=fs.readFileSync('index.html','utf8')
const scripts=[...file.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(([a,b])=>b)
const {document,window}=parseHTML(file.replace(scripts[3],''))
const box=document.getElementById('modal')
box.showModal=()=>box.open=true;box.close=()=>box.open=false;window.scrollTo=()=>{}
const storage=()=>{let map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}}
const localStorage=storage(),sessionStorage=storage()
let fetch
const location={hash:'',origin:'',pathname:'',assign(url){this.target=url}}
const history={replaceState(){location.hash=''}}
const press=x=>{const el=document.querySelector('[data-go="'+x+'"]');A(el,x);el.click()}
const demo=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):null
eval(scripts.at(-1)+'\n;('+checks.toString()+')()')
async function checks(){
 const uid='123456789'
 const sample={uid,ttl:45,avatarInfoList:[{avatarId:10000021,propMap:{4001:{val:'80'},1002:{val:'5'}},skillLevelMap:{10041:8,10032:7,10017:6},talentIdList:[1,2,3],proudSkillExtraLevelMap:{1:3},
 equipList:[{itemId:15401,weapon:{level:80,promoteLevel:5,affixMap:{115401:3}}},...Object.keys(ENKA_PIECES).map((equipType,i)=>({flat:{itemType:'ITEM_RELIQUARY',equipType,icon:'UI_RelicIcon_'+[15008,15008,15007,15007,15006][i]+'_4',reliquaryMainstat:{mainPropId:'FIGHT_PROP_'+['HP','ATTACK','ATTACK_PERCENT','ICE_ADD_HURT','CRITICAL'][i],statValue:[4780,311,46.6,46.6,31.1][i]},reliquarySubstats:[{appendPropId:'FIGHT_PROP_CRITICAL_HURT',statValue:7.8}]}}))]}]}
 A.equal(enkaUID('https://enka.network/u/'+uid+'/'),uid)
 A.equal(enkaUID('UID: '+uid),uid);A.equal(enkaUID('1234567890'),'1234567890')
 for(const bad of ['000000000','1234567','x'+uid,'../../','<img>'])A(!enkaUID(bad))
 A.throws(()=>enkaParse({}));A.throws(()=>enkaParse(sample,'987654321'));A.throws(()=>ekDecode('{'))
 const rec=enkaParse(sample);A.equal(rec.builds.length,1,rec.errors.join(','))
 const m=rec.builds[0].m;A.equal(m.k,'amber');A.equal(m.l,80);A.equal(m.asc,80);A.equal(m.wa,80);A.equal(m.c,3);A.equal(m.r,4)
 A.deepEqual([m.n,m.e,m.q],[8,7,6]);A.equal(m.stat.cd,39);A.equal(m.stat.el,46.6);A.equal(m.goblet,'cryo');A.equal(m.stat.atk,311);A.equal(m.stat.hp,4780)
 A.equal(m.a,ENKA.sets[15008]);A.equal(m.a2,ENKA.sets[15007])
 const unsupported=clone(sample);unsupported.avatarInfoList[0].avatarId=99999999;A.equal(enkaParse(unsupported).errors.length,1)
 let bare=clone(sample);bare.avatarInfoList[0].equipList.length=1;A.equal(enkaParse(bare).builds[0].m.a,'no_set')
 const half=clone(sample);half.avatarInfoList[0].equipList.length=3;A.equal(enkaParse(half).builds[0].m.a2,'two_only')
 const exact=clone(sample)
 exact.avatarInfoList[0].equipList[1].reliquary={appendPropIdList:[501033,501033,501033,501032,501032,501032,501244,501243,501241]}
 exact.avatarInfoList[0].equipList[1].flat.reliquarySubstats=[{appendPropId:'FIGHT_PROP_HP_PERCENT',statValue:29.8},{appendPropId:'FIGHT_PROP_ELEMENT_MASTERY',statValue:60}]
 const ex=enkaParse(exact).builds[0]
 A.equal(ex.m.stat.hpp,29.73);A.equal(ex.m.stat.em,60.61)
 A.deepEqual(ex.pieces[0].notes.slice(1),[[labels.hpp,29.73],[labels.em,60.61]])
 const fallback=clone(exact)
 fallback.avatarInfoList[0].equipList[1].reliquary.appendPropIdList.push(999999)
 const fb=enkaParse(fallback).builds[0]
 A.equal(fb.m.stat.hpp,29.8);A.equal(fb.m.stat.em,60)
 const lv20=clone(sample)
 delete lv20.avatarInfoList[0].propMap[1002];lv20.avatarInfoList[0].propMap[4001]={val:'20'}
 delete lv20.avatarInfoList[0].equipList[0].weapon.promoteLevel;lv20.avatarInfoList[0].equipList[0].weapon.level=20
 const m20=enkaParse(lv20).builds[0].m
 A.equal(m20.asc,20);A.equal(m20.wa,20)
 const cfg20=config({party:[m20],rot:[[0,'N',1]],dur:20},state)
 A.equal((cfg20.match(/lvl=20\/20/g)||[]).length,2)
 const trav=clone(sample)
 trav.avatarInfoList[0].avatarId=10000007;trav.avatarInfoList[0].skillDepotId=705
 const travErr=enkaParse(trav).errors
 A.equal(travErr.length,1);A(travErr[0].startsWith('Lumine · Băng · '),travErr[0])
 const orig=clone(pp());press('enka')
 const convert=(hero,action='C')=>ekAdaptRotation([[0,action,90],[0,'W',.4],[1,'Q',3]],[{k:hero}],new Set([0]))
 A.deepEqual(convert('ganyu').rot,[[0,'A',1],[0,'W',.4],[1,'Q',3]])
 A.deepEqual(convert('anastasya','A').rot[0],[0,'C',1])
 A.deepEqual(convert('linnea').rot[0],[0,'N',1])
 A.deepEqual(convert('bennett').rot.slice(0,2),[[0,'N',1],[0,'C',1]])
 for(const hero of ['fischl','sandrone','luminecryo']){
  const res=convert(hero,'H')
  A.deepEqual(res.rot[0],[0,'E',1])
  A(res.changes.some(s=>s.includes('Giữ E → kỹ năng')),hero)
 }
 A.deepEqual(convert('anastasya','H').rot[0],[0,'H',1])
 A.equal(convert('anastasya','H').changes.length,0)
 A.deepEqual(convert('vesna','Q').rot[0],[0,'Q',3])
 A.deepEqual(ekAdaptRotation([[0,'N',2],[0,'C',1]],[{k:'bennett'}],new Set([0])).rot,[[0,'N',2],[0,'C',1]])
 A.deepEqual(ekAdaptRotation(orig.rot,orig.party,new Set()).rot,orig.rot)

 $('#ekRaw').value=JSON.stringify(sample);press('enkaPaste');A.equal(ekChoices.length,1);A.equal(ekChoices[0],-1)
 A(ekWait(uid)>0);A($('#ekApply button').disabled)
 let opt=$('[data-ek="0"]');opt.options[2].selected=true;opt.onchange()
 A.equal(ekChoices[0],1);A.deepEqual(pp(),orig);press('enkaApply')
 A.equal(pp().party[1].k,'amber');A(config(pp(),state).includes('cryo%=0.466'));A(config(pp(),state).includes('lvl=80/80'));A.deepEqual(pp(),validTeam(pp()))
 press('enka');A.deepEqual(ekChoices,[1]);ekSelect(0,2);A($('#ekApply button').disabled)
 press('close');press('enkaUndo');A.deepEqual(pp(),orig)
 press('edit:2');press('enkaslot');press('enkaPick:0');press('enkaApply');A.equal(pp().party[2].stat.cd,39)
 press('edit:2');A.equal(val('goblet'),'cryo');press('editok');A.equal(pp().party[2].stat.cd,39)
 press('enka');ekReceive(bare);press('enkaApply');A(!config(pp(),state).includes('amber add set='))
 press('edit:2');press('editok');A.equal(pp().party[2].a,'no_set')
 press('enka');ekReceive(half);press('enkaApply');A.equal((config(pp(),state).match(/amber add set=/g)||[]).length,1)
 press('enka');press('enkaForget');A(!ekRecord);A(!localStorage.getItem(ekKey));press('close')
 state.teams[side]=clone(orig);ekUndo=null;render()
 const url=new URL(ekHome);location.origin=url.origin;location.pathname=url.pathname
 location.hash='#import';enkaBoot();A.equal(location.hash,'');A(box.open);press('close')
 press('edit:3');press('enkaslot');$('#ekUID').value=uid
 const requests=[]
 fetch=async(url,init)=>{requests.push({url,init});return Response.json(sample)}
 await Promise.all([enkaGet(),enkaGet()])
 A.equal(requests.length,1);A.equal(requests[0].url,ekBridge+'/api/showcase')
 A.equal(requests[0].init.credentials,'omit');A.equal(requests[0].init.method,'POST')
 A.equal(requests[0].init.body,uid);A(!location.target);A.equal(ekSlot,3);A(ekRecord)
 A.deepEqual(pp(),orig);press('enkaPick:0');press('enkaApply');A.equal(pp().party[3].k,'amber')
 press('enkaUndo');A.deepEqual(pp(),orig)
 press('enka');press('enkaForget');$('#ekUID').value=uid
 fetch=async()=>Response.json({...sample,uid:'987654321'})
 await enkaGet();A(!ekRecord);A($('#ekMsg').textContent.includes('khớp'))
 let finish
 fetch=()=>new Promise(res=>{finish=res})
 let inflight=enkaGet();$('#ekUID').value='987654321';$('#ekUID').oninput()
 finish(Response.json(sample));await inflight;A(!ekRecord)
 fetch=async()=>new Response(null,{status:429,headers:{'Retry-After':'17'}})
 await enkaGet();A(ekWait(uid)>0&&ekWait(uid)<=17);A($('[data-go="enkaGet"]').disabled)
 ekRetryAt=0;press('close')
 if(demo){
  press('enka');$('#ekUID').value=String(demo.uid);fetch=async()=>Response.json(demo);await enkaGet();A(ekRecord.builds.length>=4,ekRecord.errors.join(','))
  const testParty=['ganyu','bennett','xingqiu','amber']
  const order=testParty.map(k=>ekRecord.builds.findIndex(b=>b.m.k===k))
  const hasGanyuTeam=order.every(i=>i>=0)
  for(let j=0;j<4;j++)ekSelect(hasGanyuTeam?order[j]:j,j)
  if(hasGanyuTeam)A($('#ekApply').textContent.includes('ngắm bắn'))

  press('enkaApply');A.deepEqual(validTeam(pp()),pp())
  if(hasGanyuTeam){A.equal(pp().rot.filter(s=>s[1]==='A').length,3);A(!pp().rot.some(s=>s[1]==='C'))}
  console.log('Demo',pp().party.map(m=>m.k+' '+m.stat.cr+'%'))
 }
 clearTimeout(toastId);enkaStop();console.log('Enka UI, storage, public fetch, cancellation, rate limit and import checks passed')
}
