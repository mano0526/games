# 渡り町の岸：2対2の ための 小さい 夕暮れの港町（42×28m）。まん中に 倉庫、両わきに コンテナの 通り、海ぎわに クレーン、うらに 町の路地
# 左右は 同じ 形（公平）、色と 物は ちがう。上の 道：倉庫の 2階 → 外の 台 → コンテナの上（2.6m）
from map import *
import lib
from yard import house,pole,concr,lowb
from sig import sig
from slope import vert,W,flat,chim,laundry,lamp_post,planter
x3=np.array([1.,0,0]); y3=np.array([0,1.,0]); XB=21.; Y0,Y1=-13.,15.; TOP=2.6; r7=np.random.default_rng(77); BRK_=(.72,.60,.55)
WX,WY0,WY1,WH=6.5,2.5,11.5,6.4      # 倉庫
LF=(8.4,11.29)                        # 2階の 床の y
def so(x0,x1,y0,y1,z0,z1): solid(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),(abs(x1-x0),abs(y1-y0),z1-z0))
def ground_():
    def g(x0,x1,y0,y1,m,st=1.,z=0,d=1.): 
        with at(dens=d): flat(x0,x1,y0,y1,z,m,(1,1,1),st)
    g(-XB,XB,Y0,-3.2,'conc',1.,0,1.3); g(-XB,XB,-2.9,Y1,'cobble',1.,0,1.3); so(-XB-1,XB+1,Y0-.6,Y1+1,-.6,0)
    x=-XB
    while x<XB: l=min(r7.uniform(.85,1.25),XB-x); box((x+l/2,-3.05,-.09),(l-.008,.292,.2),'granite',[r7.uniform(.8,1.05)]*3,.014,skip='b',step=0); x+=l
    x=-70.
    while x<70: l=r7.uniform(1.4,1.9); box((x+l/2,Y0-.32,-.06),(l-.012,.62,.30),'granite',[r7.uniform(.72,1.)]*3,.03,skip='b',step=.6); x+=l
    for k in range(-7,8): A,B=np.meshgrid(np.linspace(k*10-5,k*10+5,11),np.linspace(-2.9,-.12,5)); patch('conw',np.stack([A,A*0+Y0-.55,B],-1),np.stack([A,B],-1),(.8,.8,.8),0,None,(10,2.8))
    with at(dens=.4): 
        for s in(-1,1): flat(s*XB,s*70,Y0,Y1+12,-.002,'conc',(1,1,1),4)
        flat(-XB,XB,Y1,Y1+12,-.002,'conc',(1,1,1),4)
    for yy in(-11.15,-4.15):
        for dx in range(-4,4): bar((dx*8,yy,.012),((dx+1)*8,yy,.012),.07,.05,'steel',(.42,.36,.31))
        for s in(-1,1): bar((-32,yy+s*.075,-.001),(32,yy+s*.075,-.001),.045,.012,'steel',(.25,.19,.15))
    for x in(-18.5,-9.8,9.8,18.5): bollard(x,Y0+.25)
    for x in np.arange(-33,34,4.4): PROP.append(('old_tyre',T(x,Y0-.72,-.62,0,0,0,1.55),None))
    solid((0,Y0-.65,4),(2*XB+2,.3,9),0,1)
    for s in(-1,1): dquad('line',(s*14.2,-7.0,.002),(1,0,0),(0,1,0),12,.13,.004,12)
    dquad('nA',(-17.4,-6.6,.004),(1,0,0),(0,1,0),1.7,1.9,.004,3); dquad('nC',(17.4,-6.6,.004),(1,0,0),(0,1,0),1.7,1.9,.004,3)
