import json,io,os,concurrent.futures,urllib.request
from PIL import Image
def save_webp(urls,dest,size,quality):
 if os.path.isfile(dest):return
 for u in urls:
  if not u:continue
  try:
   req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
   im=Image.open(io.BytesIO(urllib.request.urlopen(req,timeout=8).read())).convert('RGBA')
   im.thumbnail(size);im.save(dest,quality=quality,method=6);return
  except:pass
 print(dest,flush=True)
def handle_char(el):
 k,row=el
 save_webp([row.get('mihoyo_icon'),row.get('hoyowiki_icon'),'https://enka.network/ui/'+row.get('filename_icon','')+'.png' if row.get('filename_icon') else ''],'portraits/'+k+'.webp',(156,156),86)
def handle_weapon(el):
 k,row=el
 urls=[row.get('mihoyo_awakenIcon'),'https://enka.network/ui/'+row['filename_awakenIcon']+'.png' if row.get('filename_awakenIcon') else '',row.get('mihoyo_icon'),'https://enka.network/ui/'+row['filename_icon']+'.png' if row.get('filename_icon') else '']
 save_webp(urls,'weapons/'+k+'.webp',(80,80),80)
def handle_artifact(el):
 k,row=el
 urls=[row.get('mihoyo_flower') or row.get('flower'),'https://enka.network/ui/'+row['filename_flower']+'.png' if row.get('filename_flower') else '',row.get('mihoyo_circlet') or row.get('circlet'),'https://enka.network/ui/'+row['filename_circlet']+'.png' if row.get('filename_circlet') else '']
 save_webp(urls,'artifacts/'+k+'.webp',(80,80),80)
img=json.load(open('img.json'))
for d in ['portraits','weapons','artifacts']:os.makedirs(d,exist_ok=True)
with concurrent.futures.ThreadPoolExecutor(12) as pool:
 list(pool.map(handle_char,img['characters'].items()))
 list(pool.map(handle_weapon,img['weapons'].items()))
 list(pool.map(handle_artifact,img['artifacts'].items()))
