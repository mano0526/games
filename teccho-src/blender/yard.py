# 三ツ木操車場：広い戦場（88m×54m）。北＝れんがの機関庫（近い）・中＝貨車の線路と 跨線橋・南＝駅の ホームと 駅舎
from map import *
import lib
from dock import flat
XB=44.; Y0,Y1=-26.8,27.; TR=(-8.,-3.,2.,7.); FL=1.05; PT=1.0
OLD=(.105,.032,.019); BLKW=(.075,.075,.08); GRNW=(.075,.135,.09); CRM=(.72,.62,.42); VER=(.50,.13,.05); SIL=(.55,.56,.55); WOOD=(.52,.46,.40)
def lathe(c,ax,pr,mat,tint,n=28):   # 回した形：pr=(軸の位置, 半径)
    ax=nrm(np.array(ax,float)); u=nrm(np.cross(ax,z3 if abs(ax[2])<.9 else np.array([1.,0,0]))); v=np.cross(ax,u); t=np.linspace(0,2*np.pi,n+1); V=[];N=[];U=[];F=[]; b=0; c=np.asarray(c,float)
    for (h0,r0),(h1,r1) in zip(pr,pr[1:]):
        d=nrm(np.array([r1-r0,-(h1-h0)]) if 1 else 0); o=np.cos(t)[:,None]*u+np.sin(t)[:,None]*v; nn=nrm(o*(h1-h0)+ax*(r0-r1))
        for h,r in((h0,r0),(h1,r1)): V.append(c+ax*h+o*r); N.append(nn); U.append(np.c_[t*max(r,.05),np.full(n+1,h+r)])
        i=np.arange(n); F.append(np.concatenate([np.c_[b+i,b+i+1,b+i+n+2],np.c_[b+i,b+i+n+2,b+i+n+1]])); b+=2*(n+1)
    V=np.concatenate(V);N=np.concatenate(N);F=np.concatenate(F); q=V[F]; s=np.sign((np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])*N[F[:,0]]).sum(1)); F[s<0]=F[s<0][:,::-1]; mesh(mat,V,F,np.concatenate(U),tint,.25,N)
def slab(c,s,mat,tint,yaw=0):   # 軽い箱（まくら木など）：上と まわりだけ
    x,y,z=[q/2 for q in s]; V=[];F=[];N=[];U=[]; r=rng.random()*5
    for n,a,b,w,h in(((0,0,1),(x,0,0),(0,y,0),x,y),((1,0,0),(0,y,0),(0,0,z),y,z),((-1,0,0),(0,-y,0),(0,0,z),y,z),((0,1,0),(-x,0,0),(0,0,z),x,z),((0,-1,0),(x,0,0),(0,0,z),x,z)):
        n,a,b=map(lambda q:np.array(q,float),(n,a,b)); o=n*np.array([x,y,z]); k=len(V); V+=[o-a-b,o+a-b,o+a+b,o-a+b]; N+=[n]*4; U+=[(r,0),(r+2*h if w>h*3 and 0 else r+2*h,0),(r+2*h,2*w),(r,2*w)] if w>h else [(r,0),(r+2*w,0),(r+2*w,2*h),(r,2*h)]; F+=[[k,k+1,k+2],[k,k+2,k+3]]
    U=np.array(U,float)
    with at(T(*c,yaw)): mesh(mat,V,F,U,tint,0,N)
def rail(x0,x1,y,z=.0):   # 1本の レール：頭だけ 光っている
    n=max(2,int(abs(x1-x0)/2.4)+1); X=np.linspace(x0,x1,n); pr=[(-.055,z),(-.05,z+.018),(-.009,z+.03),(-.009,z+.095),(-.032,z+.108),(-.032,z+.130),(-.024,z+.138),(.024,z+.138),(.032,z+.130),(.032,z+.108),(.009,z+.095),(.009,z+.03),(.05,z+.018),(.055,z)]
    for (a,b),(c,d) in zip(pr,pr[1:]):
        m=nrm(np.array([0,-(d-b),(c-a)])); m=m if m[2]>=0 or 1 else -m; V=np.array([[(x,y+a,b),(x,y+c,d)] for x in X]).reshape(-1,3); i=np.arange(n-1)*2; F=np.concatenate([np.c_[i,i+2,i+3],np.c_[i,i+3,i+1]]); top=b>.13+z and d>.13+z; nn=np.array([0.,-(d-b),c-a]); nn=nrm(nn)
        fn=np.cross(V[2]-V[0],V[3]-V[0]); F=F if fn@nn>0 else F[:,::-1]; mesh('plate' if top else 'steel',V,F,np.c_[V[:,1]*3+V[:,2]*3,V[:,0]],(.95,.95,.95) if top else (.30,.17,.10),0 if top else .5,np.tile(nn,(len(V),1)))
def track(y,x0,x1,z=0.,ties=True):
    for s in(-1,1): rail(x0,x1,y+s*.565,z)
    if ties:
        x=x0+.3
        while x<x1:
            k=rng.uniform(.34,.62); slab((x+rng.normal(0,.02),y+rng.normal(0,.03),z-.045),(.215,2.1,.15),'plank',(k,k*.93,k*.86),rng.normal(0,.012))
            for s in(-1,1):
                for q in(-.085,.085): slab((x,y+s*.565+q,z+.036),(.09,.045,.02),'steel',(.30,.18,.11))
            x+=.62
def stopper(x,y,d):   # 車止め
    for s in(-1,1): ibeam((x+d*1.1,y+s*.565,.02),(x,y+s*.565,1.05),.12,.14,'steel',(.36,.30,.24)); ibeam((x,y+s*.565,0),(x,y+s*.565,1.1),.12,.14,'steel',(.36,.30,.24))
    box((x-d*.02,y,1.02),(.24,2.2,.34),'plank',(.8,.22,.12),.02,step=.8); solid((x+d*.3,y,.6),(1.1,2.2,1.2))
def wheels(x,y,axle=True):   # 1組の 車輪
    for s in(-1,1):
        lathe((x,y+s*.56,.138+.43),(0,s,0),[(-.075,.0),(-.075,.46),(-.05,.46),(-.05,.432),(.062,.425),(.062,.36),(.03,.33),(.02,.16),(.075,.13),(.075,0)],'steel',(.20,.16,.13),26)
    seg((x,y-.56,.568),(x,y+.56,.568),.075,'steel',(.17,.14,.12),12)
def gear(L,wb,tint,brk=True):   # 2軸車の 下まわり。まん中 (0,0)
    for x in(-wb/2,wb/2):
        wheels(x,0)
        for s in(-1,1):
            y=s*.93; box((x,y,.568),(.26,.20,.24),'steel',(.11,.10,.10),.03,lm=False)   # 軸箱
            for q in(-1,1): bar((x+q*.17,y,.38),(x+q*.30,y,.92),.10,.022,'steel',(.12,.115,.11))
            bar((x-.17,y,.40),(x+.17,y,.40),.10,.022,'steel',(.12,.115,.11))
            for k in range(5): a=np.linspace(-1,1,7)*(.52-.075*k); tube(np.c_[x+a,np.full(7,y),.70+.032*k*0+(.80-.70)*(a/.52)**2-k*.0+.0*a+.018*(4-k)-.02],.012,'steel',(.15,.12,.10),4)
            for q in(-.52,.52): seg((x+q,y,.80),(x+q,y,.93),.018,'steel',DK,6)
    for s in(-1,1): ibeam((-L/2,s*.98,.93),(L/2,s*.98,.93),.09,.20,'steel',(.12,.11,.105))
    for x in np.linspace(-L/2+.1,L/2-.1,5): ibeam((x,-.98,.93),(x,.98,.93),.08,.16,'steel',(.12,.11,.105))
    for s in(-1,1):
        box((s*(L/2),0,.93),(.10,2.5,.26),'steel',(.13,.12,.11),.015,lm=False); box((s*(L/2+.24),0,.90),(.40,.16,.18),'steel',(.17,.14,.12),.03,lm=False); box((s*(L/2+.46),0,.90),(.16,.26,.32),'steel',(.20,.15,.12),.05,lm=False)   # 連結器
        tube([(s*(L/2+.06),.42,.90),(s*(L/2+.16),.42,.72),(s*(L/2+.20),.40,.46),(s*(L/2+.26),.38,.42)],.026,'black',(.02,.02,.02),8)
        for y in(-1.12,1.12): seg((s*(L/2-.08),y,.42),(s*(L/2-.08),y,.86),.014,'steel',(.6,.6,.56),6); seg((s*(L/2-.42),y,.42),(s*(L/2-.42),y,.86),.014,'steel',(.6,.6,.56),6); seg((s*(L/2-.42),y,.42),(s*(L/2-.08),y,.42),.016,'steel',(.6,.6,.56),6)
    if brk:
        tube([(-.55,.35,.62),(-.55,.35,.62),(-.50,.35,.62),(.05,.35,.62),(.10,.35,.62)],[.02,.13,.16,.16,.10],'steel',(.11,.105,.10),16); tube([(.35,-.4,.6),(.4,-.4,.6),(1.1,-.4,.6),(1.15,-.4,.6)],[.05,.2,.2,.05],'steel',(.11,.105,.10),16); bar((-1.5,1.06,.62),(.9,1.06,.70),.045,.02,'steel',(.62,.60,.55)); seg((.9,.4,.68),(.9,1.06,.68),.02,'steel',DK,6)
    for x in(-wb/2,wb/2): solid((x,0,.45),(.88,2.0,.90))
