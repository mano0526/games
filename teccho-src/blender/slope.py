# 鐘ヶ坂：海を 見おろす 坂の町。通りが 4段（0・2.6・5.2・7.8m）。家の 屋上は 1つ上の 通りと つながっている
from map import *
import lib
from yard import house,pole,concr
from sig import sig
from quarry import nz2
x3=np.array([1.,0,0]); y3=np.array([0,1.,0]); H=2.6; Z=[0,H,2*H,3*H]; XB=30.; Y0,Y1=-17.,20.; YE=[-8.,3.,13.]      # 段の ふちの y
STO=(.86,.84,.80); PL=[(1.35,1.30,1.18),(1.30,1.12,.82),(.92,1.16,1.14),(1.32,1.02,.92),(.88,1.02,1.16)]; GRY=(.62,.60,.57); r6=np.random.default_rng(66)
def flat(x0,x1,y0,y1,z,mat='cobble',tint=STO,st=1.2,up=1,amp=0):
    x0,x1=min(x0,x1),max(x0,x1); X,Y=np.meshgrid(np.linspace(x0,x1,max(2,int((x1-x0)/st)+1)),np.linspace(y0,y1,max(2,int((y1-y0)/st)+1))); patch(mat,np.stack([X,Y,X*0+z+amp*nz2(X,Y)],-1),np.stack([X,Y],-1),tint,0,np.broadcast_to(z3*up,(*X.shape,3)),(x1-x0,y1-y0),flip=up<0)
def vert(p0,p1,z0,z1,mat='brickw',tint=GRY,s=1,st=1.1):      # 進む向きの 右が 表。s<0 は 左右を 入れかえた 時
    if s<0: p0,p1=p1,p0
    p0=np.array([*p0,0.]); p1=np.array([*p1,0.]); L=np.linalg.norm(p1-p0); u=(p1-p0)/L; n=np.cross(u,z3); A,B=np.meshgrid(np.linspace(0,L,max(2,int(L/st)+1)),np.linspace(z0,z1,max(2,int((z1-z0)/st)+1))); P=p0+u*A[...,None]+z3*B[...,None]; patch(mat,P,np.stack([A+p0[0]*.3,B],-1),tint,0,np.broadcast_to(n,P.shape),(L,z1-z0))
def so(x0,x1,y0,y1,z0,z1): solid(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),(abs(x1-x0),abs(y1-y0),z1-z0))
def W(s,p,q,z0,z1,mo,mi,op=(),tint=(1,1,1),tin=(1,1,1),th=.24):      # 壁。口は p からの 長さ。左右を 入れかえても 表うらが 合う
    L=math.hypot(q[0]-p[0],q[1]-p[1]); P,Q=(s*p[0],p[1]),(s*q[0],q[1])
    if s<0: P,Q=Q,P; op=[(L-b,L-a,c,d) for a,b,c,d in op][::-1]
    wall(P,Q,z0,z1,th,mo,mi,op,tint=tint,tin=tin,step=1.3)
def cope(x0,x1,y,z,s=1): box((s*(x0+x1)/2,y,z+.02),(x1-x0,.34,.10),'granite',(.80,.78,.73),.02,skip='b',step=1.6)
def steps(xc,w,y0,y1,z0,z1,mat='cobble'):      # 石の 段。y0→y1 へ のぼる
    n=int(round((z1-z0)/.186)); d=(y1-y0)/n
    for i in range(n): box((xc,(y0+d*i+y1)/2,z0+(z1-z0)*(i+.5)/n),(w,y1-y0-d*i,(z1-z0)/n),'granite',tuple(np.array((.84,.80,.73))*r6.uniform(.9,1.08)),.014,skip='b',step=1.2)
    ramp((xc,y0-d*.75,z0),(xc,y1-d*.75,z1),w)      # 段の かどに 足が のる 高さ
def lamp_post(x,y,z,k=1,e=330):      # 坂の 街灯
    seg((x,y,z),(x,y,z+3.0),.045,'steel',(.12,.15,.15),12); box((x,y,z+.12),(.2,.2,.24),'steel',(.12,.15,.15),.02,lm=False); solid((x,y,z+1.5),(.16,.16,3.)); tube([(x,y,z+3.0),(x,y,z+3.07),(x,y,z+3.36),(x,y,z+3.42),(x,y,z+3.5)],[.05,.11,.17,.2,.03],'steel',(.12,.15,.15),14); tube([(x,y,z+3.09),(x,y,z+3.33)],[.10,.15],'lampw',WARM,14); lamp(x,y,z+3.02,0,.02,-1,WARM,e,80,'hang')
