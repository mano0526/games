# 待合の スロット（木の台＋真鍮と ほうろうの 筐体・レバー・押しぼたん）。第1引数＝出力先、第2引数＝試し絵の 頭。前は −Y、床 z=0
import bpy,bmesh,math,sys
from mathutils import Vector as V
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];out=A[0];pv=A[1] if len(A)>1 else ''
bpy.ops.wm.read_factory_settings(use_empty=True)
MC=dict(wood=((.20,.085,.035),.35,0),brass=((.72,.47,.17),.26,1),nickel=((.62,.60,.56),.24,1),red=((.24,.012,.016),.22,0),black=((.012,.011,.012),.3,0),ivory=((.78,.68,.48),.32,0),dark=((.006,.005,.005),.8,0),ball=((.30,.012,.014),.16,0),felt=((.05,.012,.014),.95,0),glow=((1,.72,.36),.5,0))
MT={}
for n,(c,r,m) in MC.items():
    q=bpy.data.materials.new(n);q.use_nodes=True;b=q.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if n=='glow':b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=2
    MT[n]=q
D=[]
def fin(o,m,bev=0,seg=3,add=True,ang=35):
    o.data.materials.clear();o.data.materials.append(MT[m]);bpy.context.view_layer.objects.active=o
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE';q.angle_limit=math.radians(40);q.harden_normals=False
    for q in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=q.name)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
    if add:D.append(o)
    return o
def mesh(v,f,n='m'):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return o
def box(m,x0,x1,y0,y1,z0,z1,bev=.004,add=True):
    return fin(mesh([(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),m,bev,3,add)
# 正面の 形（x,z）を 奥へ のばす
def prism(m,P,y0,y1,bev=.004,add=True):
    n=len(P);return fin(mesh([(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P],[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]),m,bev,3,add)
def cyl(m,p,q,r,n=28,bev=0,r2=None,add=True):
    p,q=V(p),V(q);d=(q-p).normalized();a=d.cross(V((0,0,1)) if abs(d.z)<.9 else V((1,0,0))).normalized();b=d.cross(a);r2=r if r2 is None else r2
    v=[tuple(p+(a*math.cos(i*math.tau/n)+b*math.sin(i*math.tau/n))*r) for i in range(n)]+[tuple(q+(a*math.cos(i*math.tau/n)+b*math.sin(i*math.tau/n))*r2) for i in range(n)]
    return fin(mesh(v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]),m,bev,2,add)
def lathe(m,pr,c,ax='Z',n=32,add=True):
    v=[]
    for r,h in pr:
        for i in range(n):
            a=i*math.tau/n;x,y=r*math.cos(a),r*math.sin(a);v.append((c[0]+x,c[1]+y,c[2]+h) if ax=='Z' else (c[0]+x,c[1]-h,c[2]+y) if ax=='Y' else (c[0]+h,c[1]+x,c[2]+y))
    return fin(mesh(v,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(pr)-1) for j in range(n)]),m,0,2,add,50)
def cut(o,c):
    q=o.modifiers.new('c','BOOLEAN');q.object=c;q.solver='EXACT';bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='c');bpy.data.objects.remove(c)
W=.245
# ---- 木の 台
box('wood',-.262,.262,-.20,.21,0,.075,.008);box('brass',-.266,.266,-.204,.212,.075,.087,.003)
box('wood',-.235,.235,-.175,.20,.087,.585,.006)
box('wood',-.262,.262,-.205,.21,.585,.622,.010)
for x0,x1 in((-.235,-.185),(.185,.235)):box('wood',x0,x1,-.188,-.172,.087,.585,.004)
for z0,z1 in((.087,.135),(.54,.585)):box('wood',-.185,.185,-.188,-.172,z0,z1,.004)
box('wood',-.150,.150,-.184,-.172,.165,.510,.010)
lathe('brass',[(.0,.012),(.020,.011),(.026,.004),(.030,0)],(0,-.184,.338),'Y',28) # 台の 飾りびょう
# ---- 筐体：ほうろうの 本体と まわりの 真鍮
def arch(w,z0,z1,top,n=22):
    P=[(-w,z0),(w,z0),(w,z1)];P+=[(w*math.cos(a*math.pi/n),z1+(top-z1)*math.sin(a*math.pi/n)) for a in range(1,n)];return P+[(-w,z1)]