def boxcar(x,y,tint,wood=False,open_=0,no=0,L=7.4):
    W,H=2.56,2.18; z0=FL; m='plank' if wood else 'paint'; dr=.88; t=[q*(2.3 if wood else 1) for q in tint]; tb=[q*.8 for q in tint]
    with at(T(x,y,0)):
        gear(L,4.1,tint); box((0,0,z0-.03),(L,W-.02,.06),'plank',(.45,.42,.40),.006,step=1.4)
        for s in(-1,1):
            ys=s*W/2
            for a,b in((-L/2,-dr),(dr,L/2)):
                if wood:
                    n=13; h=H/n
                    for k in range(n): q=rng.uniform(.82,1.08); box(((a+b)/2,ys-s*.03,z0+h*(k+.5)),(b-a,.05,h-.008),m,[c*q for c in t],.004,uvr=1,step=1.4)
                else: box(((a+b)/2,ys-s*.03,z0+H/2),(b-a,.05,H),m,t,.006,step=.9)
                for xx in np.linspace(a+.04,b-.04,4): box((xx,ys+s*.03,z0+H/2),(.075,.06,H),'paint',tb,.008,lm=False,skip='b')
                if not wood: [box(((a+b)/2,ys+s*.012,z0+zz),(b-a,.03,.05),'paint',tb,.01,lm=False) for zz in(.55,1.1,1.65)]
                else: bar((a+.06,ys+s*.028,z0+.05),(b-.06,ys+s*.028,z0+H-.05),.06,.03,'paint',tb)
                solid(((a+b)/2,ys-s*.03,z0+H/2),(b-a,.09,H))
            box((0,ys,z0+H+.05),(L,.10,.12),'paint',tb,.012,lm=False,step=1.6); box((0,ys,z0-.06),(L,.10,.16),'paint',tb,.012,lm=False,step=1.6)
            dx=(dr*2-.02) if open_ else 0   # 引き戸
            box((dx,ys+s*.085,z0+H/2),(dr*2+.06,.05,H-.02),m,[c*.92 for c in t],.008,step=.9); solid((dx,ys+s*.085,z0+H/2),(dr*2+.06,.07,H))
            for q in(-dr+.04,0,dr-.04): box((dx+q,ys+s*.125,z0+H/2),(.06,.035,H-.04),'paint',tb,.006,lm=False)
            for zz in(.3,1.15,H-.2): box((dx,ys+s*.122,z0+zz),(dr*2,.028,.05),'paint',tb,.006,lm=False)
            seg((-dr-.1,ys+s*.13,z0+H+.10),(dr*3+.1 if 1 else 0,ys+s*.13,z0+H+.10),.022,'steel',DK,8); seg((-dr-.1,ys+s*.13,z0-.05),(dr*3+.1,ys+s*.13,z0-.05),.022,'steel',DK,8); tube([(dx-dr+.14,ys+s*.15,z0+.95),(dx-dr+.14,ys+s*.20,z0+1.0),(dx-dr+.14,ys+s*.20,z0+1.25),(dx-dr+.14,ys+s*.15,z0+1.3)],.012,'steel',STL,6)
            dquad(f'y{no}',(-L/2+1.35,ys+s*.032,z0+1.36),(-s,0,0) if s>0 else (1,0,0),z3,1.35,.45,.004); dquad('ys',(-L/2+1.35,ys+s*.032,z0+.82),(-s,0,0) if s>0 else (1,0,0),z3,.75,.25,.004); dquad('yk',(L/2-1.2,ys+s*.032,z0+.30),(-s,0,0) if s>0 else (1,0,0),z3,.8,.26,.004)
        for s in(-1,1):
            xs=s*L/2; box((xs-s*.03,0,z0+H/2),(.05,W,H),m,t,.006,step=.9,uvr=1 if wood else 0); solid((xs-s*.03,0,z0+H/2),(.09,W,H+.2))
            for yy in(-1.2,-.45,.45,1.2): box((xs+s*.025,yy,z0+H/2),(.06,.075,H),'paint',tb,.008,lm=False)
            A=np.linspace(-1,1,9); P=np.array([[(xs,a*W/2,z0+H+.05+v*.30*(1-a*a)) for a in A] for v in(0,1)]); patch(m,P,np.stack([P[...,1],P[...,2]],-1),t,0,np.broadcast_to(np.array([s,0.,0]),P.shape),(W,.4),flip=s<0)
        A=np.linspace(-1,1,11); X=np.linspace(-L/2-.06,L/2+.06,9); P=np.array([[(xx,a*(W/2+.07),z0+H+.08+.31*(1-a*a)) for xx in X] for a in A]); patch('paint',P,np.stack([P[...,0],P[...,1]],-1),[c*.8+.02 for c in tint],0,None,(L,2.8)); patch('plank',P-[0,0,.05],np.stack([P[...,1],P[...,0]],-1),(.5,.46,.42),0,None,(L,2.8),flip=True)
        solid((0,0,z0+H+.22),(L,W,.36)); solid((0,0,.93),(L,W,.24))
        if not open_: solid((0,0,z0+H/2),(L-.1,W-.1,H))
def plankway(x,y,s,z=FL,w=1.5,run=1.95,off=1.28):   # 貨車の 床へ のぼる 渡し板。s＝どちら側か
    a=np.array([x,y+s*(off+run),0.]); b=np.array([x,y+s*off,z]); ramp(a,b,w); L=np.linalg.norm(b-a); p=math.atan2(z,run); k=5
    with at(T(*((a+b)/2),0,0,-s*p)):
        for i in range(k): c=rng.uniform(.65,1.); box(((i-(k-1)/2)*w/k,0,-.025),(w/k-.012,L+.08,.045),'plank',(c,c*.95,c*.88),.005,step=.8)
        for q in np.linspace(-L/2+.25,L/2-.2,6): box((0,q,.008),(w-.06,.045,.022),'plank',(.6,.56,.5),.004,lm=False)
    for q in(-1,1): seg((x+q*w*.4,y+s*(off+.35),0),(x+q*w*.4,y+s*(off+.35),z*.78),.04,'plank',(.6,.55,.5),6)
def gondola(x,y,tint,load,no=1,L=7.6):
    W,H=2.5,.78; z0=FL
    with at(T(x,y,0)):
        gear(L,4.3,tint); box((0,0,z0-.03),(L,W-.02,.06),'plank',(.45,.42,.40),.006,step=1.4); solid((0,0,.93),(L,W,.24)); tb=[c*.8 for c in tint]
        for s in(-1,1):
            for a in range(4):
                c=-L/2+L/4*(a+.5); box((c,s*(W/2-.02),z0+H/2),(L/4-.05,.05,H),'paint',tint,.008,step=.9); [box((c+q,s*(W/2+.018),z0+H/2),(.05,.03,H-.06),'paint',tb,.006,lm=False) for q in(-.5,0,.5)]; seg((c-.7,s*(W/2+.03),z0+.02),(c+.7,s*(W/2+.03),z0+.02),.018,'steel',DK,6)
            for a in range(5): box((-L/2+L/4*a+(.04 if a==0 else -.04 if a==4 else 0),s*(W/2+.01),z0+H/2+.02),(.09,.09,H+.06),'paint',tb,.01,lm=False)
            box((s*(L/2-.02),0,z0+H/2),(.05,W,H),'paint',tint,.008,step=.9); solid((0,s*(W/2-.02),z0+H/2),(L,.09,H)); solid((s*(L/2-.02),0,z0+H/2),(.09,W,H))
            dquad(f'y{no}',(-L/2+L/8,s*(W/2+.036),z0+.50),(-s,0,0) if s>0 else (1,0,0),z3,1.1,.36,.004)
        if load=='log':
            r=.17; rows=[(k,7-k) for k in range(5)]
            for k,n in rows:
                for i in range(n):
                    yy=(i-(n-1)/2)*r*2.02; R=r*rng.uniform(.86,1.); l=L-.7-rng.random()*.5; e=rng.normal(0,.08); c=rng.uniform(.7,1.); q=np.linspace(-l/2,l/2,6)+e; zz=z0+.02+r+k*r*1.74; tube(np.c_[q,yy+rng.normal(0,.01,6),zz+rng.normal(0,.008,6)],R,'plank',(.36*c,.25*c,.18*c),12)
                    for sg in(-1,1): t=np.linspace(0,2*np.pi,13)[:-1]; V=np.c_[np.full(12,e+sg*l/2),yy+R*np.cos(t),zz+R*np.sin(t)]; mesh('plank',V,[[0,i_,i_+1][::sg] for i_ in range(1,11)],V[:,1:]*1.,(.95*c,.78*c,.55*c),0,np.tile([[sg,0.,0]],(12,1)))
            solid((0,0,z0+.85),(L-.8,1.9,1.7)); 
            for a in(-2.2,0,2.2): tube([(a,-1.24,z0+.4),(a,-1.05,z0+.8),(a,-.45,z0+1.62),(a,.45,z0+1.62),(a,1.05,z0+.8),(a,1.24,z0+.4)],.012,'steel',DK,5)
            for a in(-2.9,-1.1,1.1,2.9): [bar((a,s*1.17,z0),(a,s*1.17,z0+1.45),.08,.08,'plank',(.6,.52,.42)) for s in(-1,1)]
        elif load=='coal':
            A,B=np.meshgrid(np.linspace(-L/2+.05,L/2-.05,60),np.linspace(-W/2+.05,W/2-.05,22)); h=.45+.52*np.clip(1-np.abs(B/1.2)**2.2,0,1)*np.clip(1-np.abs(A/3.7)**6,0,1)*(1+.14*np.sin(A*2.3+1))+rng.normal(0,.028,A.shape); patch('ballast',np.stack([A,B,z0+h],-1),np.stack([A,B],-1)*.7,(.060,.060,.065),0,None,(L,W)); solid((0,0,z0+.42),(L-.1,W-.1,.84))
        else: solid((0,0,z0+.02),(L-.1,W-.1,.04))
def tanker(x,y,tint,L=8.6):
    with at(T(x,y,0)):
        gear(L,4.9,tint); r=1.12; zc=FL+.22+r; hl=L/2-.45
        pr=[(-hl-.26,.0),(-hl-.25,.35),(-hl-.19,.72),(-hl-.08,.98),(-hl,r)]+[(q,r) for q in np.linspace(-hl,hl,8)[1:]]+[(hl+.08,.98),(hl+.19,.72),(hl+.25,.35),(hl+.26,0)]; lathe((0,0,zc),(1,0,0),pr,'paint',tint,36)
        for q in(-hl*.55,0,hl*.55): t=np.linspace(0,2*np.pi,33); tube(np.c_[np.full(33,q),(r+.008)*np.cos(t),zc+(r+.008)*np.sin(t)],.02,'paint',[c*.8 for c in tint],5)
        lathe((0,0,zc+r-.06),(0,0,1),[(0,.38),(.42,.38),(.44,.42),(.50,.42),(.54,.30),(.55,0)],'paint',tint,24)
        for q in(-hl*.75,hl*.75): box((q,0,FL+.12),(.22,2.1,.34),'steel',(.12,.115,.11),.015,lm=False)
        box((0,0,FL-.04),(L,2.2,.05),'plate',(.6,.6,.6),.006,step=1.4)
        for s in(-1,1):   # はしごと 手すり
            for q in(-.2,.2): seg((q,s*1.22,.7),(q,s*1.16,zc+.55),.016,'steel',(.75,.75,.72),6); tube([(q,s*1.16,zc+.55),(q,s*.95,zc+.95),(q,s*.5,zc+1.2)],.016,'steel',(.75,.75,.72),6)
            for k in range(8): seg((-.2,s*1.20,.85+k*.27),(.2,s*1.20,.85+k*.27),.011,'steel',(.75,.75,.72),6)
            box((0,s*.62,zc+1.02),(2.2,.34,.03),'plate',(.7,.7,.7),.004,lm=False); dquad('y2',(-2.1,s*(r*.985+.0),zc),(-s,0,0) if s>0 else (1,0,0),z3,1.5,.5,.03) ; dquad('warn',(2.2,s*r,zc),(-s,0,0) if s>0 else (1,0,0),z3,.44,.44,.02)
        solid((0,0,zc),(L-.4,2.1,2.0)); solid((0,0,.98),(L,2.2,.2))
def flatcar(x,y,tint,brand,cid):
    with at(T(x,y,0)): gear(8.0,4.6,BLKW); box((0,0,FL-.02),(8.,2.5,.08),'plank',(.5,.46,.42),.008,step=1.4); solid((0,0,.95),(8.,2.5,.26)); [box((0,s*1.26,FL-.07),(8.,.06,.18),'paint',(.12,.12,.12),.008,lm=False,step=1.6) for s in(-1,1)]
    container(x,y,FL+.02,0,6.06,tint,brand,cid)
