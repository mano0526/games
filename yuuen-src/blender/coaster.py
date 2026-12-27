# ジェットコースターの 線路：区間ごとの 長さ・上下の角度・向き・ひねり から 積み上げ、エネルギーから 速さを 計算する。 python coaster.py 出力.png で 形を 見る
import numpy as np
from scipy.optimize import least_squares
from scipy.ndimage import gaussian_filter1d as G1
D=np.pi/180;DS=.25;HL=1.15 # HL＝線路から 胸までの 高さ
SX,SZ,SY=-14.,-38.,1.75 # 乗り場の はじめ（線路の 高さ）。+x へ 進む
STL=26. # 乗り場の 長さ
def ss(t): return t*t*t*(t*(t*6-15)+10)
def keys(p):
    # (長さ, 上下の角度, 向き, ひねり)。向き 0＝東、90＝南、-90＝北
    a,b,c,d,e,f,g,h,i,j,k,l,m,o,n,e2=p
    return [(STL,0,0,0),(27,0,0,0),(24,0,-180,0),(5,0,-180,0),(10,32,-180,0),(a,32,-180,0),(11,0,-180,0),(5,-3,-180,0),
     (19,-64,-180,0),(b,-64,-180,0),(31,2,-180,0),(4,2,-180,0),   # 7:落ちはじめ 10:底
     (76,362,-176,0),(7,364,-176,0),                               # 12:宙返り
     (15,364+m,-150,0),(28,360+m,-60,0),(17,352,0,0),(c,340,0,0),(13,362,0,0), # 海の前で 北へ 折り返す（18:底）
     (17,385,0,0),(18,335,0,0),(d,335,0,0),(15,360,0,0),             # うく丘（22:底）
     (13,380,0,0),(9,382,0,0),(28,338,0,360),(e,340,0,360),(13,361,0,360), # 一回転ひねりの 丘
     (17,372,45,360),(e2,n,130,360),(f,350,270,360),(20,362,360,360),   # 岩へ 下りる らせん（31:底）
     (18,360+o,450,360),(20,360,540,360),(g,360,540,360),              # 西へ もどる
     (20,h+360,540,360),(12,360,540,360),(i,360,540,360),(j,360,450+k,360),(l,360,360,360),(7,360,360,360)]
W=[(6,1,34),(16,1,15.5),(8,1,24),(10,1,3.4),(13,1,3.8),(16,2,-82),(18,1,6),(22,1,5),(27,1,5.5),(31,1,3.4),(31,1,3.4),(33,2,-61),(36,1,2.9),(33,1,10.8),(29,1,8.2),(30,0,27),(30,1,4),(35,0,-6)] # (区間の番号, 軸, めあて)
P0=np.array([44,12,8,3,3,60,20,0,30,12,0,12.,16,25,370,26])
def build(p):
    K=keys(p);pi=[0.];th=[0.];ro=[0.];s=0
    P=[];H=[];R=[];cp=ch=cr=0.
    for L,a,b,r in K:
        n=max(2,int(round(L/DS)));t=ss((np.arange(n)+.5)/n);P.append(cp+(a-cp)*t);H.append(ch+(b-ch)*t);R.append(cr+(r-cr)*t);cp,ch,cr=a,b,r;s+=n
    P,H,R=[np.concatenate(x)*D for x in (P,H,R)]
    L=np.concatenate([np.full(max(2,int(round(k[0]/DS))),k[0]/max(2,int(round(k[0]/DS)))) for k in K])
    T=np.stack([np.cos(H)*np.cos(P),np.sin(P),np.sin(H)*np.cos(P)],1);X=np.array([SX,SY+HL,SZ])+np.concatenate([[np.zeros(3)],np.cumsum(T*L[:,None],0)])[:-1]
    U=np.stack([-np.cos(H)*np.sin(P),np.cos(P),-np.sin(H)*np.sin(P)],1)
    e=np.cumsum([int(round(k[0]/DS)) for k in K]);o=np.zeros(len(X));o[e[11]:e[12]]=ss(np.linspace(0,1,e[12]-e[11]));o[e[12]:]=1;X[:,2]-=o*4.2 # 宙返りの 入口と 出口を 横に ずらす
    return X,T,U,R,L,P,H,K
def solve(p0,verbose=1):
    def res(p):
        X,T,U,R,L,P,H,K=build(p);e=X[-1]+T[-1]*L[-1]-np.array([SX,SY+HL,SZ]);E=np.cumsum([int(round(k[0]/DS)) for k in K])-1;w=[X[min(E[i],len(X)-1)][ax]-v for i,ax,v in W];return np.concatenate([e*4,np.array(w)*.5,.02*(np.array(p)-p0)/np.maximum(np.abs(p0),5)])
    r=least_squares(res,p0,diff_step=1e-3,max_nfev=300);
    if verbose: print('とじた ずれ',np.round(res(r.x)[:3],3),'値',np.round(r.x,2))
    return r.x
