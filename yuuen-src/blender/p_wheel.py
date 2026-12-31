# 観覧車：まわる輪・28の ゴンドラ・脚・乗り場
from pw import *
CX,CZ,HY,RR,NG=-72.,0.,31.4,27.,28
def gondola():
    g=M();gl=M();sh=Mt('paint','#ffffff',wear=.22,rough=-.18);tr=Mt('paint',PAL['white'],wear=.2,rough=-.15);dk=Mt('steel','#3a3f45',rough=-.1,metal=.8);
    w,h=1.05,2.2 # 半分の はば、高さ。もとは つるす 軸（上）
    sec=rect(2*w,2*w,.42,6)
    def ring(y,k): return np.c_[sec[:,0]*k,np.full(len(sec),y),sec[:,1]*k]
    top=-.62;bot=top-h
    # 下の 殻（外と 内）
    ys=[(bot-.10,.62),(bot-.06,.80),(bot+.02,.92),(bot+.16,.985),(bot+.45,1.),(bot+.86,1.)]
    P=np.array([np.vstack([ring(y,k),ring(y,k)[:1]]) for y,k in ys]);g.grid(P,sh,cu=True,flip=True)
    P2=np.array([np.vstack([ring(y,k-.05),ring(y,k-.05)[:1]]) for y,k in ys[1:]]);g.grid(P2,Mt('wall',PAL['cream'],rough=-.1),cu=True)
    g.poly(ring(bot-.10,.62),[0,-1,0],dk);g.poly(ring(bot,.9),[0,1,0],Mt('rubber','#4a4a4a'))
    # 窓の下の ふち・上の ふち
    for y,r,m in ((bot+.88,.035,tr),(top-.10,.04,tr),(bot+.14,.02,dk)): g.tube(ring(y,1.0 if y>bot+.3 else .99),r,m,8,loop=True)
    # 柱
    cs=[(i*.70*w*1.41,j*.70*w*1.41) for i in (1,-1) for j in (1,-1)]
    k=(w-.42)+.42*.7071
    for i in (1,-1):
        for j in (1,-1): g.rod((i*k,bot+.86,j*k),(i*k,top-.08,j*k),.034,tr,8)
    for i in (1,-1): # 戸（x の 両がわ）と まん中の 桟
        g.rod((i*w,bot+.05,.36),(i*w,top-.1,.36),.022,dk,6);g.rod((i*w,bot+.05,-.36),(i*w,top-.1,-.36),.022,dk,6);g.box((i*(w+.02),bot+.95,.26),(.03,.05,.12),dk,.008)
        g.rod((0,bot+.86,i*w),(0,top-.08,i*w),.016,tr,6)
    # 屋根（二重の まるみ）
    ys=[(top-.12,1.05),(top-.06,1.10),(top+.02,1.07),(top+.12,.92),(top+.20,.66),(top+.24,.34)]
    P=np.array([np.vstack([ring(y,k),ring(y,k)[:1]]) for y,k in ys]);g.grid(P,sh,cu=True,flip=True);g.poly(ring(top+.24,.34),[0,1,0],sh);g.poly(ring(top-.12,1.05),[0,-1,0],Mt('wall',PAL['cream']))
    g.tube(ring(top-.09,1.105),.022,Mt('steel',PAL['gold'],metal=1.,rough=-.2),6,loop=True)
    # つり腕
    for i in (1,-1): g.tube(spline([(i*.10,.0,0),(i*.12,-.12,0),(i*.5,-.32,0),(i*.62,top+.13,0)],5),.045,dk,8)
    g.rod((-.30,0,0),(.30,0,0),.075,dk,12);g.lathe([(0,-.05),(.13,-.05),(.13,.05),(0,.05)],dk,14,R=rotZ(np.pi/2))
    # 中の いす・手すり・天井の 灯り
    le=Mt('leather','#8f3a32',rough=.0);wd=Mt('oak','#d8b48c')
    for j in (1,-1):
        g.box((0,bot+.42,j*.66),(1.62,.09,.46),le,.035);g.box((0,bot+.72,j*.90),(1.62,.46,.07),le,.03,rotX(-j*.10));g.box((0,bot+.20,j*.72),(1.5,.36,.30),wd,.01)
        g.rod((-.8,bot+1.02,j*.93),(.8,bot+1.02,j*.93),.014,Mt('steel',PAL['gold'],metal=1.,rough=-.25),6)
    g.lathe([(0,-.04),(.10,-.03),(.13,0)],Mt('plaster','#fff0d0',emi=1),14,(0,top-.13,0))
    # ガラス
    gm=Mt('steel','#dfeeee',rough=-.4)
    P=np.array([np.vstack([ring(y,.985),ring(y,.985)[:1]]) for y in (bot+.88,top-.10)]);gl.grid(P,gm,cu=True,flip=True)
    return g,gl