def loco(x,y,c1,c2,shed=False):   # 凸形の 入換ディーゼル機関車（向き＋x）
    L=11.4; z0=1.18
    with at(T(x,y,0)):
        for q in(-3.4,3.4):
            for w in(-.95,.95): wheels(q+w,0)
            for s in(-1,1): box((q,s*.92,.60),(2.7,.12,.34),'steel',(.13,.125,.12),.03,lm=False,step=.7); [box((q+w,s*1.0,.568),(.30,.12,.30),'steel',(.16,.14,.12),.04,lm=False) for w in(-.95,.95)]; [tube([(q+e+.0,s*1.0,.78+k*.035) for k in(0,1)],.075,'steel',DK,10) for e in(-.4,.4)]
            solid((q,0,.5),(2.8,2.0,1.0))
        box((0,0,.72),(3.0,2.1,.62),'steel',(.11,.105,.10),.05,step=.9); solid((0,0,.72),(3.,2.1,.62)); box((0,0,z0-.12),(L,2.72,.24),'paint',(.085,.085,.09),.02,step=1.4); solid((0,0,z0-.12),(L,2.72,.24)); box((0,0,z0+.012),(L-.05,2.66,.02),'plate',(.7,.7,.7),.004,step=1.4)
        for s,l in((-1,4.1),(1,4.1)):   # ボンネット
            c=s*(1.25+l/2-.05); h=1.42; w=1.72
            box((c,0,z0+.28),(l,w,.56),'paint',c1,.03,step=.9,skip='b'); box((c,0,z0+.67),(l+.01,w+.01,.22),'paint',c2,.01,step=.9,skip='tb'); box((c,0,z0+1.10),(l,w,.64),'paint',c1,.06,step=.9,skip='b'); solid((c,0,z0+h/2),(l,w,h))
            for sd in(-1,1):
                for k in range(3):
                    q=c-l/2+.75+k*1.28
                    box((q,sd*(w/2+.006),z0+.98),(.98,.02,.52),'steel',(.055,.055,.055),.004,lm=False); [box((q,sd*(w/2+.022),z0+.76+j*.055),(.96,.02,.030),'paint',c1,.004,lm=False) for j in range(9)]
                    seg((q+.53,sd*(w/2+.02),z0+.2),(q+.53,sd*(w/2+.02),z0+.5),.012,'steel',DK,6)
            e=c+s*l/2
            for yy in(-.42,.42): lathe((e,yy,z0+1.08),(s,0,0),[(0,.15),(.05,.15),(.055,.125)],'steel',(.5,.5,.5),20); lathe((e,yy,z0+1.08),(s,0,0),[(.03,.125),(.045,.09),(.05,0)],'glass2',(.55,.55,.5),20)
            box((e+s*.006,0,z0+.52),(.02,1.1,.62),'steel',(.055,.055,.055),.004,lm=False); [box((e+s*.02,0,z0+.26+j*.066),(.02,1.08,.034),'paint',c1,.004,lm=False) for j in range(9)]
            lathe((c-s*.6,.28,z0+h),(0,0,1),[(0,.13),(.22,.13),(.22,.10),(.05,.10)],'steel',(.10,.09,.085),16)
            X=s*L/2; box((X,0,.92),(.10,2.6,.62),'paint',(.085,.085,.09),.03,lm=False); [slab((X+s*.056,-1.05+k*.42,.92),(.012,.20,.5),'yellow',(1,1,1),0) for k in range(6)]; box((X+s*.24,0,.90),(.40,.16,.18),'steel',(.17,.14,.12),.03,lm=False); box((X+s*.46,0,.90),(.16,.26,.32),'steel',(.20,.15,.12),.05,lm=False)
            for sd in(-1,1):
                P=[(X-s*.08,sd*1.3,z0),(X-s*.08,sd*1.3,z0+.98),(X-s*1.5,sd*1.3,z0+.98),(s*1.5,sd*1.3,z0+.98)]; seg(P[0],P[1],.02,'paint',(.85,.85,.82),8); seg(P[1],P[3],.02,'paint',(.85,.85,.82),8); [seg((q,sd*1.3,z0),(q,sd*1.3,z0+.98),.018,'paint',(.85,.85,.82),8) for q in np.linspace(s*1.6,X-s*1.1,4)]
                for zz in(.35,.62,.89): seg((X-s*.06,sd*1.28,zz),(X-s*.50,sd*1.28,zz),.016,'steel',(.7,.7,.66),6)
        # 運転室
        w=2.62; a=1.22; zt=z0+2.42
        box((0,0,z0+.36),(a*2,w,.72),'paint',c1,.03,step=.8,skip='bt'); box((0,0,z0+.80),(a*2+.01,w+.01,.20),'paint',c2,.01,step=.8,skip='bt'); box((0,0,z0+1.10),(a*2,w,.42),'paint',c1,.02,step=.8,skip='b')
        for sx in(-1,1):
            for sy in(-1,1): box((sx*(a-.06),sy*(w/2-.06),z0+1.80),(.12,.12,1.),'paint',c1,.02,lm=False)
            box((0,sx*(w/2-.03),z0+1.80),(.10,.06,1.),'paint',c1,.01,lm=False); box((sx*(a-.03),0,z0+1.80),(.06,.10,1.),'paint',c1,.01,lm=False)
            for q in(-.55,.55): box((q,sx*(w/2-.03),z0+1.78),(1.0,.02,.92),'glass2',(.05,.06,.06),.004,lm=False); box((sx*(a-.03),q*1.12,z0+1.78),(.02,1.1,.92),'glass2',(.05,.06,.06),.004,lm=False); seg((sx*(a+.01),q*1.1-.3,z0+1.40),(sx*(a+.01),q*1.1+.1,z0+1.95),.008,'black',(.02,.02,.02),5)
        A=np.linspace(-1,1,9); X=np.linspace(-a-.12,a+.12,4); P=np.array([[(q,k*(w/2+.07),zt-.10+.26*(1-k*k)) for q in X] for k in A]); patch('paint',P,P[...,:2],[c*.55 for c in c1],0,None,(2.6,2.8)); box((0,0,zt-.11),(a*2+.2,w+.12,.06),'paint',[c*.55 for c in c1],.01,lm=False); solid((0,0,z0+1.2),(a*2,w,2.5))
        for q in(-.3,.3): lathe((q,0,zt+.14),(1,0,0),[(0,.02),(.05,.035),(.3,.05),(.42,.10)],'steel',(.6,.52,.3),12)
def ground():
    k=1/2.3   # 砂利の 絵は 広げて 使う
    def g(x0,x1,y0,y1,mat,tint,sc=1.,st=1.,z=0.,rough=.0):
        A,C=np.meshgrid(np.linspace(x0,x1,max(1,int((x1-x0)/st))+1),np.linspace(y0,y1,max(1,int((y1-y0)/st))+1)); patch(mat,np.stack([A,C,A*0+z],-1),np.stack([A,C],-1)*sc,tint,0,np.broadcast_to(z3,(*A.shape,3)),(x1-x0,y1-y0))
    with at(dens=.95):
        for x0,x1 in((-44.4,-22),(-22,0),(0,22),(22,44.4)): g(x0,x1,-11.2,10.0,'ballast',(.36,.32,.285),k); g(x0,x1,10.0,27.4,'dirt',(.70,.65,.585)) if abs(x0+x1)>40 else g(x0,x1,10.0,12.9,'dirt',(.70,.65,.585))
        for x0,x1 in((-22,-19.8),(19.8,22)): g(x0,x1,12.9,27.4,'dirt',(.70,.65,.585))   # 機関庫の 両わき
        for x0,x1 in((-44.4,-12),(12,44.4)): g(x0,x1,-27.2,-17.0,'dirt',(.70,.65,.585))
        g(-44.4,-27,-17,-11.2,'dirt',(.70,.65,.585)); g(27,44.4,-17,-11.2,'dirt',(.70,.65,.585))
    with at(dens=.2): g(-150,-44.4,-60,60,'dirt',(.40,.38,.27),1,8.,-.01); g(44.4,150,-60,60,'dirt',(.40,.38,.27),1,8.,-.01); g(-44.4,44.4,27.4,60,'dirt',(.40,.38,.27),1,8.,-.01); g(-44.4,44.4,-60,-27.2,'dirt',(.40,.38,.27),1,8.,-.01)
    for y,a,b in((TR[0],-90,90),(TR[1],-33.6,34),(TR[2],-33.6,34),(TR[3],-90,90)): track(y,max(a,-44.4),min(b,44.4)); [track(y,q0,q1,-.0,False) for q0,q1 in((-90,-44.4),(44.4,90)) if a<-60]
    for y in(TR[1],TR[2]): stopper(-33.9,y,1); stopper(34.3,y,-1)
    # 踏切：板じき
    for x in(-37.5,37.5):
        for y in TR:
            if y in(TR[1],TR[2]): continue
            for q in(-1.0,0,1.0): box((x,y+q*.96,.055),(4.2,.80 if q else .92,.13),'plank',(.62,.58,.54),.012,skip='b',uvr=1,step=1.)
