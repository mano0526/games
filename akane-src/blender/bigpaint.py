# 大きな機体と 地上の物の 塗装。WHO=taka|daidara|props python3 bigpaint.py
from paint import *
W=os.environ['WHO'];D=load(W);P,Nn,I,AO,A=D['pos'],D['nrm'],D['pid'],D['ao'],D['a'];Nn/=np.linalg.norm(Nn,axis=-1,keepdims=True)+1e-6
pid=np.rint(I[...,0]).astype(int);pid[~A]=-1;PR=W=='props';k_=np.zeros(pid.shape,int)
if PR:k_=np.rint(P[...,1]/300).astype(int);P=P.copy();P[...,1]-=k_*300
x,y,z=P[...,0],P[...,1],P[...,2];ay=np.abs(y);nz=Nn[...,2]
dx=np.linalg.norm(np.diff(P,axis=1,prepend=P[:,:1]),axis=-1);tx=np.median(dx[A&(dx<.5)&(dx>1e-4)]);print('1点 mm',tx*1000)
q=1. if W!='daidara' else .33
n1=noise3(P,.35*q,1);n2=noise3(P,2.6*q,2);n3=noise3(P,17*q,3,3);st=noise3(P,3.2*q,4,4,(.07,1,1) if not PR else (1,1,.09));st2=noise3(P,9*q,5,3,(.05,1,1) if not PR else (1,1,.07))
C=np.zeros(P.shape,np.float32);R=np.full(x.shape,.55,np.float32);M=np.zeros_like(R);h=np.zeros_like(R)
def lay(m,c,r=None,mt=None):
    m=np.clip(m,0,1).astype(np.float32);C[:]=C*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
    if r is not None:R[:]=R*(1-m)+r*m
    if mt is not None:M[:]=M*(1-m)+mt*m
dc=Dec(D if not PR else {**D,'pos':P})
def put(img,o,u,v,w,hh,f,c,al=.9,dp=3,mk=1):lay(dc(img,o,u,v,w,hh,f,dp)[...,3]*al*(1-.6*(n3>.64))*mk,c,.55)
dist=np.full(x.shape,99.,np.float32);pi=np.full_like(dist,.5);t_=np.zeros_like(dist)
def pan(m,p,u,v):
    if m.any():d,i,t=p(u[m],v[m]);dist[m]=d;pi[m]=i;t_[m]=t
