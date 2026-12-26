"""髪・服の .pack（ara3d-data の MakeHuman 部品、CC0）→ npz と絵。 python3 -I pack.py assetsフォルダ 部品の名前 出力の名前 [絵の大きさ]"""
import sys,gzip,struct,json,numpy as np
from PIL import Image
A,nm,out=sys.argv[1:4];sz=int(sys.argv[4]) if len(sys.argv)>4 else 1024
b=gzip.decompress(open(f'{A}/proxies/{nm}.pack','rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n;o+=-o%4;T=dict(Uint32Array='<u4',Float32Array='<f4',Uint8Array='u1',Uint16Array='<u2')
a={k['name']:np.frombuffer(b,T[k['type']],k['length'],o+k['offset']) for k in h['arrays']}
np.savez_compressed(out+'.npz',scale=np.array(h['meta']['scale']),**{k:a[k] for k in('refs','weights','offsets','faceSizes','faceVerts','faceUVs','uvs')})
print(nm,len(a['faceSizes']),'面',list(a),h['meta'].get('scale'))
