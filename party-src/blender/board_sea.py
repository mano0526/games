# かもめの みなと町：入り江を かこむ 島。北＝がけの町、西＝さん橋と ふね、東＝灯台、南＝白い浜
from base import *
import base as B_
J,N,ND,SEG,LP,R=setup('sea',11);BI=set(J['bids']);MS=[(N[i][:2],N[k][:2]) for i in range(len(N)) for k in N[i][3] if i not in BI and k not in BI];C0=LP.mean(0)
dmain=lambda x,y:segdist(x,y,MS)[0]
RO=[((345,165),(520,120)),((520,120),(700,135)),((700,135),(880,110)),((880,110),(1090,165)),((1090,165),(1270,140)),((1270,140),(1440,130)),((520,120),(470,-5)),((470,-5),(640,-20)),((640,-20),(800,-35)),((800,-35),(970,-15)),((970,-15),(1150,-10)),((1150,-10),(1330,-20)),((1090,165),(1115,-10)),((700,135),(705,-20))]
def HF(x,y):
    d=dmain(x,y);i=inside(x,y);so=smooth(700,860,y)*smooth(-20,40,i*0+1);nr=smooth(330,150,y)
    out=np.where(i<0,96+nr*250+so*96,74+so*64)+fbm(x,y,.010,3)*np.where(i<0,40,10)*(1-.6*so);e=out-d
    top=2.3+fbm(x,y,.005,5,3)*.35+nr*smooth(60,300,d)*np.where(i<0,8.5,0)*(1+.25*fbm(x,y,.012,8))-so*.35
    wd=np.where(i>0,16,30)+so*np.where(i>0,62,96);z=-3+(top+3)*smooth(-wd,wd*.55,e)
    for a,b,r,h in((1255,520,72,3.2),(-190,330,120,5),(-150,1000,100,3.6),(2010,260,130,6),(2080,880,120,4.5),(1780,1270,90,3),(900,1330,70,2.6),(80,1290,80,3),(1700,-330,150,7),(140,-330,140,6),(1762,400,95,4.2)):
        ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.02,int(abs(a))%97)*20;z=np.maximum(z,-3+(3+h)*smooth(-28,26,ee))
    dp=np.minimum(d,1e3);ro=segdist(x,y,RO)[0]+fbm(x,y,.05,12,2)*7;return z,dict(path=np.maximum(smooth(31.5,28.5,dp+fbm(x,y,.09,11,2)*2.2),smooth(24,17,ro)*smooth(1.6,2.2,z)),near=smooth(80,30,dp),beach=so,town=nr)
L,nz=land(HF,2.0,skip=BI,fix=2.05);B_.L=L
def ground(t):
    p=t.attr('path');be=t.attr('beach');sp=t.new('ShaderNodeSeparateXYZ');t.set(sp,0,t.pos());z=sp.outputs[2];nz_=t.nz()
    g,gr,gn=tex(t,'leafy_grass',.16);g=t.mix(.80,g,t.mix(t.ramp(t.noise(.10,3),.35,.7),srgb('#86c94a'),srgb('#4fa045')));s1,sr,sn=tex(t,'coast_sand_01',.12);s1=t.mix(.5,t.hsv(s1,.5,.8,1.3),srgb('#fbeccb'))
    rk,rr,rn=tex(t,'rock_face_03',.09);r1=t.hsv(t.mix(.55,rk,srgb('#d9c7ae')),.5,.95,1.1);zz=t.m('ADD',z,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(.35,4),.5),1.6));c=t.mix(t.ramp(t.m('SUBTRACT',zz,t.m('MULTIPLY',be,3.)),1.75,1.25),g,s1);k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.1,5),.5),.25)),.76,.62);c=t.mix(k,c,r1)
    c1,cr,cn=tex(t,'cobblestone_floor_04',.17);c1=t.mix(.5,t.hsv(c1,.5,.8,1.55),srgb('#ecd9b8'));ed=t.m('MULTIPLY',p,t.m('SUBTRACT',1,p));c=t.mix(t.ramp(ed,.04,.22),c,srgb('#a98e64'));pp=t.ramp(p,.55,.72);c=t.mix(pp,c,c1)
    wet=t.ramp(z,.30,.02);c=t.mix(wet,c,t.hsv(c,.5,1.15,.66));c=t.mix(t.m('MULTIPLY',t.ramp(z,-.5,-2.6),.8),c,srgb('#5fa9a0'))
    return {'Base Color':c,'Roughness':t.mix(pp,(.9,)*3,(.74,)*3),'Normal':nmap(t,t.mix(pp,t.mix(k,t.mix(be,gn,sn),rn),cn),1.1)}
