# 地下鉄「三番町」駅：線路(0)・ホーム(1.1)・跨線橋(5.3) と 裏の 通路。ときどき 電車が 通りぬける
from map import *
import lib
from yard import track
from sig import sig
Q=1.1; BZ=5.3; XE=30.; YH=11.5; YC=15.4; CR=4.6; TW=3.5; CZ=4.15
FLO=(1.55,1.55,1.55); TI=(.93,.95,.93); TG=(.30,.46,.40); GRN2=(.07,.22,.17)
NT={1:[(-20.6,-18.),(9.6,12.2)],-1:[(-12.2,-9.6),(18.,20.6)]}      # ホームの 切りかき（線路へ おりる 段）
DO={1:[(-26.2,-24.),(-15.2,-13.),(-1.2,1.2),(12.6,14.8),(23.4,25.6)]}; DO[-1]=[(-b,-a) for a,b in DO[1]][::-1]      # 裏の 通路への 口
def flat(x0,x1,y0,y1,mat,z,tint=(1,1,1),st=1.,up=1):
    A,C=np.meshgrid(np.linspace(x0,x1,max(1,int((x1-x0)/st))+1),np.linspace(y0,y1,max(1,int((y1-y0)/st))+1)); patch(mat,np.stack([A,C,A*0+z],-1),np.stack([A,C],-1),tint,0,np.broadcast_to(z3*up,(*A.shape,3)),(x1-x0,y1-y0),flip=up<0)
def vz(y): return CR+4.2*np.clip(1-(np.abs(y)/YH)**2.5,0,1)**.5
def face(x0,x1,y,s):      # ホームの 側面（線路がわを 向く）
    A,V=np.meshgrid(np.linspace(x0,x1,max(2,int((x1-x0)/1.)+1)),np.linspace(0,Q,3)); patch('conw',np.stack([A,A*0+y,V],-1),np.stack([A,V],-1),(.62,.62,.6),0,np.broadcast_to(np.array([0,-s,0.]),(*A.shape,3)),(x1-x0,Q),flip=s<0)
def trackbed():
    flat(-80,80,-TW-.2,TW+.2,'ballast',0,(.62,.60,.58),1.6); solid((0,0,-.25),(62,8,.5))
    for y in(-1.9,1.9): track(y,-79,79)
    for a,b in((-28,-22.5),(-16.4,-13.),(-9.,-5.4),(-2.2,2.2),(5.4,9.),(13.,16.4),(22.5,28)):   # 線路の あいだの 低い壁
        box(((a+b)/2,0,.52),(b-a,.24,1.04),'conw',(.66,.66,.64),.03,skip='b',step=1.2,col=True); box(((a+b)/2,0,1.06),(b-a+.02,.30,.06),'granite',(.7,.7,.68),.01,lm=False)
def platform(s):
    f=lambda x0,x1,y0,y1:flat(x0,x1,*(sorted((s*y0,s*y1))),'terr',Q,FLO)
    xs=[-XE]+[q for n in NT[s] for q in n]+[XE]; seg_=[(xs[i],xs[i+1]) for i in range(0,len(xs),2)]
    f(-XE,XE,4.7,YH+.3); solid((0,s*(4.7+YH+.4)/2,Q/2),(2*XE,YH+.4-4.7,Q))
    for a,b in seg_:
        f(a,b,4.1,4.7); solid(((a+b)/2,s*(TW+4.7)/2,Q/2),(b-a,4.7-TW,Q)); face(a,b,s*TW,s)
        box(((a+b)/2,s*3.63,Q-.02),(b-a,.30,.06),'granite',(.95,.95,.92),.015,skip='b',step=1.2); f(a,b,3.78,4.1)
        flat(a,b,*sorted((s*4.12,s*4.44)),'yellow',Q+.004,(1.15,.95,.5),1.4)
        for x in np.arange(a+.06,b-.02,.16):
            for q in(.0,.09,.18): pass
    for a,b in NT[s]:      # 段：線路 0 → ホーム（＋x へ のぼる）
        d=1 if s>0 else -1; n=5; L=b-a; x0=a if d>0 else b; face(a,b,s*4.7,s)
        for i in range(n): w=L*(n-i)/n*.86; xc=(x0+d*(L-w/2)); box((xc,s*4.08,Q*(i+.5)/n),(w,1.14,Q/n),'conc',(.75,.75,.73),.012,skip='b',step=.8)
        ramp((x0+d*.05,s*4.08,0),(x0+d*L,s*4.08,Q),1.14); railing((x0+d*.2,s*4.74,Q),(x0+d*(L-.05),s*4.74,Q))
        V=np.array([[(x0+d*L*.999,s*y,z) for y in(TW,4.7)] for z in(0,Q)]); patch('conw',V,V[...,1:],(.6,.6,.6),0,np.broadcast_to(np.array([-d*1.,0,0]),V.shape),(1.2,Q),flip=(s*d)<0)
    # 点字の 帯と 番号
    dquad('lw',(0,s*3.62,Q+.012),(1,0,0),(0,1,0),2*XE,.05,.003,60)
