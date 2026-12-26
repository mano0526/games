"""ハヤト（人間）と ガオウ（トラの獣人）を組み立てて ../assets/*.bin に書き出す。 python3 chars.py [MakeHumanのdata]
   頂点ごとの情報：色・ざらつき・毛の長さ・種類（0肌 1布 2毛皮 3つや 4髪 5包帯）。模様は シェーダーで 細かくする"""
from human import *
from skimage.measure import marching_cubes
rng=np.random.default_rng(3)
SKIN,CLOTH,FUR,GLOSS,HAIR,WRAP,CARD,SCALE=range(8)
lin=lambda c:np.where(np.asarray(c)<=.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4)
mixc=lambda a,b,k:np.asarray(a)*(1-k[:,None])+np.asarray(b)*k[:,None]
class Mesh:
    def __init__(s):s.p=[]
    def add(s,V,T,C,rough,fur,kind,Wt,N=None):
        n=len(V);f=lambda x:np.broadcast_to(np.asarray(x,float),(n,)).copy()
        s.p.append((V,T,np.broadcast_to(np.asarray(C,float),(n,3)).copy(),f(rough),f(fur),f(kind),Wt,normals(V,T) if N is None else N))
    def out(s):
        o=0;T=[]
        for p in s.p:T.append(p[1]+o);o+=len(p[0])
        return[np.concatenate([p[0] for p in s.p]),np.concatenate(T)]+[np.concatenate([p[k] for p in s.p]) for k in range(2,8)]
def off(M,u):return sum(len(p[0]) for p in M.p[:next(i for i,p in enumerate(M.p) if len(p[0])==len(u))])
def one(n,b,k=len(BN)):w=np.zeros((n,k));w[:,b]=1;return w
def tube(pts,r,seg=8,cap=True):
    pts=np.asarray(pts,float);V=[];T=[];m=len(pts);r=np.broadcast_to(r,(m,));up=np.array([.01,.02,1.])
    for i,p in enumerate(pts):
        d=pts[min(i+1,m-1)]-pts[max(i-1,0)];d/=np.linalg.norm(d)+1e-9;a=np.cross(d,up);a/=np.linalg.norm(a)+1e-9;b=np.cross(d,a)
        for k in range(seg):t=2*np.pi*k/seg;V.append(p+(a*np.cos(t)+b*np.sin(t))*r[i])
    for i in range(m-1):
        for k in range(seg):a=i*seg+k;b=i*seg+(k+1)%seg;T+=[(a,b,a+seg),(b,b+seg,a+seg)]
    if cap:
        for i,fl in((0,1),(m-1,0)):
            c=len(V);V.append(pts[i])
            for k in range(seg):a=i*seg+k;b=i*seg+(k+1)%seg;T.append((c,b,a) if fl else (c,a,b))
    V=np.array(V);T=np.array(T);N=normals(V,T);c=np.repeat(pts,seg,0)
    if (np.einsum('ij,ij->i',N[:m*seg],V[:m*seg]-c)).mean()<0:T=T[:,::-1]
    return V,T
def nearestW(P,V,Wv):
    o=np.zeros((len(P),Wv.shape[1]))
    for i in range(0,len(P),400):
        d=((P[i:i+400,None]-V[None])**2).sum(2);j=np.argpartition(d,4,1)[:,:4];dd=np.take_along_axis(d,j,1);w=1/(dd+1e-6);w/=w.sum(1,keepdims=True);o[i:i+400]=(Wv[j]*w[...,None]).sum(1)
    return o
def cavity(V,T,N,it=6):return np.einsum('ij,ij->i',smooth(V,T,it,.6)-V,N)  # へこみ＋ でっぱり−
def ring(V,y,h,off,n=72,band=.012):
    """体のまわりを 高さ y で輪切りにした形"""
    q=V[np.abs(V[:,1]-y)<band];c=np.array([0,(q[:,2].min()+q[:,2].max())/2]);a=np.arctan2(q[:,0]-c[0],q[:,2]-c[1]);r=np.hypot(q[:,0]-c[0],q[:,2]-c[1]);R=[]
    for k in range(n):
        t=2*np.pi*k/n-np.pi;d=np.abs((a-t+np.pi)%(2*np.pi)-np.pi);R.append(r[d<.16].max() if (d<.16).any() else np.nan)
    R=np.array(R);R=np.where(np.isnan(R),np.nanmean(R),R)
    for _ in range(6):R=(np.roll(R,1)+R*2+np.roll(R,-1))/4
    t=2*np.pi*np.arange(n)/n-np.pi;P=[];T=[];prof=[(-h,0),(-h,off*.7),(-h*.6,off),(h*.6,off),(h,off*.7),(h,0)];m=len(prof)
    for k in range(n):
        for dy,o in prof:P.append([c[0]+np.sin(t[k])*(R[k]+o),y+dy,c[1]+np.cos(t[k])*(R[k]+o)])
    for k in range(n):
        for j in range(m-1):a=k*m+j;b=((k+1)%n)*m+j;T+=[(a,b,a+1),(b,b+1,a+1)]
    return np.array(P),np.array(T),lambda ang,o=0:np.array([c[0]+np.sin(ang)*(np.interp(ang,t,R)+o),y,c[1]+np.cos(ang)*(np.interp(ang,t,R)+o)])

def split(V,T,m,*attr):
    """m の面だけ 細かくする（さかい目は つじつまを合わせる）"""
    e={};V=list(V);A=[list(a) for a in attr];N=[]
    for a,b,c in T[m]:
        for x,y in((a,b),(b,c),(c,a)):
            k=(min(x,y),max(x,y))
            if k not in e:
                e[k]=len(V);V.append((V[x]+V[y])/2)
                for q in A:q.append((q[x]+q[y])/2)
    par=split.par=[]
    for i,(a,b,c) in enumerate(T):
        q=[e.get((min(x,y),max(x,y))) for x,y in((a,b),(b,c),(c,a))];n=sum(x is not None for x in q)
        par+=[i]*(n+1)
        if n==3:N+=[(a,q[0],q[2]),(q[0],b,q[1]),(q[2],q[1],c),(q[0],q[1],q[2])]
        elif n==0:N.append((a,b,c))
        else:
            while q[0] is None or (n==2 and q[2] is not None and q[1] is None):a,b,c=b,c,a;q=q[1:]+q[:1]
            if n==1:N+=[(a,q[0],c),(q[0],b,c)]
            else:N+=[(q[0],b,q[1]),(a,q[0],q[1]),(a,q[1],c)]
    return(np.array(V),np.array(N))+tuple(np.array(x) for x in A)

def pants(P,J,Wv,top,hem,wide,seed):
    """ズボン：タイツ形の下地を ふくらませて しわを入れる"""
    t,_=tris(['helper-tights'],(P[:,1]<top)&(P[:,1]>hem-.02)&(np.abs(P[:,0])<.36));V,T,w,_=compact(P,t,Wv);V,T,w=subdiv(V,T,w);V,T,w=subdiv(V,T,w)
    N=normals(smooth(V,T,3),T);y=V[:,1];knee=J[IDX['LeftLeg']][1];sx=np.sign(V[:,0]);cx=np.where(sx>0,1,-1)*np.interp(y,[.07,knee,.86],[.18,.139,.10])
    off=np.interp(y,[hem,knee*.6,knee,knee+.18,.78,top],np.array([.052,.05,.036,.034,.022,.006])*wide)
    out=np.stack([V[:,0]-cx,0*y,V[:,2]-np.interp(y,[.07,knee,.86],[0,.015,-.01])],1);out/=np.linalg.norm(out,axis=1,keepdims=True)+1e-6
    ang=np.arctan2(out[:,2],out[:,0]*sx)
    # しわ：もも＝また・ひざから斜め、すそ＝たるみ
    q=sm(knee+.32,knee-.05,y);f=.0035*np.sin(y*48+ang*2.6+5*noise3(V,5,seed))*sm(.95,.8,y)*q+.006*np.sin(y*70-ang*1.7+7*noise3(V,5,seed+1))*sm(knee*.55,hem+.02,y)
    f+=.011*np.sin(ang*5+3.5*noise3(V*[1,.35,1],6,seed+4))*sm(.93,.6,y)*(1-.6*sm(knee*.6,hem,y))+.010*(noise3(V*[1,.5,1],9,seed+2)-.5)+.004*(noise3(V,26,seed+3)-.5);f*=sm(top,top-.08,y)
    k=sm(.86,.74,y)[:,None];D=N*(1-k)+out*k;D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9
    V2=V+D*(off+f*wide)[:,None];inner=(np.abs(V[:,0])<.022);V2[inner,0]=V[inner,0]*.6
    lo=y<hem+.01;V2[lo,1]=hem;V0_=V+D*(off*np.interp(y,[hem,knee,.8],[.8,.85,1.]))[:,None];V0_[inner,0]=V[inner,0]*.6;V0_[lo,1]=hem;V0_=smooth(V0_,T,2,.5)
    def dr(D):   # またの所は 左右の布が まざらないように ならす
        D=np.where((np.sign(V[:,0])*D[:,0]<.0006)[:,None]&(np.abs(V[:,0])>1e-4)[:,None],np.c_[np.sign(V[:,0])*.0006,D[:,1:]],D);D[np.abs(V[:,0])<=1e-4,0]=0;return smooth(smooth(D,T,1,.25),T,14,.6,sm(.075,.02,np.abs(V[:,0]))*sm(.66,.74,V[:,1]))
    f_=f'drape_{seed}.npy'
    if os.path.exists(f_) and len(np.load(f_))==len(V):return dr(np.load(f_).astype(float)),T,w
    if os.environ.get('BLPY'):
        bt,_=tris(['body']);pin=np.clip(sm(top-.045,top-.02,y)+.9*sm(hem+.022,hem+.006,y),0,1);import subprocess
        np.savez('out/drape_in.npz',V=V0_,T=T,B=P,BT=bt,pin=pin,grow=-.10*wide,bend=.25,n=int(os.environ.get('DN','50')));print(subprocess.run([os.environ['BLPY'],'drape.py','out/drape_in.npz',f_],capture_output=True,text=True).stdout[-300:]);return dr(np.load(f_).astype(float)),T,w
    return smooth(V2,T,1,.5),T,w