L.mesh(mat('ground',ground))
gm=leafmat('grass','#8fd04a','#58a23a',.4);gm2=leafmat('grass2','#b4db5c','#7dbb44',.4);TU=[tuft(16,.42,.16,i) for i in range(4)]+[tuft(14,.72,.15,i+9) for i in range(3)];B_.gm=gm
for i,m in enumerate(TU):m.materials.append(gm if i%2 else gm2)
A=lambda xy,k=None:L.at(xy[:,0],xy[:,1],k)
n=260000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-700,1420,n)],1);xy=xy[(A(xy)>1.75+3*A(xy,L.M['beach'])+.4*fbm(xy[:,0],xy[:,1],.018,22))&(A(xy,L.M['path'])<.1)&(L.slope(xy[:,0],xy[:,1])<.85)][:80000];nr=A(xy,L.M['near']);tall=(fbm(xy[:,0],xy[:,1],.02,21)>.15)&(nr<.5);ix=np.where(tall,R.randint(4,7,len(xy)),R.randint(0,4,len(xy)))
scatter('gr',P3(xy,-.03),np.stack([R.normal(0,.15,len(xy)),R.normal(0,.15,len(xy)),R.uniform(0,6.3,len(xy))],1),R.uniform(.7,1.25,len(xy))*(1-.42*nr),ix,TU,'T')
FL=[flower('#ff7a9a','#ffe05a',.6,1,5,.20),flower('#ffffff','#ffc21f',.5,2,5,.17),flower('#7fa8ff','#fff2a0',.55,3,5,.18),flower('#ffb03c','#ffe27a',.5,4,5,.18)]
n=26000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-500,1400,n)],1);xy=xy[(fbm(xy[:,0],xy[:,1],.017,33,3)>.22)&(A(xy)>2.0+3*A(xy,L.M['beach']))&(A(xy,L.M['path'])<.05)][:2600];scatter('fl',P3(xy),np.stack([R.normal(0,.1,len(xy)),R.normal(0,.1,len(xy)),R.uniform(-.6,.6,len(xy))],1),R.uniform(1.,1.5,len(xy)),((fbm(xy[:,0],xy[:,1],.006,44,2)+1)*2.6).astype(int)%4,FL,'T');print('木 草',len(xy),flush=True)
STN=[asset('rock_moss_set_02',f'rock_moss_set_02_rock{k}',.5,.5,1.4) for k in('08','09','11','12')];edges(STN,seg=MS)
discs(tinted('rim','castle_brick_02_white',.35,'#f3dfb8',.7,dirt=.25,val=1.1))
wd=wood('wood','#a4744a',.55);w2=wood('w2','#c79a66',.5)
# ---- さん橋（近道）
br=[ND[J['J']]]+[ND[i] for i in J['bids']]+[ND[J['M']]];z0,z1=nz[J['J']],nz[J['M']];planks(br,lambda u:2.05+(z0-2.05)*max(0,1-u*9)+(z1-2.05)*max(0,1-(1-u)*9)-.02,w2,3.1)
# ---- 石の 岸壁（北と 西の 入り江がわ）
qs=stone('quay','#cfc3ac',.5,.32)
for a,b in MS:
    a,b=np.array(a,float),np.array(b,float);m=(a+b)/2
    if m[1]>700 or m[0]>1350 or(abs(m[0]-J['nodes'][J['J']][0])<46 and m[1]<300):continue
    d=(b-a)/np.linalg.norm(b-a);nn=np.array([-d[1],d[0]]);nn=nn if np.dot(nn,C0-m)>0 else -nn;q=m+nn*66;z=G(*(m+nn*44))
    bev(obj('qw',boxm(np.linalg.norm(b-a)/U*1.16,1.5,5.2,-5.0,1.,1.),'T',qs,P(q[0],q[1],z),(0,0,math.atan2(-d[1],d[0]))),.07)
    if R.rand()<.5:obj('bo',lathe([(.20,.1),(.16,.5),(.24,.62),(.24,.74),(.10,.80),(.001,.81)],14),'P1',flat('iron','#3a4048',.5,.7),P(q[0]+nn[0]*4,q[1]+nn[1]*4,z+.1))