def hall():
    for s in(-1,1):      # 奥の 壁：下は 緑の 帯、上は 白い タイル
        op=[(a+XE,b+XE,Q,Q+2.35) for a,b in DO[s]] if s<0 else [(XE-b,XE-a,Q,Q+2.35) for a,b in DO[s]][::-1]; p,q=((-XE,s*(YH+.15)),(XE,s*(YH+.15))) if s<0 else ((XE,s*(YH+.15)),(-XE,s*(YH+.15)))
        for z0,z1,c in((Q,Q+1.15,TG),(Q+1.15,CR+.1,TI)):
            o=[(a,b,max(z0,c0),min(z1,c1)) for a,b,c0,c1 in op]; wall(p,q,z0,z1,.3,'tileg','tile' ,o,tint=(.62,.64,.62) if z0>Q else (.36,.44,.40),tin=c,top=False,step=1.4)
        for a,b in DO[s]:      # 口の わくと 上の あかり
            for x in(a+.05,b-.05): box((x,s*(YH+.15),Q+1.18),(.10,.36,2.36),'steel',(.30,.33,.33),.01,step=1.2)
            box(((a+b)/2,s*(YH+.15),Q+2.40),(b-a+.1,.36,.10),'steel',(.30,.33,.33),.01,lm=False)
        a=-XE
        for x0,x1 in zip([-XE]+[q[1] for q in DO[s]],[q[0] for q in DO[s]]+[XE]): box(((x0+x1)/2,s*(YH-.012),Q+1.17),(x1-x0,.024,.08),'paint',(.62,.30,.05),.004,step=2); box(((x0+x1)/2,s*(YH-.015),Q+.07),(x1-x0,.03,.14),'granite',(.5,.5,.5),.004,step=2)
    # まるい 天井：板張りの 面と はり
    y=np.array([math.sin(t)*YH for t in np.linspace(-math.pi/2,math.pi/2,37)]); xs=np.linspace(-XE,XE,41); P=np.array([[(x,a,vz(a)) for x in xs] for a in y]); n=np.gradient(P,axis=0); Nn=nrm(np.stack([n[...,0]*0,n[...,2],-n[...,1]],-1)); sl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,0],axis=0),axis=1))]; Nn=np.where(Nn[...,2:]>0,-Nn,Nn)
    U=np.stack([P[...,0],np.broadcast_to(sl[:,None],P.shape[:2])],-1); patch('conw',P,U,(1.05,1.04,1.0),0,Nn,(2*XE,sl[-1]),flip=True)
    for x in np.arange(-XE,XE+.1,3.):
        for a,b in zip(y[:-1],y[1:]):
            if abs(a)>11.49 or abs(b)>11.49: continue
            A=np.array([x,a,vz(a)-.13]); B=np.array([x,b,vz(b)-.13]); bar(A,B,.34,.26,'conw',(.86,.85,.82))
        for s in(-1,1): box((x,s*(YH-.14),(Q+CR+.35)/2),(.36,.28,CR+.35-Q),'conw',(.80,.80,.77),.02,step=1.2); solid((x,s*(YH-.14),5),(.36,.28,8))
    for yy in(-8.2,-4.2,0,4.2,8.2): seg((-XE,yy,vz(yy)-.10),(XE,yy,vz(yy)-.10),.055,'conw',(.80,.80,.77),8,1.5)
