# ふわふわ雪山：氷の湖と 丸太の宿、うしろに 雪崩の山、まん中を リフトが 通る
from base import *
import base as B_
J,N,ND,SEG,LP,R=setup('snow',7);LK=(1040,790,190,118)   # 湖 (x,y,横,縦)
def HF(x,y):
    e=inside(x,y)+84+fbm(x,y,.012,3)*34+fbm(x,y,.05,4,2)*8;yc=215-330*np.abs((x-930)/920)**1.6+fbm(x,y,.006,15,4)*85+fbm(x,y,.03,16,3)*16;e=np.maximum(e,(yc-y)*.9)
    top=2.5+fbm(x,y,.0045,5,3)*.55+1.6*smooth(900,200,y)
    # うしろの 山なみ
    for a,b,h,r in((900,-250,17,430),(560,-190,11,300),(1290,-210,13,330),(240,-330,9,300),(1640,-300,12,360),(2000,-160,8,260),(-120,-120,7,260)):
        d=np.hypot(x-a,(y-b)*1.25)/r;rg=np.abs(fbm(x,y,.011,int(h*7),4));top=np.maximum(top,2+h*np.maximum(0,1-d)**1.15*(1.12-.42*rg)+fbm(x,y,.03,9)*.5*smooth(1.1,.5,d))
    z=-3+(top+3)*smooth(-34,22,e);z=np.where(e<22,z+.4*fbm(x,y,.04,6)*smooth(-60,0,e)*smooth(40,0,e),z)
    q=np.hypot((x-LK[0])/LK[2],(y-LK[1])/LK[3])+fbm(x,y,.012,21,3)*.12;lk=smooth(1.10,.96,q);z=z*(1-lk)+2.35*lk+np.where((q>1.02)&(q<1.5),.35*smooth(1.5,1.12,q)*smooth(1.0,1.1,q),0)
    for a,b,r in((-150,420,110),(1960,560,120),(2080,980,130),(-60,1240,120),(1780,1290,100),(620,1330,70)):
        ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.02,int(a)%97)*26;z=np.maximum(z,-3+(4.6+r*.014)*smooth(-20,26,ee))
    dp=dpath(x,y);return z,dict(path=smooth(31.5,28,dp+fbm(x,y,.09,11,2)*3),near=smooth(80,30,dp),ice=lk)
L,nz=land(HF,2.2);B_.L=L
def ground(t):
    p=t.attr('path');ice=t.attr('ice');sp=t.new('ShaderNodeSeparateXYZ');t.set(sp,0,t.pos());z=sp.outputs[2];nz_=t.nz()
    rk,rr,rn=tex(t,'rock_face_03',.10);rk=t.mix(.5,rk,srgb('#7d8396'));rk=t.hsv(rk,.5,.8,.95);sn=t.mix(t.ramp(t.noise(.13,4),.35,.7),srgb('#ffffff'),srgb('#e2ecfb'))
    k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(.9,6,.6),.5),.42)),.66,.50);c=t.mix(k,sn,rk)
    c1,cr,cn=tex(t,'cobblestone_floor_04',.17);c1=t.mix(.45,t.hsv(c1,.5,.6,1.35),srgb('#b9c0d2'));pp=t.m('MULTIPLY',t.ramp(p,.5,.75),t.ramp(t.noise(.9,5,.65),.66,.50));c=t.mix(pp,c,c1);ed=t.m('MULTIPLY',p,t.m('SUBTRACT',1,p));c=t.mix(t.ramp(ed,.06,.24),c,srgb('#cbdaf2'))
    # 氷：青く すきとおった 面に 白い ひび
    v=t.new('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');t.set(v,'Scale',.30);w=t.new('ShaderNodeVectorMath',operation='ADD');t.set(w,0,t.pos());ns=t.new('ShaderNodeTexNoise');t.set(ns,'Scale',.7);sc=t.new('ShaderNodeVectorMath',operation='SCALE');t.set(sc,0,ns.outputs[1]);t.set(sc,3,1.6);t.set(w,1,sc.outputs[0]);t.set(v,0,w.outputs[0])
    ic=t.mix(t.ramp(t.noise(.28,4),.3,.75),srgb('#7cc6ee'),srgb('#bfe9fb'));ic=t.mix(t.m('MULTIPLY',t.ramp(v.outputs[0],.030,.0),.75),ic,(.95,.98,1.));ic=t.mix(t.ramp(t.noise(.5,5,.6),.60,.74),ic,srgb('#f2f8ff'));c=t.mix(t.ramp(ice,.55,.75),c,ic)
    wet=t.ramp(z,.35,.05);c=t.mix(wet,c,srgb('#8fb4cf'));c=t.mix(t.m('MULTIPLY',t.ramp(z,-.4,-2.4),.8),c,srgb('#4f7f98'))
    b=bump(t,t.noise(1.4,6,.55),.22,.35);n=t.new('ShaderNodeMix',data_type='VECTOR');t.set(n,0,k);t.set(n,4,b);t.set(n,5,nmap(t,rn,1.1));ro=t.new('ShaderNodeMix',data_type='FLOAT');t.set(ro,0,t.ramp(ice,.55,.75));t.set(ro,2,.78);t.set(ro,3,.10)
    return {'Base Color':c,'Roughness':ro.outputs[0],'Normal':n.outputs[1],'Subsurface Weight':.12,'Subsurface Radius':(.4,.7,1.),'Subsurface Scale':.25}
