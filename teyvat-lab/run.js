function run(cfg,count,full=true){
 let init=JSON.parse(initializeAggregator(cfg))
 if(init.error)throw Error(init.error)
 for(let i=0;i<count;i++){
  let y=simulate(314159+i)
  if(typeof y==='string')throw Error(JSON.parse(y).error)
  const ret=aggregate(y);if(typeof ret==='string'&&ret.includes('error'))throw Error(JSON.parse(ret).error)
 }
 let pack=flush()
 if(!pack.result)throw Error(pack.error||'Không tổng hợp được dữ liệu')
 const data=JSON.parse(pack.result),r=data.statistics
 const d={dps:r.dps.mean,sd:r.dps.sd,tot:r.total_damage?.mean||r.duration.mean*r.dps.mean,dur:r.duration.mean,n:count,parts:r.character_dps.map((v,i)=>({dps:v.mean,time:r.field_time[i]?.mean||0,base:init.character_details[i]?.snapshot,skills:Object.entries(r.source_dps[i]?.sources||{}).map(([name,x])=>[name,x.mean*r.duration.mean,r.source_damage_instances[i]?.sources?.[name]?.mean]).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0))}))}
 if(!full)return d
 const log=JSON.parse(sample(cfg,'314159'))
 if(log.error)throw Error(log.error)
 d.events=[];let hits=0,apps=0;d.actions=0
 for(const row of log.logs){
  let {frame,logs:l,event,msg,char_index:i}=row,v='',key=''
  if(event=='damage'){hits++;key=l.abil;v=Math.round(l.damage)}
  else if(event=='element'&&msg=='application'){apps++;key=l.abil||msg;v=l.applied_ele+(Number.isFinite(l.dur)?' '+Number((l.dur/25).toFixed(2))+'U':'')}
  else if(event=='element'&&msg.startsWith('Updating polestar')){key='Polestar';v=l.new_stacks+' tầng'}
  else if(event=='icd'&&msg=='ele icd check'){key='Tag '+l.tag+' · Nhóm '+l.grp+' · Đếm '+l.counter;v=l.val?'Cho phép':'Chặn'}
  else if(event=='action'&&msg.startsWith('executed')&&!/swap|wait/.test(msg)){key=msg.slice(9);v='Đã dùng';d.actions++}
  else if(event=='status'&&l.key&&(msg.includes('mod added')||msg.includes('mod refreshed'))){key=l.key;v=l.expiry>0?'→ '+(l.expiry/60).toFixed(1)+'s':'Duy trì'}
  else continue
  d.events.push([frame,i,event,key,v,l.crit||false,l.ele||''])
 }
 for(let a=0;a<d.events.length;){
  if(d.events[a][2]!=='status'){a++;continue}
  let b=a+1
  while(b<d.events.length&&d.events[b][2]==='status'&&d.events[b][0]===d.events[a][0])b++
  if(b-a>1)d.events.splice(a,b-a,...d.events.slice(a,b).sort((x,y)=>x[1]-y[1]||(x[3]<y[3]?-1:x[3]>y[3]?1:x[4]<y[4]?-1:x[4]>y[4]?1:0)))
  a=b
 }
 d.hits=hits;d.apps=apps
 return d
}
