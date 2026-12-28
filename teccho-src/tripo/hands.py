# 指の 分かれていない 手（ミトン）を、もう 取りこんだ人の 手（手首から 先が 別の部品の 手ぶくろ）と 入れかえる。mat.py の 2回目の あと・pack.py の 前に
# python3 hands.py 出力の頭 骨.json teccho の場所 もとの人 切る所（もとの 形の |x| m。腕時計や そで口の 下） 太さ ［手ぶくろの 色 6けた］
import sys,json,numpy as np,cv2; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
K,SJ,D,DN,CUT,TH=sys.argv[1:7]; CUT=float(CUT); TH=float(TH); S=json.load(open(SJ)); B=[b[0] for b in S['bones']]; bp=lambda n:np.array(S['bones'][B.index(n)][2])
z=dict(np.load(K+'.npz')); P,F,A=z['P'],z['F'],z['A']; c=cv2.imread(K+'_c.png'); m=cv2.imread(K+'_m.png')
j=json.load(open(f'{D}/h/{DN}.json')); b=open(f'{D}/h/{DN}.bin','rb').read(); o=0; r=[]
for dt,w in(('<i2',4),('<i2',4),('<u2',2),('u1',4),('u1',4)): a=np.frombuffer(b,dt,j['n']*w,o).reshape(-1,w); o+=a.nbytes; r.append(a)
f=np.frombuffer(b,'<u2' if j['w']==2 else '<u4',j['f'],o).reshape(-1,3).astype(int); p=r[0][:,:3]/32767*j['s']; n=r[1][:,:3]/32767; u=r[2]/65535; si,sw=r[3],r[4]
dc=cv2.imread(f'{D}/h/{DN}_c.webp'); dm=cv2.imread(f'{D}/h/{DN}_n.webp')
q=np.unique(np.round(p*1e4).astype(int),axis=0,return_inverse=True)[1].ravel()[f]; E=np.r_[q[:,[0,1]],q[:,[1,2]]]; nn=q.max()+1; cc=connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(nn,nn)),directed=False)[1][q[:,0]]
H,W=c.shape[:2]; T=W//4; sc_=np.zeros((T,W,3),np.uint8); sm=np.zeros((m.shape[1]//4,m.shape[1],3),np.uint8); fc=P[F].mean(1); keep=np.ones(len(F),bool); add=[]
hd=np.isin(z['si'][np.arange(len(P)),z['sw'].argmax(1)],[i for i,x in enumerate(B) if x[0] in 'hg'])[F].all(1); uv=z['U'][F[hd]].mean(1); br=np.median(c[(uv[:,1]*(H-1)).astype(int),(uv[:,0]*(W-1)).astype(int)].astype(float),0); br=np.array([int(sys.argv[7][i:i+2],16) for i in(4,2,0)],float) if len(sys.argv)>7 else br; print('手の 色 BGR',br)
_q=np.unique(np.round(A*2e4).astype(int),axis=0,return_inverse=True)[1].ravel()[F]; _E=np.r_[_q[:,[0,1]],_q[:,[1,2]]]; _n=_q.max()+1; _c=connected_components(coo_matrix((np.ones(len(_E)),(_E[:,0],_E[:,1])),shape=(_n,_n)),directed=False)[1][_q[:,0]]
_o=np.abs(A[F].mean(1)[:,0])>CUT; arm=np.isin(_c,[k for k in np.unique(_c[_o]) if (_c==k).sum()>4000])   # 腕と つながっている 物だけ 切る（時計は のこす）
for s in(0,1):
    h=bp(f'h{s}'); d=bp(f'g{s}31')-h; d/=np.linalg.norm(d); sd=np.sign(h[0]); C=p[f].mean(1); t=(C-h)@d; near=(C[:,0]*sd>.3)&(np.linalg.norm(C-h,axis=1)<.25)
    k=max((k for k in np.unique(cc[near&(t>.06)]) if (cc==k).sum()<4000),key=lambda k:((cc==k)&near).sum()); sel=np.where(cc==k)[0]; vi,fi=np.unique(f[sel],return_inverse=True); fi=fi.reshape(-1,3); x=p[vi].copy(); t=(x-h)@d
    cu=(np.sign(P[F].mean(1)[:,0])==sd)&(np.abs(A[F].mean(1)[:,0])>CUT)&arm; ed=P[(np.abs(np.abs(A[:,0])-CUT)<.012)&(np.sign(P[:,0])==sd)]; e0=(ed.min(0)+ed.max(0))/2; te=(e0-h)@d; keep&=~cu
    y=np.zeros_like(x); ws=sw[vi]/sw[vi].sum(1,keepdims=True)   # 指は 自分の 骨を 中心に、手のひらは 手の じくを 中心に 太らせる
    for q_ in range(4):
        for bi in np.unique(si[vi][:,q_]):
            r_=np.where(si[vi][:,q_]==bi)[0]; bn=B[bi]; a_,d_=(bp(bn),bp(bn[:-1]+str(int(bn[-1])+1))-bp(bn)) if bn[0]=='g' and bn[-1]<'4' else (h,d); d_=d_/np.linalg.norm(d_); pr=a_+np.outer((x[r_]-a_)@d_,d_); y[r_]+=ws[r_,q_][:,None]*(pr+(x[r_]-pr)*TH)
    x=y; w0=x[t<t.min()+.012]; g0=(w0.min(0)+w0.max(0))/2; t0=(g0-h)@d; bl=np.clip((.05-t)/(.05-t0),0,1); bl=bl*bl*(3-2*bl); x+=bl[:,None]*(e0-g0-d*.006); print('手',s,'継ぎ目 t %.3f → %.3f'%(t0,te),'三角',len(fi),'けした',cu.sum())
    N=np.linalg.svd(x-x.mean(0),full_matrices=False)[2][2]; wd=np.cross(d,N); fn=np.cross(x[fi[:,1]]-x[fi[:,0]],x[fi[:,2]]-x[fi[:,0]])@N>0; a2=np.c_[(x-h)@d,(x-h)@wd]; lo=a2.min(0); k_=.94/np.ptp(a2,0).max(); a2=(a2-lo)*k_+.03
    for sg in(0,1):
        ff=fi[fn==bool(sg)]; vv,gi=np.unique(ff,return_inverse=True); gi=gi.reshape(-1,3); tx=s*2+sg; U=(a2[vv]+[tx,0])/4   # 4つの ます
        for im,src in((sc_,dc),(sm,dm)):
            R=im.shape[0]; h_,w_=src.shape[:2]; hit=np.zeros(im.shape[:2],np.uint8)
            for tr in gi:
                A_=(U[tr]*4*R).astype(np.float32); B_=(u[vi[vv[tr]]]*[w_,h_]).astype(np.float32); l=np.floor(A_.min(0)).astype(int)-1; q_=np.ceil(A_.max(0)).astype(int)+2; l=np.maximum(l,0); q_=np.minimum(q_,[im.shape[1],R]); sz=tuple(int(v) for v in q_-l)
                if min(sz)<1: continue
                M_=cv2.getAffineTransform(A_-l.astype(np.float32),B_); pa=cv2.warpAffine(src,M_,sz,flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); mk=np.zeros(sz[::-1],np.uint8); cv2.fillConvexPoly(mk,((A_-l)*16).round().astype(np.int32),255,shift=4); v=im[l[1]:q_[1],l[0]:q_[0]]; v[mk>0]=pa[mk>0]; hit[l[1]:q_[1],l[0]:q_[0]]|=mk
            from scipy.ndimage import distance_transform_edt as dt_; X=slice(tx*R,(tx+1)*R); ix=dt_(hit[:,X]==0,return_distances=False,return_indices=True); im[:,X]=im[:,X][ix[0],ix[1]]
        add.append((x[vv],n[vi[vv]],U,si[vi[vv]],sw[vi[vv]],gi))
g=sc_.astype(float).mean(2); g=np.clip(g/np.median(g),.55,1.5)[...,None]; c=np.r_[c,np.clip(g*br,0,255).astype(np.uint8)]; m=np.r_[m,sm]; z['U']=z['U']*[1,.8]
F=F[keep]; vs=np.unique(F); mp=np.full(len(P),-1); mp[vs]=np.arange(len(vs)); F=mp[F]; o={k:z[k][vs] for k in('P','N','U','si','sw','A')}
for x,nr,U,a,w,fi in add: q=len(o['P']); F=np.r_[F,fi+q]; o['P']=np.r_[o['P'],x]; o['N']=np.r_[o['N'],nr]; o["U"]=np.r_[o['U'],np.c_[U[:,0],.8+U[:,1]*4*.2]]; o['si']=np.r_[o['si'],a]; o['sw']=np.r_[o['sw'],w]; o['A']=np.r_[o['A'],x]
z.update(o); z['F']=F; z={k:(v.astype(np.float32) if k in('P','N','A') else v) for k,v in z.items()}; np.savez(K+'h.npz',**z); cv2.imwrite(K+'h_c.png',c); cv2.imwrite(K+'h_m.png',m); print('点',len(z['P']),'三角',len(F),c.shape,m.shape)