def body_common(ts,h,bones):
    V=morph(ts);f=finish(V);P=f(V);J=f(joints(V));b,_=tris(['body']);s=h/P[np.unique(b)][:,1].max();return P*s,J*s,s

HAYATO=dict(h=1.78,top=1.032,hem=.135,wide=1.0,seed=5,hair='hair_short01.npz',pant=[.78,.76,.71],dirt=[.20,.18,.16],belt=(.992,.023,[.42,.05,.05]),deep=1.,fem=0)
def hayato(o=HAYATO,ts=None):
    M=Mesh();fem=o['fem'];ts=ts or MALE('asian')+[('nose/nose-hump-incr',.25),('chin/chin-width-incr',.45),('chin/chin-bones-incr',.4),(U+'universal-male-young-maxmuscle-averageweight',.35),('torso/torso-muscle-pectoral-incr',1.0),('torso/torso-muscle-dorsi-incr',.9),('torso/torso-vshape-incr',.55),('stomach/stomach-tone-incr',1.0),('neck/neck-scale-horiz-incr',.5),('eyebrows/eyebrows-trans-down',.5),('eyebrows/eyebrows-angle-down',.45)]
    for l in'lr':ts+=[(f'armslegs/{l}-upperarm-shoulder-muscle-incr',1.0),(f'armslegs/{l}-upperarm-muscle-incr',.9),(f'armslegs/{l}-lowerarm-muscle-incr',.8),(f'armslegs/{l}-hand-scale-incr',.25)]
    P,J,s=body_common(ts,o['h'],0);Wv=W;top=o['top'];hem=o['hem']
    b,bu=tris(['body'],~((P[:,1]<top-.05)&(P[:,1]>hem+.05)&(np.abs(P[:,0])<.34)));V,T,w,ids=compact(P,b,Wv);hf=V[T].mean(1);hh=(hf[:,1]>J[IDX['Head']][1]-.05);V_,T_=V,T;V,T,w=split(V,T,hh,w)
    # 肌の写真の 位置(UV)：細かくする前の 三角の中での 場所から もとめる
    A_,B_,C_=(V_[T_[split.par][:,k]] for k in range(3));e1,e2=B_-A_,C_-A_;d11,d12,d22=(e1*e1).sum(1),(e1*e2).sum(1),(e2*e2).sum(1);dn=d11*d22-d12*d12+1e-18;cuv=[];ub=UV[bu][split.par]
    for k in range(3):e=V[T[:,k]]-A_;p1,p2=(e*e1).sum(1),(e*e2).sum(1);b1,b2=(d22*p1-d12*p2)/dn,(d11*p2-d12*p1)/dn;cuv.append(ub[:,0]*(1-b1-b2)[:,None]+ub[:,1]*b1[:,None]+ub[:,2]*b2[:,None])
    cuv=np.stack(cuv,1)
    # 筋肉の 彫りを深く（なめらかにした形との差を 強める。顔・手・首は そのまま）
    N=normals(V,T);hnd=w[:,[i for n,i in IDX.items() if 'Hand' in n]].sum(1);mk=(1-sm(1.36,1.44,V[:,1])*(np.abs(V[:,0])<.12))*(1-sm(.0,.5,hnd))*(V[:,1]>.9)*(~(V[:,1]>J[IDX['Neck']][1]+.02));b1=np.einsum('ij,ij->i',V-smooth(V,T,9,.6),N);b2=np.einsum('ij,ij->i',V-smooth(V,T,40,.6),N);V=V+N*(np.clip(b1*1.1+(b2-b2[mk>.5].mean())*.35,-.006,.006)*mk*o['deep'])[:,None];BIG=(b1*1.0+b2*.25)*mk
    N=normals(V,T);x,y,z=V.T;hd=J[IDX['Head']];n1=noise3(V,18,1);n2=noise3(V,60,2);cav=cavity(V,T,N)
    C=np.tile([.74,.53,.40],(len(V),1));C*=(1+.10*(n1-.5)+.07*(n2-.5))[:,None];C=mixc(C,[.66,.38,.30],.35*sm(.0005,.004,cav)+.0);C=mixc(C,C*1.08,sm(-.0005,-.004,cav));C=mixc(C,C*[.70,.60,.56],.75*sm(.0002,-.0045,BIG));C=mixc(C,C*1.10,.6*sm(.0004,.004,BIG))
    H=y>hd[1]-.03;ez=J[IDX['Head']]
    eyes=[]
    for g in('helper-l-eye','helper-r-eye'):
        t,_=tris([g]);e,et,ew,_=compact(P,t,Wv);eyes.append(e.mean(0));ec=e.mean(0)
        for _ in range(2):e,et,ew=subdiv(e,et,ew)
        r=np.linalg.norm(e-ec,axis=1);e=ec+(e-ec)/r[:,None]*np.median(r);d=(e-ec)/np.median(r);a=np.degrees(np.arccos(np.clip(d[:,2]*.995-d[:,1]*.05,-1,1)))
        c=np.tile([.80,.77,.74],(len(e),1));c=mixc(c,[.20,.11,.06],sm(29,25,a));c=mixc(c,[.015,.012,.012],sm(13,10,a));M.add(e,et,lin(c),.12,0,GLOSS,one(len(e),IDX['Head']))
    E=np.array(eyes);ey=E[:,1].mean();ex=abs(E[0,0]);fz=V[H,2].max()
    front=sm(fz-.09,fz-.05,z)*H
    # くちびる・ほお・ひげあと・目のまわり
    my=ey-.0795+.0035*(np.abs(x)/.02).clip(0,1.3)**2*0;lip=np.exp(-((y-my)/np.where(y>my,.0125,.0125)/(1-.55*(np.abs(x)/.028).clip(0,1)**2))**4-(x/.0265)**6)*sm(fz-.05,fz-.03,z)*H;C=mixc(C,[.58,.31,.27],np.clip(lip,0,.62))
    C=mixc(C,[.72,.42,.34],.35*np.exp(-((np.abs(x)-.042)/.022)**2-((y-ey+.036)/.02)**2)*front);C=mixc(C,[.70,.42,.34],.4*np.exp(-(x/.016)**2-((y-ey+.043)/.014)**2)*front)
    beard=sm(ey-.052,ey-.066,y+.25*(np.abs(x)-.03).clip(0)*-1)*sm(ey-.155,ey-.12,y)*sm(ez[2]-.03,ez[2]+.05,z)*H*(1-np.clip(lip*2,0,1))*(.55+.45*np.exp(-(x/.035)**2));C=mixc(C,[.36,.29,.26],.20*beard*(1-fem)*(not o.get('old')));C=mixc(C,[.56,.20,.19],np.clip(lip*1.15,0,.72)*fem)
    for e in E:
        q=np.exp(-((x-e[0])/.019)**2-((y-e[1])/.010)**2)*front;C=mixc(C,[.34,.21,.17],.55*q);C=mixc(C,[.05,.03,.03],fem*.75*np.exp(-((np.abs(x)-ex-.001)/.0175)**4-((y-e[1]-.0052-(np.abs(x)-ex)*.10)/.0026)**2)*front)
    brow=np.exp(-((np.abs(x)-ex*1.02)/.017)**4-((y-ey-.0215-.0015*fem-(np.abs(x)-ex)*.18)/(.0048-.0019*fem))**2)*front;C=mixc(C,[.06,.045,.04] if not o.get('old') else [.52,.44,.39],np.clip(brow*1.3,0,(.93 if not o.get('old') else .5)-.15*fem))
    # 手首〜こぶしの包帯
    kind=np.zeros(len(V));rough=np.full(len(V),.52);rough-=.10*sm(ey-.02,ey+.05,y)*H
    for S in('Left','Right') if not o.get('old') else ():
        a,bn=J[IDX[S+'ForeArm']],J[IDX[S+'Hand']];k1=J[IDX[S+'HandMiddle1']];d=bn-a;L=np.linalg.norm(d);d/=L;u=(V-a)@d;side=V[:,0]*np.sign(bn[0])>.25
        tip=np.min([np.linalg.norm(V-J[IDX[f'{S}Hand{f}2']],axis=1) for f in('Index','Middle','Ring','Pinky')],0);fd=k1-bn;Lf=np.linalg.norm(fd);v=(V-bn)@(fd/Lf)
        g=side&(u>L*.62)&(v<Lf*1.02);thumb=w[:,[IDX[f'{S}HandThumb2'],IDX[f'{S}HandThumb3']]].sum(1)>.4;g&=~thumb;kind[g]=WRAP;C[g]=[.80,.76,.68]*(1+.08*(n2[g,None]-.5));rough[g]=.92;V[g]+=N[g]*.0032
    # 乳首・へそまわりの色
    ch=IDX['Spine2'];ny=J[IDX['LeftArm']][1]-.125*s
    if not fem:C=mixc(C,[.50,.27,.22],np.exp(-(((np.abs(x)-.098)/.011)**2+((y-ny)/.010)**2)**2)*(N[:,2]>.3)*.8)
    Cb=np.tile([.74,.53,.40],(len(V),1));Cr=np.where((kind==WRAP)[:,None],lin(C),np.clip(lin(C)/lin(Cb),0,2)/2);nn_=normals(V,T)   # 肌は「写真に かける色」にする（1=そのまま → 半分にして入れる）
    ky=np.c_[T.ravel(),np.round(cuv.reshape(-1,2)*16384).astype(int)];uq,ix,iv=np.unique(ky,axis=0,return_index=True,return_inverse=True);vi=uq[:,0];M.uv=np.clip(uq[:,1:]/16384,0,1);M.add(V[vi],iv.reshape(-1,3),Cr[vi],rough[vi],0,kind[vi],w[vi],nn_[vi])
    # 髪：頭皮から 層で生やす
    sx=np.abs(x);phi=np.degrees(np.arctan2(sx,z-ez[2]-.012));line=ey+np.interp(phi,[0,18,32,44,52,60,68,76,84,96,108,118,130,150,180],[.069,.071,.077,.066,.052,.040,.020,-.022,-.018,.034,.030,.004,-.030,-.046,-.050])+.004*(noise3(V,70,8)-.5);sc=y-line;scalp=H&(sc>(-.004 if not o.get('old') else .016))
    C=mixc(C,[.10,.08,.075] if not o.get('old') else [.50,.46,.43],(sm(-.002,.022,sc) if not o.get('old') else sm(.008,.030,sc))*H*(.9 if not o.get('old') else .75));fade=sm(ey-.03,ey+.075,y)
    tt=T[scalp[T].all(1)];hv,ht,hw,hn,hs,_=compact(V,tt,w,N,sc);hv,ht,hw,hn,hs=subdiv(hv,ht,hw,hn,hs)
    top_=sm(ey+.02,ey+.09,hv[:,1]);ln=(.0025+.026*top_)*sm(-.004,.016,hs);hv=hv+hn*.0008;M.add(hv,ht,lin([.055,.045,.042] if not o.get('old') else [.78,.77,.75]),.62,ln,HAIR,hw,hn)
    if o.get('old'):beard_(M,V,T,w,ey,ez,lip,H)
    # 髪の毛の束：MakeHuman の髪「short01」（CC0）を 頭の形に合わせる
    q=np.load(o['hair']);sc_=np.array([abs(P[int(a),k]-P[int(b),k])/d for k,(a,b,d) in enumerate(q['scale'])]);rf=q['refs'].reshape(-1,3);hv=(P[rf]*q['weights'].reshape(-1,3)[...,None]).sum(1)+q['offsets'].reshape(-1,3)*sc_;ht=[];hu=[];oo=0
    for k in q['faceSizes'].tolist():
        for j in range(1,k-1):ht.append([q['faceVerts'][oo+x] for x in(0,j,j+1)]);hu.append([q['faceUVs'][oo+x] for x in(0,j,j+1)])
        oo+=k
    ht=np.array(ht);hN=normals(hv,ht);hc=np.array([0,ey+.02,ez[2]+.01]);hd_=hv-hc;hd_/=np.linalg.norm(hd_,axis=1,keepdims=True);hN=hN*np.sign((hN*hd_).sum(1,keepdims=True)+1e-9)*.5+hd_;hN/=np.linalg.norm(hN,axis=1,keepdims=True)
    ky=np.c_[ht.ravel(),np.array(hu).ravel()];uq,ix,iv=np.unique(ky,axis=0,return_index=True,return_inverse=True);vi=uq[:,0];M.huv=q['uvs'].reshape(-1,2)[uq[:,1]];hw_=one(len(vi),IDX['Head'])
    if fem:   # 後ろで しばった髪：ゆれる骨 Tail0〜3 に つける
        a=np.array([0,ey+.045,hv[:,2].min()+.075]);t=hv[vi];u=np.clip(((a[1]-t[:,1])*.9+(a[2]-t[:,2])*.45)/PONY_L,0,1);back=sm(a[2]+.012,a[2]-.012,t[:,2])*sm(a[1]+.05,a[1]+.03,t[:,1]);tw=np.zeros((len(t),PONY));qq=u*(PONY-.001)
        for i in range(PONY):tw[:,i]=np.clip(1-np.abs(qq-i-.5),0,1)
        tw/=np.maximum(tw.sum(1,keepdims=True),1e-6);print('髪',hv.min(0),hv.max(0),'結び目',a);hw_=np.c_[hw_*(1-back)[:,None],tw*back[:,None]];M.pony=[a+np.array([0,-1.,-.35])/1.06*PONY_L*i/PONY for i in range(PONY)]
    M.hw=hw_;M.add(hv[vi],iv.reshape(-1,3),[.5,.5,.5],.5,0,CARD,one(len(vi),IDX['Head']),hN[vi])
    if o.get('shirt'):sv,sw=shirt(M,P,J,Wv,o['shirt'])
    pv,pt,pw=pants(P,J,Wv,top,hem,o['wide'],o['seed']);n=noise3(pv,5,9);pc=np.tile(o['pant'],(len(pv),1))*(1+.25*(n[:,None]-.5));cv=cavity(pv,pt,normals(pv,pt),4);pc*=(1-.35*sm(.0,.004,cv))[:,None];pc=mixc(pc,o['dirt'],.35*sm(hem+.115,hem-.005,pv[:,1])*noise3(pv,14,4));M.add(pv,pt,lin(pc),.88,0,CLOTH,pw)
    if o.get('shirt'):q=np.abs(sv[:,0])<.2;pv,pw=np.r_[pv,sv[q]],np.r_[pw,sw[q]]
    belt(M,J,pv,pw,*o['belt'],1.);MM.append(M);return M.out(),J,[(off(M,M.uv),M.uv),(off(M,M.huv),M.huv)]