# ---- 町：がけに ならぶ 家
RF=['#e8703a','#d9553f','#e89a3a','#3f8fb8'];PL_=['#fff6e2','#ffe3c4','#ffd9cc','#dff0f2']
HS=[(330,110,.10),(470,40,-.06),(620,70,.04),(790,30,-.05),(950,70,.08),(1190,90,-.05),(1330,50,.06),(1480,80,-.08),(380,-60,.0),(560,-80,.05),(690,-120,-.04),(920,-110,.05),(1060,-70,0),(1240,-95,-.05),(1400,-90,.06),(1040,95,.03)]
for i,(x,y,a) in enumerate(HS):
    k=.92+.16*((i*7)%5)/4;z=min(G(x+dx,y+dy) for dx in(-40,40) for dy in(-28,30))
    if G(x,y)<1.4:print('家 水',x,y);continue
    house(x/U,-y/U,z+.12,a,'P0' if i%2 else 'P1',3.9*k*(1.18 if i%5==2 else 1),3.3*k,(2.5+.9*(i%3==1))*k,2.1*k,RF[i%4],PL_[(i*3)%4],i);KEEP.append((x,y,84))
tower(800/U,120/U,G(800,-120)-.1,1.55,7.2,'P0',stone('twr','#ffeccb',.7,.3),roofm('rfT','#3f8fb8'),1.5,False,3,3);KEEP.append((800,-120,70))
for sx,rr_ in((0,0),):
    ck=(800/U,120/U-1.56,G(800,-120)+5.6);obj('ck',lathe([(.80,0),(.80,.10),(.70,.14),(.001,.14)],32),'P0',flat('white','#ffffff',.4),ck,(math.pi/2,0,0))
    for l_,a_ in((.55,.5),(.36,2.2)):obj('ch',boxm(.07,.03,l_,0),'P0',flat('hand','#2a2030',.5),(ck[0],ck[1]-.17,ck[2]),(0,a_,0))
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#2f9fd8' if k==0 else '#ff7a3a');KEEP.append((x,y-74,70))
# ---- 灯台
lx,ly=1762,400;z=G(lx,ly)-.2;wh=stone('lwh','#fffaf0',.8,.3);rd=stone('lrd','#e2473c',.85,.3);H=10.5;rr=lambda q:1.75-.75*q/H
for k in range(5):a_,b_=k*H/5,(k+1)*H/5;obj('lh',lathe([(rr(a_),a_),(rr(b_),b_)],36,wob=.008,seed=k),'P0',rd if k%2 else wh,P(lx,ly,z))
obj('lg',lathe([(1.0,H),(1.55,H+.15),(1.55,H+.38),(.9,H+.40)],32),'P0',wh,P(lx,ly,z));obj('ll',lathe([(.78,H+.4),(.78,H+1.8)],16),'P0',mat('lampg',lambda t:{'Base Color':srgb('#ffe9a8'),'Emission Color':srgb('#ffdc80'),'Emission Strength':2.4}),P(lx,ly,z));obj('lr',lathe([(1.12,H+1.75),(1.02,H+1.95),(.55,H+2.5),(.08,H+2.85),(.14,H+3.05),(.001,H+3.2)],28),'P0',rd,P(lx,ly,z))
for k in range(12):a=k/12*6.283;obj('lp',lathe([(.035,0),(.035,.62)],6),'P0',flat('white','#ffffff',.4),P(lx,ly,z+H+.38)+Vector((math.cos(a)*1.45,math.sin(a)*1.45,0)))
obj('lt',lathe([(1.43,H+.95),(1.47,H+.98),(1.43,H+1.01)],32),'P0',flat('white','#ffffff',.4),P(lx,ly,z));KEEP.append((lx,ly,60))
# ---- ふね
def hull(l,w,h,fl=.5,n=22,cs=10):
    v=[];f=[]
    for i in range(n+1):
        u=i/n*2-1;q=(1-max(0,u)**2.2) if u>0 else (1-.35*abs(u)**3);ww=max(.03,w*q);sh=h*(.30*u*u+.18*max(0,u))
        for j in range(cs+1):t=j/cs*2-1;y=ww*np.sign(t)*abs(t)**.55;v.append((u*l+max(0,u)**2*.12*l*(1-abs(t)),y,h*(-.42)+(h*1.0+sh+.42*0)*(abs(t)**2.4)*(1) ))
    for i in range(n):
        for j in range(cs):k=i*(cs+1)+j;f.append((k,k+1,k+cs+2,k+cs+1))
    f.append(tuple(range(cs,-1,-1)));return mesh('hull',v,f)
