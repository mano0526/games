# 光の 焼きこみ：灯りの光の 体積（向きつき）と 空の見え方、地面の 光の絵。 python light.py w.json/w.binの場所 出力先(yuuen/l)
import sys,json,time,os,numpy as np,cv2
from multiprocessing import Pool
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh as TM
D_,O=sys.argv[1:3];os.makedirs(O,exist_ok=True);J=json.load(open(D_+'/w.json'));B=open(D_+'/w.bin','rb').read();t0=time.time()
g=lambda e,t,n:np.frombuffer(B,t,e[1],e[0]).reshape(-1,n)
V=[];o=0;F=[]
def ad(P,I):
    global o
    V.append(P);F.append(I+o);o+=len(P)
for c in J['cell']:
    if c['g'] not in(1,3): ad(g(c['p'],'<f4',3),g(c['i'],'<u4',3).astype('i4'))
SK={'gondola','rim','car','car0','bar'}|set(J.get('nolight',[]))
for n,e in J['inst'].items():
    p=J['proto'][n][0]
    if n in SK or not p: continue
    P=g(p['p'],'<f4',3);I=g(p['i'],'<u4',3).astype('i4')
    if len(I)>6000: I=I[np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)>2e-4]
    if not len(I): continue
    for m in g(e,'<f4',15): ad(P@np.array([m[0:3],m[4:7],m[8:11]]).T+m[[3,7,11]],I)
V=np.concatenate(V).astype('f4');F=np.concatenate(F).astype('i4');print('三角',len(F),round(time.time()-t0,1),flush=True)
SC=rs.EmbreeScene();TM(SC,V,F)
X0,Y0,Z0=-150.,-3.,-108.;C=2.2;NX,NY,NZ=123,22,100;LI=J['lights'];rng=np.random.default_rng(3)
def fib(n,up): i=np.arange(n)+.5;y=1-i/n if up else 1-2*i/n;r=np.sqrt(1-y*y);a=i*2.39996;return np.stack([np.cos(a)*r,y,np.sin(a)*r],1)
def occ(o,d,m): return SC.run(o.astype('f4'),d.astype('f4'),dists=m.astype('f4'),query='OCCLUDED')!=-1 if len(o) else np.zeros(0,bool)
def lit(P,N=None,k=1,j=.0,seed=0): # 点 P への 灯り。→ rgb(とどく量), 向き×明るさ
    r=np.random.default_rng(seed);E=np.zeros((len(P),3),'f4');Q=np.zeros((len(P),3),'f4')
    for l in LI:
        p=np.array(l['p']);s=np.where(((P-p)**2).sum(1)<l['r']**2)[0]
        if not len(s): continue
        for _ in range(k):
            a=P[s]+(r.uniform(-j,j,(len(s),3)) if j else 0);b=p+r.normal(0,.12,(len(s),3));d=b-a;q=np.linalg.norm(d,axis=1);d/=q[:,None];w=l['c']*(np.clip(1-(q/l['r'])**4,0,1)**2/(q*q+.3))[:,None]
            if l['d']>0: w=w*(1-l['d']+l['d']*np.clip(d[:,1]*1.4+.1,0,1))[:,None]
            if N is not None: w=w*np.clip((N[s]*d).sum(1),0,1)[:,None]
            v=w.max(1)>1e-4;h=np.ones(len(s),bool);h[v]=occ(a[v]+d[v]*.06,d[v],q[v]-.35);w=w*(~h)[:,None]/k;E[s]+=w;Q[s]+=d*w.sum(1)[:,None]/3
    return E,Q
W_,H_=2048,int(2048*NZ/NX)
def gtex(a):
    y0,y1=a;px=NX*C/W_;x,z=np.meshgrid(X0+(np.arange(W_)+.5)*px,Z0+(np.arange(y0,y1)+.5)*px);h=np.array(J['meta']['hm']['h']).reshape(J['meta']['hm']['nz'],-1)/50;hm=J['meta']['hm']
    u=np.clip(x-hm['x0'],0,hm['nx']-1.01);v=np.clip(z-hm['z0'],0,hm['nz']-1.01);i,j=u.astype(int),v.astype(int);a_,b_=u-i,v-j;y=(h[j,i]*(1-a_)+h[j,i+1]*a_)*(1-b_)+(h[j+1,i]*(1-a_)+h[j+1,i+1]*a_)*b_
    P=np.stack([x,np.maximum(y,-2.3)+.05,z],-1).reshape(-1,3).astype('f4');E,_=lit(P,np.tile([0,1.,0],(len(P),1)),2,.05,y0);S=np.zeros(len(P),'f4');K=fib(28,1);rg=np.random.default_rng(y0);an=rg.random(len(P))*6.283;c,s=np.cos(an),np.sin(an)
    for d in K: dd=np.stack([d[0]*c-d[2]*s,np.full(len(P),d[1]),d[0]*s+d[2]*c],1);S+=(~occ(P+dd*.03,dd,np.full(len(P),60.)))*d[1]
    return E.reshape(y1-y0,W_,3),(S/K[:,1].sum()).reshape(y1-y0,W_)