L.mesh(mat('ground',ground))
STN=[asset('rock_moss_set_02',f'rock_moss_set_02_rock{k}',.35,.6,1.1) for k in('08','09','11','12')];edges(STN,(.18,.34),(12,22))
discs(tinted('rim','castle_brick_02_white',.35,'#cfd6e6',.7,dirt=.25,val=1.1))
# ---- 宿・いえ
H=[(520,900,.12,'#b5483c','#f3e6d2',1,1.15),(700,935,-.10,'#3f6fae','#efe2cd',2,1.),(610,800,.05,'#b5483c','#efe2cd',3,.95),(1390,760,-.14,'#3f8a72','#f3e6d2',4,1.1),(1330,900,.12,'#b5483c','#efe2cd',5,1.),(440,560,.10,'#3f6fae','#f3e6d2',6,1.)]
for i,(x,y,a,rc,pc,sd,k) in enumerate(H):
    if not clear(x,y,4.6*k,48):print('宿 かくす',x,y)
    house(x/U,-y/U,min(G(x+dx,y+dy) for dx in(-40,40) for dy in(-30,30))+.12,a,'P0' if i%2 else 'P1',4.0*k,3.3*k,2.3*k,2.4*k,rc,pc,sd);KEEP.append((x,y,88))
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#2f7fd0' if k==0 else '#e5423f');KEEP.append((x,y-74,70))
# ---- かまくら（雪の 家）
sm=mat('snowb',lambda t:{'Base Color':t.mix(t.ramp(t.noise(.8,4),.35,.7),srgb('#ffffff'),srgb('#dfe9fa')),'Roughness':.7,'Normal':bump(t,t.noise(2.2,5),.3,.15),'Subsurface Weight':.15,'Subsurface Radius':(.4,.7,1.),'Subsurface Scale':.25})
dk=flat('dark','#1d2a44',.9)
def igloo(x,y,r,c):
    z=G(x,y)-.05;b=lathe([(r*math.cos(a),r*math.sin(a)*.92) for a in np.linspace(0,1.55,16)]+[(.01,r*.92)],40,wob=.012,seed=int(x));obj('ig',b,c,sm,P(x,y,z));n=14;v=[];f=[]
    for j in range(2):
        for s,rr in((0,r*.46),(1,r*.62)):
            for k in range(n+1):a=math.pi*k/n;v.append((math.cos(a)*rr,-r*.55-j*r*.62,math.sin(a)*rr*1.12))
    m=n+1;q=lambda j,s,k:(j*2+s)*m+k
    for k in range(n):f+=[(q(0,1,k),q(1,1,k),q(1,1,k+1),q(0,1,k+1)),(q(1,0,k),q(1,0,k+1),q(1,1,k+1),q(1,1,k)),(q(0,0,k),q(0,0,k+1),q(1,0,k+1),q(1,0,k))]
    bev(obj('id',mesh('id',v,f),c,sm,P(x,y,z)),.05);obj('ik',mesh('ik',[(math.cos(a)*r*.47,-r*.98,math.sin(a)*r*.47*1.12) for a in np.linspace(0,math.pi,n+1)],[tuple(range(n+1))],None,False),c,mat('iglow',lambda t:{'Base Color':srgb('#3a2412'),'Emission Color':srgb('#ffa53d'),'Emission Strength':1.1}),P(x,y,z));KEEP.append((x,y,r*U*1.25))
