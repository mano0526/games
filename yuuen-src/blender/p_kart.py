# ゴーカート：8の字の コース（途中で 自分の 道を 橋で またぐ）と 車
from pw import *
from terr import TRK,TW
from p_ground import split
from p_carou import surf,seg,ell,su,sU,smx,V
def rb(p,c,h,r): q=np.abs(p-V(*c))-(V(*h)-r);return np.sqrt((np.maximum(q,0)**2).sum(-1))+np.minimum(q.max(-1),0)-r
def track():
    P=TRK;d=np.r_[0,np.cumsum(np.hypot(*(np.roll(P,-1,0)-P).T))];L=d[-1];n=int(L/.5);s=np.arange(n)*L/n;Q=np.vstack([P,P[:1]]);X=np.interp(s,d,Q[:,0]);Z=np.interp(s,d,Q[:,1])
    # 交わる所：高い方（後から 来る 方）を 橋に
    best=(9e9,0,0)
    D=(X[:,None]-X)**2+(Z[:,None]-Z)**2;a=np.abs(s[:,None]-s);D[np.minimum(a,L-a)<40]=1e9;i,j=np.unravel_index(D.argmin(),D.shape);k=max(i,j);u=(s-s[k]+L/2)%L-L/2;f=lambda t:t*t*(3-2*t);y=3.45*np.where(u<0,f(np.clip((u+25)/19,0,1)),f(np.clip((21-u)/14.5,0,1)))
    t=np.stack([np.roll(X,-1)-np.roll(X,1),np.roll(Z,-1)-np.roll(Z,1)],1);t/=np.linalg.norm(t,axis=1)[:,None];an=np.unwrap(np.arctan2(t[:,0],t[:,1]));cv=np.gradient(an)/(L/n);cv=np.convolve(np.r_[cv[-6:],cv,cv[:6]],np.ones(13)/13,'valid');return X,Z,y,t,cv,L,u
