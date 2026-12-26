# ミニゲームの 遊び場（まっすぐ見おろす 平行投影・50度）。 python3 arena.py 名前 … → $S/w/a_名前.png
# 画面の点（1280×720）で 置く。絵は 横 -200〜1480、縦 -260〜840 を おおう。まん中の 遊ぶ所は R0
import sys
from kit import *
from plants import *
import lib
VX0,VX1,VY0,VY1=-200,1480,-260,840;R0=(160,150,960,500)
def B(x,y,z=0):return Vector((x/20,-y/(20*SE),z))
def cam_():
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=(VX1-VX0)/20;c.clip_end=900;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;d=Vector((0,CE,-SE));o.location=B((VX0+VX1)/2,(VY0+VY1)/2)-d*300;o.rotation_euler=(math.pi/2-ELEV,0,0)
def rrect(x,y,w,h,r,n=8):
    o=[]
    for cx,cy,a0 in((x+w-r,y+r,-90),(x+w-r,y+h-r,0),(x+r,y+h-r,90),(x+r,y+r,180)):
        for k in range(n+1):a=math.radians(a0+90*k/n);o.append((cx+math.cos(a)*r,cy+math.sin(a)*r))
    return o
def plate(pts,z0,z1,m,side=None,c='T',us=1.,bv=.0):
    n=len(pts);v=[B(x,y,z1) for x,y in pts]+[B(x,y,z0) for x,y in pts];f=[tuple(range(n))[::-1]]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)];uv=[(v[i].x*us,v[i].y*us) for i in f[0]];L=0
    for i in range(n):a,b=v[i],v[(i+1)%n];l=(b-a).length;uv+=[(L*us,z1*us),((L+l)*us,z1*us),((L+l)*us,z0*us),(L*us,z0*us)];L+=l
    o=obj('pl',mesh('pl',v,f,uv,False,[0]+[1]*n),c,[m,side or m])
    if bv:bev(o,bv,3)
    return o
def ringp(outer,inner,z0,z1,m,c='T',us=1.):
    n=len(outer);v=[B(*p,z1) for p in outer]+[B(*p,z1) for p in inner]+[B(*p,z0) for p in outer]+[B(*p,z0) for p in inner];f=[];uv=[]
    for i in range(n):
        j=(i+1)%n
        for q in((i,n+i,n+j,j),(2*n+i,i,j,2*n+j),(n+i,3*n+i,3*n+j,n+j)):
            f.append(q[::-1]);uv+=[((v[k].x+v[k].z*.7)*us,(v[k].y+v[k].z)*us) for k in q[::-1]]
    return obj('rg',mesh('rg',v,f,uv,False),c,m)
def field(fn,m,st=8,x0=-420,x1=1700,y0=-900,y1=1050):
    """まわりの 地面：fn(x,y)→高さ"""
    X,Y=np.meshgrid(np.arange(x0,x1+1,st,float),np.arange(y0,y1+1,st,float),indexing='ij');Z=fn(X,Y);a,b=X.shape;v=np.stack([X/20,-Y/(20*SE),Z],-1).reshape(-1,3);i=np.arange(a*b).reshape(a,b);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4);return obj('fd',mesh('fd',v,f),'T',m)
def dr(X,Y,r=R0):return np.maximum(np.maximum(r[0]-X,X-r[0]-r[2]),np.maximum(r[1]-Y,Y-r[1]-r[3]))   # 遊ぶ所からの きょり
def out(x,y,p,r=R0):return dr(np.array([x]),np.array([y]),r)[0]>p
def gm(name,g1,g2,tx='leafy_grass',sc=.16,k=.86):
    def f(t):
        g,gr,gn=tex(t,tx,sc);g=t.mix(k,g,t.mix(t.ramp(t.noise(.12,3),.35,.7),srgb(g1),srgb(g2)));g=t.mix(t.m('MULTIPLY',t.ramp(t.noise(.8,5,.65),.4,.7),.45),g,t.hsv(g,.49,1.05,.65));return {'Base Color':g,'Roughness':.9,'Normal':nmap(t,gn,1.)}
    return mat(name,f)
def water(name,c1,c2,n=.6):
    def f(t):
        z=t.noise(.22,5,.6);w=t.noise(n,4,.55,.6);cs=t.m('POWER',t.m('SUBTRACT',1,t.m('ABSOLUTE',t.m('SUBTRACT',t.m('MULTIPLY',t.noise(.26,3,.5,.8),2),1))),30);c=t.mix(t.ramp(z,.35,.7),srgb(c1),srgb(c2));c=t.mix(t.m('MULTIPLY',cs,.22),c,(.75,1,1));return {'Base Color':c,'Roughness':.12,'Specular IOR Level':.6,'Normal':bump(t,w,.35,.35)}
    return mat(name,f)
def greens():
    core=flat('core','#2f5a22',.9);core2=flat('core2','#7a4a5a',.9);l1=leafmat('lf1','#86c93c','#5aa432',.38,.55);l2=leafmat('lf2','#6cb548','#3f8a3a',.38,.55);l3=leafmat('lf3','#ffc2d8','#ff9cc0',.4,.35);l4=leafmat('lf4','#c5d64a','#98bf38',.4,.5);lp=leafmat('lfp','#4f8f4a','#2f6b3f',.25,.6);return core,core2,l1,l2,l3,l4,lp
