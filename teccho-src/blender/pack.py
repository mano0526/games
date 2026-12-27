# 形・光・骨 → raw.bin/raw.json（このあと pack.mjs で 圧縮）
import numpy as np,json,os,sys,cv2; from PIL import Image; from scipy.spatial import cKDTree
S=os.environ['TS']; D=sys.argv[1]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); J=json.load(open(f'{S}/scene.json')); B=[]; off=0; M=[]
g3=lambda a:np.stack([a[...,0],a[...,2],-a[...,1]],-1).astype('f4')
def blob(a):
    global off
    b=a.tobytes(); b+=b'\0'*(-len(b)%16); B.append(b); o=off; off+=len(b); return o
def mesh(name,**A):
    F=A.pop('F'); n=len(next(iter(A.values()))[1]); d=dict(name=name,n=n,i=[blob(F.astype('u4').ravel()),F.size],a={}); 
    for k,(t,v) in A.items(): d['a'][k]=[blob(v),t]
    M.append(d); return d
nq=lambda N:('oct',np.c_[np.clip(N,-1,1),np.zeros(len(N))].astype('f4'))
u8=lambda a:('u8',np.clip(np.round(a*255),0,255).astype('u1'))
def weld(F,*A):   # 同じ点を まとめる
    K=np.concatenate([np.round(a.reshape(len(a),-1).astype('f8'),4) for a in A],1); u,ix,iv=np.unique(K,axis=0,return_index=True,return_inverse=True); iv=iv.ravel(); return iv[F],ix
geo=np.load(f'{S}/geo.npz'); pv=np.load(f'{S}/pv.npz') if os.path.exists(f'{S}/pv.npz') else {}; names=sorted({k.split('|')[0] for k in geo.files}); PM=max(1e-3,float(np.percentile(np.concatenate([pv[k].max(1) for k in pv.files if k!='probe__pv']),99.5))) if pv else 1
pvn=np.load(f'{S}/pvn.npz') if os.path.exists(f'{S}/pvn.npz') else None; PMN=max(1e-3,float(np.percentile(np.concatenate([pvn[k].max(1) for k in pvn.files if k!='probe__pv']),99.5))) if pvn else 1
def fill(L,P,N):   # ほかの物に 埋まって 真っ黒に 焼けた 点を、近くの 同じ向きの 点の 明るさで うめる（はしごの 横棒が 黒かった）
    v=L.max(1); lim=.03*max(1e-6,float(np.median(v))); b=np.where(v<lim)[0]; g=np.where(v>=lim)[0]
    if not len(b) or len(g)<8: return L
    k=min(24,len(g)); L=L.copy(); d,j=cKDTree(P[g]).query(P[b],k=k,distance_upper_bound=1.6); ok=np.isfinite(d); j=np.where(ok,j,0); n=np.einsum('ijk,ik->ij',N[g][j],N[b]); w=ok*np.clip(n,0,1)/(d.clip(0,9)+.05); s=w.sum(1); h=s>0; L[b[h]]=((L[g][j]*w[...,None]).sum(1)/s.clip(1e-9)[:,None])[h]; return L
c3=lambda L,m:np.clip(L/m,0,1)**(1/3)
if 'nogeo' not in sys.argv:
    for nm in names:
        m,k=nm.split('__'); P,N,U,T,E,F=[geo[f'{nm}|{a}'] for a in 'PNUTEF']
        if m=='probe': continue
        tint=np.c_[np.clip(T,0,1)**(1/2.2),np.clip(E,0,1)]; A=dict(pos=('f3',g3(P)),nor=nq(g3(N)),uv=('f2',U.astype('f4')),tint=u8(tint))
        if k=='lm': Q=geo[f'{nm}|Q']; A['lm']=('u16',np.round(np.clip(Q,0,1)*65535).astype('u2'))
        else: L=fill(pv[nm],P,N) if nm in pv else np.ones_like(P)*.1; A['bk']=u8(np.c_[c3(L,PM),np.ones(len(P))]); pvn is not None and A.update(bkn=u8(np.c_[c3(fill(pvn[nm],P,N),PMN),np.ones(len(P))]))
        mesh(nm,F=F,**A)
    if os.path.exists(f'{S}/mv.npz'):
        z=np.load(f'{S}/mv.npz')
        for k in sorted({q.rsplit('|',1)[0] for q in z.files}): P,N,U,T,E,F=[z[f'{k}|{a}'] for a in 'PNUTEF']; mesh('mv_'+k.replace('|','__'),F=F,pos=('f3',g3(P)),nor=nq(g3(N)),uv=('f2',U.astype('f4')),tint=u8(np.c_[np.clip(T,0,1)**(1/2.2),np.clip(E,0,1)]))
    bz=np.load(f'{S}/brk.npz')
    for k in sorted(set() if J.get('cfg',{}).get('map') else {'|'.join(q.split('|')[:3]) for q in bz.files}): n,i,mt=k.split('|'); P,N,U,F=[bz[f'{k}|{a}'] for a in 'PNUF']; mesh(f'brk_{n}__{mt}',F=F,pos=('f3',g3(P)),nor=nq(g3(N)),uv=('f2',U.astype('f4')),tint=u8(np.c_[np.ones((len(P),3)),np.zeros(len(P))]))