def rim():
    g=M();wh=Mt('paint',PAL['white'],wear=.45,rough=-.05);tl=Mt('paint',PAL['teal'],wear=.4,rough=-.05);st=Mt('steel','#8b9095',metal=1.,rough=-.05)
    a=np.arange(NG)*2*np.pi/NG;c=lambda r,t,x:np.array([x,np.sin(t)*r,np.cos(t)*r])
    cir=lambda r,x,n=112:np.array([c(r,t,x) for t in np.linspace(0,2*np.pi,n,endpoint=False)])
    for x in (-1.75,1.75):
        g.sweep(rect(.26,.26,.05,2),cir(26.1,x),wh,loop=True,up=(1,0,0));g.sweep(rect(.18,.18,.04,2),cir(23.2,x),wh,loop=True,up=(1,0,0));g.sweep(rect(.14,.14,.03,1),cir(12.5,x*.75,56),tl,loop=True,up=(1,0,0))
        for i in range(NG):
            t0,t1=a[i],a[i]+2*np.pi/NG;tm=(t0+t1)/2
            g.rod(c(26.1,t0,x),c(23.2,t0,x),.055,wh,6);g.rod(c(23.2,t0,x),c(26.1,tm,x),.045,wh,6);g.rod(c(26.1,tm,x),c(23.2,t1,x),.045,wh,6)
            g.beam(c(23.2,t0,x),c(1.5,t0,x*.62),.15,.15,tl,(1,0,0)) # 輻
            g.rod(c(23.2,tm,x),c(1.5,tm,x*.9),.022,st,5) # 綱
            if i%2==0: g.rod(c(12.5,t0,x*.75),c(23.2,t0+2*np.pi/NG,x),.03,tl,5);g.rod(c(12.5,t0,x*.75),c(23.2,t0-2*np.pi/NG,x),.03,tl,5)
            # ゴンドラの 受け
            g.beam(c(26.1,t0,x),c(27.0,t0,x*.86),.16,.2,wh,(1,0,0));g.lathe([(0,-.10),(.17,-.10),(.17,.10),(0,.10)],st,12,c(27.0,t0,x*.86),rotZ(np.pi/2));g.lathe([(0,-.02),(.24,-.02),(.24,.02),(0,.02)],tl,14,c(27.0,t0,x*.72),rotZ(np.pi/2))
    for i in range(NG):
        t0=a[i];tm=t0+np.pi/NG
        g.rod(c(26.1,t0,-1.75),c(26.1,t0,1.75),.06,wh,6);g.rod(c(23.2,t0,-1.75),c(23.2,t0,1.75),.05,wh,6);g.rod(c(26.1,t0,-1.75),c(23.2,t0,1.75),.03,wh,5);g.rod(c(26.1,t0,-1.75),c(26.1,t0+2*np.pi/NG,1.75),.03,wh,5)
        g.rod(c(27.0,t0,-1.6),c(27.0,t0,1.6),.05,st,8)
    # 軸：大きな つばと ボルト
    g.lathe([(0,-1.7),(1.1,-1.7),(1.1,-1.55),(1.75,-1.5),(1.75,-1.15),(1.1,-1.1),(.95,-.9),(.95,.9),(1.1,1.1),(1.75,1.15),(1.75,1.5),(1.1,1.55),(1.1,1.7),(0,1.7)],tl,40,R=rotZ(np.pi/2))
    for x in (-1.53,1.53):
        for i in range(28): t=a[i]+.1;g.lathe([(0,-.05),(.06,-.05),(.06,.05),(0,.05)],st,6,(x,np.sin(t)*1.5,np.cos(t)*1.5),rotZ(np.pi/2))
    # 光の 帯：uv＝(角度0〜1, 半径/27)。材質の 光の組 2
    em=Mt('plaster','#ffffff',emi=2)
    for x in (-1.75,1.75):
        sx=np.sign(x)
        for i in range(NG):
            t=a[i];n=22;r=np.linspace(2.2,23.0,n);xx=x*.62+(x-x*.62)*(r-1.5)/21.7+sx*.095;tn=np.array([0,np.cos(t),-np.sin(t)]);P=np.stack([np.stack([xx,np.sin(t)*r,np.cos(t)*r],1)+tn*w for w in (-.045,.045)],1);u=np.stack([np.stack([np.full(n,(i+.5)/NG),r/27],1)]*2,1);g.grid(P,em,u,flip=sx<0)
        for r,w in ((26.1,.05),(23.2,.035)):
            n=NG*8+1;t=np.linspace(0,2*np.pi,n);xx=x+sx*(.136 if r>25 else .095);P=np.stack([np.stack([np.full(n,xx),np.sin(t)*(r+d),np.cos(t)*(r+d)],1) for d in (-w,w)],1);u=np.stack([np.stack([t/2/np.pi,np.full(n,r/27)],1)]*2,1);g.grid(P,em,u,flip=sx<0)
    return g