def put(me,x,y,z=0,a=0,s=1,c='T'):return obj('u',me,c,None,B(x,y,z),(0,0,a),s)
def grass(n,ok,h=.5,cs=('#8fd03a','#4f9a34'),seed=3,flowers=0,z=0):
    r=np.random.RandomState(seed);gm_=leafmat('grs'+cs[0],cs[0],cs[1],.3,.6);T=[]
    for i in range(4):t=tuft(16,h,.18,40+i);[t.materials.clear(),t.materials.append(gm_)];T.append(t)
    p=np.stack([r.uniform(VX0-60,VX1+60,n*2),r.uniform(VY0-60,VY1+60,n*2)],1);p=p[ok(p[:,0],p[:,1])][:n];zz=z(p[:,0],p[:,1]) if callable(z) else np.full(len(p),z);scatter('g'+str(seed),np.stack([p[:,0]/20,-p[:,1]/(20*SE),zz],1),np.stack([r.normal(0,.12,len(p)),r.normal(0,.12,len(p)),r.uniform(0,6.3,len(p))],1),r.uniform(.8,1.4,len(p)),r.randint(0,4,len(p)),T,'T')
    if flowers:
        p=np.stack([r.uniform(VX0,VX1,flowers*2),r.uniform(VY0,VY1,flowers*2)],1);p=p[ok(p[:,0],p[:,1])][:flowers];F=[flower('#ffffff','#ffc21f',.5,1),flower('#ffd42e','#f08a12',.45,2),flower('#ff6f9c','#ffd84d',.5,3),flower('#a678f0','#ffe27a',.55,4)];zz=z(p[:,0],p[:,1]) if callable(z) else np.full(len(p),z);scatter('f'+str(seed),np.stack([p[:,0]/20,-p[:,1]/(20*SE),zz],1),np.stack([r.normal(0,.1,len(p)),r.normal(0,.1,len(p)),r.uniform(0,6,len(p))],1),r.uniform(1.2,2.,len(p)),(fbm(p[:,0],p[:,1],.012,9,2)*3+6).astype(int)%4,F,'T')
def rocks(L_,seed=1,moss=.7):
    RK=[asset('rock_moss_set_01',f'rock_moss_set_01_rock0{k}',moss,.5,1.4) for k in(2,3,4,6)];r=np.random.RandomState(seed)
    for x,y,s in L_:put(RK[r.randint(4)],x,y,-.3,r.uniform(0,6.3),s)
def torch(x,y,h=2.6):
    ir=flat('iron','#2c3038',.45,.8);obj('t1',lathe([(.35,0),(.3,.2),(.12,.4),(.10,h),(.32,h+.15),(.40,h+.6),(.30,h+.62),(.001,h+.5)],12),'T',ir,B(x,y));fl=mat('fire',lambda t:{'Base Color':(0,0,0),'Emission Color':t.mix(t.ramp(t.noise(1.6,2),.4,.65),(1,.32,.03),(1,.75,.2)),'Emission Strength':9.});obj('t2',lathe([(.001,h+.45),(.30,h+.75),(.26,h+1.1),(.10,h+1.6),(.001,h+1.95)],12,wob=.12,seed=x),'T',fl,B(x,y))
    l=bpy.data.lights.new('tl','POINT');l.energy=420;l.color=(1,.55,.2);l.shadow_soft_size=.5;o=bpy.data.objects.new('tl',l);o.location=B(x,y,h+1.6);bpy.context.scene.collection.objects.link(o)
def curb(m,r=R0,w=22,z1=.62,rad=26,c='T'):return bev(ringp(rrect(r[0]-w,r[1]-w,r[2]+2*w,r[3]+2*w,rad+w*.6),rrect(r[0],r[1],r[2],r[3],rad),-.8,z1,m,c),.10,3)
def palm(seed,h):
    r=np.random.RandomState(seed);tm=wood('ptr','#a98256',.7);v=[];f=[];uv=[];n=10;m=22;c=lambda k:np.array([1.9*k**2,0.,h*k])
    for j in range(m+1):
        k=j/m;R=(.42-.20*k)*(1+.13*(j%2))+.18*max(0,1-k*9)
        for i in range(n):a=i/n*6.283;v.append(c(k)+np.array([math.cos(a)*R,math.sin(a)*R,0]))
    for j in range(m):
        for i in range(n):f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));uv+=[(i/3,j/3),((i+1)/3,j/3),((i+1)/3,(j+1)/3),(i/3,(j+1)/3)]
    tr=mesh('pt',[tuple(q) for q in v],f,uv,True);tr.materials.append(tm);top=c(1);v=[];f=[];uv=[];N=13
    for i in range(N):
        a=i/N*6.283+r.normal(0,.12);d=np.array([math.cos(a),math.sin(a),0]);sd=np.array([-d[1],d[0],0]);L=r.uniform(3.9,4.8);up=r.uniform(.35,1.15);q0=None
        for j in range(27):
            k=j/26;q=top+d*L*k*(1-.12*k)+np.array([0,0,up*2.0*k-(2.6+up)*k*k*1.15]);w=1.05*math.sin(math.pi*min(1,.12+k*.93))**.7
            if q0 is not None:
                for sg in(-1,1):b=len(v);tip=q0+sd*sg*w*1.05+d*.55+np.array([0,0,-.30*w]);v+=[tuple(q0),tuple((q0+tip)/2+d*.10+np.array([0,0,.06])),tuple(tip),tuple((q0+tip)/2-d*.09)];f.append((b,b+1,b+2,b+3));uv+=[(0,.45),(.5,.8),(1,1),(.5,.8)]
            q0=q
    lf=mesh('pf',v,f,uv,False);lf.materials.append(leafmat('palm','#7cc23a','#3f9440',.3,.5));ob=[obj('a',tr,'tmp'),obj('b',lf,'tmp')];nt=flat('coco','#6b4426',.7)
    for i in range(4):ob.append(obj('c',lathe([(.001,-.26),(.24,-.1),(.26,.06),(.12,.24),(.001,.27)],12),'tmp',nt,tuple(top+np.array([math.cos(i*1.6)*.35,math.sin(i*1.6)*.35,-.35]))))
    return join(ob,f'palm{seed}','tmp')