# 光の格子
def grid(pv,PM):
    pr=dict(max=PM); q=pv['probe__pv'].reshape(-1,6,4,3).mean(2); nx,ny,nz=J['probe']['x'][2],J['probe']['y'][2],len(J['probe']['z']); q=q.reshape(nz,ny,nx,6,3); d=q.sum((3,4)); bad=d<.02*min(1,float(np.median(d))/1.)
    for _ in range(4):
        W=(~bad).astype(float); s=np.zeros_like(q); w=np.zeros_like(W)
        for ax,sh in((0,1),(0,-1),(1,1),(1,-1),(2,1),(2,-1)): r=np.roll(q*W[...,None,None],sh,ax); v=np.roll(W,sh,ax); s+=r; w+=v
        ok=bad&(w>0); q[ok]=s[ok]/w[ok][:,None,None]; bad&=~ok
    q=np.moveaxis(q,3,0); a=np.concatenate([q,np.ones((*q.shape[:-1],1))],-1).astype('f2'); pr.update(o=blob(a),dim=[nx,ny,nz*6],nz=nz,z=J['probe']['z'],x0=J['probe']['x'][0],y0=J['probe']['y'][0],st=J['probe']['x'][1],nx=nx,ny=ny); print('光の格子',q.mean((1,2,3)).round(3).tolist()); return pr
pr=grid(pv,PM) if pv else dict(max=PM); prn=grid(pvn,PMN) if pvn else None
MP=J.get('cfg',{}).get('map'); DOCK=bool(MP)   # 銃・兵士は 港の world.bin だけに 入れる
sj=dict(bones=[]); parts=[]
if not DOCK:
 # 銃
 for g in('ar','sg','sm','mg','pi','dm','br','db','rv'):
     z=np.load(f'{S}/gun_{g}.npz')
     for k in sorted({q.split('|')[0] for q in z.files}): P,N,E,F=[z[f'{k}|{a}'] for a in 'PNEF']; mesh(f'gun_{g}:{k}',F=F,pos=('f3',P.astype('f4')),nor=nq(N),edge=u8(np.repeat(E[:,None],4,1)))
 if os.path.exists(f'{S}/gun_sn.npz'):
     z=np.load(f'{S}/gun_sn.npz')
     for k in sorted({q.split('|')[0] for q in z.files}): P,N,U,F=[z[f'{k}|{a}'] for a in 'PNUF']; mesh(f'gun_sn:{k}',F=F,pos=('f3',P.astype('f4')),nor=nq(N),uv=('f2',U.astype('f4')))
 # 兵士
 z=np.load(f'{S}/sol.npz'); sj=json.load(open(f'{S}/sol.json')); parts=['cloth','nylon','web','poly','patch','rub','glove','skin','knit','eye','hcov','lens','boot']; bn=[b[0] for b in sj['bones']]; X={k:[] for k in 'PNAis'}; F=[]; ID=[]; o=0
 for i,p in enumerate(parts): n=len(z[f'{p}|P']); X['P'].append(z[f'{p}|P']); X['N'].append(z[f'{p}|N']); X['A'].append(z[f'{p}|A']); X['i'].append(z[f'{p}|si']); X['s'].append(z[f'{p}|sw']); F.append(z[f'{p}|F']+o); ID.append(np.full(n,i)); o+=n
 P,N,A,si,sw=[np.concatenate(X[k]) for k in 'PNAis']; F=np.concatenate(F); ID=np.concatenate(ID)
 def smesh(name,F): u=np.unique(F); mp=np.zeros(len(P),int); mp[u]=np.arange(len(u)); mesh(name,F=mp[F],pos=('f3',g3(P[u])),nor=nq(g3(N[u])),si=('u8',si[u].astype('u1')),sw=('u8',sw[u].astype('u1')),pd=u8(np.c_[ID[u]/255.,A[u],np.zeros((len(u),2))])); print(name,len(u),len(F))
 smesh('soldier',F); arm=[i for i,b in enumerate(bn) if b[0] in 'aewhg' and b[1:2] in('0','1')]; wa=((sw*np.isin(si,arm)).sum(1)>150)&(np.abs(P[:,0])>.30); okp=np.isin(ID,[parts.index(q) for q in('cloth','glove','rub')]); smesh('arms',F[(wa&okp)[F].all(1)])
 sj['bones']=[[b[0],b[1],g3(np.array(b[2])).round(5).tolist()] for b in sj['bones']]
