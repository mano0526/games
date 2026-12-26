# 低い画質（スマホ など）用に 半分の大きさの絵を teccho/t2/ に 作る： python half.py /…/teccho
import sys,os,glob
from multiprocessing import Pool
from PIL import Image
D=sys.argv[1]
def f(p):
    n=os.path.basename(p); o=f'{D}/t2/{n}'
    if os.path.exists(o) and os.path.getmtime(o)>=os.path.getmtime(p): return 0
    im=Image.open(p); im=im.resize((max(1,im.width//2),max(1,im.height//2)),Image.LANCZOS); im.save(o,quality=62,subsampling='4:4:4',speed=5); return os.path.getsize(o)
if __name__=='__main__':
    os.makedirs(D+'/t2',exist_ok=True); L=[p for p in glob.glob(D+'/t/*.avif') if not os.path.basename(p).startswith(('lm','sky','cloth_d','knit_d','leather_d'))]
    with Pool(3) as q: q.map(f,L,chunksize=1)
    print(len(L),'枚 元',round(sum(os.path.getsize(p) for p in L)/1e6,1),'MB → 半分',round(sum(os.path.getsize(p) for p in glob.glob(D+'/t2/*'))/1e6,1),'MB')