def crate(x,y,a,s,z=0):
    w=wood('cr1','#c08a52',.7);d=wood('cr2','#8d5e36',.7);M=Matrix.Translation(B(x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4);L=[(1.7,1.7,1.7,0,0,.08,w)]
    for q in(.08,1.56):L+=[(1.9,.26,.28,0,e*.83,q,d) for e in(-1,1)]+[(.26,1.9,.28,e*.83,0,q,d) for e in(-1,1)]
    L+=[(.27,.27,1.86,e*.82,f*.82,0,d) for e in(-1,1) for f in(-1,1)]
    for a_,b_,c_,dx,dy,dz,m in L:o=bev(obj('cr',boxm(a_,b_,c_,0),'T',m),.03);o.matrix_world=M@Matrix.Translation((dx,dy,dz))
_rk={}
def crag(col,seed):
    '''角ばった 岩（球を 平らな面で そぎ落とす）'''
    k=(col,seed)
    if k in _rk:return _rk[k]
    r=np.random.RandomState(seed);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1);o=bpy.context.object;me=o.data;n=len(me.vertices);v=np.empty(n*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3).astype(float)
    for _ in range(22):
        d=r.normal(size=3);d/=np.linalg.norm(d);h=r.uniform(.62,.86);q=v@d;v-=np.outer(np.maximum(q-h,0),d)*.96
    v*=[1.15,1.,.95];v*=1+.035*fbm(v[:,0]*40+90,v[:,1]*40+v[:,2]*33+90,.05,seed)[:,None];me.vertices.foreach_set('co',v.astype(np.float32).ravel());bpy.data.objects.remove(o);me.materials.append(tinted('crag'+col,'rock_face_03',.22,col,.72,dirt=.4));_rk[k]=me;return me
def crags(L_,col,seed=1,z=-.35):
    r=np.random.RandomState(seed)
    for x,y,s in L_:o=obj('u',crag(col,r.randint(5)),'T',None,B(x,y,z+s*.25),(r.uniform(-.2,.2),r.uniform(-.2,.2),r.uniform(0,6.3)),(s,s*r.uniform(.8,1.1),s*r.uniform(.7,1.25)))
