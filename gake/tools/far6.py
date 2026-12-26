# 「地の底の大炉」の遠景：柱の形に固まった溶岩の 大空洞・溶けた鉄の湖・顔の形の 大きな炉（Q=pano で 環境光 env6.hdr）
from forge import *
q=os.environ.get('Q','lo'); s=reset(); world_forge(s,.10); random.seed(31); ru=random.uniform; N=noise.noise; FR=noise.fractal; HZ=.00175; LK=-60.
BA=basalt('ba',.055,HZ,1.25); IR=iron('ir',.06,HZ,1.1); BR=brick('br',.045,HZ,1.25); LAVA=molten('lk',.045,4.6,.56,HZ*.8)
LV,t,b,o=material('lv'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; nn=t.m('ADD',t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(.55,.55,.045)),1,7,.6),.7),t.m('MULTIPLY',t.noise(g,.30,6,.65),.3)); t.set(b,'Base Color',(0,0,0)); t.set(b,'Emission Color',t.ramp(nn,[(.36,(.55,.055,.006)),(.48,(1.0,.13,.012)),(.62,(1,.34,.05))])); t.set(b,'Emission Strength',t.rng(nn,.36,.62,.9,3.0)); fhaze(t,o,HZ*.6)
mesh_obj('lake',[(-700,-60,LK),(700,-60,LK),(700,900,LK),(-700,900,LK)],[(0,1,2,3)],LAVA,False)
# ---- 六角の柱：床から せり上がる 岸・島と、天井から 下がる 柱
FC=Vector((-58,205,0))
def half(y): return 62+.40*max(0,y)-.00030*max(0,y)**2
def wall(x,y):
    """岸の高さ：左右と 奥で せり上がる"""
    n=FR(Vector((x*.011,y*.011,2)),1,2,5); e=abs(x+9*n)-half(y)*(1+.16*n); h=-300
    if e>-26: h=LK-8+max(0,e+26)*1.25+max(0,e-6)*2.6
    b=y-455-26*n-.0006*x*x; h=max(h,LK-8+max(0,b+30)*1.5+max(0,b)*3.0 if b>-30 else -300)
    d=math.hypot((x-FC.x)*.86,y-FC.y-4); h=max(h,LK+17-max(0,d-31)*2.3+3*n if d<48 else -300)              # 炉の 島
    for ix,iy,ir,ih in((40,120,9,13),(72,190,13,24),(14,268,12,12),(-14,120,6,6),(96,292,15,30),(-92,128,10,26)): d=math.hypot(x-ix,y-iy); h=max(h,LK+ih-max(0,d-ir)*2.6 if d<ir*2.2 else -300)
    return h
def roof(x,y): n=FR(Vector((x*.012,y*.012,8)),1,2,5); u=abs(x)/half(max(y,0)); return 84+18*n-46*max(0,u-.45)**1.5-max(0,y-330)*.18+(80*math.exp(-(((x-96)/30)**2+((y-250)/34)**2)))
HX=[hexmesh('hx%d'%i,BA,190,4.3,.22,i,30) for i in range(7)]; n=0; P=7.35
for j in range(int(620/(P*.866))):
    y=-15+j*P*.866
    for i in range(-46,47):
        x=(i+.5*(j&1))*P
        if abs(x)>half(max(y,0))+62: continue
        z=wall(x,y)
        if z>LK-3: put(random.choice(HX),(x+ru(-.2,.2),y+ru(-.2,.2),min(z,120)+ru(-1,1)*(3.4 if z>LK+22 else 1.6)),1,random.randrange(6)*math.pi/3+.0,ru(-.012,.012),ru(-.012,.012)); n+=1
        zr=roof(x,y); k=ru(-1,1)*5-(ru(6,30) if random.random()<.10 else 0)
        if zr<150: put(random.choice(HX),(x+ru(-.2,.2),y,max(zr+k,z+6)),1,random.randrange(6)*math.pi/3,math.pi); n+=1
print('柱',n)
# ---- 炉：れんがの塔。大きな口と 2つの のぞき穴が 顔に 見える
def lathe(pr,c,mat,nu=96,z0=0,name='l'):
    V=[];F=[]
    for r,z in pr:
        for i in range(nu): a=2*math.pi*i/nu; V.append((c[0]+r*math.cos(a),c[1]+r*math.sin(a),z0+z))
    for j in range(len(pr)-1):
        for i in range(nu): i2=(i+1)%nu; F.append((j*nu+i,j*nu+i2,(j+1)*nu+i2,(j+1)*nu+i))
    return mesh_obj(name,V,F,mat)