RED=(.40,.030,.022)
if not PR:
    T=W=='taka';c0=(.30,.325,.345) if T else (.085,.080,.078);c1=(.20,.22,.24) if T else (.040,.039,.040);c2=(.42,.44,.45) if T else (.12,.115,.11)
    lay(np.ones_like(R),c0,.5);tp=ss(-.2,.1,nz)
    if not T:
        r=np.random.default_rng(12);d1=np.full(x.shape,1e9,np.float32);id_=np.zeros_like(R)
        for k in range(130):
            a,b=r.uniform(-5,120),r.uniform(0,126);e=(x-a-.6*(ay-b))**2*.5+(ay-b)**2;m=e<d1;d1[m]=e[m];id_[m]=r.random()
        lay((id_>.55)*tp,c1);lay((id_<.12)*tp,(.135,.120,.105));
    lay(1-ss(-.5,-.2,nz),c2)
    sk=(pid<=3)|(pid==8);lo,hi=(.8,4.) if T else (1.6,9.)
    side=np.abs(nz)<.55;a=pid<=3;pan(a&~side,Pan(-2,126 if not T else 60,-.01,127 if not T else 40,lo,hi,3),x,ay)
    pan(a&side,Pan(-2,126 if not T else 60,-22,30,lo*.8,hi*.8,4),x,z)
    g=np.exp(-(dist/(tx*.9))**2)*(pid<=3);h-=(.006 if T else .02)*g
    rv=np.exp(-((dist-(.07 if T else .2))/(tx*.9))**2)*(np.abs((t_/(.16 if T else .42))%1-.5)<.2)*(pid<=3);h-=.001*rv
    # もう一段 細かい板
    if not T:
        dd=np.full_like(dist,99.);sv=(dist.copy(),pi.copy(),t_.copy());dist[:]=99;pan(a&~side,Pan(-2,126,-.01,127,.7,3.2,9),x,ay);g2=np.exp(-(dist/(tx*.8))**2)*a*(sv[1]>.35);h-=.008*g2;p2=pi.copy();dist[:],pi[:],t_[:]=sv;g=np.maximum(g,g2*.7);C*=1+(p2[...,None]-.5)*.16
    C*=(1+(pi[...,None]-.5)*.22)*(1+(n1[...,None]-.5)*.36)*(1+(n2[...,None]-.5)*.2);R+=(pi-.5)*.12+(n2-.5)*.18+(n3-.5)*.1
    ch=I[...,1];wg=(pid>=1)&(pid<=3);lay(wg*(1-ss(.012,.018,ch)),np.array(c1)*.8,.5);lay(wg*(1-ss(0,.02,ch+(n3-.45)*.06))*(n3>.5),(.5,.49,.47),.35,.9)
    dirt=ss(.47,.74,st)*.6+ss(.5,.8,st2)*.4;lay(sk*dirt*.5,(.035,.031,.027),.7);lay(sk*g*(.35+.4*n1),(.018,.017,.016),.8);lay(sk*(n3>.66)*.5*(g>.2),(.42,.41,.39),.4,.8)
    lay(sk*ss(.55,.8,noise3(P,4*q,8,3,(.1,1,1)))*.18*(nz>0),(.33,.32,.30),.65)
    J=json.load(open(f'{OUT}/{W}.json'))
    for a_ in J.get('eng',[]):
        ex,ey,ez=a_;rr=np.hypot(y-ey,z-ez);s=1 if T else 3.2;lay(sk*ss(ex-1*s,ex+3*s,x+(st-.5)*3*s)*np.exp(-np.maximum(rr-1.2*s,0)/s*.9)*.8,(.018,.016,.015),.75)
    def pt(k,c,r,mt=0,nn=.3):
        m=pid==k;C[m]=(np.array(c,np.float32)*(1+nn*(n2[...,None]-.5)*2))[m];R[m]=np.clip(r+(n3-.5)*.2,.04,1)[m];M[m]=mt
    pt(4,(.20,.195,.19),.42,.9,.5);pt(5,(.030,.028,.026),.7,.2);pt(6,(.03,.03,.03),.6);pt(7,(.40,.41,.41),.5);pt(9,c1,.5);pt(10,c1,.5);pt(11,(.05,.055,.04),.8);pt(12,(.5,.5,.48),.3)
    m=pid==8;C[m]*=(.8+.35*n1[...,None])[m]
    if T:pt(13,(.012,.015,.02),.06,0)
    else:pt(13,(.05,.045,.04),.45,.8,.5);pt(14,(.9,.16,.03),.3,0)
    if T:
        for s in(1,-1):
            f=(0,s,0);put(art('round'),(15,0,1.2),(-s,0,0),(0,0,1),2.6,2.6,f,(.09,.10,.12),.85,6);put(art('text','TAKA 03'),(9.4,0,1.2),(-s,0,0),(0,0,1),3.6,.8,f,(.09,.10,.12),.85,6)
        fin=pid==2;lay(fin*(I[...,2]>I[...,2][fin].max()*.80),RED,.5)
    else:
        for s in(1,-1):
            put(art('claw'),(56,s*56,4),(0,-1,0),(-1,0,0),17,20,(0,0,1),(.42,.24,.03),.8,9,pid<=1);put(art('text','XB-0'),(70,s*92,5),(0,-1,0),(-1,0,0),16,6,(0,0,1),(.30,.29,.27),.7,9,pid<=1)
        lay((np.abs(ay-108)<1.6)*(pid<=1),(.42,.24,.03),.55)
        # 大砲のまわりの 警告の しま
        cx,cy,cz=J['cannon'];rr=np.hypot(y-cy,z-cz);lay((pid==0)*(rr<9.5)*(x<6)*(np.sin((y+z)*2.2)>0)*(rr>7.6)*.8,(.42,.24,.03),.55)
    AO[pid==14]=1