# ================= 遊び場
def beach():
    m=tinted('snd','coast_sand_01',.13,'#f2d79c',.55,dirt=.12);H=lambda X,Y:-2.6+3.1*smooth(190,30,np.minimum(dr(X,Y),dr(X,Y,(-10,-60,1300,420)))+fbm(X,Y,.006,3)*60)+np.where(dr(X,Y)<16,0,fbm(X,Y,.03,5)*.22)
    def sf(t):
        s1,sr,sn=tex(t,'coast_sand_01',.12);s1=t.mix(.80,s1,srgb('#fbdc9a'));p=t.new('ShaderNodeSeparateXYZ');t.set(p,0,t.pos());c=t.mix(t.ramp(p.outputs[2],.35,.02),s1,t.hsv(s1,.5,1.15,.55));return {'Base Color':c,'Roughness':.9,'Normal':bump(t,t.noise(.6,4),.35,.25,nmap(t,sn,.8))}
    field(H,mat('sand',sf));w=water('wtr','#1fa6cf','#46d0dc');plate([(VX0-300,-900),(VX1+300,-900),(VX1+300,1100),(VX0-300,1100)],-.2,.0,w)
    def fo(t):
        e=t.new('ShaderNodeEmission');return {}
    rp=wood('post','#b98a55',.6);rm=flat('rope','#e9dcc0',.9);P_=rrect(R0[0]-14,R0[1]-14,R0[2]+28,R0[3]+28,40,3);L=[];Q=P_+[P_[0]]
    for a,b in zip(Q,Q[1:]):
        d=math.hypot(b[0]-a[0],b[1]-a[1]);k=max(1,int(d/95))
        for i in range(k):L.append((a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k))
    for i,(x,y) in enumerate(L):
        obj('po',lathe([(.30,-.5),(.28,1.1),(.20,1.22),(.001,1.24)],12,wob=.04,seed=i),'T',rp,B(x,y,.4));x2,y2=L[(i+1)%len(L)];a,b=B(x,y,1.35),B(x2,y2,1.35);pt=[a.lerp(b,k/8)+Vector((0,0,-.35*math.sin(math.pi*k/8))) for k in range(9)]
        for p,q in zip(pt,pt[1:]):o=obj('rp',lathe([(.075,0),(.075,(q-p).length)],8),'T',rm,p);o.rotation_euler=(q-p).to_track_quat('Z','Y').to_euler()
    PL_=[palm(k,9+k*.7) for k in range(3)]
    for x,y,k,sc,a in((36,96,0,1.1,.4),(-40,40,1,1.2,2.),(150,30,2,1.,-1),(1236,92,1,1.1,3.),(1320,40,0,1.2,1.),(1130,20,2,1.,2.6),(480,-20,0,1.,.2),(790,-26,1,1.,3.3),(-120,330,2,1.1,.2),(1400,360,0,1.1,3.)):put(PL_[k],x,y,.2,a,sc)
    for x,y,c1 in((330,70,'#ff5a4a'),(900,62,'#3aa0ff'),(620,40,'#ffb52e')):
        n=16;v=[(0,0,3.6)]+[(math.cos(k/n*6.283)*2.5,math.sin(k/n*6.283)*2.5,2.6) for k in range(n)]
        o=obj('ps',mesh('ps',v,[(0,1+k,1+(k+1)%n) for k in range(n)],None,False,[(k//2)%2 for k in range(n)]),'T',[flat('p'+c1,c1,.8),flat('pw','#fff8ea',.8)],B(x,y,.5),(.16,.05,.2));obj('pp',lathe([(.07,0),(.07,3.6)],8),'T',flat('pw','#fff8ea'),B(x,y,.4),(.16,.05,0))
        t=obj('tw',boxm(1.6,3.2,.06),'T',flat('t'+c1,c1,.95),B(x+75,y+14,.80),(0,0,.25))
    crags([(20,560,2.),(-30,610,1.3),(1262,560,1.6),(1310,600,2.4),(-150,240,1.9),(1430,220,1.6),(700,765,1.2),(380,780,1.7),(1040,785,2.1),(425,785,1.),(1085,800,1.2)],'#9a8d80',4,-.6)
    sh=[flat('sh'+c,c,.5) for c in('#ffb7c5','#fff1e0','#ffd08a')];r=np.random.RandomState(4)
    for _ in range(26):
        x,y=r.uniform(60,1220),r.uniform(90,720)
        if out(x,y,20):obj('shl',lathe([(.001,.0),(.22,.02),(.16,.12),(.001,.17)],10),'T',sh[r.randint(3)],B(x,y,.42),(r.uniform(-.3,.3),r.uniform(-.3,.3),0))
    return dict()
def field_():park(0)
def park(path=1):
    g=gm('gr','#8ccb3a','#5aa836');field(lambda X,Y:np.where(dr(X,Y)<30,0,.1+.4*fbm(X,Y,.01,3)+1.6*smooth(60,260,dr(X,Y)))*1.,g)
    def lawn(t):
        gg,gr,gn=tex(t,'leafy_grass',.20);p=t.new('ShaderNodeSeparateXYZ');t.set(p,0,t.pos());s=t.m('GREATER_THAN',t.m('FRACT',t.m('MULTIPLY',p.outputs[0],.125)),.5);c=t.mix(.82,gg,t.mix(s,srgb('#93d146'),srgb('#74bd3c')));return {'Base Color':t.mix(t.m('MULTIPLY',t.ramp(t.noise(.9,5),.4,.7),.3),c,t.hsv(c,.5,1.,.7)),'Roughness':.95,'Normal':nmap(t,gn,.9)}
    plate(rrect(*R0,26),-.4,.06,mat('lawn',lawn))
    cx,cy=640,400;n=72
    if path:ou=[(cx+math.cos(a)*(960*.36+19),cy+math.sin(a)*(500*.32+17)) for a in np.arange(n)/n*6.283];inn=[(cx+math.cos(a)*(960*.36-19),cy+math.sin(a)*(500*.32-17)) for a in np.arange(n)/n*6.283];ringp(ou,inn,0,.10,tinted('dirt','grass_path_2',.14,'#e2c48e',.75,dirt=.2))
    hd=leafmat('hdg','#6fbf3c','#3f8f34',.3,.5);core=greens()[0]
    r=np.random.RandomState(2);P_=[];q=rrect(R0[0]-22,R0[1]-22,R0[2]+44,R0[3]+44,36,6);q=q+[q[0]]
    for a,b in zip(q,q[1:]):
        o=bev(obj('hc',boxm(math.hypot(b[0]-a[0],(b[1]-a[1])/SE)/20+.8,1.05,1.0,0),'T',core,B((a[0]+b[0])/2,(a[1]+b[1])/2),(0,0,math.atan2(-(b[1]-a[1])/SE,b[0]-a[0]))),.2);d=math.hypot(b[0]-a[0],b[1]-a[1])
        for _ in range(int(d*7)):u=r.rand();e=r.uniform(-1,1);w=r.rand();zz=1.12 if abs(e)<.75 else r.uniform(.1,1.05);nx,ny=(b[1]-a[1])/max(d,1),-(b[0]-a[0])/max(d,1);P_.append((a[0]+(b[0]-a[0])*u+nx*e*14,a[1]+(b[1]-a[1])*u+ny*e*11,zz))
    lf=mesh('lf',[(0,-.2,0),(.15,-.02,.05),(0,.21,0),(-.15,-.02,.05)],[(0,1,2),(0,2,3)],[(0,.8),(.5,.8),(1,1),(0,.8),(1,1),(.5,.8)]);lf.materials.append(hd);P_=np.array(P_);scatter('hl',np.stack([P_[:,0]/20,-P_[:,1]/(20*SE),P_[:,2]],1),np.stack([r.normal(0,.6,len(P_)),r.normal(0,.6,len(P_)),r.uniform(0,6.3,len(P_))],1),r.uniform(1.,1.7,len(P_)),np.zeros(len(P_),int),[lf],'T')
    core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(4,l3,core2,4.8,2.1),tree(5,l4,core,5.2,2.1)]
    for x,y,k,s in((-60,60,0,1.5),(50,20,2,1.4),(170,50,1,1.3),(330,28,0,1.3),(480,60,2,1.2),(600,30,1,1.4),(760,52,3,1.3),(900,24,0,1.4),(1040,56,2,1.35),(1170,30,1,1.5),(1300,70,0,1.5),(1420,20,3,1.5),(-20,330,1,1.3),(40,520,3,1.2),(1262,330,0,1.3),(1310,560,2,1.3),(-120,180,3,1.4),(-110,440,0,1.4),(1400,250,1,1.4),(1420,470,0,1.3),(30,740,0,1.0),(1260,770,1,1.0),(-90,-60,1,1.6),(250,-70,0,1.6),(430,-90,3,1.5),(700,-80,1,1.6),(980,-90,2,1.5),(1240,-80,0,1.6)):put(T[k],x,y,.4,x,s)
    grass(9000,lambda X,Y:dr(X,Y)>34,.55,flowers=520,z=lambda X,Y:.1+.4*fbm(X,Y,.01,3)+1.6*smooth(60,260,dr(X,Y)))
    for x,y in((100,120),(1185,120)):lamp(x/20,-y/(20*SE),.2,'T',3.)
def quarry():
    sd=tinted('qsd','rocky_terrain_02',.10,'#e59a62',.86,dirt=.3);field(lambda X,Y:np.where(dr(X,Y)<34,-.1,.15+.5*np.abs(fbm(X,Y,.014,3))+1.4*smooth(140,360,dr(X,Y))),sd)
    r=np.random.RandomState(5);tl=[tinted('qt'+str(k),'rock_face_03',.16,c,.74,dirt=.3) for k,c in enumerate(('#d3b48e','#c4a27a','#dcc3a0','#b8966e'))];plate(rrect(*R0,24),-.6,-.05,flat('qgap','#6f5236',.95))
    # 石だたみ：ずらして ならべた点の ボロノイ＝大きさの ちがう 平石
    from scipy.spatial import Voronoi
    P_=[(R0[0]-90+i*62+(j%2)*31+r.uniform(-15,15),R0[1]-90+j*55+r.uniform(-13,13)) for j in range(13) for i in range(19)];V=Voronoi(P_)
    def clip(p,ax,k,sg):
        o=[]
        for i in range(len(p)):
            a,b=p[i],p[(i+1)%len(p)];ia=(a[ax]-k)*sg>=0;ib=(b[ax]-k)*sg>=0
            if ia:o.append(a)
            if ia!=ib:u=(k-a[ax])/(b[ax]-a[ax]);o.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u))
        return o
    for q in V.point_region:
        g=V.regions[q]
        if not g or -1 in g:continue
        p=[tuple(V.vertices[i]) for i in g]
        for ax,k,sg in((0,R0[0],1),(0,R0[0]+R0[2],-1),(1,R0[1],1),(1,R0[1]+R0[3],-1)):p=clip(p,ax,k,sg)
        if len(p)<3:continue
        c=np.mean(p,0);A_=.5*sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))
        if abs(A_)<260:continue
        if A_<0:p=p[::-1]
        e=1-2.4/math.sqrt(abs(A_))*1.2;plate([(c[0]+(x-c[0])*e,c[1]+(y-c[1])*e) for x,y in p],-.5,r.uniform(.0,.08),tl[r.randint(4)],bv=.07)
    curb(tinted('crb','rock_face_03',.2,'#c9a878',.7,dirt=.3))
    # うしろは 段々に 切り出した 崖
    for j,(y,h,n) in enumerate(((22,3.2,17),(-56,6.4,16),(-130,9.4,16))):
        x=-260.
        while x<1540:
            w=r.uniform(80,150);bev(obj('cl',boxm(w/20*.985,r.uniform(5,6.4),h*r.uniform(.86,1.1),-1.),'T',tl[r.randint(4)] if j%2 else sd,B(x+w/2,y-34+r.uniform(-10,10)),(0,0,r.uniform(-.03,.03))),.14);x+=w
    crags([(40,130,2.3),(1240,120,2.7),(-50,330,2.4),(1340,350,2.6),(-70,590,2.),(1330,640,2.3),(86,190,1.1),(1200,186,1.),(420,80,1.3),(860,76,1.5),(-150,170,3.),(1430,160,3.),(90,480,1.),(1196,500,1.2),(410,722,.8),(880,726,.9)],'#c9975f',5)
    for x,y,a,s,z in((1010,92,.3,1.,0),(1052,96,1.,.9,0),(1030,90,.1,.8,1.86),(520,90,.2,.9,0),(250,92,.7,1.,0),(1180,300,.4,.9,0)):crate(x,y,a,s,z)
    for x,y in((150,112),(1130,112),(640,104),(128,700),(1152,700)):torch(x,y)
