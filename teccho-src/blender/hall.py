# 訓練場：まっすぐな 屋内の 射撃場（撃つ所 → 5・10・20・30・40m の 的）。対戦には 使わない
from map import *
import lib
W2=5.05; X0,X1=-24.15,24.15; H=3.5; CX=-17.4; ST=-18.05; LANE=[(5,3.8),(10,1.9),(20,0.),(30,-1.9),(40,-3.8)]
CON=(.95,.97,1.); LOWC=(.30,.42,.42); UPC=(1.,.98,.93); NEU=[1.,.90,.76]; WIN=[(1.1,3.1,1.95,3.0),(3.9,5.9,1.95,3.0)]
def flat(x0,x1,y0,y1,mat,z,tint,st=1.,up=1,uo=(0,0)):
    A,C=np.meshgrid(np.linspace(x0,x1,max(1,int((x1-x0)/st))+1),np.linspace(y0,y1,max(1,int((y1-y0)/st))+1)); patch(mat,np.stack([A,C,A*0+z],-1),np.stack([A+uo[0],C+uo[1]],-1),tint,0,np.broadcast_to(z3*up,(*A.shape,3)),(x1-x0,y1-y0),flip=up<0)
def tubeL(x,y,z,l,ax=0,c=(1.,.95,.86)):   # 天井の 蛍光灯（2本）
    s=(l,.24,.05) if ax==0 else(.24,l,.05); box((x,y,z),s,'paint',WHT,.008,lm=False)
    for o in(-.06,.06): a=(x-l/2+.05,y+o,z-.045) if ax==0 else(x+o,y-l/2+.05,z-.045); b=(x+l/2-.05,y+o,z-.045) if ax==0 else(x+o,y+l/2-.05,z-.045); seg(a,b,.017,'lampw',c,8,.6)
def shell():
    flat(X0,X1,-W2,W2,'innf',0,CON); flat(X0,X1,-W2,W2,'inn',H,(1.,1.,.98),up=-1); box((0,0,H+.32),(X1-X0+.6,W2*2+.6,.3),'conc',CON,.01,skip='b',step=6,lm=False)
    [solid((0,q*11.2,2.),(49,12,4.)) for q in(-1,1)]; solid((0,0,-.25),(49,11,.5)); solid((0,0,H+.2),(49,11,.4))
    t=.3; ha=W2+t/2; k=dict(tint=(.6,.6,.6),step=1.6)
    for z0,z1,c in((0,1.25,LOWC),(1.25,H,UPC)):
        wall((X0-t,-ha),(X1+t,-ha),z0,z1,t,'conw','inn',[(a+t,b+t,c0,c1) for a,b,c0,c1 in WIN] if z0 else (),tin=c,top=False,**k); wall((X1+t,ha),(X0-t,ha),z0,z1,t,'conw','inn',tin=c,top=False,**k)
        wall((X1+t/2,-ha),(X1+t/2,ha),z0,z1,t,'conw','conw',tin=(.4,.4,.4),top=False,**k); wall((X0-t/2,ha),(X0-t/2,-ha),z0,z1,t,'conw','inn',tin=c,top=False,**k)
    for s in(-1,1): box((0,s*(W2-.012),1.25),(X1-X0,.024,.07),'inn',(1.,.34,.06),.005,step=2); box((0,s*(W2-.015),.06),(X1-X0,.03,.12),'steel',DK,.005,step=2)
    for a,b,c0,c1 in WIN: window(X0+(a+b)/2,-ha,(c0+c1)/2,b-a,c1-c0,0,4,2,0)