def ends():
    for d in(-1,1):
        x=d*XE; ys=np.linspace(-YH,YH,24)
        for a,b in zip(ys[:-1],ys[1:]):
            m=abs((a+b)/2); lo=4.4 if m<TW+.25 else Q; k=5; Pq=np.array([[(x,yy,lo+(vz(yy)-lo)*t) for yy in(a,b)] for t in np.linspace(0,1,k)]); patch('tile',Pq,Pq[...,1:],TI if m>=TW+.25 else (.6,.6,.58),0,np.broadcast_to(np.array([-d*1.,0,0]),Pq.shape),(b-a,vz((a+b)/2)-lo),flip=d>0)
        solid((x+d*.25,(YH+TW+.2)/2,3),(.5,YH-TW-.2,6)); solid((x+d*.25,-(YH+TW+.2)/2,3),(.5,YH-TW-.2,6)); solid((x+d*.25,0,7.),(.5,24,5.2))
        for s in(-1,1): box((x-d*.10,s*(TW+.28),2.2),(.5,.34,4.4),'granite',(.7,.7,.68),.03,step=1.2)
        box((x-d*.10,0,4.45),(.5,2*TW+.9,.5),'granite',(.7,.7,.68),.03,step=1.2)
        with at(lm=True,dens=.35):      # トンネル
            for s in(-1,1):
                A,V=np.meshgrid(np.linspace(x,x+d*50,18),np.linspace(0,4.4,4)); patch('conw',np.stack([A,A*0+s*(TW+.2),V],-1),np.stack([A,V],-1),(.30,.30,.29),0,np.broadcast_to(np.array([0,-s,0.]),(*A.shape,3)),(50,4.4),flip=(s*d)<0)
                for z in(2.3,2.5,2.7): seg((x,s*(TW+.12),z),(x+d*49,s*(TW+.12),z),.035,'black',(.02,.02,.02),6,4.)
                for i in range(5): xx=x+d*(5+i*9.); box((xx,s*(TW+.10),3.2),(.5,.12,.12),'lampw',(.9,.82,.62) ,.01,lm=False)
            A,V=np.meshgrid(np.linspace(x,x+d*50,18),np.linspace(-TW-.2,TW+.2,4)); patch('conw',np.stack([A,V,A*0+4.4],-1),np.stack([A,V],-1),(.26,.26,.25),0,np.broadcast_to(-z3,(*A.shape,3)),(50,7.4),flip=d>0)
        P=np.array([[(x+d*50,yy,z) for yy in(-4,4)] for z in(-.1,4.5)]); patch('black',P,P[...,1:],(.004,.004,.005),0,np.broadcast_to(np.array([-d*1.,0,0]),P.shape),None,flip=d>0)
        for s in(-1,1):      # 信号
            box((x-d*.42,s*3.62,3.1),(.14,.28,.72),'steel',(.05,.05,.05),.02,lm=False); [tube([(x-d*.49,s*3.62,z),(x-d*.55,s*3.62,z)],.075,'lampr' if k==0 else 'steel',(1.,.05,.03) if k==0 else (.04,.05,.05),14,cap=True) for k,z in enumerate((2.92,3.12,3.32))]
def bridge():      # 跨線橋：高くて よく見えるが、四方から ねらわれる
    x0,x1,y0,y1=-4.2,4.2,-8.8,8.8; flat(x0,x1,y0,y1,'terr',BZ,FLO); box((0,0,BZ-.16),(x1-x0,y1-y0,.30),'conw',(.84,.84,.81),.02,skip='t',step=1.2); solid((0,0,BZ-.16),(x1-x0,y1-y0,.32))
    for yy in(-6.6,-2.2,2.2,6.6): box((0,yy,BZ-.46),(x1-x0-.1,.34,.34),'conw',(.78,.78,.75),.02,skip='t',step=1.4)
    for x in(-3.4,3.4):
        for yy in(-5.,5.): box((x,yy,(Q+BZ-.3)/2),(.62,.62,BZ-.3-Q),'tile',TI,.03,step=1.1,skip='tb',col=True); box((x,yy,Q+.12),(.68,.68,.24),'granite',(.5,.5,.5),.02,lm=False)
        tube([(x,0,0),(x,0,BZ-.4)],.24,'conw',(.7,.7,.68),20); solid((x,0,2.5),(.44,.44,5))
    par=lambda a,b:(box(((a[0]+b[0])/2,(a[1]+b[1])/2,BZ+.5),(max(abs(b[0]-a[0]),.14),max(abs(b[1]-a[1]),.14),1.),'tile',(.86,.88,.86),.02,skip='b',step=1.1,col=True),box(((a[0]+b[0])/2,(a[1]+b[1])/2,BZ+1.03),(max(abs(b[0]-a[0]),.14)+.08,max(abs(b[1]-a[1]),.14)+.08,.07),'granite',(.6,.6,.6),.02,lm=False))
    for s in(-1,1): par((x0,s*y1),(x1,s*y1))
    for d in(-1,1):
        x=d*4.13; par((x,-6.4),(x,-3.2)); par((x,3.2),(x,6.4)); railing((x,-3.1,BZ),(x,3.1,BZ)); par((x,8.4),(x,8.8)); par((x,-8.8),(x,-8.4))
        for s in(-1,1): stairs((d*11.6,s*7.4,Q),(d*4.2,s*7.4,BZ),1.9); solid((d*5.35,s*7.4,2.35),(2.1,1.7,2.5)); box((d*5.35,s*7.4,2.35),(2.1,1.7,2.5),'tile',TI,.02,skip='b',step=1.1)
    # 改札の 小屋と さく
    box((0,0,BZ+.5),(2.3,1.9,1.),'paint',GRN2,.02,step=.8,skip='b'); box((0,0,BZ+2.32),(2.5,2.1,.16),'paint',(.55,.56,.53),.02); box((0,0,BZ+1.62),(2.2,1.8,1.24),'glass2',(.04,.05,.05),.01,lm=False); [box((a*1.13,b*.93,BZ+1.62),(.07,.07,1.3),'steel',DK,.006,lm=False) for a in(-1,1) for b in(-1,1)]; solid((0,0,BZ+1.2),(2.3,1.9,2.4))
    for s in(-1,1):
        for x in(-2.9,-1.7,-.5,.7,1.9,3.1): box((x-.1,s*3.4,BZ+.5),(.28,1.5,1.),'steel',(.50,.52,.52),.03,step=.8,skip='b',col=True); box((x-.1,s*3.4,BZ+1.02),(.30,1.52,.04),'black',(.02,.02,.022),.01,lm=False)