def volcano():
    def lv(t):
        n=t.noise(.13,5,.55,.7);c=t.mix(t.ramp(n,.50,.70),(1.,.10,.008),(1.,.42,.05));cr=t.ramp(n,.56,.47);return {'Base Color':t.mix(cr,(.02,.01,.01),(.13,.08,.075)),'Roughness':.8,'Emission Color':c,'Emission Strength':t.m('MULTIPLY',t.m('SUBTRACT',1,cr),1.5),'Normal':bump(t,n,.6,.5)}
    plate([(VX0-300,-900),(VX1+300,-900),(VX1+300,1100),(VX0-300,1100)],-2.6,-1.6,mat('lava',lv))
    bs=mat('bas',lambda t:(lambda q:{'Base Color':t.mix(.75,q[0],t.mix(t.ramp(t.noise(.5,4),.4,.65),srgb('#6e5f66'),srgb('#95817f'))),'Roughness':.75,'Normal':nmap(t,q[2],1.4)})(tex(t,'rock_face_03',.12)))
    field(lambda X,Y:-3.+3.0*smooth(60,16,dr(X,Y)+fbm(X,Y,.012,3)*22)-.4+13*smooth(-40,-420,Y)*np.exp(-((X-640)/430)**2)*(1+.25*fbm(X,Y,.02,4))+5*smooth(90,330,dr(X,Y)+fbm(X,Y,.006,8)*110)*smooth(-.1,.4,fbm(X,Y,.006,5)),bs)
    r=np.random.RandomState(3);s=66;hx=[]
    crk=mat('crk',lambda t:{'Base Color':(.02,.01,.01),'Emission Color':t.mix(t.ramp(t.noise(.35,3),.4,.6),(1,.16,.02),(1,.55,.1)),'Emission Strength':t.m('MULTIPLY',t.ramp(t.noise(.10,3),.40,.62),2.0),'Roughness':.8});plate(rrect(*R0,26),-.5,-.02,crk);ob=[tinted('ob'+str(k),'plastered_stone_wall',.12,c,.9,dirt=.35) for k,c in enumerate(('#a08f94','#8b7b82','#b5a2a0'))]
    for j in range(-1,10):
        for i in range(-1,17):
            x=R0[0]+(i+.5*(j%2))*s;y=R0[1]+j*s*.80
            if not(R0[0]-30<x<R0[0]+R0[2]+30 and R0[1]-26<y<R0[1]+R0[3]+26):continue
            z=r.uniform(.03,.11);pts=[(x+math.cos(k/6*6.283+math.pi/6)*s*.545,y+math.sin(k/6*6.283+math.pi/6)*s*.545*.93) for k in range(6)];pts=[(min(R0[0]+R0[2],max(R0[0],a)),min(R0[1]+R0[3],max(R0[1],b))) for a,b in pts];plate(pts,-.4,z,ob[r.randint(3)],bv=.05)
    curb(tinted('cb2','rock_face_03',.2,'#7d6a6c',.75,dirt=.4))
    crags([(70,130,2.3),(1220,130,2.5),(50,420,2.),(1240,500,2.2),(300,70,1.9),(960,74,2.),(90,700,1.8),(1200,710,1.8),(470,60,1.3),(800,64,1.4),(-60,250,3.),(1350,300,3.2),(-90,620,2.8),(1380,660,2.6)],'#7d6c70',6)
    for x,y in((150,112),(1130,112),(128,700),(1152,700)):torch(x,y)
    return dict(sun=dict(col=(1,.80,.66),e=3.8),w=dict(top=(.42,.32,.46),hor=(.95,.52,.34),gr=(.7,.25,.10)))