def platform():
    z=PT; X0,X1=-27,27; a,b=-17.0,-11.2
    with at(dens=1.1): flat(X0,X1,a+.42,b-.55,'conc',z,1.,(1.05,1.02,.97))
    for s,yy in((1,b-.02),(-1,a)):   # 石づみの 立ち上がり
        A,V=np.meshgrid(np.linspace(X0,X1,41),np.linspace(0,z-.14,3)); patch('brickw' if s>0 else 'conw',np.stack([A,A*0+yy,V],-1),np.stack([A,V],-1),(.75,.72,.68),0,np.broadcast_to(np.array([0,float(s),0]),(*A.shape,3)),(54,.9),flip=s>0)
    x=X0
    while x<X1-.05: l=min(rng.uniform(1.0,1.3),X1-x); box((x+l/2,b-.27,z-.075),(l-.01,.60,.17),'granite',[rng.uniform(.75,1.)]*3,.02,step=.7); box((x+l/2,a+.20,z-.075),(l-.01,.48,.17),'granite',[.87]*3,.02,step=.7); x+=l
    dquad('lw',(0,b-.95,z+.004),(1,0,0),(0,1,0),53,.14,.004,44); solid((0,(a+b)/2,z/2),(X1-X0,b-a,z))
    for s,x0 in((-1,X0),(1,X1)):   # はしの 坂
        x1=x0+s*4.6; A=np.array([x1,(a+b)/2,0.]); B=np.array([x0,(a+b)/2,z]); ramp(A,B,b-a-.1); U_=np.linspace(0,1,6); C=np.linspace(a,b,6); P=np.array([[(x0+(x1-x0)*u,c,z*(1-u)+.002) for u in U_] for c in C]); patch('conc',P,P[...,:2],(1.05,1.02,.97),0,None,(4.6,5.8),flip=s<0)
        for yy,sg in((a,-1),(b,1)): P=np.array([[(x0+(x1-x0)*u,yy,z*(1-u)*v) for u in U_] for v in(0,1)]); patch('conw',P,P[...,[0,2]],(.75,.72,.68),0,np.broadcast_to(np.array([0,float(sg),0]),P.shape),(4.6,.6),flip=(sg>0)==(s>0))
    for x in(-10.2,11.6): steps(x,b,1,1.5)      # 線路へ
    for x in(-21.5,21.5): steps(x,a,-1,2.2)     # 広場へ
    # 上屋（うわや）
    for x0,x1 in((-26.2,-9.4),(3.6,26.2)):
        n=max(2,round((x1-x0)/5.4)); yc=-14.6
        for x in np.linspace(x0+1,x1-1,n):
            ibeam((x,yc,z),(x,yc,4.05),.16,.18,'steel',(.17,.215,.20)); box((x,yc,z+.2),(.42,.42,.4),'conw',(.8,.8,.78),.02,lm=False); solid((x,yc,2.5),(.24,.24,3.0)); 
            for s in(-1,1): ibeam((x,yc,3.95),(x,yc+s*2.5,4.32),.11,.14,'steel',(.17,.215,.20)); bar((x,yc,3.1),(x,yc+s*1.2,4.08),.07,.07,'steel',(.17,.215,.20))
        for s in(-1,1):
            for q in(.3,1.35,2.4): ibeam((x0,yc+s*q,4.10+q*.148),(x1,yc+s*q,4.10+q*.148),.07,.09,'steel',(.17,.215,.20))
            v=nrm(np.array([0,s*2.6,.385])); corr((x0,yc,4.17) if s>0 else (x1,yc,4.17),(s,0,0),v,x1-x0,2.65,'corr',(.25,.275,.265),depth=.028,pitch=.12,flat=.022,nv=3); corr((x1,yc,4.14) if s>0 else (x0,yc,4.14),(-s,0,0),v,x1-x0,2.65,'corr',(.62,.62,.58),depth=.028,pitch=.12,flat=.022,nv=3)
        solid(((x0+x1)/2,yc,4.4),(x1-x0,5.2,.25))
    for x in(-18.6,16.6):   # 駅名標
        for s in(-1,1): seg((x+s*.8,-14.6,z),(x+s*.8,-14.6,z+2.15),.035,'steel',STL,8)
        box((x,-14.6,z+1.65),(1.75,.05,.95),'paint',WHT,.01,lm=False); dquad('eki',(x,-14.627,z+1.65),(1,0,0),z3,1.62,.9,.004); dquad('eki',(x,-14.573,z+1.65),(-1,0,0),z3,1.62,.9,.004); solid((x,-14.6,z+1.65),(1.75,.1,.95))
    for x in(-23.2,-14.4,7.2,13.,22.4): PROP.append(('painted_wooden_bench',T(x,-16.35,z,0),None)); solid((x,-16.35,z+.42),(1.5,.5,.84))
def steps(x,y,s,w):   # コンクリの 段（ホーム z=1.0 から 地面へ）
    n=4; 
    for k in range(n): h=PT*(n-k)/(n+1); box((x,y+s*(.30*k+.15),h/2),(w,.30,h),'conw',(.88,.86,.82),.014,skip='b',step=.8)
    ramp((x,y+s*.30*(n+.15),0),(x,y-s*.05,PT),w)
def tie_pile(x,y,a,n=5,m=6):   # まくら木の 山
    with at(T(x,y,0,a)):
        for k in range(n):
            for i in range(m if k%2==0 else 2 if k<n-1 else m):
                c=rng.uniform(.36,.7)
                if k%2==0 or k==n-1: box((rng.normal(0,.03),(i-(m-1)/2)*.235,.08+k*.155),(2.1,.215,.15),'plank',(c,c*.92,c*.84),.012,uvr=1,step=1.,lm=k>=n-1)
                else: box((-.8+i*1.6,0,.08+k*.155),(.20,m*.235,.15),'plank',(c,c*.92,c*.84),.012,step=1.,lm=False)
        solid((0,0,n*.0775),(2.1,m*.235,n*.155))
def shed():
    X0,X1,A,B=-20.,20.,12.8,25.8; H=6.; BR=(.72,.56,.50); IW=(.50,.49,.45); t=.42; L=X1-X0; ym=(A+B)/2; hr=9.2
    dr=[(16.2,4.2,4.9),(22.4,4.2,4.9)]
    sw=[(5.8,7.8,0,2.6),(21.2,24.8,0,3.4)]; win=[(1.6,4.4),(9.4,12.2),(13.8,16.6),(17.6,20.2),(26.6,29.4),(31.,33.8),(35.4,38.2)]
    wall((X0,A),(X1,A),0,H,t,'brick','inn',sw+[(a,b,1.95,4.7) for a,b in win],BR,IW); wall((X1,B),(X0,B),0,H,t,'brick','inn',[(a,b,2.6,4.8) for a,b in((3,5.6),(9,11.6),(15,17.6),(22.4,25),(28.4,31),(34.4,37))],BR,IW)
    for x,s in((X1,1),(X0,-1)):
        op=[(q-w/2-A,q+w/2-A,0,h) for q,w,h in dr]; op=op if s>0 else [(B-A-b,B-A-a,c,d) for a,b,c,d in op][::-1]
        wall((x,A),(x,B),0,H,t,'brick','inn',op,BR,IW) if s>0 else wall((x,B),(x,A),0,H,t,'brick','inn',op,BR,IW)
        n=12; Y=np.linspace(A-.2,B+.2,n*2+1); Z=H+(hr+.1-H)*(1-np.abs(Y-ym)/(ym-A+.2))
        for q,mt,fl in((.21,'brick',s<0),(-.21,'inn',s>0)): P=np.stack([np.stack([np.full_like(Y,x+s*q),Y,H+(Z-H)*v],-1) for v in np.linspace(0,1,5)]); patch(mt,P,np.stack([P[...,1],P[...,2]],-1),BR if mt=='brick' else IW,0,None,(B-A,2.6),flip=fl)
        solid((x,ym,H+1.3),(t,B-A,2.6))
        for q,w,h in dr:   # とびら（外へ 開いたまま）と 石の まぐさ
            box((x+s*.05,q,h+.2),(.5,w+.7,.40),'granite',(.84,.80,.75),.02)
            for e in(-1,1):
                yy=q+e*(w/2+.06)
                with at(T(x+s*.26,yy,0,(0 if s>0 else math.pi)+(-s*e*.0)+(e*s*.12))): box((1.0,0,h/2),(2.0,.07,h-.1),'plank',(.30,.36,.33),.01,step=1.2); [box((1.0,-.045*k,zz),(1.96,.02,.14),'steel',DK,.005,lm=False) for zz in(.5,h/2,h-.5) for k in(-1,1)]; solid((1.0,0,h/2),(2.0,.10,h))
        lathe((x+s*.22,ym,7.35),(s,0,0),[(0,.75),(.10,.75),(.12,.66)],'granite',(.85,.82,.77),32); lathe((x+s*.22,ym,7.35),(s,0,0),[(.05,.66),(.055,0)],'glass2',(.10,.11,.11),32); [seg((x+s*.29,ym-.66*math.cos(q),7.35-.66*math.sin(q)),(x+s*.29,ym+.66*math.cos(q),7.35+.66*math.sin(q)),.02,'steel',DK,6) for q in(0,math.pi/2)]
    for a,b in win: window(X0+(a+b)/2,A,3.32,b-a,2.75,0,4,4,.14); box((X0+(a+b)/2,A-.2,4.86),(b-a+.5,.16,.30),'granite',(.84,.80,.75),.02); box((X0+(a+b)/2,A-.25,1.88),(b-a+.3,.28,.13),'granite',(.8,.78,.74),.02)
    for a,b in((3,5.6),(9,11.6),(15,17.6),(22.4,25),(28.4,31),(34.4,37)): window(X1-(a+b)/2,B,3.7,b-a,2.2,math.pi,4,3,.1)
    for a,b,_,h in sw: box((X0+(a+b)/2,A-.05,h+.17),(b-a+.7,.54,.34),'granite',(.84,.80,.75),.02); box((X0+(a+b)/2,A,.012),(b-a,.46,.05),'granite',(.8,.8,.8),.01)
    for x in np.linspace(X0+.25,X1-.25,9): 
        if not any(X0+a-.3<x<X0+b+.3 for a,b,_,_ in sw) and not any(X0+a-.1<x<X0+b+.1 for a,b in win): box((x,A-.26,2.9),(.55,.14,5.8),'brick',[c*1.15 for c in BR],.012,col=True)
    box((0,A-.14,H-.12),(L+.5,.34,.22),'granite',(.7,.68,.65),.03,step=2.)
    # 床と 線路
    with at(dens=1.1):
        for a,b in((A+.2,16.2-.70),(16.2+.70,22.4-.70),(22.4+.70,B-.2)): flat(X0,X1,a,b,'conc',.12-.09,1.,(.95,.92,.88))
        for q in(16.2,22.4): flat(X0,X1,q-.72,q+.72,'conc',.0,1.,(.55,.52,.50))
    for q in(16.2,22.4): track(q,-31.4,31.4,-.10,False); [flat(a,b,q-1.3,q+1.3,'ballast',.004,1.,(.45,.41,.37)) for a,b in((-31.4,X0-.2),(X1+.2,31.4))]
    # 屋根：骨と 波板、てっぺんの 明かり取り
    sl=math.atan2(hr-H,ym-A); Ls=(ym-A)/math.cos(sl)+.7; gap=1.15
    for s in(-1,1):
        v=np.array([0,s*math.cos(sl),-math.sin(sl)]); st=np.array([0,ym+s*gap,hr+.25-gap*math.tan(sl)]); LL=(L+1)/6
        for k in range(6):
            q=st+np.array([X0-.5+LL*k,0,.012*(k%2)]); u=np.array([1.,0,0]); l=Ls-gap/math.cos(sl)
            if np.cross(u,v)[2]<0: q=q+u*LL; u=-u
            if k in(1,4):   # すける 板：昼の 光が 入る
                P=np.array([[q+u*LL*a+v*l*b for a in np.linspace(0,1,5)] for b in np.linspace(0,1,7)]); [mesh('glass',P.reshape(-1,3),F_[:,::o],P.reshape(-1,3)[:,:2],(.75,.78,.74)) for o in(1,-1) for i_ in(((np.arange(6)[:,None]*5+np.arange(4)[None]).ravel()),) for F_ in(np.concatenate([np.c_[i_,i_+1,i_+6],np.c_[i_,i_+6,i_+5]]),)]; [bar(q+u*LL*a,q+u*LL*a+v*l,.05,.05,'steel',DK) for a in(0,.25,.5,.75,1)]; continue
            corr(q,u,v,LL,l,'corr',(.25,.225,.21),depth=.028,pitch=.12,flat=.022,nv=5); q2=q+u*LL-np.array([0,0,.035]); corr(q2,-u,v,LL,l,'corr',(.56,.54,.52),depth=.028,pitch=.12,flat=.022,nv=5)
        # 明かり取りの 小屋根
        v2=nrm(np.array([0,s*1.,-.30])); q=np.array([X0+1.,ym,hr+1.25]); u=np.array([1.,0,0])
        if np.cross(u,v2)[2]<0: q=q+u*(L-2); u=-u
        corr(q,u,v2,L-2,1.75,'corr',(.25,.225,.21),depth=.028,pitch=.12,flat=.022,nv=2); q2=q+u*(L-2)-np.array([0,0,.035]); corr(q2,-u,v2,L-2,1.75,'corr',(.56,.54,.52),depth=.028,pitch=.12,flat=.022,nv=2)
        for x in np.linspace(X0+1.2,X1-1.2,14): bar((x,ym+s*gap,hr-.35),(x,ym+s*gap,hr+.88),.07,.07,'steel',DK)
        for z in(hr-.18,hr+.86): bar((X0+1,ym+s*gap,z),(X1-1,ym+s*gap,z),.07,.09,'steel',DK)
        solid((0,ym+s*3.8,H+1.7),(L,5.2,.25))
    for x in np.linspace(X0+2.5,X1-2.5,8):
        a=np.array([x,A+.2,H-.1]); b=np.array([x,B-.2,H-.1]); c=np.array([x,ym,hr-.05]); ibeam(a,b,.14,.18,'steel',DK); ibeam(a+z3*.12,c,.14,.18,'steel',DK); ibeam(c,b+z3*.12,.14,.18,'steel',DK); bar(c,(x,ym,H),.08,.08,'steel',DK)
        for q in(.33,.66):
            for e in(a,b): p=e+(c-e)*q; bar(p,(x,p[1],H),.07,.07,'steel',DK); bar(p,(x,p[1]+(ym-e[1])*.33 if q<.5 else (p[1]+ym)/2,H),.06,.06,'steel',DK)
    for q in(.2,.5,.8):
        for s in(-1,1): y=ym+s*(ym-A)*q; z=hr-(hr-H)*q+.13; ibeam((X0,y,z),(X1,y,z),.08,.12,'steel',DK)
    for x in(-12.5,-2.5,7.5,14.6): ibeam((x,ym,0),(x,ym,H-.1),.20,.20,'steel',(.30,.33,.32)); solid((x,ym,H/2),(.26,.26,H)); box((x,ym,.55),(.36,.36,1.1),'yellow',(1,1,1),.02,lm=False,step=.6)
    # 中の 物
    loco(8.4,22.4,VER,CRM); boxcar(-9.6,16.2,OLD,True,1,0); plankway(-9.6,16.2,1,run=1.9); plankway(-9.6,16.2,-1,run=1.7)
    for x in(3.2,4.4,5.6): wheels(x,16.2); solid((x,16.2,.5),(.9,1.4,1.0))
    for x in(-17.6,-14.6,-11.2): bench(x,25.1)
    crate(-6.4,24.6,.03,1.2,.1); crate(-5.1,24.7,.03,1.1,-.2); crate(-6.2,24.5,1.23,.9,.4); crate(15.2,13.9,.03,1.2,.2); crate(16.5,13.8,.03,1.,-.1); crate(-1.2,13.9,.03,1.1,.1); pallets(9.6,14.2,.1,6)
    pr=lambda n,x,y,z,a,w,d,h:(PROP.append((n,T(x,y,z,a),None)),solid((x,y,z+h/2),(w,d,h),a))
    pr('steel_frame_shelves_03',0.9,25.25,.03,0,2.3,.7,2.1); pr('worn_metal_rack',3.0,25.2,.03,0,.95,.6,1.9); pr('old_drill_press',-8.6,25.1,.03,math.pi,.8,.8,1.7); pr('metal_tool_chest',-2.6,25.2,.03,math.pi,.8,.5,1.0); pr('portable_welding_cart',1.0,20.0,.03,.6,.9,.7,1.1); pr('industrial_storage_cart',-6.6,19.6,.03,.2,1.5,1.,1.3); pr('hand_truck',17.9,20.0,.03,2.,.5,.5,1.1)
    concr(12.2,18.9,1.55,.03); concr(-16.2,19.6,1.5,.03); concr(-.6,19.6,.1,.03)