def trap():   # 弾を 受ける 奥の 壁：ななめの 鉄板と ゴムの 山
    for i in range(6):
        with at(T(X1-.62,0,.55+i*.52,0,-.62)): box((0,0,0),(.86,W2*2-.1,.022),'plate',(.42,.42,.42),.004,step=1.4)
    for y in(-W2+.06,-2.85,-.95,.95,2.85,W2-.06): box((X1-.62,y,H/2),(.80,.05,H),'steel',DK,.006,step=1.2)
    a=np.linspace(-W2,W2,60); b=np.linspace(0,1,9); A,B=np.meshgrid(a,b); r=rng.normal(0,.018,A.shape); z=.52*np.sin(B*np.pi/2)**1.0+r*(B>0); x=X1-2.1+1.5*B; patch('rubber' if 0 else 'conc',np.stack([x,A,z],-1),np.stack([x,A],-1),(.13,.125,.12),0,None,(W2*2,1.6),flip=True)
    solid((X1-.3,0,H/2),(.6,W2*2,H)); solid((X1-1.1,0,.2),(1.2,W2*2,.4))
def lanes():
    # 撃つ台：木の天板・鉄の足。のりこえて 近づける
    box((CX,0,.93),(.50,W2*2,.05),'plank',(.72,.58,.42),.008,step=.9); box((CX+.20,0,.80),(.04,W2*2,.20),'steel',DK,.006,step=1.2); solid((CX,0,.48),(.50,W2*2,.96))
    for y in(-4.75,-2.85,-.95,.95,2.85,4.75):
        for x in(-.18,.18): box((CX+x,y,.45),(.06,.06,.90),'steel',DK,.005,lm=False)
        box((CX,y,1.10),(.44,.03,.29),'plank',(.62,.50,.37),.006,lm=False)
    box((CX+.12,0,.42),(.03,W2*2,.70),'inn',(.30,.42,.42),.004,step=1.2)
    box((ST-.75,0,.004),(.09,W2*2,.008),'yellow',(1,1,1),.001,skip='b',step=1.5)
    for y in(-2.85,-.95,.95,2.85): dquad('lw',((CX+22)/2+.2,y,.004),(1,0,0),(0,1,0),39.,.05,.004,40)
    for d in(5,10,15,20,25,30,35,40): 
        dquad('line',(ST+d,0,.004),(0,-1,0),(1,0,0),W2*2,.10 if d in(5,10,20,30,40) else .04,.005,12)
        if d in(5,10,20,30,40): [dquad(f'd{d}',(ST+d-.42,s*4.66 if 1 else 0,.004),(0,-1,0),(1,0,0),.62,.62,.005,3) for s in(-1,1)]
    for d,y in LANE:   # 的の上の 札（遠いほど 大きく）
        q=.52+.40*(d-5)/35; w=1.0+.75*(d-5)/35; x=ST+d+.35; z=(2.88 if d==10 else 3.12)-q/2; box((x,y,z),(.03,w,q),'black',(.012,.016,.018),.006,lm=False); dquad(f'd{d}',(x-.016,y,z),(0,-1,0),z3,q*1.12,q*1.12,.003,2)
        for s in(-.42,.42): seg((x,y+s,z+q/2-.02),(x,y+s,H),.007,'steel',DK,6)
def ceil():
    for x in np.arange(-22,23,4.): ibeam((x,-W2,H-.14),(x,W2,H-.14),.14,.24,'steel',(.24,.27,.27))
    for x in(-8.6,2.6):   # 音と はね弾を ふせぐ 板
        with at(T(x,0,3.05,0,.55)): box((0,0,0),(.62,W2*2-.1,.05),'plank',(.95,.86,.74),.006,step=1.)
    P=np.array([(-23.6,4.80,3.2),(-10,4.80,3.2),(6,4.80,3.2),(23.2,4.80,3.2)]); tube([P[0]+(P[-1]-P[0])*q for q in np.linspace(0,1,40)],.16,'paint',(.50,.52,.52),20)
    for x in np.arange(-22.6,23,2.): tube([(x-.03,4.80,3.2),(x+.03,4.80,3.2)],.175,'steel',STL,20)
    for z,r in((3.2,.022),(3.12,.014),(3.05,.014)): seg((-23.9,-W2+.07,z),(23.6,-W2+.07,z),r,'steel',STL,8,1.2)
    for x in np.arange(-22.,23,2.):
        for y in(-2.85,.95): tubeL(x,y,H-.33,1.5)
    for x in(-20.4,): [bulk(x,y,H-.05,120) for y in(-2.6,2.6)]
    for d,y in LANE: fl(ST+d-1.7,y+.95*(-1 if y>0 else 1),3.12,1.,-.45*(-1 if y>0 else 1),-1.,NEU,70,50)
    for x in(-6.3,5.,15.5): bulk(x,-.4,H-.05,90)