def vox(a):
    y0,y1=a;k,j,i=np.meshgrid(np.arange(y0,y1),np.arange(NZ),np.arange(NX),indexing='ij');P=np.stack([X0+(i+.5)*C,Y0+(k+.5)*C,Z0+(j+.5)*C],-1).reshape(-1,3).astype('f4');E,Q=lit(P,None,3,.5,y0);n=len(P);S=np.zeros(n,'f4');K=fib(40,1)
    for d in K: S+=~occ(P,np.tile(d,(n,1)),np.full(n,60.))
    # 地面や 壁からの はね返り（1回）
    G=GT;Kd=fib(22,0);dw=4*np.pi/22
    for d in Kd:
        dd=np.tile(d,(n,1)).astype('f4')
        if d[1]<-.05:
            t=(P[:,1]-.0)/-d[1];hx=P+dd*t[:,None];ok=(t>0)&(t<26);s=np.where(ok)[0]
            if len(s):
                v=~occ(P[s],dd[s],t[s]-.2);s=s[v];u=((hx[s,0]-X0)/(NX*C)*W_).astype(int).clip(0,W_-1);w=((hx[s,2]-Z0)/(NZ*C)*H_).astype(int).clip(0,H_-1);L=G[w,u]*.24/np.pi*dw;E[s]+=L;Q[s]+=dd[s]*L.mean(1)[:,None]
    return E.reshape(y1-y0,NZ,NX,3),Q.reshape(y1-y0,NZ,NX,3),(S/40).reshape(y1-y0,NZ,NX)
GT=None
if __name__=='__main__':
    ch=lambda n,k:[(a,min(a+k,n)) for a in range(0,n,k)]
    with Pool(4) as p: R=p.map(gtex,ch(H_,32),chunksize=1)
    E=np.concatenate([r[0] for r in R]);S=np.concatenate([r[1] for r in R]);print('地面',round(time.time()-t0,1),flush=True)
    E=cv2.GaussianBlur(E,(0,0),.8);S=cv2.bilateralFilter(S.astype('f4'),7,.25,2.2);GT=cv2.blur(E,(9,9))
    with Pool(4) as p: R=p.map(vox,ch(NY,1),chunksize=1)
    A,Q,Sv=[np.concatenate([r[i] for r in R]) for i in range(3)];l=A.mean(-1);dr=Q/np.maximum(l,1e-6)[...,None];print('体積',round(time.time()-t0,1),'灯り',len(LI),'平均',A.mean((0,1,2)),flush=True)
    enc=lambda c:(np.sqrt(np.clip(c/4,0,1))*255+.5).astype('u1');q=[cv2.IMWRITE_WEBP_QUALITY,101]
    cv2.imwrite(O+'/g0.webp',enc(E)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite(O+'/g1.webp',np.repeat((np.clip(S,0,1)*255+.5).astype('u1')[...,None],3,2),[cv2.IMWRITE_WEBP_QUALITY,88])
    cv2.imwrite(O+'/l0.webp',enc(A).reshape(NY*NZ,NX,3)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,95]);cv2.imwrite(O+'/l1.webp',((np.clip(dr,-1,1)*.5+.5)*255+.5).astype('u1').reshape(NY*NZ,NX,3)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,95]);cv2.imwrite(O+'/v.webp',np.repeat((np.clip(Sv,0,1)*255+.5).astype('u1').reshape(NY*NZ,NX,1),3,2),[cv2.IMWRITE_WEBP_QUALITY,95])
    J['lit']=dict(n=[NX,NY,NZ],o=[X0,Y0,Z0],d=[C,C,C],g=[X0,Z0,NX*C,NZ*C]);json.dump(J,open(D_+'/w.json','w'),separators=(',',':'));print('おわり',round(time.time()-t0,1),{f:os.path.getsize(O+'/'+f)//1000 for f in os.listdir(O)})