def ship(x,y,a,s,col,c,kind='fish'):
    M=Matrix.Translation(P(x,y,0))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4)
    def put(me,m,loc=(0,0,0),rot=(0,0,0),bv=0,th=0):
        q=obj('sh',me,c,m);q.matrix_world=M@Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()
        if th:k=q.modifiers.new('s','SOLIDIFY');k.thickness=th;k.offset=0
        if bv:bev(q,bv)
        return q
    pm=tinted('hu'+col,'brown_planks_03',.4,col,.88,dirt=.35,val=1.2);cl=mat('sail',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.2,4),.3,.7),srgb('#fffaf0'),srgb('#efe2c8')),'Roughness':.9,'Normal':bump(t,t.noise(3,4),.3,.1)})
    if kind=='fish':
        put(hull(2.6,.95,1.0),pm,(0,0,.35),th=.12);put(boxm(3.6,1.5,.10,.55),wd);cab=flat('cabw','#fffaf0',.5);put(boxm(1.2,1.15,1.25,.6),cab,(-.7,0,0),bv=.06);put(boxm(1.5,1.4,.12,1.85),flat('rf'+col,col,.5),(-.7,0,0),bv=.04)
        for sy in(-1,1):put(boxm(.7,.04,.42,1.15),flat('glassb','#7fc4e8',.1),(-.7,sy*.58,0))
        put(boxm(.04,.8,.42,1.15),flat('glassb','#7fc4e8',.1),(-.09,0,0));put(lathe([(.05,.5),(.035,3.4)],8),wd,(.35,0,0));put(lathe([(.03,0),(.03,1.8)],6),wd,(.35,0,2.6),(0,1.05,0))
        for k in range(3):put(lathe([(.001,0),(.17,.05),(.20,.2),(.12,.35),(.001,.36)],12),flat('fl%d'%k,['#ff5a3c','#ffd23d','#ffffff'][k],.4),(.9+k*.32,(-1)**k*.3,.64))
    else:
        put(hull(5.2,1.55,1.9),pm,(0,0,.9),th=.16);put(boxm(8.4,2.4,.12,1.75),w2);tr=flat('gold','#e8b23c',.35,.6);put(boxm(2.4,2.5,1.1,1.8,.96,.96),pm,(-3.4,0,0),bv=.06);put(boxm(2.6,2.7,.14,2.9),wd,(-3.4,0,0),bv=.04)
        for sx in range(-3,4):
            for sy in(-1,1):put(lathe([(.14,-.02),(.14,.04),(.001,.05)],14),tr,(sx*1.0,sy*1.40,1.55),(sy*-math.pi/2,0,0))
        for mx,hh in((1.9,8.4),(-1.4,7.4)):
            put(lathe([(.16,1.7),(.09,hh),(.13,hh+.1),(.001,hh+.2)],12),wd,(mx,0,0))
            for lv,(zz,ww,ht) in enumerate(((3.3,4.2,2.3),(5.9,3.2,1.7))):
                put(lathe([(.07,-ww/2-.2),(.07,ww/2+.2)],8),wd,(mx+.18,0,zz+ht),(math.pi/2,0,.95));nx,ny=12,8;v=[];f=[]
                for i in range(ny+1):
                    for j in range(nx+1):q=j/nx*2-1;r_=i/ny;v.append((.2+.75*math.sin(math.pi*min(1,r_*.95+.02))*(1-.55*q*q),q*ww/2*(1-.10*math.sin(r_*3.1)+.06*r_),zz+ht-(ht)*r_+.22*r_*q*q))
                for i in range(ny):
                    for j in range(nx):k=i*(nx+1)+j;f.append((k,k+1,k+nx+2,k+nx+1))
                put(mesh('sl',v,f),cl,(mx,0,0),(0,0,.95))
            put(mesh('fg',[(mx,0,hh+.1),(mx-1.0,.1,hh-.15),(mx,0,hh-.45)],[(0,1,2)],None,False),flat('flag','#ff5a3c',.8))
        put(lathe([(.10,0),(.05,2.6)],10),wd,(4.6,0,2.4),(0,1.15,0))
