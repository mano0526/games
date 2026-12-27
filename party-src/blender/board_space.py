# ころころ うちゅうステーション：まん中に うずの銀河、まわりを うかぶ 星の島、右上に ロケット
from base import *
import base as B_
J,N,ND,SEG,LP,R=setup('space',13);BI=set(J['bids']);MS=[(N[i][:2],N[k][:2]) for i in range(len(N)) for k in N[i][3] if i not in BI and k not in BI];C0=LP.mean(0)
dmain=lambda x,y:segdist(x,y,MS)[0]
CR_=[(430,170,52),(1420,130,44),(1780,760,60),(110,480,50),(1330,1080,46),(480,1080,56),(100,860,40),(1690,900,38),(760,110,34),(1050,1075,40),(1650,180,48),(200,190,44)]
def HF(x,y):
    d=dmain(x,y);i=inside(x,y);out=np.where(i<0,120+smooth(320,120,y)*60,64)+fbm(x,y,.011,3)*np.where(i<0,44,12)+fbm(x,y,.04,14,3)*7;e=out-d;top=2.5+fbm(x,y,.006,5,3)*.4+smooth(70,170,d)*np.where(i<0,1.2,0)
    for a,b,r in CR_:q=np.hypot(x-a,(y-b))/r;top=top-1.0*smooth(1.0,.45,q)+.55*np.exp(-((q-1.08)/.16)**2)
    z=-3+(top+3)*smooth(-20,14,e)
    for a,b,r,h in((1790,330,86,3.2),(1262,560,66,2.8),(560,560,58,2.6),(-200,250,90,4),(-170,1050,110,4),(2060,1120,110,4),(2110,330,80,4),(900,1290,90,3),(-40,-220,110,4),(1000,-160,120,4),(1900,-160,110,4),(480,-240,80,4)):
        ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.02,int(abs(a))%97)*24;z=np.maximum(z,-3+(3+h)*smooth(-22,18,ee))
    return z,dict(path=smooth(31.5,29.5,d),near=smooth(80,30,d))
L,nz=land(HF,2.2,skip=BI,fix=2.5);B_.L=L
def ground(t):
    p=t.attr('path');nr=t.attr('near');sp=t.new('ShaderNodeSeparateXYZ');t.set(sp,0,t.pos());z=sp.outputs[2];nz_=t.nz()
    a,ar,an=tex(t,'rock_face_03',.14);g=t.new('ShaderNodeRGBToBW');t.set(g,0,a);l=t.m('MINIMUM',t.m('MULTIPLY',g.outputs[0],3.2),1.15);base=t.mix(t.ramp(t.noise(.12,4),.32,.68),srgb('#9f8fe0'),srgb('#7fb0ee'));base=t.mix(t.ramp(t.noise(.5,5),.55,.75),base,srgb('#d6c4ff'))
    v=t.new('ShaderNodeVectorMath',operation='SCALE');t.set(v,0,base);t.set(v,3,t.m('ADD',.42,t.m('MULTIPLY',l,.62)));c=v.outputs[0]
    k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.0,5),.5),.25)),.74,.58);c=t.mix(k,c,t.mix(t.ramp(z,.2,2.2),srgb('#3a2a78'),srgb('#6a55b8')))
    c1,cr,cn=tex(t,'castle_brick_02_white',.13);ct=t.hsv(c1,.5,.2,.9);ct=t.mix(.55,ct,srgb('#e9edff'));ed=t.m('MULTIPLY',p,t.m('SUBTRACT',1,p));pp=t.ramp(p,.45,.6);c=t.mix(pp,c,ct);gl=t.ramp(ed,.05,.22)
    return {'Base Color':t.mix(gl,c,srgb('#3bd8ff')),'Roughness':t.mix(pp,(.85,)*3,(.42,)*3),'Normal':nmap(t,t.mix(pp,an,cn),1.0),'Emission Color':t.mix(t.ramp(z,1.0,.0),srgb('#38d0ff'),srgb('#8a4cff')),'Emission Strength':t.m('ADD',t.m('MULTIPLY',gl,1.7),t.m('MULTIPLY',t.ramp(z,.9,.0),.55))}