else:
    # 0 SAM 1 レーダー 2 燃料 3 格納庫 4 対空砲 5 司令部 6 トラック 7 護衛艦 8 貨物船
    def pt(k,c,r,mt=0,nn=.3,only=None):
        m=(pid==k) if only is None else (pid==k)&(k_==only);C[m]=(np.array(c,np.float32)*(1+nn*(n2[...,None]-.5)*2)*(1+.3*(n1[...,None]-.5)))[m];R[m]=np.clip(r+(n3-.5)*.2,.05,1)[m];M[m]=mt
    sand=(.30,.245,.165);pt(1,sand,.7);pt(2,(.34,.29,.21),.65);pt(3,(.12,.115,.105),.6,.3);pt(4,(.02,.025,.03),.08);pt(5,(.022,.021,.020),.85);pt(6,(.42,.40,.36),.5);pt(7,(.36,.34,.31),.88,0,.4);pt(8,(.20,.18,.13),.92,0,.5)
    pt(2,(.62,.61,.58),.45,0,.12,2);pt(2,(.40,.41,.40),.5,.5,.25,3);pt(1,(.21,.24,.23),.6,0,.3,3)
    blk=np.abs(noise3(P,.55,33,2)-.5);cam=(noise3(P,.42,21,2)>.53)*((pid==1)|(pid==2)|(pid==8))*np.isin(k_,(0,1,4,6));lay(cam*.85,(.13,.115,.075),.75)
    pt(9,(.25,.27,.285),.5);pt(10,(.23,.25,.265),.5);pt(11,(.035,.05,.075),.5)
    for k,c in enumerate([(.33,.05,.03),(.05,.11,.22),(.42,.40,.37),(.06,.17,.10),(.45,.19,.04),(.17,.18,.19)]):pt(20+k,c,.55,0,.2)
    ct=pid>=20;h+=ct*.018*np.sign(np.sin(np.where(np.abs(Nn[...,0])>.5,y,x)*2*np.pi/.30));
    r_=noise3(P,.31,77,1);C[ct]*=(.7+.6*r_[...,None])[ct]
    # 波板（格納庫の屋根）・コンクリートの目地・タンクの板
    m=(k_==3)&(pid==2);h+=m*.03*np.sin(x*2*np.pi/.45)
    m=(k_==2)&(pid==2);an=np.arctan2(y,x)*9.2;dj=np.minimum(np.abs((z/2.4)%1-.5)*-2.4+1.2,np.abs((an/5.8+np.floor(z/2.4)*.5)%1-.5)*-5.8+2.9);g=np.exp(-(dj/(tx*1.1))**2)*m;h-=.006*g;lay(g*.5,(.10,.09,.08),.7)
    m=pid==7;dj=np.minimum(np.abs((x/3)%1-.5)*-3+1.5,np.abs((np.where(np.abs(nz)>.5,y,z)/3)%1-.5)*-3+1.5);g=np.exp(-(dj/(tx*1.1))**2)*m;h-=.01*g;lay(g*.5,(.08,.07,.06),.9)
    m=(pid==9)|(pid==10)|(pid==11);dj=np.minimum(np.abs((x/6)%1-.5)*-6+3,np.abs((z/2.6)%1-.5)*-2.6+1.3);h-=.004*np.exp(-(dj/(tx*1.1))**2)*m
    # さび・雨だれ・土ぼこり
    met=np.isin(pid,(1,2,3,9,10,11))|(pid>=20);ru=ss(.58,.78,st)*met*(np.abs(nz)<.6);lay(ru*.75,(.14,.055,.022),.85);lay(met*(n3>.67)*.7,(.12,.05,.022),.85)
    lay((pid==7)*ss(.5,.8,st)*.55*(np.abs(nz)<.6),(.09,.08,.07),.9);land=k_<7;lay(land*np.exp(-np.maximum(z,0)/.7)*(.45+.6*n2),(.34,.27,.18),.95);lay(land*(nz>.6)*.25*n1*2,(.36,.29,.2),.95)
    hb=(pid==10)|(pid==11);lay(hb*(z<1.6),(.20,.035,.025),.7);lay(hb*(np.abs(z-1.5)<.55),(.015,.015,.016),.6);lay(hb*np.exp(-np.maximum(z-1.8,0)/1.2)*.4,(.12,.06,.03),.8);lay(hb*(nz>.75)*.85,(.12,.14,.13),.8)
    lay((pid==9)*(nz>.8)*.7,(.13,.14,.14),.8)
    for s in(1,-1):
        f=(0,s,0);put(art('text','173'),(-47,0,8),(-s,0,0),(0,0,1),7,3.4,f,(.65,.66,.66),.9,12,k_==7);put(art('text','MINATO LINE'),(5,0,9),(-s,0,0),(0,0,1),60,5.5,f,(.6,.6,.58),.85,20,k_==8)
    put(art('haz'),(-17,0,7),(0,-1,0),(0,0,1),20,1.0,(-1,0,0),(.45,.30,.03),.9,2,k_==3);put(art('text','H-2'),(-17,0,4.2),(0,-1,0),(0,0,1),7,3,(-1,0,0),(.55,.55,.52),.75,2,k_==3)
n3h=noise3(P,20*q,9,2);h+=(n3h-.5)*(.0008 if W!='daidara' else .003)
NM=height2n(cv2.GaussianBlur(h.astype(np.float32),(0,0),.6),A,1/tx);AO=np.clip(AO,0,1)**.9;C*=(.5+.5*AO[...,None])
if W=='daidara':C[pid==14]=(.9,.16,.03)
save(W,C,np.clip(R,.05,1),np.clip(M,0,1),AO,NM,A,86,2048 if W!='daidara' else None)