def corridor(s):
    y0,y1=(YH+.3,YC) if s>0 else (-YC,-YH-.3); flat(-XE,XE,y0,y1,'conc',Q,(.95,.95,.92)); solid((0,s*(YH+YC+.3)/2,Q/2),(2*XE,YC-YH,Q)); flat(-XE,XE,y0,y1,'conw',CZ,(.74,.74,.72),up=-1); solid((0,s*(YH+YC+.3)/2,CZ+2.25),(2*XE,YC-YH+.6,4.5))
    p,q=((-XE,s*(YC+.12)),(XE,s*(YC+.12))) if s<0 else ((XE,s*(YC+.12)),(-XE,s*(YC+.12))); wall(p,q,Q,CZ,.24,'conw','plaster',[],tin=(.80,.84,.80),top=False,step=1.6)
    for d in(-1,1): wall(*(((d*(XE+.1),y1),(d*(XE+.1),y0)) if d<0 else ((d*(XE+.1),y0),(d*(XE+.1),y1))),Q,CZ,.24,'conw','plaster',[],tin=(.8,.84,.8),top=False)
    for x,k in((-20.5,0),(-8.,1),(6.5,0),(18.8,1)):      # しきり：口を 互いちがいに
        x*=s; L=YC-YH-.3; o=(.25,1.7) if k else (L-1.7,L-.25); a=(x,s*(YH+.3)); b=(x,s*YC); wall(a,b,Q,CZ,.2,'plaster','plaster',[(*o,Q,Q+2.2)],tint=(.78,.82,.78),tin=(.78,.82,.78),top=False)
    for x in np.arange(-27.5,28,5.5): tubeL(x,s*13.6,CZ-.03,1.5)
    for z,r,c in((CZ-.25,.09,(.45,.47,.45)),(CZ-.22,.05,(.5,.25,.10)),(CZ-.20,.04,(.35,.36,.36))): yy=s*(YC-.25-(.0 if r>.06 else .22 if r>.045 else .38)); seg((-XE+.1,yy,z),(XE-.1,yy,z),r,'paint',c,12,1.5)
def tubeL(x,y,z,l,c=(1.,.97,.90)):
    box((x,y,z),(l,.24,.06),'paint',WHT,.008,lm=False); [seg((x-l/2+.05,y+o,z-.05),(x+l/2-.05,y+o,z-.05),.018,'lampw',c,8,.6) for o in(-.06,.06)]