def planter(x,y,z,w,a=0):      # 植えこみ：れんがの 箱と 葉
    with at(T(x,y,z,a)):
        box((0,0,.26),(w,.56,.52),'brickw',(.95,.85,.78),.02,skip='b',step=.9); solid((0,0,.42),(w,.56,.84)); box((0,0,.5),(w-.12,.44,.06),'dirt',(.45,.36,.28),.01,lm=False)
        V=[];F=[];C=[]
        for i in range(int(13*w)):      # 枝：土から のびて、そこに 葉が つく
          b0=np.array([(i+r6.uniform(.2,.8))/int(13*w)*(w-.2)-w/2+.1,r6.uniform(-.13,.13),.50]); lean=np.array([r6.normal(0,.13),r6.normal(0,.11),r6.uniform(.26,.50)]); bow=np.array([r6.normal(0,.05),r6.normal(0,.05),0]); br_=lambda t:b0+lean*t+bow*math.sin(t*math.pi); tube([br_(t) for t in np.linspace(0,.96,5)],[.009,.008,.006,.005,.003],'plank',(.20,.14,.09),5)
          for j in range(24):
            q=br_(.22+.78*(j+r6.random())/24)+r6.normal(0,.022,3); d=nrm(r6.normal(0,1,3)*[1,1,.5]); e=nrm(np.cross(d,r6.normal(0,1,3))); L_,w_=r6.uniform(.06,.115),r6.uniform(.017,.030); k=len(V); V+=[q,q+d*L_*.5+e*w_,q+d*L_,q+d*L_*.5-e*w_]; F+=[[k,k+1,k+2],[k,k+2,k+3],[k+2,k+1,k],[k+3,k+2,k]]; c=np.array((.10,.17,.05))*r6.uniform(.6,1.5)*(1 if r6.random()<.93 else 3); C+=[c*.6,c,c*1.1,c]
        V=np.array(V); mesh('rubber',V,F,V[:,:2]*0,np.array(C),0,np.tile(z3,(len(V),1)))
def laundry(a,b,z):      # 物ほし
    a=np.array([*a,z]); b=np.array([*b,z]); c=catenary(a,b,.18,17); tube(c,.006,'black',(.6,.6,.56),5)
    for i in range(2,15,3):
        p,q=c[i],c[i+2]; h=r6.uniform(.5,.85); col=[(.80,.78,.72),(.30,.40,.52),(.62,.24,.18),(.75,.66,.42)][int(r6.integers(4))]; A=np.linspace(0,1,7); B=np.linspace(0,1,6); n=nrm(np.cross(q-p,z3)); P=np.array([[p+(q-p)*u-z3*v*h+n*(.05*math.sin(u*9+i)*v) for u in A] for v in B]); U=np.stack(np.meshgrid(A*.6,B*h),-1); patch('rope',P,U,col,0,None,None); patch('rope',P,U,col,0,None,None,flip=True)
def door(s,x,y,z,a,c):      # あいたままの 戸
    with at(T(s*x,y,z,a)): box((.42,0,1.02),(.84,.045,2.04),'plank',c,.01,lm=False); box((.42,0,1.5),(.5,.05,.6),'glass2',(.05,.06,.06),.005,lm=False)
def shopfront(s,x0,x1,y,z,name,c):      # 店の ひさしと 看板
    with at(T(s*(x0+x1)/2,y,z)):
        L=x1-x0; n=int(L/.24); 
        for i in range(n): P=np.array([[(-L/2+(i+k)*L/n,-t*1.05,2.44-t*.38+.02*math.sin(i*2.1)*t) for k in(0,1)] for t in(0,.5,1)]); col=c if i%2 else (.86,.82,.72); U=P[...,:2]; patch('rope',P,U,col,0,None,None,flip=True); patch('rope',P,U,col,0,None,None)
        [seg((q,0,2.2),(q,-1.02,2.07),.014,'steel',DK,6) for q in(-L/2+.05,L/2-.05)]
def chim(x,y,z,w,d):      # 屋上の れんがの 煙突：石の ふたと 土管
    box((x,y,z+.5),(w,d,1.0),'brickw',GRY,.02,skip='b',step=.8); box((x,y,z+1.05),(w+.14,d+.14,.10),'granite',(.80,.78,.73),.02,step=.8); solid((x,y,z+.55),(w,d,1.1))
    for q in(-.27,.27): tube([(x+q*w,y,z+1.08),(x+q*w,y,z+1.42)],.13,'terr',(1.5,.95,.7),14); tube([(x+q*w,y,z+1.38),(x+q*w,y,z+1.44)],.155,'terr',(1.4,.9,.66),14,cap=True)
