# 木・植えこみ・街灯・いす・ごみ入れ・案内・電球の つな・噴水
from pw import *
from terr import *
from shapely.geometry import Point,LineString
from shapely import contains_xy
IR=Mt('paint','#26302f',wear=.30,metal=.0);BR=Mt('paint',PAL['gold'],wear=.35,metal=.55,rough=-.1);WD=Mt('oldwood','#a5825c');ST=Mt('conc','#cfc7b8')
def card(m,p,d,up,s,tile,cen,ao,col,sq=1.,bend=.12,one=0):
    # 板 1まい：根元 p から d の向きへ s。3段で 少し そらす
    d=nrm(np.asarray(d,float));sd=nrm(np.cross(d,up));nn=np.cross(sd,d);t=np.array([0,1.] if one else [0,.5,1.]);P=[];U=[]
    for k in t:
        for x in (-.5,.5): P.append(p+d*k*s+sd*x*s*sq-nn*bend*s*k*k);U.append([x+.5,1-k])
    P=np.array(P);N=nrm(P-cen);A=np.clip(ao+.10*(t.repeat(2)-.5),0,1);k=Mt('street');k.m=tile;R,tt=m.T[-1]
    n0=len(m.C);m.raw(P,N,U,[[0,1,3],[0,3,2]] if one else [[0,1,3],[0,3,2],[2,3,5],[2,5,4]],k,col=np.tile(hexc(col),(len(P),1)));m.C[-1][:,3]=A
def crown(m,cs,n,s,tiles,seed,col='#ffffff',flat=.8,cc=None):
    r=np.random.default_rng(seed);w=np.array([c[1]**2 for c in cs]);w/=w.sum();cc=cc if cc is not None else np.mean([c[0] for c in cs],0)
    for i in range(n):
        c,R=cs[r.choice(len(cs),p=w)];v=nrm(r.normal(size=3));v[1]=v[1]*.85+.12;q=.55+.5*r.random()**.6;p=np.array(c)+v*np.array([R,R*flat,R])*q*.86;d=nrm(v+r.normal(0,.42,3)+[0,-.12,0]);up=nrm(r.normal(size=3))
        dp=min(np.linalg.norm((p-np.array(b))/np.array([Q,Q*flat,Q])) for b,Q in cs if b is not c) if len(cs)>1 else 1;ao=np.clip(q*1.05-.15-(.35 if dp<.75 else 0),0.05,1)*(.72+.28*np.clip(v[1]+.5,0,1));j=r.uniform(.86,1.1,3)
        card(m,p-d*s*.45,d,up,s*r.uniform(.8,1.2),tiles[r.integers(len(tiles))],np.array(c)*.6+cc*.4-[0,R*.35,0],ao,hexc(col)*j,one=n>100)