def lights():      # ホームの 上に つるした 長い あかり
    for s in(-1,1):
        for x in np.arange(-28.,28.1,4.):
            y=s*5.3; z=4.35
            if abs(x)<4.4: z=BZ-.70
            else: [seg((x+q,y,z),(x+q,y,vz(y)-.2),.012,'steel',DK,6,2.) for q in(-1.2,1.2)]
            box((x,y,z),(3.,.30,.09),'paint',(.62,.64,.62),.01,lm=False); [seg((x-1.42,y+o,z-.06),(x+1.42,y+o,z-.06),.019,'lampw',(1.,.95,.86),8,.7) for o in(-.08,.08)]; box((x,y,z+.055),(2.7,.12,.02),'lampw',(.8,.76,.66),.002,lm=False)
    N=[1.,.90,.76]
    for x,y in((-18,5.3),(-18,-5.3),(18,5.3),(18,-5.3),(-8,0),(8,0)): z=vz(y)-.5 if y==0 else 4.2; lamp(x,y,z,0,.02,-1,N,190 if y else 260,80,'hang')
    for x in(-8,8): tube([(x,0,vz(0)-.2),(x,0,vz(0)-.40),(x,0,vz(0)-.52)],[.03,.20,.30],'steel',(.10,.16,.15),24); tube([(x,0,vz(0)-.42),(x,0,vz(0)-.50)],[.1,.2],'lampw',N,20,cap=True)
    for yy in(-4.6,4.6): lamp(0,yy,BZ+2.62,0,.02*(1 if yy<0 else -1),-1,N,210,84,'hang'); box((0,yy,BZ+2.72),(3.,.30,.09),'paint',(.62,.64,.62),.01,lm=False); [seg((-1.42,yy+o,BZ+2.66),(1.42,yy+o,BZ+2.66),.019,'lampw',(1.,.95,.86),8,.7) for o in(-.08,.08)]; box((0,yy,BZ+2.78),(2.7,.12,.02),'lampw',(.8,.76,.66),.002,lm=False); [seg((q,yy,BZ+2.75),(q,yy,vz(yy)-.2),.012,'steel',DK,6,2.) for q in(-1.2,1.2)]
    lamp(0,0,BZ+3.05,0,.02,-1,N,150,82,'hang'); tube([(0,0,BZ+3.4),(0,0,BZ+3.15),(0,0,BZ+3.02)],[.03,.17,.24],'steel',(.10,.16,.15),24); tube([(0,0,BZ+3.12),(0,0,BZ+3.04)],[.1,.16],'lampw',N,18,cap=True)
def vend(x,y,a,c):      # 自動販売機
    with at(T(x,y,Q,a)):
        box((0,0,.95),(1.0,.72,1.82),'paint',c,.03,step=.7,skip='b'); box((0,-.365,1.28),(.86,.02,.92),'black',(.02,.02,.022),.01,lm=False)
        for j in range(3):
            box((0,-.372,1.60-j*.29),(.80,.014,.015),'steel',STL,.002,lm=False); [tube([(-.33+i*.133,-.378,1.40-j*.29),(-.33+i*.133,-.378,1.53-j*.29)],.036,'paint',[(.62,.10,.08),(.75,.72,.6),(.10,.32,.45),(.14,.42,.2)][(i*7+j*3)%4],10,cap=True) for i in range(6)]
        box((0,-.374,1.70),(.82,.012,.05),'lampw',(.8,.85,.9),.002,lm=False); box((0,-.37,.42),(.7,.02,.2),'black',(.01,.01,.01),.01,lm=False); solid((0,0,.95),(1.,.72,1.9))
def kiosk(x,y,a):      # 売店（しまっている）
    with at(T(x,y,Q,a)):
        box((0,0,.5),(3.2,1.7,1.),'siding',(.5,.42,.32),.02,step=.8,skip='b'); corr((-1.55,-.82,1.02),(1,0,0),(0,0,1.),3.1,1.25,'shutter',(.40,.44,.40),nv=3,uvrot=1) ; box((0,.0,2.36),(3.4,1.9,.18),'paint',(.45,.12,.08),.02); box((0,.05,1.65),(3.1,1.6,1.25),'siding',(.5,.42,.32),.01,skip='bt',step=1.); solid((0,0,1.22),(3.2,1.7,2.45))
        for i in range(9): box((-1.4+i*.35,-.96,2.2),(.18,.02,.22),'paint',(.8,.78,.7) if i%2 else (.6,.1,.07),.003,lm=False)
def bench(x,y,a): PROP.append(('painted_wooden_bench',T(x,y,Q,a),None)); solid((x,y,Q+.42),(1.75,.6,.84),a)
def sign(x,y,a=0,z=Q):      # 駅名の 板（内がわから 光る）。遮蔽物にも なる
    with at(T(x,y,z,a)):
        for q in(-1.05,1.05): box((q,0,1.0),(.09,.09,2.),'steel',DK,.008,lm=False); 
        box((0,0,1.32),(2.2,.20,1.16),'steel',(.16,.18,.18),.02,step=.8); box((0,0,.42),(2.1,.12,.62),'paint',GRN2,.01,step=.8); solid((0,0,1.),(2.2,.2,2.))
        for s in(-1,1): box((0,s*.102,1.32),(2.06,.012,1.02),'lampw',(.115,.115,.108),.003,lm=False); mdec('sta',(0,s*.115,1.32),(-s,0,0),z3,2.04,1.02,.004)