def side(s):
    c1,c2,c3=(PL[0],PL[1],PL[2]) if s>0 else (PL[3],PL[4],PL[1])
    X=lambda a,b:(min(s*a,s*b),max(s*a,s*b)); f=lambda a,b,y0,y1,z,m='cobble',t=STO,**k:flat(*X(a,b),y0,y1,z,m,t,**k); b=lambda a,b_,y0,y1,z0,z1:so(*X(a,b_),y0,y1,z0,z1)
    # ---- 1段目の 上（2.6m）。下に 店が 入る：x 7〜15, y −8〜−3.2
    SX,SY=(7.3,8.5),(-3.2,1.0)      # 店の おくの 石段：上の 家の 中へ
    def fh(a,b_,y0,y1,z,m,t,h): x0,x1=X(a,b_); u,v=X(*SX); pan((x0,y0,z),(1,0,0),(0,1,0),x1-x0,y1-y0,m,t,(0,0,1),[(u-x0,v-x0,h[0]-y0,h[1]-y0)],1.2)
    fh(2.2,XB,-8,3,H,'cobble',STO,(-2.45,SY[1])); b(2.2,7,-8,3,0,H); b(15,XB+.5,-8,3,0,H); b(7,SX[0],-3.2,3,0,H); b(SX[1],15,-3.2,3,0,H); b(*SX,SY[1],3,0,H); b(*SX,-3.2,-2.45,H-.22,H); b(7,15,-8,-3.2,H-.22,H)
    steps(s*7.9,1.2,-3.2,SY[1],0,H); vert((s*SX[0],-3.2),(s*SX[0],SY[1]),0,H,'stuc',(.86,.84,.78),s); vert((s*SX[1],SY[1]),(s*SX[1],-3.2),0,H,'stuc',(.86,.84,.78),s); f(*SX,-3.2,-2.45,H-.22,'plaster',(.8,.78,.72),up=-1); vert((s*SX[1],-2.45),(s*SX[0],-2.45),H-.22,H,'stuc',(.86,.84,.78),s)
    x_=s*10.6; lamp(x_,-5.4,H-.62,0,.02,-1,WARM,260,84,'hang'); seg((x_,-5.4,H-.22),(x_,-5.4,H-.42),.008,'black',(.02,.02,.02),6); tube([(x_,-5.4,H-.40),(x_,-5.4,H-.44),(x_,-5.4,H-.54)],[.03,.10,.21],'steel',(.12,.17,.15),22); tube([(x_,-5.4,H-.47),(x_,-5.4,H-.54),(x_,-5.4,H-.58)],[.035,.055,.02],'lampw',WARM,12); box((s*7.36,-1.6,2.0),(.09,.22,.16),'lampw',(1.6,1.05,.6),.02,lm=False); box((s*7.9,-3.0,H-.25),(.5,.12,.05),'lampw',(1.6,1.05,.6),.01,lm=False)
    railing((s*7.22,-2.4,H),(s*7.22,.95,H)); railing((s*8.58,-2.4,H),(s*8.58,.95,H))
    vert((s*2.2,-8),(s*7,-8),0,H,s=s); vert((s*15,-8),(s*XB,-8),0,H,s=s); cope(2.2,XB,-8.05,H,s)
    W(s,(7,-8),(15,-8),0,H-.1,'stuc','stuc',[(.8,2.1,0,2.12),(2.6,5.4,.8,2.0),(5.9,7.2,0,2.12)],c1,(.86,.84,.78)); f(7,15,-7.9,-3.2,.012,'terr',(1.3,1.1,.9)); f(7,15,-7.9,-3.2,H-.22,'plaster',(.8,.78,.72),up=-1)
    vert((s*7,-3.2),(s*SX[0],-3.2),0,H-.2,'stuc',(.86,.84,.78),s); vert((s*SX[1],-3.2),(s*15,-3.2),0,H-.2,'stuc',(.86,.84,.78),s); vert((s*7,-7.9),(s*7,-3.2),0,H-.2,'stuc',(.86,.84,.78),s); vert((s*15,-3.2),(s*15,-7.9),0,H-.2,'stuc',(.86,.84,.78),s)
    window(s*11,-8,1.4,2.8,1.2,0,6,2,.25); shopfront(s,9.2,12.8,-8.13,0,'',(.52,.13,.09) if s>0 else (.10,.26,.24)); box((s*11,-6.0,.5),(3.2,.55,1.),'plank',(.62,.5,.4),.012,skip='b',col=True,step=.8); box((s*13.6,-3.5,1.),(2.,.4,2.),'plank',(.55,.45,.36),.012,skip='b',col=True,step=.8); [box((s*(12.9+i*.26),-3.68,.55+j*.5),(.16,.14,.24),'paint',tuple(.55*np.array(PL[(i+j)%5])),.01,lm=False) for i in range(6) for j in range(3)]
    # 石の 坂と、海ぎわの 通り
    a_,e_,w=16.4,23.4,2.4; y=-8-w/2; P=np.array([[(s*x,yy,(x-a_)/(e_-a_)*H) for x in np.linspace(a_,e_,9)] for yy in(y-w/2,y,y+w/2)]); patch('cobble',P,P[...,:2],STO,0,None,(e_-a_,w),flip=s<0); ramp((s*a_,y,0),(s*e_,y,H),w); P=np.array([[(s*x,y-w/2,(x-a_)/(e_-a_)*H*t) for x in np.linspace(a_,e_,9)] for t in(0,.5,1)]); patch('brickw',P,P[...,[0,2]],GRY,0,np.broadcast_to(-y3,P.shape),(e_-a_,H*.7),flip=s<0)
    f(e_,26.4,-10.4,-7.95,H); b(e_,26.4,-10.4,-8,0,H); vert((s*e_,-10.4),(s*26.4,-10.4),0,H,s=s); vert((s*26.4,-10.4),(s*26.4,-8),0,H,s=s); railing((s*(e_+.1),-10.3,H),(s*26.3,-10.3,H)); railing((s*26.3,-10.2,H),(s*26.3,-8.2,H)); [seg((s*x,y-w/2+.06,(x-a_)/(e_-a_)*H),(s*x,y-w/2+.06,(x-a_)/(e_-a_)*H+.95),.02,'steel',DK,8) for x in np.linspace(a_+.2,e_,6)]; seg((s*(a_+.2),y-w/2+.06,.95+.08),(s*e_,y-w/2+.06,H+.95),.024,'steel',DK,8)
    railing((s*2.9,-7.85,H),(s*6.8,-7.85,H)); railing((s*15.4,-7.85,H),(s*23.2,-7.85,H)); planter(s*11,-7.5,H,3.0)
    # ---- 2段目（5.2m）。家（x 4〜11.6, y −2.6〜3）の 屋上と つながる
    f(2.2,XB,3,13,2*H); b(2.2,XB+.5,3,13,0,2*H); vert((s*2.2,3),(s*4,3),H,2*H,s=s); vert((s*11.6,3),(s*XB,3),H,2*H,s=s); cope(11.6,XB,2.95,2*H,s); cope(2.2,4,2.95,2*H,s)
    W(s,(4,-2.6),(11.6,-2.6),H,2*H,'stuc','stuc',[(.8,1.9,H,H+2.12),(3.2,5.4,H+.85,H+2.05),(5.9,7.0,H,H+2.12)],c2,(.84,.82,.74)); W(s,(11.6,-2.6),(11.6,3),H,2*H,'stuc','stuc',[(2.,3.2,H+.9,H+2.0)],c2,(.84,.82,.74)); W(s,(4,3),(4,-2.6),H,2*H,'stuc','stuc',[(1.2,2.3,H,H+2.12)],c2,(.84,.82,.74)); vert((s*4.1,2.98),(s*11.5,2.98),H,2*H-.2,'stuc',(.88,.86,.80),s)
    fh(4.1,11.5,-2.5,3,H+.012,'plank',(.85,.72,.58),(-2.45,SY[1])); f(4.1,11.5,-2.5,3,2*H-.2,'plaster',(.82,.80,.74),up=-1); b(4,11.6,-2.6,3,2*H-.2,2*H); f(3.9,11.7,-2.7,3,2*H+.004,'terr',(1.25,1.15,1.0)); window(s*8.3,-2.6,H+1.45,2.2,1.2,0,4,2,.2); window(s*11.6,0.,H+1.45,1.2,1.1,math.pi/2,2,2,.1)
    [box((s*q[0],q[1],2*H+.42),(q[2],q[3],.84),'stuc',c2,.02,skip='b',col=True,step=1.) for q in((5.6,-2.55,3.4,.22),(10.4,-2.55,2.4,.22),(3.98,-1.2,.22,2.9),(11.62,-1.4,.22,2.5))]; laundry((s*5.,-1.2),(s*10.8,-1.0),2*H+1.95); [seg((s*q,-1.1,2*H),(s*q,-1.1,2*H+2.05),.03,'steel',(.4,.42,.42),8) for q in(5.,10.8)]; chim(s*9.6,1.9,2*H,1.4,1.4)
    box((s*5.5,1.9,H+.40),(1.8,.9,.80),'plank',(.6,.46,.34),.012,skip='b',col=True,step=.7); box((s*10.9,2.4,H+.95),(1.,.5,1.9),'plank',(.5,.4,.32),.012,skip='b',col=True,step=.7)
    stairs((s*20.4,1.9,H),(s*15.4,1.9,2*H),1.4); box((s*14.6,1.95,2*H-.03),(1.5,1.9,.06),'plate',(1,1,1),.005); so(*X(13.85,15.35),1.0,3.,2*H-.1,2*H); railing((s*13.9,1.05,2*H),(s*15.3,1.05,2*H)); railing((s*13.9,1.1,2*H),(s*13.9,2.9,2*H)); so(*X(16.6,19.),1.3,2.6,H,H+.02) if 0 else None
    rungs((s*25.6,3.),(0,-1),H,2*H); climb((s*25.6,2.55,H),(s*25.6,3.45,2*H)); railing((s*16.2,3.15,2*H),(s*25.,3.15,2*H)); railing((s*26.2,3.15,2*H),(s*29.8,3.15,2*H))
    # ---- 3段目（7.8m）。家（x 13〜21, y 7.4〜13）の 屋上と つながる
    f(2.2,24,13,Y1,3*H); b(2.2,24,13,Y1+1,0,3*H); b(24,XB+.5,13,Y1+1,0,2*H); f(24,XB,13,Y1,2*H); vert((s*24,13),(s*24,Y1),2*H,3*H,s=s); vert((s*2.2,13),(s*13,13),2*H,3*H,s=s); vert((s*21,13),(s*24,13),2*H,3*H,s=s); cope(2.2,13,12.95,3*H,s); cope(21,24,12.95,3*H,s)
    W(s,(13,7.4),(21,7.4),2*H,3*H,'siding','stuc',[(1.,2.1,2*H,2*H+2.12),(3.2,5.,2*H+.85,2*H+2.05),(5.9,7.,2*H,2*H+2.12)],c3,(.84,.82,.74)); W(s,(21,7.4),(21,13),2*H,3*H,'siding','stuc',[(1.8,2.9,2*H,2*H+2.12)],c3,(.84,.82,.74)); W(s,(13,13),(13,7.4),2*H,3*H,'siding','stuc',[(2.,3.2,2*H+.9,2*H+2.)],c3,(.84,.82,.74)); vert((s*13.1,12.98),(s*20.9,12.98),2*H,3*H-.2,'stuc',(.88,.86,.80),s)
    f(13.1,20.9,7.5,13,2*H+.012,'plank',(.8,.7,.58)); f(13.1,20.9,7.5,13,3*H-.2,'plaster',(.82,.80,.74),up=-1); b(13,21,7.4,13,3*H-.2,3*H); f(12.9,21.1,7.3,13,3*H+.004,'terr',(1.1,1.1,1.05)); window(s*17.1,7.4,2*H+1.45,1.8,1.2,0,4,2,.2); window(s*13,10.4,2*H+1.45,1.2,1.1,math.pi/2,2,2,.1)
    [box((s*q[0],q[1],3*H+.42),(q[2],q[3],.84),'stuc',c3,.02,skip='b',col=True,step=1.) for q in((15.4,7.45,4.6,.22),(20.2,7.45,1.6,.22),(12.98,9.8,.22,3.8),(21.02,10.6,.22,4.4))]; chim(s*17.2,10.2,3*H,1.6,1.1); box((s*16.6,10.4,2*H+.42),(1.8,.9,.84),'plank',(.6,.46,.34),.012,skip='b',col=True,step=.7); PROP.append(('steel_frame_shelves_03',T(s*20.2,12.5,2*H,0),None)); solid((s*20.2,12.5,2*H+.9),(1.,.5,1.8))
    stairs((s*28.4,9.2,2*H),(s*28.4,9.21,2*H),1.) if 0 else None
    steps(s*22.6,1.8,8.6,13.0,2*H,3*H); rungs((s*9.6,13.),(0,-1),2*H,3*H); climb((s*9.6,12.55,2*H),(s*9.6,13.45,3*H)); railing((s*2.6,13.15,3*H),(s*9.0,13.15,3*H)); railing((s*10.2,13.15,3*H),(s*12.9,13.15,3*H)); railing((s*23.9,13.2,3*H),(s*23.9,19.8,3*H))
    # 通りの 物
    planter(s*5.6,10.9,2*H,2.2); planter(s*9.4,5.0,2*H,2.4); planter(s*7.6,16.2,3*H,2.6,.0); planter(s*14.,16.6,3*H,2.2,1.57); planter(s*18.6,17.6,3*H,2.4); planter(s*22.,-1.4,H,2.4); planter(s*17.6,-3.8,H,2.2,1.57); planter(s*13.4,-1.,H,1.8,1.57)
    for x,y,z,q,a in((26.6,8.4,2*H,1.2,.1),(27.7,8.6,2*H,1.1,-.2),(26.9,8.4,2*H+1.2,.9,.3),(27.4,-2.6,H,1.2,.1),(4.6,-14.8,0,1.2,.2),(5.9,-14.9,0,1.1,-.1),(24.8,5.6,2*H,1.1,.2),(27.6,17.4,2*H,1.2,.1)): crate(s*x,y,z,q,a*s)
    concr(s*9.4,-12.2,.04*s); concr(s*18.4,-13.4,1.5); concr(s*26.6,-13.0,.1*s); PROP.append(('painted_wooden_bench',T(s*12.6,-16.2,0,0),None)); solid((s*12.6,-16.2,.4),(1.6,.5,.8)); PROP.append(('metal_trash_can',T(s*15.2,-7.0+0,H,1.57),None)); solid((s*15.2,-7.,H+.4),(.6,1.2,.8)); PROP.append(('exterior_aircon_unit',T(s*12.05,-1.9,H+.0,s*math.pi/2),None)); solid((s*12.1,-1.9,H+.35),(.4,.9,.7))
    lamp_post(s*20.6,-15.8,0); lamp_post(s*16.4,-6.6+.4,H,e=300); lamp_post(s*11.8,6.2,2*H,e=300)