def beard_(M,V,T,w,ey,ez,lip,H):
    """白ひげ・口ひげ・まゆ：1本ずつ 先の細い 毛（3角の 細い管）を 肌から生やす"""
    N=normals(V,T);rg=np.random.default_rng(12);C=V[T].mean(1);cn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);ar=np.linalg.norm(cn,axis=1)/2
    li=lip[T].max(1)<.35;x,y,z=C.T;h=(np.abs(x)<.07)&(y>ey-.16)&(z>ez[2]-.02);ax=np.abs(x);PV,PT,PC=[],[],[];off=0
    def grow(den,num,L,r,dirf,curl):   # den＝面ごとの 生えやすさ
        nonlocal off
        p=den*ar;p/=p.sum();f=rg.choice(len(T),num,p=p);u=rg.random((num,2));u[u.sum(1)>1]=1-u[u.sum(1)>1];q=V[T[f]];nn=N[T[f]].mean(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)
        o=q[:,0]+(q[:,1]-q[:,0])*u[:,:1]+(q[:,2]-q[:,0])*u[:,1:];ln=L(o)*(.45+.65*rg.random(num));d0=dirf(o,nn);d0/=np.linalg.norm(d0,axis=1,keepdims=True);S_=3;pt=[o-nn*.0008];d=d0*.5+nn*.5
        for i in range(1,S_+1):k=i/S_;d=d+d0*.45+curl(o,k)+rg.normal(0,.05,(num,3));d/=np.linalg.norm(d,axis=1,keepdims=True);pt.append(pt[-1]+d*(ln/S_)[:,None])
        pt=np.array(pt);sd=np.cross(d0,nn);sd/=np.linalg.norm(sd,axis=1,keepdims=True)+1e-9;ot=np.cross(sd,d0)
        for i in range(S_+1):
            w_=r*(1-.88*(i/S_)**1.5)
            for j in range(3):A=j*2.0944;PV.append(pt[i]+(sd*np.cos(A)*1.5+ot*np.sin(A)*.8)*w_)
        g=.72+.36*rg.random((num,1));PC.append(np.tile(np.array([[.80,.785,.76]])*g,(3*(S_+1),1)))
        I=lambda i,j:off+(i*3+j%3)*num+np.arange(num)
        for i in range(S_):
            for j in range(3):PT.append(np.c_[I(i,j),I(i,j+1),I(i+1,j)]);PT.append(np.c_[I(i,j+1),I(i+1,j+1),I(i+1,j)])
        off+=3*(S_+1)*num
    fr=C[:,2]>ez[2]+.035
    # あごひげ：口の下から あご先・あごの下へ。まん中ほど 長い
    chin=h&li&(y<ey-.088-.10*(ax-.028).clip(0))&(y>ey-.150)&(ax<.046)&(z>ez[2]+.012);grow(chin*(.35+np.exp(-(ax/.022)**2)),1150,lambda o:.020+.115*np.exp(-(o[:,0]/.017)**2),.00072,lambda o,n:np.c_[-o[:,0]*3,-np.ones(len(o)),np.full(len(o),.16)],lambda o,k:np.c_[-o[:,0]*4*k,-np.full(len(o),.12),-np.full(len(o),.05*k)])
    # 口ひげ：鼻の下から 左右へ たれる
    mus=h&li&(np.abs(y-(ey-.0615)+.30*ax)<.0055)&(ax<.027)&fr;grow(mus*1.,460,lambda o:.018+.9*np.abs(o[:,0]).clip(0,.02),.00062,lambda o,n:np.c_[np.sign(o[:,0])*(.55+20*np.abs(o[:,0])),-np.full(len(o),.62),np.full(len(o),.12)],lambda o,k:np.c_[np.zeros(len(o)),-np.full(len(o),.22*k),np.zeros(len(o))])
    # まゆ：外へ 流れて 少し たれる
    br=h&(np.abs(y-(ey+.0205)-(ax-.031)*.10)<.0042)&(np.abs(ax-.0325)<.0195)&fr;grow(br*1.,460,lambda o:.010+.35*(np.abs(o[:,0])-.02).clip(0,.03),.00055,lambda o,n:np.c_[np.sign(o[:,0])*1.,np.full(len(o),.12),np.full(len(o),.05)],lambda o,k:np.c_[np.zeros(len(o)),-np.full(len(o),.30*k),np.zeros(len(o))])
    PV=np.concatenate(PV);PT=np.concatenate(PT);nm=normals(PV,PT);M.add(PV,PT,lin(np.concatenate(PC)),.55,0,GLOSS,one(len(PV),IDX['Head']),nm)