def room(x,y,a):      # 待合室：両はしに 口。中は 近い 撃ち合い
    with at(T(x,y,Q,a)):
        L,D,H=4.8,3.3,2.7
        for s in(-1,1):
            box((0,s*D/2,.5),(L,.12,1.),'tileg',TG,.012,step=.9,skip='b'); box((0,s*D/2,1.55),(L-.1,.06,1.1),'glass2',(.05,.07,.07),.006,step=1.2); box((0,s*D/2,2.35),(L,.12,.5),'plaster',(.86,.86,.80),.012,step=.9); solid((0,s*D/2,1.3),(L,.12,2.6))
            for q in np.linspace(-L/2,L/2,5): box((q,s*D/2,1.3),(.09,.15,2.6),'steel',(.30,.33,.33),.01,lm=False)
            for e in(-1,1):
                w=(D-1.5)/2; c=s*(D/2-w/2); box((e*L/2,c,1.3),(.12,w,2.6),'plaster',(.86,.86,.80),.012,step=.9,skip='b',col=True)
        box((0,0,H),(L+.3,D+.3,.16),'plaster',(.8,.8,.76),.02,step=1.2); solid((0,0,H),(L+.3,D+.3,.16)); [box((e*L/2,0,2.42),(.12,1.5,.36),'plaster',(.86,.86,.80),.01,lm=False) for e in(-1,1)]
        box((0,0,2.58),(1.6,.24,.05),'paint',WHT,.006,lm=False); [seg((-.75,o,2.54),(.75,o,2.54),.018,'lampw',(1.,.95,.86),8,.6) for o in(-.06,.06)]
        [sig('g1' if a==0 else 'g2',(e*(L/2+.07),-1.2 if e>0 else 1.2,1.9),(0,e,0),z3,.5,.5,.004) for e in(-1,1)]
def mdec(*a): sig(*a)
def dress():
    for s in(-1,1):
        M=lambda x,y:(s*x,s*y); r=0 if s>0 else math.pi
        for x,y in((-24.4,6.0),(-24.4,9.4),(14.6,8.6),(-13.4,6.6)): sign(*M(x,y),math.pi/2)
        room(*M(20.6,7.9),r)
        kiosk(*M(-17.2,8.9),r); 
        for x,c in((21.0,(.50,.07,.05)),(22.1,(.08,.20,.42))): vend(*M(x,10.95),r,c)
        vend(*M(-10.4,10.95),r,(.66,.66,.62))
        for x,y,a in((-22.4,10.7,0),(-7.6,10.7,0),(8.4,10.7,0),(27.2,5.8,math.pi/2),(-13.,5.7,0),(20.6,5.8,0)): bench(*M(x,y),r+a)
        for x,y,a in((-28.2,6.,1.5),(14.6,5.9,.1),(-6.9,4.95,1.5)): X=M(x,y); PROP.append(('concrete_road_barrier',T(*X,Q,r+a),None)); solid((*X,Q+.41),(1.52,.6,.82),r+a)
        for x,y in((-22.4,-1.9),(-6.9,1.9),(20.2,1.9)): pass
        for x,y,z,sz,a in((-27.6,13.9,Q,1.15,.1),(-18.6,14.6,Q,1.1,-.1),(-11.,12.6,Q,1.2,.1),(-3.6,14.6,Q,1.2,.05),(3.6,12.6,Q,1.1,.2),(10.4,14.5,Q,1.2,-.1),(16.4,12.6,Q,1.1,.1),(22.,14.5,Q,1.2,0),(28.2,12.7,Q,1.15,.1),(-3.6,14.6,Q+1.2,.85,.3)): crate(*M(x,y),z,sz,r+a)
        for x,y,a in((1.6,14.9,0),(-24.,14.95,0)): X=M(x,y); PROP.append(('steel_frame_shelves_03',T(*X,Q,r+a+math.pi),None)); solid((*X,Q+1.1),(2.4,.7,2.2),r)
        X=M(-15.6,14.7); PROP.append(('industrial_storage_cart',T(*X,Q,r+.2),None)); solid((*X,Q+.65),(1.5,1.,1.3),r+.2); X=M(14.,14.9); PROP.append(('worn_metal_rack',T(*X,Q,r+math.pi),None)); solid((*X,Q+.95),(1.4,.6,1.9),r)
        for x,y in((-29.2,9.9),(28.9,10.6),(5.,10.95)): X=M(x,y); PROP.append(('metal_trash_can',T(*X,Q,r),None)); solid((*X,Q+.4),(1.2,.6,.8),r)
        X=M(-12.2,11.35); PROP.append(('korean_fire_extinguisher_01',T(*X,Q,r-math.pi/2),None)); X=M(9.1,15.25); PROP.append(('power_box_01',T(*X,Q+1.3,r+math.pi/2),None)); X=M(-21.6,11.4); PROP.append(('utility_box_01',T(M(-28.9,14.9)[0],M(-28.9,14.9)[1],Q,r),None))
        for a in(('Barrel_02',-9.,13.6,Q),('Barrel_01',19.8,14.8,Q),('plastic_crate_01',12.4,6.4,Q,.3),('cardboard_box_01',-15.,7.5,Q,.4),('cardboard_box_01',-15.4,8.1,Q,1.1),('plastic_crate_03',2.4,9.8,Q,.2),('small_lpg_tank',-27.2,12.3,Q),('cardboard_box_01',3.4,7.8,BZ,.5),('plastic_crate_01',-3.4,7.6,BZ,.2)): q=M(a[1],a[2]); BRK.append(dict(m=a[0],p=[*q,a[3]],a=(a[4] if len(a)>4 else 0)+r))
        X=M(-13.9,10.95)
    for s in(-1,1):      # 壁の 案内と はり紙（通路の 口の よこ）
        f=lambda n,x,z,w,h:sig(n,(s*x,s*(YH-.02),z),(s,0,0),z3,w,h,.006)
        for n,x in(('route',-20.4),('sta',-6.),('sta',7.8),('sta',-28.),('sta',18.8)): box((s*x,s*(YH-.012),Q+1.95),(2.5,.05,1.06 if n=='route' else 1.28),'steel',(.20,.22,.22),.01,lm=False); f(n,x,Q+1.95,2.4,.96 if n=='route' else 1.18) if 0 else sig(n,(s*x,s*(YH-.045),Q+1.95),(s,0,0),z3,2.4,.94 if n=='route' else 1.18,.004)
        for n,x in(('p1',-3.2),('p2',-2.2),('p3',11.2),('p4',28.2),('p2',22.4),('p1',16.),('p4',-16.6)): f(n,x,Q+1.85,.72,1.08)
        for d in(-1,1):
            sig('noin',(d*(XE-.03),s*5.6,Q+1.75),(0,-d,0),z3,1.5,.75,.01); sig('g1' if s>0 else 'g2',(d*(XE-.03),s*7.6,Q+2.2),(0,-d,0),z3,.9,.9,.01)
            box((d*8.,s*5.3,4.02),(1.9,.10,.48),'steel',DK,.01,lm=False) if 0 else None
            x=d*4.24; box((x+d*.02,s*7.4,BZ-.16),(.03,1.7,.40),'black',(.02,.02,.02),.004,lm=False); sig('gA' if d*s>0 else 'gB',(x+d*.04,s*7.4,BZ-.16),(0,d,0),z3,1.6,.38,.004)
        for a,b in DO[s]: sig('exit',(s*0+(a+b)/2,s*(YH-.03),Q+2.62),(s,0,0),z3,.72,.18,.03) if 0 else None