def center():
    flat(-XB,XB,Y0,-8,0); so(-XB-1,XB+1,Y0-1,Y1+1,-.6,0); steps(0,4.4,-12.4,-8,0,H); flat(-2.2,2.2,-8,-1.4,H); so(-2.2,2.2,-8,3,0,H); steps(0,4.4,-1.4,3.,H,2*H); flat(-2.2,2.2,3,8.6,2*H); so(-2.2,2.2,3,13,0,2*H); steps(0,4.4,8.6,13,2*H,3*H); flat(-2.2,2.2,13,Y1,3*H); so(-2.2,2.2,13,Y1+1,0,3*H)
    for s in(-1,1):      # 段の わきの 低い 石がき
        for y0,y1,z in((-12.4,-8,0),(-1.4,3,H),(8.6,13,2*H)):
            P=np.array([[(s*2.42,y,z+t*(H*(y-y0)/(y1-y0)+.55)) for y in np.linspace(y0,y1,6)] for t in(0,.5,1)]); [patch('brickw',P+[d*.13*1.,0,0],P[...,1:],GRY,0,np.broadcast_to(np.array([d*1.,0,0]),P.shape),(y1-y0,1.6),flip=d<0) for d in(-1,1)]; bar((s*2.42,y0-.05,z+.58),(s*2.42,y1,z+H+.58),.34,.10,'granite',(.8,.78,.73))
            for k in range(5): yy=y0+(k+.5)*(y1-y0)/5; h=H*(k+.5)/5+.6; solid((s*2.42,yy,z+h/2),(.26,(y1-y0)/5,h))
    # てっぺんの 鐘
    for a in(-1,1):
        for b in(-1,1): box((a*1.7,16.6+b*1.5,3*H+1.55),(.24,.24,3.1),'plank',(.55,.42,.32),.02,step=.9,skip='b',col=True); box((a*1.7,16.6+b*1.5,3*H+.12),(.46,.46,.24),'granite',(.7,.68,.64),.03,lm=False)
    for a in(-1,1): bar((a*1.7,14.7,3*H+3.05),(a*1.7,18.5,3*H+3.05),.16,.22,'plank',(.5,.38,.3)); bar((-2.1,16.6+a*1.5,3*H+2.9),(2.1,16.6+a*1.5,3*H+2.9),.14,.20,'plank',(.5,.38,.3))
    R=np.array([[(x*(2.9-1.2*t-1.35*t*t+.0),16.6+y*(2.7-1.1*t-1.35*t*t),3*H+3.0+1.55*t**1.35) for x,y in((-1,-1),(-.5,-1),(0,-1),(.5,-1),(1,-1),(1,-.5),(1,0),(1,.5),(1,1),(.5,1),(0,1),(-.5,1),(-1,1),(-1,.5),(-1,0),(-1,-.5),(-1,-1))] for t in np.linspace(0,1,7)]); U=np.stack([np.broadcast_to(np.linspace(0,20,17),(7,17)),np.broadcast_to(np.linspace(0,3,7)[:,None],(7,17))],-1); patch('kawa',R,U,(.8,.84,.9),0,None,None); patch('plank',R-[0,0,.07],U,(.4,.32,.25),0,None,None,flip=True)
    t=np.linspace(0,1,14); tube([(0,16.6,3*H+2.55-1.25*q) for q in t],[.05+.31*math.sin(min(1,q*2.6)*math.pi/2)*(.92+.0*q)+.10*q**5 for q in t],'hull',(.16,.20,.15),28); seg((0,16.6,3*H+2.5),(0,16.6,3*H+2.95),.03,'steel',DK,8); solid((0,16.6,3*H+1.9),(.75,.75,1.3)); bar((-2.,16.6,3*H+2.95),(2.,16.6,3*H+2.95),.16,.2,'plank',(.5,.38,.3)); box((0,16.6,3*H+.22),(2.2,2.0,.44),'granite',(.74,.71,.66),.03,skip='b',col=True)