def world(n=0):
    """ds=.25 の 等間隔：位置X(胸)・前T・上U、線路の まん中 C、時刻表 st（.05秒ごとの s）、加速度 g(前後,左右,上下)"""
    p=solve(P0,0);X,T,U,R,L,P,H,K=build(p);V=np.vstack([X,X[:1]]);l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(V,axis=0),axis=1))]);LT=l[-1];N=int(round(LT/DS));q=np.arange(N)*LT/N;ds=LT/N
    I=lambda A:np.stack([np.interp(q,l,np.append(A[:,i],A[0,i])) for i in range(A.shape[1])],1)
    X=I(X);U=I(U);r=np.interp(q,l,np.append(R,2*np.pi))
    g=lambda a,s:G1(a,s,axis=0,mode='wrap');X=g(X,3);T=g((np.roll(X,-1,0)-np.roll(X,1,0))/(2*ds),2);T/=np.linalg.norm(T,axis=1)[:,None];kap=g((np.roll(T,-1,0)-np.roll(T,1,0))/(2*ds),4)
    nm=lambda a:a/np.linalg.norm(a,axis=1)[:,None];U=nm(U-T*(U*T).sum(1)[:,None])
    E=np.cumsum([k[0] for k in K]);E=E/E[-1]*LT;lift=(E[2],E[6]+3.);brk=E[33];
    # 速さ：車両の 長さ（11m）で ならした 高さで
    m=int(5.5/ds);hy=np.convolve(np.concatenate([X[-m:,1],X[:,1],X[:m,1]]),np.ones(2*m+1)/(2*m+1),'valid')
    v=np.zeros(N);s=0.;vv=0.;t=0;st=[0.];
    S0=STL/2 # 車両の まん中が 止まる所
    s=S0;dt=.01;out=[s];vs=[0.];tt=0;zone='go'
    prev=0
    while s<LT+S0-1e-3 and tt<400:
        i=s/ds;j=int(i)%N;k=(j+1)%N;f=i-int(i);sl=(hy[k]-hy[j])/ds;s1=s%LT
        ge=np.linalg.norm(kap[j]*vv*vv-np.array([0,-9.81,0]));a=-9.81*sl-.0105*ge-.0011*vv*vv
        if s<lift[0]: a=np.clip((3.4-vv)*2,-3,1.1)
        elif s<lift[1]: a=np.clip((4.4-vv)*2,-3,1.2)  # 巻き上げ
        elif s>brk and s<=LT: a=min(a,np.clip((6.-vv)*1.4,-6.5,0)) if vv>6. else max(a,(5.5-vv)*1.)
        rem=LT+S0-s
        if s>brk and vv*vv/(2*max(rem,.02))>1.05: a=-vv*vv/(2*max(rem,.02))
        vv=max(vv+a*dt,.05);s+=vv*dt;tt+=dt;prev+=1
        if prev%5==0: out.append(s);vs.append(vv)
        v[j]=vv
    # 速さを ますごとに
    v=np.interp(q,np.array(out)%LT if 0 else np.array(out),np.array(vs));w=q<S0;v[w]=np.interp(q[w]+LT,out,vs)
    # かたむき（内がわへ）：横の力が 半分くらい 消えるように。宙返りと 一回転の 区間は そのまま
    A=kap*(v*v)[:,None]-np.array([0,-9.81,0]);Rt=np.cross(T,U);Rt=nm(Rt);la=(A*Rt).sum(1);ua=(A*U).sum(1);bank=np.arctan2(la,np.maximum(ua,7.))*.86;inv=(q>E[10])&(q<E[13]);bank[inv]=0;bank[(q>lift[0]+2)&(q<E[6])]=0;bank=np.clip(g(bank,9),-1.25,1.25)
    phi=bank+r*0;full=np.where((q>E[23])&(q<E[27]),1,0);ro=ss(np.clip((q-E[24])/(E[25]-E[24]),0,1))*2*np.pi;ro[q>E[25]]=0;phi=np.where(full>0,ro+bank*(1-(q>E[24])*(q<E[25])),bank)
    U2=nm(U*np.cos(phi)[:,None]+Rt*np.sin(phi)[:,None]);R2=np.cross(T,U2);A2=np.stack([(A*T).sum(1),(A*R2).sum(1),(A*U2).sum(1)],1)/9.81
    return dict(X=X,T=T,U=U2,R=R2,C=X-U2*HL,ds=ds,L=LT,v=v,st=np.array(out),vs=np.array(vs),G=A2,E=E,lift=lift,brk=brk,S0=S0)
if __name__=='__main__':
    import sys
    p0=solve(P0);X,T,U,R,L,P,H,K=build(p0);s=0
    for k in K: i=min(len(X)-1,int(s/DS));print(np.round(k,0),'→',np.round(X[min(len(X)-1,int((s+k[0])/DS)-1)],1));s+=k[0]
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as pl
    w=world();X=w['X'];q=np.arange(len(X))*w['ds'];print('長さ',w['L'],'秒',len(w['st'])*.05,'最高',w['v'].max()*3.6,'最低',w['v'][(q>w['lift'][1])&(q<w['brk'])].min(),'G',w['G'].min(0).round(2),w['G'].max(0).round(2))
    from scipy.spatial import cKDTree as KD
    k=KD(X);bad=[(round(q[i]),round(q[j]),round(float(np.linalg.norm(X[i]-X[j])),1),X[i].round(0).tolist()) for i,j in k.query_pairs(4.6) if min(abs(i-j),len(X)-abs(i-j))*w['ds']>25];bad.sort(key=lambda a:a[2]);print('近すぎ',bad[:3],len(bad))
    f,a=pl.subplots(3,1,figsize=(13,16));a[0].plot(X[:,0],X[:,2],lw=1);a[0].set_aspect('equal');a[0].invert_yaxis();a[0].grid()
    for i in range(0,len(X),80): a[0].text(X[i,0],X[i,2],f'{q[i]:.0f}',fontsize=7)
    a[1].plot(q,X[:,1]);a[1].plot(q,w['v']);a[1].grid();a[2].plot(q,w['G']);a[2].plot(q,w['U'][:,1]);a[2].grid();a[2].legend(['fwd','lat','up','Uy']);f.tight_layout();f.savefig(sys.argv[1],dpi=70)