igloo(820,900,2.0,'P0');igloo(900,955,1.5,'P1');igloo(1290,590,1.8,'P1')
# ---- ゆきだるま
def snowman(x,y,s,c,hat,a=0):
    z=G(x,y)-.1;M=Matrix.Translation(P(x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4)
    def put(me,m,loc=(0,0,0),rot=(0,0,0)):q=obj('sm',me,c,m);q.matrix_world=M@Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4();return q
    for zz,r in((.62,.80),(1.72,.58),(2.55,.44)):put(lathe([(r*math.sin(t)+.0001,-r*math.cos(t)) for t in np.linspace(0,math.pi,20)],28,wob=.012),sm,(0,0,zz))
    co=flat('coal','#1c1a22',.5);w=lathe([(.0001,-.055),(.045,-.03),(.055,.01),(.03,.05),(.0001,.055)],10)
    for dx in(-.15,.15):put(w,co,(dx,-.42,2.64))
    for k in range(5):q=(k-2)*.10;put(w,co,(q,-.43,2.40+.05*abs(k-2)**1.4*.6)).scale*=.7
    put(lathe([(.075,0),(.05,.22),(.001,.52)],12),flat('car','#ff8a1e',.55),(0,-.42,2.54),(math.pi/2,0,0))
    for zz in(1.55,1.85):put(w,co,(0,-.58,zz)).scale*=1.3
    put(lathe([(.42,0),(.50,.06),(.46,.20),(.36,.24)],24),flat('sc'+hat,hat,.85),(0,0,2.06));put(boxm(.22,.08,.75,-.75,.9),bpy.data.materials['sc'+hat],(.22,-.52,2.16),(.1,.1,0))
    h=flat('ht','#33405e',.7);put(lathe([(.62,0),(.62,.07),(.36,.09),(.34,.58),(.30,.62),(.001,.62)],24),h,(0,0,2.92),(.08,.10,0))
    for sx in(-1,1):put(lathe([(.045,0),(.035,.5),(.02,.95)],7),wood('tw','#6e4a2c',.6),(sx*.5,0,1.85),(0,sx*1.05,0))
for i,(x,y,s,h,a) in enumerate(((1000,930,.95,'#e5423f',.2),(760,470,.85,'#2f9e44',-.3),(1450,600,.9,'#2f7fd0',.4),(380,980,.8,'#f0a020',.3))):
    if clear(x,y,3*s,22):snowman(x,y,s,'P1' if i%2 else 'P0',h,a);KEEP.append((x,y,40))
    else:print('だるま かくす',x,y)
# ---- 大きな もみの木（明かりつき）
lp=leafmat('lfp','#4fa968','#2f7a50',.22,.6);core=flat('core','#3f7f5a',.9);tx,ty=1080,600;tz=G(tx,ty)-.1;T0=pine(77,lp,core,11.5,3.5,9000);obj('big',T0,'P2',None,P(tx,ty,tz));r=np.random.RandomState(3);BC=['#ff4a4a','#ffd23d','#4ab0ff','#ff7bd0','#8dff6a']
bl=[mesh('bl'+c,*(lambda m:([tuple(v.co) for v in m.vertices],[tuple(p.vertices) for p in m.polygons]))(lathe([(.0001,-.16),(.12,-.09),(.16,0),(.12,.09),(.0001,.16)],12))) for c in BC]
for m,c in zip(bl,BC):m.materials.append(mat('lit'+c,lambda t,c=c:{'Base Color':srgb(c),'Roughness':.2,'Emission Color':srgb(c),'Emission Strength':2.2}))
pt=[]
for k in range(150):u=k/150;a=u*6.283*8.5;hh=1.9+u*9.0;rr=3.55*(1-((hh-1.8)/9.9)*.93)*.98;pt.append((tx/U+math.cos(a)*rr,-ty/U+math.sin(a)*rr,tz+hh))
scatter('blb',pt,np.zeros((150,3)),r.uniform(.8,1.2,150),r.randint(0,5,150),bl,'P2')
sh=[];
for k in range(10):a=math.pi/2+k*math.pi/5;q=1.0 if k%2==0 else .45;sh.append((math.cos(a)*q,math.sin(a)*q))
sv=[(x*.9,-.12,z*.9) for x,z in sh]+[(x*.9,.12,z*.9) for x,z in sh]+[(0,-.30,0),(0,.30,0)];sf=[(i,(i+1)%10,20) for i in range(10)]+[((i+1)%10+10,i+10,21) for i in range(10)]+[(i+10,(i+1)%10+10,(i+1)%10,i) for i in range(10)]
obj('st',mesh('st',sv,sf,None,False),'P2',mat('stg',lambda t:{'Base Color':srgb('#ffc83a'),'Metallic':.5,'Roughness':.25,'Emission Color':srgb('#ffb020'),'Emission Strength':1.2}),(tx/U,-ty/U,tz+12.1));KEEP.append((tx,ty,110))
for k in range(9):
    a=k/9*6.28;x,y=tx+math.cos(a)*62,ty+math.sin(a)*46;c=['#e5423f','#2f7fd0','#f0b429','#8a5cd6','#2f9e44'][k%5]
    if a<3.3:s_=R.uniform(.6,1.);bev(obj('gf',boxm(s_,s_,s_*.8,0),'P2',flat('gf'+c,c,.45),P(x,y,G(x,y)),(0,0,R.uniform(0,1.5))),.05);bev(obj('gr',boxm(s_*1.03,.14,s_*.82,0),'P2',flat('rib','#fff2c8',.4),P(x,y,G(x,y)),(0,0,0)),.02)
# ---- リフト：柱と 綱と 赤い かご（近道ぞい）
bp=[ND[J['J']]]+[ND[i] for i in J['bids']]+[ND[J['M']]];ir=flat('iron','#46506a',.45,.7);cab=flat('cab','#d8392f',.35);tops=[]
def bez(u):f=u*(len(bp)-1);i=min(len(bp)-2,int(f));return bp[i]+(bp[i+1]-bp[i])*(f-i)
for k,u in enumerate((.06,.28,.50,.72,.93)):
    q=bez(u);d=bez(min(1,u+.03))-bez(u-.03);d/=np.linalg.norm(d);n_=np.array([d[1],-d[0]]);n_=n_ if n_[1]<0 else -n_;x,y=q+n_*66;z=G(x,y);h=5.2
    obj('pl',lathe([(.42,-.5),(.40,.4),(.20,.6),(.15,h),(.001,h)],14),'P0',ir,P(x,y,z));bev(obj('pa',boxm(.24,2.2,.24,h-.1),'P0',ir,P(x,y,z),(0,0,math.atan2(-d[1],d[0]))),.04);tops.append(np.array([x/U,-y/U,z+h+.1]));KEEP.append((x,y,38))
def rope(a,b,sag,c):
    n=14;v=[];f=[]
    for i in range(n+1):
        u=i/n;p=a+(b-a)*u;p=p-np.array([0,0,sag*4*u*(1-u)]);v+=[(p[0]+math.cos(t)*.045,p[1]+math.sin(t)*.045*0,p[2]+math.sin(t)*.045) for t in np.arange(5)/5*6.283]
    for i in range(n):f+=[(i*5+j,i*5+(j+1)%5,i*5+5+(j+1)%5,i*5+5+j) for j in range(5)]
    obj('rp',mesh('rp',v,f),c,ir)
for a,b in zip(tops,tops[1:]):
    d=(b-a)/np.linalg.norm(b-a);s_=np.array([-d[1],d[0],0])*.95
    for q in(-1,1):rope(a+s_*q,b+s_*q,.55,'P0')
    m=(a+b)/2+s_-np.array([0,0,.55]);o_=dict(rot=(0,0,math.atan2(d[1],d[0])))
    obj('ch',lathe([(.05,-1.1),(.05,0)],8),'P0',ir,m);bev(obj('cb',boxm(1.5,1.15,.95,0),'P0',cab,m-np.array([0,0,2.2]),o_['rot']),.14);bev(obj('cw',boxm(1.42,1.08,.55,0),'P0',flat('glassb','#a8dcff',.1),m-np.array([0,0,1.45]),o_['rot']),.10);bev(obj('ct',boxm(1.62,1.28,.18,0),'P0',cab,m-np.array([0,0,1.0]),o_['rot']),.07)
# ---- もみの木の 森
SP=[pine(6+i,lp,core,h,w) for i,(h,w) in enumerate(((6.4,1.9),(7.4,2.0),(5.2,1.7),(4.2,1.45)))]
okp=lambda x,y,h=7.4:G(x,y)>1.6 and G(x,y,L.M['path'])<.1 and G(x,y,L.M['ice'])<.05 and L.slope(np.array([float(x)]),np.array([float(y)]))[0]<1.3 and clear(x,y,h,48) and free(x,y,26)
p=poisson(260,(90,1760,60,1120),52,lambda x,y:okp(x,y) and dpath(np.array([float(x)]),np.array([float(y)]))[0]>58 and fbm(np.array([float(x)]),np.array([float(y)]),.007,77,2)[0]>-.12,11);spread('pin',p,SP,(.72,1.05),13)
q=poisson(700,(-420,2280,-560,1420),lambda x,y:48+max(0,-y)*.02,lambda x,y:G(x,y)>1.2 and G(x,y)<8.5 and (y<70 or x<60 or x>1800 or y>1130) and clear(x,y,8.5,50) and L.slope(np.array([float(x)]),np.array([float(y)]))[0]<1.5 and inside(np.array([float(x)]),np.array([float(y)]))[0]<-52,18);spread('fo',q,SP,(.8,1.25),19);print('森',len(p),len(q),flush=True)
RK=[asset('rock_moss_set_01',f'rock_moss_set_01_rock0{k}',.3,.6,1.0) for k in(2,3,4,6)];b=poisson(90,(-380,2260,-200,1400),66,lambda x,y:(-1.6<G(x,y)<1.2) or (okp(x,y,2) and R.rand()<.10),29);spread('rk',b,RK,(.45,1.2),30,'T',-.35)
for x,y in((590,1010),(470,700),(1240,690),(1450,870),(860,700),(980,480),(1180,980)):
    if clear(x,y,2.5,18) and free(x,y):lamp(x/U,-y/U,G(x,y),'P0')
wf=wood('fw_','#9a7650',.6);wf2=[(330+i*34,1000-i*0) for i in range(0)]
q=ND[J['bids'][0]]
for sx in(-1,1):
    x,y=q[0]+sx*52,q[1]-6;z=G(x,y);bev(obj('gp',boxm(.8,.8,3.0,-.4,.95,.9),'P1',wood('lg','#7a5230',.6),P(x,y,z)),.12);obj('gb',lathe([(.001,2.6),(.30,2.7),(.42,3.0),(.30,3.3),(.001,3.4)],16),'P1',cab,P(x,y,z))
for m_ in('lfp','core'):
    if m_ not in bpy.data.materials:print('木 なし',m_)
snowcap(.66,.98,skip=[m.name.split('.')[0] for m in bpy.data.materials if m.name.split('.')[0] not in('lfp','core')])
snowcap(.42,.78,skip=('lfp','core','ground','discw','rim','snowb','iglow','winglow','lampg','stg','coal','car','iron','cab','glassb','dark','ht')+tuple(m.name for m in bpy.data.materials if m.name.startswith(('lit','sc','gf','rib','aw'))))
finish(petn=1,w1='#2f7fb8',w2='#9fdcf0',pet='#ffffff');sun((1,.93,.82),3.6,(-.50,-.50,.62));world((.30,.50,.95),(.80,.88,1.),(.62,.70,.85),.95);camera()
if __name__=='__main__':go()