def snowm(name='snow',c='#f4f9ff'):
    def f(t):
        n=t.noise(.5,5);s=t.new('ShaderNodeTexNoise');t.set(s,'Scale',9.);t.set(s,'Vector',t.pos());return {'Base Color':t.mix(t.ramp(n,.3,.75),srgb(c),srgb('#d6e6fb')),'Roughness':.55,'Subsurface Weight':.25,'Subsurface Radius':(.35,.45,.6),'Subsurface Scale':.5,'Normal':bump(t,t.m('ADD',n,t.m('MULTIPLY',s.outputs[0],.06)),.35,.3)}
    return mat(name,f)
def snowpine(seed,h=7,w=2.):
    core,_,_,_,_,_,lp=greens();ls=leafmat('snl','#f4faff','#d5e5fa',.15,.2);a=pine(seed,lp,core,h,w,3600);b=pine(seed+50,ls,core,h*1.015,w*.96,2400);return join([obj('a',a,'tmp'),obj('b',b,'tmp',None,(0,0,.16))],f'sp{seed}','tmp')
def ice():
    s=snowm();field(lambda X,Y:np.where(dr(X,Y)<8,-.6,.5+.9*smooth(8,60,dr(X,Y))+.5*fbm(X,Y,.012,3)+4*smooth(130,420,dr(X,Y))*(1+.4*fbm(X,Y,.008,4))),s)
    def ic(t):
        n=t.noise(.16,4);v=t.new('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');t.set(v,'Scale',.16);t.set(v,'Vector',t.pos());ck=t.ramp(v.outputs[0],.018,.0);sc=t.new('ShaderNodeTexNoise');t.set(sc,'Scale',1.);mp=t.new('ShaderNodeMapping');t.set(mp,0,t.pos());t.set(mp,'Scale',(.5,9,1));t.set(mp,'Rotation',(0,0,.6));t.set(sc,'Vector',mp.outputs[0]);sx=t.ramp(sc.outputs[0],.60,.72);c=t.mix(t.ramp(n,.3,.7),srgb('#bfe6fa'),srgb('#93cdf0'));c=t.mix(t.m('MULTIPLY',ck,.6),c,srgb('#eefaff'));c=t.mix(t.m('MULTIPLY',sx,.35),c,srgb('#ffffff'));return {'Base Color':c,'Roughness':t.m('ADD',.10,t.m('MULTIPLY',sx,.3)),'Specular IOR Level':.6,'Coat Weight':.6,'Coat Roughness':.06,'Normal':bump(t,ck,.15,.05)}
    plate(rrect(*R0,34),-.7,.0,mat('ice',ic));r=np.random.RandomState(8)
    q=rrect(R0[0]-8,R0[1]-8,R0[2]+16,R0[3]+16,40,5);q=q+[q[0]]
    for a,b in zip(q,q[1:]):
        d=math.hypot(b[0]-a[0],b[1]-a[1])
        for i in range(max(1,int(d/34))):
            u=(i+r.rand()*.6)/max(1,int(d/34));bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r.uniform(.9,1.6),location=B(a[0]+(b[0]-a[0])*u+r.uniform(-4,4),a[1]+(b[1]-a[1])*u+r.uniform(-4,4),.05));o=bpy.context.object;o.scale=(1.25,1,.62);o.data.materials.append(s);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));bpy.context.collection.objects.unlink(o);coll('T').objects.link(o)
    T=[snowpine(1),snowpine(2,8.4,2.2),snowpine(3,6,1.7)]
    for x,y,k,sc in((-50,80,1,1.2),(40,30,0,1.2),(140,60,2,1.2),(300,30,1,1.1),(450,58,0,1.),(620,26,2,1.3),(800,50,1,1.1),(960,24,0,1.2),(1110,56,2,1.2),(1220,30,1,1.2),(1330,80,0,1.3),(-30,340,0,1.1),(1300,360,1,1.1),(-60,560,2,1.2),(1320,600,0,1.1),(60,-60,1,1.4),(380,-80,0,1.4),(720,-70,1,1.4),(1040,-80,0,1.4),(1400,-20,1,1.4),(-140,200,1,1.3),(1430,220,0,1.3)):put(T[k],x,y,.9,x,sc)
    for x,y in((96,140),(1184,140),(92,600),(1188,600)):lamp(x/20,-y/(20*SE),1.2,'T',2.8)
    return dict(sun=dict(col=(1,.90,.80),e=3.4),w=dict(top=(.34,.52,.98),hor=(.80,.88,1.),gr=(.7,.78,.95)))