PONY=4;PONY_L=.34;MM=[]
def shirt(M,P,J,Wv,s):
    """そでなしの上着：タイツ形の下地の 胴だけを 少し ふくらませる。えり・そでぐり・合わせに ふちどり"""
    t,_=tris(['helper-tights'],(P[:,1]>s['lo'])&(P[:,1]<J[IDX['Neck']][1]+.01)&(np.abs(P[:,0])<s['arm']));V,T,w,_=compact(P,t,Wv);V,T,w=subdiv(V,T,w)
    if not s.get('fine'):V,T,w=subdiv(V,T,w)
    else:   # えりの ふちが ギザギザに ならないよう えりの 近くだけ 細かく
        for g in(.05,.032,.026):q=V[T].mean(1);f=(q[:,1]-s['lo'])/(J[IDX['Neck']][1]-s['lo']);d=np.abs(np.abs(q[:,0]+0)*0+np.minimum(np.abs(q[:,0]-(-.105+.165*f)),np.abs(q[:,0]-(.105-.165*f))));V,T,w=split(V,T,((q[:,2]>-.02)&(d<g*1.25))|(g==.05),w)
    def rim(T):
        E=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,n=np.unique(E,axis=0,return_counts=True);return u[n==1]
    re=rim(T);V0=V.copy()
    for _ in range(60):   # ふちの ギザギザを ならす（ふちの線に そって 平らに）
        a=np.zeros_like(V);k=np.zeros(len(V));np.add.at(a,re[:,0],V[re[:,1]]);np.add.at(a,re[:,1],V[re[:,0]]);np.add.at(k,re[:,0],1);np.add.at(k,re[:,1],1);i=k>0;V[i]=V[i]*.5+a[i]/k[i][:,None]*.5
    free_=np.ones(len(V));free_[np.unique(re)]=0;free_*=sm(s['lo']+.02,s['lo']+.06,V[:,1]);V=smooth(V,T,14,.5,free_)   # 布は へこみを またいで 張る
    N=normals(V,T);x,y,z=V.T;f=.0045*(noise3(V*[1,.6,1],9,71)-.5)+.0035*np.sin(y*60+7*noise3(V,5,72)+np.abs(x)*14)*sm(1.30,1.12,y)+.0022*(noise3(V,24,73)-.5)
    bd=np.unique(re);d=np.min([np.linalg.norm(V-V[i],axis=1) for i in bd],0);V=V+N*(.0095+f+s.get('sleeve',0)*sm(.20,.42,np.abs(V[:,0]))*(1+.35*np.sin(np.abs(V[:,0])*95+4*noise3(V,9,75))))[:,None]
    hem=y<s['lo']+.03;c=np.tile(s['col'],(len(V),1))*(1+.22*(noise3(V,6,74)[:,None]-.5));cv=cavity(V,T,normals(V,T),4);c*=(1-.35*sm(0,.003,cv))[:,None]
    pipe=sm(.013,.010,d)*(1-hem);line=(0 if s.get('gi') else 1)*np.exp(-((x-s['side']*sm(1.42,1.25,y)-.0)/.0052)**4)*(N[:,2]>.2)*(y>s['lo']+.02);k=np.clip(pipe+line,0,1);c=mixc(c,s['trim'],k);V=V+N*(.0022*k)[:,None]
    if s.get('gi'):   # 道着の えり：左が 上。首の横から 帯へ ななめに 重なる
        ny=J[IDX['Neck']][1];ln_=lambda sg:((np.array([sg*.060,ny]),np.array([-sg*.105,s['lo']])))
        def di(sg):a,b=ln_(sg);d=b-a;d=d/np.linalg.norm(d);return ((x-a[0])*d[1]-(y-a[1])*d[0])*sg   # ＋＝V字の 内がわ
        fr_=sm(-.02,.03,z-np.interp(y,[1.0,1.45],[.0,.0]))*(N[:,2]>-.15);dA,dB=di(1.),di(-1.);W_=.019;bA=sm(W_+.002,W_-.001,np.abs(dA));vis=sm(W_-.001,W_+.002,dA);bB=sm(W_+.002,W_-.001,np.abs(dB))*vis;inn=sm(W_-.001,W_+.003,np.minimum(dA,dB))
        bA*=fr_;bB*=fr_;inn*=fr_;c=mixc(c,s['trim'],np.clip(bA+bB,0,1));c=mixc(c,[.86,.85,.82],inn*.95);ed=np.exp(-((np.abs(dA)-W_)/.0016)**2)*fr_+np.exp(-((np.abs(dB)-W_)/.0016)**2)*vis*fr_+.6*np.exp(-((dA)/.0010)**2)*fr_;c*=(1-.42*np.clip(ed,0,1))[:,None];V=V+N*(.0055*bA+.0032*bB-.0020*inn)[:,None]
    M.add(V,T,lin(c),.62-.2*0,0,CLOTH,w)
    for i,yy in enumerate(s['knots']):   # ひもの とめ玉
        q=V[(np.abs(V[:,1]-yy)<.012)&(np.abs(V[:,0]-s['side']*sm(1.42,1.25,yy))<.012)&(N[:,2]>.2)]
        if len(q):
            p=q.mean(0)+[0,0,.004]
            for g in(1,-1):
                v,t=tube([p+[g*.004,0,0],p+[g*.016,.002,.002],p+[g*.028,0,0]],[.0042,.0040,.0030],8);M.add(v,t,lin(s['trim']),.5,0,CLOTH,nearestW(v,V,w))
            v,t=tube([p+[-.006,0,.001],p+[0,0,.005],p+[.006,0,.001]],[.004,.0068,.004],10);M.add(v,t,lin(s['trim']),.5,0,CLOTH,nearestW(v,V,w))
    return V,w
def belt(M,J,pv,pw,y,h,col,s,metal=False):
    r,t,at=ring(pv,y,h,.012);n=noise3(r,40,3);c=np.tile(col,(len(r),1))*(1+.25*(n[:,None]-.5));w=nearestW(r,pv,pw);M.add(r,t,lin(c),.35 if metal else .8,0,GLOSS if metal else CLOTH,w)
    if metal:
        p0=at(0,.012);v,t=tube([p0+[0,0,-.004],p0+[0,0,.012]],[.052,.046],28);v=(v-p0)*[1,.95,1]+p0;M.add(v,t,lin([.62,.44,.16]),.28,0,GLOSS,nearestW(v,pv,pw));v,t=tube([p0+[0,0,.012],p0+[0,0,.02]],[.03,.024],24);M.add(v,t,lin([.40,.10,.06]),.25,0,GLOSS,nearestW(v,pv,pw));return
    p0=at(.12,.02);v,t=tube([p0+[-.03,.004,0],p0+[-.012,.01,.012],p0+[.012,-.004,.014],p0+[.03,-.006,0]],[.015,.022,.023,.015],10);M.add(v,t,lin(np.array(col)*.95),.8,0,CLOTH,nearestW(v,pv,pw))
    for k,(dx,L) in enumerate(((-.03,.27),(.035,.23))):   # たれ（ゆれる骨 BeltA/BeltB につける）
        V=[];T=[];m=9
        for i in range(m):
            u=i/(m-1)
            for q in range(5):V.append(p0+[dx*(.4+.9*u)+(q-2)*.0098,-.01-u*L,.014+.018*np.sin(u*2.6)+.003*np.cos(q*1.5)+.006*(k)])
        for i in range(m-1):
            for q in range(4):a=i*5+q;T+=[(a,a+5,a+1),(a+1,a+5,a+6)]
        V=np.array(V);T=np.array(T);T=np.concatenate([T,T[:,::-1]+len(V)]);N=np.tile([0.,0,1],(len(V),1));V2=np.concatenate([V,V-[0,0,.003]]);N=np.concatenate([N,-N]);w=np.zeros((len(V2),len(BN)));w[:,IDX['Hips']]=1;w=np.c_[w,np.zeros((len(V2),2))];u=np.clip((p0[1]-V2[:,1])/L*2.2,0,1);w[:,0]=1-u;w[:,len(BN)+k]=u
        BELT.append((V2,T,lin(np.tile(col,(len(V2),1))),N,w,p0+[dx*.4,-.012,.014]))
BELT=[]

def tsubaki():
    F='female-young-';ts=[(U+'universal-'+F+'maxmuscle-averageweight',.72),(U+'universal-'+F+'averagemuscle-averageweight',.28),(U+'asian-'+F[:-1],1),(U+'proportions/'+F+'maxmuscle-averageweight-idealproportions',.75),('breast/'+F+'maxmuscle-averageweight-mincup-maxfirmness',.55),('stomach/stomach-tone-incr',.7),('eyebrows/eyebrows-angle-down',.35),('chin/chin-bones-incr',.15),('torso/torso-muscle-dorsi-incr',.35)]
    for l in'lr':ts+=[(f'armslegs/{l}-upperleg-muscle-incr',.5),(f'armslegs/{l}-lowerleg-muscle-incr',.4),(f'armslegs/{l}-upperarm-muscle-incr',.3)]
    return hayato(dict(h=1.78,top=1.03,hem=.33,wide=.92,seed=6,hair='hair_ponytail01.npz',pant=[.085,.08,.10],dirt=[.16,.13,.12],belt=(1.045,.030,[.70,.52,.20]),deep=.45,fem=1,shirt=dict(lo=1.00,arm=.150,col=[.46,.055,.12],trim=[.72,.55,.24],side=.055,knots=(1.37,1.31,1.24))),ts)
