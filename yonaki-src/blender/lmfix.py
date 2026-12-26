# 焼きこみに 残った 三日月形の 影（窓の下の腰板、x −1.25〜−1.06・y .52〜.71）を、同じ板の 19cm下の 明るさで うめる。
# 店の中の 光を 焼き直したら：node test/lmuv.js uv.json → S=作業場所 python3 lmfix.py uv.json → pack.py の lm
import json,sys,os,numpy as np
S=os.environ['S'];L=np.array(json.load(open(sys.argv[1])));K={(round(x*250),round(y*250)):(u,v) for x,y,u,v in L}
for t in('','d'):
    f=f'{S}/lm_in{t}.npy';a=np.load(f);H,W=a.shape[:2];px=lambda q:(H-1-int(q[1]*H),int(q[0]*W));b=a.copy();n=0
    for (x,y),q in K.items():
        if not(-1.25<=x/250<=-1.06 and .52<=y/250<=.71):continue
        s=K.get((x,y-48))
        if s:b[px(q)]=a[px(s)];n+=1
    np.save(f,b);print(t or '夜',n)