def farm():
    g=gm('gr2','#a6cf4a','#76ad3a');field(lambda X,Y:np.where(dr(X,Y)<30,0,.1+.35*fbm(X,Y,.01,3)+1.8*smooth(80,320,dr(X,Y))),g)
    def so(t):
        p=t.new('ShaderNodeSeparateXYZ');t.set(p,0,t.pos());w=t.m('SINE',t.m('MULTIPLY',p.outputs[1],2.62));d,dr_,dn=tex(t,'rocky_terrain_02',.13);c=t.mix(.62,d,srgb('#a9754a'));c=t.mix(t.ramp(w,.2,-.9),c,t.hsv(c,.5,1.1,.62));return {'Base Color':c,'Roughness':.95,'Normal':bump(t,t.m('ADD',w,t.m('MULTIPLY',t.noise(1.8,5),1.2)),.55,.22,nmap(t,dn,.8))}
    plate(rrect(*R0,26),-.4,.05,mat('soil',so))
    wd=wood('fw_','#c89a62',.6);q=rrect(R0[0]-24,R0[1]-20,R0[2]+48,R0[3]+44,30,2);P_=[];q=q+[q[0]]
    for a,b in zip(q,q[1:]):
        k=max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])/72))
        for i in range(k):P_.append(B(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k))
    P_.append(P_[0])
    for i,p in enumerate(P_[:-1]):
        bev(obj('fp',boxm(.42,.42,1.75,-.4,.92),'T',wd,p,(0,0,i)),.06);d=P_[i+1]-p
        for k in(.45,.98):bev(obj('fr',boxm(d.length*1.02,.16,.30,-.15),'T',wd,(p+P_[i+1])/2+Vector((0,-.05,k)),(0,random.uniform(-.02,.02),math.atan2(d.y,d.x))),.04)
    house(215/20,-48/(20*SE),.4,.05,'T',8,5.5,4.,3.6,'#d9553f','#d8603f',2,chim=False);house(1090/20,-36/(20*SE),.4,-.08,'T',6,4.6,3.4,3.2,'#4f8f7a','#fff1d6',4)
    hy=tinted('hay','coast_sand_01',.5,'#e8bf55',.85,dirt=.3)
    for x,y in((420,66),(486,72),(1240,300),(1262,420),(24,420)):o=bev(obj('hb',lathe([(.001,-1.2),(1.35,-1.2),(1.4,-1.),(1.4,1.),(1.35,1.2),(.001,1.2)],28),'T',hy,B(x,y,1.5),(math.pi/2,0,x)),.06)
    core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(5,l4,core,5.2,2.1)];ap=flat('app','#e23a2c',.3)
    for x,y,k,s in((-60,120,0,1.5),(-20,330,1,1.4),(650,40,0,1.4),(800,30,2,1.4),(930,56,1,1.3),(1330,90,0,1.6),(1360,520,1,1.4),(-70,600,2,1.4),(560,-60,1,1.5),(1420,300,2,1.4),(720,-90,0,1.5),(-140,-40,1,1.6)):put(T[k],x,y,.3,x,s)
    grass(8000,lambda X,Y:dr(X,Y)>30,.6,('#b4d948','#6fa838'),flowers=300,z=lambda X,Y:.1+.35*fbm(X,Y,.01,3)+1.8*smooth(80,320,dr(X,Y)))
    pk=flat('pk','#f08a24',.45)
    for x,y,s in((96,690,1.),(122,706,.7),(1180,700,1.1),(560,86,.9),(1150,96,1.)):obj('pmk',lathe([(.001,.0),(.6,.05),(.85,.4),(.7,.8),(.2,.92),(.001,.86)],24,wob=.05,seed=x),'T',pk,B(x,y,.1),None,s);obj('pms',lathe([(.10,.8),(.08,1.2),(.001,1.22)],8),'T',flat('stm','#4f7a2c'),B(x,y,.1),None,s)
def ruins():
    field(lambda X,Y:np.where(dr(X,Y)<30,-.1,.15+.5*np.abs(fbm(X,Y,.008,3))+3.4*smooth(70,330,dr(X,Y))*(1+.6*fbm(X,Y,.005,4))),mat('dsd',lambda t:(lambda q:{'Base Color':t.mix(.84,q[0],srgb('#f6c478')),'Roughness':.95,'Normal':bump(t,t.m('SINE',t.m('ADD',t.m('MULTIPLY',t.noise(.12,3),26),0)),.10,.10,nmap(t,q[2],.7))})(tex(t,'coast_sand_01',.12))))
    r=np.random.RandomState(4);tl=[tinted('tl'+str(k),'plastered_stone_wall',.12,c,.72,dirt=.35) for k,c in enumerate(('#efc888','#e0b06a','#f6dcaa'))];plate(rrect(*R0,22),-.6,-.04,flat('gap','#8a6438',.95));s=80
    for j in range(7):
        o=(j%2)*s*.5;y0=R0[1]+j*500/7;x=R0[0]-o
        while x<R0[0]+R0[2]-1:a,b=max(R0[0],x),min(R0[0]+R0[2],x+s);b-a>6 and plate([(a+1.5,y0+1.5),(b-1.5,y0+1.5),(b-1.5,y0+500/7-1.5),(a+1.5,y0+500/7-1.5)],-.5,r.uniform(.0,.07),tl[r.randint(3)],bv=.05);x+=s
    st=tinted('sst','plastered_stone_wall',.2,'#ecc27e',.8,dirt=.4);curb(st)
    for x,y,h in((110,110,6),(300,70,4.2),(500,60,7),(780,60,7),(980,70,3.2),(1170,110,6.4),(60,330,2.2),(1222,340,3.6),(70,600,1.4),(1215,610,1.6)):
        obj('co',lathe([(1.5,-.3),(1.5,.35),(1.2,.5),(1.05,.7)]+[(1.0,h*k/6+.7) for k in range(1,7)]+([(1.3,h+1.1),(1.5,h+1.3),(1.5,h+1.8),(.001,h+1.8)] if h>5 else [(.7,h+.9),(.001,h+.7)]),28,wob=.03 if h>5 else .12,seed=x),'T',st,B(x,y,-.1))
    bev(obj('lt',boxm(16,2.6,1.3),'T',st,B(640,60,8.7)),.08)
    for x,y,s in((210,86,1.),(1080,92,1.2),(86,450,1.),(1200,480,.9),(420,82,.8)):obj('pt',lathe([(.001,0),(.5,.03),(.95,.7),(.9,1.3),(.45,1.75),(.42,2.0),(.6,2.15),(.52,2.16),(.3,1.9)],26),'T',tinted('pot','plastered_stone_wall',.4,'#c86a3c',.8,dirt=.4),B(x,y,.05),None,s)
    crags([(150,724,1.),(1120,726,1.2),(-20,480,1.8),(1310,520,1.9),(-60,160,2.4),(1350,160,2.3),(-110,20,3.4),(1410,10,3.6)],'#d9a560',6)
    for x,y,w,h in((640,-150,15,2.),(640,-150,12,4.),(640,-150,9,6.),(640,-150,6,8.),(120,-190,9,2.2),(120,-190,6,4.4),(1180,-190,9,2.2),(1180,-190,6,4.4)):bev(obj('py',boxm(w*2,w*1.5,2.1,h-2.4),'T',st,B(x,y)),.12)
    core,core2,l1,l2,l3,l4,lp=greens()
    for x,y,k,sc,a in((20,60,0,1.1,.4),(1262,60,1,1.1,3.),(-60,380,1,1.1,1.),(1340,400,0,1.1,2.5),(410,-40,2,1.,1.),(880,-40,0,1.,2.6),(-110,640,2,1.1,.4),(1400,680,1,1.1,3.)):put(palm(k,9+k*.7),x,y,.4,a,sc)
    return dict(sun=dict(col=(1,.86,.64),e=4.6))
