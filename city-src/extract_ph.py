"""fitout-assets(npm) の中の Poly Haven CC0 素材から画像だけを取り出す"""
import base64,struct,json,glob,os,io,re
from PIL import Image
from paths import *
for f in sorted(glob.glob(W+'/dl/fitout/package/models/*.js')):
    b=os.path.basename(f)[:-3]
    if b.endswith('-lite') or not re.match('wall|floor|fabric|timber',b): continue
    g=base64.b64decode(open(f).read().split('"')[1]); jl=struct.unpack('<I',g[12:16])[0]; j=json.loads(g[20:20+jl]); bo=20+jl+8; mt=j['materials'][0]; pb=mt['pbrMetallicRoughness']
    for nm,t in (('col',pb.get('baseColorTexture')),('orm',pb.get('metallicRoughnessTexture')),('nor',mt.get('normalTexture'))):
        if not t: continue
        tx=j['textures'][t['index']]; src=tx.get('source',tx.get('extensions',{}).get('EXT_texture_webp',{}).get('source')); bv=j['bufferViews'][j['images'][src]['bufferView']]; o=bo+bv.get('byteOffset',0); Image.open(io.BytesIO(g[o:o+bv['byteLength']])).convert('RGB').save(PH+f'{b}_{nm}.png')