def edges():
    # 海ぎわ：低い 石の へい（こえられない）と、その先の 海
    for a in np.arange(-XB,XB-.1,3.): box((a+1.5,Y0-.15,.45),(2.98,.36,.90),'granite',tuple(np.array((.84,.80,.74))*r6.uniform(.9,1.06)),.03,skip='b',step=1.)
    solid((0,Y0-.2,.45),(2*XB+1,.4,.9)); solid((0,Y0-.25,6),(2*XB+2,.4,12),0,1); vert((-XB-30,Y0-.34),(XB+30,Y0-.34),-3,0,st=3)
    for s in(-1,1):      # 左右の はし：家の 壁と 石がき
        x=s*(XB+.1)
        for i,(y0,y1,z0,h) in enumerate(((Y0,-8,0,6.4),(-8,3,H,5.8),(3,13,2*H,5.4),(13,Y1,2*H,5.2))):
            vert((s*XB,y1),(s*XB,y0),z0,z0+h,'stuc' if i%2 else 'siding',PL[(i+(s>0)*2)%5],s,1.6); P=np.array([[(s*(XB-.35+t*4.),y,z0+h-.05+t*1.5) for y in np.linspace(y0-.3,y1+.3,4)] for t in(0,1)]); patch('kawa',P,P[...,:2],(1.,.98,.96),0,None,None,flip=s<0); patch('plank',P-[0,0,.06],P[...,:2],(.35,.3,.27),0,None,None,flip=s>0)
            for k in range(2): q=(s*(XB-.03),y0+(y1-y0)*(.28+.44*k),z0+1.7+(2.4 if h>6 else 1.7)*(k%2)); box(q,(.08,1.3,1.15),'glass2',(.06,.07,.08),.01,lm=False); [box((q[0]-s*.03,q[1]+e*.95,q[2]),(.06,.55,1.2),'plank',[(.12,.28,.26),(.42,.14,.10)][i%2],.01,lm=False) for e in(-1,1)]; box((q[0]-s*.05,q[1],q[2]-.64),(.14,1.5,.08),'granite',(.8,.78,.72),.01,lm=False)
        solid((s*(XB+.35),(Y0+Y1)/2,8),(.6,Y1-Y0+2,18))
    vert((-XB,Y1),(XB,Y1),2*H,3*H+3.4,'brickw',GRY,1,1.5); vert((-XB,Y1),(XB,Y1),0,.1,s=-1) if 0 else None; box((0,Y1+.05,3*H+3.45),(2*XB,.5,.14),'granite',(.78,.75,.7),.02,skip='b',step=3); solid((0,Y1+.35,10),(2*XB+2,.6,16))
    for q in((0,16.),(-9.,12.),(9.,12.)): pass
    r=np.random.default_rng(12)      # 坂の 上へ つづく 家なみ
    for row in range(5):
        for k in range(-7,8): x=k*8.6+r.normal(0,1.)+(row%2)*4; y=Y1+6+row*9.5+r.uniform(0,2); z=3*H+2.6+row*4.0; 
        for k in range(-7,8):
            x=k*8.6+r.normal(0,1.)+(row%2)*4; y=Y1+6+row*9.5+r.uniform(0,2); z=3*H+2.2+row*4.0
            with at(T(0,0,z)): house(x,y,r.uniform(6.4,8.4),r.uniform(5.6,7),r.choice([3.,3.,5.6]),r.normal(0,.08),int(r.integers(9)),'stuc','kawa')
        P=np.array([[(x,Y1+1+row*9.5+t*9.6,3*H+1.8+row*4.+(0 if t<.75 else (t-.75)*16)) for x in np.linspace(-78,78,12)] for t in(0,.75,1)]); patch('dirt',P,P[...,:2],(.42,.46,.28),0,None,None)
    for s in(-1,1):
        for row in range(5):
            for k in range(3): 
                with at(T(0,0,[0,1.2,3.4,6.,8.][row])): house(s*(XB+7+k*9.4+r.normal(0,.6)),-13+row*8.2+r.normal(0,.5),7.2,6.4,r.choice([5.4,6.6,6.6]),1.571+r.normal(0,.05),int(r.integers(9)),'stuc','kawa')
        P=np.array([[(s*x,y,max(0,(y+12)*.36)*1.) for x in np.linspace(XB+.4,95,6)] for y in np.linspace(Y0,60,9)]); patch('dirt',P,P[...,:2],(.42,.46,.28),0,None,None,flip=s<0)
    # 遠くの みさき と 山
    TH=np.linspace(.0,2*np.pi,500); n1=lambda f,p:np.sin(TH*f+p); hh=30+14*n1(3,1.6)+9*n1(5,.4)+5*n1(9,2.)+3*n1(17,1.); hh=hh*np.clip((np.sin(TH)+.35)*1.6,0,1)+ (5+3*n1(7,1))*np.clip(-np.sin(TH)-.0,0,1)*np.clip(np.cos(TH)*2.2-.5,0,1); P=[]
    for i,R in enumerate(np.linspace(130,330,18)): u=i/17; z=hh*(np.sin(u*math.pi*.5)**1.3)*(1+.07*np.sin(TH*23+i*.7)); z[-1]=z[0]; P.append(np.c_[R*np.cos(TH)*1.12,R*np.sin(TH),z-2.4])
    P=np.array(P); c=np.array([.10,.13,.08])*(r.uniform(.5,1.3,P.shape[:2])[...,None])
    with at(lm=False,far=True): patch('dirt',P[:,::-1],P[:,::-1,:2]*.05,c[:,::-1].reshape(-1,3),0,None,None)