def castle():
    st=stone('wall','#e6dcc8',.6,.30);tr=stone('trim','#fff4dc',.75,.5);bl=roofm('blue','#2f7fd0');g=gm('gr','#8ccb3a','#5aa836');field(lambda X,Y:np.where(dr(X,Y)<40,-.1,.0),g)
    r=np.random.RandomState(4);tl=[tinted('sl'+str(k),'plastered_stone_wall',.10,c,.78,dirt=.3) for k,c in enumerate(('#b9b7c8','#aaa8bc','#cac8d6'))];plate(rrect(*R0,22),-.6,-.04,flat('gap2','#5d5a6e',.95));s=960/14
    for j in range(8):
        for i in range(14):a,b=R0[0]+i*s,R0[1]+j*62.5;plate([(a+1.4,b+1.4),(a+s-1.4,b+1.4),(a+s-1.4,b+61.1),(a+1.4,b+61.1)],-.5,r.uniform(.0,.05),tl[r.choice(3,p=[.5,.3,.2])],bv=.05)
    def cp(t):
        p=t.new('ShaderNodeSeparateXYZ');t.set(p,0,t.pos());x=t.m('ABSOLUTE',t.m('SUBTRACT',p.outputs[0],32.));y=p.outputs[1];gd=t.m('MULTIPLY',t.m('GREATER_THAN',x,3.05),t.m('LESS_THAN',x,3.35));dm=t.m('LESS_THAN',t.m('ADD',x,t.m('ABSOLUTE',t.m('SUBTRACT',t.m('MULTIPLY',t.m('FRACT',t.m('MULTIPLY',y,.22)),4.55),2.27))),.75);c=t.mix(t.m('MAXIMUM',gd,dm),srgb('#3550b8'),srgb('#ffc94a'));w=t.noise(5,3);return {'Base Color':t.mix(t.m('MULTIPLY',w,.35),c,t.hsv(c,.5,1,.6)),'Roughness':.95,'Normal':bump(t,w,.2,.03)}
    plate([(565,R0[1]),(715,R0[1]),(715,R0[1]+R0[3]),(565,R0[1]+R0[3])],0,.10,mat('cpt',cp));curb(tr)
    Y=70;by=-Y/(20*SE);wall(-10,by,32-4.2,by,-.2,6.4,1.4,'T',st);wall(32+4.2,by,74,by,-.2,6.4,1.4,'T',st);g_=bev(obj('gh',boxm(8.4,3.4,9.6,-1.,.97),'T',st,(32,by-.2,0)),.1);merlons([(32+dx,by-.2+dy,8.6,0) for dx in(-3.4,-2.1,-.7,.7,2.1,3.4) for dy in(-1.5,1.5)],'T',st,.8,.5,.75)
    dp=[(-1.9,0),(1.9,0)]+[(math.cos(a)*1.9,3.4+math.sin(a)*1.9) for a in np.linspace(0,math.pi,17)];obj('dk',mesh('dk',[(p[0],0,p[1]) for p in dp],[tuple(range(len(dp)))],None,False),'T',wood('dr','#7a4a2c',.6,.4),(32,by-1.96,0));C_=cloth('bnr','#c8323c','#ffd05a');C2=cloth('bnb','#3550b8','#ffd05a')
    for x,h in((70,8.5),(410,7.6),(870,7.6),(1210,8.5)):tower(x/20,by-.3,-.2,2.3,h,'T',st,bl,roof=1.4,wins=1,seed=int(x))
    for i,x in enumerate((180,300,980,1100)):banner(x/20,by-.85,6.,1.9,4.2,0,'T',C_ if i%2 else C2,i)
    for x in(478,802):banner(x/20,by-2.,7.4,1.5,4.4,0,'T',C_,x)
    for x,y in((545,112),(735,112),(120,330),(1160,330),(120,600),(1160,600)):torch(x,y)
    core,core2,l1,l2,l3,l4,lp=greens();BU=[bush(10+i,[l1,l2,l4][i%3],core) for i in range(3)]
    for i,(x,y) in enumerate(((240,116),(340,114),(940,114),(1040,116),(110,240),(1172,240),(112,460),(1170,460),(110,690),(1172,690))):put(BU[i%3],x,y,0,x,1.3)
    grass(3000,lambda X,Y:(dr(X,Y)>42)&(Y>110),.5,flowers=160)
ALL=dict(field=field_,beach=beach,park=park,quarry=quarry,volcano=volcano,ice=ice,farm=farm,ruins=ruins,castle=castle)
def go(n,W,spp):
    reset();COL.clear();_rk.clear();lib._as.clear();lib._im.clear();lib._mn.clear();random.seed(3);t=time.time();o=ALL[n]() or {};sun(**o.get('sun',{}));world(**o.get('w',{}));cam_()
    if 'tmp' in COL:bpy.context.scene.collection.children.unlink(COL.pop('tmp'))
    s=bpy.context.scene;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','4'));s.render.resolution_x=W;s.render.resolution_y=int(W*(VY1-VY0)/(VX1-VX0));s.render.resolution_percentage=100;s.cycles.samples=spp;s.render.film_transparent=False;s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_depth='16';f=f'{S}/w/a_{n}.exr';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    import OpenEXR;from PIL import Image;from comp import tone
    c=OpenEXR.File(f).channels();a=c.get('RGB') or c.get('RGBA');a=a.pixels[...,:3].astype('f4') if a else np.dstack([c[k].pixels for k in 'RGB']).astype('f4');im=np.clip(tone(np.maximum(a,0)*.95*o.get('exp',1)),0,1)**.84;Image.fromarray((im*255+.5).astype('uint8')).save(f'{S}/w/a_{n}.png');os.remove(f);print('描いた',n,round(time.time()-t),'秒',flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]:go(n,*((2520,26) if Q=='hi' else (760,8)))