ship(520,560,.35,1.0,'#7a4a2c','P0','big')
for x,y,a,s,c in((400,430,1.2,.95,'#2f7fd8'),(1010,360,.1,1.0,'#e5473c'),(640,390,-.2,.9,'#2fa07a'),(700,690,.5,.9,'#f0a030'),(1450,700,2.2,.95,'#2f7fd8'),(1820,820,.4,1.0,'#e5473c'),(80,560,1.4,1.,'#2fa07a')):
    if G(x,y)>-.6 or not clear(x,y,3.4*s,46):print('ふね 木',x,y,round(G(x,y),1))
    else:ship(x,y,a,s,c,'P1')
# ---- 船着き場（船マス）：ふだと ロープの くい
for i in J['spec']:
    x,y=ND[i];v=np.array([x,y])-C0;v/=np.linalg.norm(v);a=math.atan2(-v[1],v[0]);p0=np.array([x,y])+v*40;p1=np.array([x,y])+v*190;planks([p0,p1],1.55 if G(*p1)<.8 else G(*p1)+.3,w2,2.4,'T')
    q=np.array([x,y])+v*66+np.array([v[1],-v[0]])*34;z=G(*q);obj('sg',lathe([(.10,-.3),(.09,2.7)],8),'P1',wd,P(q[0],q[1],z));bev(obj('sb',boxm(1.5,.14,.95,1.75),'P1',flat('sgb','#2f7fd8',.5),P(q[0],q[1],z)),.05);bev(obj('sc',boxm(1.7,.10,1.15,1.65),'P1',flat('white','#ffffff',.4),P(q[0],q[1],z)+Vector((0,.05,0))),.05);KEEP.append((q[0],q[1],26));KEEP.append((*(p0+p1)/2,80))