def ware():      # 倉庫。口：西・東（下と 2階）、南の 大きな口、北の 小さな口 2つ
    th=.40; H=WH; X=WX
    wall((-X,WY0),(X,WY0),0,H,th,'brick','plaster',[(X-2.0,X+2.0,0,3.5),(1.0,3.0,3.5,5.1),(2*X-3.0,2*X-1.0,3.5,5.1),(1.1,2.7,1.1,2.4),(2*X-2.7,2*X-1.1,1.1,2.4)],BRK_)
    wall((X,WY0),(X,WY1),0,H,th,'brick','plaster',[(1.6,3.6,0,2.75),(6.6,8.0,TOP,4.9)],BRK_); wall((X,WY1),(-X,WY1),0,H,th,'brick','plaster',[(1.1,2.6,0,2.35),(2*X-2.6,2*X-1.1,0,2.35),(4.2,5.8,3.6,5.0),(2*X-5.8,2*X-4.2,3.6,5.0)],BRK_); wall((-X,WY1),(-X,WY0),0,H,th,'brick','plaster',[(1.0,2.4,TOP,4.9),(5.4,7.4,0,2.75)],BRK_)
    with at(dens=1.1): flat(-X+.2,X-.2,WY0+.2,WY1-.2,.02,'conc',(.92,.9,.88),1.)
    for x,y,w,d in((0,WY0,4,.44),(-X,WY0+2.6,.44,2),(X,WY0+2.6,.44,2),(-X+1.85,WY1,1.5,.44),(X-1.85,WY1,1.5,.44)): box((x,y,.008),(w,d,.04),'granite',(.8,.8,.8),.008)
    box((0,WY0-.19,3.68),(4.7,.16,.36),'granite',(.86,.83,.78),.02)
    for s in(-1,1):
        box((s*4.5,WY0-.19,5.26),(2.5,.16,.32),'granite',(.86,.83,.78),.02); box((s*4.5,WY0-.24,3.44),(2.4,.24,.12),'granite',(.8,.78,.74),.02); box((s*4.6,WY0-.19,2.53),(2.1,.16,.26),'granite',(.86,.83,.78),.02); box((s*4.6,WY0-.24,1.04),(2.0,.24,.12),'granite',(.8,.78,.74),.02)
        window(s*4.5,WY0,4.3,2.,1.6,0,4,3); box((s*(X+.19),WY0+2.6,2.91),(.16,2.6,.32),'granite',(.86,.83,.78),.02); box((s*(X+.19),WY0+7.3,5.05),(.16,1.9,.3),'granite',(.86,.83,.78),.02)
        window(s*1.5,WY1,4.3,1.6,1.4,math.pi,3,2); box((s*(X-1.85),WY1+.19,2.5),(2.,.16,.3),'granite',(.86,.83,.78),.02)
        [box((s*x,WY0-.24,h/2),(.46,.14,h),'brick',(.92,.9,.9),.012,col=True) for x,h in((X-.12,5.9),(2.45,5.2))]
        box((s*(X+.1),(WY0+WY1)/2,6.2),(.32,WY1-WY0+.3,.18),'granite',(.7,.68,.65),.03)
        tube([(s*(X+.41),WY0+.4,6.35),(s*(X+.41),WY0+.4,6.2),(s*(X+.31),WY0+.4,6.),(s*(X+.31),WY0+.4,.25),(s*(X+.31),WY0+.28,.12)],.052,'steel',(.33,.36,.35),10)
    box((0,WY0-.1,6.2),(2*X+.6,.32,.18),'granite',(.7,.68,.65),.03)
    # 屋根：骨と 波板
    ym=(WY0+WY1)/2; hr=H+1.9; sl=math.atan2(hr-H,ym-WY0); Ls=(ym-WY0)/math.cos(sl)+.7
    for s in(-1,1):
        v=np.array([0,-s*math.cos(sl),-math.sin(sl)]); LL=(2*X+1)/3
        for k in range(3):
            u=np.array([1.,0,0]); q=np.array([-X-.5+LL*k,ym,hr+.25+.012*(k%2)])
            if np.cross(u,v)[2]<0: q=q+u*LL; u=-u
            corr(q,u,v,LL,Ls,'corr',(.62,.6,.58),depth=.028,pitch=.12,flat=.022,nv=5); corr(q+u*LL-np.array([0,0,.085]),-u,v,LL,Ls,'corr',(.5,.48,.47),depth=.028,pitch=.12,flat=.022,nv=5)
        n=12; Y=np.linspace(WY0-.2,WY1+.2,n*2+1); Z=(hr+.2-H)*(1-np.abs(Y-ym)/(ym-WY0+.2))
        for q,mt,fl in((.20,'brick',s<0),(-.20,'plaster',s>0)): P=np.stack([np.stack([np.full_like(Y,s*(X+q)),Y,H+Z*t],-1) for t in np.linspace(0,1,5)]); patch(mt,P,P[...,1:],BRK_ if mt=='brick' else (1,1,1),0,None,(WY1-WY0,1.6),flip=fl)
    tube([(-X-.55,ym,hr+.28),(X+.55,ym,hr+.28)],.14,'corr',(.5,.48,.46),10)
    for x in(-4.4,0,4.4):
        a=np.array([x,WY0+.2,H-.1]); b=np.array([x,WY1-.2,H-.1]); c=np.array([x,ym,hr+.05]); ibeam(a,b,.14,.18,'steel',DK); ibeam(a+z3*.12,c,.14,.18,'steel',DK); ibeam(c,b+z3*.12,.14,.18,'steel',DK); bar(c,(x,ym,H),.08,.08,'steel',DK)
        for e in(a,b): p=e+(c-e)*.5; bar(p,(x,p[1],H),.07,.07,'steel',DK); bar(p,(x,ym,H),.06,.06,'steel',DK)
    for t in(.18,.5,.82):
        for s in(-1,1): y=ym+s*(ym-WY0)*t; z=hr-(hr-H)*t+.17; ibeam((-X,y,z),(X,y,z),.08,.12,'steel',DK)
    solid((0,ym,H+1.1),(2*X+.6,WY1-WY0+.8,1.9))
    # 2階（2.6m）と 階段。南へ 下りる。まん中は ふきぬけ
    deck(-X+.21,X-.21,*LF,TOP,rail='s',gap={'s':(-.75,.75)}); stairs((0,4.35,0),(0,LF[0],TOP),1.4)
    for s in(-1,1):
        for x in(2.0,5.9): ibeam((s*x,LF[0]+.2,0),(s*x,LF[0]+.2,TOP-.15),.14,.14,'steel',DK); solid((s*x,LF[0]+.2,1.2),(.18,.18,2.4)); box((s*x,LF[0]+.2,.05),(.3,.3,.03),'steel',DK,.006,lm=False)
    # 荷：下に 大きな 箱、2階に 低い 箱
    for x,y,z,q,a in((-3.6,5.6,.02,1.25,.08),(-3.5,6.9,.02,1.2,-.1),(-3.6,6.2,1.27,1.0,.3),(3.7,6.0,.02,1.25,-.06),(3.5,4.7,.02,1.1,.2),(-2.9,10.5,TOP,1.05,.1),(3.0,10.4,TOP,1.1,-.12),(.1,10.6,.02,1.2,.1)): crate(x,y,z,q,a)
    pallets(4.9,7.4,.1,6); sig('s6',(0,WY0-.21,5.68),(1,0,0),z3,5.2,.65,.008); dquad('n7',(WX+.215,WY0+4.6,3.7),(0,1,0),z3,1.1,1.25,.008,3); dquad('nB',(-WX-.215,WY0+4.6,3.7),(0,-1,0),z3,1.1,1.25,.008,3)
    lib.PROP.append(('korean_fire_extinguisher_01',T(2.3,WY0+.35,.02,0),None)); hang(-3.3,5.4,5.5,430); hang(3.3,5.4,5.5,430); [seg((x,5.4,5.5),(x,5.4,6.3),.012,'black',(.02,.02,.02),6) for x in(-3.3,3.3)]