body=prism('red',arch(W,.622,1.235,1.43),-.115,.185,.012,False)
wn=(-.150,.150,1.005,1.150)
c=box('dark',wn[0],wn[1],-.2,.10,wn[2],wn[3],0,False);cut(body,c);fin(body,'red')
# 胴の 部屋（内がわ）
for a in((-.152,-.150,-.115,.10,1.0,1.155),(.150,.152,-.115,.10,1.0,1.155)):box('dark',*a,0)
for x in(-.0505,.0505):box('nickel',x-.0035,x+.0035,-.113,-.02,1.005,1.150,.001)
# 正面の 板（ニッケルの 鋳物）。窓を くりぬく
pl=prism('nickel',arch(.222,.700,1.222,1.395),-.128,-.110,.004,False);cut(pl,box('dark',wn[0],wn[1],-.2,0,wn[2],wn[3],0,False));cut(pl,box('dark',-.165,.165,-.2,0,.775,.915,0,False));fin(pl,'nickel',.0012,2)
# ふち：上まで まわる 真鍮の 管
def rim(P,r,m='brass',y=-.122,cl=False,n=10):
    P=[V((x,y,z)) for x,z in P];R=[]
    for i,p in enumerate(P):
        a=P[(i+1)%len(P)] if cl else P[min(i+1,len(P)-1)];b=P[i-1] if cl else P[max(i-1,0)];t=(a-b).normalized();s=t.cross(V((0,1,0)));R.append([tuple(p+(s*math.cos(k*math.tau/n)+V((0,1,0))*math.sin(k*math.tau/n))*r) for k in range(n)])
    L=len(R);v=[q for r_ in R for q in r_];f=[(i*n+k,i*n+(k+1)%n,((i+1)%L)*n+(k+1)%n,((i+1)%L)*n+k) for i in range(L if cl else L-1) for k in range(n)]
    if not cl:f+=[tuple(range(n)),tuple(range((L-1)*n,L*n))]
    return fin(mesh(v,f),m,0,2,True,60)
rim(arch(.234,.628,1.235,1.415)[1:]+[(-.234,.628)],.0095)
def rr(x0,x1,z0,z1,r,k=5):
    P=[]
    for cx,cz,a0 in((x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)):
        P+=[(cx+r*math.cos(math.radians(a0+90*i/k)),cz+r*math.sin(math.radians(a0+90*i/k))) for i in range(k+1)]
    return P
rim(rr(-.156,.156,.999,1.156,.012),.0075,'brass',-.130,True);rim(rr(-.166,.166,.774,.916,.010),.0045,'brass',-.129,True)
box('dark',-.166,.166,-.1165,-.112,.774,.916,0) # 配当の 板の うしろ
# 左右の 柱（たての みぞ）
for s in(-1,1):
    for i in range(3):cyl('brass',(s*(.176+i*.0155),-.126,.955),(s*(.176+i*.0155),-.126,1.225-i*.014),.0062,14)
    for z in(.955,):box('brass',s*.193-.026,s*.193+.026,-.137,-.118,z-.012,z+.004,.003)
# 上の 扇：日の出の すじと 丸い 灯り
for i in range(13):
    a=math.radians(12+i*13);r0,r1=.074,.150 if i%2 else .166;p=(r0*math.cos(a),-.128,1.246+r0*math.sin(a)*.86);q=(r1*math.cos(a)*1.10,-.128,1.246+r1*math.sin(a)*.86);cyl('brass',p,q,.0032,12,0,.0062)
lathe('brass',[(.058,0),(.066,.004),(.069,.012),(.064,.018),(.059,.014),(.0585,.006)],(0,-.126,1.262),'Y',44)
G=[];lathe('glow',[(0,.020),(.030,.0175),(.048,.012),(.059,.004)],(0,-.126,1.262),'Y',40)
# てっぺんの 灯り
lathe('brass',[(.040,-.012),(.040,.002),(.034,.008),(.030,.010)],(0,.02,1.432),'Z',32);lathe('glow',[(.028,.008),(.031,.022),(.027,.040),(.014,.052),(0,.055)],(0,.02,1.432),'Z',32)
# 受け皿
P=[(.0,-.030),(.060,-.030),(.088,-.022),(.104,0),(.110,.018),(.106,.022),(.100,.018),(.092,.002),(.078,-.012),(.0,-.016)]
t=lathe('nickel',P,(0,-.128,.672),'Z',44,False)
for v in t.data.vertices:v.co.x*=1.42;v.co.y=min(-.110,-.128+(v.co.y+.128)*.92)
fin(t,'nickel',0,2,True,50);box('dark',-.07,.07,-.119,-.112,.690,.735,.0);rim(rr(-.074,.074,.686,.739,.012),.004,'brass',-.120,True)
# 硬貨の 口
lathe('brass',[(0,.016),(.018,.015),(.024,.008),(.026,0)],(.196,-.110,1.262),'Y',30);box('black',.1945,.1975,-.1275,-.120,1.250,1.274,0)
# 横の 飾り板
for s in(-1,1):
    x=s*W;box('brass',min(x,x+s*.004),max(x,x+s*.004),-.075,.15,.70,.712,.001);box('brass',min(x,x+s*.004),max(x,x+s*.004),-.075,.15,1.16,1.172,.001)