# ---- 浜：パラソル・いす・すなの城・ボール
def parasol(x,y,c1,c2):
    z=G(x,y);n=16;v=[(0,0,2.75)];f=[];mi=[]
    for r_,h in((.6,2.62),(1.2,2.30),(1.62,1.95)):v+=[(math.cos(k/n*6.283)*r_,math.sin(k/n*6.283)*r_,h) for k in range(n)]
    for k in range(n):q=(k+1)%n;f+=[(0,1+k,1+q)]+[(1+k+n*j,1+k+n*(j+1),1+q+n*(j+1),1+q+n*j) for j in(0,1)];mi+=[(k//2)%2]*3
    o=obj('pa',mesh('pa',v,f,None,False,mi),'P1',[flat('u'+c1,c1,.75),flat('u'+c2,c2,.75)],P(x,y,z),(.16,.10,0));m=o.modifiers.new('s','SOLIDIFY');m.thickness=.05;obj('pq',lathe([(.05,-.3),(.045,2.8),(.09,2.85),(.001,2.95)],8),'P1',flat('white','#ffffff',.4),P(x,y,z),(.16,.10,0))
    bev(obj('tw',boxm(1.0,2.0,.05,.04),'P1',flat('u'+c1,c1,.75),P(x+34,y+6,G(x+34,y+6)),(0,0,.2)),.02);KEEP.append((x,y,46))
for x,y,a,b in((240,1010,'#ff5a4a','#fff6e4'),(480,1090,'#2f9fd8','#fff6e4'),(760,1040,'#ffb52e','#fff6e4'),(1010,960,'#ff5a4a','#fff6e4'),(1290,930,'#2fb88a','#fff6e4'),(440,880,'#ffb52e','#fff6e4'),(1010,745,'#2f9fd8','#fff6e4'),(1500,960,'#2f9fd8','#fff6e4')):
    if G(x,y)>.35 and clear(x,y,2.8,34) and dmain(np.array([float(x)]),np.array([float(y)]))[0]>50:parasol(x,y,a,b)
    else:print('木 かさ なし',x,y,round(G(x,y),1))
sm=tinted('sandc','coast_sand_01',.5,'#eccf94',.7,dirt=.2,val=1.2)
for x,y in((590,1120),(1180,880)):
    z=G(x,y);
    if z<.2:continue
    for dx,dy,r,h in((0,.1,.62,1.9),(-1.15,-.1,.42,1.15),(1.15,-.1,.42,1.15),(-.6,-.95,.38,.9),(.6,-.95,.38,.9)):
        q=P(x,y,z)+Vector((dx,dy,0));obj('sc',lathe([(r*1.22,-.2),(r,h),(.001,h)],18,wob=.02,seed=int(x)),'P1',sm,q)
        for k in range(6):a=k/6*6.283;obj('sm',boxm(r*.42,r*.30,.22,h-.02),'P1',sm,q+Vector((math.cos(a)*r*.80,math.sin(a)*r*.80,0)),(0,0,a+1.57))
        if dx==0:obj('sf',lathe([(.03,h),(.03,h+1.0)],6),'P1',wd,q);obj('sg',mesh('sg',[(0,0,h+1.),(.6,.05,h+.8),(0,0,h+.6)],[(0,1,2)],None,False),'P1',flat('flag','#ff5a3c',.8),q)
    bev(obj('sw',boxm(2.5,.22,.55,-.1),'P1',sm,P(x,y,z)+Vector((0,-.75,0))),.05)
B_1=asset('Barrel_01','Barrel_01');CR=asset('wooden_crate_01','wooden_crate_01')
for x,y,a,m in((330,330,.3,B_1),(345,345,1.,B_1),(318,350,.4,CR),(620,120,0,CR),(1010,175,.5,CR),(1030,170,1.2,B_1),(265,560,.4,CR),(262,580,.9,B_1),(1330,150,.2,CR)):
    if G(x,y)>1.2 and clear(x,y,1.2,14) and free(x,y,-30):obj('b',m,'P0',None,P(x,y,G(x,y)),(0,0,a),1.35)
for x,y in((560,1060),(1200,170),(860,130),(180,800),(1700,560),(470,150),(1530,210),(1340,800)):
    if G(x,y)>1. and clear(x,y,2.6,18) and free(x,y):lamp(x/U,-y/U,G(x,y),'P0')
# ---- 木：ヤシ（浜）・まるい木（町）
from palm import palm
PL=[palm(1),palm(2,7.0,2.2),palm(3,5.4,1.2),palm(4,6.4,2.8)];core=flat('core','#2f5a22',.9);TR=[tree(20+i,leafmat('lt%d'%i,*c,.4,.5),core,h,w) for i,(c,h,w) in enumerate(((('#8fcf4a','#4f9a34'),5.0,2.0),(('#6fbf52','#3f8a3e'),5.8,2.2),(('#a9d65a','#6fae3e'),4.2,1.7)))]
d1=lambda x,y:dmain(np.array([float(x)]),np.array([float(y)]))[0];sl=lambda x,y:L.slope(np.array([float(x)]),np.array([float(y)]))[0]
p=poisson(60,(80,1800,780,1240),70,lambda x,y:G(x,y)>.6 and d1(x,y)>52 and clear(x,y,6.,46) and free(x,y,22),11);spread('pal',p,PL,(.75,1.0),13,tilt=.05)
q=poisson(230,(-420,2280,-600,1420),50,lambda x,y:G(x,y)>1.9 and sl(x,y)<1.2 and d1(x,y)>54 and clear(x,y,5.5,42) and free(x,y,20) and (y<700),18);spread('tr',q,TR,(.7,1.1),19)
q2=poisson(60,(-420,2280,780,1420),60,lambda x,y:G(x,y)>1.2 and inside(np.array([float(x)]),np.array([float(y)]))[0]<-190,28);spread('pf',q2,PL,(.9,1.2),29)
BU=[bush(10+i,leafmat('lb%d'%i,*c,.38,.5),core) for i,c in enumerate((('#86c93c','#4f9a32'),('#ff9ab8','#e0608a'),('#5cc05a','#2f8a4a')))];b=poisson(220,(80,1760,-200,1120),32,lambda x,y:G(x,y)>1.9 and d1(x,y)>42 and clear(x,y,1.2,16) and free(x,y,4) and sl(x,y)<1. and y<760,23);spread('bsh',b,BU,(.7,1.2),24)
RK=[asset('rock_moss_set_01',f'rock_moss_set_01_rock0{k}',.4,.5,1.3) for k in(2,3,4,6)];b=poisson(100,(-380,2260,-300,1400),58,lambda x,y:-1.8<G(x,y)<.9 and G(x,y,L.M['beach'])<.4 and d1(x,y)>70 and clear(x,y,1.2,20) and free(x,y,0),29);spread('rk',b,RK,(.5,1.25),30,'T',-.35)
bz=flat('buoy','#ff5a3c',.4)
for x,y in((900,430),(1120,470),(1330,640),(1080,650),(460,740),(1880,620),(60,320)):
    if G(x,y)<-.6:obj('by',lathe([(.001,-.4),(.42,-.25),(.46,.1),(.20,.25),(.12,.9),(.001,.95)],16),'P1',bz,P(x,y,.05),(.12,.1,0));obj('bw',lathe([(.45,.0),(.47,.06),(.40,.14)],16),'P1',flat('white','#ffffff',.4),P(x,y,.05),(.12,.1,0))
print('木',len(p),len(q),flush=True)
finish(w1='#1186c8',w2='#5fe4e0',pet='#ffffff',lh=[lx,ly,round((z*0+G(lx,ly)-.2+H+1.1)*U,1)]);sun();world();camera()
if __name__=='__main__':go()
