import json,io,os,concurrent.futures,urllib.request
from PIL import Image
def handle(el):
 k,row=el
 if os.path.isfile('portraits/'+k+'.webp'):return
 for u in [row.get('mihoyo_icon'),row.get('hoyowiki_icon'),'https://enka.network/ui/'+row.get('filename_icon','')+'.png']:
  try:
   im=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=8).read())).convert('RGBA')
   im.thumbnail((156,156));im.save('portraits/'+k+'.webp',quality=86);return
  except:pass
 print(k,flush=True)
os.makedirs('portraits',exist_ok=True)
with concurrent.futures.ThreadPoolExecutor(10) as pool:list(pool.map(handle,json.load(open('img.json'))['characters'].items()))
