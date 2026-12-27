# 木の足場・綱・鎖・鉄の輪・鈴・踏み板
from lib import *
reset();R=random.Random(5)
def cube(sx,sy,sz,c=(0,0,0),bev=.012,seg=2,sub=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.data.transform(Matrix.Diagonal((sx,sy,sz,1)))
    if sub:
        ax=max(range(3),key=lambda i:(sx,sy,sz)[i]);bm=bmesh.new();bm.from_mesh(o.data);E=[e for e in bm.edges if abs((e.verts[0].co-e.verts[1].co).normalized()[ax])>.9];bmesh.ops.subdivide_edges(bm,edges=E,cuts=sub);bm.to_mesh(o.data);bm.free()
    if bev:mod(o,'BEVEL',width=bev,segments=seg,limit_method='ANGLE')
    o.data.transform(Euler(rot).to_matrix().to_4x4());o.data.transform(Matrix.Translation(c));return o
def tube(P,r,n=8,m='rope',cap=True,uvl=4.,name='t',rf=None):
    P=[V(p) for p in P];vs=[];fs=[];uv=[];L=0;N=len(P);up=V((0,0,1));ls=[0]
    for i in range(1,N):ls.append(ls[-1]+(P[i]-P[i-1]).length)
    t0=(P[1]-P[0]).normalized();a=t0.orthogonal().normalized()
    for i in range(N):
        t=((P[min(i+1,N-1)]-P[max(i-1,0)])).normalized();a=(a-t*a.dot(t)).normalized();b=t.cross(a);rr=rf(i/(N-1)) if rf else r
        for k in range(n):q=k/n*math.tau;vs.append(P[i]+(a*math.cos(q)+b*math.sin(q))*rr)
    for i in range(N-1):
        for k in range(n):
            k2=(k+1)%n;fs.append((i*n+k,i*n+k2,(i+1)*n+k2,(i+1)*n+k));uv+=[(k/n,ls[i]*uvl),((k+1)/n,ls[i]*uvl),((k+1)/n,ls[i+1]*uvl),(k/n,ls[i+1]*uvl)]
    if cap:
        fs.append(tuple(reversed(range(n))));uv+=[(.5+.3*math.cos(k),.5+.3*math.sin(k)) for k in range(n)];fs.append(tuple((N-1)*n+k for k in range(n)));uv+=[(.5+.3*math.cos(k),.5+.3*math.sin(k)) for k in range(n)]
    o=mesh(name,vs,fs,m,uv);shade(o,50);return o
def wrap(c,rx,rz,ax='y',n=4,r=.017,w=.05):
    """なわの まきつけ（角ばった 物を ひと回り。すこし ずらして 何重も）"""
    P=[]
    for i in range(n*12+1):
        a=i/12*math.tau;q=(c[0]+0,0,0);co,si=math.cos(a),math.sin(a);k=1/max(abs(co)/rx,abs(si)/rz)**1;k=min(k,math.hypot(rx,rz)*.86);d=(i/(n*12)-.5)*w*n*.6
        P.append((c[0]+(co*k if ax!='x' else d),c[1]+(d if ax=='y' else (co*k if ax=='x' else si*k)),c[2]+(si*k if ax!='z' else d)))
    return tube(P,r,6,'rope',name='w')
def plank(l,w,t,c,ax=0,seed=0,m='plank'):
    s=(l,w,t) if ax==0 else (w,l,t);o=cube(*s,(0,0,0),.008,2,sub=5);b=bb(o);r=random.Random(seed)
    # そり・ねじれ・はしの 欠け
    for p in b:
        u=p[ax]/l;p[2]+=.018*math.sin(u*3+seed)+(u*(p[1-ax]/w))*r.uniform(-.03,.03);p[1-ax]+=.012*math.sin(u*5+seed*2)
        if abs(u)>.48:p[ax]+=(.03*fbm((p[1-ax]*14,seed*3.1,0),2))
    setv(o,b);o.data.transform(Matrix.Rotation(r.uniform(-.012,.012),4,'Z'));boxuv(o,.55,seed=seed,ax=ax);o.data.transform(Matrix.Translation(c));paint(o,m);return o
def deck(name,L,W,n,seed=0,beams=2,lash=1,broken=0):
    """木の床：L 長さ（x）×W はば（y）。上の面が z=0"""
    r=random.Random(seed);O=[];w=L/n
    for i in range(n):
        if broken and i in(1,):continue
        x=-L/2+w*(i+.5);ll=W*r.uniform(.96,1.05);O.append(plank(ll,w-.022*r.uniform(.5,2),.055,(x,r.uniform(-.03,.03),-.028+r.uniform(-.008,.006)),1,seed*31+i))
    Y=[(-W*.33),(W*.33)] if beams==2 else [-W*.38,0,W*.38]
    for j,y in enumerate(Y):
        P=[(-L/2-.16+(L+.32)*i/8,y+.012*math.sin(i*2+j),-.135+.01*math.sin(i*1.7+seed)) for i in range(9)];O.append(tube(P,.075,10,'log',uvl=.5))
        if lash:
            for x in (-L/2+w*.5,L/2-w*.5):O.append(wrap((x,y,-.09),.12,.125,'x',3,.016,.045))
    o=join(O,name);shade(o,35)
    c=cube(L,W,.16,(0,0,-.08),0);return o,c
for nm,a in dict(pkA=(2.4,1.7,8,1,2),pkB=(3.8,1.0,13,2,2),pkC=(1.25,1.25,5,3,2),pkD=(3.2,2.4,11,4,3)).items():
    o,c=deck(nm,a[0],a[1],a[2],a[3],a[4]);put(nm,o,col=c,mt=2,nlo=.3)
# 細い 板 1まい（わたる）
o=plank(4.2,.42,.07,(0,0,-.035),0,77);put('pkE',o,col=cube(4.2,.42,.07,(0,0,-.035),0),mt=2,nlo=.6)
# 丸太の 柱（上 z=0、下へ 4m）
P=[(.03*math.sin(i*.9),.03*math.cos(i*.7),-4*i/10) for i in range(11)];o=tube(P,.11,12,'log',uvl=.5,rf=lambda u:.10+.02*u);put('poA',o,col=cube(.17,.17,4,(0,0,-2),0),mt=2,nlo=.4)
# すじかい（ななめの 支え）：上 (0,0,0) → 下 (0,1.5,-1.6)。崖から のびる
o=tube([(0,1.5*i/6,-1.6*i/6-.02*math.sin(i)) for i in range(7)],.07,10,'log',uvl=.5);put('brA',o,mt=2,ncol=40)
# 綱の あみ：はば2.2 高さ 3.6。面は −y を むく。上 z=0
def net(nm,W,H):
    O=[];r=random.Random(9);nx=int(W/.36);nz=int(H/.36)
    def q(i,j):return ((i/nx-.5)*W+.02*math.sin(j*1.3+i),.05*math.sin(i*1.1+j*.8)-.02*math.sin(j*.5),-H*j/nz-.03*math.cos(i*1.7)*(j>0)+.02*math.sin(i*3.1+j))
    for i in range(nx+1):O.append(tube([q(i,j/2) for j in range(nz*2+1)],.020,6,'rope'))
    for j in range(1,nz+1):O.append(tube([q(i/2,j) for i in range(nx*2+1)],.017,6,'rope'))
    for i in range(nx+1):
        for j in range(1,nz+1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=7,ring_count=5,radius=.036,location=q(i,j));s=bpy.context.object;bpy.ops.object.transform_apply();paint(s,'rope');O.append(s)
    O.append(tube([(-W/2-.25,0,.02),(W/2+.25,0,.02)],.06,10,'log',uvl=.5))
    o=join(O,nm);shade(o,60);put(nm,o,col=cube(W,.10,H,(0,.0,-H/2),0),mt=3,nlo=.35)
net('ntA',2.2,3.6);net('ntB',1.5,5.4)
# 鎖の 輪（1こ。長い方が x）：外の長さ .115
def link_(nm,a,b,r):
    P=[]
    for i in range(29):
        t=i/28*math.tau;x=math.cos(t);y=math.sin(t);P.append((a*(1 if x>0 else -1)*min(1,abs(x)*1.0)*.0+(b*x if True else 0)+(a if x>0 else -a)*min(1,abs(x)*3),b*y,0))
    o=tube(P,r,9,'iron',cap=False);mod(o,'WELD',merge_threshold=.0005);shade(o,80);return o
o=link_('lk',.032,.030,.0105);put('lk',o,mt=7,ncol=40,nlo=.35)
# 鉄の 輪と 受け金（つかまる 所）。輪の まん中が 0
O=[tube([(.17*math.cos(i/24*math.tau),0,.17*math.sin(i/24*math.tau)) for i in range(25)],.024,10,'iron',cap=False),tube([(0,.0+.05*math.cos(i/14*math.tau),.17+.05+.05*math.sin(i/14*math.tau)-.05) for i in range(15)],.018,8,'iron',cap=False),tube([(0,.02,.22),(0,.10,.30),(0,.22,.42),(0,.6,.72)],.03,8,'iron')]
o=join(O,'hk');put('hk',o,mt=7,ncol=60)
# 踏み板：石の わくと 青銅の 円板（円板は 別＝沈む）
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.92,depth=.20,location=(0,0,-.06));a=bpy.context.object;bpy.ops.object.transform_apply();bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.70,depth=1);b=bpy.context.object;m=a.modifiers.new('b','BOOLEAN');m.object=b;act(a);bpy.ops.object.modifier_apply(modifier='b');bpy.data.objects.remove(b);mod(a,'BEVEL',width=.018,segments=2,limit_method='ANGLE');rough(a,.012,4);boxuv(a,.5);paint(a,'slab');shade(a,35);put('plR',a,mt=1,ncol=140)
def disc(nm):
    # 浮き彫り：みぞの 輪と つながった 2つの 輪の 印
    O=[];prof=[(0,.02),(.10,.02),(.12,.035),(.16,.035),(.18,.02),(.42,.02),(.44,.034),(.50,.034),(.52,.02),(.62,.02),(.66,.03),(.685,.01),(.685,-.06)];n=64;vs=[];fs=[];uv=[]
    for i,(r,z) in enumerate(prof):
        for k in range(n):q=k/n*math.tau;vs.append((r*math.cos(q),r*math.sin(q),z))
    for i in range(len(prof)-1):
        for k in range(n):
            k2=(k+1)%n;fs.append((i*n+k,(i+1)*n+k,(i+1)*n+k2,i*n+k2));uv+=[(vs[j][0]*.7+.5,vs[j][1]*.7+.5) for j in fs[-1]]
    o=mesh(nm,vs,fs,'bronze',uv);O.append(o)
    for x in(-.085,.085):O.append(tube([(x*3+.075*math.cos(i/20*math.tau)*1.0,.0+.06*math.sin(i/20*math.tau),.03) for i in range(21)],.012,6,'bronze',cap=False))
    o=join(O,nm);shade(o,40);return o