L.mesh(mat('ground',ground))
discs(mat('rim',lambda t:{'Base Color':srgb('#5b6bb8'),'Metallic':.85,'Roughness':t.m('ADD',.22,t.m('MULTIPLY',t.noise(4,4),.2))}))
gw=lambda n,c,s=2.2:mat(n,lambda t:{'Base Color':srgb(c),'Roughness':.25,'Emission Color':srgb(c),'Emission Strength':s})
wh=mat('hullw',lambda t:{'Base Color':t.mix(t.ramp(t.noise(.8,5),.35,.75),srgb('#ffffff'),srgb('#cfd8f0')),'Roughness':t.m('ADD',.28,t.m('MULTIPLY',t.noise(3,4),.2)),'Metallic':.15});gy=mat('hullg',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.5,5),.35,.7),srgb('#8794c4'),srgb('#5f6ca0')),'Metallic':.7,'Roughness':.36});rd=flat('red','#ff4f5e',.3);yl=flat('yel','#ffc23a',.32);bl=flat('blu','#3f8cff',.32)
dome=mat('dome',lambda t:(lambda f:{'Base Color':t.mix(f,srgb('#6fd6ff'),srgb('#e6fbff')),'Roughness':.06,'Emission Color':t.mix(f,srgb('#2fa8e8'),srgb('#c8f4ff')),'Emission Strength':.55})(t.ramp(t.nz(),.1,.95)))
cy,pk,vi=gw('gcy','#4fe3ff'),gw('gpk','#ff7ad0'),gw('gvi','#a06bff')
def putter(x,y,z,a,s,c):
    M=Matrix.Translation(P(x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4)
    def put(me,m,loc=(0,0,0),rot=(0,0,0),bv=0):q=obj('o',me,c,m);q.matrix_world=M@Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4();bv and bev(q,bv);return q
    return put
torus=lambda R0,r,n=48,k=10:mesh('to',[((R0+r*math.cos(b))*math.cos(a),(R0+r*math.cos(b))*math.sin(a),r*math.sin(b)) for a in np.arange(n)/n*6.283 for b in np.arange(k)/k*6.283],[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)])
ball=lambda r,n=40:lathe([(r*math.sin(t)+.0001,-r*math.cos(t)) for t in np.linspace(0,math.pi,n//2)],n)
# ---- ほしの レール（近道）：すけた 光の 板
br=[ND[J['J']]]+[ND[i] for i in J['bids']]+[ND[J['M']]];P_=np.array(br,float);cum=np.r_[0,np.cumsum(np.hypot(*(np.diff(P_,axis=0).T)))];n=int(cum[-1]/U/.95);HU=['#ff7ab8','#ffb85a','#ffe86a','#7be88a','#5ad0ff','#a08cff']
for k in range(1,n):
    u=k*.95*U;x,y=np.interp(u,cum,P_[:,0]),np.interp(u,cum,P_[:,1]);x2,y2=np.interp(u+8,cum,P_[:,0]),np.interp(u+8,cum,P_[:,1]);x1,y1=np.interp(u-8,cum,P_[:,0]),np.interp(u-8,cum,P_[:,1]);a=math.atan2(-(y2-y1),x2-x1);put=putter(x,y,2.46,a,1.,'T');put(boxm(.80,2.7,.20,-.2,1.,1.),gw('rl%d'%(k%6),HU[k%6],.75),bv=.06)
    for s_ in(-1,1):put(boxm(.98,.16,.30,-.2),wh,(0,s_*1.45,0),bv=.04)
# ---- ドームの おんしつ・いえ
def hab(x,y,a,s,c,col,k):
    z=min(G(x+dx,y+dy) for dx in(-36,36) for dy in(-28,28));put=putter(x,y,z,a,s,c);put(lathe([(2.35,-1.5),(2.35,.35),(2.15,.55),(2.05,1.0),(.001,1.0)],40),wh);put(torus(2.36,.10),col,(0,0,.42));put(lathe([(1.98*math.cos(t),.95+1.98*math.sin(t)) for t in np.linspace(0,1.5,16)]+[(.02,2.94)],44),dome)
    for j in range(6):
        an=j/6*math.pi;put(mesh('rb',[(2.02*math.cos(t),(-.06 if q else .06),.95+2.02*math.sin(t)) for t in np.linspace(0,math.pi,25) for q in(0,1)],[(i*2,i*2+1,i*2+3,i*2+2) for i in range(24)]),wh,(0,0,0),(0,0,an)).modifiers.new('s','SOLIDIFY').thickness=.09
    put(torus(1.4,.05),wh,(0,0,2.37));put(lathe([(.30,2.9),(.26,3.1),(.05,3.2),(.04,3.9),(.10,3.95),(.001,4.05)],14),col)
    put(lathe([(.85,0),(.85,1.7)],28),wh,(0,-1.3,.80),(math.pi/2,0,0));put(lathe([(.62,0),(.62,.06),(.001,.06)],28),gy,(0,-3.0,.80),(math.pi/2,0,0));put(torus(.72,.09),col,(0,-3.02,.80),(math.pi/2,0,0));put(boxm(.05,.05,1.1,-.55),cy,(0,-3.09,.80));KEEP.append((x,y,70*s))
for i,(x,y,a,s,c) in enumerate(((640,60,.0,1.0,rd),(1080,40,.1,1.1,bl),(1430,60,-.1,.95,yl),(100,340,.2,.95,bl),(1785,560,-.2,1.0,rd),(60,720,.15,.95,yl),(330,60,.05,.9,vi))):
    if G(x,y)<1.5 or not clear(x,y,4*s,44):print('いえ 木 だめ',x,y,round(G(x,y),1));continue
    hab(x,y,a,s,'P0' if i%2 else 'P1',c,i)
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#7a4be0' if k==0 else '#ff5a9a','#f2f0ff');KEEP.append((x,y-74,70))
# ---- ロケット
rx,ry=1790,330;z=G(rx,ry);put=putter(rx,ry,z,0,1.,'P0');put(lathe([(3.2,-2),(3.2,.25),(2.9,.45),(.001,.45)],8),gy);put(torus(2.6,.09),cy,(0,0,.47))
put(lathe([(.95,1.5),(1.45,2.4),(1.62,4.4),(1.50,6.6),(1.12,8.2),(.62,9.4)],44),wh);put(lathe([(.63,9.38),(.36,10.1),(.10,10.7),(.12,10.9),(.001,11.1)],36),rd);put(lathe([(1.60,3.6),(1.64,4.2),(1.64,4.4),(1.60,4.9)],44),rd);put(lathe([(.95,1.5),(.75,.8),(.98,.55)],32),gy)
put(torus(.62,.13),yl,(0,-1.50,6.3),(math.pi/2-.06,0,0));put(lathe([(.60,0),(.45,.12),(.001,.18)],28),dome,(0,-1.46,6.3),(math.pi/2-.06,0,0))
for k in range(3):
    a=-math.pi/2+k*2.094+.5;q=put(mesh('fin',[(1.2,0,3.4),(2.7,0,1.5),(2.85,0,.35),(1.75,0,.9),(.9,0,1.6)],[(0,1,2,3,4)],None,False),rd,(0,0,0),(0,0,a));m=q.modifiers.new('s','SOLIDIFY');m.thickness=.24;m.offset=0;bev(q,.06)
KEEP.append((rx,ry,75))
# ---- アンテナ・太陽電池・さんりんしゃ
def dish(x,y,a,s,c):
    z=G(x,y);put=putter(x,y,z,a,s,c);put(lathe([(.7,-.4),(.6,.3),(.22,.5),(.18,2.0),(.3,2.1),(.001,2.2)],18),gy);r=1.7;prof=[(r*q,.62*q*q) for q in np.linspace(.001,1,12)]+[(r*1.03,.66),(r,.58)]+[(r*q,.62*q*q-.10) for q in np.linspace(.95,.001,10)];put(lathe(prof,40),wh,(0,0,2.35),(.85,0,0));put(lathe([(.05,0),(.04,1.3),(.16,1.35),(.001,1.55)],10),rd,(0,0,2.35),(.85,0,0));KEEP.append((x,y,36))
def solar(x,y,a,c):
    z=G(x,y);put=putter(x,y,z,a,1.,c);put(lathe([(.12,-.4),(.10,1.5)],10),gy);pm=mat('pv',lambda t:(lambda b:{'Base Color':t.mix(b,srgb('#1f4fc0'),srgb('#c9dcff')),'Roughness':.12,'Metallic':.3})(t.ramp(t.brick() if hasattr(t,'brick') else t.noise(9,1),.72,.74)))
    for sx in(-1,1):
        put(boxm(2.1,1.5,.08,0),wh,(sx*1.15,0,1.55),(.55,0,0),bv=.03)
        for i in range(4):
            for j in range(3):put(boxm(.46,.42,.03,.085),flat('pvc','#2458d8',.12),(sx*1.15+(i-1.5)*.50,(j-1)*.46*math.cos(.55),1.55+(j-1)*.46*math.sin(.55)),(.55,0,0))
    KEEP.append((x,y,48))
for x,y,a,s in((560,130,.4,1.),(1290,70,-.5,.9),(180,1000,.7,1.),(1660,760,-.6,.8),(420,1050,.2,.8)):
    if G(x,y)>1.5 and clear(x,y,3.6*s,30) and free(x,y,10):dish(x,y,a,s,'P0')
for x,y,a in((860,60,.1),(1560,140,-.1),(1310,1060,.1),(760,1100,-.1),(140,1010,.0),(1560,1030,.15)):
    if G(x,y)>1.5 and clear(x,y,2.4,44) and free(x,y,16):solar(x,y,a,'P1')
def rover(x,y,a,c):
    z=G(x,y);put=putter(x,y,z,a,1.,c);put(boxm(2.0,1.2,.5,.55),wh,bv=.12);put(boxm(1.1,1.0,.62,1.05,.8,.85),dome,(.2,0,0),bv=.15);put(boxm(2.1,.14,.16,.72),rd,(0,-.62,0),bv=.04)
    for sx in(-.75,0,.75):
        for sy in(-1,1):put(lathe([(.001,-.14),(.36,-.12),(.40,0),(.36,.12),(.001,.14)],20),gy,(sx,sy*.72,.40),(math.pi/2,0,0))
    put(lathe([(.03,1.5),(.03,2.4),(.12,2.45),(.001,2.6)],8),yl,(-.6,0,0));KEEP.append((x,y,30))
for x,y,a in((1620,1010,.5),(300,200,-.3),(970,1080,.2)):
    if G(x,y)>1. and clear(x,y,2.,30) and free(x,y,0):rover(x,y,a,'P0')
# ---- 惑星（うかぶ）
def planet(x,y,z,r,c1,c2,c,ring=None,band=1):
    m=mat('pl'+c1,lambda t:(lambda q:{'Base Color':t.mix(t.ramp(t.noise(.9/r*2,6,.6),.44,.60),srgb(c1),srgb(c2)),'Roughness':.55,'Normal':bump(t,t.noise(3/r*2,6),.25,.2)})(0));put=putter(x,y,z,0,1.,c);put(ball(r,56),m);KEEP.append((x,y,r*U*2.3))
    if ring:
        v=[];f=[];k=72
        for i in range(k):a=i/k*6.283;v+=[(math.cos(a)*r*1.35,math.sin(a)*r*1.35,0),(math.cos(a)*r*1.95,math.sin(a)*r*1.95,0)]
        for i in range(k):j=(i+1)%k;f.append((i*2,i*2+1,j*2+1,j*2))
        q=put(mesh('rg',v,f),mat('rg'+ring,lambda t:{'Base Color':t.mix(t.ramp(t.noise(.8,3),.4,.6),srgb(ring),(1,1,1)),'Roughness':.5}),(0,0,0),(.30,.28,0));q.modifiers.new('s','SOLIDIFY').thickness=.14
planet(-130,620,3.5,3.4,'#ff9a5a','#ffd08a','P0','#ffe2b0');planet(2010,760,3.5,4.0,'#4fa8ff','#8ae0b0','P1');planet(1330,560+0,5.4,0.001,'#ff7ab8','#ffb0d8','P1');planet(-60,1240,3.0,2.6,'#c07bff','#7a5ae8','P0');planet(1720,-190,8.0,3.8,'#ff7a9a','#ffc0a8','P0','#c9b0ff');planet(760,-260,7,2.4,'#7be0c8','#3fa8b0','P1')
# ---- けっしょう・ひかる きのこ
def crys(seed,m):
    r=np.random.RandomState(seed);o=[]
    for k in range(6):
        h=r.uniform(.7,2.1)*(1.25 if k==0 else .8);w=h*r.uniform(.15,.22);q=obj('c',lathe([(w*.8,-.2),(w,h*.68),(.001,h)],6),'tmp',m);q.data.polygons.foreach_set('use_smooth',[False]*len(q.data.polygons));a=k/5*6.283;q.location=(0 if k==0 else math.cos(a)*.45,0 if k==0 else math.sin(a)*.45,0);q.rotation_euler=(0 if k==0 else -math.sin(a)*.42,0 if k==0 else math.cos(a)*.42,r.uniform(0,3));o.append(q)
    return join(o,f'cr{seed}','tmp')
cm=[mat('cry%d'%i,lambda t,c=c,d=d:{'Base Color':srgb(c),'Roughness':.08,'Emission Color':t.mix(t.ramp(t.nz(),-.2,.9),srgb(d),srgb(c)),'Emission Strength':.75}) for i,(c,d) in enumerate((('#8ff0ff','#1f7fe8'),('#ffb0ea','#d23fb0'),('#c9b0ff','#6a3fe0')))]
CY=[crys(i,cm[i%3]) for i in range(6)]
def shroom(seed,col):
    r=np.random.RandomState(seed);o=[];cap=mat('cap'+col,lambda t:{'Base Color':srgb(col),'Roughness':.35,'Emission Color':srgb(col),'Emission Strength':.35,'Normal':bump(t,t.noise(3,3),.15,.1)});st=flat('stem','#efe6ff',.7);dt=gw('dots','#fff3c0',1.0)
    for k,(dx,dy,h,w) in enumerate(((0,0,2.6,1.25),(.95,.2,1.5,.72),(-.8,-.3,1.1,.55))):
        q=obj('s',lathe([(w*.30,-.2),(w*.18,h*.5),(w*.22,h)],14),'tmp',st,(dx,dy,0));o.append(q);o.append(obj('k',lathe([(w*.2,h-.05),(w*.95,h-.12),(w,h+.05),(w*.86,h+.42*w),(w*.5,h+.72*w),(.001,h+.82*w)],28),'tmp',cap,(dx,dy,0)))
        for j in range(7):a=j*2.4+seed;e=.25+.5*(j%3)/2;p=(dx+math.cos(a)*w*math.cos(e)*.93,dy+math.sin(a)*w*math.cos(e)*.93,h+.05+w*.74*math.sin(e)*.98);o.append(obj('d',ball(w*.12,12),'tmp',dt,p))
    return join(o,f'sh{seed}','tmp')
SH=[shroom(1,'#ff6aa8'),shroom(2,'#4fc0ff'),shroom(3,'#9a6bff'),shroom(4,'#ffb03c')]
d1=lambda x,y:dmain(np.array([float(x)]),np.array([float(y)]))[0];sl=lambda x,y:L.slope(np.array([float(x)]),np.array([float(y)]))[0];ok=lambda x,y,h,w:G(x,y)>1.4 and d1(x,y)>50 and sl(x,y)<1.1 and clear(x,y,h,w) and free(x,y,14)
p=poisson(110,(-420,2280,-400,1420),58,lambda x,y:ok(x,y,3.2,34),11);spread('shr',p,SH,(.75,1.3),13)
q=poisson(190,(-420,2280,-400,1420),40,lambda x,y:ok(x,y,2.,22) and all((x-a)**2+(y-b)**2>34**2 for a,b in p),18);spread('cry',q,CY,(.55,1.15),19)
q=poisson(420,(80,1760,60,1120),17,lambda x,y:G(x,y)>1.4 and d1(x,y)>38 and sl(x,y)<1.,28);spread('cr2',q,CY,(.16,.30),29,'T')
RK=[asset('rock_moss_set_01',f'rock_moss_set_01_rock0{k}',.3,.5,.9) for k in(2,3,4,6)]
for m in bpy.data.materials:
    if m.name.startswith('rock_moss'):
        t=NT(m.node_tree)
        for b in [n for n in t.n if n.type=='BSDF_PRINCIPLED']:i=b.inputs['Base Color'];c=i.links[0].from_socket if i.is_linked else tuple(i.default_value)[:3];t.set(b,'Base Color',t.mix(.75,c,srgb('#7d6cc8')))
q=poisson(80,(-380,2260,-440,1400),90,lambda x,y:G(x,y)<-2.2 and dpath(np.array([float(x)]),np.array([float(y)]))[0]>70 and clear(x,y,3.2,40) and free(x,y,0),31);r=np.random.RandomState(5);pt=P3(q)
if len(q):pt[:,2]=r.uniform(.6,2.6,len(q));AS=[]
for k in range(5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1.);o=bpy.context.object;me=o.data.copy();bpy.data.objects.remove(o);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);rk_=np.random.RandomState(k+50);d_=np.ones(len(co))
    for _ in range(9):q_=rk_.normal(size=3);q_/=np.linalg.norm(q_);w_=np.arccos(np.clip(co@q_,-1,1))/rk_.uniform(.35,.7);d_+=-.17*smooth(1.,.5,w_)+.06*np.exp(-((w_-1.1)/.18)**2)
    d_+=.10*np.sin(co[:,0]*3+k)*np.sin(co[:,1]*2.6+k*2);co=co*d_[:,None]*np.array([1,rk_.uniform(.7,.95),rk_.uniform(.7,.9)]);me.vertices.foreach_set('co',co.astype(np.float32).ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.clear();me.materials.append(mat('astr',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.4,5),.35,.7),srgb('#8f86c8'),srgb('#c3b4ec')),'Roughness':.85,'Normal':bump(t,t.noise(3,6),.5,.12)}));AS.append(me)
