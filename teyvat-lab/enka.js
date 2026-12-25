// Teyvat Lab • Enka.Network public showcase. No login, cookies or account credentials.
const ENKA=__ENKA_MAP__
const ENKA_FIELDS={HP:'hp',HP_PERCENT:'hpp',ATTACK:'atk',ATTACK_PERCENT:'atkp',DEFENSE:'def',DEFENSE_PERCENT:'defp',CRITICAL:'cr',CRITICAL_HURT:'cd',CHARGE_EFFICIENCY:'er',ELEMENT_MASTERY:'em',HEAL_ADD:'heal',PHYSICAL_ADD_HURT:'phys'}
const ENKA_EL={ICE:'cryo',FIRE:'pyro',WATER:'hydro',WIND:'anemo',ROCK:'geo',ELEC:'electro',GRASS:'dendro'}
const ENKA_PIECES={EQUIP_BRACER:'Hoa',EQUIP_NECKLACE:'Lông',EQUIP_SHOES:'Đồng hồ',EQUIP_RING:'Ly',EQUIP_DRESS:'Mũ'}
Object.defineProperty(DB.a,'no_set',{value:{name:'Không có hiệu ứng bộ',sim:true,effect2Pc:'Chỉ tính chỉ số từng món.'}})
Object.defineProperty(DB.a,'two_only',{value:{name:'Chỉ kích hoạt 2 món',sim:true,effect2Pc:''}})
function enkaUID(str){
 const s=String(str??'').trim(),id=s.match(/^(?:(?:uid\s*[:：]?\s*)|(?:https:\/\/enka\.network\/(?:u|api\/uid)\/))?(\d{9,10})(?:\/?(?:[?#].*)?)?$/i)?.[1]
 return id&&!/^0/.test(id)?id:''
}
function enkaInt(n,lo,hi,field){
 if(!['number','string'].includes(typeof n)||!/^\d+$/.test(String(n))||!Number.isSafeInteger(+n)||+n<lo||+n>hi)throw Error('Kiểm tra '+field+' trong dữ liệu Enka.')
 return +n
}
function enkaAsc(l,p){
 if(p==null)return l===20?20:null
 const a=enkaInt(p,0,6,'đột phá')
 return [20,40,50,60,70,80,90][a]===l&&l<90?l:null
}
function enkaOne(x){
 const id=enkaInt(x?.avatarId,1,99999999,'mã nhân vật')
 const traveler=id==10000005||id==10000007
 const k=ENKA.avatars[traveler?id+'-'+enkaInt(x.skillDepotId,1,999,'hệ Lữ Hành'):id]
 const ch=DB.c[k]
 if(!ch?.sim)throw Error((ch?.name||'Nhân vật #'+id)+' chưa có mô hình sát thương.')
 const l=enkaInt(x.propMap?.[4001]?.val??x.propMap?.[4001]?.ival,1,100,'cấp nhân vật')
 const c=enkaInt(x.talentIdList?.length??0,0,6,'cung mệnh')
 const [n,e,q]=ENKA.talents[k].map(i=>enkaInt(x.skillLevelMap?.[i],1,10,'thiên phú gốc'))
 if(!Array.isArray(x.equipList))throw Error('Hồ sơ thiếu trang bị.')
 const weapon=x.equipList.find(p=>p.weapon)
 const w=ENKA.weapons[enkaInt(weapon?.itemId,1,999999,'vũ khí')],wp=DB.w[w]
 if(!wp?.sim||wp.weaponType!==ch.weaponType)throw Error('Vũ khí chưa được hỗ trợ.')
 const wl=enkaInt(weapon.weapon.level,1,wp.s.promotion.at(-1).maxlevel,'cấp vũ khí')
 const r=1+enkaInt(Object.values(weapon.weapon.affixMap||{})[0]??0,0,4,'tinh luyện')
 const stat=Object.fromEntries(keys(labels).map(key=>[key,0])),counts=new Map(),pieces=[],warnings=[]
 const m={k,l,c,n,e,q,w,wl,r,stat,a:'no_set',a2:''}
 const asc=enkaAsc(l,x.propMap?.[1002]?.val??x.propMap?.[1002]?.ival),wa=enkaAsc(wl,weapon.weapon.promoteLevel)
 if(asc)m.asc=asc
 if(wa)m.wa=wa
 const used=new Set()
 for(const p of x.equipList){
  if(!p.reliquary&&p.flat?.itemType!=='ITEM_RELIQUARY')continue
  const f=p.flat||{},slot=f.equipType
  if(!Object.hasOwn(ENKA_PIECES,slot)||used.has(slot))throw Error('Vị trí TDV trùng hoặc thiếu.')
  used.add(slot)
  const sid=f.setId||String(f.icon||'').match(/^UI_RelicIcon_(\d+)_/)?.[1]
  const set=ENKA.sets[sid]||ENKA.hashes[f.setNameTextMapHash]
  if(typeof set!=='string'||!Object.hasOwn(DB.a,set))throw Error('Bộ TDV chưa được nhận diện.')
  counts.set(set,(counts.get(set)||0)+1)
  const notes=[]
  const addLine=line=>{
   const prop=String(line?.mainPropId??line?.appendPropId).replace(/^FIGHT_PROP_/,'')
   const ele=ENKA_EL[prop.match(/^([A-Z]+)_ADD_HURT$/)?.[1]]
   const key=ele?'el':ENKA_FIELDS[prop],num=Number(line?.statValue??line?.propValue)
   if(!Object.hasOwn(labels,key)||!Number.isFinite(num)||num<0||num>10000)throw Error('Dữ liệu dòng TDV chưa hợp lệ.')
   if(ele&&ele!==ch.el){m.goblet=ele;warnings.push('Ly '+types[ele]+' khác hệ nhân vật.')}
   stat[key]=Math.round((stat[key]+num)*10000)/10000
   notes.push([ele?'ST '+types[ele]+' %':labels[key],num])
  }
  addLine(f.reliquaryMainstat)
  const rollIds=Array.isArray(p.reliquary?.appendPropIdList)&&p.reliquary.appendPropIdList.length?p.reliquary.appendPropIdList:null
  if(rollIds&&ENKA.affixes&&rollIds.every(id=>Object.hasOwn(ENKA.affixes,id))){
   const pieceSubs=new Map()
   for(const id of rollIds){
    const [key,val]=ENKA.affixes[id]
    pieceSubs.set(key,(pieceSubs.get(key)||0)+val)
   }
   for(const [key,val] of pieceSubs){
    stat[key]=Math.round((stat[key]+val)*10000)/10000
    notes.push([labels[key],Math.round(val*100)/100])
   }
  }else for(const line of f.reliquarySubstats||[])addLine(line)
  pieces.push({slot:ENKA_PIECES[slot],set,notes})
 }
 if(pieces.length<5)warnings.push('Đang đeo '+pieces.length+'/5 món TDV.')
 const active=[...counts].filter(([s,count])=>count>=2)
 if(active.some(([s])=>!DB.a[s].sim))throw Error('Hiệu ứng bộ chưa hỗ trợ mô phỏng.')
 if(active.length){m.a=active[0][0];if(active[0][1]<4)m.a2=active[1]?.[0]||'two_only'}
 if(!active.length)warnings.push('Chưa kích hoạt bộ TDV.')
 if(expIds.includes(k))warnings.push('Mô hình sát thương thử nghiệm.')
 return {m,pieces,warnings}
}
function enkaParse(d,expected=''){
 const uid=enkaUID(d?.uid)
 if(expected&&uid&&uid!==expected)throw Error('UID trả về khác UID yêu cầu.')
 if(!Array.isArray(d?.avatarInfoList)||!d.avatarInfoList.length)throw Error('Không có trang bị công khai. Hãy trưng bày nhân vật và bật hiển thị chi tiết trong hồ sơ Genshin, rồi thử lại sau khi Enka cập nhật.')
 const builds=[],errors=[],seen=new Set()
 for(const item of d.avatarInfoList.slice(0,32)){
  try{
   const o=enkaOne(item)
   if(!seen.has(o.m.k)){builds.push(o);seen.add(o.m.k)}
  }catch(err){
   const tid=(item?.avatarId==10000005||item?.avatarId==10000007)&&item?.skillDepotId?item.avatarId+'-'+item.skillDepotId:item?.avatarId
   const h=DB.c[ENKA.avatars[tid]]
   errors.push((h&&!err.message.startsWith(h.name)?h.name+' · ':'')+err.message.slice(0,140))
  }
 }
 return {uid:uid||expected,at:Date.now(),ttl:Math.ceil(cap(d.ttl??60,1,3600)),builds,errors}
}

const ekKey='teyvat.enka.v1'
const ekBridge='https://teyvat-lab-import-k9f3.nobleigloo32.chatgpt.site'
const ekHome='https://lotankhanh.github.io/MyApp/teyvat-lab/'
const ekName=k=>DB.c[k].name
const ekIdentity=k=>/^(lumine|aether)/.test(k)?'traveler':k
const ekSamePage=()=>typeof location!=='undefined'&&location.origin+location.pathname.replace(/index\.html$/,'')===ekHome
let ekRetryAt=0,ekRecord=null,ekUndo=null,ekSlot=-1,ekChoices=[],ekSeq=0,ekRequest=null,ekTimer
function ekCancelFetch(){
 ++ekSeq;ekRequest?.abort();ekRequest=null
}
function enkaStop(){
 clearInterval(ekTimer);ekCancelFetch()
}
function enkaUndoable(){
 return ekUndo&&side===ekUndo.side&&JSON.stringify(pp())===ekUndo.after
}
function enkaUndoBar(){
 return enkaUndoable()?'<div class="between ekback"><span>Đã nhập '+ekUndo.count+' build · Đội '+(side?'B':'A')+'</span>'+btn('enkaUndo','Hoàn tác','soft')+'</div>':''
}
function ekMessage(s,fail=false){
 let el=$('#ekMsg')
 if(!el)return
 el.className='eknotice'+(fail?' red':'');el.textContent=s
 if(fail)modal.scrollTop=0
}
function ekWait(uid){
 const until=uid&&uid===ekRecord?.uid?ekRecord.at+ekRecord.ttl*1000:0
 return Math.max(0,Math.ceil((Math.max(ekRetryAt,until)-Date.now())/1000))
}
function ekActions(){
 let field=$('#ekUID');if(!field)return
 const uid=enkaUID(field.value),a=$('#ekLink'),go=$('[data-go="enkaGet"]'),wait=ekWait(uid)
 a.hidden=!uid
 if(uid)a.href='https://enka.network/api/uid/'+uid+'/'
 else a.removeAttribute('href')
 go.textContent=ekRequest?'Đang lấy…':wait?'Đợi '+wait+'s':uid&&uid===ekRecord?.uid?'Đồng bộ':'Lấy dữ liệu'
 go.disabled=!!(ekRequest||wait)
}
function enkaOpen(slot=-1){
 enkaStop();ekSlot=slot
 const remote=ekBridge&&ekSamePage()
 const heading=slot<0?'Đội '+(side?'B':'A'):'Ô '+(slot+1)+' · '+esc(ekName(pp().party[slot].k))
 show('Nhập UID',`<div class="enka" id="enkaFlow">
 <div><div class="between"><label for="ekUID">UID Genshin</label><span class="tag good">${heading}</span></div>
 <div class="ekrow"><input id="ekUID" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="go" placeholder="9–10 chữ số" maxlength="150" value="${esc(ekRecord?.uid||'')}">${btn('enkaGet','Lấy dữ liệu','prim')}</div></div>
 <div id="ekMsg" role="status" aria-live="polite" class="eknotice"></div>
 <details id="ekManual"><summary>Dán dữ liệu hoặc chọn tệp JSON</summary>
 <p class="muted space">Nhập UID ở trên rồi mở dữ liệu Enka. Sao chép toàn bộ nội dung và dán vào đây, hoặc chọn tệp đã lưu.</p>
 <a class="eklink space" target="_blank" rel="noreferrer noopener" id="ekLink" hidden>Mở dữ liệu Enka ↗</a>
 <textarea class="ekarea" id="ekRaw" aria-label="Dữ liệu JSON từ Enka" placeholder="Dán JSON của Enka…" maxlength="2000000" spellcheck="false"></textarea>
 <div class="ekrow">${btn('enkaPaste','Đọc JSON','on wide')}${btn('enkaFile','Chọn tệp','wide')}</div></details>
 <div id="ekList"></div></div>`,'<div id="ekApply" class="ekfoot"></div>',slot>=0?'editback':'')
 ekMessage('Trong Genshin, đưa nhân vật vào mục Trưng bày và bật hiển thị chi tiết. '+(remote?'Chỉ cần UID. Bạn sẽ xem được build trước khi thay đổi đội.':'Nếu trình duyệt chặn Enka, hãy dùng tệp hoặc dán JSON.'))
 $('#ekUID').oninput=()=>{
  ekCancelFetch();ekMessage('');ekActions()
  if(ekRecord)ekShow()
 }
 $('#ekUID').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();enkaGet()}}
 ekActions();ekTimer=setInterval(ekActions,1000)
 ekShow()
}
function ekTotals(b){
 const lines=b.pieces.map(p=>'<div class="space"><b>'+esc(p.slot)+'</b> · '+esc(DB.a[p.set].name)+'<small>'+p.notes.map(([k,v])=>esc(k)+' '+fmt(v,2)).join(' · ')+'</small></div>').join('')
 return '<details class="space"><summary>'+b.pieces.length+'/5 TDV · Xem chỉ số đã cộng</summary><div class="split space">'+rows(b.m.stat).filter(([,v])=>v).map(([k,v])=>cell(esc(labels[k]),fmt(v,2))).join('')+'</div>'+lines+'</details>'
}
function ekShow(){
 const host=$('#ekList');if(!host)return
 const d=ekRecord,raw=$('#ekUID').value.trim()
 const ready=d&&(raw?!!d.uid&&enkaUID(raw)===d.uid:!d.uid)
 host.hidden=!ready;host.innerHTML='';ekChoices=[]
 if(ready){
  const party=pp().party
  ekChoices=d.builds.map(({m})=>{
   const i=party.findIndex(h=>h.k===m.k)
   return ekSlot<0||i===ekSlot?i:-1
  })
  const time=new Date(d.at).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
  const list=d.builds.map((b,j)=>{
   const m=b.m
   let info=esc(DB.a[m.a].name)+(m.a2?(m.a2==='two_only'?' · 2 món':' + '+esc(DB.a[m.a2].name)):m.a==='no_set'?'':' · 4 món')
   let label=esc(ekName(m.k))
   let choose=ekSlot<0?'<select data-ek="'+j+'" aria-label="Vị trí của '+label+'"><option value="-1">Bỏ qua</option>'+party.map((h,i)=>'<option value="'+i+'" '+(ekChoices[j]===i?'selected':'')+'>Ô '+(i+1)+' · '+esc(ekName(h.k))+'</option>').join('')+'</select>':btn('enkaPick:'+j,'Chọn ô '+(ekSlot+1),'wide')
   return '<article class="ekbox" id="ekCard'+j+'"><div class="ekrow">'+img(m.k,48)+'<div class="ekinfo"><b>'+label+'</b> · C'+m.c+'<small>Cấp '+m.l+' · Thiên phú '+[m.n,m.e,m.q].join(' / ')+'</small><small>'+esc(DB.w[m.w].name)+' · '+m.wl+' R'+m.r+'</small><small>'+info+'</small></div></div>'+choose+b.warnings.map(x=>'<div class="eknotice gold">'+esc(x)+'</div>').join('')+ekTotals(b)+'</article>'
  })
  host.innerHTML='<div class="between"><h3>'+d.builds.length+' nhân vật</h3>'+btn('enkaForget','Quên hồ sơ','soft')+'</div><small>'+(d.uid?'UID '+esc(d.uid)+' · ':'')+esc(time)+' · Lưu trên thiết bị</small><p class="muted space">'+(ekSlot<0?'Đã chọn sẵn các nhân vật trùng tên trong đội. Đổi ô bên dưới để thay người.':'Chọn một nhân vật rồi bấm Áp dụng.')+'</p>'+list.join('')+(d.errors.length?'<details class="space"><summary>Đã bỏ qua '+d.errors.length+' nhân vật</summary>'+d.errors.map(e=>'<p class="eknotice">'+esc(e)+'</p>').join('')+'</details>':'')
  host.querySelectorAll('[data-ek]').forEach(el=>el.onchange=()=>ekSelect(+el.dataset.ek,+el.value))
 }
 ekReview()
}
function ekSelect(j,i){
 if(!ekRecord?.builds[j]||!Number.isInteger(i)||i< -1||i>3)return
 ekChoices=ekChoices.map((old,a)=>a===j?i:old===i?-1:old)
 ekReview()
}
// The simulation uses distinct commands for aimed shots and melee charges.
// Apply conversions only to newly assigned characters and preview every substitution.
const ekNoCharge=new Set('aino beidou chongyun dehya diluc dori eula freminet gaming kaveh navia razor sayu xinyan linnea'.split(' '))
const ekNoHold=new Set('aloy aratakiitto beidou dahlia dori emilie escoffier fischl jahoda kamisatoayato klee lauma nilou ningguang ororon rosaria sandrone tighnari xiangling yelan yumemizukimizuki aethergeo aetherelectro aethercryo luminegeo lumineelectro luminecryo'.split(' '))
function ekAdaptRotation(source,party,changed){
 const rot=[],notes=new Set()
 for(const step of source){
  const [i,a,n]=step
  if(!changed.has(i)||a==='W'||a==='N'){rot.push([...step]);continue}
  const k=party[i].k
  if(a==='H'){
   const act=ekNoHold.has(k)?'E':'H'
   rot.push([i,act,1])
   if(act!==a)notes.add(ekName(k)+' · '+tnames[a]+' → '+tnames[act].toLowerCase())
   continue
  }
  if(!['C','A'].includes(a)){rot.push([i,a,a==='Q'&&k==='vesna'?3:1]);continue}
  const weapon=DB.c[k].weaponType
  const last=rot.at(-1),hasNormal=last?.[0]===i&&last[1]==='N'
  const bow=weapon==='WEAPON_BOW'&&k!=='anastasya'
  let action=ekNoCharge.has(k)?'N':bow?'A':'C'
  if(k==='tartaglia'&&a==='C'&&hasNormal)action='C'
  const prep=action==='C'&&!hasNormal&&(
    (['WEAPON_SWORD_ONE_HAND','WEAPON_POLE'].includes(weapon)&&!['furina','skirk','arlecchino'].includes(k))
    ||['prune','shikanoinheizou','wriothesley'].includes(k))
  if(prep)rot.push([i,'N',1])
  rot.push([i,action,1])
  if(action!==a||prep)notes.add(ekName(k)+' · '+tnames[a]+' → '+(prep?'Đánh thường + ':'')+tnames[action].toLowerCase())
 }
 return {rot,changes:[...notes]}
}
function ekPreview(){
 const party=pp().party.slice(),changed=new Set()
 let count=0
 ekChoices.forEach((i,j)=>{
  if(i<0)return
  const m=ekRecord.builds[j].m
  if(party[i].k!==m.k)changed.add(i)
  party[i]=m;count++
 })
 return {party,changed,count,...ekAdaptRotation(pp().rot,party,changed),dupe:new Set(party.map(m=>ekIdentity(m.k))).size!==4}
}
function ekReview(){
 const box=$('#ekApply')
 if(!box)return
 box.parentElement.hidden=!ekChoices.length
 if(!ekChoices.length){box.innerHTML='';return}
 const {party,changed,count,dupe,rot,changes}=ekPreview()
 ekChoices.forEach((i,j)=>{
  let card=$('#ekCard'+j),opt=card.querySelector('select')
  card.classList.toggle('picked',i>=0)
  if(opt){for(const o of opt.options)if(+o.value===i&&!o.selected)o.selected=true}
  else {const b=card.querySelector('button');b.classList.toggle('on',i>=0);b.textContent=i>=0?'✓ Đã chọn · Bỏ chọn':'Chọn ô '+(ekSlot+1)}
 })
 const hint=dupe?'Trùng nhân vật. Hãy chọn lại vị trí.':rot.length>120?'Vòng xoay sau khi đổi người vượt 120 bước. Hãy rút ngắn chuỗi.':changes.length?changes.join(' / '):changed.size?'Giữ vòng xoay hiện tại. Kiểm tra lại sau khi đổi người.':count?'Giữ nguyên vòng xoay và đội '+(side?'A':'B')+'.':'Chọn vị trí bên dưới nhân vật cần nhập.'
 box.innerHTML='<div class="ekslot">'+party.map((m,i)=>'<div class="'+(ekChoices.includes(i)?'changed':'')+'">'+img(m.k,32)+'<small>'+esc(ekName(m.k).split(' ').at(-1))+'</small></div>').join('')+'</div><div role="status" class="'+(dupe||rot.length>120?'eknotice red':changes.length?'eknotice gold':'muted')+'">'+esc(hint)+'</div>'+btn('enkaApply',count?'Áp dụng '+count+' build vào đội '+(side?'B':'A'):'Chưa chọn nhân vật','prim wide')
 box.querySelector('button').disabled=!count||dupe||rot.length>120
}
function ekApply(){
 const {party,changed,count,dupe,rot,changes}=ekPreview()
 if(!count||dupe||rot.length>120)return
 try{
  let t=clone(pp());t.party=party
  if(changed.size){
   t.name=ekName(party[0].k)+' · tùy chỉnh'
   t.rot=rot
  }
  let result=validTeam(t)
  ekUndo={side,count,before:clone(pp()),after:JSON.stringify(result)}
  state.teams[side]=result;page='team';enkaStop();change()
  toast(persist?'Đã nhập '+count+' build. Bấm mô phỏng để tính DPS.':'Đã nhập trong phiên. Hãy xuất đội để lưu lại.')
 }catch(e){ekMessage(e.message,true)}
}
function ekDecode(text){
 if(typeof text!=='string'||text.length>2000000)throw Error('Dữ liệu quá lớn. Giới hạn 2 MB.')
 try{return JSON.parse(text.replace(/^\uFEFF/,'').trim())}
 catch{throw Error('Cần toàn bộ JSON từ Enka. Kiểm tra xem bạn đã sao chép đủ chưa.')}
}
function ekReceive(raw,expected=''){
 const profile=enkaParse(raw,expected)
 if(!profile.builds.length)throw Error(profile.errors.slice(0,4).join(' · ')||'Chưa có nhân vật được hỗ trợ.')
 ekCancelFetch();ekRecord=profile
 let stored=false
 try{localStorage.setItem(ekKey,JSON.stringify(profile));stored=true}catch{}
 $('#ekUID').value=profile.uid
 $('#ekManual').open=false;$('#ekRaw').value=''
 ekMessage('Đã cộng dòng chính và phụ của từng món TDV. '+(stored?'Có thể dùng lại hồ sơ này khi ngoại tuyến.':'Hồ sơ chỉ lưu trong phiên này.'))
 ekActions();ekShow();modal.scrollTop=0
}
async function enkaGet(){
 if(ekRequest)return
 const uid=enkaUID($('#ekUID').value)
 if(!uid){ekMessage('Nhập UID gồm 9 hoặc 10 chữ số, hoặc dán liên kết hồ sơ Enka.',true);$('#ekUID').focus();return}
 if(ekRetryAt>Date.now()){ekMessage('Vui lòng chờ hết thời gian giới hạn rồi thử lại.',true);return}
 if(ekWait(uid)){ekMessage('Đang dùng dữ liệu mới nhất. Bạn có thể chọn nhân vật ngay.');return}
 if(typeof navigator!=='undefined'&&navigator.onLine===false){ekMessage('Bạn đang ngoại tuyến. Chọn nhân vật đã lưu hoặc mở tệp JSON.',true);return}
 const remote=ekSamePage()
 const token=++ekSeq,controller=ekRequest=new AbortController(),timer=setTimeout(()=>controller.abort(),20000)
 $('#ekUID').blur()
 ekActions();ekMessage('Đang lấy nhân vật và trang bị từ Enka…')
 try{
  const endpoint=remote?ekBridge+'/api/showcase':'https://enka.network/api/uid/'+uid+'/'
  const init={credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal}
  if(remote){init.method='POST';init.body=uid}
  const r=await fetch(endpoint,init)
  if(token!==ekSeq)return
  if(r.status===429){
   const retry=Math.ceil(cap(Number(r.headers.get('Retry-After'))||60,1,3600))
   ekRetryAt=Date.now()+retry*1000
   throw Error('Đã đến giới hạn truy vấn. Chờ bộ đếm kết thúc hoặc dùng hồ sơ đã lưu.')
  }
  if(!r.ok)throw Error(({400:'UID chưa đúng.',404:'Không tìm thấy UID này trên Enka.',424:'Máy chủ Genshin đang bảo trì.',503:'Dịch vụ đang bận. Hãy thử lại sau ít phút.'})[r.status]||'Enka tạm thời không phản hồi. Vui lòng thử lại sau.')
  const text=await r.text()
  if(ekSeq!==token||enkaUID($('#ekUID').value)!==uid)return
  const data=ekDecode(text)
  if(remote&&enkaUID(data.uid)!==uid)throw Error('UID trả về không khớp. Vui lòng thử lại.')
  ekReceive(data,uid)
 }catch(e){
  if(ekSeq===token){
   const offline=e.name==='TypeError'||controller.signal.aborted
   if(offline)$('#ekManual').open=true
   ekMessage(offline?'Chưa kết nối được Enka. Thử lại hoặc mở dữ liệu bên dưới, sao chép rồi dán vào đây.':e.message,true)
  }
 }finally{clearTimeout(timer);if(ekSeq===token){ekRequest=null;ekActions()}}
}
function enkaCommand(op,x){
 try{
  switch(op){
   case 'enka':enkaOpen();break
   case 'enkaslot':readMember();enkaOpen(editing);break
   case 'enkaUndo':if(enkaUndoable()){state.teams[side]=ekUndo.before;ekUndo=null;change();toast('Đã khôi phục đội hình.')};break
   case 'enkaPick':ekSelect(+x,ekChoices[+x]<0?ekSlot:-1);break
   case 'enkaApply':ekApply();break
   case 'enkaGet':enkaGet();break
   case 'enkaPaste':ekReceive(ekDecode($('#ekRaw').value));break
   case 'enkaFile':$('#enkaFile').click();break
   case 'enkaForget':
    try{localStorage.removeItem(ekKey)}catch{}
    ekRecord=null;enkaOpen(ekSlot);ekMessage('Đã quên hồ sơ Enka. Các đội đã áp dụng vẫn được giữ.');break
  }
 }catch(e){ekMessage(e.message,true)}
}
function enkaBoot(){
 try{
  const p=JSON.parse(localStorage.getItem(ekKey))
  if(p&&Array.isArray(p.builds)&&p.builds.length>0&&p.builds.length<=32&&Array.isArray(p.errors)&&p.builds.every(({m,pieces,warnings})=>DB.c[m.k]?.sim&&DB.w[m.w]?.sim&&DB.a[m.a]?.sim&&(!m.a2||DB.a[m.a2]?.sim)&&Array.isArray(warnings)&&Array.isArray(pieces)&&pieces.every(z=>DB.a[z.set]&&Array.isArray(z.notes)))){
   p.uid=enkaUID(p.uid);p.ttl=cap(p.ttl,1,3600);p.at=cap(p.at,0,Date.now())
   ekRecord=p
  }
 }catch{}
 $('#enkaFile').onchange=async ev=>{
  const f=ev.target.files[0],token=ekSeq
  if(!f)return
  try{
   if(f.size>2000000)throw Error('Hãy chọn tệp JSON tối đa 2 MB.')
   const txt=await f.text()
   if(token===ekSeq)ekReceive(ekDecode(txt))
  }catch(e){if(token===ekSeq)ekMessage(e.message,true)}
  finally{ev.target.value=''}
 }
 if(typeof location==='undefined')return
 // A deep link only opens the dialog. Lookup and team changes require a tap.
 const start=location.hash?.match(/^#import(?:=([1-9][0-9]{8,9}))?$/)
 if(!start)return
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 enkaOpen()
 if(start[1]){$('#ekUID').value=start[1];ekActions();ekShow()}
}