def bulk(x,y,z,e):
    lamp(x,y,z-.24,0,.02,-1,NEU,e,82,'hang'); seg((x,y,z+.02),(x,y,z-.12),.02,'steel',DK,8); tube([(x,y,z-.10),(x,y,z-.12),(x,y,z-.20)],[.05,.17,.19],'steel',(.10,.16,.15),24); tube([(x,y,z-.15),(x,y,z-.205)],[.06,.085],'lampw',NEU,14,cap=True)
def back():   # 撃つ所の うしろ
    PROP.append(('steel_frame_shelves_03',T(-23.6,-1.3,0,math.pi/2),None)); solid((-23.6,-1.3,1.),(.6,1.6,2.))
    PROP.append(('worn_metal_rack',T(-23.55,2.1,0,math.pi/2),None)); solid((-23.55,2.1,.9),(.6,1.4,1.8))
    box((-21.7,3.6,.76),(1.6,.75,.05),'plank',(.66,.52,.38),.008,step=.6); [box((-21.7+a,3.6+b,.37),(.05,.05,.74),'steel',DK,.004,lm=False) for a in(-.72,.72) for b in(-.31,.31)]; solid((-21.7,3.6,.4),(1.6,.75,.8))
    box((-21.9,-4.72,.44),(2.2,.36,.05),'plank',(.66,.52,.38),.008,step=.6); [box((-21.9+a,-4.72,.21),(.05,.30,.42),'steel',DK,.004,lm=False) for a in(-.9,.9)]; solid((-21.9,-4.72,.24),(2.2,.36,.48))
    PROP.append(('korean_fire_extinguisher_01',T(-19.2,4.78,0,-1.57),None)); solid((-19.2,4.82,.3),(.25,.25,.6))
    # とびら
    box((X0+.04,-3.6,1.05),(.06,1.0,2.1),'paint',(.16,.22,.22),.012,step=.7); box((X0+.03,-3.6,1.08),(.05,1.16,2.2),'steel',DK,.01,lm=False); seg((X0+.12,-3.95,1.0),(X0+.12,-3.95,1.2),.014,'steel',STL,8)
    dquad('warn',(X0+.075,-3.6,1.55),(0,1,0),z3,.34,.34,.003,2)
    crate(-20.1,4.55,0,.62,.08)
def build():
    lib.STATE['dens']=1.; shell(); trap(); lanes(); ceil(); back()
CFG=dict(map='hall',b=[-23.6,22.8,-4.75,4.75],sea=[300,300,301,301,-30],pz=[.35,1.4,2.3,3.05],nh=.5,q=0,top=4.,rain=0,wet=0,fog=.0022,sq=0,shed=[-60,60,-30,30,-3,9],env=[[-19.5,1.7,0],[-6,1.7,0]],sp=[[[-20,-18.2,-3,3,0]],[[0,18,-4,4,0]]],zone=[['A',0,0,0,3],['B',0,0,0,3],['C',0,0,0,3]],site=[['A',0,0,0],['B',4,0,0]],flag=[],still=1,lampE=26,lane=dict(x=ST,z=0,L=40,b=[[d,-y] for d,y in LANE]),water=[(300,300,301,301,-30)])