RK_=RK;RK=AS
scatter('as',pt,r.uniform(0,6.28,(len(q),3)),r.uniform(.25,1.0,len(q)),r.randint(0,5,len(q)),RK,'P1')
RK=RK_
q=poisson(60,(60,1800,40,1140),80,lambda x,y:ok(x,y,1.2,20),37);spread('rk',q,RK,(.3,.6),30,'T',-.2)
# ---- 光る ポール（道ぞい）
for i in range(2,J['N'],4):
    x,y=ND[i];v=np.array([x,y])-C0;v/=np.linalg.norm(v);x,y=np.array([x,y])+v*54
    if clear(x,y,2.4,14) and free(x,y,-10):put=putter(x,y,G(x,y),0,1.,'P0');put(lathe([(.24,-.3),(.22,.15),(.08,.3),(.07,1.9),(.16,2.0)],12),wh);put(ball(.26,20),[cy,pk,vi][i%3],(0,0,2.25));put(torus(.34,.035,28,6),wh,(0,0,2.25),(.5,.2,0))
# ---- ワープの 門
for i in J['spec']:
    x,y=ND[i];put=putter(x,y-46,G(x,y-46),0,.8,'P1')
    if i in BI:continue
    put(torus(1.55,.17),gy,(0,0,1.65),(math.pi/2,0,0));put(torus(1.55,.07),vi,(0,-.17,1.65),(math.pi/2,0,0));put(lathe([(1.45,0),(.001,.01)],36),mat('swirl',lambda t:{'Base Color':srgb('#5a2fd0'),'Roughness':.3,'Emission Color':t.mix(t.ramp(t.noise(1.6,4),.35,.65),srgb('#5a2fe0'),srgb('#e0a0ff')),'Emission Strength':1.1}),(0,0,1.65),(math.pi/2,0,0));put(boxm(2.2,1.0,.35,-.1),gy,bv=.06)
print('森',flush=True)
finish(w1='#1a1550',w2='#5a3fd0',pet='#cfe4ff',sky=1,gal=[930,600,330]);sun((1,.96,.92),3.6,(-.45,-.55,.72));world((.30,.26,.85),(.62,.55,1.),(.45,.30,.95),.85);camera()
if __name__=='__main__':go()