def side(s):
    e=s>0; C=[(TEAL,'KAIRYU','id1'),(RED,'NORDVIK','id0')][e]; X=lambda a,b:(min(s*a,s*b),max(s*a,s*b))
    # 外の 台（2.6m）と 階段、コンテナの 上へ
    x0,x1=X(6.72,12.7); deck(x0,x1,8.1,10.3,TOP,rail='n'+('e' if e else 'w')); railing((s*8.75,8.12,TOP),(s*10.35,8.12,TOP)); stairs((s*7.9,3.7,0),(s*7.9,8.1,TOP),1.2)
    for x,y in((8.8,10.2),(12.55,10.2),(12.55,8.25),(8.8,8.25)): ibeam((s*x,y,0),(s*x,y,TOP-.15),.14,.14,'steel',DK); solid((s*x,y,1.2),(.16,.16,2.4)); box((s*x,y,.05),(.28,.28,.03),'steel',DK,.006,lm=False)
    container(s*11.5,.8,0,math.pi/2,12.19,C[0],C[1],C[2]); deck(*X(10.4,12.6),6.92,8.09,TOP); railing((s*10.42,6.95,TOP),(s*10.42,8.05,TOP)); railing((s*12.58,6.95,TOP),(s*12.58,8.05,TOP))
    rungs((s*11.5,-5.33),(0,-1),.25,TOP,.8); climb((s*11.5,-5.8,0),(s*11.5,-4.6,TOP)); crate(s*11.9,2.2,TOP,.95,.12*s); crate(s*11.0,-1.9,TOP,.9,-.2*s)
    # 海ぎわの 通りぬけ コンテナと、その上の 荷
    c2=[(ORG,'KAIRYU','id1'),(BLU,'NORDVIK','id3')][e]; container(s*13.6,-9.7,0,0,6.06,*c2,doors=(3.9,3.9),open_=True); container(s*14.0,-9.75,2.595,.05*s,6.06,[GRY,GRN][e],'OSTMARE','id2')
    # 町の 角の 番屋（中を 通れる）
    c=[(1.30,1.12,.82),(.88,1.02,1.16)][e]; a,b,y0,y1,h=14.6,20.6,9.4,14.7,3.0; ins=(.84,.82,.74)
    W(s,(a,y0),(b,y0),0,h,'stuc','stuc',[(1.0,2.2,0,2.15),(3.2,5.0,.95,2.1)],c,ins); W(s,(b,y0),(b,y1),0,h,'stuc','stuc',(),c,ins); W(s,(b,y1),(a,y1),0,h,'stuc','stuc',(),c,ins); W(s,(a,y1),(a,y0),0,h,'stuc','stuc',[(1.1,2.3,0,2.15),(3.3,4.4,1.0,2.1)],c,ins)
    flat(s*(a+.1),s*(b-.1),y0+.1,y1-.1,.015,'plank',(.85,.72,.58)); flat(s*(a+.1),s*(b-.1),y0+.1,y1-.1,h-.18,'plaster',(.82,.80,.74),1.2,-1); so(*X(a,b),y0,y1,h-.18,h); window(s*(a+4.1),y0,1.52,1.8,1.15,0,4,2,.2); window(s*a,y0+1.45,1.55,1.1,1.1,math.pi/2,2,2,.1)
    for q in(-1,1):      # 瓦の 屋根
        P=np.array([[(x,(y0+y1)/2+q*((y1-y0)/2+.7)*t,h+1.35*(1-t)+.02*math.sin(t*3)) for x in np.linspace(s*(a-.5),s*(b+.5),6)] for t in np.linspace(0,1,4)]); patch('kawa',P,P[...,:2],(.95,.97,1.),0,None,(6,3),flip=(q*s)>0); patch('plank',P-[0,0,.07],P[...,:2],(.4,.32,.26),0,None,(6,3),flip=(q*s)<0)
    for x in(a,b): P=np.array([[(s*x,(y0+y1)/2+k*(y1-y0)/2,h+v*1.3*(1-abs(k))) for k in(-1,0,1)] for v in(0,1)]); d=(1 if x==b else -1)*s; patch('stuc',P,P[...,1:],c,0,np.broadcast_to(np.array([d*1.,0,0]),P.shape),(5.3,1.4),flip=d<0)
    solid((s*(a+b)/2,(y0+y1)/2,h+.7),(b-a+.8,y1-y0+1.,1.4)); box((s*17.8,y0-.55,2.42),(3.4,1.0,.05),'corr',[(.5,.2,.14),(.16,.32,.30)][e],.01,yaw=0); [seg((s*q,y0-.98,2.4),(s*q,y0-.06,2.7),.014,'steel',DK,6) for q in(16.3,19.3)]
    box((s*19.6,12.0,.42),(.9,2.2,.84),'plank',(.6,.46,.34),.012,skip='b',col=True,step=.7); box((s*17.6,14.2,.95),(1.8,.5,1.9),'plank',(.5,.4,.32),.012,skip='b',col=True,step=.7)
    # 左右の はし：れんがの へいと 門、その先の 家
    vert((s*XB,Y1),(s*XB,Y0),0,3.2,'brickw',(.74,.70,.66),s,1.2); box((s*(XB+.15),(Y0+Y1)/2,3.27),(.5,Y1-Y0,.16),'granite',(.8,.78,.74),.03,skip='b',step=2); solid((s*(XB+.3),(Y0+Y1)/2,5),(.6,Y1-Y0+2,10))
    for y in(-1.2,4.4): box((s*(XB-.08),y,1.6),(.34,.5,3.3),'granite',(.74,.72,.68),.03,skip='b',col=True)
    box((s*(XB-.03),1.6,1.35),(.06,5.,2.7),'shutter',[(.34,.40,.42),(.42,.34,.28)][e],.01); solid((s*(XB-.03),1.6,1.35),(.1,5,2.7)); dquad('nA' if e else 'nC',(s*(XB-.065),1.6,1.6),(0,-s,0),z3,1.3,1.45,.004,3)
    # かくれる物。海ぎわ・コンテナの わき・出る場所の 前
    for x,y,z,q,a_ in((8.7,-2.4,0,1.2,.12),(8.5,-3.7,0,1.15,-.1),(8.6,-3.1,1.2,.95,.35),(16.2,-3.4,0,1.25,.08),(17.5,-3.5,0,1.1,-.2),(14.4,6.6,0,1.2,.1),(19.9,-11.2,0,1.2,.1),(3.6,13.3,0,1.15,.15)): crate(s*x,y,z,q,a_*s)
    lowb(s*6.6,-6.9,1.4*s); concr(s*16.4,2.6,1.5); concr(s*9.2,-8.2,.12*s); lowb(s*10.4,13.2,.1*s); lowb(s*19.0,-5.4,.05)
    pallets(s*19.6,6.8,.1,6); lamp_post(s*14.2,-1.2,0,e=330) if 0 else lamp_post(s*9.7,12.2,0,e=300); pole(s*13.6,14.4,8.0,2)
    PROP.append(('exterior_aircon_unit',T(s*(WX+.28),WY0+4.3,4.4,s*math.pi/2),0)); PROP.append(('metal_trash_can',T(s*8.4,14.3,0,0),None)); solid((s*8.4,14.35,.4),(1.2,.6,.8)); planter(s*19.0,8.6,0,1.8)
    if e: PROP.append(('fire_hydrant',T(14.0,3.9,0,1.2),None)); solid((14.0,3.9,.4),(.4,.4,.8))
    else: PROP.append(('industrial_storage_cart',T(-14.1,4.2,0,1.5),None)); solid((-14.1,4.2,.6),(1.5,1.,1.3),1.5)