# ---- 電車（動く物）。原点＝先頭の 前の 線路の まん中、＋x へ 走る。後ろへ のびる
CARL=13.6; NC=3; TL=NC*CARL+(NC-1)*.5
def car(front,back):
    W=1.38; B0,H=.95,3.62; BC=(.60,.61,.58); ST=(.62,.16,.05); L=CARL
    box((0,0,1.02),(L,2.7,.16),'steel',DK,.02,lm=False)
    for s in(-1,1):
        y=s*W; box((0,y,1.42),(L,.05,.90),'paint',BC,.01,lm=False); box((0,y+s*.005,1.72),(L,.05,.20),'paint',ST,.01,lm=False); box((0,y,3.08),(L,.05,.44),'paint',BC,.01,lm=False)
        for i in range(4):
            c=-L/2+1.7+i*(L-3.4)/3      # 戸
            for q in(-1,1): box((c+q*.36,y+s*.012,1.95),(.70,.05,1.82),'steel',(.54,.55,.55),.02,lm=False); box((c+q*.36,y+s*.045,2.42),(.44,.012,.72),'lampw',(.05,.047,.038),.004,lm=False)
            for q in(-.74,0,.74): box((c+q,y+s*.045,1.95),(.03,.02,1.84),'black',(.02,.02,.02),.003,lm=False)
        for i in range(3):
            c=-L/2+1.7+(i+.5)*(L-3.4)/3; w=(L-3.4)/3-1.62; box((c,y+s*.004,2.42),(w,.05,.88),'black',(.03,.03,.032),.02,lm=False); [box((c+q*w/4,y+s*.033,2.42),(w/2-.10,.012,.74),'lampw',(.05,.047,.038),.004,lm=False) for q in(-1,1)]
        for e in(-1,1): box((e*(L/2-.42),y,2.42),(.84,.05,.90),'paint',BC,.01,lm=False)
    A,Bb=np.meshgrid(np.linspace(-L/2,L/2,8),np.linspace(-1,1,13)); th=Bb*math.pi/2; z=3.28+.36*np.cos(th)**.7; yy=W*np.sin(th); mesh('paint',np.stack([A,yy,z],-1).reshape(-1,3),(lambda i:np.concatenate([np.c_[i,i+1,i+9],np.c_[i,i+9,i+8]]))((np.arange(12)[:,None]*8+np.arange(7)[None]).ravel()),np.stack([A,yy],-1).reshape(-1,2),(.42,.43,.42))
    for x in(-L*.28,L*.28): box((x,0,3.72),(2.4,1.5,.22),'paint',(.38,.39,.38),.04,lm=False)
    for e,on in((1,front),(-1,back)):      # 正面
        x=e*L/2; box((x,0,1.55),(.10,2.72,1.16),'paint',ST if on else BC,.03,lm=False); box((x,0,3.18),(.10,2.6,.50),'paint',BC,.03,lm=False)
        if on:
            box((x+e*.01,0,2.52),(.09,2.62,.86),'black',(.012,.014,.016),.03,lm=False); [box((x+e*.055,q,2.52),(.02,.07,.88),'paint',BC,.004,lm=False) for q in(-.45,.45)]; box((x+e*.06,0,3.16),(.02,1.0,.26),'lampw',(.5,.32,.08),.003,lm=False)
            for s in(-1,1): tube([(x+e*.05,s*1.0,1.62),(x+e*.09,s*1.0,1.62)],.12,'lampc' if e>0 else 'lampr',(1.,.96,.88) if e>0 else (1.,.06,.03),18,cap=True); tube([(x+e*.05,s*.72,1.62),(x+e*.08,s*.72,1.62)],.07,'steel',DK,14,cap=True)
            box((x+e*.12,0,.72),(.20,2.3,.40),'steel',(.09,.09,.09),.03,lm=False)
        else: box((x,0,2.4),(.08,1.2,1.9),'black',(.01,.01,.01),.02,lm=False); [box((x,q*1.0,2.42),(.08,.72,.92),'paint',BC,.02,lm=False) for q in(-1,1)]
    for x in(-L/2+2.4,L/2-2.4):      # 台車
        for s in(-1,1): box((x,s*.98,.50),(2.5,.14,.24),'steel',(.09,.09,.09),.03,lm=False); [tube([(x+q,s*.60,.43),(x+q,s*.74,.43),(x+q,s*.76,.43)],[.43,.43,.30],'steel',(.20,.19,.18),22,cap=True) for q in(-1.05,1.05)]
    for x,w in((-1.8,1.6),(.6,2.1),(2.6,1.1)): box((x,0,.62),(w,2.3,.56),'steel',(.10,.10,.10),.03,lm=False)