def bench(x,y):   # 作業台
    box((x,y,.90),(2.4,.75,.07),'plank',(.7,.62,.52),.01,uvr=1,step=.8); [box((x+a,y+b,.44),(.08,.08,.86),'steel',(.20,.26,.25),.006,lm=False) for a in(-1.1,1.1) for b in(-.3,.3)]; box((x,y,.3),(2.2,.6,.03),'plate',(.7,.7,.7),.004,step=1.); solid((x,y,.47),(2.4,.75,.94))
    for k in range(5): q=rng.uniform(-1,1); seg((x+q,y+rng.uniform(-.2,.2),.955),(x+q+rng.uniform(.1,.35),y+rng.uniform(-.2,.2),.955),rng.uniform(.012,.028),'steel',(.35,.33,.32),7)
def concr(x,y,a,z=0): PROP.append(('concrete_road_barrier_02',T(x,y,z,a),None)); solid((x,y,z+.55),(1.57,.44,1.1),a)
def lowb(x,y,a,z=0): PROP.append(('concrete_road_barrier',T(x,y,z,a),None)); solid((x,y,z+.41),(1.52,.6,.82),a)
def stationh():   # 駅舎：板ばり。床は ホームと 同じ高さ
    X0,X1,A,B=-12.,12.,-25.8,-17.; z=PT; H=3.1; t=.26; W_=(.92,.86,.78); IN=(.62,.585,.50)
    box((0,(A+B)/2,z/2-.02),(X1-X0+.3,B-A+.3,z-.04),'conw',(.72,.70,.67),.02,skip='bt',step=2.); 
    with at(dens=1.1): flat(X0,X1,A,B,'plank',z,1.,(1.,.90,.78))
    solid((0,(A+B)/2,z/2),(X1-X0,B-A,z))
    kw=dict(tint=W_,tin=IN,step=1.4)
    # ホームがわ（進む向きの 右が 外）
    wall((X1,B),(X0,B),z,z+H,t,'siding','inn',[(2.2,4.4,z+.85,z+2.35),(5.2,6.8,z,z+2.25),(7.4,9.6,z+.85,z+2.35),(13.2,16.4,z+.85,z+2.45),(17.6,20.2,z,z+2.35),(21.2,23.2,z+.85,z+2.45)],**kw)
    wall((X0,A),(X1,A),z,z+H,t,'siding','inn',[(1.8,5.8,z+.9,z+2.6),(6.8,10.8,z+.9,z+2.6),(15.4,18.2,z+.9,z+2.5),(19.4,22.2,z+.9,z+2.5)],**kw)
    wall((X0,B),(X0,A),z,z+H,t,'siding','inn',[(3.6,5.4,z,z+2.25)],**kw); wall((X1,A),(X1,B),z,z+H,t,'siding','inn',[(3.4,5.2,z,z+2.25)],**kw)
    wall((2.6,A+.13),(2.6,B-.13),z,z+H,.16,'inn','inn',[(1.2,2.8,z,z+2.2),(4.6,7.2,z+1.0,z+2.2)],IN,IN)
    for w0,w1,yy,yw,zz,h in((X1-4.4,X1-2.2,B,math.pi,1.6,1.5),(X1-9.6,X1-7.4,B,math.pi,1.6,1.5),(X1-16.4,X1-13.2,B,math.pi,1.65,1.6),(X1-23.2,X1-21.2,B,math.pi,1.65,1.6),(X0+1.8,X0+5.8,A,0,1.75,1.7),(X0+6.8,X0+10.8,A,0,1.75,1.7),(X0+15.4,X0+18.2,A,0,1.7,1.6),(X0+19.4,X0+22.2,A,0,1.7,1.6)):
        window((w0+w1)/2,yy,z+zz,w1-w0,h,yw,3,2,.05); [box(((w0+w1)/2,yy,z+q),(w1-w0+.24,.34,.09),'plank',(.75,.68,.60),.01,lm=False,uvr=1) for q in(zz-h/2-.03,zz+h/2+.03)]
    for x in np.linspace(X0,X1,9): 
        for yy in(A-.14,B+.14):
            if yy>B and(X1-6.9<x<X1-5.1 or X1-20.3<x<X1-17.5): continue
            box((x,yy,z+H/2),(.13,.05,H),'plank',(.62,.55,.48),.008,lm=False)
    # 屋根（切り妻、のきが 深い）
    ym=(A+B)/2; hr=z+H+2.3; ov=1.15; sl=math.atan2(2.3,ym-A); Ls=(ym-A+ov)/math.cos(sl)
    for s in(-1,1):
        v=np.array([0,s*math.cos(sl),-math.sin(sl)])
        for k in range(4):
            LL=(X1-X0+1.8)/4; q=np.array([X0-.9+LL*k,ym,hr+.16+.012*(k%2)]); u=np.array([1.,0,0])
            if np.cross(u,v)[2]<0: q=q+u*LL; u=-u
            corr(q,u,v,LL,Ls,'corr',(.17,.066,.045),depth=.028,pitch=.12,flat=.022,nv=5)
        q=np.array([X0-.9,ym,hr+.11]); P=np.array([[q+np.array([1.,0,0])*(X1-X0+1.8)*a+v*Ls*b for a in np.linspace(0,1,15)] for b in np.linspace(0,1,6)]); patch('plank',P,np.stack([P[...,1],P[...,0]],-1),(1.,.93,.82),0,None,(25,6),flip=s>0)
        for x in np.linspace(X0-.8,X1+.8,22): e=np.array([x,ym+s*(ym-A-.3),z+H+.02]); bar(e+v*.0,e+v*1.7,.06,.09,'plank',(.66,.58,.50))
        solid((0,ym+s*2.9,z+H+1.3),(X1-X0,5.2,.3))
    tube([(X0-.95,ym,hr+.18),(X1+.95,ym,hr+.18)],.13,'corr',(.16,.065,.045),10)
    for x,s in((X0,-1),(X1,1)):
        n=8; Y=np.linspace(A,B,n*2+1); Z=z+H+(2.25)*(1-np.abs(Y-ym)/(ym-A))
        for q,mt,fl in((.13,'siding',s<0),(-.13,'inn',s>0)): P=np.stack([np.stack([np.full_like(Y,x+s*q),Y,z+H+(Z-z-H)*v],-1) for v in np.linspace(0,1,4)]); patch(mt,P,np.stack([P[...,1],P[...,2]],-1),W_ if mt=='siding' else IN,0,None,(B-A,2.),flip=fl)
        solid((x,ym,z+H+.8),(t,B-A,1.6))
    for x in(-7.6,-3.,5.4,8.8): ibeam((x,A+.1,z+H-.05),(x,B-.1,z+H-.05),.14,.20,'plank',(.60,.52,.44)); bar((x,ym,z+H),(x,ym,hr),.12,.12,'plank',(.60,.52,.44)); [bar((x,ym,z+H+.6),(x,ym+s*2.,z+H+1.15),.09,.09,'plank',(.60,.52,.44)) for s in(-1,1)]
    # 両はしの 段
    for s,x in((-1,X0),(1,X1)):
        yy=B-4.5 if s<0 else A+4.3
        for k in range(4): h=PT*(4-k)/5; box((x+s*(.30*k+.28),yy,h/2),(.30,2.2,h),'conw',(.88,.86,.82),.014,skip='b',step=.8)
        ramp((x+s*1.36,yy,0),(x+s*.06,yy,PT),2.2)
    # 中：長いす・切符売り場・机
    for x,y,a in((-9.6,-22.2,0),(-6.2,-22.2,0),(-9.6,-20.6,math.pi),(-6.2,-20.6,math.pi)): PROP.append(('painted_wooden_bench',T(x,y,z,a),None)); solid((x,y,z+.42),(1.5,.5,.84))
    box((2.35,-19.6,z+.55),(.5,2.7,1.1),'plank',(.62,.50,.40),.012,step=.8); solid((2.35,-19.6,z+.55),(.5,2.7,1.1)); box((-1.6,-24.6,z+.95),(1.5,.55,1.9),'plank',(.55,.44,.35),.014,step=.8); solid((-1.6,-24.6,z+.95),(1.5,.55,1.9))
    for x,y in((6.4,-21.6),(8.6,-23.6)):
        box((x,y,z+.72),(1.6,.8,.05),'plank',(.62,.52,.42),.01,uvr=1,step=.8); [box((x+q,y,z+.35),(.42,.7,.70),'steel',(.34,.38,.36),.01,lm=False) for q in(-.55,.55)]; solid((x,y,z+.38),(1.6,.8,.76))
    PROP.append(('steel_frame_shelves_03',T(10.4,-25.25,z,0),None)); solid((10.4,-25.25,z+1.05),(2.3,.7,2.1)); PROP.append(('korean_fire_extinguisher_01',T(2.25,-23.2,z,1.57),None))
    box((-3.6,A+.16,z+2.75),(.5,.05,.5),'paint',WHT,.02,lm=False)
    for x,y in((-6.6,-21.4),(7.2,-21.4)): pend(x,y,z+H-.15,430)