def gensai():
    O='male-old-';ts=[(U+'universal-'+O+'averagemuscle-averageweight',.55),(U+'universal-'+O+'maxmuscle-averageweight',.45),(U+'asian-'+O[:-1],1),('eyebrows/eyebrows-angle-down',.3),('cheek/l-cheek-bones-incr',.5),('cheek/r-cheek-bones-incr',.5),('torso/torso-muscle-dorsi-incr',.3)]
    for l in'lr':ts+=[(f'armslegs/{l}-hand-scale-incr',.25),(f'armslegs/{l}-lowerarm-muscle-incr',.5)]
    return hayato(dict(h=1.72,top=1.03,hem=.085,wide=1.75,seed=7,hair='hair_bun.npz',pant=[.075,.085,.13],dirt=[.15,.14,.14],belt=(1.00,.034,[.10,.10,.12]),deep=.6,fem=0,old=1,shirt=dict(lo=1.0,gi=1,arm=.47,col=[.70,.67,.60],trim=[.60,.57,.50],side=.045,knots=(),sleeve=.030)),ts)
STR=np.array([.035,.026,.022]);ORG=np.array([.66,.345,.12]);WHT=np.array([.80,.74,.64])
def tiger():
    M=Mesh();ts=[(U+'universal-male-young-maxmuscle-averageweight',.62),(U+'universal-male-young-maxmuscle-maxweight',.38),(U+'caucasian-male-young',1),(U+'proportions/male-young-maxmuscle-averageweight-idealproportions',.8),(U+'universal-male-young-maxmuscle-averageweight',.3),('torso/torso-muscle-pectoral-incr',.8),('torso/torso-muscle-dorsi-incr',1),('torso/torso-vshape-incr',.5),('neck/neck-scale-horiz-incr',1),('neck/neck-scale-depth-incr',1)]
    for l in'lr':ts+=[(f'armslegs/{l}-upperarm-shoulder-muscle-incr',.8),(f'armslegs/{l}-lowerarm-muscle-incr',.9),(f'armslegs/{l}-upperarm-muscle-incr',.4),(f'armslegs/{l}-hand-scale-incr',.9),(f'armslegs/{l}-foot-scale-incr',.8),(f'armslegs/{l}-hand-fingers-diameter-incr',.9)]
    P,J,s=body_common(ts,1.84,0);Wv=W;top=1.0;hem=.30;hd=J[IDX['Head']];cut=hd[1]-.045
    keep=~((P[:,1]<top-.05)&(P[:,1]>hem+.05)&(np.abs(P[:,0])<.36))&~((P[:,1]>cut)&(np.abs(P[:,0])<.12))
    b,_=tris(['body'],keep);V,T,w,_=compact(P,b,Wv);N=normals(V,T);x,y,z=V.T;n1=noise3(V,9,1);n2=noise3(V,22,2)
    c=np.tile(ORG,(len(V),1));c*=(1+.25*(n1-.5))[:,None];torso=np.abs(x)<.23
    bel=sm(.15,.6,N[:,2])*sm(.17,.08,np.abs(x)-.03*(y>1.3))*torso*(y>.9);c=mixc(c,WHT,bel)
    arm=(np.abs(x)>.24)&(y>.7)
    def stripes(u,k,th,j):return sm(th,th+.12,np.sin(u*k+2.6*(noise3(V,8,j)-.5)*2+1.5*noise3(V,20,j+1)))
    st=np.zeros(len(V));sd=np.sign(x)
    st+=stripes(y+.35*np.abs(x),64,.55,11)*torso*(1-bel)*sm(0,.05,np.abs(x)+.05*(N[:,2]<0))          # 胴：わきから 横じま
    for S in('Left','Right'):
        a,e,h=J[IDX[S+'Arm']],J[IDX[S+'ForeArm']],J[IDX[S+'Hand']];g=(x*np.sign(h[0])>.19)&(y>.7)
        u=np.where(((V-e)@(h-e))>0,np.linalg.norm(e-a)+(V-e)@(h-e)/np.linalg.norm(h-e),(V-a)@(e-a)/np.linalg.norm(e-a));st+=stripes(u,58,.5,21)*g*sm(-.9,.1,N[:,0]*np.sign(h[0])+.3*N[:,1])
        inner=sm(.1,.7,-N[:,0]*np.sign(h[0]))*g;c=mixc(c,WHT*.97,inner*.7)
    legs=y<.36;st+=stripes(y,60,.45,31)*legs*(N[:,2]<.75);c=mixc(c,WHT,sm(.09,.05,y)*.6)
    hand=np.zeros(len(V))
    for S in('Left','Right'):hand=np.maximum(hand,w[:,[i for n,i in IDX.items() if n.startswith(S+'Hand')]].sum(1))
    c=mixc(c,WHT*.95,sm(.6,1,hand)*.55);c=mixc(c,STR,np.clip(st,0,1)*.95)
    fur=np.where(torso,.011+.010*bel,.008)*(1-.65*sm(.5,1,hand))*np.where(y<.1,.6,1);fur+=.022*sm(cut-.12,cut,y)*torso
    M.add(V,T,lin(c),.78,fur,FUR,w,N)
    # つめ
    for S in('Left','Right'):
        for f in('Thumb','Index','Middle','Ring','Pinky'):
            a,b3=J[IDX[f'{S}Hand{f}2']],J[IDX[f'{S}Hand{f}3']];d=b3-a;d/=np.linalg.norm(d);q=V[np.linalg.norm(V-b3-d*.02,axis=1)<.03];tip=b3+d*(((q-b3)@d).max()-.006 if len(q) else .02);dn=np.array([0,-1.,.15])
            v,t=tube([tip-d*.012,tip+d*.008,tip+d*.024+dn*.005,tip+d*.036+dn*.015],[.0065,.007,.0045,.0006],8);M.add(v,t,lin([.11,.09,.075]),.22,0,GLOSS,one(len(v),IDX[f'{S}Hand{f}3']))
        ft=J[IDX[S+'ToeBase']]
        for k in range(-2,3):
            fx=ft[0]+k*.021*np.sign(ft[0]);q=V[(np.abs(V[:,0]-fx)<.011)&(V[:,1]<.05)&(V[:,2]>ft[2])];zt=q[:,2].max() if len(q) else ft[2]+.1;tp=np.array([fx,.024,zt-.006]);v,t=tube([tp-[0,0,.01],tp+[0,.003,.012],tp+[0,-.006,.028],tp+[0,-.018,.036]],[.0075,.008,.0045,.0006],8);M.add(v,t,lin([.11,.09,.075]),.22,0,GLOSS,one(len(v),IDX[S+'ToeBase']))
    # 頭（立体の式から作る）
    O=np.array([0,hd[1]+.095,hd[2]+.015]);k=1.08;h=.0045
    gx=np.arange(-.20,.2001,h);gy=np.arange(-.26,.23,h);gz=np.arange(-.21,.27,h);X,Y,Z=np.meshgrid(gx,gy,gz,indexing='ij');A=np.abs(X)
    def el(cx,cy,cz,rx,ry,rz,ax=A,tilt=0):
        dy,dz=Y-cy,Z-cz
        if tilt:dy,dz=dy*np.cos(tilt)-dz*np.sin(tilt),dy*np.sin(tilt)+dz*np.cos(tilt)
        q=np.sqrt(((ax-cx)/rx)**2+(dy/ry)**2+(dz/rz)**2);return(q-1)*min(rx,ry,rz)
    def su(a,b,r):t=np.clip(.5+.5*(b-a)/r,0,1);return b*(1-t)+a*t-r*t*(1-t)
    def sd(a,b,r):return -su(-a,b,r)
    d=el(0,.04,-.025,.112,.100,.125);d=su(d,el(.070,-.022,.012,.062,.076,.080),.035);d=su(d,el(.046,.062,.078,.040,.024,.042),.026);d=su(d,el(0,.026,.105,.034,.034,.092,tilt=.22),.03)
    d=su(d,el(.030,-.034,.142,.042,.038,.058),.022);d=su(d,el(0,-.004,.190,.024,.012,.014),.012);jaw=el(0,-.094,.095,.044,.026,.082,tilt=-.12);d=su(d,jaw,.016)
    d=su(d,el(0,-.13,-.040,.100,.15,.108),.05);d=su(d,el(0,-.19,.02,.088,.085,.075),.05);d=sd(d,el(0,-.071,.165,.040,.0105,.075,tilt=-.08),.008);d=sd(d,el(.0,.004,.222,.003,.02,.012),.004)
    ear=el(.088,.132,-.028,.040,.050,.016,tilt=-.1);ear=sd(ear,el(.088,.135,-.006,.027,.037,.018,tilt=-.1),.008);d=su(d,ear,.016);d=sd(d,el(.051,.034,.124,.021,.0135,.022),.008)
    hv,ht,_,_=marching_cubes(d,0,spacing=(h,h,h));hv+=[gx[0],gy[0],gz[0]];hv=smooth(hv,ht,1,.4);Nh=normals(hv,ht)
    if (Nh*(hv-hv.mean(0))).sum(1).mean()<0:ht=ht[:,::-1];Nh=-Nh
    lx,ly,lz=hv.T;ax=np.abs(lx);c=np.tile(ORG,(len(hv),1))*(1+.18*(noise3(hv,14,4)[:,None]-.5))
    wh=np.clip(sm(-.012,-.028,ly)*sm(.05,.09,lz)+np.exp(-((ax-.050)/.026)**2-((ly-.068)/.016)**2)*sm(.04,.07,lz)*1.1+sm(.055,.085,ax)*sm(.03,-.02,ly)*sm(-.07,-.01,lz)*.9+sm(-.06,-.10,ly)*sm(-.06,.02,lz),0,1);c=mixc(c,WHT*1.03,wh)
    J1=noise3(hv,16,5)-.5;blk=np.zeros(len(hv))
    top_=(ly>.05)&(lz<.10)&((ly<.108)|(ax<.045));blk+=sm(.45,.62,np.sin((ax*1.0+(.10-lz)*.32+J1*.010)*150))*top_*sm(.004,.012,ax)*sm(-.12,-.06,lz)              # ひたいの しま
    blk+=np.exp(-(ax/.0035)**2)*sm(.075,.09,ly)*sm(.0,.05,lz)
    ck=(ax>.062)&(ly<.055)&(lz<.085);blk+=sm(.35,.55,np.sin((lz*.9+ly*.55+J1*.014)*112))*ck*sm(.062,.08,ax)                               # ほおの しま
    blk+=sm(.5,.65,np.sin((lz+J1*.02)*85))*(lz<-.05)*(ly<.06)*(ax<.06)*0+sm(.35,.55,np.sin((ly+.4*ax+J1*.02)*88))*(lz<-.07)*(ly<.09)*(ax<.075)
    ed=np.hypot((ax-.051)/.027,(ly-.034+(.051-ax)*.28)/.0165);blk+=sm(1.12,.88,ed)*sm(.07,.09,lz)*1.2;blk+=np.exp(-((ax-.026-(.034-ly)*.05)/.0045)**2)*sm(.034,.02,ly)*sm(-.004,.01,ly)*sm(.09,.11,lz)*.8
    eb=(ly>.105)&(lz<-.032)&(ax>.045);blk+=eb*sm(.018,.03,np.hypot(ax-.088,ly-.15))*.9;c=mixc(c,WHT*.8,((ly>.105)&(lz>-.024)&(ax>.06))*.7)
    blk+=sm(-.050,-.058,ly)*sm(-.092,-.084,ly)*sm(.06,.10,lz)*(ax<.05)*sm(.45,.2,np.abs(Nh[:,2])*0+np.abs(ly+.071)*30)*1.0
    dots=sm(.80,.92,np.sin(ly*330)*np.sin(lz*300+ly*150))*sm(-.012,-.02,ly)*sm(-.058,-.05,ly)*sm(.13,.15,lz)*sm(.022,.03,ax);blk+=dots
    c=mixc(c,STR,np.clip(blk,0,1)*.96);nose=np.clip(sm(.187,.196,lz)*sm(-.022,-.014,ly)*sm(.030,.022,ax)*sm(.022,.012,ly),0,1);c=mixc(c,[.40,.20,.18],nose);c=mixc(c,[.05,.03,.03],nose*sm(.004,.008,ax)*sm(.013,.009,ax)*sm(-.012,-.006,ly)*sm(.004,-.002,ly))
    fl=.0045+.030*sm(.06,.10,ax)*sm(.05,-.03,ly)*sm(-.10,-.02,lz)*sm(.09,.03,lz)+.012*sm(-.02,-.10,lz)+.030*sm(-.10,-.16,ly);fl*=1-.75*sm(.05,.13,lz);fl*=1-nose;fl*=sm(.85,1.25,ed+(lz<.08)*9);fl*=1-.6*(ly>.105);mth=sm(.022,.010,np.abs(ly+.071))*sm(.085,.11,lz)*(ax<.047);fl*=1-mth
    rough=np.where(nose>.5,.38,.78);hv2=hv*k+O;wh_=np.zeros((len(hv),len(BN)));u=sm(-.10,-.19,ly);wh_[:,IDX['Head']]=1-u;wh_[:,IDX['Neck']]=u*(1-sm(-.18,-.26,ly)*.7);wh_[:,IDX['Spine2']]=u*sm(-.18,-.26,ly)*.7;M.add(hv2,ht,lin(c),rough,fl,FUR,wh_,Nh)
    Hd=IDX['Head']
    for g in(1,-1):
        ec=np.array([g*.0495,.0335,.0985]);u_,v_=np.meshgrid(np.linspace(0,np.pi,26),np.linspace(0,2*np.pi,33));dv=np.stack([np.sin(u_)*np.cos(v_),np.sin(u_)*np.sin(v_),np.cos(u_)],-1).reshape(-1,3);e=[]
        for i in range(32):
            for q in range(25):a=i*26+q;e+=[(a,a+26,a+1),(a+1,a+26,a+27)]
        e=np.array(e);fw=np.array([g*.22,-.02,.975]);an=np.degrees(np.arccos(np.clip(dv@fw/np.linalg.norm(fw),-1,1)));cc=np.tile([.10,.07,.05],(len(dv),1));cc=mixc(cc,[.80,.52,.10],sm(47,42,an));cc=mixc(cc,[.52,.40,.12],sm(24,15,an));cc=mixc(cc,[.01,.01,.01],sm(14,11,an));q=dv*.0215+ec;M.add(q*k+O,e if (normals(q,e)*dv).sum()>0 else e[:,::-1],lin(cc),.06,0,GLOSS,one(len(q),Hd),dv)
        # まぶた（上は 内がわへ下がって にらむ形。ふちは黒）
        lv=dv*.0236+ec;ud=dv@(np.array([-g*.34,.93,.12])/np.linalg.norm([.34,.93,.12]));dn=dv@(np.array([g*.22,-.97,.1])/np.linalg.norm([.22,.97,.1]))
        for q_,th,co in((ud,.30,ORG*.75),(dn,.55,WHT*.85)):
            m_=(q_[e]>th).all(1);lt=e[m_];cc=mixc(np.tile(co,(len(lv),1)),STR,sm(th+.42,th+.22,q_));lt=lt if (normals(lv,e)*dv).sum()>0 else lt[:,::-1];M.add(lv*k+O,np.concatenate([lt,lt[:,::-1]]),lin(cc),.7,0,GLOSS,one(len(lv),Hd),dv)
        for bx,by,bz,L,r,up in((.026,-.060,.176,.034,.0068,-1),(.021,-.090,.158,.024,.0058,1)):
            v,t=tube([[g*bx,by,bz],[g*bx,by+up*L*.5,bz+.002],[g*bx*.96,by+up*L,bz-.004]],[r,r*.75,.0005],9);M.add(v*k+O,t,lin([.80,.74,.60]),.25,0,GLOSS,one(len(v),Hd))
        for i in range(4):v,t=tube([[g*(.006+i*.0048),-.062,.190-i*.002],[g*(.006+i*.0048),-.070,.190-i*.002]],[.0024,.001],6);M.add(v*k+O,t,lin([.80,.74,.60]),.3,0,GLOSS,one(len(v),Hd))
        for i in range(7):
            a=.35-.13*i;p0=np.array([g*.040,-.022-.006*(i%3),.158-.006*(i//3)]);dd=np.array([g*.95,a*.55,-.28]);v,t=tube([p0,p0+dd*.06,p0+dd*.12+[0,-.006,0]],[.0008,.0006,.0002],4);M.add(v*k+O,t,lin([.85,.82,.76]),.4,0,GLOSS,one(len(v),Hd))
    pv,pt,pw=pants(P,J,Wv,top,hem,1.15,8);n=noise3(pv,5,9);pc=np.tile([.07,.13,.27],(len(pv),1))*(1+.3*(n[:,None]-.5));cv=cavity(pv,pt,normals(pv,pt),4);pc*=(1-.35*sm(0,.004,cv))[:,None];pc=mixc(pc,[.24,.17,.11],.4*sm(.45,.30,pv[:,1])*noise3(pv,14,4));M.add(pv,pt,lin(pc),.9,0,CLOTH,pw)
    belt(M,J,pv,pw,.955,.034,[.13,.085,.055],1.,metal=True)
    # しっぽ（ゆれる骨 Tail0〜5）
    pts=[];m=25;b0=np.array([0,.93,pv[(np.abs(pv[:,0])<.03)&(np.abs(pv[:,1]-.93)<.03),2].min()+.02])
    for i in range(m):u=i/(m-1);pts.append(b0+[0,-.42*np.sin(u*1.9)*(1-.35*u)+.16*u*u,-.62*u])
    v,t=tube(pts,np.interp(np.linspace(0,1,m),[0,.1,.85,1],[.030,.026,.024,.014]),14);u=np.clip(((v[:,None]-np.array(pts)[None])**2).sum(2).argmin(1)/(m-1),0,1);c=np.tile(ORG,(len(v),1));c=mixc(c,STR,sm(.1,.4,np.sin(u*62)));c=mixc(c,STR,sm(.92,.95,u));tw=np.zeros((len(v),6));q=u*5.999
    for i in range(6):tw[:,i]=np.clip(1-np.abs(q-i-.5),0,1)
    tw/=tw.sum(1,keepdims=True);TAIL.append((v,t,lin(c),normals(v,t),tw,[pts[int(i*(m-1)/6)] for i in range(6)]));return M.out(),J,None
def bear():
    """ゴウザン（クマの獣人）：トラと同じ作り方で、体を太く・頭を丸く・しま なし・胸に 白い月の輪"""
    M=Mesh();ts=[(U+'universal-male-young-maxmuscle-averageweight',.05),(U+'universal-male-young-maxmuscle-maxweight',.95),(U+'caucasian-male-young',1),(U+'proportions/male-young-maxmuscle-averageweight-idealproportions',.8),(U+'universal-male-young-maxmuscle-averageweight',.3),('torso/torso-muscle-pectoral-incr',.8),('torso/torso-muscle-dorsi-incr',1),('torso/torso-scale-depth-incr',.55),('torso/torso-scale-horiz-incr',.35),('stomach/stomach-pregnant-incr',.16),('neck/neck-scale-horiz-incr',1),('neck/neck-scale-depth-incr',1)]
    for l in'lr':ts+=[(f'armslegs/{l}-upperarm-shoulder-muscle-incr',.8),(f'armslegs/{l}-lowerarm-muscle-incr',.9),(f'armslegs/{l}-upperarm-muscle-incr',.4),(f'armslegs/{l}-hand-scale-incr',1.0),(f'armslegs/{l}-lowerarm-scale-horiz-incr',.5),(f'armslegs/{l}-upperarm-scale-horiz-incr',.35),(f'armslegs/{l}-upperleg-scale-horiz-incr',.4),(f'armslegs/{l}-lowerleg-scale-horiz-incr',.45),(f'armslegs/{l}-foot-scale-incr',.8),(f'armslegs/{l}-hand-fingers-diameter-incr',.9)]
    P,J,s=body_common(ts,1.90,0);Wv=W;top=1.0;hem=.30;hd=J[IDX['Head']];cut=hd[1]-.045
    keep=~((P[:,1]<top-.05)&(P[:,1]>hem+.05)&(np.abs(P[:,0])<.36))&~((P[:,1]>cut)&(np.abs(P[:,0])<.12))
    b,_=tris(['body'],keep);V,T,w,_=compact(P,b,Wv);N=normals(V,T);x,y,z=V.T;n1=noise3(V,9,1);n2=noise3(V,22,2)
    c=np.tile(BRN,(len(V),1));c*=(1+.25*(n1-.5))[:,None];torso=np.abs(x)<.23
    bel=np.zeros(len(V));ch=J[IDX['Spine2']][1]+.055;mo=np.exp(-(((y-ch-np.abs(x)*.62+.02)/.024)**4))*sm(.150,.115,np.abs(x))*sm(.0,.3,N[:,2])*(y>1.0);c=mixc(c,[.74,.62,.42],mo)
    arm=(np.abs(x)>.24)&(y>.7)
    def stripes(u,k,th,j):return sm(th,th+.12,np.sin(u*k+2.6*(noise3(V,8,j)-.5)*2+1.5*noise3(V,20,j+1)))
    st=np.zeros(len(V));st+=.5*sm(.55,.8,n1)
    hand=np.zeros(len(V))
    for S in('Left','Right'):hand=np.maximum(hand,w[:,[i for n,i in IDX.items() if n.startswith(S+'Hand')]].sum(1))
    c=mixc(c,STR*1.3,sm(.3,1,hand)*.6);c=mixc(c,STR,np.clip(st,0,1)*.95)
    fur=np.where(torso,.017,.014)*(1-.65*sm(.5,1,hand))*np.where(y<.1,.6,1);fur+=.022*sm(cut-.12,cut,y)*torso
    M.add(V,T,lin(c),.78,fur,FUR,w,N)
    # つめ
    for S in('Left','Right'):
        for f in('Thumb','Index','Middle','Ring','Pinky'):
            a,b3=J[IDX[f'{S}Hand{f}2']],J[IDX[f'{S}Hand{f}3']];d=b3-a;d/=np.linalg.norm(d);q=V[np.linalg.norm(V-b3-d*.02,axis=1)<.03];tip=b3+d*(((q-b3)@d).max()-.006 if len(q) else .02);dn=np.array([0,-1.,.15])
            v,t=tube([tip-d*.012,tip+d*.010,tip+d*.034+dn*.008,tip+d*.052+dn*.022],[.0075,.0085,.0058,.0007],8);M.add(v,t,lin([.11,.09,.075]),.22,0,GLOSS,one(len(v),IDX[f'{S}Hand{f}3']))
        ft=J[IDX[S+'ToeBase']]
        for k in range(-2,3):
            fx=ft[0]+k*.021*np.sign(ft[0]);q=V[(np.abs(V[:,0]-fx)<.011)&(V[:,1]<.05)&(V[:,2]>ft[2])];zt=q[:,2].max() if len(q) else ft[2]+.1;tp=np.array([fx,.024,zt-.006]);v,t=tube([tp-[0,0,.01],tp+[0,.003,.012],tp+[0,-.006,.028],tp+[0,-.018,.036]],[.0075,.008,.0045,.0006],8);M.add(v,t,lin([.11,.09,.075]),.22,0,GLOSS,one(len(v),IDX[S+'ToeBase']))
    # 頭（立体の式から作る）
    O=np.array([0,hd[1]+.095,hd[2]+.015]);k=1.08;h=.0045
    gx=np.arange(-.20,.2001,h);gy=np.arange(-.26,.23,h);gz=np.arange(-.21,.27,h);X,Y,Z=np.meshgrid(gx,gy,gz,indexing='ij');A=np.abs(X)
    def el(cx,cy,cz,rx,ry,rz,ax=A,tilt=0):
        dy,dz=Y-cy,Z-cz
        if tilt:dy,dz=dy*np.cos(tilt)-dz*np.sin(tilt),dy*np.sin(tilt)+dz*np.cos(tilt)
        q=np.sqrt(((ax-cx)/rx)**2+(dy/ry)**2+(dz/rz)**2);return(q-1)*min(rx,ry,rz)
    def su(a,b,r):t=np.clip(.5+.5*(b-a)/r,0,1);return b*(1-t)+a*t-r*t*(1-t)
    def sd(a,b,r):return -su(-a,b,r)
    d=el(0,.040,-.030,.128,.108,.128);d=su(d,el(.078,-.018,.004,.066,.078,.082),.04);d=su(d,el(.046,.060,.066,.042,.026,.046),.03)   # 丸い頭・張った ほお・ひたい
    d=su(d,el(0,-.004,.120,.046,.042,.088,tilt=.10),.035);d=su(d,el(.020,-.034,.150,.034,.032,.052),.02);d=su(d,el(0,.004,.202,.027,.018,.016),.012);jaw=el(0,-.082,.092,.044,.026,.080,tilt=-.12);d=su(d,jaw,.018)  # 長めの 鼻先・大きい鼻・あご
    d=su(d,el(0,-.13,-.040,.125,.15,.125),.06);d=su(d,el(0,-.19,.01,.115,.095,.095),.06);d=sd(d,el(0,-.0625,.165,.038,.0088,.080,tilt=-.08),.008);d=sd(d,el(.0,.006,.222,.003,.02,.012),.004)
    ear=el(.098,.118,-.040,.036,.036,.017,tilt=-.05);ear=sd(ear,el(.098,.120,-.020,.023,.023,.016,tilt=-.05),.008);d=su(d,ear,.018);d=sd(d,el(.049,.030,.118,.0165,.0115,.022),.008)
    hv,ht,_,_=marching_cubes(d,0,spacing=(h,h,h));hv+=[gx[0],gy[0],gz[0]];hv=smooth(hv,ht,1,.4);Nh=normals(hv,ht)
    if (Nh*(hv-hv.mean(0))).sum(1).mean()<0:ht=ht[:,::-1];Nh=-Nh
    lx,ly,lz=hv.T;ax=np.abs(lx);c=np.tile(BRN,(len(hv),1))*(1+.18*(noise3(hv,14,4)[:,None]-.5))
    mz=sm(.095,.130,lz)*sm(.050,.022,ly);c=mixc(c,TAN,mz*.85);c=mixc(c,BRN*.55,sm(-.02,.06,ly)*sm(.10,.05,lz)*.35)
    ed=np.hypot((ax-.049)/.023,(ly-.030+(.049-ax)*.20)/.0145);blk=sm(1.25,.9,ed)*sm(.06,.09,lz);blk+=(ly>.09)*(lz>-.034)*(ax>.07)*sm(.026,.018,np.hypot(ax-.098,ly-.120))*.7+sm(-.0525,-.057,ly)*sm(-.074,-.068,ly)*sm(.06,.10,lz)*(ax<.046)
    c=mixc(c,STR,np.clip(blk,0,1)*.96);nose=np.clip(sm(.190,.199,lz)*sm(-.016,-.009,ly)*sm(.031,.024,ax)*sm(.027,.018,ly),0,1);c=mixc(c,[.045,.035,.035],nose)
    fl=.0075+.022*sm(.05,.10,ax)*sm(.06,-.03,ly)*sm(-.12,-.02,lz)*sm(.09,.03,lz)+.012*sm(-.02,-.10,lz)+.030*sm(-.10,-.16,ly);fl*=1-.75*sm(.05,.13,lz);fl*=1-nose;fl*=sm(.85,1.25,ed+(lz<.08)*9);fl*=1-.6*(ly>.105);mth=sm(.022,.010,np.abs(ly+.0625))*sm(.085,.11,lz)*(ax<.047);fl*=1-mth
    rough=np.where(nose>.5,.38,.78);hv2=hv*k+O;wh_=np.zeros((len(hv),len(BN)));u=sm(-.10,-.19,ly);wh_[:,IDX['Head']]=1-u;wh_[:,IDX['Neck']]=u*(1-sm(-.18,-.26,ly)*.7);wh_[:,IDX['Spine2']]=u*sm(-.18,-.26,ly)*.7;M.add(hv2,ht,lin(c),rough,fl,FUR,wh_,Nh)
    Hd=IDX['Head']
    for g in(1,-1):
        ec=np.array([g*.0480,.0295,.0960]);u_,v_=np.meshgrid(np.linspace(0,np.pi,26),np.linspace(0,2*np.pi,33));dv=np.stack([np.sin(u_)*np.cos(v_),np.sin(u_)*np.sin(v_),np.cos(u_)],-1).reshape(-1,3);e=[]
        for i in range(32):
            for q in range(25):a=i*26+q;e+=[(a,a+26,a+1),(a+1,a+26,a+27)]
        e=np.array(e);fw=np.array([g*.22,-.02,.975]);an=np.degrees(np.arccos(np.clip(dv@fw/np.linalg.norm(fw),-1,1)));cc=np.tile([.10,.07,.05],(len(dv),1));cc=mixc(cc,[.34,.16,.05],sm(50,44,an));cc=mixc(cc,[.01,.01,.01],sm(24,19,an));q=dv*.0180+ec;M.add(q*k+O,e if (normals(q,e)*dv).sum()>0 else e[:,::-1],lin(cc),.06,0,GLOSS,one(len(q),Hd),dv)
        # まぶた（上は 内がわへ下がって にらむ形。ふちは黒）
        lv=dv*.0199+ec;ud=dv@(np.array([-g*.34,.93,.12])/np.linalg.norm([.34,.93,.12]));dn=dv@(np.array([g*.22,-.97,.1])/np.linalg.norm([.22,.97,.1]))
        for q_,th,co in((ud,.30,BRN*.75),(dn,.55,BRN*.6)):
            m_=(q_[e]>th).all(1);lt=e[m_];cc=mixc(np.tile(co,(len(lv),1)),STR,sm(th+.42,th+.22,q_));lt=lt if (normals(lv,e)*dv).sum()>0 else lt[:,::-1];M.add(lv*k+O,np.concatenate([lt,lt[:,::-1]]),lin(cc),.7,0,GLOSS,one(len(lv),Hd),dv)
        for bx,by,bz,L,r,up in((.025,-.054,.172,.026,.0062,-1),(.020,-.078,.156,.022,.0054,1)):
            v,t=tube([[g*bx,by,bz],[g*bx,by+up*L*.5,bz+.002],[g*bx*.96,by+up*L,bz-.004]],[r,r*.75,.0005],9);M.add(v*k+O,t,lin([.80,.74,.60]),.25,0,GLOSS,one(len(v),Hd))
        for i in range(4):v,t=tube([[g*(.006+i*.0048),-.055,.186-i*.002],[g*(.006+i*.0048),-.062,.186-i*.002]],[.0024,.001],6);M.add(v*k+O,t,lin([.80,.74,.60]),.3,0,GLOSS,one(len(v),Hd))
    pv,pt,pw=pants(P,J,Wv,top,hem,1.25,9);n=noise3(pv,5,9);pc=np.tile([.13,.15,.10],(len(pv),1))*(1+.3*(n[:,None]-.5));cv=cavity(pv,pt,normals(pv,pt),4);pc*=(1-.35*sm(0,.004,cv))[:,None];pc=mixc(pc,[.24,.17,.11],.4*sm(.45,.30,pv[:,1])*noise3(pv,14,4));M.add(pv,pt,lin(pc),.9,0,CLOTH,pw)
    v,t=belt_rope(pv,.965);M.add(v,t,lin([.62,.52,.36]),.9,0,WRAP,nearestW(v,pv,pw))
    return M.out(),J,None
BRN=np.array([.335,.195,.105]);TAN=np.array([.60,.43,.27])
def belt_rope(pv,y):
    """太い しめなわの帯（2本より）"""
    _,_,at=ring(pv,y,.02,.0);V=[];T=[];o=0
    for g in(0,1):
        n=150;pts=[at(2*np.pi*i/n-np.pi,.026+.011*np.cos(i*2*np.pi*22/n+g*np.pi))+[0,.013*np.sin(i*2*np.pi*22/n+g*np.pi),0] for i in range(n+1)];v,t=tube(pts,.0165,8,False);V.append(v);T.append(t+o);o+=len(v)
    return np.concatenate(V),np.concatenate(T)
TAIL=[]
def write(name,o,J,extra,h,uv=None):
    import struct
    V,T,C,ro,fu,ki,Wt,N=o;names=[b[0] for b in BN];par=[IDX[b[1]] if b[1] else -1 for b in BN];K=Wt.shape[1];pos=list(J)
    parts=[(V,T,C,ro,fu,ki,Wt,N)]
    if extra=='belt':
        for i in range(2):names.append('Sway'+'AB'[i]);par.append(0);pos.append(BELT[i][5])
        parts=[(V,T,C,ro,fu,ki,np.c_[Wt,np.zeros((len(V),2))],N)]+[(b[0],b[1],b[2],np.full(len(b[0]),.8),np.zeros(len(b[0])),np.full(len(b[0]),CLOTH),b[4],b[3]) for b in BELT]
    if K==len(BN)+1:import chars;names.append('Jaw');par.append(IDX['Head']);pos.append(chars.JAW)   # 下あご
    if extra=='tail':
        t=TAIL[-1];sc=len(t)>6   # sc＝うろこの しっぽ（毛なし）
        for i in range(6):names.append(f'Tail{i}');par.append(0 if i==0 else K+i-1);pos.append(np.array(t[5][i]))
        n=len(t[0]);parts=[(V,T,C,ro,fu,ki,np.c_[Wt,np.zeros((len(V),6))],N),(t[0],t[1],t[2],np.full(n,.5 if sc else .78),np.full(n,0 if sc else .016),np.full(n,SCALE if sc else FUR),np.c_[np.zeros((n,K)),t[4]],t[3])]
    if extra=='pony':
        M=MM[-1];k=len(M.p);n0=[len(p[0]) for p in M.p];a=sum(n0[:next(i for i,p in enumerate(M.p) if len(p[0])==len(M.huv))]);W2=np.c_[Wt,np.zeros((len(V),PONY))];W2[a:a+len(M.huv),:]=0;h=M.hw;W2[a:a+len(M.huv),IDX['Head']]=h[:,IDX['Head']];W2[a:a+len(M.huv),K:]=h[:,len(BN):]
        for i in range(PONY):names.append(f'Tail{i}');par.append(IDX['Head'] if i==0 else K+i-1);pos.append(M.pony[i])
        B=BELT[-2:]
        for i in range(2):names.append('Sway'+'AB'[i]);par.append(0);pos.append(B[i][5])
        z=lambda n:np.zeros((n,2));parts=[(V,T,C,ro,fu,ki,np.c_[W2,z(len(V))],N)]+[(b[0],b[1],b[2],np.full(len(b[0]),.8),np.zeros(len(b[0])),np.full(len(b[0]),CLOTH),np.c_[b[4][:,:len(BN)],np.zeros((len(b[0]),PONY)),b[4][:,len(BN):]],b[3]) for b in B]
    o=0;TT=[]
    for p in parts:TT.append(p[1]+o);o+=len(p[0])
    V,C,ro,fu,ki,Wt,N=[np.concatenate([p[k] for p in parts]) for k in(0,2,3,4,5,6,7)];T=np.concatenate(TT)
    order=np.argsort(fu[T].max(1)<=.0005,kind='stable');T=T[order];nf=int((fu[T].max(1)>.0005).sum())   # 毛のある面を 先に ならべる
    si=np.argsort(-Wt,1)[:,:4];sw=np.take_along_axis(Wt,si,1);sw/=sw.sum(1,keepdims=True);sw=np.round(sw*255).astype(int);sw[:,0]+=255-sw.sum(1)
    lo,hi=V.min(0),V.max(0);n=len(V);buf=b''.join([np.round((V-lo)/(hi-lo)*65535).astype('<u2').tobytes(),np.round(N*127).astype('i1').tobytes(),np.round(np.clip(C,0,1)**(1/2.2)*255).astype('u1').tobytes(),np.stack([ro*255,np.clip(fu/.06,0,1)*255,ki],1).round().astype('u1').tobytes(),si.astype('u1').tobytes(),sw.astype('u1').tobytes()])
    if uv is not None:   # (はじまりの頂点, 数) の分だけ UV を持つ
        q=np.zeros((n,2))
        for a,u in uv:q[a:a+len(u)]=u
        buf+=np.round(q*65535).astype('<u2').tobytes()
    if len(buf)%4:buf+=b'\0'*(4-len(buf)%4)
    buf+=T.astype('<u4' if n>65535 else '<u2').tobytes();hj=json.dumps(dict(n=n,t=len(T),fur=nf,uv=int(uv is not None),lo=lo.tolist(),hi=hi.tolist(),bones=[[a,b,np.round(p,5).tolist()] for a,b,p in zip(names,par,pos)])).encode();hj+=b' '*((-len(hj))%4)
    os.makedirs('../assets',exist_ok=True);open(f'../assets/{name}.bin','wb').write(struct.pack('<I',len(hj))+hj+buf);print(name,'頂点',n,'面',len(T),'毛の面',nf,(len(buf)>>10),'KB')
if __name__=='__main__':
    A=sys.argv[2:] or ['hayato','tora','tsubaki','kuma','wani','gensai','kitsune']   # python3 chars.py data [キャラ…]
    if 'hayato' in A:o,J,_=hayato();write('hayato',o,J,'belt',1.78,_)
    if 'tora' in A:o,J,_=tiger();write('tora',o,J,'tail',1.92)
    if 'tsubaki' in A:o,J,_=tsubaki();write('tsubaki',o,J,'pony',1.68,_)
    if 'gensai' in A:o,J,_=gensai();write('gensai',o,J,'belt',1.70,_)
    if 'kuma' in A:o,J,_=bear();write('kuma',o,J,'',2.05)
    if 'wani' in A:
        import chars,croc;o,J,_=croc.croc();TAIL[:]=chars.TAIL;write('wani',o,J,'tail',1.98)
    if 'kitsune' in A:
        import chars,fox;o,J,_=fox.fox();TAIL[:]=chars.TAIL;write('kitsune',o,J,'tail',1.78)