def town():      # 北の 家なみ（通りに 面した 店。戸は しまっている）と その先の 坂の町
    segs=((-21,-14.4,6.0,0),(-14.4,-7.2,5.2,1),(-7.2,-.6,6.6,2),(-.6,6.4,5.4,3),(6.4,13.8,6.2,4),(13.8,21,5.4,0)); PL=[(1.35,1.30,1.18),(1.30,1.12,.82),(.92,1.16,1.14),(1.32,1.02,.92),(.88,1.02,1.16)]
    for i,(a,b,h,c) in enumerate(segs):
        m='siding' if i in(1,4) else 'stuc'; w=b-a; vert((a,Y1),(b,Y1),0,h,m,PL[c],1,1.2) if 0 else patch(m,*(lambda A,B:(np.stack([A,A*0+Y1,B],-1),np.stack([A,B],-1)))(*np.meshgrid(np.linspace(a,b,7),np.linspace(0,h,6))),PL[c],0,np.broadcast_to(-y3,(6,7,3)),(w,h))
        P=np.array([[(x,Y1-.55+t*3.,h-.12+t*1.35) for x in np.linspace(a-.1,b+.1,6)] for t in np.linspace(0,1,3)]); patch('kawa',P,P[...,:2],(.95,.97,1.),0,None,(w,3)); patch('plank',P-[0,0,.07],P[...,:2],(.4,.32,.26),0,None,(w,3),flip=True)
        [box((x,Y1-.05,h/2),(.16,.14,h),'plank',(.5,.4,.32),.01,skip='b',step=1.4) for x in(a+.05,b-.05)]
        lit=(1,.50,.19)
        for k in range(2):      # 2階の 窓：半分は 灯りが ついている
            x=a+w*(.28+.44*k); z=3.95; on=(i+k)%3!=1; box((x,Y1-.03,z),(1.5,.06,1.15),'lampw' if on else 'glass2',tuple(.105*np.array(lit)) if on else (.06,.07,.08),.008,lm=False); [bar((x+q,Y1-.075,z-.58),(x+q,Y1-.075,z+.58),.04,.03,'plank',(.35,.28,.22)) for q in(-.75,-.25,.25,.75)]; [bar((x-.77,Y1-.075,z+q),(x+.77,Y1-.075,z+q),.04,.03,'plank',(.35,.28,.22)) for q in(-.58,0,.58)]; box((x,Y1-.1,z-.68),(1.8,.18,.07),'granite',(.8,.78,.72),.01,lm=False)
        x=(a+b)/2; g=i%2      # 1階：格子戸か 巻き上げ戸
        if g:
            zz=np.linspace(.05,2.5,51); A,B=np.meshgrid(np.linspace(x-1.7,x+1.7,6),zz); pr=np.where(np.arange(51)%2==0,0,.022); patch('shutter',np.stack([A,np.broadcast_to((Y1-.05-pr)[:,None],A.shape),B],-1),np.stack([A,B],-1),[(.44,.56,.52),(.70,.50,.38),(.50,.55,.66)][i%3],0,None,(3.4,2.5)); [box((x+q,Y1-.06,1.25),(.09,.12,2.5),'steel',DK,.006,lm=False) for q in(-1.7,1.7)]; box((x,Y1-.09,.06),(3.4,.06,.10),'steel',DK,.006,lm=False)
        else:
            box((x,Y1-.03,1.2),(3.0,.05,2.2),'lampw',tuple(.07*np.array(lit)),.006,lm=False); box((x,Y1-.05,.22),(3.1,.10,.44),'plank',(.45,.36,.28),.008)
            for q in np.linspace(-1.5,1.5,13): bar((x+q,Y1-.08,.1),(x+q,Y1-.08,2.35),.035 if abs(q)%1 else .07,.03,'plank',(.42,.33,.26))
            for z in(.45,1.3,2.33): bar((x-1.55,Y1-.09,z),(x+1.55,Y1-.09,z),.05,.03,'plank',(.42,.33,.26))
        if m=='stuc':      # 腰板・とい・電気の 箱・はり紙：のっぺりした 壁に しない
            q=a+.12
            while q<b-.1: 
                l=min(.19,b-.1-q); k_=r7.uniform(.75,1.1)
                if abs(q+l/2-x)>1.62+(.12 if g else 0): box((q+l/2,Y1-.03,.52),(l-.012,.05,1.04),'plank',(.46*k_,.36*k_,.28*k_),.005,skip='bn',step=0)
                q+=.19
            [bar((u,Y1-.07,1.07),(v,Y1-.07,1.07),.05,.05,'plank',(.42,.33,.26)) for u,v in((a+.1,x-1.72),(x+1.72,b-.1))]
            box((a+.72,Y1-.07,1.75),(.32,.13,.46),'paint',(.52,.54,.50),.012,lm=False); tube([(a+.72,Y1-.06,1.98),(a+.72,Y1-.06,h-.5)],.018,'steel',(.5,.5,.48),7); sig(['p1','p2'][i%4>1],(b-.95,Y1-.012,1.78),(1,0,0),z3,.46,.69,.003)
        tube([(b-.22,Y1-.12,h-.3),(b-.22,Y1-.12,.18),(b-.22,Y1-.24,.08)],.045,'steel',(.36,.38,.36),9)
        n=int(w*.55/.24); L=w*.55; cl=[(.52,.13,.09),(.10,.26,.24),(.16,.22,.36)][i%3]
        for j in range(n): P=np.array([[(x-L/2+(j+q)*L/n,Y1-t*.72,2.70-t*.25+.02*math.sin(j*2.1)*t) for q in(0,1)] for t in(0,.5,1)]); c_=cl if j%2 else (.86,.82,.72); patch('rope',P,P[...,:2],c_,0,None,None,flip=True); patch('rope',P,P[...,:2],c_,0,None,None)
    for n_,x,w_,h_ in(('s2',-17.7,2.9,.60),('s1',-10.8,3.7,.58),('s3',-3.9,3.9,.61),('s4',10.1,3.1,.64)): [bar((x+q*w_*.4,Y1,3.12),(x+q*w_*.4,Y1-.36,3.12),.04,.04,'steel',DK) for q in(-1,1)]; box((x,Y1-.38,3.06),(w_+.12,.07,h_+.10),'plank',(.42,.32,.25),.01,lm=False); sig(n_,(x,Y1-.418,3.06),(1,0,0),z3,w_,h_,.004)
    for x in(-7.35,13.6): box((x,Y1-.42,2.75),(.07,.62,1.24),'plank',(.42,.32,.25),.008,lm=False); [sig('s5',(x+q*.037,Y1-.42,2.75),(0,q*1.,0),z3,.56,1.12,.004) for q in(-1,1)]
    solid((0,Y1+.2,5),(2*XB+2,.4,10))
    r=np.random.default_rng(5)
    for row in range(5):
        for k in range(-7,8):
            with at(T(0,0,2.0+row*3.6)): house(k*8.6+r.normal(0,1.)+(row%2)*4,Y1+9+row*9.5+r.uniform(0,2),r.uniform(6.4,8.4),r.uniform(5.6,7),r.choice([3.,5.6,5.6]),r.normal(0,.08),int(r.integers(9)),'stuc','kawa',lit=r)
        P=np.array([[(x,Y1+4+row*9.5+t*9.6,1.7+row*3.6+(0 if t<.75 else (t-.75)*14.4)) for x in np.linspace(-78,78,12)] for t in(0,.75,1)]); patch('dirt',P,P[...,:2],(.42,.46,.28),0,None,None)
    for s in(-1,1):
        for k,(x,y,w,d,h) in enumerate(((29,9,9,8,5.6),(30,-1.5,10,9,7.6),(41,3,9,9,5.6),(41,-7,10,8,5.6),(52,4,10,10,8))): house(s*x,y,w,d,h,1.571+r.normal(0,.05),k*2+(s>0),'stuc' if k%2 else 'brickw','kawa',lit=r)
