# 背中の 棒など、いらない 部品を 外す：python3 -I drop.py seg.npz yの下限 zの下限（その四角より 後ろ・上に まるごと 入る 部品だけ）。もとは seg_all.npz に のこす
import sys,numpy as np
z=np.load(sys.argv[1]); V,F,c=z['V'],z['F'],z['c']; y0,z0=map(float,sys.argv[2:4]); np.savez(sys.argv[1].replace('.npz','_all.npz'),V=V,F=F,c=c); keep=np.ones(len(F),bool)
for u in np.unique(c):
    q=V[F[c==u]].reshape(-1,3)
    if q[:,1].min()>y0 and q[:,2].min()>z0: keep[c==u]=False
print('外した 面',(~keep).sum()); np.savez(sys.argv[1],V=V,F=F[keep],c=c[keep])
