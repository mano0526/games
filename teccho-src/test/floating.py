# 浮いている小道具を さがす：つながった かたまりごとに、すぐ下（12cm）に ほかの面が あるか
import numpy as np,sys
from collections import defaultdict
S=sys.argv[1];g=np.load(S+'/geo.npz');names=sorted({k.split('|')[0] for k in g.files})
P=[];O=[];
for n in names:
    ks={k.split('|')[1]:k for k in g.files if k.split('|')[0]==n};v=g[ks['P']] if 'P' in ks else None
    if v is None: print(list(ks)[:8]);break
    f=g[ks['F']].reshape(-1,3) if 'F' in ks else np.arange(len(v)).reshape(-1,3); P.append((n,v,f))
tri=np.concatenate([v[f] for n,v,f in P]); src=np.concatenate([np.full(len(f),i) for i,(n,v,f) in enumerate(P)])
mn=tri.min(1);mx=tri.max(1)
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
for i,(n,v,f) in enumerate(P):
    if not n.startswith('ph_') or 'glass' in n: continue
    q=np.round(v*400).astype(int);_,w=np.unique(q,axis=0,return_inverse=True);w=w.ravel();e=np.concatenate([f[:,[0,1]],f[:,[1,2]]]);c,l=connected_components(coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),shape=(w.max()+1,)*2),False);l=l[w]
    B=[]
    for k in range(c):
        p=v[l==k];B.append([*p.min(0),*p.max(0)])
    # 近い かたまりを まとめる
    B=np.array(B);par=list(range(len(B)))
    def fd(a):
        while par[a]!=a: a=par[a]
        return a
    if len(B)<900:
        for a in range(len(B)):
            o=np.where(((B[:,:3]-.03<=B[a,3:])&(B[:,3:]+.03>=B[a,:3])).all(1))[0]
            for b in o: par[fd(b)]=fd(a)
    G=defaultdict(list);[G[fd(a)].append(B[a]) for a in range(len(B))]
    for b in G.values():
        b=np.array(b);lo=b[:,:3].min(0);hi=b[:,3:].max(0);m=(src!=i)&(mn[:,0]<hi[0]+.05)&(mx[:,0]>lo[0]-.05)&(mn[:,1]<hi[1]+.05)&(mx[:,1]>lo[1]-.05)&(mx[:,2]>lo[2]-.12)&(mn[:,2]<hi[2]+.12)
        if not m.any(): print('浮いている',n,lo.round(2),hi.round(2))