def build():
    ground_(); ware(); side(-1); side(1); town()
    n0=len(lib.MATS.get('yellow',[]))
    with at(T(0,2.2,0),dens=.6): crane()
    for d in lib.MATS['yellow'][n0:]: d['T']=d['T']*np.array([.60,.74,.86])   # 橙の 斑が 目立つので、潮で 色あせた 灰みの 黄に
    lowb(-1.9,-6.2,.3); lowb(2.0,-8.9,-.2); concr(-2.2,-2.0,.1); concr(2.3,-1.4,-.15); crate(.1,-11.4,0,1.2,.2); crate(-1.2,-11.6,0,1.05,-.1); crate(-.1,14.0,0,1.2,.1)
    PROP.append(('covered_car',T(-.4,1.0,0,1.52),None)) if 0 else None
    P=lambda n,*a,o=None:PROP.append((n,T(*a),o)); P('hand_truck',5.6,1.9,0,2.6); P('water_manhole_cover',-9.3,-.6,0,0); P('water_manhole_cover',9.0,.8,0,0); P('ocean_buoy',-16.9,-12.0,.62,.6,.0,1.35); solid((-16.9,-12.0,.5),(1.3,1.,1.)); P('portable_generator',5.9,-10.6,0,.4); solid((5.9,-10.6,.3),(.8,.6,.6),.4); P('lateral_sea_marker',-24,-40,-1.4,0); P('ocean_buoy',4,-33,-1.3,0)
    for x,y,r_ in((-8.0,-12.0,.42),(8.3,-11.9,.38)): t=np.linspace(0,2*np.pi*13,420); R=r_-.045*((t/(2*np.pi))%4)-.02; tube(np.c_[x+R*np.cos(t),y+R*np.sin(t),.028+.05*np.floor(t/(2*np.pi)/4)+.004*np.sin(t*1.7)],.026,'rope',(1,1,1),7)
    ship(31,-19.6,0.)
    with at(lm=True,dens=.22,far=True):
        for x,y,L,t,n in((-32,-9,12.19,BLU,3),(-36,-9,12.19,RED,2),(-40,-9,12.19,TEAL,3),(33,-8,12.19,ORG,2),(37,-8,12.19,GRY,3)):
            for k in range(n): container(x,y,k*2.595,1.571+r7.normal(0,.008),L,[t,GRY,RED][k],None,'id0',nocol=True,far=True)
    with at(T(-58,0,0,.4)): crane(True)
    with at(T(66,2,0,-.7)): crane(True)
    A=np.linspace(-110,20,60); B=np.linspace(-1,1,4); Q=np.stack([np.stack([A,np.full_like(A,-92)+b*4+np.sin(A*.9)*.4,np.where(abs(b)<.5,1.0,-2.0)+r7.normal(0,.25,60)],-1) for b in B])
    with at(lm=True,dens=.22,far=True): patch('conw',Q,Q[...,:2],(.5,.5,.5),0,None,(20,3)); tube([(20,-92,0),(20,-92,2),(20,-92,2.2),(20,-92,11),(20,-92,11.2),(20,-92,12.2),(20,-92,12.4),(20,-92,14)],[2.4,2.4,1.5,1.0,1.5,1.5,.8,.7],'paint',(.62,.12,.09),18)
    # 町の 電線
    for a,b in(((-13.6,14.4,7.6),(13.6,14.4,7.6)),((-13.6,14.4,7.6),(-24,12,8.4)),((13.6,14.4,7.6),(24,12,8.4)),((-13.6,14.4,7.4),(-5.6,11.4,6.4)),((13.6,14.4,7.4),(5.6,11.4,6.4))):
        for q in(-.4,.4): tube(catenary(np.array(a)+[0,q,0],np.array(b)+[0,q,0],.55,17),.011,'black',(.02,.02,.02),4)
    seg((-20.2,-12.4,0),(-20.2,-12.4,8.5),.05,'paint',WHT,10); seg((20.2,-12.4,0),(20.2,-12.4,8.5),.05,'paint',WHT,10); [solid((s*20.2,-12.4,1.5),(.14,.14,3)) for s in(-1,1)]
    fl(4.6,-3.8,6.45,.25,.55,-1,COLD,380,70); fl(-4.6,-3.8,6.45,-.25,.55,-1,COLD,380,70); walll(-3.0,11.75,4.4,1,0) if 0 else None
    for s in(-1,1): lamp(s*17.6,11.6,2.6,0,.02,-1,WARM,210,80,'hang'); seg((s*17.6,11.6,2.82),(s*17.6,11.6,2.70),.008,'black',(.02,.02,.02),6); tube([(s*17.6,11.6,2.72),(s*17.6,11.6,2.68),(s*17.6,11.6,2.58)],[.03,.10,.21],'steel',(.12,.17,.15),22); tube([(s*17.6,11.6,2.66),(s*17.6,11.6,2.61),(s*17.6,11.6,2.57)],[.03,.05,.03],'lampw',WARM,12,cap=True)
    B=lambda n,x,y,z=0,a=0:BRK.append(dict(m=n,p=[x,y,z],a=a))
    for a in(('Barrel_01',-9.3,-6.4),('Barrel_01',9.4,-6.2),('Barrel_02',-15.2,-6.2),('Barrel_02',15.4,-6.4),('Barrel_01',-5.6,10.6,.02),('Barrel_02',5.7,10.5,.02),('small_lpg_tank',-13.2,-1.8),('small_lpg_tank',13.3,-1.6),('plastic_crate_01',-2.5,4.0,.02,.3),('plastic_crate_03',2.6,3.4,.02,.4),('cardboard_box_01',-19.4,12.0,.84,.3),('cardboard_box_01',19.5,11.6,.84,.8),('metal_jerrycan_green',-6.2,13.9,0,.4),('industrial_pastic_container',6.6,14.2,0,.2),('Barrel_01',-19.7,4.9),('Barrel_01',19.8,4.6),('plastic_crate_01',-7.9,1.2,0,.5),('plastic_crate_03',7.8,.9,0,.2)): B(*a)