o=disc('plD');bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.69,depth=.08,location=(0,0,-.02));c=bpy.context.object;bpy.ops.object.transform_apply();put('plD',o,col=c,mt=7)
# 鈴
vs=[];fs=[];uv=[];prof=[(.0,.17),(.03,.168),(.055,.155),(.075,.12),(.085,.06),(.10,.0),(.125,-.05),(.128,-.062),(.118,-.062),(.09,-.01),(.0,.10)];n=36
for (r,z) in prof:
    for k in range(n):q=k/n*math.tau;vs.append((r*math.cos(q),r*math.sin(q),z))
for i in range(len(prof)-1):
    for k in range(n):k2=(k+1)%n;fs.append((i*n+k,(i+1)*n+k,(i+1)*n+k2,i*n+k2));uv+=[(k/n*2,i*.1),(k/n*2,i*.1+.1),((k+1)/n*2,i*.1+.1),((k+1)/n*2,i*.1)]
O=[mesh('b',vs,fs,'gold',uv),tube([(.03*math.cos(i/12*math.tau),0,.19+.03*math.sin(i/12*math.tau)) for i in range(13)],.008,6,'gold',cap=False)]
bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=.028,location=(0,0,-.055));s=bpy.context.object;bpy.ops.object.transform_apply();boxuv(s);paint(s,'gold');O.append(s)
for i in range(3):a=i*2.1;O.append(tube([(.012*math.cos(a),.012*math.sin(a),.22),(.02*math.cos(a),.02*math.sin(a),.26),(.05*math.cos(a),.05*math.sin(a),.24),(.06*math.cos(a),.06*math.sin(a),.16)],.006,5,'redrope'))
o=join(O,'suzu');shade(o,50);put('suzu',o,mt=7,ncol=40)
# くい（道しるべ・旗の 柱）
o=tube([(.015*math.sin(i),.01*math.cos(i*1.3),2.6*i/8) for i in range(9)],.045,8,'log',uvl=.5,rf=lambda u:.05-.015*u);put('pole',o,mt=2,ncol=30)
save('wood')