def branchy(m,h,r0,cs,seed,mt,lean=.3):
    r=np.random.default_rng(seed);top=np.array([r.uniform(-lean,lean),h,r.uniform(-lean,lean)]);tr=spline([[0,-.2,0],[top[0]*.15+.04,h*.35,top[2]*.2],top*[.6,.7,.6],top],5);n=len(tr);w=np.linspace(1,.55,n);w[0]=1.5;w[1]=1.25
    a=np.arange(10)/10*2*np.pi;pr=np.stack([np.cos(a),np.sin(a)],1)*(r0*(1+.12*np.sin(a*3+1)))[:,None];m.sweep(pr,tr,mt,scale=w)
    for c,R in cs:
        c=np.array(c);b=tr[r.integers(n*6//10,n)];mid=(b+c)/2+[0,-.1*R,0]+r.normal(0,.12,3);m.tube(spline([b,mid,c],5),r0*.42,mt,6,scale=np.linspace(1,.35,11))
        for _ in range(3): q=c+nrm(r.normal(size=3))*R*.7;m.tube([c*.7+mid*.3,(c+q)/2+r.normal(0,.08,3),q],r0*.15,mt,4,scale=[1,.7,.3])
def trees(W):
    bk=Mt('bark','#cfc4b4');T=[ # 名前、幹の高さ、太さ、葉の かたまり、板の数、板の大きさ、ます、色
     ('treeA',3.0,.16,[((0,5.0,0),1.75),((1.2,4.3,.4),1.25),((-1.1,4.4,.6),1.3),((.1,4.2,-1.2),1.25),((-.3,5.9,-.2),1.15)],520,.80,[0,1,2],'#e9f2e0'),
     ('treeB',3.5,.20,[((.2,6.2,.1),2.1),((1.7,5.2,.5),1.5),((-1.6,5.4,.9),1.6),((.4,5.0,-1.8),1.55),((-1.0,6.9,-.9),1.4),((1.0,7.2,.7),1.3)],760,.88,[1,3,15],'#e4ecd4'),
     ('treeC',2.2,.15,[((.3,3.7,0),1.4),((1.2,3.2,.7),1.05),((-1.2,3.4,-.2),1.15),((.1,3.0,-1.1),1.0)],400,.74,[4,5],'#dfe8d8'),
     ('treeD',2.3,.13,[((0,3.9,0),1.4),((1.1,3.4,.5),1.05),((-1.0,3.5,.6),1.05),((-.1,3.3,-1.1),1.0)],420,.68,[12,12,12,1],'#fff2f2')]
    for i,(n,h,r0,cs,k,s,ti,col) in enumerate(T):
        m=M();branchy(m,h,r0,cs,i+3,bk);W.proto(n,m);l=M();crown(l,cs,k,s,ti,i+20,col);W.pleaf(n,l);W.fl(n,sw=1)
    # 植えこみ：1mの 箱型、丸、花
    m=M();r=np.random.default_rng(9)
    for i in range(66):
        f=r.integers(5);p=np.array([r.uniform(-.5,.5),r.uniform(.1,.78),r.uniform(-.28,.28)]);n=[(0,1,0),(0,.2,1),(0,.2,-1),(0,1,0),(0,.3,1 if i%2 else -1)][f];p=np.where(np.array(n)==1,[0,.80,0],p) if n[1]==1 else p*[1,1,0]+[0,0,n[2]*.30];p[0]=r.uniform(-.5,.5)
        if n[1]==1: p[2]=r.uniform(-.28,.28)
        d=nrm(np.array(n)+r.normal(0,.5,3));card(m,p-d*.30,d,nrm(r.normal(size=3)),r.uniform(.34,.46),[0,2,15][r.integers(3)],np.array([p[0]*.8,.2,0]),np.clip(.35+p[1]*.8,0,1),np.array([.80,.88,.78])*r.uniform(.9,1.08))
    c=M();c.box((0,.40,0),(1.02,.60,.40),Mt('leaves','#5c7048'),.12);W.proto('hedge',c);W.pleaf('hedge',m);W.fl('hedge',sw=1,sh=1)
    for n,ti,k in (('bushA',[2,0],'#d5e2cc'),('bushB',[6,6,0],'#f2f2ea'),('bushC',[7,7,2],'#f2f2ea'),('bushD',[5,4],'#dde4d2')):
        l=M();crown(l,[((0,.42,0),.55),((.38,.32,.1),.40),((-.32,.34,-.18),.42)],54,.46,ti,len(n)+ti[0],k);c=M();c.ball((0,.22,0),(.36,.26,.30),Mt('leaves','#54683f'),8,5);W.proto(n,c);W.pleaf(n,l);W.fl(n,sw=1,sh=1)
    for n,ti in (('flA',[10,10,9]),('flB',[11,11,9]),('flC',[14,14,9])): # 花だん 1m
        l=M();r=np.random.default_rng(ti[0])
        for i in range(17): p=np.array([r.uniform(-.5,.5),0,r.uniform(-.42,.42)]);a=r.uniform(0,3.14);card(l,p,(r.normal(0,.10),1,r.normal(0,.10)),(np.cos(a),0,np.sin(a)),r.uniform(.34,.52),ti[r.integers(3)],p+[0,-1,0],.75,np.array([1.,1,1])*r.uniform(.92,1.08),bend=.05)
        W.proto(n,M());W.pleaf(n,l);W.fl(n,sw=1,sh=0,far=90)
def lamp(W):
    g=M();g.lathe([(0,0),(.24,0),(.24,.10),(.18,.14),(.17,.30),(.12,.36),(.11,.62),(.075,.68),(.062,.74),(.052,2.9),(.075,2.96),(.075,3.02),(.05,3.08),(.045,3.3),(0,3.3)],IR,14)
    for i in range(8): a=i*np.pi/4;g.rod((np.cos(a)*.118,.36,np.sin(a)*.118),(np.cos(a)*.108,.62,np.sin(a)*.108),.012,IR,5)
    g.lathe([(.062,.98),(.085,1.0),(.085,1.05),(.06,1.07)],BR,12)
    for s in (1,-1):
        t=np.linspace(0,1,12);g.tube(np.stack([s*(.04+.52*np.sin(t*np.pi/2)),3.05+.32*t-.22*np.sin(t*np.pi),0*t],1),.022,IR,6);a=np.linspace(0,4.4,16);g.tube(np.stack([s*(.24+np.cos(a)*.12*(1-a/6)),3.02+np.sin(a)*.12*(1-a/6)+.04,0*a],1),.011,IR,5)
    G=M()
    for x,y in ((.56,3.36),(-.56,3.36),(0,3.52)):
        g.lathe([(0,0),(.07,0),(.09,.04),(.085,.07),(0,.07)],BR,10,(x,y,0));g.lathe([(.05,.38),(.10,.40),(.06,.44),(.022,.52),(0,.54)],BR,10,(x,y,0));g.ball((x,y+.22,0),(.075,.10,.075),Mt('paint','#ffd9a4',emi=1),8,6);G.ball((x,y+.22,0),(.165,.18,.165),Mt('marble','#fff'),14,9)
    W.proto('lamp',g);W.pglass('lamp',G);W.fl('lamp')
def putlamp(W,x,z,ry=0,I=58): W.inst('lamp',(x,0,z),ry);W.light((x,3.62,z),'#ffcf8e',I,17,.15);W.ccyl(x,z,.22,0,3.6)
def bench(W):
    g=M()
    for s in (.68,-.68):
        g.tube(spline([(s,.0,.26),(s,.22,.20),(s,.42,.24),(s,.44,-.12),(s,.30,-.22),(s,0,-.30)],5),.022,IR,6);g.tube(spline([(s,.42,-.14),(s,.66,-.24),(s,.92,-.33)],5),.022,IR,6);g.tube(spline([(s,.44,.24),(s,.62,.26),(s,.66,.10),(s,.62,-.22)],5),.018,IR,6)
    for i in range(5): g.box((0,.455,.20-i*.085),(1.62,.03,.072),WD,.008)
    for i in range(4): g.box((0,.56+i*.10,-.205-i*.036),(1.62,.075,.026),WD,.008,rotX(-.35))
    W.proto('bench',g);W.fl('bench',sh=1)
    g=M();G=Mt('paint',PAL['teal'],wear=.45);g.lathe([(0,.05),(.24,.05),(.26,.08),(.28,.80),(.30,.82),(.30,.86),(.26,.88)],G,20);g.lathe([(.27,.88),(.30,.90),(.27,1.02),(.16,1.10),(.13,1.12)],G,20);g.lathe([(.13,1.12),(.10,1.06),(0,1.05)],Mt('paint','#111111'),14);g.lathe([(0,0),(.20,0),(.20,.05),(0,.05)],IR,16);g.lathe([(.283,.60),(.293,.60),(.297,.70),(.285,.70)],Mt('paint',PAL['cream'],wear=.5),20);W.proto('bin',g);W.fl('bin',sh=1,far=110)
    g=M();g.box((0,.24,0),(1.5,.48,.62),ST(wear=.2),.05);g.box((0,.50,0),(1.6,.07,.72),ST,.025);g.box((0,.52,0),(1.36,.06,.5),Mt('leaves','#5a4a3a'),.01);W.proto('planter',g);W.fl('planter',sh=1)
    g=M();g.lathe([(0,0),(.13,0),(.13,.04),(.05,.10),(.045,.8),(.07,.84),(.07,.88),(0,.92)],IR,10);W.proto('bollard',g);W.fl('bollard',sh=1,far=90)
def seat(W,x,z,ry): W.inst('bench',(x,0,z),ry);W.cbox(x,z,.8,.28,0,.5,ry,k=2);W.meta.setdefault('seats',[]).append([round(x,2),round(z,2),round(ry,3)])
def binn(W,x,z): W.inst('bin',(x,0,z),x);W.ccyl(x,z,.3,0,1.1)
def planter(W,x,z,ry,b): W.inst('planter',(x,0,z),ry);[W.inst(b,(x+np.cos(ry)*k,.36,z-np.sin(ry)*k),ry+k*4,.86) for k in(-.42,.42)];W.cbox(x,z,.8,.36,0,1.,ry)
FLG=['coral','must','teal','cream','navy']
def garland(g,W,a,b,sag,c=(0,),step=.42,flag=False,grp=3,r=.034):
    a,b=np.array(a,float),np.array(b,float);n=max(6,int(np.linalg.norm(b-a)/.7));t=np.linspace(0,1,n);P=a+(b-a)*t[:,None];P[:,1]-=sag*4*t*(1-t);g.tube(P,.0075,Mt('rubber','#26262a'),4,caps=False)
    if flag:
        l=np.linalg.norm(b-a);k=int(l/.46);d=nrm((b-a)*[1,0,1])
        for i in range(k):
            t0=(i+.12)/k;t1=(i+.88)/k;p=[a+(b-a)*q-[0,sag*4*q*(1-q),0] for q in(t0,t1)];lo=(p[0]+p[1])/2+[0,-.36,0]+np.cross(d,[0,1,0])*rng.uniform(-.06,.06);nn=np.cross(d,[0,1,0]);g.raw([p[0],p[1],lo],[nn]*3,[[0,0],[1,0],[.5,1]],[[0,1,2]],Mt('canvas',PAL[FLG[i%5]]))
    else: W.bulbs_on(P-[0,.05,0],step,c,grp,r)
def pole(g,W,x,z,h=5.2): g.lathe([(0,0),(.16,0),(.16,.12),(.07,.2),(.045,h-.1),(.08,h-.05),(.05,h+.05),(0,h+.1)],Mt('paint',PAL['cream'],wear=.5),10,(x,0,z));W.ccyl(x,z,.16,0,h)
def strings(W):
    g=M()
    # 大通り：左右の 柱に わたす
    for i,x in enumerate(np.arange(25,90,9.2)):
        for s in(1,-1): pole(g,W,x,s*7.0)
        garland(g,W,(x,5.2,-7),(x,5.2,7),.55,(0,),.38);
        if i<7: X=x+9.2;garland(g,W,(x,5.2,-7),(X,5.2,7),.85,(0,1,3,2,4),.5);garland(g,W,(x,5.2,7),(X,5.2,-7),.85,(0,1,3,2,4),.5);garland(g,W,(x,5.1,-7),(X,5.1,-7),.5,flag=True);garland(g,W,(x,5.1,7),(X,5.1,7),.5,flag=True)
    # 噴水の 広場：まわりから まん中の 輪へ
    n=16;P=[(np.cos(i*2*np.pi/n+.196)*22.3,np.sin(i*2*np.pi/n+.196)*22.3) for i in range(n)]
    for i,(x,z) in enumerate(P):
        if abs(z)<9 and abs(x)>18: pass
        pole(g,W,x,z,5.6)
        X,Z=P[(i+1)%n];garland(g,W,(x,5.6,z),(X,5.6,Z),.7,(0,),.4);garland(g,W,(x,5.5,z),(X,5.5,Z),1.1,flag=True)
    # 西の 並木
    for i,x in enumerate(np.arange(-55,-20,8.5)):
        for s in(1,-1): pole(g,W,x,s*8.1,4.8)
        garland(g,W,(x,4.8,-8.1),(x+(8.5 if x<-25 else 0),4.8,8.1),.9,(0,3,7),.42)
        if x<-25: garland(g,W,(x,4.8,-8.1),(x+8.5,4.8,-8.1),.5,(0,),.4);garland(g,W,(x,4.8,8.1),(x+8.5,4.8,8.1),.5,(0,),.4)
    from p_ground import split
    split(W,g)
def fountain(W):
    g=M();s=Mt('conc','#d8cfbd',wear=.1);w=Mt('marble','#e9e0cf')
    g.lathe([(7.0,0),(7.0,.16),(6.72,.18),(6.72,.0)],s,72);g.lathe([(6.6,.0),(6.6,.44),(6.68,.48),(6.68,.60),(6.6,.64),(6.1,.64),(6.04,.60),(6.04,.05),(0,.05)],w,72)
    g.lathe([(0,.05),(1.5,.05),(1.5,.5),(1.3,.6),(.62,.75),(.46,1.0),(.42,1.5),(.6,1.72),(1.4,1.86),(2.2,2.04),(2.42,2.16),(2.42,2.26),(2.30,2.26),(1.9,2.10),(0,2.02)],w,48)
    g.lathe([(0,2.0),(.42,2.0),(.36,2.2),(.27,2.4),(.25,2.9),(.4,3.05),(.9,3.18),(1.18,3.30),(1.18,3.38),(1.1,3.38),(.8,3.28),(0,3.22)],w,36);g.lathe([(0,3.2),(.2,3.2),(.14,3.4),(.12,3.7),(.2,3.8),(.24,3.95),(.14,4.12),(0,4.2)],BR,20)
    for i in range(12): a=i*np.pi/6;R=rotY(-a);g.push((np.cos(a)*6.34,.64,np.sin(a)*6.34),R);g.lathe([(0,0),(.2,0),(.16,.06),(.1,.12),(.16,.24),(.2,.34),(.12,.42),(0,.44)],w,12);g.pop()
    for i in range(24): # 受け皿の ひだ
        a=i*np.pi/12;g.ball((np.cos(a)*2.3,2.14,np.sin(a)*2.3),(.11,.12,.11),w,6,5)
    W.put(g);W.ccyl(0,0,6.75,0,.8)
    W.meta['fountain']=dict(c=[0,0,0],pool=[6.05,.48],bowl=[[2.3,2.19],[1.1,3.33]])
    for i in range(12): a=i*np.pi/6+.26;W.light((np.cos(a)*4.4,.75,np.sin(a)*4.4),['#ffd08a','#8fd8ff'][i%2],16,9)
    W.light((0,2.8,0),'#ffe2b0',40,11)
def post(W,x,z,L,ry=0,h=2.9):
    g=M();g.lathe([(0,0),(.17,0),(.17,.08),(.06,.16),(.05,h),(.09,h+.04),(.05,h+.14),(0,h+.2)],IR,12)
    for i,(n,a) in enumerate(L):
        R=rotY(a);y=h-.24-i*.33;b=.28*5.
        for q in (0,np.pi): R2=rotY(a+q); sign(g,n if q==0 else n,R2@np.array([.62 if q==0 else -.62,0,.045])+[0,y,0],.27,R2,.35,.4) if q==0 else None
        sign(g,n,R@np.array([.62,0,-.005])+[0,y,0],.27,R@rotY(np.pi),.35,.4)
        g.box(R@np.array([.62,0,.02])+[0,y,0],(1.38,.29,.035),Mt('paint',PAL['cream'],wear=.4),.01,R)
    o=M();o.add(g,(x,0,z),rotY(ry));W.put(o);W.ccyl(x,z,.2,0,3)
def make(W):
    trees(W);lamp(W);bench(W);strings(W);fountain(W);r=np.random.default_rng(21)
    # 街灯
    for x in np.arange(29.6,88,9.2): putlamp(W,x,6.95,0);putlamp(W,x,-6.95,0)
    for i in range(8): a=i*np.pi/4+np.pi/8;putlamp(W,np.cos(a)*16.4,np.sin(a)*16.4,-a)
    for x in(-23,-31.5,-40,-48.5): putlamp(W,x,8.0);putlamp(W,x,-8.0)
    for z in np.arange(-30,98,14.): putlamp(W,-94.6,z,np.pi/2,50)
    for x,z in((-60,-20),(-60,20),(-82,-21),(-82,21),(-2,-24),(-7.5,-31),(6,-31),(-6.4,24),(6.4,24),(-6.4,33),(6.4,33),(17,43),(17,57),(-22,47),(-34,52),(-13,37),(13,37),(-13,63),(13,63)): putlamp(W,x,z)
    # いす
    for i in range(16):
        a=i*np.pi/8+.0;x,z=np.cos(a)*18.4,np.sin(a)*18.4
        if min(abs(x),abs(z))<6.5: continue
        seat(W,x,z,np.arctan2(-x,-z))
    for z in np.arange(-24,96,8.): seat(W,-97.2,z,-np.pi/2)
    for x in(-52,-36,-27): seat(W,x,7.6,np.pi);seat(W,x+3,-7.6,0)
    for x in(34,52.5,71): seat(W,x,6.7,np.pi);seat(W,x+4.6,-6.7,0)
    for x,z in((22.5,-9.5),(22.5,9.5),(-19.5,-9.5),(-19.5,9.5),(9,-21.6),(-9,21.6),(46.8,6.9),(65,-6.9),(80,6.9),(-44.5,8),(-34,-8),(-95.2,-14),(-95.2,20),(-95.2,54),(-95.2,82),(6,-28),(-19,-28),(8,41),(-9,41)): binn(W,x,z)
    for i in range(8): a=i*np.pi/4;x,z=np.cos(a)*20.6,np.sin(a)*20.6; (planter(W,x,z,-a+np.pi/2,['bushB','bushC'][i%2]) if min(abs(x),abs(z))>5 else None)
    for x in(27.6,45.6,64,82.6): planter(W,x,-6.6,0,'bushB');planter(W,x,6.6,0,'bushC')
    for x in(24.6,): [W.inst('bollard',(x,0,z)) or W.ccyl(x,z,.12,0,.9) for z in(-5,-2.5,0,2.5,5)]
    # 花だんと 生けがき：道の ふちに そって（草の がわ）
    grass=LAND.difference(ALLP);ed=PAVE.buffer(.62).boundary.intersection(grass.buffer(-.35));no=UU([box(-23,-108,16,-33),box(-14,-33,14,-28),box(24,-22,90,-8.0),box(24,8,90,22),box(-56,-24,-26,-8),box(-56,8,-26,24)])
    ed=ed.difference(no)
    for l in (ed.geoms if hasattr(ed,'geoms') else [ed]):
        n=int(l.length/1.0)
        for i in range(n):
            p=l.interpolate(i+.5);q=l.interpolate(i+.6);ry=np.arctan2(-(q.y-p.y),q.x-p.x);k=int((p.x*.13+p.y*.11)%4)
            if (i//9)%4==3: continue
            if (i//9)%2==0: W.inst('hedge',(p.x,0,p.y),ry,(1.02,.95,1.)if 0 else 1.)
            else: W.inst(['flA','flB','flC','flB'][k],(p.x,.02,p.y),ry,1.1)
        if n>4: 
            k=8
    # 木：草の 所へ 間を あけて
    pts=[];ban=UU([box(-23,-66,18,-34),box(-20,-93,20,-60),Point(-66,-40).buffer(12)]);cw=W.meta.get('coaster');tr=np.array(cw['C']).reshape(-1,3)[::6][:,[0,2]] if cw else np.zeros((1,2))+999
    lim=grass.buffer(-1.6);far_=[]
    for _ in range(9000):
        x,z=r.uniform(-102,115),r.uniform(-106,106)
        if not contains_xy(lim,x,z) or (z<-33 and x<shore(z)+9): continue
        if ((tr-[x,z])**2).sum(1).min()<5.4**2: continue
        if abs(z)<22 and 22<x<90: continue
        if -57<x<-25 and 13<abs(z)<17: continue
        if any((x-a)**2+(z-b)**2<(4.6 if abs(z)<70 else 3.8)**2 for a,b in pts): continue
        pts.append((x,z))
    for x,z in pts:
        k=r.random();n='treeA' if k<.42 else 'treeB' if k<.68 else 'treeC' if k<.86 else 'treeD';s=r.uniform(.85,1.2);W.inst(n,(x,float(H(x,z))-.05,z),r.uniform(0,6.28),s,np.array([1,1,1])*r.uniform(.88,1.05));W.ccyl(x,z,.3,0,4)
        for _ in range(2):
            if r.random()<.6: a=r.uniform(0,6.28);X,Z=x+np.cos(a)*1.5,z+np.sin(a)*1.5; (W.inst(['bushA','bushD','bushB','bushC'][r.integers(4)],(X,float(H(X,Z))-.05,Z),a,r.uniform(.8,1.3)) if contains_xy(lim,X,Z) else None)
    print('木',len(pts))
    # まわりの 山の 森：遠くから 見る だけの 木
    W.proto('treeF',M());l=M();crown(l,[((0,3.4,0),2.7),((1.6,2.6,.8),1.9),((-1.5,2.8,-.7),2.0)],46,2.7,[0,1,2,15],77,'#c2d0b4');W.pleaf('treeF',l);W.fl('treeF',sh=0);nF=0
    while nF<2600:
        a=r.uniform(-1.9,1.9);q=125+260*r.random()**1.25;x,z=10+np.cos(a)*q,np.sin(a)*q*1.05
        if LAND.buffer(5).contains(Point(x,z)) or x<-85 or H(x,z)<-1.5: continue
        W.inst('treeF',(x,float(H(x,z))-.6,z),r.uniform(0,6.28),r.uniform(.8,1.6)*(1+q/900),np.array([.80,.92,.78])*r.uniform(.72,1.1));nF+=1
    # 並木：道の中の 木（丸い 鉄の わく）
    ga=M();ga.lathe([(.62,.015),(.62,.03),(.55,.03)],IR,24);ga.lathe([(.60,.012),(0,.012)],Mt('leaves','#5a4c3c'),24)
    for i in range(6): ga.lathe([(.14+i*.08,.026),(.18+i*.08,.026)],IR,24)
    W.proto('grate',ga);W.fl('grate',sh=0)
    for x in(-27.2,-35.7,-44.2,-52.7):
        for s in(1,-1): W.inst('grate',(x,0,s*6.4));W.inst('treeC',(x,0,s*6.4),x,.92);W.ccyl(x,s*6.4,.25,0,4)
    for a in(.6,2.54,3.74,5.68): x,z=np.cos(a)*13.6,np.sin(a)*13.6;W.inst('grate',(x,0,z));W.inst('treeD',(x,0,z),a,1.0);W.ccyl(x,z,.22,0,4)
    # 案内
    post(W,18.6,-12.2,[('a_coaster',-.3),('a_wheel',2.9),('a_gate',.0)],2.2);post(W,11.5,18.2,[('a_carou',.4),('a_kart',-.9),('a_obake',2.0)],.4);post(W,-18.6,12.8,[('a_wheel',2.9),('a_game',2.9),('a_obake',2.4)],.9)