def make(W):
    X,Z,Y,t,cv,L,u=track();n=len(X);R=np.stack([-t[:,1],t[:,0]],1)*-1 # 進む向きの 左(+x の側)
    at=lambda o,y=0.:np.stack([X+R[:,0]*o,Y+y,Z+R[:,1]*o],1)
    lp=lambda A:np.vstack([A,A[:1]])
    asp=Mt('asphalt','#d2d3d6',wear=.0,rough=-.04);wh=Mt('paint',PAL['white'],wear=.35);rd=Mt('paint',PAL['coral'],wear=.3);tl=Mt('paint',PAL['teal'],wear=.3);must=Mt('paint',PAL['must'],wear=.3);wd=Mt('planks','#d8cbb0',wear=.3);go=Mt('steel',PAL['gold'],metal=1.,rough=-.1);lamp=Mt('plaster','#ffdf9e',emi=1);bridge=(np.abs(u+2)<26)
    g=M();s=np.arange(n+1)*L/n
    # 路面・ふちの線・縁石
    for a,b in ((0,n//4),(n//4,n//2),(n//2,3*n//4),(3*n//4,n)):
        h=M();i=np.arange(a,b+1)%n;P=np.stack([at(o,.022)[i] for o in (-TW,-TW/2,0,TW/2,TW)],1);h.grid(P,asp,flip=False)
        for o in (-1,1): h.grid(np.stack([at(o*(TW-.05),.027)[i],at(o*(TW-.17),.027)[i]],1),wh,flip=o>0)
        split(W,h)
    for o in (-1,1):
        for i in range(0,n,3):
            j=(np.arange(i,i+4))%n
            if cv[i]*o*-1>.022*-1 and abs(cv[i])>.03: g.grid(np.stack([at(o*(TW-.02),.030)[j],at(o*(TW+.18),.075)[j],at(o*(TW+.38),.035)[j]],1),rd if (i//3)%2 else wh,flip=o<0)
    # 市松の 線と 門
    k=0
    for i in range(12):
        for j in range(2):
            x=(i-5.5)*TW/6;p=at(x,.032)[j];q=basis([t[0,0],0,t[0,1]]);g.box(p+q[:,2]*(.0+j*.05),(TW/6,.004,.52),wh if (i+j)%2 else Mt('paint','#15181c',wear=.2),.001,q)
    q=basis([t[0,0],0,t[0,1]]);c=at(0)[0]
    with g.at(c,q):
        for x in (-TW-1.0,TW+1.0): g.box((x,2.2,0),(.34,4.4,.34),rd,.04);g.box((x,.2,0),(.6,.4,.6),Mt('conc','#c8c2b6'),.04)
        g.box((0,4.35,0),(2*TW+2.6,.95,.30),tl,.05);sign(g,'kart',(0,4.36,-.17),.72,rotY(np.pi),.9);sign(g,'kart',(0,4.36,.17),.72,None,.9)
        for x in np.linspace(-TW-1.0,TW+1.0,24):
            for y in (3.82,4.88): g.ball((x,y,-.16),.045,lamp,7,5);g.ball((x,y,.16),.045,lamp,7,5)
        for i in range(13):
            for j in range(2): g.box((-TW+.27+i*.52,4.98+j*.24,0),(.52,.24,.06),wh if (i+j)%2 else Mt('paint','#15181c',wear=.2),.004)
        for i in range(5): g.lathe([(0,.0),(.13,.0),(.14,.07),(0,.07)],Mt('paint','#15181c'),16,((i-2)*.42,3.64,-.10),rotX(-np.pi/2))
    # 加速の 帯（光る やじるし）
    B=[]
    for sp in (.30,.52,.79):
        k=int(sp*n);k+=int(np.argmin(np.abs(cv[k-40:k+40])))-40;o=(-1.2,1.2,0)[len(B)];B.append([k,o])
        for m_ in range(4):
            i=(k+m_*3)%n;q=basis([t[i,0],np.gradient(Y)[i]*2,t[i,1]])
            with g.at(at(o,.034)[i],q): g.poly3=0;g.raw([(-.95,0,-.35),(0,0,.45),(.95,0,-.35),(.95,0,-.75),(0,0,.05),(-.95,0,-.75)],[(0,1,0)]*6,np.zeros((6,2)),[[0,1,4],[0,4,5],[1,2,3],[1,3,4]],Mt('plaster','#35d8ff',emi=3))
    split(W,g)
    # 両がわの 囲い：板と 曲がり角の タイヤ
    T_=M();rb_=Mt('rubber','#3a3c40')
    for y in (.13,.36,.59): T_.lathe([(.16,y-.10),(.24,y-.115),(.30,y-.07),(.31,y),(.30,y+.07),(.24,y+.115),(.16,y+.10)],rb_ if y!=.36 else Mt('paint',PAL['white'],wear=.35),16)
    W.proto('tyre',T_);W.fl('tyre',far=95);g=M();g2=M();cr_=int(np.where(np.minimum(np.abs(s[:-1]-s[int(np.argmin(np.abs(u)))]),9)<9,1,0).argmax());near=[]
    for o in (-1,1):
        e=TW+.52;i=0;c=0;A=at(o*e)
        while i<n:
            j=min(n,i+3)
            p,q_=A[i],A[j%n];low=0
            # 橋の 下を くぐる 所・本線どうしが かさなる 所には 立てない
            if Y[i]>1.0 or Y[j%n]>1.0:
                b=basis(q_-p);
                with g2.at((p+q_)/2,b):
                    l=np.linalg.norm(q_-p)+.02
                    g2.box((0,.62,0),(.07,.16,l),rd,.012);g2.box((0,.30,0),(.05,.10,l),wh,.01)
                    if c%2==0: g2.box((0,.32,-l/2),(.10,.86,.10),wh,.012)
            elif abs(cv[i])>.045 and cv[i]*o*1<0 or abs(cv[i])>.09:
                for f in (0,.5): z=p*(1-f)+q_*f;W.inst('tyre',z+R[i].dot(1)[0]*0,c*.7)
            else:
                b=basis(q_-p);l=np.linalg.norm(q_-p)
                with g.at((p+q_)/2,b): g.box((0,.36,0),(.20,.62,l-.03),[rd,wh][c%2],.05);g.box((0,.05,0),(.34,.12,l-.03),[rd,wh][c%2],.03)
            if i%6==0 and Y[i]<2.2:
                k=(i+6)%n;p2=A[k];W.cbox((p[0]+p2[0])/2,(p[2]+p2[2])/2,.16,np.hypot(*(p2-p)[[0,2]])/2+.03,Y[i]-.3,Y[i]+.72,float(np.arctan2(p2[0]-p[0],p2[2]-p[2])),k=1)
            i=j;c+=1
    split(W,g)
    # 橋：床・けた・足・坂の 側板
    un=np.where(bridge&(Y>.05))[0];un=un[np.argsort(u[un])];lo=np.array([(X-X[i])**2+(Z-Z[i])**2 for i in un]);sep=np.abs((s[:-1][un][:,None]-s[:-1]+L/2)%L-L/2)>30;clr=np.sqrt(np.where(sep,lo,1e9).min(1)) # 下を 通る 道からの きょり
    P=np.stack([at(-TW-.62,-.02)[un],at(-TW-.62,-.34)[un]],1);g2.grid(P,wd,flip=False);P=np.stack([at(TW+.62,-.02)[un],at(TW+.62,-.34)[un]],1);g2.grid(P,wd,flip=True);g2.grid(np.stack([at(-TW-.62,-.34)[un],at(TW+.62,-.34)[un]],1),Mt('planks','#9a8a70'),flip=True)
    for o in (-1,1): g2.grid(np.stack([at(o*(TW-.02),.018)[un],at(o*(TW+.62),.018)[un]],1),wd,flip=o>0)
    st=Mt('steel','#6f8a8c',metal=.9,rough=.1);wp=Mt('paint',PAL['white'],wear=.5)
    for a,i in enumerate(un):
        if Y[i]<.45: continue
        b=basis([t[i,0],0,t[i,1]])
        if a%5==0 and clr[a]>TW+1.6:
            with g2.at((X[i],0,Z[i]),b):
                for x in (-TW-.35,0,TW+.35): g2.box((x,(Y[i]-.34)/2,0),(.20,max(.1,Y[i]-.34),.20),wp,.015)
                if Y[i]>1.2:
                    for x0,x1 in ((-TW-.35,0),(TW+.35,0)): g2.beam((x0,.15,.02),(x1,Y[i]-.45,.02),.07,.12,wp)
                    g2.beam((-TW-.45,Y[i]*.5,.0),(TW+.45,Y[i]*.5,.0),.06,.12,wp)
        if a%4==0:
            for o in (-1,1):
                j=un[min(a+4,len(un)-1)]
                if clr[a]>TW+1.2 and clr[min(a+4,len(un)-1)]>TW+1.2 and Y[i]<2.6:
                    p,q_=at(o*(TW+.60))[i],at(o*(TW+.60))[j];g2.raw([(p[0],0,p[2]),(q_[0],0,q_[2]),(q_[0],Y[j]-.34,q_[2]),(p[0],Y[i]-.34,p[2])]*2,[(R[i,0]*o,0,R[i,1]*o)]*4+[(-R[i,0]*o,0,-R[i,1]*o)]*4,np.array([(0,0),(2,0),(2,Y[j]),(0,Y[i])]*2)*.4,[[0,1,2],[0,2,3],[4,6,5],[4,7,6]],Mt('planks','#e4dac4',wear=.3))
                    W.cbox((p[0]+q_[0])/2,(p[2]+q_[2])/2,.1,1.05,0,Y[i],float(np.arctan2(q_[0]-p[0],q_[2]-p[2])),k=0)
        if a%3==0:
            for o in (-1,1): W.bulb(at(o*(TW+.62),-.18)[i],a//3%6,1,(a%64)/64,.04)
    split(W,g2)
    # 乗り場：屋根・看板・時計・見物の 柵
    g=M();x0,z0=32.4,50.
    for z in (-6.2,0,6.2):
        for x in (-3.3,3.3): g.rod((x0+x,0,z0+z),(x0+x,3.0,z0+z),.075,tl,12);g.lathe([(.14,.0),(.14,.12),(.08,.2)][::-1],go,14,(x0+x,0,z0+z));W.ccyl(x0+x,z0+z,.12,0,3)
        g.beam((x0-3.6,3.05,z0+z),(x0+3.6,3.05,z0+z),.12,.18,wh)
    for x in (-3.3,3.3): g.beam((x0+x,3.12,z0-6.8),(x0+x,3.12,z0+6.8),.12,.18,wh)
    for i in range(14):
        z=z0-6.8+i*13.6/14;k=np.linspace(-1,1,15);P=np.stack([np.stack([x0+k*3.9,3.25+.85*(1-k**2),np.full(15,z+dz)],1) for dz in (0,13.6/14)]);mt=Mt('canvas',PAL['coral'] if i%2 else '#f6ead0');g.grid(P,mt,flip=False);g.grid(P-[0,.02,0],mt,flip=True)
    sign(g,'kart',(x0-3.95,3.35,z0),.95,rotY(-np.pi/2),.9,back=tl)
    for z in np.linspace(-6.4,6.4,18): W.bulb((x0-3.95,3.02,z0+z),0,0,0,.04);W.bulb((x0+3.95,3.02,z0+z),0,0,0,.04)
    split(W,g);W.light((x0,2.8,z0-3),'#ffd9a0',40,10);W.light((x0,2.8,z0+3),'#ffd9a0',40,10)
    PO=[]
    for i in range(0,n,int(24/(L/n))):
        if Y[i]>.1: continue
        for o in ((-1,1)[i//30%2],):
            p=at(o*(TW+1.5))[i]
            if min(((X-p[0])**2+(Z-p[2])**2))**.5<TW+1.1: continue
            m=M();m.rod((0,0,0),(0,4.6,0),.05,wh,8);m.box((0,4.62,.3),(.34,.10,.62),tl,.02);m.box((0,4.56,.34),(.26,.03,.48),lamp,.005);W.put(m,p,basis([-R[i,0]*o,0,-R[i,1]*o]));W.light((p[0]-R[i,0]*o*1.,4.4,p[2]-R[i,1]*o*1.),'#ffe6c0',150,19,1.);PO.append((i,o))
    # 囲いの 上の 色電球：流れる 光
    for o in(-1,1):
        e=at(o*(TW+.42));lo=-9.
        for i in range(n):
            if i*(L/n)-lo<1.05: continue
            lo=i*(L/n);p=e[i]
            if min(((np.delete(X,range(max(0,i-14),min(n,i+15)))-p[0])**2+(np.delete(Z,range(max(0,i-14),min(n,i+15)))-p[2])**2))**.5<TW+.3: continue
            W.bulb((p[0],p[1]+.70,p[2]),[0,1,3,2][int(lo//16)%4],2,(lo/24)%1,.036)
    car(W)
    r3=lambda a:np.round(a,3).tolist();W.meta['kart']=dict(L=round(L,3),W=TW,X=r3(X),Y=r3(Y),Z=r3(Z),K=np.round(cv,4).tolist(),B=B)
def car(W):
    pt=lambda c,r=-.32,w=.16:Mt('paint',c,wear=w,rough=r);bk=Mt('rubber','#34363a');st=Mt('steel','#c8ccd0',metal=1.,rough=-.1);dk=Mt('paint','#2a2d33',wear=.3,rough=.05)
    b=M();q=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
    # 前：くさび形の 鼻と 左右の 羽、横：角の 立った 箱に 風の 口、後ろ：機械の おおい
    def pl(p,n,c): n=nrm(V(*n));return (p-V(*c))@n
    nose=lambda p:smx(smx(rb(p,(0,.27,.78),(.235,.20,.42),.05),pl(p,(0,.93,.42),(0,.375,.72)),.03),pl(p,(0,-.8,.35),(0,.12,1.1)),.03)
    wing=lambda p:smx(rb(q(p),(.36,.17,1.02),(.28,.075,.17),.03),pl(q(p),(.0,.93,.36),(.3,.232,1.0)),.02)
    f=lambda p:np.maximum(su(nose(p),wing(p),.03),-(np.abs(q(p)[...,0]-.105)-.010+np.where(p[...,1]>.2,0,1)))
    surf(b,nose,(-.4,.03,.3),(.4,.6,1.25),pt('#ffffff'),.012,keep=.22);surf(b,wing,(-.7,.05,.8),(.7,.3,1.25),pt('#ffffff'),.012,keep=.22)
    def pod(p): r=q(p);d=smx(rb(r,(.565,.235,-.06),(.145,.135,.50),.035),pl(r,(.35,.94,.0),(.60,.335,0)),.03);d=smx(d,pl(r,(0,.75,.66),(.56,.30,.36)),.03);d=np.maximum(d,-rb(r,(.565,.225,.46),(.095,.065,.10),.02));d=np.maximum(d,-rb(r,(.72,.235,-.12),(.022,.030,.30),.008));return d
    surf(b,pod,(-.8,.05,-.7),(.8,.45,.55),pt('#ffffff'),.012,keep=.24)
    def cowl(p): d=smx(rb(p,(0,.385,-.78),(.34,.13,.20),.035),pl(p,(0,.86,-.5),(0,.49,-.80)),.03);return np.maximum(d,-np.minimum.reduce([rb(p,(0,.36+.05*k,-1.0),(.20,.011,.06),.004) for k in (-1,0,1)]))
    surf(b,cowl,(-.5,.2,-1.1),(.5,.6,-.4),pt('#ffffff'),.012,keep=.22);W.proto('kbod',b)
    m=M();m.box((0,.115,-.02),(.92,.05,1.75),dk,.02)
    def seat(p): o=smx(rb(p,(0,.33,-.36),(.245,.235,.30),.11),np.maximum(p[...,1]-(.27+.30*np.clip((-.16-p[...,2])/.30,0,1)),-9),.03);i=rb(p,(0,.40,-.30),(.195,.24,.27),.09);return np.maximum(o,-i)
    surf(m,seat,(-.32,.05,-.75),(.32,.66,.02),Mt('leather','#39404a',rough=-.05),.013,keep=.22)
    m.rod((0,.16,.52),(0,.52,.17),.018,st,8);R_=basis([0,.36,-.35]);m.tube([V(0,.535,.155)+R_@V(np.cos(a)*.145,np.sin(a)*.145,0) for a in np.linspace(0,2*np.pi,22,endpoint=False)],.016,bk,7,loop=True);m.box((0,.53,.16),(.27,.05,.02),dk,.008,R_)
    # 前後の あて物
    for z,w in ((1.22,.52),(-1.03,.60)): m.tube(spline([(-w-.06,.21,z*.86),(-w,.21,z),(0,.22,z*1.04),(w,.21,z),(w+.06,.21,z*.86)],6),.05,bk,9)
    for s in (1,-1): m.tube(spline([(s*.735,.17,-.55),(s*.75,.17,0),(s*.735,.17,.42)],5),.04,bk,8);m.box((s*.36,.175,1.185),(.26,.055,.02),dk,.008);m.ball((s*.30,.175,1.19),(.05,.024,.02),Mt('plaster','#fff3d0',emi=1),12,8);m.ball((s*.42,.175,1.19),(.05,.024,.02),Mt('plaster','#fff3d0',emi=1),12,8);m.box((s*.25,.42,-.965),(.12,.05,.02),Mt('plaster','#ff5040',emi=3),.008);m.rod((s*.13,.30,-.92),(s*.15,.33,-1.16),.032,st,9)
    m.box((0,.30,-.62),(.5,.18,.12),dk,.02);m.lathe([(0,.0),(.115,.0),(.125,.010),(0,.016)][::-1],pt('#ffffff'),24,(0,.372,.735),rotX(.424));[m.box((s_*.175,.3705,.74),(.035,.006,.60),pt('#ffffff'),.002,rotX(.424)) for s_ in (1,-1)];W.proto('kfix',m)
    def wheel(m,x,r,w):
        k=1 if x>0 else -1;pr=[(r*.55,-w/2),(r*.86,-w/2),(r*.97,-w*.36),(r,-w*.15),(r,w*.15),(r*.97,w*.36),(r*.86,w/2),(r*.55,w/2)];RR=rotZ(-np.pi/2);m.lathe(pr,bk,20,(x,0,0),RR);m.lathe([(0,w*.30),(r*.18,w*.36),(r*.22,w*.24),(r*.5,w*.22),(r*.56,w*.46),(r*.58,w*.3)],pt('#f0ead8',-.2),16,(x,0,0),RR if k>0 else rotZ(np.pi/2))
        for i in range(5): a=i*6.283/5;m.ball((x+k*w*.25,np.cos(a)*r*.36,np.sin(a)*r*.36),(.008,.016,.016),st,6,4)
    a=M();wheel(a,.60,.165,.20);wheel(a,-.60,.165,.20);a.rod((-.6,0,0),(.6,0,0),.02,st,8);W.proto('krear',a)
    for n_,s in (('kfl',1),('kfr',-1)): a=M();wheel(a,s*.02,.145,.15);W.proto(n_,a)
    for n_ in ('kbod','kfix','krear','kfl','kfr'): W.fl(n_,far=110)
