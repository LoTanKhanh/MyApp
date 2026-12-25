const $=s=>document.querySelector(s),topEl=$('#top'),screenEl=$('#screen'),modal=$('#modal')
const path={team:'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7.5a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0M16 4a3.5 3.5 0 0 1 0 7m1 4a5 5 0 0 1 5 5',vs:'M3 6h17l-4-4m5 16H4l4 4M10 11H4m16 2h-6',lib:'M12 6C10 4 5 3 2 4v15c3-1 8 0 10 2 2-2 7-3 10-2V4c-3-1-8 0-10 2v15',save:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z',plus:'M12 5v14M5 12h14',close:'M6 6l12 12M6 18 18 6',down:'M6 9l6 6 6-6',right:'m9 6 6 6-6 6',back:'M20 12H4m7-7-7 7 7 7',play:'M6 4l14 8-14 8Z',info:'M12 11v5m0-9v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z',bars:'M5 20v-6m7 6V4m7 16V9',gear:'M3 7h4m4 0h10M3 17h11m4 0h3M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',edit:'M14 5l5 5M4 20l5-1L21 7l-4-4L5 15Z',copy:'M9 9h12v12H9zM4 16H3V3h13v2',trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 5v5m4-5v5',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',timer:'M19 14a7 7 0 1 1-14 0 7 7 0 1 1 14 0M9 3h6m-3 7v4l3 2M18 8l2-2',bolt:'M13 2 4 14h7l-1 8 10-12h-8Z'}
const ic=(k,n=18)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path[k]+'"/></svg>'
const logo='<svg viewBox="0 0 40 40" height="34" width="34"><path fill="#70e8cd" d="M20 0 25 14 40 20 25 25 20 40 15 25 0 20 15 14Z"/><path fill="#0c1a24" d="M20 10 23 17 30 20 23 23 20 30 17 23 10 20 17 17Z"/><path fill="#f4cc85" d="M31 2 33 6 37 8 33 10 31 14 29 10 25 8 29 6Z"/></svg>'
const esc=s=>String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const fmt=(n,p=0)=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:p}),pct=n=>fmt(n,1)+'%',u=n=>fmt(n,2)+' s',num=n=>n>=1e6?fmt(n/1e6,2)+' tr':n>=1000?fmt(n/1000,1)+'k':fmt(n)
const btn=(a,l,c='',title='')=>'<button data-go="'+esc(a)+'" class="'+c+'" '+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+'>'+l+'</button>'
const input=(name,label,v,min,max,step=1)=>'<label>'+label+'<input type="number" inputmode="'+(step==1?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" data-field="'+name+'"></label>'
const sel=(name,label,v,opts)=>'<label>'+label+'<select data-field="'+name+'">'+rows(opts).map(([k,n])=>'<option value="'+esc(k)+'" '+(k==v?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
const seq=(a,b,lead='')=>Object.fromEntries(Array.from({length:b-a+1},(_,i)=>[i+a,lead+(i+a)]))
const cell=(k,v)=>'<div class="stat"><span>'+k+'</span><b>'+v+'</b></div>'
const seg=(o,v,cmd,c='')=>'<div class="seg '+c+'">'+rows(o).map(([k,x])=>btn(cmd+':'+k,x,k==v?'on':'')).join('')+'</div>'
const element={cryo:'#8bdbfa',pyro:'#ff9773',hydro:'#67afff',geo:'#ffd37e',electro:'#c3a4ff',anemo:'#6ce1bd',dendro:'#afdf78',none:'#aaa'}
const img=(k,n=38)=>'<img alt="" class="ava" style="--el:'+element[DB.c[k].el]+'" src="data:image/webp;base64,'+DB.c[k].pic+'" width="'+n+'" height="'+n+'">'
const starCol={5:'#e9b86c',4:'#b48ef7',3:'#6bb7f5',2:'#6bd4a5',1:'#9aa6b8'}
const gearImg=(t,k,n=42)=>DB[t]?.[k]?.pic?'<img alt="" class="ico" style="--rc:'+(starCol[DB[t][k].rarity||5]||'#67afff')+'" src="data:image/webp;base64,'+DB[t][k].pic+'" width="'+n+'" height="'+n+'">':'<span class="ico empty" style="width:'+n+'px;height:'+n+'px">'+(k==='two_only'?'2':k===''?'4':'∅')+'</span>'
const face=(p,size=32)=>'<div class="line">'+p.map(m=>img(m.k,size)).join('')+'</div>'
const pp=()=>state.teams[side],match=()=>state.teams.map(t=>{try{return CACHE.get(config(t,state))}catch{return null}})
const initial=defaults(),storeKey='teyvat.lab.73.v1'
let state=clone(initial),saved=[],side=0,page='team',editing=0,member,search='',section='c',filter='',pickMode='',refType,refId,refBack,lv=90,tl=10,refine=1,rot,rIndex,acting,mode='damage',sortMode='w',rankIndex=0,job=false,worker,serial=0,toastId,persist=true
try{let p=JSON.parse(localStorage.getItem(storeKey));if(p){state=p.state;saved=p.saved;side=p.side;config(pp(),state)}}catch{state=clone(initial);side=0;saved=[]}
function remember(){try{localStorage.setItem(storeKey,JSON.stringify({state,saved,side}));persist=true}catch{persist=false}}
function toast(s){let t=$('#toast');t.textContent=s;t.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>t.hidden=true,3600)}
function show(title,content,ok='',back=''){
 modal.innerHTML='<div class="between dtop"><div class="row">'+(back?btn(back,ic('back'),'icon','Quay lại'):'')+'<h2>'+title+'</h2></div>'+btn('close',ic('close',22),'icon','Đóng')+'</div><div class="inside">'+content+'</div>'+(ok?'<div class="bottom">'+ok+'</div>':'')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function closeBox(){if(modal.open)modal.close()}
function change(){remember();closeBox();render()}
const warns=t=>t.party.some(m=>expIds.includes(m.k)||['epochaladvent','empyreansojourn'].includes(m.a)||['epochaladvent','empyreansojourn'].includes(m.a2)||['torrentsofspring','silverdawn'].includes(m.w))
const mark=t=>warns(t)?'<span class="tag warn">Thử nghiệm</span>':'<span class="tag good">gcsim</span>'
function render(){
 topEl.innerHTML='<div class="brand">'+logo+'<div>Teyvat <span>Lab</span></div><b>7.3</b></div><nav>'+rows({team:'Đội hình',vs:'So sánh',lib:'Tra cứu',save:'Đã lưu'}).map(([k,v])=>btn('page:'+k,ic(k,20)+v,page==k?'on':'')).join('')+'</nav><div class="tools">'+btn('help',ic('info',21),'icon','Cách tính và nguồn')+btn('save',ic('save')+'Lưu đội','prim')+'</div>'
 screenEl.innerHTML=({team:teamView,vs:compareView,lib:libraryView,save:savedView})[page]()+'<footer>Teyvat Lab &nbsp;·&nbsp; Dữ liệu 7.3 &nbsp;·&nbsp; '+btn('help','Cách tính và nguồn','soft')+'</footer>'
 if(page=='lib')list()
}
const title=(a,b='')=>'<div class="between title"><h1>'+a+'</h1>'+b+'</div>'
const tabs=()=>seg(['Đội A','Đội B'],side,'side')
const mission=()=>esc(state.enemy?DB.e[state.enemy].name:'Mục tiêu thử')+' · Lv.'+state.lvl+' · '+(state.enemy?'Kháng gốc':pct(state.res)+' kháng')+(state.targets>1?' ×'+state.targets:'')
function hero(m,i){
 let v=DB.c[m.k],artLabel=m.a2==='two_only'?DB.a[m.a].name+' (2)':m.a2?DB.a[m.a].name+' + '+DB.a[m.a2].name:DB.a[m.a].name
 return btn('edit:'+i,'<div class="portrait" style="--el:'+element[v.el]+'"><span class="slot">'+v.elementText+'</span><span class="slot con">C'+m.c+'</span><img alt="" src="data:image/webp;base64,'+v.pic+'"></div><div class="who"><div class="between"><strong class="ellipsis" style="font-weight:700">'+esc(v.name)+'</strong><span class="tiny sub">'+m.l+'</span></div><small class="star">R'+m.r+' · '+esc(DB.w[m.w].name)+'</small><small class="ellipsis sub">'+esc(artLabel)+'</small></div>','hero','Chỉnh '+v.name)
}
function chips(t,cmd,idx=-1){
 return '<div class="actions">'+t.rot.map(([i,a,n],j)=>btn(cmd+':'+j,(a=='W'?ic('timer'):img(t.party[i].k,27))+(a=='H'?'Giữ E':a)+(a=='W'?fmt(n,2)+'s':a=='N'||n>1?n:'') , 'chip '+(idx===j?'on':''),(j+1)+'. '+DB.c[t.party[i].k].name+' · '+tnames[a])).join('')+'</div>'
}
const teamName=t=>esc(t.name)
function teamView(){
 let t=pp(),r=match()[side],go=btn('run',ic('play')+(r?'Tính lại DPS':'Tính DPS đội '+(side?'B':'A')),'prim wide')
 return title('Đội hình',tabs())+'<div class="layout"><div class="stack"><section class="box squad">'+enkaUndoBar()+'<div class="between"><h2>'+teamName(t)+'</h2>'+btn('preset','Đổi mẫu '+ic('down',15),'soft')+'</div><div class="team">'+t.party.map(hero).join('')+'</div><div class="between space">'+btn('enka',ic('download',17)+' Nhập UID','on')+btn('copy',ic('copy',16)+' Sao sang '+(side?'A':'B'),'soft')+'</div>'+(r?'':'<div class="space">'+go+'</div>')+'</section><section class="box rot"><div class="between"><h2>Vòng xoay</h2>'+btn('rot',ic('edit',16)+' Chỉnh chuỗi','soft accent')+'</div>'+chips(t,'step')+'<div class="between"><small>'+t.rot.length+' bước · '+u(t.dur)+'</small>'+btn('rotadd',ic('plus',17)+' Thêm đòn','soft')+'</div></section><section class="box options"><div class="between"><h2>Điều kiện mô phỏng</h2>'+btn('env',ic('gear')+' Sửa','soft accent')+'</div><div class="notice">'+mission()+'<br>'+state.trials+' lần chạy · Bắt đầu đầy năng lượng · '+u(t.dur)+'</div></section></div><div class="stack"><section class="box metric">'+metric(t,r)+'<div class="space">'+go+'</div><div class="space center">'+btn('page:vs',ic('vs')+' So sánh hai đội','soft accent')+'</div></section><section class="box end"><div class="between"><h2>Ghi chú</h2>'+btn('help',ic('info'), 'icon','Chi tiết')+'</div><div class="desc">'+(warns(t)?'Mốc ra đòn, ICD và một số hiệu ứng còn gần đúng. Xem giới hạn trong mục Cách tính.':'Bộ tính dùng quy tắc của gcsim. Kết quả phụ thuộc thời gian vòng xoay và thứ tự ra đòn.')+' Mẫu dùng chỉ số minh họa. Chạm ảnh để chỉnh trang bị.</div></section></div></div>'
}
function metric(t,r){
 let head='<div class="between"><span class="eyebrow">DPS trung bình</span>'+mark(t)+'</div>'
 if(!r)return head+'<div class="big">—</div><div class="desc">Cấu hình đã thay đổi. Tính lại để xem kết quả mới.</div>'
 let z=0,donut=r.parts.map((x,i)=>{let a=z;z+=100*x.dps/(r.dps||1);return 'var(--f'+(i+1)+') '+a+'% '+z+'%'}).join(',')
 let want=t.rot.reduce((v,[i,a,n])=>v+(a=='N'?n:a=='W'?0:1),0)
 return head+'<div class="between"><div><div class="big">'+fmt(r.dps)+'</div><small>'+fmt(r.tot)+' ST / '+u(r.dur)+'</small></div><div class="donut" style="background:conic-gradient('+(z?donut:'#263247')+')"><div><strong>'+fmt(r.dur,1)+'s</strong><br><small>1 vòng</small></div></div></div><hr><div class="between"><h3>Sát thương cá nhân</h3><small>% đội</small></div><div class="breakdown">'+r.parts.map((x,i)=>{
 let s=x.dps/(r.dps||1)*100,m=t.party[i]
 return btn('detail:'+i,img(m.k,37)+'<div><div class="between"><b class="ellipsis" style="font-weight:650">'+esc(DB.c[m.k].name)+'</b><span class="sub compact">'+num(x.dps*r.dur)+'</span></div><div class="bar"><i style="--col:var(--f'+(i+1)+');--w:'+s+'%"></i></div></div><span class="bar-value" style="width:52px;color:var(--f'+(i+1)+')">'+pct(s)+'</span>','barrow')
 }).join('')+'</div><div class="between"><small>'+r.n+' lần · Độ lệch chuẩn '+num(r.sd||0)+'</small>'+btn('log',ic('bars',16)+' Chi tiết','soft accent')+'</div>'+(r.actions<want?'<p class="notice gold">Đã dùng '+r.actions+'/'+want+' đòn. Kiểm tra hồi chiêu, năng lượng hoặc tăng thời gian vòng.</p>':'')
}
function compareView(){
 let r=match(),a=r[0]?.dps,b=r[1]?.dps
 return title('So sánh',btn('env',ic('gear')+' Mục tiêu','soft'))+'<div class="stack"><section class="box"><div class="between"><h2>Hai đội hình</h2><small>'+state.trials+' lần / đội</small></div><div class="split">'+state.teams.map((t,i)=>'<div class="panel compare"><small>Đội '+(i?'B':'A')+' · '+u(t.dur)+'</small><h3 class="ellipsis">'+teamName(t)+'</h3><div class="space">'+face(t.party,38)+'</div><div class="big space" style="color:var(--f'+(i+1)+')">'+(r[i]?fmt(r[i].dps):'—')+'</div><small>DPS · '+(r[i]?num(r[i].tot)+' ST':'Chưa tính')+'</small><div class="space">'+mark(t)+'</div><hr>'+t.party.map((m,j)=>'<div class="between compact"><span class="ellipsis">'+esc(DB.c[m.k].name)+'</span><b>'+(r[i]?num(r[i].parts[j].dps*r[i].dur):'—')+'</b></div>').join('')+'<div class="space">'+btn('team:'+i,'Chỉnh '+(i?'B':'A'),'wide')+'</div></div>').join('')+'</div><div class="notice space">'+(a!=null&&b!=null?'<strong class="accent">'+(a==b?'Hai đội ngang DPS':('Đội '+(a>b?'A':'B')+' cao hơn '+fmt(Math.abs(a-b))+' DPS'+(Math.min(a,b)>0?' ('+pct(100*Math.abs(a-b)/Math.min(a,b))+')':'')))+'</strong><br>':'')+mission()+'<br>So DPS trung bình trên thời lượng của từng đội. '+(state.teams.some(warns)?'Có cơ chế thử nghiệm.':'')+'</div><div class="space">'+btn('both',ic('play')+' Tính cả hai đội','prim wide')+'</div></section><section class="box"><div class="between"><h2>Thử nâng cấp</h2>'+tabs()+'</div><div class="form">'+sel('rankIndex','Giữ nguyên đội, thay một mục của',rankIndex,pp().party.map(m=>DB.c[m.k].name))+seg({w:'Vũ khí',a:'Bộ TDV',c:'Cung mệnh',r:'Tinh luyện'},sortMode,'rankType','equal bigseg')+'<div id="rankpick">'+rankPick()+'</div>'+btn('rank',ic('bars')+' Xếp hạng theo DPS đội','wide')+'<div id="ranks"></div></div></section></div>'
}
function gearList(k,w){
 return keys(DB[w]).filter(j=>DB[w][j].sim&&(w=='a'||DB.w[j].weaponType===DB.c[k].weaponType)).sort((a,b)=>(DB[w][b].rarity||0)-(DB[w][a].rarity||0)||DB[w][a].name.localeCompare(DB[w][b].name,'vi'))
}
function rankPick(){
 let m=pp().party[rankIndex]
 if(sortMode=='c'||sortMode=='r')return '<small>'+(sortMode=='c'?'Tính C0–C6 theo mô hình hiện có.':'Tính R1 đến R5 với cùng vũ khí.')+(expIds.includes(m.k)?' Hiệu ứng chưa được tích hợp đầy đủ. Không so giá trị roll bằng bảng này.':'')+'</small>'
 let q=gearList(m.k,sortMode).filter(x=>!(sortMode==='a'?(x===m.a&&!m.a2):x===m[sortMode]))
 let hot=['thefirstgreatmagic','silverdawn','jadevista','aquasimulacra','newbough','azurelight','whitelakefrostfeather','beyondthechrysalis','urakumisugiri','ateaspoonoftranscendence','torrentsofspring','tidalshadow','epochaladvent','heartofthefurnace','disenchantmentindeepshadow','noblesseoblige','scarletproof']
 if(sortMode==='w')q.sort((x,y)=>(DB.w[y].rarity||0)-(DB.w[x].rarity||0)||Number(hot.includes(y))-Number(hot.includes(x))||DB.w[x].name.localeCompare(DB.w[y].name,'vi'))
 else q.sort((x,y)=>Number(hot.includes(y))-Number(hot.includes(x))||DB.a[x].name.localeCompare(DB.a[y].name,'vi'))
 return '<small>Chọn tối đa 8 phương án. Giữ nguyên chỉ số TDV, so với trang bị hiện tại. Bộ TDV mới dùng 4 món.</small><div class="panel" style="max-height:240px;overflow:auto;margin-top:7px">'+q.map((k,i)=>'<label class="rankrow sep"><input style="width:19px;min-height:19px;flex:none;accent-color:var(--mint);margin:0" type="checkbox" value="'+k+'" '+(i<3?'checked':'')+'>'+gearImg(sortMode,k,30)+'<span>'+esc(DB[sortMode][k].name)+'</span>'+(sortMode==='w'?'<small class="star'+DB.w[k].rarity+'" style="margin-left:auto;flex:none">'+DB.w[k].rarity+'★</small>':'')+'</label>').join('')+'</div>'
}
function env(){
 let enemy=Object.fromEntries([['','Mục tiêu tùy chỉnh'],...rows(DB.e).map(([k,v])=>[k,v.name])])
 show('Điều kiện mô phỏng','<div class="form">'+sel('target','Kẻ địch · kháng cơ bản',state.enemy,enemy)+'<div id="resbox">'+resbox(state.enemy)+'</div><div class="split">'+input('enemyLv','Cấp địch',state.lvl,1,120)+sel('targets','Số mục tiêu',state.targets,seq(1,3))+'</div><div class="split">'+state.teams.map((t,i)=>input('dur'+i,'Đội '+(i?'B':'A')+' · giây/vòng',t.dur,5,120,.5)).join('')+'</div>'+sel('trials','Số lần mô phỏng',state.trials,{1:'1 · Xem nhanh',20:'20 · Mặc định',50:'50 · Chi tiết',100:'100 · Giảm nhiễu'})+'<p class="notice">Một chuỗi lệnh mỗi vòng. Đội chờ hết giờ sau lệnh cuối. Đòn vượt thời lượng không được tính. Kẻ địch đứng yên, không giới hạn HP. Mẫu quái chỉ dùng kháng cơ bản, chưa xét khiên và các pha chuyển trạng thái.</p></div>',btn('envok','Áp dụng cho hai đội','prim wide'))
}
function resbox(k){return k?'<div class="split">'+rows(DB.e[k].s).map(([e,v])=>cell(types[e]||e,pct(v*100))).join('')+'</div>':input('res','Kháng mọi hệ (%)',state.res,-100,200,.1)}
const skillOf=k=>DB.t[DB.c[k].tkey||k]
function charBase(k,level,top=maxLv(level)){
 let s=DB.c[k].s,p=s.promotion.find(x=>x.maxlevel>=top)||s.promotion.at(-1),f=C=>s.base[C]*DB.curve.characters[level][s.curve[C]]+p[C]
 return [f('hp'),f('attack'),f('defense'),p.specialized]
}
function wpBase(k,level,top=maxLv(level)){
 let s=DB.w[k].s,p=s.promotion.find(x=>x.maxlevel>=top)||s.promotion.at(-1),curve=DB.curve.weapons[level]
 return [s.base.attack*curve[s.curve.attack]+p.attack,(s.base.specialized||0)*(curve[s.curve.specialized]||0)]
}
function bonus(s,v){return s.specialized==='FIGHT_PROP_ELEMENT_MASTERY'?fmt(v):pct(100*v)}
function levels(l,top=100){return Object.fromEntries([1,10,20,30,40,50,60,70,80,90,95,100,l].filter(v=>v<=top).map(v=>[v,'Lv. '+v]))}
const numVal=k=>{let e=$('[data-field="'+k+'"]');if(!e)return 0;let step=Number(e.getAttribute('step'))||1;return +cap(Math.round(Number(e.value)/step)*step,+e.getAttribute('min'),+e.getAttribute('max')).toFixed(4)}
const val=k=>$('[data-field="'+k+'"]')?.value
function edit(i,reset=true){
 editing=i;if(reset)member=clone(pp().party[i])
 let m=member,v=DB.c[m.k],w=DB.w[m.w],a=DB.a[m.a]
 let s='<div class="form"><div class="between"><div class="row">'+img(m.k,55)+'<div><h2>'+esc(v.name)+'</h2><small>'+v.elementText+' · '+v.weaponText+'</small></div></div>'+btn('pick',ic('vs')+' Đổi')+'</div>'+btn('enkaslot',ic('download')+' Lấy build từ UID','wide on')+'<div class="split">'+sel('l','Cấp nhân vật',m.l,levels(m.l))+sel('c','Cung mệnh',m.c,seq(0,6,'C'))+'</div>'+([20,40,50,60,70,80].includes(m.l)?sel('asc','Đột phá nhân vật',m.asc===m.l?1:0,{0:m.l+'/'+maxLv(m.l)+' · Đã đột phá',1:m.l+'/'+m.l+' · Chưa đột phá'}):'')+'<div class="tri">'+['Đánh thường','Kỹ năng E','Kỹ năng Q'].map((n,j)=>sel('neq'[j],n,m['neq'[j]],seq(1,10))).join('')+'</div><small>Cấp thiên phú trước khi cộng cung mệnh. '+(expIds.includes(m.k)?'Mô hình thử nghiệm chỉ tính một phần hiệu ứng cung mệnh.':'')+'</small></div>'
 s+='<hr><div class="form"><input type="hidden" data-field="w" value="'+esc(m.w)+'"><div><label>Vũ khí</label><div style="margin-top:5px">'+btn('pickw',gearImg('w',m.w,44)+'<div class="pickval"><b>'+esc(w.name)+'</b><small class="star'+w.rarity+'">'+w.rarity+'★'+(w.mainStatText?' · '+esc(w.mainStatText):'')+'</small></div>'+ic('right',16),'pickbtn','Chọn vũ khí')+'</div></div><div class="split">'+sel('wl','Cấp vũ khí',m.wl,levels(m.wl,w.s.promotion.at(-1).maxlevel))+sel('r','Tinh luyện',m.r,seq(1,5,'R'))+'</div>'+([20,40,50,60,70,80].includes(m.wl)&&m.wl<w.s.promotion.at(-1).maxlevel?sel('wa','Đột phá vũ khí',m.wa===m.wl?1:0,{0:m.wl+'/'+Math.min(maxLv(m.wl),w.s.promotion.at(-1).maxlevel)+' · Đã đột phá',1:m.wl+'/'+m.wl+' · Chưa đột phá'}):'')+'<details><summary>'+esc(w.name)+'</summary><p class="desc">'+esc(w.r[m.r-1])+'</p></details><input type="hidden" data-field="a" value="'+esc(m.a)+'"><div><label>Bộ thánh di vật</label><div style="margin-top:5px">'+btn('picka',gearImg('a',m.a,44)+'<div class="pickval"><b>'+esc(a.name)+'</b><small>'+esc(m.a==='no_set'?'Chỉ tính chỉ số từng món':a.effect2Pc||'')+'</small></div>'+ic('right',16),'pickbtn','Chọn bộ thánh di vật')+'</div></div><input type="hidden" data-field="a2" value="'+esc(m.a==='no_set'?'':m.a2)+'">'+(m.a=='no_set'?'':'<div><label>Ghép bộ</label><div style="margin-top:5px">'+btn('picka2',gearImg('a',m.a2,44)+'<div class="pickval"><b>'+esc(m.a2===''?'4 món cùng bộ':m.a2==='two_only'?'Chỉ 2 món':'2 + 2 · '+DB.a[m.a2].name)+'</b><small>'+esc(m.a2===''?'Kích hoạt hiệu ứng 4 món':m.a2==='two_only'?'Chỉ kích hoạt hiệu ứng 2 món':DB.a[m.a2].effect2Pc||'')+'</small></div>'+ic('right',16),'pickbtn','Chọn ghép bộ')+'</div></div>')+'<details><summary>Hiệu ứng bộ</summary><div class="desc">'+esc([a.effect2Pc,m.a2?DB.a[m.a2].effect2Pc:a.effect4Pc].join('\n'))+'</div></details></div>'
 s+='<hr><h3>Chỉ số từ 5 món TDV</h3><p class="muted space">Nhập tổng dòng chính và phụ. Bỏ qua chỉ số nhân vật, vũ khí, hiệu ứng bộ và buff. Ví dụ 46,6% nhập 46.6.</p><div class="space">'+sel('goblet','Hệ của dòng ST hệ %',m.goblet||v.el,Object.fromEntries(rows(types).slice(0,7)))+'</div><div class="tri space">'+rows(labels).map(([k,x])=>input('stat.'+k,x,m.stat[k],0,k=='hp'?50000:2000,.01)).join('')+'</div><div class="space" id="prestats">'+previewMember()+'</div><div class="space">'+btn('seechar',ic('lib')+' Tra thiên phú và cung mệnh','wide')+'</div>'
 show('Vị trí '+(i+1)+' / 4',s,btn('editok','Áp dụng build','prim wide'))
}
const set2Stat=Object.fromEntries([
 ...['adaycarvedfromrisingwinds','braveheart','disenchantmentindeepshadow','echoesofanoffering','epochaladvent','fragmentofharmonicwhimsy','gladiatorsfinale','heartofthefurnace','nighttimewhispersintheechoingwoods','resolutionofsojourner','scarletproof','shimenawasreminiscence','unfinishedreverie','vermillionhereafter'].map(k=>[k,{atkp:18}]),
 ...['tenacityofthemillelith','vourukashasglow'].map(k=>[k,{hpp:20}]),
 ...['defenderswill','huskofopulentdreams'].map(k=>[k,{defp:30}]),
 ['berserker',{cr:12}],
 ...['celestialgift','emblemofseveredfate','empyreansojourn','scholar','silkenmoonsserenade','theexile'].map(k=>[k,{er:20}]),
 ...['aubadeofmorningstarandmoon','flowerofparadiselost','gildeddreams','instructor','nightoftheskysunveiling','wandererstroupe'].map(k=>[k,{em:80}])
])
function set2(m){
 let r={atkp:0,hpp:0,defp:0,cr:0,er:0,em:0}
 for(let k of [m.a&&m.a!=='no_set'?m.a:'',m.a2&&m.a2!=='two_only'?m.a2:'']){let o=set2Stat[k];if(o)for(let [p,v] of rows(o))r[p]+=v}
 return r
}
function previewMember(){
 let m=member,ch=DB.c[m.k],wp=DB.w[m.w],z=charBase(m.k,m.l,m.asc),w=wpBase(m.w,m.wl,m.wa),s=m.stat,s2=set2(m)
 let bonus=k=>((ch.s.specialized=='FIGHT_PROP_'+k?z[3]:0)+(wp.s.specialized=='FIGHT_PROP_'+k?w[1]:0))
 return '<div class="panel"><b>Chỉ số cơ bản (đã gồm bộ 2 món)</b><div class="split space">'+cell('ATK',fmt((z[1]+w[0])*(1+(s.atkp+s2.atkp)/100+bonus('ATTACK_PERCENT'))+s.atk))+cell('HP',fmt(z[0]*(1+(s.hpp+s2.hpp)/100+bonus('HP_PERCENT'))+s.hp))+cell('Tỷ lệ',pct(5+s.cr+s2.cr+bonus('CRITICAL')*100))+cell('ST bạo',pct(50+s.cd+bonus('CRITICAL_HURT')*100))+cell('DEF',fmt(z[2]*(1+(s.defp+s2.defp)/100+bonus('DEFENSE_PERCENT'))+s.def))+cell('Nạp',pct(100+s.er+s2.er+bonus('CHARGE_EFFICIENCY')*100))+cell('Tinh thông',fmt(s.em+s2.em+bonus('ELEMENT_MASTERY')))+'</div><small class="space" style="display:block">Chưa cộng nội tại vũ khí, bộ 4 món và buff trong trận — khi bấm Tính DPS, mô phỏng vẫn tính đầy đủ tất cả hiệu ứng này.</small></div>'
}
function readMember(){
 for(let k of ['w','a','a2','l','n','e','q','r','c','wl'])member[k]=['w','a','a2'].includes(k)?val(k):+val(k)
 for(let k of keys(labels))member.stat[k]=numVal('stat.'+k)
 if(member.a==member.a2||member.a=='no_set')member.a2=''
 if(val('goblet')&&val('goblet')!=DB.c[member.k].el)member.goblet=val('goblet');else delete member.goblet
 let maxW=DB.w[member.w].s.promotion.at(-1).maxlevel
 member.wl=Math.min(member.wl,maxW)
 let asc=val('asc');if(asc!==undefined){if(asc==='1'&&[20,40,50,60,70,80].includes(member.l))member.asc=member.l;else delete member.asc}
 if(member.asc!==member.l)delete member.asc
 let wa=val('wa');if(wa!==undefined){if(wa==='1'&&[20,40,50,60,70,80].includes(member.wl))member.wa=member.wl;else delete member.wa}
 if(member.wa!==member.wl||member.wl>=maxW)delete member.wa
}
function rotation(idx=-1,reset=true){
 if(reset)rot=clone(pp().rot)
 rIndex=idx
 if(idx>=0)acting=rot[idx][0];else if(reset)acting=rot.at(-1)?.[0]||0
 paintRot()
}
function paintRot(){
 let at=rot[rIndex],t=pp(),k=t.party[acting].k
 let s='<small>Chạm một đòn để sửa hoặc di chuyển. Chọn nhân vật rồi chạm đòn để thêm vào cuối chuỗi.</small><div id="actchips">'+chips({...t,rot},'rsel',rIndex)+'</div>'
 if(at)s+='<div class="between">'+btn('left',ic('back'),'','Đẩy sang trái')+btn('right',ic('right'),'','Đẩy sang phải')+btn('dupe',ic('copy'),'','Nhân đôi')+btn('delete',ic('trash'),'red','Xóa đòn')+btn('newact',ic('plus')+' Thêm')+'</div>'
 s+='<hr><div class="between"><h3>'+(at?'Bước '+(rIndex+1)+' · '+tnames[at[1]]:'Thêm vào cuối')+'</h3>'+btn('undo','Bỏ cuối','soft')+'</div><div class="quad">'+t.party.map((m,i)=>btn('actor:'+i,img(m.k,36)+'<span class="tiny ellipsis">'+esc(DB.c[m.k].name)+'</span>','picker '+(acting==i?'on':''))).join('')+'</div><div class="quad space">'+rows(tnames).map(([a,text])=>btn('act:'+a,a==='H'?'Giữ E':a==='W'?'Chờ':a==='P'?'Đáp ↑':a==='L'?'Đáp ↓':a==='J'?'Nhảy':a==='D'?'Lướt':a==='A'?'Ngắm':a,at?.[1]==a?'on':'',text)).join('')+'</div>'
 let h=at?.[1]
 if(at)s+='<div class="space">'+(h=='N'?sel('repeat','Số lần đánh thường liên tiếp',at[2],seq(1,15)):h=='W'?input('pause','Thời gian chờ (giây)',at[2],.1,30,.1):h=='Q'&&k=='vesna'?sel('repeat','Số hit Q Vesna · tự chỉnh',at[2],seq(1,6)):h=='C'&&k=='sandrone'?sel('repeat','Giữ trọng kích Sandrone',at[2],{1:'Tự động · tối đa tia',60:'1 giây',90:'1,5 giây',120:'2 giây',150:'2,5 giây',180:'3 giây',210:'3,5 giây'}):'')+'</div>'
 s+='<p class="notice space">E kỹ năng · Q nộ · N đánh thường · C trọng kích. Khi có đòn đang chọn, nút đòn sẽ thay thế đòn đó. Một số nhân vật chỉ dùng được một số lệnh.</p>'
 let prevScroll=modal.open?modal.scrollTop:0
 show('Vòng xoay · '+rot.length+' bước',s,btn('rotok','Áp dụng chuỗi','prim wide'))
 modal.scrollTop=prevScroll
}
function filters(){
 let chars=section=='c',fopts=chars?Object.fromEntries(rows(types).slice(0,7)):section=='w'?(pickMode==='w'?{5:'5★',4:'4★',3:'3★',2:'2★',1:'1★'}:Object.fromEntries(rows(DB.w).map(([k,v])=>[v.weaponType,v.weaponText]))):{}
 return '<div class="space"><input id="query" type="search" placeholder="Tìm tên tiếng Việt hoặc tiếng Anh…" value="'+esc(search)+'" aria-label="Tìm kiếm"></div>'+(keys(fopts).length?'<div class="filters">'+rows({'':'Tất cả',...fopts}).map(([k,n])=>btn('filter:'+k,n,filter==k?'on':'')).join('')+'</div>':'')+'<div id="results"></div>'
}
function libraryView(){
 pickMode=''
 return title('Tra cứu','<span class="tag">Dữ liệu 7.3</span>')+'<div class="box">'+seg({c:'Nhân vật',w:'Vũ khí',a:'TDV',e:'Kẻ địch'},section,'section','equal bigseg')+filters()+'</div>'
}
const fold=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/[^a-z0-9]/g,'')
function list(){
 let q=fold(search),d=DB[section],chars=section=='c',isGear=section=='w'||section=='a'
 let a=rows(d).filter(([k,v])=>{
  if(pickMode==='pick'&&(!v.sim||pp().party.some((m,i)=>i!=editing&&ekIdentity(m.k)===ekIdentity(k))))return false
  if(pickMode==='w'&&(!v.sim||v.weaponType!==DB.c[member.k].weaponType))return false
  if(pickMode==='a'&&!v.sim)return false
  if(pickMode==='a2'&&(!v.sim||k===member.a))return false
  if(filter&&!(pickMode==='w'?String(v.rarity)===String(filter):[v.weaponType,v.el].includes(filter)))return false
  return fold(k+' '+v.name+' '+v.en+' '+({anastasya:'bang than tsaritsa',vodyanitsa:'vod voynisa',luminecryo:'main bang',aethercryo:'main bang',alyosha:'alyo alyosa',thefirstgreatmagic:'tran lyney',azurelight:'tran skirk'}[k]||'')).includes(q)
 })
 if(chars)a.sort(([k,v],[j,w])=>Number(j in gear)-Number(k in gear)||v.name.localeCompare(w.name,'vi'))
 else if(section==='w')a.sort(([k,v],[j,w])=>(w.rarity||0)-(v.rarity||0)||v.name.localeCompare(w.name,'vi'))
 else if(section==='a')a.sort(([k,v],[j,w])=>v.name.localeCompare(w.name,'vi'))
 let op=pickMode==='pick'?'choose:':pickMode==='w'?'choosew:':pickMode==='a'?'choosea:':pickMode==='a2'?'choosea2:':'ref:'
 let extra=''
 if(!search.trim()){
  if(pickMode==='a')extra+=btn('choosea:no_set',gearImg('a','no_set',46)+'<div><span>Không có hiệu ứng bộ</span><small>Chỉ tính chỉ số từng món</small></div>','gearcard'+(member.a==='no_set'?' on':''))
  if(pickMode==='a2')extra+=btn('choosea2:',gearImg('a','',46)+'<div><span>4 món cùng bộ</span><small>Kích hoạt hiệu ứng 4 món</small></div>','gearcard'+(member.a2===''?' on':''))+btn('choosea2:two_only',gearImg('a','two_only',46)+'<div><span>Chỉ 2 món</span><small>Chỉ kích hoạt hiệu ứng 2 món</small></div>','gearcard'+(member.a2==='two_only'?' on':''))
 }
 let body=chars?a.map(([k,v])=>btn(op+k,img(k,76)+'<span>'+esc(v.name)+'</span><small class="'+(expIds.includes(k)?'gold':'')+'">'+v.elementText+' · '+v.rarity+'★'+(!v.sim?' · Tra cứu':expIds.includes(k)?' · Thử':'')+'</small>','picker')).join(''):isGear?extra+a.map(([k,v])=>{
  let cur=pickMode==='w'&&member.w===k||pickMode==='a'&&member.a===k||pickMode==='a2'&&member.a2===k
  let sub=section==='w'?'<small class="star'+v.rarity+'">'+v.rarity+'★'+(v.mainStatText?' · '+esc(v.mainStatText):'')+(!pickMode?' · '+esc(v.weaponText):'')+(!v.sim?' · Tra cứu':'')+'</small>':'<small>'+esc(v.effect2Pc||v.effect1Pc||'')+(!v.sim?' · Tra cứu':'')+'</small>'
  return btn(op+k,gearImg(section,k,46)+'<div><span>'+esc(v.name)+'</span>'+sub+'</div>','gearcard'+(cur?' on':''))
 }).join(''):a.map(([k,v])=>btn(op+k,'<span>'+esc(v.name)+'</span><small></small>')).join('')
 $('#results').innerHTML='<p class="muted" style="margin:8px 0 14px">'+a.length+' kết quả'+(chars?' · Tách riêng từng hệ của Nhà Lữ Hành':'')+'</p><div class="'+(chars?'collection':isGear?'geargrid':'txtlist')+'">'+body+'</div>'
}
function icdTable(d,k){
 let title='<details class="sep"><summary>ICD và lượng nguyên tố</summary>'
 if(!d.icd)return title+'<p class="notice">'+(expIds.includes(k)?'Chưa có bảng riêng được xác minh. Mô hình thử nghiệm mặc định 1U cho đòn thông thường mang nguyên tố, 0U cho đòn Tinh trực tiếp. Xem nhật ký Áp hệ để kiểm tra kết quả từng hit.':'Chưa có dữ liệu cho nhân vật này.')+'</p></details>'
 return title+'<p class="muted">Trích từ từng mẫu đòn trong gcsim. 1 là có thể áp hệ, 0 là bị chặn. Nhóm mặc định áp ở hit 1, 4, 7… hoặc khi hết 2,5 giây. Đòn vật lý chỉ áp hệ khi có chuyển hóa phù hợp. Một số đòn đổi thuộc tính lúc đánh.</p>'+d.icd.map(([name,tag,g,z,el])=>{
 let [seconds,seq]=DB.icd[g],type=el.toLowerCase()
 return '<div class="sep" style="overflow-wrap:anywhere"><div class="between"><b>'+esc(name)+'</b><span class="tag" style="color:'+(element[type]||'var(--sub)')+'">'+(types[type]||'Tùy hệ')+' · '+fmt(z,2)+'U</span></div><small>'+ (tag=='None'?'Không ICD':esc(tag)+' · '+esc(g)+'<br>'+u(seconds)+' · '+(g=='Default'?'1 / 0 / 0 lặp lại':seq.slice(0,15).split('').join(' / ')+(seq.length>15?'…':'')))+'</small></div>'
 }).join('')+'</details>'
}
function ref(k,back='',reset=true){
 refId=k;refBack=back;refType=back?'c':section
 if(reset){lv=back?member.l:90;tl=10;refine=1}
 let d=DB[refType][k],s='<div class="row">'+(refType=='c'?img(k,68):(refType=='w'||refType=='a')?gearImg(refType,k,68):'')+'<div><h2>'+esc(d.name)+'</h2><small>'+esc(d.en)+' · '+esc([d.elementText,d.weaponText,d.rarity&&d.rarity+'★'].filter(Boolean).join(' · '))+'</small></div></div>'
 if(refType!='e')s+='<div class="space"><span class="tag '+(d.sim?'good':'warn')+'">'+(!d.sim?'Chỉ tra cứu':expIds.includes(k)||['epochaladvent','empyreansojourn','silverdawn','torrentsofspring'].includes(k)?'Mô hình thử nghiệm':'Có trong gcsim')+'</span></div>'
 if(refType=='c'){
 let t=skillOf(k),z=charBase(k,lv)
 s+='<div class="split space">'+input('refLevel','Cấp nhân vật',lv,1,100)+sel('talLevel','Cấp thiên phú',tl,seq(1,15))+'</div><div class="split space">'+cell('HP',fmt(z[0]))+cell('Tấn công',fmt(z[1],1))+cell('Phòng ngự',fmt(z[2],1))+cell(esc(d.substatText||'Đột phá'),bonus(d.s,z[3]))+cell('Tỷ lệ gốc',pct(d.s.base.critrate*100))+cell('ST bạo gốc',pct(d.s.base.critdmg*100))+'</div><small>Chỉ số gốc sau đột phá. Dòng đột phá hiển thị riêng.</small><hr>'+icdTable(d,k)+'<h3 class="space">Thiên phú và hệ số</h3>'
 if(!t)s+='<p class="notice">Nguồn chưa cung cấp bảng thiên phú.</p>'
 else{
 for(let [a,o] of rows(t.skill)){
 let table=(o.attributes?.labels||[]).map(x=>{
 let [label,str='']=x.split('|')
 let v=str.replace(/\{(param\d+):(\w+)\}/g,(_,key,rule)=>{
 let arr=t.p[a]?.[key],v=arr?(arr[tl-1]??arr[0]):null
 return v==null?'—':fmt(v*(rule.includes('P')?100:1),rule.includes('1')?1:rule.includes('2')?2:0)+(rule.includes('P')?'%':'')
 })
 return cell(esc(label),esc(v))
 }).join('')
 s+='<details class="sep" '+(a=='combat2'?'open':'')+'><summary>'+({combat1:'N · ',combat2:'E · ',combat3:'Q · '}[a]||'')+esc(o.name)+'</summary>'+table+'<div class="desc space">'+esc(o.description).replaceAll('**','')+'</div></details>'
 }
 s+='<hr><h3>Cung mệnh</h3>'+t.con.map((v,i)=>'<details class="sep"><summary>C'+(i+1)+' · '+esc(v.name)+'</summary><div class="desc">'+esc(v.description).replaceAll('**','')+'</div></details>').join('')
 }
 }else if(refType=='w'){
 let max=d.s.promotion.at(-1).maxlevel;lv=Math.min(max,lv);let z=wpBase(k,lv)
 s+='<div class="split space">'+input('refLevel','Cấp vũ khí',lv,1,max)+sel('refine','Tinh luyện',refine,seq(1,5,'R'))+'</div>'+cell('Tấn công cơ bản',fmt(z[0],1))+(z[1]?cell(esc(d.mainStatText),bonus(d.s,z[1])):'')+'<div class="desc space">'+esc(d.r[refine-1]||'Không có nội tại ở cấp này.')+'</div>'
 }else if(refType=='e')s+='<hr>'+rows(d.s).map(([a,v])=>cell('Kháng '+(types[a]||a),pct(v*100))).join('')
 else s+=[1,2,4].map(j=>d['effect'+j+'Pc']?'<hr><h3>'+j+' món</h3><p class="desc space">'+esc(d['effect'+j+'Pc'])+'</p>':'').join('')
 show('Tra cứu',s,'',back)
}
function detail(i){
 let t=pp(),r=match()[side],x=r.parts[i],m=t.party[i]
 show(esc(DB.c[m.k].name),'<div class="row">'+img(m.k,58)+'<div><h2>'+fmt(x.dps*r.dur)+' ST</h2><small>'+fmt(x.dps)+' DPS · '+u(x.time)+' trên sân</small></div></div><hr><h3>Sát thương trung bình mỗi vòng</h3>'+x.skills.map(([a,v,n])=>cell(esc(a)+'<br><small>'+fmt(n,1)+' hit</small>',fmt(v))).join('')+'<hr><h3>Chỉ số đầu vòng</h3><div class="split">'+cell('ATK',fmt(x.base[5]))+cell('HP',fmt(x.base[3]))+cell('DEF',fmt(x.base[2]))+cell('Tinh thông',fmt(x.base[8]))+cell('Nạp',pct(100*x.base[7]))+cell('Tỷ lệ',pct(100*x.base[9]))+cell('ST bạo',pct(100*x.base[10]))+'</div><p class="notice space">Thời gian đứng sân gồm cả thời gian chờ sau đòn cuối. Chỉ số thực chiến còn thay đổi theo từng buff.</p>',btn('edit:'+i,ic('edit')+' Chỉnh build','prim wide'))
}
function logView(){
 let t=pp(),r=match()[side]
 let html='<div class="tri">'+[['Đòn trúng',r.hits],['Áp hệ',r.apps],['Thao tác',r.actions]].map(([n,v])=>'<div><small>'+n+'</small><h2>'+fmt(v)+'</h2></div>').join('')+'</div><p class="muted space">Nhật ký lần chạy đầu ở 60 khung hình/giây. Tổng phía trên màn hình chính là trung bình '+r.n+' lần.</p><div class="filters">'+rows({damage:'Sát thương',element:'Áp hệ',icd:'ICD',status:'Buff',action:'Lệnh'}).map(([k,n])=>btn('logMode:'+k,n,k==mode?'on':'')).join('')+'</div>'
 let items=r.events.filter(z=>z[2]==mode)
 if(mode=='icd')html+='<small>Nhóm và tag theo gcsim. Một đòn không có ICD có thể bỏ qua lần kiểm tra này. Đối chiếu thêm tab Áp hệ.</small>'
 if(mode=='status')html+='<small>Mốc thêm hoặc làm mới hiệu ứng. Một số hiệu ứng có điều kiện, cần kiểm tra khi gây sát thương.</small>'
 html+=items.map(([f,i,a,k,v,crit,el])=>'<div class="trace"><small>'+fmt(f/60,2)+'s</small>'+(t.party[i]?img(t.party[i].k,26):'<b>✧</b>')+'<span>'+esc(k)+'</span><b style="color:'+(element[el]||'var(--mint)')+'">'+(a=='damage'?fmt(v)+(crit?' ✦':''):esc(v))+'</b></div>').join('')||'<p class="notice">Không có sự kiện loại này.</p>'
 show('Nhật ký 1 vòng',html+'<details><summary>Cấu hình gcsim</summary><pre>'+esc(config(t,state))+'</pre></details>')
}
function savedView(){
 return title('Đội đã lưu',btn('save',ic('plus')+' Lưu đội'))+'<div class="stack"><div class="box"><div class="between"><h2>'+saved.length+' đội hình</h2>'+tabs()+'</div>'+(saved.length?saved.map((t,i)=>'<div class="sep"><div class="between"><h3 class="ellipsis">'+teamName(t)+'</h3>'+btn('drop:'+i,ic('trash'),'icon red','Xóa')+'</div><div class="between">'+face(t.party,33)+btn('load:'+i,'Dùng cho '+(side?'B':'A'))+'</div></div>').join(''):'<p class="notice">Chọn “Lưu đội” để giữ lại build và vòng xoay hiện tại.</p>')+'</div><div class="box"><h2>Sao lưu trên thiết bị</h2><p class="desc space">'+(persist?'App lưu tự động trong trình duyệt khi được phép.':'Trình duyệt đang chặn lưu cục bộ.')+' Xuất tệp JSON để chuyển giữa điện thoại và máy tính. Nhập tệp sẽ đưa các đội vào danh sách đã lưu.</p><div class="split space">'+btn('export',ic('download')+' Xuất JSON')+btn('import','Nhập JSON')+'</div><hr><details><summary>Dữ liệu tra cứu</summary><small>Xuất chỉ số, thiên phú và hiệu ứng theo bản dữ liệu hiện tại. Bản cập nhật JSON có thể bổ sung hoặc thay bảng hệ số tra cứu, không thay mã mô phỏng gcsim.</small><div class="split space">'+btn('dataout','Xuất dữ liệu')+btn('datain','Nạp dữ liệu')+'</div></details></div></div>'
}
function help(){
 show('Cách tính và nguồn','<h2>Teyvat Lab · 7.3</h2><p class="desc space">Chọn Nhập UID để lấy các nhân vật công khai trên <a href="https://enka.network/" rel="noopener" target="_blank">Enka.Network</a>. Chọn vị trí để thay build, sau đó kiểm tra vòng xoay. Dữ liệu đã nhập lưu ở trình duyệt. Chọn Quên hồ sơ để xóa bộ nhớ Enka. Đội đã áp dụng vẫn được giữ.</p><div class="desc space">Mỗi lần chạy bắt đầu với một đội mới. DPS bằng tổng sát thương lên tất cả mục tiêu chia cho số giây của vòng. Mỗi lần dùng một hạt giống cố định từ 314159. Hai đội dùng cùng dãy, nhưng thứ tự bạo kích có thể khác. App lưu sẵn kết quả của 12 đội mẫu được tính bằng chính bộ mô phỏng này.</div><hr><b>Độ phủ</b>'+cell('Hồ sơ gốc','128')+cell('Hồ sơ khi tách hệ Lữ Hành','140')+cell('gcsim + 3 thử nghiệm','133 / 140')+cell('Bảng thiên phú và cung mệnh','131')+cell('Vũ khí mô phỏng','255 / 259')+cell('Bộ TDV mô phỏng','57 / 65')+cell('Hồ sơ kháng','353')+'<p class="desc space">Mục chỉ tra cứu chưa dùng được trong vòng xoay. Kachina, Lohen, Mitya, Nefer, Valeriy và hai Người Mẫu chỉ có dữ liệu tra cứu. Có mô hình không đồng nghĩa đã kiểm chứng mọi tương tác. Cấp đột phá dùng mốc đã mở khóa tối đa tại cấp đó.</p><hr><h3 class="gold">Giới hạn cần lưu ý</h3><div class="desc space"><p>Bản tích hợp gcsim thử nghiệm bổ sung Anastasya, Danica, Vesna, Buổi Đầu Của Lịch Sử, bộ Empyrean Sojourn và hai vũ khí Silverdawn, Torrents of Spring. Hệ số kỹ năng lấy từ bảng game. Khung hình, lượng nguyên tố, ICD, việc tích tầng, thời gian buff và điều kiện kích hoạt còn gần đúng.</p><p>Anastasya có E nhấn, E giữ và hai dạng Q. Việc phong ấn, giải ấn, tầng Polestar và lốc Phong được giản lược. Danica ưu tiên hỗ trợ, cần hai lần đánh Băng/Lôi cách nhau ít nhất 0,1 giây khi ngoài sân rồi đổi về để nhận dạng hộ vệ. Vesna dùng số hit Q tự chọn (mẫu đặt 3), chưa kiểm tra đủ tài nguyên từng lần E. Chuỗi phải hợp lệ khi chơi thật.</p><p>Ba nhân vật trên chưa mô phỏng đầy đủ cung mệnh, hạt năng lượng, khiên, đòn ngoài chuỗi và hiệu ứng riêng. Không dùng chênh lệch nhỏ để quyết định roll. Các mẫu dùng chỉ số minh họa, chưa hiệu chỉnh theo tài khoản cụ thể. Cấp 95/100 dùng chỉ số theo đường tăng trưởng. Quái mẫu không di chuyển hay đánh trả.</p><p>Nhật ký hiển thị các kiểm tra ICD và áp hệ mà bộ tính ghi nhận. Nguồn chưa xác minh hết ICD và thời điểm chốt chỉ số cho mọi đòn.</p></div><hr><h3>Nguồn tham khảo</h3><div class="desc space"><a target="_blank" rel="noopener" href="https://github.com/theBowja/genshin-db">genshin-db 5.2.18</a> · Bảng tiếng Việt và chỉ số. Ảnh nhân vật và nội dung game thuộc HoYoverse.<br><a target="_blank" rel="noopener" href="https://github.com/genshinsim/gcsim">gcsim</a> · Bản WebAssembly đã chỉnh sửa, AGPL-3.0. Mã nguồn kèm tệp phân phối.<br><a target="_blank" rel="noopener" href="https://keqingmains.com/misc/stellar/">KQM · Cơ chế phản ứng Tinh</a><br><a target="_blank" rel="noopener" href="https://library.keqingmains.com/characters/electro/danica">KQM · Danica</a> · <a target="_blank" rel="noopener" href="https://library.keqingmains.com/characters/cryo/anastasya">Anastasya</a> · <a target="_blank" rel="noopener" href="https://library.keqingmains.com/characters/anemo/vesna">Vesna</a><br><a target="_blank" rel="noopener" href="https://genshin-impact.fandom.com/wiki/Internal_Cooldown/Data">Genshin Wiki · ICD</a></div><details><summary>Giấy phép phần mềm</summary><pre>'+esc(DB.license)+'</pre></details>')
}
function cancelJob(){job=false;if(worker){worker.terminate();worker=null}serial++}
function simulateGroup(teams,full=true,done){
 if(job)return
 let cfgs
 try{cfgs=teams.map(t=>config(t,state))}catch(err){show('Cần kiểm tra','<p>'+esc(err.message)+'</p>');return}
 let id=++serial,results=[],binary=null
 job=true
 const bad=s=>{if(id!=serial)return;cancelJob();show('Chưa tính được','<p class="desc">Kiểm tra vũ khí, thời gian giữ đòn và thứ tự kỹ năng. Nếu cả đội mẫu cũng không chạy, hãy mở tệp bằng trình duyệt hỗ trợ WebAssembly, Web Worker và DecompressionStream.</p><div class="notice space" style="overflow-wrap:anywhere">'+esc(s)+'</div>',btn('close','Quay lại','wide'))}
 show('Đang tính DPS','<p class="desc" id="phase">Đang khởi động bộ tính trên thiết bị…</p><progress class="space" id="prog" max="'+teams.length+'" value="0"></progress>',btn('cancel','Dừng mô phỏng','wide'))
 try{
 if(!worker){
 let link=URL.createObjectURL(new Blob([$('#engine').textContent],{type:'text/javascript'}));worker=new Worker(link);URL.revokeObjectURL(link);binary=$('#binary').textContent.trim()
 }
 worker.onerror=e=>bad(e.message||'Trình duyệt chặn Web Worker.')
 worker.onmessage=e=>{
 let d=e.data
 if(d.id!=serial)return
 if(d.err){bad(d.err);return}
 results[d.index]=d.result
 if(full)CACHE.set(cfgs[d.index],d.result)
 $('#prog').value=results.length;$('#phase').textContent='Đã tính '+results.length+' / '+teams.length+' cấu hình'
 if(results.length==teams.length){job=false;closeBox();if(done)done(results);else{render();toast('Đã tính xong · '+state.trials+' lần mỗi đội')}}
 }
 worker.postMessage({id,binary,jobs:cfgs,trials:state.trials,full})
 }catch(e){bad(e.message)}
}
let ranked=[]
function runRank(){
 let type=sortMode,m=pp().party[rankIndex]
 let values=type=='c'?[0,1,2,3,4,5,6]:type=='r'?[1,2,3,4,5]:[...document.querySelectorAll('#rankpick input:checked')].map(x=>x.value)
 values=values.filter(v=>!(type==='a'?(v===m.a&&!m.a2):v==m[type]))
 if(values.length>8||!values.length){toast('Chọn từ 1 đến 8 phương án.');return}
 let names=[m[type],...values]
 const profiles=names.map((k,i)=>{let t=clone(pp());t.party[rankIndex][type]=k;if(type=='a'&&i)t.party[rankIndex].a2='';if(type=='w'&&i){delete t.party[rankIndex].wa;t.party[rankIndex].wl=Math.min(m.wl,DB.w[k].s.promotion.at(-1).maxlevel)}return t})
 simulateGroup(profiles,false,res=>{
 ranked=profiles
 $('#ranks').innerHTML='<h3>Kết quả · DPS đội</h3><p class="muted">So với build đang dùng. Phần trăm nhỏ có thể nằm trong dao động bạo kích.</p>'+res.map((r,i)=>({i,r})).sort((x,y)=>y.r.dps-x.r.dps).map(({i,r})=>{
 let d=res[0].dps?(r.dps/res[0].dps-1)*100:0
 let label=i===0&&type==='a'&&m.a2?DB.a[m.a].name+(m.a2==='two_only'?' (2 món)':' + '+DB.a[m.a2].name):({c:'C',r:'R'}[type]||'')+(DB[type]?.[names[i]]?.name||names[i])
 return '<div class="sep between"><div class="row fix">'+((type==='w'||type==='a')?gearImg(type,names[i],34):'')+'<div class="fix"><b>'+esc(label)+'</b><div>'+fmt(r.dps)+' DPS · <span class="'+(d>=0?'accent':'red')+'">'+(d>0?'+':'')+pct(d)+'</span></div><small>Cá nhân '+num(r.parts[rankIndex].dps*r.dur)+' ST/vòng</small></div></div>'+(i?btn('applyRank:'+i,'Dùng'):'<small>Hiện tại</small>')+'</div>'
 }).join('')
 $('#ranks').scrollIntoView({block:'nearest'})
 })
}
function download(file,obj){
 let l=document.createElement('a');l.download=file;l.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),8000)
}
function validTeam(t){
 const dict=(d,k)=>typeof k=='string'&&Object.hasOwn(d,k)&&d[k].sim
 if(!Array.isArray(t?.party)||t.party.length!=4||new Set(t.party.map(m=>ekIdentity(m.k))).size!=4||!Array.isArray(t.rot)||!t.rot.length||t.rot.length>120||!(t.dur>=5&&t.dur<=120))throw Error('Đội hình không hợp lệ')
 let T={name:String(t.name).slice(0,36),dur:+t.dur,party:t.party.map(m=>{
 if(!dict(DB.c,m.k)||!dict(DB.w,m.w)||m.a=='two_only'||!dict(DB.a,m.a)||m.a2&&(m.a=='no_set'||m.a2=='no_set'||!dict(DB.a,m.a2)||m.a2==m.a))throw Error('Thiếu dữ liệu nhân vật hoặc trang bị.')
 let h=build(m.k);for(let a of ['w','a','a2'])h[a]=m[a]||''
 for(let [k,max] of rows({l:100,wl:DB.w[h.w].s.promotion.at(-1).maxlevel,c:6,r:5,n:10,e:10,q:10})){h[k]=Math.round(cap(m[k],k=='c'?0:1,max))}
 if(m.goblet&&keys(types).slice(0,7).includes(m.goblet))h.goblet=m.goblet
 if(m.asc===h.l&&[20,40,50,60,70,80].includes(m.asc))h.asc=h.l
 if(m.wa===h.wl&&[20,40,50,60,70,80].includes(m.wa))h.wa=h.wl
 for(let k of keys(labels))h.stat[k]=cap(m.stat[k],0,k=='hp'?50000:2000)
 return h
 }),rot:t.rot.map(([i,a,n])=>{if(!Number.isInteger(i)||i<0||i>3||!Object.hasOwn(tnames,a))throw Error('Chuỗi lệnh không hợp lệ.');return [i,a,a=='W'?cap(n,.1,30):Math.round(cap(n,1,a=='N'?15:240))]})}
 config(T,state);return T
}
let imp=false
$('#file').onchange=async e=>{
 try{
 let f=e.target.files[0];if(!f)return;if(f.size>16000000)throw Error('Tệp quá lớn')
 let d=JSON.parse(await f.text())
 if(imp){
 if(d.type!='lab-data-73'||!d.t)throw Error('Cần tệp dữ liệu Teyvat Lab 7.3')
 let count=0,cloneT=clone(DB.t)
 for(let [k,t] of rows(d.t)){if(!Object.hasOwn(cloneT,k))continue
 for(let [sk,vars] of rows(t.p||{}))for(let [p,list] of rows(vars)){
 let old=cloneT[k].p[sk]?.[p]
 if(!Array.isArray(old)||!Array.isArray(list)||old.length!=list.length||!list.every(Number.isFinite))throw Error('Bảng thiên phú sai định dạng.')
 if(JSON.stringify(old)!=JSON.stringify(list)){cloneT[k].p[sk][p]=list;count++}
 }}
 DB.t=cloneT;toast('Đã thay '+count+' dãy hệ số tra cứu trong phiên này.')
 }else{
 if(!Array.isArray(d.teams)||d.type!='lab-team-1'||d.teams.length>200)throw Error('Cần tệp đội hình Teyvat Lab.')
 let a=d.teams.map(validTeam);saved.push(...a);remember();render();toast('Đã nhập '+a.length+' đội.')
 }
 }catch(err){toast('Không nhập được. '+err.message)}finally{e.target.value=''}
}
document.addEventListener('input',e=>{
 let el=e.target
 if(el.id=='query'){search=el.value;list()}
 if(el.dataset.field?.startsWith('stat.')){readMember();$('#prestats').innerHTML=previewMember()}
})
document.addEventListener('change',e=>{
 let k=e.target.dataset.field
 if(!k)return
 if(['w','a','a2','l','wl','r','asc','wa'].includes(k)){let y=modal.scrollTop;readMember();if(k==='w')delete member.wa;edit(editing,false);modal.scrollTop=y}
 if(k=='target')$('#resbox').innerHTML=resbox(val('target'))
 if(k=='repeat')rot[rIndex][2]=+val(k)
 if(k=='pause')rot[rIndex][2]=numVal(k)
 if(k=='repeat'||k=='pause')$('#actchips').innerHTML=chips({...pp(),rot},'rsel',rIndex)
 if(k=='rankIndex'){rankIndex=+val(k);$('#rankpick').innerHTML=rankPick();$('#ranks').innerHTML=''}
 if(['refLevel','refine','talLevel'].includes(k)){const y=modal.scrollTop,opens=[...modal.querySelectorAll('details')].map(d=>d.open);if($('[data-field="refLevel"]'))lv=numVal('refLevel');if($('[data-field="talLevel"]'))tl=+val('talLevel');if($('[data-field="refine"]'))refine=+val('refine');ref(refId,refBack,false);modal.querySelectorAll('details').forEach((d,i)=>{if(opens[i]!==undefined)d.open=opens[i]});modal.scrollTop=y}
})
modal.addEventListener('cancel',()=>{enkaStop();if(job)cancelJob()})
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-go]');if(!a)return
 let [op,x]=a.dataset.go.split(':'),i=+x
 if(op.startsWith('enka')&&!job){enkaCommand(op,x);return}
 if(op=='close'||op=='editback')enkaStop()
 if(job&&op!='close'&&op!='cancel')return
 switch(op){
 case 'close':case 'cancel':if(job)cancelJob();pickMode='';closeBox();break
 case 'page':page=x;section='c';search=filter=pickMode='';render();window.scrollTo(0,0);break
 case 'side':side=i;change();break
 case 'team':page='team';side=i;change();window.scrollTo(0,0);break
 case 'help':help();break
 case 'run':simulateGroup([pp()]);break
 case 'both':simulateGroup(state.teams);break
 case 'rankType':sortMode=x;render();break
 case 'rank':runRank();break
 case 'applyRank':state.teams[side]=clone(ranked[i]);change();simulateGroup([pp()]);break
 case 'env':env();break
 case 'envok':state.lvl=numVal('enemyLv');state.enemy=val('target');if(!state.enemy)state.res=numVal('res');state.targets=+val('targets');state.trials=+val('trials');state.teams.forEach((t,i)=>t.dur=numVal('dur'+i));change();break
 case 'preset':show('Chọn đội mẫu','<p class="muted">Thay đội '+(side?'B':'A')+' bằng một cấu hình minh họa. Đội đã lưu vẫn được giữ.</p>'+examples.map(([name],i)=>'<div class="between sep"><div><h3>'+name+'</h3><div style="margin-top:6px">'+face(preset(i).party,34)+'</div></div>'+btn('use:'+i,'Chọn')+'</div>').join(''));break
 case 'use':state.teams[side]=preset(i);change();break
 case 'copy':show('Sao chép đội','Ghi đè đội '+(side?'A':'B')+' bằng build và vòng xoay đang mở?',btn('copyok','Sao chép','prim wide'));break
 case 'copyok':state.teams[1-side]=clone(pp());side=1-side;change();break
 case 'detail':detail(i);break
 case 'log':mode='damage';logView();break
 case 'logMode':mode=x;logView();break
 case 'edit':edit(i);break
 case 'editback':pickMode='';edit(editing,false);break
 case 'editok':readMember();if(pp().party[editing].k!=member.k){
 let nextParty=pp().party.slice();nextParty[editing]=clone(member)
 let adapted=ekAdaptRotation(pp().rot,nextParty,new Set([editing]))
 if(adapted.rot.length>120){show('Chuỗi chưa hợp lệ','Vòng xoay sau khi đổi người vượt 120 bước. Hãy rút ngắn chuỗi.');break}
 pp().rot=adapted.rot;pp().name=DB.c[editing?pp().party[0].k:member.k].name+' · tùy chỉnh'
 }pp().party[editing]=clone(member);change();break
 case 'pick':readMember();section='c';pickMode='pick';search=filter='';show('Đổi nhân vật',filters(),'','editback');list();break
 case 'choose':pickMode='';if(member.k!=x)member=build(x);edit(editing,false);break
 case 'pickw':readMember();section='w';pickMode='w';search=filter='';show('Chọn vũ khí · '+DB.c[member.k].weaponText,filters(),'','editback');list();break
 case 'picka':readMember();section='a';pickMode='a';search=filter='';show('Chọn bộ thánh di vật',filters(),'','editback');list();break
 case 'picka2':readMember();section='a';pickMode='a2';search=filter='';show('Ghép bộ thánh di vật',filters(),'','editback');list();break
 case 'choosew':pickMode='';if(member.w!=x){member.w=x;delete member.wa;member.wl=Math.min(member.wl,DB.w[x].s.promotion.at(-1).maxlevel)}edit(editing,false);break
 case 'choosea':pickMode='';member.a=x;if(member.a==='no_set'||member.a===member.a2)member.a2='';edit(editing,false);break
 case 'choosea2':pickMode='';member.a2=x;edit(editing,false);break
 case 'seechar':readMember();ref(member.k,'editback');break
 case 'section':section=x;filter=search='';render();break
 case 'filter':filter=x;document.querySelectorAll('[data-go^="filter:"]').forEach(el=>el.classList.toggle('on',el===a));list();break
 case 'ref':ref(x);break
 case 'step':rotation(i);break
 case 'rot':case 'rotadd':rotation();break
 case 'rsel':rotation(i,false);break
 case 'newact':rIndex=-1;paintRot();break
 case 'actor':acting=i;if(rot[rIndex]){rot[rIndex][0]=i;if(!['N','W'].includes(rot[rIndex][1]))rot[rIndex][2]=1}paintRot();break
 case 'act':{
 let act=[acting,x,x=='Q'&&pp().party[acting].k=='vesna'?3:1]
 if(rIndex>=0)rot[rIndex]=act;else{rot.push(act);if(x=='W'||x=='N')rIndex=rot.length-1}
 paintRot();break}
 case 'left':case 'right':{let j=rIndex+(op=='left'?-1:1);if(rot[j]){[rot[j],rot[rIndex]]=[rot[rIndex],rot[j]];rIndex=j;paintRot()}break}
 case 'undo':rot.pop();rIndex=-1;paintRot();break
 case 'delete':rot.splice(rIndex,1);rIndex=-1;paintRot();break
 case 'dupe':rot.splice(rIndex,0,clone(rot[rIndex]));rIndex++;paintRot();break
 case 'rotok':if(!rot.some(v=>v[1]!='W')||rot.length>120){show('Chuỗi chưa hợp lệ','Cần từ 1 đến 120 bước, có ít nhất một đòn đánh.',btn('restoreRot','Sửa tiếp','wide'));break}pp().rot=rot;change();break
 case 'restoreRot':rotation(-1,false);break
 case 'save':show('Lưu đội '+(side?'B':'A'),'<label>Tên đội<input id="savename" maxlength="36" value="'+teamName(pp())+'"></label><div class="space">'+face(pp().party,46)+'</div>',btn('saveok','Lưu bản sao','prim wide'));break
 case 'saveok':pp().name=$('#savename').value.trim()||pp().name;saved.unshift(clone(pp()));change();toast(persist?'Đã lưu đội hình':'Đã lưu trong phiên. Xuất JSON để giữ lại.');break
 case 'load':state.teams[side]=clone(saved[i]);page='team';change();window.scrollTo(0,0);break
 case 'drop':show('Xóa đội đã lưu','Xóa “'+teamName(saved[i])+'” khỏi danh sách?',btn('dropok:'+i,'Xóa bản lưu','red wide'));break
 case 'dropok':saved.splice(i,1);change();break
 case 'export':download('Teyvat-doi-hinh.json',{type:'lab-team-1',teams:[...state.teams,...saved]});break
 case 'import':case 'datain':imp=op=='datain';$('#file').click();break
 case 'dataout':download('Teyvat-du-lieu-73.json',{type:'lab-data-73',...DB,c:Object.fromEntries(rows(DB.c).map(([k,{pic,...v}])=>[k,v])),w:Object.fromEntries(rows(DB.w).map(([k,{pic,...v}])=>[k,v])),a:Object.fromEntries(rows(DB.a).map(([k,{pic,...v}])=>[k,v]))});break
 }
})
render()
enkaBoot()