def pend(x,y,z,e):   # つり下げの 電灯
    lamp(x,y,z-.62,0,.02,-1,WARM,e,80,'hang'); seg((x,y,z),(x,y,z-.42),.008,'black',(.02,.02,.02),6); tube([(x,y,z-.40),(x,y,z-.44),(x,y,z-.54)],[.03,.10,.21],'steel',(.12,.17,.15),22); tube([(x,y,z-.47),(x,y,z-.54),(x,y,z-.58)],[.035,.055,.02],'lampw',WARM,12)
def bridge():   # 跨線橋（z=5）。まん中は 強いが 四方から 見える
    z=5.; X=1.15; a,b=-15.0,11.8; G=(.17,.22,.20)
    deck(-X,X,a,b,z,rail='')
    for s in(-1,1):   # トラスの 桁（足もとは かくれる 板）
        for zz in(z-.42,z+1.12): ibeam((s*X,a,zz),(s*X,b,zz),.10,.12,'steel',G)
        n=14; Y=np.linspace(a,b,n+1)
        for k in range(n): bar((s*X,Y[k],z-.42),(s*X,Y[k+1],z-.42+ .0),.04,.04,'steel',G); seg((s*X,Y[k],z-.40),(s*X,Y[k+1],z-.02),.022,'steel',G,6); bar((s*X,Y[k],z-.42),(s*X,Y[k],z+1.12),.06,.06,'steel',G)
        op={-1:[(a,a+1.55),(3.8,5.2)],1:[(-1.2,.2),(b-1.55,b)]}[s]
        cur=[(a,b)]
        for p,q in op: cur=[r for (c,d) in cur for r in((c,p),(q,d)) if r[1]-r[0]>.2 and not(c>=q or d<=p)]+[(c,d) for c,d in cur if c>=q or d<=p]
        for c,d in sorted(cur):
            k=max(1,round((d-c)/2.6)); Q=np.linspace(c,d,k+1)
            for i in range(k):
                if (i*7+int(c*3)+(s>0))%4==1: railing((s*X,Q[i]+.03,z),(s*X,Q[i+1]-.03,z)); continue
                o=(s*(X-.03),Q[i],z+.03); l=Q[i+1]-Q[i]; corr((s*(X+.02),Q[i],z+.03) if s>0 else (s*(X+.02),Q[i+1],z+.03),(0,s,0),z3,l,1.02,'corr',(.24,.30,.275),depth=.028,pitch=.12,flat=.022,nv=2); corr((s*(X-.02),Q[i+1],z+.03) if s>0 else (s*(X-.02),Q[i],z+.03),(0,-s,0),z3,l,1.02,'corr',(.24,.30,.275),depth=.028,pitch=.12,flat=.022,nv=2); solid((s*X,(Q[i]+Q[i+1])/2,z+.55),(.09,l,1.1))
    railing((-X,a+.04,z),(X,a+.04,z)); railing((-X,b-.04,z),(X,b-.04,z))
    for y in(-.5,9.6): # 柱
        for s in(-1,1): ibeam((s*X*.92,y,0),(s*X*.92,y,z-.5),.18,.20,'steel',G); solid((s*X*.92,y,2.2),(.24,.24,4.4)); box((s*X*.92,y,.15),(.5,.5,.3),'conw',(.8,.8,.78),.02,lm=False)
        for p,q in((.4,2.4),(2.4,.4),(2.4,4.4),(4.4,2.4)): seg((-X*.92,y,p),(X*.92,y,q),.028,'steel',G,6)
    for y in(-14.9,-11.75):
        for s in(-1,1): ibeam((s*X*.92,y,PT),(s*X*.92,y,z-.5),.16,.18,'steel',G); solid((s*X*.92,y,2.8),(.22,.22,3.4))
    stairs((-7.6,-14.25,PT),(-X,-14.25,z),1.4); stairs((9.0,11.0,0),(X,11.0,z),1.4); stairs((9.0,-.5,0),(X,-.5,z),1.3); stairs((-9.0,4.5,0),(-X,4.5,z),1.3)
    for A_,y,z0 in((-4.4,-14.25,PT),(5.1,11.0,0),(5.1,-.5,0),(-5.1,4.5,0)): [seg((A_,y+s*.55,z0),(A_,y+s*.55,z0+(z-z0)*.5-.2),.045,'steel',G,8) for s in(-1,1)]
def signalbox():   # 信号扱所：2階から 西の 構内を 見わたす
    X0,X1,A,B=-31.4,-27.2,11.2,15.6; z=2.9; H=2.5; t=.24
    wall((X0,A),(X1,A),0,z,t,'brickw','plaster',[(.9,2.3,0,2.15)],(.9,.86,.8)); wall((X1,A),(X1,B),0,z,t,'brickw','plaster',[(1.6,3.0,1.1,2.2)],(.9,.86,.8)); wall((X1,B),(X0,B),0,z,t,'brickw','plaster',[(1.4,2.8,0,2.15)],(.9,.86,.8)); wall((X0,B),(X0,A),0,z,t,'brickw','plaster',[],(.9,.86,.8))
    box(((X0+X1)/2,(A+B)/2,z-.08),(X1-X0+.1,B-A+.1,.16),'plank',(.66,.58,.5),.012,step=1.,uvr=1); solid(((X0+X1)/2,(A+B)/2,z-.08),(X1-X0,B-A,.16)); flat(X0,X1,A,B,'conc',.02,1.,(.9,.88,.85))
    kw=dict(tint=(.62,.70,.64),tin=(.62,.585,.50))
    wall((X0,A),(X1,A),z,z+H,t,'siding','inn',[(.35,3.85,z+.9,z+2.0)],**kw); wall((X1,A),(X1,B),z,z+H,t,'siding','inn',[(.35,1.9,z+.9,z+2.0),(2.6,3.9,z,z+2.1)],**kw); wall((X1,B),(X0,B),z,z+H,t,'siding','inn',[(1.0,3.0,z+.9,z+2.0)],**kw); wall((X0,B),(X0,A),z,z+H,t,'siding','inn',[(.4,4.0,z+.9,z+2.0)],**kw)
    box(((X0+X1)/2,(A+B)/2,z+H+.12),(X1-X0+1.1,B-A+1.1,.22),'corr',(.17,.075,.055),.02,step=1.); solid(((X0+X1)/2,(A+B)/2,z+H+.12),(X1-X0+1.,B-A+1.,.22))
    deck(X1+.12,X1+1.5,A+2.4,A+4.1,z,rail='en'); stairs((X1+.82,A-1.95,0),(X1+.82,A+2.4,z),1.2); [ibeam((X1+1.4,y,0),(X1+1.4,y,z-.2),.12,.12,'steel',DK) or solid((X1+1.4,y,1.3),(.14,.14,2.6)) for y in(A+2.5,A+4.)]
    for k in range(9): x=X0+.7+k*.33; seg((x,A+.55,z),(x,A+.45,z+1.05+.1*(k%2)),.02,'steel',(.75,.72,.68) if k%3 else (.6,.1,.07),8); box((x,A+.55,z+.15),(.12,.35,.3),'steel',DK,.01,lm=False)   # てこ
    solid((X0+2.,A+.52,z+.5),(3.,.4,1.)); pend(X0+2.1,A+2.4,z+H-.05,300)
def coalstage():   # 給炭台：東がわの 高い所
    X0,X1,A,B=26.4,32.2,10.6,14.6; z=2.6
    for x in np.linspace(X0+.2,X1-.2,4):
        for y in(A+.2,B-.2): box((x,y,z/2),(.26,.26,z),'plank',(.5,.45,.40),.014,step=1.,col=True)
    for y in(A+.2,(A+B)/2,B-.2): box(((X0+X1)/2,y,z-.22),(X1-X0,.2,.26),'plank',(.5,.45,.4),.012,uvr=1,step=1.2)
    n=26; w=(X1-X0)/n
    for i in range(n): c=rng.uniform(.5,.85); box((X0+w*(i+.5),(A+B)/2,z-.045),(w-.012,B-A,.08),'plank',(c,c*.94,c*.87),.006,step=1.)
    solid(((X0+X1)/2,(A+B)/2,z-.06),(X1-X0,B-A,.12))
    for a,b in(((X0,A),(X1,A)),((X0,B),(X0+1.8,B)),((X0+3.6,B),(X1,B)),((X0,A),(X0,B))):
        a,b=np.array(a),np.array(b); L=np.linalg.norm(b-a); yaw=math.atan2(*(b-a)[::-1])
        for k in range(3): c=rng.uniform(.5,.8); box((*((a+b)/2),z+.22+k*.30),(L,.05,.26),'plank',(c,c*.94,c*.87),.008,uvr=1,step=1.2,yaw=yaw)
        solid((*((a+b)/2),z+.48),(L,.08,.96),yaw)
    stairs((X1+4.6,12.6,0),(X1,12.6,z),1.4); stairs((X0+2.7,B+4.6,0),(X0+2.7,B,z),1.4)
    A_,B_=np.meshgrid(np.linspace(X0+.3,X0+2.7,18),np.linspace(A+.2,A+2.0,14)); h=.75*np.clip(1-((A_-X0-1.4)/1.3)**2,0,1)*np.clip(1-((B_-A-1.0)/1.05)**2,0,1)+rng.normal(0,.02,A_.shape)*1; patch('ballast',np.stack([A_,B_,z+np.maximum(h,0)],-1),np.stack([A_,B_],-1)*.7,(.06,.06,.065),0,None,(2.4,1.8)); solid((X0+1.4,A+1.0,z+.3),(1.7,1.3,.6))