open(f'{S}/raw.bin','wb').write(b''.join(B))
def L3(p): return [round(p[0],4),round(p[2],4),round(-p[1],4)]
meta=dict(cfg={**J.get('cfg',{}),'rs':1},mesh=M,probe=pr,bones=sj['bones'],parts=parts,sun=L3(J['sun']),sunc=J['sunc'],sky=J['sky'],lamp=[dict(p=L3(l['p']),d=L3(l['d']),c=l['c'],e=l['e'],a=l['a'],k=l['k']) for l in J['lamp']],col=[[*L3(c[:3]),round(c[3],3),round(c[5],3),round(c[4],3),round(c[6],4),c[7]] for c in J['col']],ramp=[[*L3(r[:3]),*L3(r[3:6]),*r[6:]] for r in J['ramp']],brk=[dict(m=b['m'],p=L3(b['p']),a=b['a'],mt=b['parts']) for b in J['brk']],pmetal=json.load(open(f'{S}/pmetal.json')),mats=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/mats.json')))
# 光の絵（X='n' は 月夜）
def lmpack(X):
    from dn import oidn
    a=np.load(f'{S}/lm{X}.npy'); ok=a.sum(-1)>0; a=oidn(a); LM=float(np.percentile(a[ok].max(-1),99.7)); im=(np.clip(a/LM,0,1)**(1/3)*255).round().astype('u1')
    k=np.ones((3,3),np.uint8); bad=~ok; f=im.copy()
    for _ in range(3): d=cv2.dilate(f*(~bad)[...,None].astype('u1'),k); f[bad]=d[bad]; bad&=~(cv2.dilate((~bad).astype('u1'),k)>0)
    e={'metro':'_m','quarry':'_q','slope':'_s','pier':'_p','funa':'_f'}[MP]+('n' if X else '') if MP in('metro','quarry','slope','pier','funa') else '_h' if MP=='hall' else ('_yn' if X else '_y') if MP=='yard' else ('_dn' if X else '_d') if DOCK else '_n' if X else ''; Image.fromarray(f).save(f'{D}/t/lm{e}.avif',quality=84,speed=6,subsampling='4:4:4'); Image.fromarray(cv2.resize(f,(2048,2048),interpolation=cv2.INTER_AREA)).save(f'{D}/t/lm2{e}.avif',quality=82,speed=6,subsampling='4:4:4'); json.dump(LM,open(f'{S}/lmmax{X}.json','w')); print('LM max',X,LM,os.path.getsize(f'{D}/t/lm{e}.avif'))
if 'nolm' not in sys.argv: [lmpack(X) for X in ('','n') if os.path.exists(f'{S}/lm{X}.npy') and (X or 'n' not in sys.argv)]
if prn: tn=json.load(open(f'{S}/tod_n.json')); meta['night']=dict(probe=prn,sun=L3(tn['sun']),sunc=[c*tn['e'] for c in tn['c']],sky=tn['sky'],lmmax=json.load(open(f'{S}/lmmaxn.json')) if os.path.exists(f'{S}/lmmaxn.json') else 1)
meta['lmmax']=json.load(open(f'{S}/lmmax.json')) if os.path.exists(f'{S}/lmmax.json') else 1
json.dump(meta,open(f'{S}/raw.json','w')); print('raw',off/1e6,'MB')
