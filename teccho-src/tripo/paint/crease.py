import sys,numpy as np,cv2
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
z=np.load(sys.argv[1]); V,F,c=z['V'],z['F'],z['c']; TH=float(sys.argv[3])
_,inv=np.unique(np.round(V*2e4).astype(int),axis=0,return_inverse=True); f=inv.ravel()[F]
N=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12); C=V[F].mean(1)
E=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); fi=np.tile(np.arange(len(F)),3); E=np.sort(E,1); k=np.lexsort((E[:,1],E[:,0])); E=E[k]; fi=fi[k]
s=(E[1:]==E[:-1]).all(1); a,b=fi[:-1][s],fi[1:][s]
d=C[b]-C[a]; conc=(N[a]*d).sum(1)>0; ang=np.degrees(np.arccos(np.clip((N[a]*N[b]).sum(1),-1,1)))
ok=np.where(conc,ang<TH,ang<TH*1.7)
g=connected_components(coo_matrix((np.ones(ok.sum()),(a[ok],b[ok])),shape=(len(F),len(F))),directed=False)[1]
np.savez(sys.argv[2]+'.npz',g=g); u,n=np.unique(g,return_counts=True); print(len(u),np.sort(n)[::-1][:25])
r=np.random.default_rng(3); col=r.uniform(60,240,(g.max()+1,3))
def view(sx,name,x0,x1,z0,z1,S=1500):
    k=S/max(x1-x0,z1-z0); w,h=int((x1-x0)*k),int((z1-z0)*k); im=np.full((h,w,3),255,np.uint8); vis=np.full((h,w),-1,np.int32)
    o=np.argsort(-C[:,1]*sx); 
    for i in o:
        if N[i,1]*sx>0: continue
        p=np.stack([(V[F[i],0]*sx-x0)*k,(z1-V[F[i],2])*k],1); 
        if p.max(0).min()<0 or p[:,0].min()>w or p[:,1].min()>h: continue
        p=(p*16).round().astype(np.int32); cv2.fillConvexPoly(im,p,(col[g[i]]*(.45+.55*abs(N[i,1]))).tolist(),shift=4); cv2.fillConvexPoly(vis,p,int(g[i]),shift=4)
    q,nn=np.unique(vis[vis>=0],return_counts=True)
    for i,m in zip(q,nn):
        if m>500: ys,xs=np.where(vis==i); j=np.argmin((ys-np.median(ys))**2+(xs-np.median(xs))**2); cv2.putText(im,str(i),(int(xs[j])-14,int(ys[j])+5),0,.45,(0,0,0),1,cv2.LINE_AA)
    cv2.imwrite(sys.argv[2]+name+'.png',im)
view(1,'_a',.34,.78,1.1,1.5,1000); view(1,'_a2',-.78,-.34,1.1,1.5,1000); view(-1,'_b',-.45,.45,.9,1.8); view(-1,'_b2',-.45,.45,0,.95,1000)