L_=lambda s:[min(s*14.65,s*20.55),max(s*14.65,s*20.55),-14.65,-9.45,-.1,2.9,1.5,.012]
CFG=dict(map='pier',vm=7.4,lift=[[-6.3,6.3,-11.3,-2.7,-.1,6.6,1.55,.014],L_(-1),L_(1)],light='eve',b=[-20.8,20.8,-14.8,12.9],bx=[-21.6,21.6,-15.6,13.8],sb=[-22,22,-16,14],nb=[-20.7,20.7,-14.7,12.8],sea=[-520,13.7,520,520,-1.55],pz=[.4,1.6,3.6,7.2],grid=[-22.,23,-14.,15,2.],nh=7.6,q=0,top=10.,rain=0,drz=1,wet=.78,fog=.0075,sq=0,shed=[-6.3,6.3,-11.3,-2.7,-.2,6.6],env=[[0,3.2,-6.6],[-9,3.2,5]],
 sp=[[[-20.3,-14.6,-7.2,5.2,0]],[[14.6,20.3,-7.2,5.2,0]]],spm=[[-20.3,-15,-5,11,0],[15,20.3,-5,11,0],[-14,-9.5,-14.3,-11.6,0],[9.5,14,-14.3,-11.6,0]],
 zone=[['A',-14.4,0,5.9,2.8],['B',0,0,-5.6,3.2],['C',14.4,0,5.9,2.8]],site=[['A',16.6,0,5.6],['B',9.6,0,-12.6]],flag=[[-20.2,8.5,12.4,0],[20.2,8.5,12.4,1]],water=[(-300,-300,300,-13.6,-1.55)],gr=[])
