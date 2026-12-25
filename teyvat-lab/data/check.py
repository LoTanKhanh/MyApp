import json,re
D=json.load(open('en.json'));V=json.load(open('vi.json'));S=json.load(open('stats.json'));C=json.load(open('curve.json'))
def ids(t):
 s=open('gcsim-main/pkg/catalog/'+t+'.dm.go').read()
 return {int(i):v for i,v in re.findall(r'(?:SetId|\bId):\s+(\d+),[^}]*?Key:\s+"(\w+)"',s)}
if __name__=='__main__':
 for t in ['character','artifact','weapon']:
  I=ids(t);print(len(I),[k for k,v in D[t+'s'].items() if v['id'] not in I]);print(list(I.items())[-5:])
 print(S['characters']['anastasya'],str(S['talents']['anastasya'])[:160]);print(D['talents']['anastasya']['combat2']['attributes']['labels'])
 for k in ['anastasya','danica','vesna']:
  x=D['talents'][k]
  print(k, x['combat2']['description'],x['combat3']['description'])
  if k=='anastasya':print(x['passive1']['description'],x['passive2']['description'],x['passive3']['description'],x['combat3']['attributes']['labels'])