B0=LK+16; BODY=[(29,0),(29,4),(27,5),(27,30),(27.6,31),(27.6,34),(26.5,35),(25,52),(21.5,66),(16,76),(12.5,82),(12.5,86),(10.5,87),(10.0,120),(10.0,210)]
tower=lathe(BODY,FC,BR,96,B0,'tower')
def rad(z): return float(np.interp(z,[p[1] for p in BODY],[p[0] for p in BODY]))
for z,w,g in((4.6,1.6,.9),(33,2.2,1.0),(52,1.7,.8),(66,1.6,.8),(84,3.0,.9),(100,1.3,.6),(118,1.3,.6)): r=rad(z); lathe([(r-.4,z-w/2),(r+g,z-w/2),(r+g,z+w/2),(r-.4,z+w/2)],FC,IR,96,B0,'band')
def boxm(c,sz,mat,rz=0,rx=0,ry=0,bev=.15):
    x,y,z=[v/2 for v in sz]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; o=mesh_obj('b',V,F,mat,False); o.location=c; o.rotation_euler=(rx,ry,rz); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2; return o
VA=math.atan2(-46-FC.y,0-FC.x)+.10  # 顔の向き：ほぼ こちらへ
def at(a,z,r): return (FC.x+math.cos(a)*r,FC.y+math.sin(a)*r,B0+z)
def cut(prof,z,dep,name):
    """塔に あなを あけ、奥に 溶けた鉄を 見せる（prof＝正面の形 [横, 高さ]）"""
    e=Vector((math.cos(VA),math.sin(VA),0)); r_=Vector((-math.sin(VA),math.cos(VA),0)); V=[]; n=len(prof)
    for k in(rad(z)+8,rad(z)-dep):
        for x,h in prof: V.append(tuple(FC+e*k+r_*x+Vector((0,0,B0+z+h))))
    F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    c=mesh_obj(name,V,F,None,False); bm=__import__('bmesh').new(); bm.from_mesh(c.data); __import__('bmesh').ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(c.data); c.hide_render=True; m=tower.modifiers.new(name,'BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'
    back=[tuple(FC+e*(rad(z)-dep+.4)+r_*x+Vector((0,0,B0+z+h))) for x,h in prof]; mesh_obj(name+'_g',back,[tuple(range(n))],HOT,False)
    return e,r_
HOT,t,b,o=material('hot'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; nn=t.noise(g,.22,7,.62); t.set(b,'Base Color',(0,0,0)); t.set(b,'Emission Color',t.ramp(nn,[(.32,(.75,.075,.008)),(.52,(1,.20,.022)),(.70,(1,.42,.085))])); t.set(b,'Emission Strength',t.rng(nn,.3,.7,1.2,3.6)); fhaze(t,o,HZ*.35)
# 天面のない 塔なので 厚みを つけてから 穴をあける
tower.modifiers.new('s','SOLIDIFY').thickness=5.5
mouth=[(-17,0),(17,0),(17,8)]+[(17*math.cos(a),8+7*math.sin(a)) for a in np.linspace(.2,math.pi-.2,14)]+[(-17,8)]
e,r_=cut(mouth,10,4.6,'mouth')
SL=[(sx*x,h,w) for sx in(-1,1) for x,h,w in((6.6,5.2,1.25),(10.0,6.6,1.25),(13.4,5.6,1.15))]
for i,(x,h,w) in enumerate(SL): cut([(x-w,0),(x+w,0),(x+w,h),(x,h+w*1.2),(x-w,h)],41,4.4,'slit%d'%i)
def onface(x,z,out): R=rad(z); return tuple(FC+e*(math.sqrt(max(1,R*R-x*x))+out)+r_*x+Vector((0,0,B0+z)))
ang=math.atan2(e.y,e.x)
for i in range(7): x=-14.4+i*4.8; h=8+7*math.sqrt(max(0,1-(x/17)**2)); c=onface(x,10+h/2,-.6); boxm(c,(1.2,1.5,h+1.5),IR,ang+math.asin(max(-1,min(1,x/27)))*1.0)   # 口の 太い 格子
for i in range(12): x=-15.4+i*2.8; c=onface(x,18,-.1); boxm(c,(1.3,3.2,1.3),IR,ang+math.asin(max(-1,min(1,x/27))))
for k,(cx,cz,prof,w) in enumerate([(0,10,mouth,1.7)]+[(0,41,[(x-w-.3,-.3),(x+w+.3,-.3),(x+w+.3,h),(x,h+w*1.2+.3),(x-w-.3,h)],.6) for x,h,w in SL]):
    for i in range(len(prof)):  # ふちの 鉄わく
        (x0,h0),(x1,h1)=prof[i],prof[(i+1)%len(prof)]; m_=Vector(onface((x0+x1)/2,cz+(h0+h1)/2,.35)); d=Vector(onface(x1,cz+h1,.35))-Vector(onface(x0,cz+h0,.35)); 
        o=boxm(m_,(w,w,d.length+w*.5),IR); o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y')
for i in range(10):  # ひかえ壁
    a=VA+math.pi*(i+.5)/5; 
    if abs((a-VA+math.pi)%(2*math.pi)-math.pi)<.75: continue
    for h,rr,w in((30,31,7),(44,28.5,5.5)): boxm(at(a,h/2,rr),(9,w,h),BR,a)
for sx in(-1,1):  # 太い 送風の管：左右の岸へ のびる
    a=VA+sx*1.12; p0=Vector(at(a,56,20)); p1=Vector((FC.x+(sx*-1)*(-1)*0,0,0)); 
    pts=[Vector(at(a,56,18)),Vector(at(a,57,34)),Vector(at(a,60,46)),Vector(at(a+.10*sx,74,60)),Vector(at(a+.12*sx,120,66))]; cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='3D'; cu.bevel_depth=4.2; cu.bevel_resolution=8; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=3
    for p,v in zip(sp.points,pts): p.co=(*v,1)
    ob=bpy.data.objects.new('p',cu); s.collection.objects.link(ob); cu.materials.append(IR)
# ---- とい：口から 右へ 溶けた鉄を 流し、湖へ おとす
sp0=Vector(onface(2,8.2,1)); sp1=sp0+Vector((54,-34,-9)); d=sp1-sp0; mid=(sp0+sp1)/2; az=math.atan2(d.y,d.x); el=-math.atan2(d.z,math.hypot(d.x,d.y)); L_=d.length
for off,sz in(((0,0,-2.0),(L_,9,1.2)),((0,4.2,0),(L_,1.2,4.6)),((0,-4.2,0),(L_,1.2,4.6))): o=boxm(mid+Vector((-math.sin(az)*off[1],math.cos(az)*off[1],off[2])),sz,IR,az,0,el)
boxm(mid+Vector((0,0,-.3)),(L_+1,7.2,1.4),LV,az,0,el,.02)
for k in(.30,.62,.93): p=sp0+d*k; boxm((p.x,p.y,(p.z-3+LK)/2),(4,4,p.z-3-LK),BR,az); boxm((p.x,p.y,p.z-3.2),(6.5,11,1.4),IR,az)
def fall(p,w,z1,az,sd,depth=1.4):
    n=30; V=[];F=[]; z0=p[2]; ex=Vector((math.cos(az),math.sin(az),0)); sy=Vector((-math.sin(az),math.cos(az),0)); m=10
    for j in range(n+1):
        k=j/n; z=z0+(z1-z0)*k; fw=min(9,3.2*math.sqrt(max(0,(z0-z)*.10))*2)
        for i in range(m+1): u=i/m*2-1; ww=w*(1-.30*k**.5+.12*N(Vector((sd,k*5,0)))); v=Vector(p)+ex*(fw+depth*math.sqrt(max(0,1-u*u)))+sy*u*ww*.5+ex*.5*N(Vector((u*3,k*9,sd))); V.append((v.x,v.y,z))
    for j in range(n):
        for i in range(m): a=j*(m+1)+i; F.append((a,a+1,a+m+2,a+m+1))
    mesh_obj('fall',V,F,LV)
fall(sp1,7.0,LK,az,1.3)
for x,y,z,w,a,sd in((118,318,34,15,-2.3,4.),(-150,330,20,10,-.9,7.)): fall((x,y,z),w,LK,a,sd,3)
# ---- 鉄の橋：湖を わたる 組みあげの 橋（作業の 灯つき）
LMP,t,b,o=material('lmp'); t.set(b,'Emission Color',(1,.62,.26)); t.set(b,'Emission Strength',90.)
def truss(a,b,h,w,k):
    a,b=Vector(a),Vector(b); d=b-a; L=d.length; az=math.atan2(d.y,d.x); el=-math.asin(d.z/L); n=int(L/h); sy=Vector((-math.sin(az),math.cos(az),0))
    for sd in(-1,1):
        for z in(0,h): boxm((a+b)/2+sy*sd*w/2+Vector((0,0,z)),(L,k,k),IR,az,0,el,.05)
        for i in range(n+1):
            p=a+d*(i/n)+sy*sd*w/2; boxm(p+Vector((0,0,h/2)),(k*.8,k*.8,h),IR,az,0,0,.05)
            if i<n: p2=a+d*((i+.5)/n)+sy*sd*w/2; boxm(p2+Vector((0,0,h/2)),(k*.6,k*.6,math.hypot(h,L/n)),IR,az,0,(math.atan2(L/n,h))*(1 if i%2 else -1),.05)
            if sd<0 and i%4==2: bpy.ops.mesh.primitive_uv_sphere_add(radius=.75,location=p+Vector((0,-1,h+1.0))); bpy.context.object.data.materials.append(LMP)
    boxm((a+b)/2,(L,w,.5),IR,az,0,el,.05)
truss((-20,322,-14),(172,300,-8),8,8,1.0); truss((-190,236,14),(-82,214,8),6.5,6,.9)
# ---- 天井から さがる 太い鎖と、つるした 大なべ
LK_=linkmesh(IR,1.0,.27)
for x,y,z,s_ in((-8,150,10,2.5),(-104,176,-6,2.2),(30,236,24,2.6),(-24,330,20,3.2),(142,214,18,2.4),(8,96,40,1.7)): chain(LK_,(x,y,z),(x+ru(-1,1),y,140),s_)
PX=(64,158,-2.)
lathe([(0,-12),(6,-11.6),(8.6,-9),(9.6,0),(10.4,.4),(10.4,2),(9.4,2),(8.4,-1.6)],PX,IR,48,PX[2],'pot'); lathe([(0,-1.2),(8.6,-1.2)],PX,HOT,48,PX[2],'ph')
for sx in(-1,1): boxm((PX[0]+sx*11,PX[1],PX[2]+4),(1.4,2.4,14),IR); chain(LK_,(PX[0]+sx*11,PX[1],PX[2]+11),(PX[0]+sx*3,PX[1],PX[2]+34),1.5)
boxm((PX[0],PX[1],PX[2]+35),(12,3,3),IR); chain(LK_,(PX[0],PX[1],PX[2]+37),(PX[0],PX[1],150),2.2)
# ---- 光：湖の照り・天の穴からの 光
def area(p,to,sz,e_,c):
    l=bpy.data.lights.new('a','AREA'); l.shape='DISK'; l.size=sz; l.energy=e_; l.color=c; o=bpy.data.objects.new('a',l); s.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
area((96,240,118),(70,215,-60),34,2.6e6,(.66,.82,1.0)); area((-10,120,-56),(-10,220,80),130,3.2e5,(1,.36,.10)); area((60,20,92),(-50,210,10),40,3.6e6,(.62,.78,1.0)); area((60,300,-56),(60,330,90),120,3e5,(1,.36,.10))
# ---- 光の すじと けむり
def card(y,z0,z1,x0,x1,a,sd,c,k,slant=0):
    m,t,b,o=material('fog'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; G=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeTexCoord').outputs['Generated']}); u,v=G.outputs[0],G.outputs[2]; n=t.noise(t.vm('ADD',t.vm('MULTIPLY',g,(.012,1,.022)),(sd,0,0)),1,8,.62); al=t.m('MULTIPLY',t.m('MULTIPLY',t.rng(n,.36,.70),t.m('MULTIPLY',t.rng(v,1.0,.35),t.rng(v,.0,.15))),a); al=t.m('MULTIPLY',al,t.m('MULTIPLY',t.rng(u,0,.15),t.rng(u,1,.85)))
    e_=t.add('ShaderNodeEmission',{0:(*c,1),1:k}); tr=t.add('ShaderNodeBsdfTransparent'); mx=t.add('ShaderNodeMixShader',{0:al}); t.l.new(tr.outputs[0],mx.inputs[1]); t.l.new(e_.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0]); mesh_obj('fog',[(x0,y,z0),(x1,y,z0),(x1+slant,y,z1),(x0+slant,y,z1)],[(0,1,2,3)],m,False).visible_shadow=False
for y,a,sd in((100,.35,1.),(165,.45,3.),(250,.55,6.),(330,.7,9.)): card(y,LK-2,LK+52+y*.10,-half(y)*1.3,half(y)*1.3,a,sd,(.60,.17,.045),.34)
if q=='pano':
    setup(s,1024,512,96); c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; s.render.image_settings.file_format='HDR'; render(s,OUT+'/env6.hdr')
else:
    w,h,spp={'lo':(960,540,24),'hi':(4096,2304,96),'mid':(3072,1728,72)}[q]; setup(s,w,h,spp); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=20
    if os.environ.get('SPP'): s.cycles.samples=int(os.environ['SPP'])
    camera(s,(0,-46,7),(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','.3'))
    bx=os.environ.get('BOX')
    if bx:
        for i,k in enumerate(bx.split(';')): x0,y0,x1,y1=map(float,k.split(',')); r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x=x0/4096; r.border_max_x=x1/4096; r.border_min_y=1-y1/2304; r.border_max_y=1-y0/2304; render(s,OUT+f'/far6_box{i}.png')
    else: render(s,OUT+f'/far6_{q}.png')