def watertower(x,y):
    for a in range(4): q=a*math.pi/2+.785; p=np.array([x+1.35*math.cos(q),y+1.35*math.sin(q),0]); ibeam(p,p*[1,1,1]+z3*5.2,.16,.16,'steel',(.17,.14,.12)); solid((p[0],p[1],2.6),(.2,.2,5.2)); r=np.array([x+1.35*math.cos(q+1.571),y+1.35*math.sin(q+1.571),0]); [seg(p+z3*u,r+z3*w,.02,'steel',(.17,.14,.12),6) for u,w in((.3,2.6),(2.6,.3),(2.7,5.),(5.,2.7))]
    lathe((x,y,5.2),(0,0,1),[(0,0),(0,1.7),(.05,1.72),(2.6,1.72),(2.62,1.80),(2.70,1.80),(3.25,.25),(3.3,0)],'hull',(.30,.17,.11),36); [tube(np.c_[x+1.735*np.cos(t),y+1.735*np.sin(t),np.full(37,z)],.018,'steel',(.3,.2,.15),5) for t in(np.linspace(0,2*np.pi,37),) for z in(5.8,6.5,7.2)]; tube([(x,y,5.2),(x,y,.0)],.13,'steel',(.17,.14,.12),14); tube([(x+1.7,y,5.6),(x+2.3,y,5.5),(x+2.6,y,5.0),(x+2.6,y,4.3)],.09,'steel',(.17,.14,.12),12)
def goods():   # 東の 荷さばき：コンテナと 木箱
    container(33.6,-20.6,0,math.pi/2,6.06,BLU,'KAIRYU','id1'); container(36.4,-21.0,0,math.pi/2,6.06,ORG,'OSTMARE','id2'); container(35.0,-20.8,2.595,math.pi/2+.03,6.06,GRY,'OSTMARE','id2'); container(24.2,-23.8,0,0,6.06,GRN,'NORDVIK','id0',doors=(3.9,3.9),open_=True)
    container(-34.6,-21.2,0,math.pi/2,6.06,RED,'NORDVIK','id3'); container(-24.6,-23.6,0,0,6.06,TEAL,'OSTMARE','id2',doors=(3.9,3.9),open_=True); container(-37.4,-21.6,0,math.pi/2,6.06,ORG,'KAIRYU','id1')
def weeds():
    r=np.random.default_rng(77); S_=[]
    for _ in range(420):
        k=r.random()
        if k<.42: x=r.uniform(-43,43); y=r.choice([-26.2,26.5]) + r.normal(0,.25); 
        elif k<.60: x=r.choice([-43.7,43.7])+r.normal(0,.2); y=r.uniform(-26,26)
        elif k<.88: x=r.uniform(-43,43); y=r.choice(TR)+r.choice([-1.5,1.5,-1.25,1.25])+r.normal(0,.22)
        else: x=r.uniform(-43,43); y=r.uniform(-10.9,-10.4) if r.random()<.5 else r.uniform(9.,10.4)
        if abs(x)<27.5 and -26.7<y<-11.3: continue
        if abs(x)<20.4 and y>12.: continue
        S_.append((x,y,r.uniform(.6,1.25)))
    V=[];F=[];C=[]
    for x,y,s in S_:
        g=r.uniform(.7,1.15); dry=r.random()<.3
        for _ in range(r.integers(9,17)):
            a=r.uniform(0,6.283); l=s*r.uniform(.14,.42); b=r.uniform(.05,.30)*l*2; w=r.uniform(.004,.009); o=np.array([x+r.normal(0,.09),y+r.normal(0,.09),-.01]); d=np.array([math.cos(a),math.sin(a),0]); q=np.array([-d[1],d[0],0])*w; p1=o+d*b*.3+z3*l*.6; p2=o+d*b+z3*l*(.95 if b<l*.4 else .8); k=len(V); V+=[o-q,o+q,p1+q*.8,p1-q*.8,p2]; F+=[[k,k+1,k+2],[k,k+2,k+3],[k+3,k+2,k+4]]; F+=[f[::-1] for f in F[-3:]]
            c=np.array((.30,.26,.12) if dry or r.random()<.15 else (.12,.19,.055))*g*r.uniform(.8,1.2); C+=[c*.55,c*.55,c,c,c*1.25]
    V=np.array(V); mesh('rubber',V,F,V[:,:2]*0,np.array(C),0,np.tile(z3,(len(V),1)))
def pole(x,y,h=8.2,arms=2):
    seg((x,y,-.2),(x,y,h),.13,'plank',(.40,.34,.28),12,1.2); solid((x,y,2),(.26,.26,4))
    for k in range(arms): z=h-.35-.55*k; bar((x,y-.9,z),(x,y+.9,z),.10,.09,'plank',(.5,.44,.36)); [lathe((x,y+q,z+.05),(0,0,1),[(0,.02),(.06,.035),(.10,.03),(.12,.04),(.16,.02),(.17,0)],'paint',(.75,.77,.74),8) for q in(-.8,-.4,.4,.8)]
def bounds3():
    wall((XB,Y1+.2),(20.2,Y1+.2),0,2.9,.3,'conw','conw',[],(.92,.9,.86)); wall((-20.2,Y1+.2),(-XB,Y1+.2),0,2.9,.3,'conw','conw',[],(.92,.9,.86)); wall((-XB,Y0-.2),(XB,Y0-.2),0,2.5,.3,'brickw','brickw',[],(.86,.80,.74)); box((0,Y0-.2,2.56),(2*XB,.42,.12),'granite',(.8,.78,.74),.02,skip='b',step=3)
    [box((s*32.1,Y1+.2,2.96),(24,.42,.12),'granite',(.8,.78,.74),.02,skip='b',step=3) for s in(-1,1)]
    solid((0,Y1+.2,4),(2*XB+1,.4,9)); solid((0,Y0-.25,4),(2*XB+1,.4,9)); solid((0,-26.5,2),(24.6,.9,4))   # 建物の うらの すきま（入れても 何も 無い）
    for s in(-1,1):
        x=s*(XB+.2)
        for a,b in((Y0,-10.6),(-5.4,4.4),(9.6,Y1)): fence((x,a),(x,b))
        for y in(TR[0],TR[3]):   # 門：しまっている
            for q in(-2.5,2.5): seg((x,y+q,0),(x,y+q,2.9),.07,'steel',(.40,.42,.42),12)
            for z in(.25,1.4,2.55): seg((x,y-2.45,z),(x,y+2.45,z),.024,'steel',(.42,.44,.44),8)
            for q in np.linspace(-2.3,2.3,19): seg((x,y+q,.25),(x,y+q,2.55),.011,'steel',(.42,.44,.44),6)
            box((x-s*.05,y,1.42),(.03,1.3,.42),'paint',(.62,.09,.05),.006,lm=False)
        solid((s*(XB+.25),0,4),(.3,56,9))
def house(x,y,w,d,h,yaw,t,wm='plaster',rm=None,lit=None):   # lit＝乱数（わたすと 窓の いくつかに 灯りが つく）
    with at(T(x,y,0,yaw),lm=True,dens=.16,far=True):
        box((0,0,h/2),(w,d,h),wm if t%3 else 'siding',[(.85,.82,.75),(.78,.72,.62),(.66,.60,.52)][t%3],.02,skip='b',step=5); r=d*.30
        for s in(-1,1): P=np.array([[(a,s*(d/2+.6)*b,h+r*(1-b)-.02) for a in(-w/2-.5,0,w/2+.5)] for b in(0,1)]); patch(rm or('corr' if t%2 else 'hull'),P,P[...,:2],[(.95,.97,1.),(1.35,1.,.86),(.8,.84,.9)][t%3] if rm else [(.09,.095,.105),(.15,.062,.042),(.10,.11,.12)][t%3],0,None,(w,d*.6),flip=s>0); patch('plank',P-[0,0,.06],P[...,:2],(.3,.28,.26),0,None,(w,d*.6),flip=s<0)
        for s in(-1,1): P=np.array([[(s*w/2,b*d/2,h+v*r*(1-abs(b))) for b in(-1,0,1)] for v in(0,1)]); patch(wm,P,P[...,1:],(.75,.70,.62),0,np.broadcast_to(np.array([s,0.,0]),P.shape),(d,r),flip=s<0)
        for s in(-1,1):
            for i in range(int(w/2.6)):
                for j in range(int(h/2.7)): q=(-w/2+1.5+i*2.6,s*(d/2+.02),1.5+j*2.7); on=lit is not None and lit.random()<.22; box(q,(1.4,.05,1.1),'lampw' if on else 'glass2',(.16,.085,.032) if on else (.06,.07,.08),.01,lm=False); box((q[0],q[1]+s*.03,q[2]-.6),(1.6,.10,.08),'plank',(.6,.56,.5),.01,lm=False)
def far3():
    r=np.random.default_rng(9)
    for k in range(17): house(-78+k*10+r.normal(0,1),36+r.uniform(0,3)+(k%2)*9,r.uniform(7,10),r.uniform(6,8),r.choice([3.2,5.8,5.8]),r.normal(0,.05),int(r.integers(9)))
    for k in range(17): house(-78+k*10+r.normal(0,1),-37-r.uniform(0,3)-(k%2)*9,r.uniform(7,10),r.uniform(6,8),r.choice([3.2,5.8,5.8]),r.normal(0,.05),int(r.integers(9)))
    for s in(-1,1):
        for k,y in enumerate((-30,-19,18,30)): house(s*(58+(k%2)*7),y,8.5,7.,5.8 if k%2 else 3.2,1.571,int(r.integers(9)))
        with at(lm=False): boxcar(s*56,TR[0],OLD if s>0 else BLKW,False,0,0); tanker(s*55,TR[3],BLKW); boxcar(s*65,TR[3],GRNW,False,0,0)
    # 山：木の かたまりで でこぼこ
    TH=np.linspace(0,2*np.pi,900); Rr=np.linspace(150,330,22); n1=lambda t,f,p:np.sin(t*f+p); hh=26+13*n1(TH,3,1.)+10*n1(TH,5,.4)+6*n1(TH,9,2.)+3*n1(TH,17,1.)
    P=[]
    for i,R in enumerate(Rr): u=i/(len(Rr)-1); z=hh*(np.sin(u*math.pi*.5)**1.3)*(1+.07*np.sin(TH*23+i*.7)+.05*np.sin(TH*41-i*.9))+r.normal(0,1.15,len(TH))*(u>0); z[-1]=z[0]; P.append(np.c_[R*np.cos(TH)*1.12,R*np.sin(TH),z-2])
    P=np.array(P); c=np.array([.105,.15,.075])*(r.uniform(.45,1.35,P.shape[:2])[...,None]); 
    with at(lm=False,far=True): patch('dirt',P[:, ::-1],P[:, ::-1,:2]*.05,c[:, ::-1].reshape(-1,3),0,None,None)