def base(W):
    g=M();wh=Mt('paint',PAL['white'],wear=.5,rough=-.02);tl=Mt('paint',PAL['teal'],wear=.45);st=Mt('steel','#8b9095',metal=1.);co=Mt('conc','#d8d2c6');dk=Mt('plate','#6f747a',metal=.9);rd=Mt('paint',PAL['coral'],wear=.4)
    for sx in (1,-1):
        for sz in (1,-1):
            top=np.array([sx*2.6,HY,sz*.55]);bo=np.array([sx*7.4,.35,sz*13.6]);g.tube([top+(bo-top)*t for t in (0,.33,.66,1)],.52,wh,20,scale=[.78,.9,1,1.08])
            for t in (.33,.66): p=top+(bo-top)*t;g.push(p,basis(bo-top)@rotX(np.pi/2));g.lathe([(.4,-.09),(.72,-.09),(.72,.09),(.4,.09)],tl,24);g.pop()
            g.push((bo[0],0,bo[2]));g.box((0,.18,0),(3.0,.5,3.0),co,.05);g.lathe([(.0,.43),(1.05,.43),(1.05,.52),(.62,.56),(.62,.9),(0,.9)],tl,24)
            for i in range(10): t=i*.628;g.lathe([(0,.5),(.07,.5),(.07,.68),(0,.68)],st,6,(np.cos(t)*.88,0,np.sin(t)*.88))
            g.pop();W.cbox(CX+bo[0],CZ+bo[2],1.5,1.5,0,2.2)
        g.beam((sx*5.0,HY*.5,-7.05),(sx*5.0,HY*.5,7.05),.3,.4,wh);g.lathe([(0,-.5),(1.25,-.5),(1.25,.5),(0,.5)],tl,32,(sx*2.75,HY,0),rotZ(np.pi/2));g.lathe([(0,0),(1.0,0),(.8,.18),(0,.26)],Mt('steel',PAL['gold'],metal=1.,rough=-.2),32,(sx*3.25,HY,0),rotZ(-sx*np.pi/2))
        # はしご
        a=np.array([sx*7.1,1.2,sx*12.9]);b=np.array([sx*2.9,HY-1.4,sx*1.3])
        for o in (-.22,.22): g.rod(a+[sx*.75,0,o],b+[sx*.75,0,o],.025,st,5)
        for i in range(70): p=a+(b-a)*i/69+[sx*.75,0,0];g.rod(p-[0,0,.22],p+[0,0,.22],.014,st,4)
    # 乗り場：高さ1.25。両がわの 台（乗る＝東、降りる＝西）と 輪の下の みぞ
    PH=1.25
    for sx in (1,-1):
        x=sx*3.15;g.box((x,PH-.09,0),(4.0,.18,13.),Mt('deck','#b9a68c'),.02);g.box((x,PH/2-.1,0),(3.8,PH-.12,12.8),Mt('planks',PAL['cream'],wear=.35),.01);W.cbox(CX+x,CZ,2.0,6.5,0,PH,k=2)
        g.box((sx*1.2,PH+.005,0),(.12,.02,12.6),Mt('paint',PAL['must'],wear=.6),.004)
        # 段（東は まん中、西は 南より）
    for i in range(7): g.box((6.0-.6-.0+i*.30+.05,PH-(i+1)*PH/8,0),(.34,PH/8*1.0,5.0),Mt('deck','#a8957c'),.012);g.box((6.0-.6+i*.30+.21,PH-(i+1)*PH/8+.02,0),(.03,.06,5.0),Mt('paint',PAL['must'],wear=.7),.006)
    W.ramp(CX+6.3,CZ,2.5,1.2,PH,0,np.pi/2)
    for i in range(7): g.box((-3.1,PH-(i+1)*PH/8,6.5+.18+i*.30),(3.2,PH/8,.34),Mt('deck','#a8957c'),.012)
    W.ramp(CX-3.1,CZ+7.7,1.6,1.2,PH,0,0)
    # 手すり
    def rail(pts,y=PH,h=1.05):
        pts=[np.array(p,float) for p in pts]
        for a,b in zip(pts[:-1],pts[1:]):
            L=np.linalg.norm(b-a);n=max(1,round(L/1.3))
            for i in range(n+1): p=a+(b-a)*i/n;g.rod([p[0],y,p[1]],[p[0],y+h,p[1]],.026,wh,8)
            for yy,r in ((h,.032),(h*.55,.018),(h*.2,.018)): g.rod([a[0],y+yy,a[1]],[b[0],y+yy,b[1]],r,rd if yy==h else wh,8)
            c=(a+b)/2;d=b-a;W.cbox(CX+c[0],CZ+c[1],L/2,.05,y,y+h,-np.arctan2(d[1],d[0]),k=1)
    rail([(1.25,-6.4),(5.05,-6.4),(5.05,-2.6)]);rail([(5.05,2.6),(5.05,6.4),(1.25,6.4)]);rail([(-1.25,6.4),(-1.45,6.4)]);rail([(-4.75,6.4),(-5.05,6.4),(-5.05,-6.4),(-1.25,-6.4)])
    for sz in (1,-1): rail([(5.2,sz*2.5),(7.4,sz*2.5)],0,1.0)
    # 屋根（白と 青緑の しまの 天幕）と 柱
    cv=[Mt('canvas',PAL['white']),Mt('canvas',PAL['teal'])]
    for sx in (1,):
        for z in (-5.9,-2.0,2.0,5.9):
            for x in (1.75,5.0): g.rod((x,PH,z),(x,PH+2.75,z),.05,wh,10);g.lathe([(0,0),(.13,0),(.13,.05),(.07,.10)],tl,12,(x,PH,z))
        n=16
        for i in range(n):
            z0=-6.4+12.8*i/n;z1=z0+12.8/n;t=np.linspace(0,1,9);xx=1.0+t*5.2;yy=PH+3.55-1.0*t**1.25-.10*np.sin(np.pi*t);sc=lambda z:.05*np.cos((z+6.4)/12.8*np.pi*8)
            P=np.stack([np.stack([xx,yy+0*t,np.full(9,z)],1) for z in (z0,(z0+z1)/2,z1)]);P[1,:,1]-=.03;g.grid(P,cv[i%2],flip=True);g.grid(P-[0,.012,0],cv[i%2])
            # 前だれ（波がた）
            m=7;zz=np.linspace(z0,z1,m);d=.16+.16*np.sin(np.linspace(0,np.pi,m));xe,ye=xx[-1],yy[-1];Q=np.stack([np.stack([np.full(m,xe),np.full(m,ye),zz],1),np.stack([np.full(m,xe+.03),ye-d,zz],1)]);g.grid(Q,cv[i%2]);g.grid(Q-[.012,0,0],cv[i%2],flip=True)
            W.bulb((CX+xe+.03,ye+.0,CZ+z0),0,3,i/n)
        g.beam((1.0,PH+3.5,-6.4),(1.0,PH+3.5,6.4),.1,.14,wh);g.beam((5.0,PH+2.75,-6.4),(5.0,PH+2.75,6.4),.08,.1,wh)
        for z in (-4,0,4): W.light((CX+3.2,PH+2.6,CZ+z),'#ffd19a',34,9)
    # 運転台
    g.box((4.3,PH+.52,4.9),(.7,1.04,1.1),Mt('planks',PAL['coral'],wear=.4),.03);g.box((4.3,PH+1.08,4.9),(.8,.08,1.2),Mt('steel','#cfd3d6',metal=1.,rough=-.1),.02,rotZ(.18))
    for i in range(3): g.lathe([(0,0),(.05,0),(.045,.035),(0,.045)],Mt('paint',[PAL['coral'],PAL['must'],PAL['mint']][i],rough=-.3,emi=1),12,(4.25,PH+1.13,4.6+i*.28),rotZ(.18))
    W.cbox(CX+4.3,CZ+4.9,.4,.6,PH,PH+1.2)
    # 輪を まわす ゴムの車（下の みぞ）
    for z in (-3.4,3.4):
        for x in (-1.75,1.75):
            g.lathe([(0,-.12),(.30,-.12),(.42,-.08),(.42,.08),(.30,.12),(0,.12)],Mt('rubber','#2a2a2a'),20,(x,4.05,z),rotZ(np.pi/2));g.beam((x,0,z),(x,3.6,z),.3,.3,wh);g.box((x+np.sign(x)*.5,3.9,z),(.6,.42,.5),tl,.04)
            W.cbox(CX+x,CZ+z,.2,.2,0,4)
    W.put(g,(CX,0,CZ));W.light((CX+9,1.0,CZ-8),'#8fd8ff',70,30);W.light((CX+9,1.0,CZ+8),'#8fd8ff',70,30);W.light((CX,22,CZ),'#bfe4ff',160,60);W.light((CX,38,CZ),'#bfe4ff',100,50)
def make(W):
    a,b=gondola();W.proto('gondola',a);W.pglass('gondola',b);W.proto('rim',rim());base(W)
    W.meta['wheel']=dict(c=[CX,HY,CZ],r=RR,n=NG,T=168,ph=1.25,drop=2.92,cols=[PAL[k] for k in ('coral','must','teal','cream','pink','sky','navy')])
