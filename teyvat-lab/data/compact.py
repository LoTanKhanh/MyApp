from check import *
import os,base64
F=lambda path:base64.b64encode(open(path,'rb').read()).decode()
def take(v,s):
 return {j:v.get(j) for j in s.split() if v.get(j)!=None}
B={}
for t in ['character','weapon','artifact','enemy']:
 n=t+'s' if t!='enemy' else 'enemies'
 K=ids(t) if t!='enemy' else {}
 A=B[t[0]]={}
 for k,v in V[n].items():
  row=A[k]=take(v,'name rarity weaponText weaponType elementText substatText mainStatText effect2Pc effect4Pc effect1Pc')
  row['en']=D[n][k]['name'];row['sim']=K.get(v['id'])
  if n in S:row['s']=S[n][k] if t!='enemy' else S[n][k]['resistance']
  if t=='character':
   row['el']=v['elementType'].split('_')[-1].lower()
   row['pic']=F('portraits/'+k+'.webp')
   if k in ['danica','vesna','anastasya']:row['sim']=k
  if t=='artifact':
   row['pic']=F('artifacts/'+k+'.webp')
   if k in ['epochaladvent','empyreansojourn']:row['sim']=k
  if t=='weapon':
   row['pic']=F('weapons/'+k+'.webp')
   row['r']=[v.get('r'+str(i),{}).get('description','')for i in range(1,6)]
   if k in ['silverdawn','torrentsofspring']:row['sim']=k
ele=dict(geo='Nham',anemo='Phong',dendro='Thảo',electro='Lôi',cryo='Băng',hydro='Thủy',pyro='Hỏa')
for k in ['aether','lumine']:
 x=B['c'].pop(k)
 for e,vi in ele.items():
  B['c'][k+e]=dict(x,el=e,name=k.title()+' · '+vi,elementText=vi,sim=k+e,tkey='traveler'+e,en=k+' '+e)
B['t']={}
for k,t in V['talents'].items():
 B['t'][k]=dict(skill={a:take(v,'name description attributes') for a,v in t.items() if a.startswith(('combat','passive')) and type(v)==dict},p=S['talents'][k],con=[take(v,'name description') for a,v in V['constellations'].get(k,{}).items() if re.match('^c[1-6]$',a)])
B['curve']={n:C[n]for n in ['weapons','characters']}
B['license']='\n\n'.join(open(f).read()for f in ['package/LICENSE','go/LICENSE','gcsim-main/LICENSE-MIT','gcsim-main/LICENSE'])
print([(k,len(B[k]),sum(bool(v.get('sim')) for v in B[k].values()))for k in ['c','w','a','e']])
print([(k,v['sim']) for k,v in B['c'].items() if v['sim']!=k][:24])
print([k for k in B['w'] if not B['w'][k]['sim']])
print([k for k in B['c'] if k not in B['t'] and not B['c'][k].get('tkey')])
json.dump(B,open('lib.json','w'),ensure_ascii=False,separators=(',',':'))