def roofs():   # 貨車の 屋根と コンテナの 上へ：はしご 9本と、となりの 屋根へ 渡る 板
    B=FL+2.18+.40; K=FL+.02+2.59
    def lad(x,y,s,h,w): rungs((x,y+s*(w+.16)),(0,s),.25,h+.02,.75); climb((x,y+s*(w+.60),0),(x,y+s*(w-.95),h))
    lad(-19.4,TR[1],1,K,1.25); lad(-9.65,TR[2],-1,B,1.28); lad(-21.65,TR[0],-1,B,1.28); lad(-28.35,TR[0],1,B,1.28)      # 西
    lad(27.6,TR[2],-1,K,1.25); lad(11.25,TR[2],1,B,1.28); lad(15.25,TR[0],1,B,1.28); lad(18.55,TR[3],-1,B,1.28); lad(2.25,TR[3],1,B,1.28)   # 東
    for q in(-.24,.24): c=rng.uniform(.75,1.); box((10.4,TR[3]+q,B+.03),(3.0,.44,.05),'plank',(c,c*.95,c*.88),.006,step=.8)
    solid((10.4,TR[3],B+.03),(3.0,.95,.06))
def build():
    ground(); platform(); stationh(); bridge(); shed(); signalbox(); coalstage(); watertower(-36.8,18.6); goods(); bounds3(); far3(); weeds()
    # 貨車の ならび
    boxcar(-25.,TR[0],OLD,False,0,0); gondola(-16.,TR[0],BLKW,'coal'); tanker(4.2,TR[0],BLKW); boxcar(18.6,TR[0],GRNW,False,0,0); gondola(27.2,TR[0],OLD,'log')
    flatcar(-21.4,TR[1],BLU,'KAIRYU','id1'); boxcar(-8.4,TR[1],OLD,True,1,0); plankway(-8.4,TR[1],1); plankway(-8.4,TR[1],-1); gondola(13.6,TR[1],BLKW,'log'); tanker(27.,TR[1],SIL)
    tanker(-28.4,TR[2],SIL); boxcar(-13.,TR[2],GRNW,False,0,0); boxcar(14.6,TR[2],BLKW,False,1,0); plankway(14.6,TR[2],1); plankway(14.6,TR[2],-1); flatcar(25.6,TR[2],ORG,'OSTMARE','id2')
    loco(-19.6,TR[3],VER,CRM); gondola(-6.6,TR[3],BLKW,'log'); boxcar(5.6,TR[3],OLD,True,0,0); boxcar(15.2,TR[3],OLD,False,0,0); gondola(26.6,TR[3],GRNW,'coal')
    roofs()
    # 通路の 遮蔽物
    tie_pile(-15.4,-5.45,0,5); tie_pile(6.6,-5.5,.05,7,4); tie_pile(-21.6,4.5,0,7,4); tie_pile(19.8,-.5,.04,5); tie_pile(39.4,3.,1.571,7,5); tie_pile(-39.6,-3.2,1.571,7,5)
    for x in(-4.,-5.2,-6.4): wheels(x,TR[2]); solid((x,TR[2],.5),(.9,1.4,1.0))
    for x,y,a in((20.6,-5.5,1.57),(-29.6,-5.5,1.5),(-17.4,-.5,1.55),(9.6,4.5,1.6),(30.8,4.5,1.5),(-26.8,-.5,1.57),(33.,-.6,1.6),(-24.2,10.2,.05),(22.8,10.4,-.05),(-36.2,9.8,.1),(38.6,9.6,.1),(-33.4,-13.4,1.5),(33.8,-13.6,1.6),(-40.,-15.,1.57),(40.,-15.,1.57),(-40.2,15.,1.6),(40.4,17.,1.5),(-16.8,-20.4,.1),(17.4,-20.8,-.1)): concr(x,y,a)
    for x,y,a,z in((-24.6,-12.7,.05,PT),(-3.,-16.3,0,PT),(17.8,-12.9,.1,PT),(23.6,-14.6,1.57,PT),(-12.6,-13.3,.1,PT),(3.2,-12.8,-.1,PT),(-30.8,-9.9,.1,0),(30.8,-9.9,0,0)): lowb(x,y,a,z)
    for x,y,s,a in((-17.4,-24.8,1.2,.1),(-18.7,-24.6,1.1,-.2),(-28.6,-18.4,1.2,.2),(-29.8,-18.6,1.,-.1),(17.2,-24.6,1.2,.1),(28.8,-18.2,1.2,-.1),(30.,-18.5,1.1,.3),(-41.6,3.2,1.2,.1),(-41.8,4.6,1.1,.3),(41.8,-3.2,1.2,.1),(41.6,-4.6,1.1,-.2),(-25.2,21.6,1.2,.2),(-26.4,21.8,1.1,-.1),(25.2,22.4,1.2,.2),(36.8,21.4,1.2,0),(38.1,21.6,1.1,.2),(-41.6,-23.6,1.2,.2),(41.6,-24.,1.2,-.1)): crate(x,y,0,s,a)
    crate(-29.2,-18.5,1.2,.95,.3); crate(29.4,-18.3,1.2,.95,-.2); crate(37.5,21.5,1.2,.95,.4); crate(-25.8,21.7,1.2,.95,.1)
    pallets(-22.4,18.0,.2,6); pallets(24.6,17.6,-.2,6); pallets(-13.8,-24.9,.1,5); pallets(21.6,-19.6,.2,5); pallets(-36.,-9.9+0.,.05,4)
    S3=lambda x,y,z,w,d,h,a=0:solid((x,y,z+h/2),(w,d,h),a); P=lambda n,*a,o=None:PROP.append((n,T(*a),o))
    P('covered_car',-30.6,-23.6,0,1.45); S3(-30.6,-23.6,0,4.2,1.8,1.5,1.45); P('portable_generator',22.4,13.4,0,.2); S3(22.4,13.4,0,.8,.6,.6,.2); P('utility_box_01',-22.6,-17.6,0); S3(-22.6,-17.6,0,.55,.45,1.1); P('metal_trash_can',-26.,-16.3,PT,1.57); S3(-26.,-16.3,PT,.6,1.2,.8); P('industrial_storage_cart',9.8,-14.9,PT,.3); S3(9.8,-14.9,PT,1.5,1.,1.3,.3); P('hand_truck',-13.4,-16.3,PT,2.6)
    P('fire_hydrant',-13.2,-17.8,0,0); P('power_box_01',20.3,14.4,1.3,1.57); P('trashbag',13.2,-24.8,0,.4); P('water_manhole_cover',-20.2,-22.2,.0,0)
    for i in range(3): P('old_tyre',37.6,-25.4,.09+.165*i,i,math.pi/2)
    S3(37.6,-25.4,0,.6,.6,.5)
    for x in(-38,-19,0,19,38): pole(x,Y0-1.6)
    for q in(-.8,-.4,.4,.8):
        for z in(7.9,7.35): W_=[(-76,Y0-1.6+q,z)]+[(x,Y0-1.6+q,z) for x in(-38,-19,0,19,38)]+[(76,Y0-1.6+q,z)]; [tube(catenary(a,b,.5 if abs(a[0]-b[0])<30 else 1.,9),.012,'black',(.02,.02,.02),4) for a,b in zip(W_,W_[1:])]
    [pole(x,Y0-1.6) for x in(-76,76)]
    Bk=lambda n,x,y,z=0,a=0:BRK.append(dict(m=n,p=[x,y,z],a=a))
    for a in(('Barrel_01',-12.2,-5.8),('Barrel_01',11.4,-5.2),('Barrel_01',-3.0,.2),('Barrel_01',18.6,4.8),('Barrel_01',-17.8,14.0,.03),('Barrel_01',13.4,14.1,.03),('Barrel_01',-20.2,-13.2,PT),('Barrel_01',30.6,20.2),('Barrel_02',-11.6,-5.3),('Barrel_02',12.,-5.7),('Barrel_02',18.0,4.2),('Barrel_02',-17.2,13.7,.03),('Barrel_02',20.4,-13.,PT),('Barrel_02',-32.6,-16.6),('small_lpg_tank',-3.6,14.1,.03),('small_lpg_tank',14.6,-16.2,PT),('small_lpg_tank',-22.4,-.4),('small_lpg_tank',33.8,8.9),('plastic_crate_01',4.8,-24.6,PT,.3),('plastic_crate_01',4.9,-24.6,PT+.27,.8),('plastic_crate_03',-4.6,-24.8,PT,.4),('cardboard_box_01',11.,-18.2,PT,.4),('cardboard_box_01',10.4,-18.4,PT,1.2),('metal_jerrycan_green',-14.6,25.0,.94,.4),('industrial_pastic_container',5.0,13.8,.03,.2)): Bk(*a)
    seg((-43.4,-25.9,0),(-43.4,-25.9,9.5),.05,'paint',WHT,10); solid((-43.4,-25.9,1.5),(.14,.14,3)); seg((43.4,26.2,0),(43.4,26.2,9.5),.05,'paint',WHT,10); solid((43.4,26.2,1.5),(.14,.14,3))
    # 灯り（10まで）：駅舎2・信号扱所1 は 上で
    for x,y in((-13.4,20.6),(-2.,18.2),(10.4,18.6)): hang(x,y,5.95,760)
    walll(-6.6,B0,3.75,0,170); walll(9.2,B0,3.75,0,170)
    for x,y,a,dx,dy in((-30.6,-2.9,.0,1,-.1),(31.4,6.9,3.1,-1,-.35)): PROP.append(('flood_lights',T(x,y,0,a),'stand')); S3(x,y,0,.35,.35,1.6); lamp(x,y,1.95,dx,dy,-.10,COLD,230,64)
B0=12.8-.21
G_=lambda x,y,z:[x,z,-y]
CFG=dict(map='yard',light='noon',b=[-43.9,43.9,-26.9,26.5],sea=[900,900,901,901,-30],pz=[.4,1.7,3.8,6.3],grid=[-45.,37,-27.5,23,2.5],nh=5.2,q=0,top=10.5,rain=0,wet=0,fog=.0030,sq=0,shed=[-20,20,-25.8,-12.8,-1,9.4],env=[[-11,3.2,.5],[0,2.2,-19.4]],
 sp=[[[-42.8,-35.2,-23,23,0]],[[35.2,42.8,-23,23,0]]],sp1=[[[-32,-22.5,-9,12,0],[-32,-22,17.5,25,0]],[[22.5,32,-9,12,0],[22,32,17.5,25,0]]],spm=[[-33,-21,-26,26,0],[21,33,-26,26,0]],
 zone=[['A',-3.4,PT,21.4,3.8],['B',-1.4,0,-4.4,3.6],['C',-.2,.03,-19.4,3.8]],nb=[-43.5,43.5,-26.5,26.],gr=[[-44,-10,44,11.2,'g',0],[-12,17,12,25.8,'w',1.]],site=[['A',12.8,.03,-19.4],['B',7.4,PT,20.2]],flag=[[-43.4,9.5,25.9,0],[43.4,9.5,-26.2,1]],lift=[[-11.88,11.88,17.12,25.7,1.0,6.5,2.8,.0],[-31.3,-27.3,-15.5,-11.3,-.2,5.4,1.8,.004],[-13.25,-5.95,-17.45,-14.95,1.03,3.6,2.,.022],[-12.05,-4.75,1.745,4.255,1.03,3.6,2.,.022],[10.95,18.25,-3.255,-.745,1.03,3.6,2.,.022],[-19.8,19.8,-25.6,-13.0,-.2,6.4,1.8,.007]],water=[(900,900,901,901,-30)])