def build():
    center(); side(1); side(-1); edges()
    P6=lambda n,*a,o=None:PROP.append((n,T(*a),o)); P6('covered_car',-23.4,-14.6,0,.05); solid((-23.4,-14.6,.75),(4.2,1.8,1.5),.05); P6('hand_truck',6.6,-13.2,0,2.6); P6('fire_hydrant',-3.4,-9.0,0,0); P6('portable_generator',25.4,-15.2,0,.3); solid((25.4,-15.2,.3),(.8,.6,.6),.3)
    for x in(-21,-7,7,21): pole(x,Y1+.9+0,8.2+3*H,1) if 0 else None
    for s in(-1,1):
        seg((s*3.1,3.5,2*H),(s*3.1,3.5,2*H+6.4),.10,'plank',(.42,.36,.30),10); solid((s*3.1,3.5,2*H+3),(.22,.22,6)); bar((s*3.1-.7,3.5,2*H+6.1),(s*3.1+.7,3.5,2*H+6.1),.09,.09,'plank',(.45,.38,.32))
    for q in(-.6,.6):
        A=np.array([-3.1+q,3.5,2*H+6.15]); B=np.array([3.1+q,3.5,2*H+6.15]); tube(catenary(A,B,.3,9),.011,'black',(.02,.02,.02),4)
        for s,C in((-1,A),(1,B)): tube(catenary(C,np.array([s*30.,8+q,2*H+6.]),1.1,13),.011,'black',(.02,.02,.02),4); tube(catenary(C,np.array([s*7.8+q,Y1+4.,3*H+6.]),.8,11),.011,'black',(.02,.02,.02),4)
    Bk=lambda n,x,y,z=0,a=0:BRK.append(dict(m=n,p=[x,y,z],a=a))
    for a in(('Barrel_01',-15.4,-9.0),('Barrel_02',15.6,-9.),('small_lpg_tank',-12.2,.2,H),('small_lpg_tank',12.2,.2,H),('plastic_crate_01',8.2,-4.0,0,.3),('plastic_crate_03',-8.4,-4.0,0,.2),('cardboard_box_01',5.,2.2,H,.4),('cardboard_box_01',-5.2,2.1,H,.8),('Barrel_01',26.6,1.2,H),('Barrel_01',-26.6,1.2,H),('metal_jerrycan_green',14.2,12.3,2*H,.4),('industrial_pastic_container',-14.4,12.2,2*H,.2),('Barrel_02',28.8,12.2,2*H),('Barrel_02',-28.8,12.2,2*H)): Bk(*a)