def train():
    for i in range(NC):
        with at(T(-CARL/2-i*(CARL+.5),0,.17)): car(i==0,i==NC-1)
        if i: box((-i*(CARL+.5)+.25,0,2.3),(.52,1.3,2.),'black',(.02,.02,.02),.01,lm=False)
def build():
    lib.STATE['dens']=1.; trackbed(); platform(1); platform(-1); hall(); ends(); bridge(); corridor(1); corridor(-1); lights(); dress(); lib.moving('train',train)
CFG=dict(map='metro',vm=5.9,flk=.36,light='noon',b=[-29.7,29.7,-YC+.05,YC-.05],nb=[-29.6,29.6,-15.3,15.3],bx=[-30.4,30.4,-15.8,15.8],sb=[-30.5,30.5,-15.8,15.8],sea=[300,300,301,301,-30],pz=[.5,1.9,3.6,6.2],grid=[-30.,31,-15.,16,2.],nh=6.,q=Q,top=9.,rain=0,wet=.16,fog=.0045,sq=0,shed=[-60,60,-30,30,-3,12],env=[[-15,3.4,7],[13,3.4,-7]],lampE=44,
 sp=[[[-29.3,-22,-11.,-4.8,Q],[-29.3,-22,4.8,11.,Q],[-29.3,-22,12,15,Q],[-29.3,-22,-15,-12,Q]],[[22,29.3,-11.,-4.8,Q],[22,29.3,4.8,11.,Q],[22,29.3,12,15,Q],[22,29.3,-15,-12,Q]]],spm=[[-20,-8,12,15,Q],[8,20,-15,-12,Q],[-20,-8,-15,-12,Q],[8,20,12,15,Q]],
 zone=[['A',-13.,Q,8.2,3.2],['B',0,BZ,0,3.6],['C',13.,Q,-8.2,3.2]],site=[['A',6.,Q,9.6],['B',6.,Q,-9.6]],flag=[],water=[(300,300,301,301,-30)],train=dict(y=[1.9,-1.9],w=1.4,L=TL,h=3.8,v=15.,x=XE,every=46.,warn=6.))
