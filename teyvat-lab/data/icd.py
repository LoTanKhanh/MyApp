from pathlib import Path as P
import re,json
lib=json.load(open('lib.json'))
d=P('gcsim-main/internal/characters')
g=P('gcsim-main/pkg/core/attacks/icd_groups.dm.go').read_text()
times=dict(re.findall(r'ICDGroup(\w+):\s+(\d+),',g))
patterns={k:''.join(str(int(float(x)))for x in v.split(',') if x.strip())for k,v in re.findall(r'ICDGroup(\w+):\s+\{(.*?)\}',g.split('var ICDGroupDamageSequence')[0])}
for config in d.rglob('config.yml'):
 m=re.search(r'^name: (\w+)',config.read_text(),re.M)
 if not m or m[1] not in lib['c']:continue
 key=m[1]
 folder=config.parent
 files=list(folder.glob('*.go'))
 if 'traveler' in str(folder):files.extend((d/'traveler/common'/folder.parent.name).rglob('*.go'))
 out=[]
 for f in sorted(files):
  if 'zz_' in f.name or 'test' in f.name:continue
  s=f.read_text()
  for match in re.finditer(r'info.AttackInfo\{([^{}]*?)\}',s,re.S):
   info=match[1]
   def field(s):
    m=re.search('(?:^|\\n)\\s*'+s+r':\s*([^\n]+)',info)
    return m[1].split('//')[0].strip().rstrip(',') if m else ''
   tag=field('ICDTag').split('ICDTag')[-1]
   group=field('ICDGroup').split('ICDGroup')[-1] or 'Default'
   gauge=field('Durability')
   ele=field('Element').split('.')[-1]
   if not tag or group not in times or not re.fullmatch(r'\d+(\.\d+)?',gauge) or float(gauge)==0:continue
   name=field('Abil').split('"')
   n=name[1] if len(name)>1 and name[1] else f.stem
   if '%' in n or len(n)>64:n=f.stem
   if n==f.stem:n=field('AttackTag').split('AttackTag')[-1] or n
   row=[n,tag,group,round(float(gauge)/25,2),ele]
   if row not in out:out.append(row)
 if out:lib['c'][key]['icd']=out
print('icd',sum(bool(v.get('icd')) for v in lib['c'].values()),'characters',sum(len(v.get('icd',[])) for v in lib['c'].values()),'lines')
print(lib['c']['sandrone']['icd'][:5]);print([k for k,v in lib['c'].items() if v['sim'] and not v.get('icd')])
lib['icd']={k:[int(v)/60,patterns[k]]for k,v in times.items()}
json.dump(lib,open('lib.json','w'),ensure_ascii=False,separators=(',',':'))