import math as _m
CFG=dict(map='slope',lift=[[7.1,14.9,3.3,7.85,-0.1,2.5,1.5,0.012],[-14.9,-7.1,3.3,7.85,-0.1,2.5,1.5,0.012],[4.1,11.5,-2.95,2.45,2.55,5.05,1.5,0.012],[-11.5,-4.1,-2.95,2.45,2.55,5.05,1.5,0.012],[13.1,20.9,-12.95,-7.55,5.15,7.65,1.5,0.012],[-20.9,-13.1,-12.95,-7.55,5.15,7.65,1.5,0.012]],bell=[0,9.7,-16.6],light='eve',b=[-29.8,29.8,-19.7,16.7],bx=[-30.6,30.6,-20.6,17.4],sb=[-31,31,-21,18],nb=[-29.5,29.5,-19.5,16.5],sea=[-300,17.6,300,300,-1.9],pz=[1.3,3.9,6.5,9.2],grid=[-30.,31,-17.,19,2.1],nh=9.4,q=0,top=16.,rain=0,wet=.10,fog=.0040,sq=0,shed=[300,301,300,301,-1,1],env=[[-8,4.4,6.5],[8,7.2,-5]],
 sp=[[[-29.4,-23.6,-12.4,-4.4,2*H]],[[23.6,29.4,-12.4,-4.4,2*H]]],spm=[[-29,-20,11,16.4,0],[20,29,11,16.4,0],[-23,-10,-19.4,-15,3*H],[10,23,-19.4,-15,3*H],[-29,-19,-1,7,H],[19,29,-1,7,H]],
 zone=[['A',-17.,H,2.6,3.4],['B',0,2*H,-5.8,3.6],['C',17.,H,2.6,3.4]],site=[['A',11.,3*H,-16.8],['B',9.6,H,4.6]],flag=[],water=[(-300,-300,300,-17.6,-1.9)],gr=[])
