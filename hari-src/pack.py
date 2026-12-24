# 書き出し：絵を ゲーム用の大きさに。焼きこみの明るさは 最大値で割って 8ビットに（meta.json に倍率）
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from PIL import Image
import shutil, imageio.v3 as iio
D=sys.argv[1]; os.makedirs(D,exist_ok=True); mp=f'{D}/meta.json'; meta=json.load(open(mp)) if os.path.exists(mp) else dict(lm={},lmMean={},sky={})
if 'tex' in sys.argv:
    J=[('plank_c',84,2048),('plank_n',80,2048),('plank_r',62,1024),('beam_c',84,2048),('beam_n',78,2048),('beam_r',62,1024),('stone_c',82,1024),('stone_n',82,1024),('stone_r',62,512),('cloth_c',80,1024),('cloth_n',82,1024),('sack_c',84,1024),('sack_n',82,1024),('wool_c',84,1024),('wool_n',82,1024),('linen_c',84,1024),('linen_n',82,1024),('denim_c',84,1024),('denim_n',82,1024),('metal_c',82,1024),('metal_n',80,1024),('metal_rm',70,1024),('straw_c',84,512),('straw_n',82,512),('hay_c',86,2048),('hay_n',82,2048),('floor_c',85,2048),('floor_n',80,2048)]
    J+=[(n,q,4096) for n,q in(('plank_c',82),('plank_n',78),('beam_c',82),('beam_n',76),('floor_c',84),('floor_n',78))]
    def one(j):
        n,q,sz=j; im=Image.open(f'{OUT}/{n}.png').convert('RGB'); im=im.resize((sz,sz),Image.LANCZOS) if im.size[0]!=sz else im; im.save(f'{D}/{n}{"_4k" if sz==4096 else ""}.webp',quality=q,method=4)
    from concurrent.futures import ThreadPoolExecutor
    list(ThreadPoolExecutor(3).map(one,J))
    for f in('human.bin','human.json'):
        if os.path.exists(f'{OUT}/{f}'): shutil.copy(f'{OUT}/{f}',D)
import cv2
from dn import oidn
for m in('asa','yuu','yoru','ame'):
    p=f'{OUT}/lm_{m}.npy'
    if os.path.exists(p):
        a=np.load(p); ok=a.sum(-1)>0; a=oidn(a); M=float(np.percentile(a[ok].max(-1),97))*.8; l=np.clip(a/M,0,1).astype(np.float32); g=(srgb(l)*255).astype(np.float32)
        im=np.clip(g+np.random.default_rng(1).uniform(-.5,.5,g.shape)+.5,0,255).astype(np.uint8)[::-1]; Image.fromarray(im).save(f'{D}/lm_{m}.webp',quality=95,method=6,use_sharp_yuv=True); meta['lm'][m]=M; meta['lmMean'][m]=float(a[ok].mean())
    p=f'{OUT}/env_{m}.hdr'
    if os.path.exists(p): a=cv2.imread(p,-1); a=np.roll(a,-a.shape[1]//4,1); a=np.minimum(a,60); cv2.imwrite(f'{D}/env_{m}.hdr',a)
    p=f'{OUT}/out_{m}.hdr'
    if not os.path.exists(p): p=f'{OUT}/env_{m}.hdr'
    if os.path.exists(p): a=cv2.imread(p,-1)[...,::-1]; M=float(np.percentile(a,99.8)); a=np.roll(a,-a.shape[1]//4,1); Image.fromarray((srgb(np.clip(a/M,0,1))*255).astype(np.uint8)).save(f'{D}/sky_{m}.webp',quality=84,method=6); meta['sky'][m]=M
json.dump(meta,open(mp,'w')); print(meta)