# レバーの つけ根
lathe('nickel',[(.058,0),(.058,.010),(.050,.018),(.040,.022),(.030,.036),(0,.038)],(W,.030,.965),'X',36)
def join(L,n,o0=None):
    for q in bpy.context.selected_objects:q.select_set(False)
    for q in L:q.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();o=L[0];o.name=n
    if o0:
        o.data.transform(__import__('mathutils').Matrix.Translation(-V(o0)));o.location=o0
    return o
body=join(D,'slot');D=[]
# レバー：支点が 原点
c0=(W+.040,.030,.965);n=16;P=[]
for i in range(n+1):t=i/n;P.append((c0[0]+.020*t+.012*math.sin(t*math.pi),c0[1]-.004*math.sin(t*math.pi),c0[2]+.315*t))
R=[];k=16
for i,p in enumerate(P):
    r=.0125-.0035*i/n;R+=[(p[0]+r*math.cos(a*math.tau/k),p[1]+r*math.sin(a*math.tau/k),p[2]) for a in range(k)]
fin(mesh(R,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(n) for j in range(k)]),'nickel',0,2,True,60)
lathe('nickel',[(.026,-.016),(.028,-.006),(.028,.010),(.020,.016),(0,.017)],c0,'X',28);e=P[-1]
lathe('brass',[(.0,-.010),(.013,-.008),(.0145,.002),(.011,.008)],(e[0],e[1],e[2]),'Z',22);lathe('ball',[(.010,.004),(.022,.012),(.030,.026),(.0305,.038),(.026,.050),(.015,.060),(0,.063)],(e[0],e[1],e[2]),'Z',32)
lv=join(D,'lever',c0);D=[]
# 止める ぼたん
bt=[]
for i,x in enumerate((-.100,0,.100)):
    lathe('ivory',[(0,.014),(.012,.0135),(.0185,.011),(.0205,.006),(.0205,-.006)],(x,-.128,.957),'Y',30);bt.append(join(D,'btn%d'%i,(x,-.128,.957)));D=[]
rg=[]
for x in(-.100,0,.100):lathe('brass',[(.0215,0),(.0215,.005),(.0265,.006),(.029,.0)],(x,-.127,.957),'Y',32)
q=join(D,'rings');D=[]
for q in[body,q]:
    for z in q.data.uv_layers[:]:q.data.uv_layers.remove(z)
# 木の 絵を 貼る：面の 向きで 横・たてに
u=body.data.uv_layers.new(name='uv')
for f in body.data.polygons:
    a=max(range(3),key=lambda i:abs(f.normal[i]))
    for l in f.loop_indices:
        p=body.data.vertices[body.data.loops[l].vertex_index].co;u.data[l].uv=((p.y,p.z)if a==0 else(p.x,p.z)if a==1 else(p.y,p.x));u.data[l].uv=(u.data[l].uv[0]*1.4,u.data[l].uv[1]*1.4)
for o in bpy.data.objects:print(o.name,sum(len(f.vertices)-2 for f in o.data.polygons))
bpy.ops.export_scene.gltf(filepath=out+'/slot.glb',export_format='GLB',export_yup=True)
if pv:
    S=bpy.context.scene;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.085,.07,1)
    for p,e,s in(((.7,-1.2,2.0),28,.4),((-.9,-.9,1.5),12,.5),((.1,-1.4,.9),5,.6)):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=(1,.86,.68);lo=bpy.data.objects.new('l',l);lo.location=p;lo.rotation_euler=(V(p)-V((0,0,1))).to_track_quat('Z','Y').to_euler();S.collection.objects.link(lo)
    S.render.engine='CYCLES';S.cycles.samples=32;S.cycles.use_denoising=False;S.render.resolution_x=520;S.render.resolution_y=760;S.view_settings.view_transform='AgX';cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam
    for i,(p,t,f) in enumerate((((.0,-1.75,1.12),(0,0,1.0),52),((.95,-1.5,1.45),(0,0,.82),42))):
        cam.location=p;cam.data.lens=f;cam.rotation_euler=(V(p)-V(t)).to_track_quat('Z','Y').to_euler();S.render.filepath=pv+f'{i}.png';bpy.ops.render.render(write_still=True)
