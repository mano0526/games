# 4つ目のステージ「翠谷の風見台」：こけむした 岩の台と 古い木の見はり床。stage.py と同じカメラ
from green import *
q=os.environ.get('Q','lo'); s=reset(); world_day(s); gsun(s); random.seed(19); ru=random.uniform; GEO=q=='geo'; D={'lo':.12,'hi':.05,'mid':.06,'crop':.05,'geo':.7}[q]; HALF=10.0; N=noise.noise
def rockm():
    m,t,b,o=material('cl'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeNewGeometry').outputs['Normal']}).outputs[2]; c=stoned(t,box(t,g,'rock_face_03/diff.jpg',.3)); n=t.noise(g,2.2,8,.65)
    gr=t.mix(t.rng(n,.40,.62),(.030,.045,.010),(.085,.105,.028)); gr=t.mix(t.rng(t.noise(g,.55,7,.6),.52,.62),gr,t.mix(1,box(t,g,'forest_ground_04/diff.jpg',.45),(.62,.50,.38),'MULTIPLY')); t.set(b,'Base Color',t.mix(t.m('MULTIPLY',t.rng(up,.55,.8),t.rng(t.add('ShaderNodeSeparateXYZ',{0:g}).outputs[2],-.3,-.1)),c,gr)); t.set(b,'Roughness',.88); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',box(t,g,'rock_face_03/disp.jpg',.3,True),t.m('MULTIPLY',n,.5)),'Strength':.9,'Distance':.06})); return m
CL=None if GEO else rockm()
PZ=np.array([0,.25,.8,1.6,2.6,3.8,5.2,7,9.5,13,20,30.]); PM=np.array([.985,1,.985,.95,.88,.76,.66,.56,.52,.55,.68,.9])
def ring(a,z,top=None):
    ca,sa=math.cos(a),math.sin(a); n=7 if z>-3 else 7-4.4*min(1,(-z-3)/6); X=math.copysign(abs(ca)**(2/n),ca)*HALF; Y=.75+math.copysign(abs(sa)**(2/n),sa)*3.3
    if top is not None: return X*top,.75+(Y-.75)*top
    m=float(np.interp(-z,PZ,PM)); x,y=X*m,.75+(Y-.75)*(m if z>-2 else .6+m*.4); k=min(1,max(0,(-z-.15)/1.0))
    if GEO: return x+ca*1.0*k+math.copysign(.35*k,ca),y+sa*.35*k
    p=Vector((x*.30,y*.30,z*.42)); c=noise.cell_vector(p*1.5+Vector((0,0,.4*N(p*2)))); v,_=noise.voronoi(p*1.25); d=(v[1]-v[0]); e=-.28+.18*c.x+.30*noise.fractal(p*.9,1,2,4)-.3*max(0,1-d*5)+.10*noise.fractal(p*5,1,2,5); return x+ca*e*k,y+sa*e*k
def topz(x,y): return 0 if GEO else .05*noise.fractal(Vector((x*.4,y*.5,3)),1,2,5)-.03+.10*max(0,y-2.4)
def rock():
    A=np.linspace(0,2*math.pi,4001); P=np.array([ring(a,0,1.0) for a in A]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; nu=140 if GEO else int(L[-1]/D); ang=np.interp(np.linspace(0,L[-1],nu,endpoint=False),L,A); nt=8 if GEO else int(3.2/D); zs=np.r_[-np.linspace(0,1,34 if GEO else int(15/D))**1.2*15,np.linspace(-15.4,-30,8 if GEO else 60)]; V=[];F=[]
    for j in range(nt):
        for a in ang: x,y=ring(a,0,(j/nt)**.8*.985); V.append((x,y,topz(x,y)))
    for z in zs:
        for a in ang: x,y=ring(a,z); V.append((x,y,z if z<-.16 else topz(x,y)*(1+z/.16)+z*.6))
    for j in range(nt+len(zs)-1):
        for i in range(nu): i2=(i+1)%nu; F.append((j*nu+i,(j+1)*nu+i,(j+1)*nu+i2,j*nu+i2))
    return mesh_obj('rock',V,F,CL)
rock()
def boxm(c,sz,mat=None,rot=0,bev=.02):
    x,y,z=[v/2 for v in sz]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; o=mesh_obj('b',V,F,mat,False); o.location=c; o.rotation_euler=(0,rot,0)
    if not GEO: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2
    return o
# 見はり床：太い柱4本・はり・すきまのある 板
def wood(lie=0):
    m,t,b,o=material('wood'); ob=t.add('ShaderNodeTexCoord').outputs['Object']
    if lie: q_=t.add('ShaderNodeSeparateXYZ',{0:ob}); ob=t.add('ShaderNodeCombineXYZ',{0:q_.outputs[2],1:q_.outputs[1],2:q_.outputs[0]}).outputs[0]  # よこ木は 木目を 横へ
    r=t.add('ShaderNodeObjectInfo').outputs['Random']; g=t.vm('ADD',ob,t.vm('SCALE',(3.1,7.7,1.3),t.m('MULTIPLY',r,9))); c=box(t,g,'weathered_planks/diff.jpg',.42); c=t.mix(1,c,t.ramp(r,[(0,(.50,.44,.38)),(1,(.95,.86,.74))]),'MULTIPLY'); w=t.add('ShaderNodeNewGeometry'); up=t.add('ShaderNodeSeparateXYZ',{0:w.outputs['Normal']}).outputs[2]; k=t.m('MULTIPLY',t.rng(up,.4,.9),t.rng(t.noise(w.outputs['Position'],1.3,8,.65),.52,.66)); t.set(b,'Base Color',t.mix(k,c,(.10,.15,.03))); t.set(b,'Roughness',.8); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',box(t,g,'weathered_planks/disp.jpg',.42,True),t.m('MULTIPLY',k,t.noise(g,40,4,.7))),'Strength':.8,'Distance':.02})); return m
WD=None if GEO else wood(); WL=None if GEO else wood(1); TOP=3.3
if GEO: boxm((0,.35,TOP-.13),(5.15,2.6,.26))
else:
    x=-2.5
    while x<2.42: w=ru(.24,.36); w=min(w,2.52-x); boxm((x+w/2,.35+ru(-.06,.06),TOP-.045+ru(-.008,.006)),(w-.018,2.5+ru(-.1,.15),.09),WD,ru(-.008,.008)); x+=w
for y in(-.75,1.45): boxm((0,y,TOP-.20),(5.3,.20,.22),WL)
for x in(-2.05,2.05):
    boxm((x,.35,TOP-.38),(.20,2.7,.18),WD)
    for y in(-.6,1.3): boxm((x+ru(-.02,.02),y,1.4),(.24,.24,3.1),WD,ru(-.012,.012))
    for y in(-.6,1.3): boxm((x-math.copysign(.42,x),y,TOP-.72),(.12,.12,1.15),WD,-math.copysign(.78,x))
boxm((0,1.3,.95),(4.3,.10,.14),WL,.015)
# 布を つるす 柱（布は ゲームの中で 動かす）
for x in(-9.35,9.35): boxm((x,2.35,1.75),(.17,.17,3.7),WD,ru(-.02,.02)); boxm((x+math.copysign(.28,x),2.35,3.45),(1.0,.10,.10),WD)
if GEO:
    for x0,x1,y,h in((-10.2,-2.9,3.15,7.2),(3.0,10.2,3.2,2.3),(-3.6,3.6,3.3,1.0)): mesh_obj('card',[(x0,y,-.1),(x1,y,-.1),(x1,y,h),(x0,y,h)],[(0,1,2,3)])
else:
    # 岩肌に 本物の岩を うめこむ
    R1=[asset('rock_moss_set_01','rock_moss_set_01_rock0%d'%i,stone=1) for i in range(1,7)]; R2=[asset('rock_moss_set_02','rock_moss_set_02_rock%02d'%i,stone=1) for i in range(7,14)]
    # 石灰岩：大きな岩で 面をつくり、すきまを 小さい岩で うめる。向きは そろえぎみ（たての 割れ目）
    A_=np.linspace(-math.pi*1.02,.02*math.pi,3001)
    def along(z): P_=np.array([ring(a,z) for a in A_[::20]]); L_=np.r_[0,np.cumsum(np.hypot(*np.diff(P_,axis=0).T))]; return lambda u:float(np.interp(u*L_[-1],L_,A_[::20]))
    def lay(rows,cols,z0,dz,k0,k1,out,tall):
        for row in range(rows):
            z=z0-row*dz; al=along(z)
            for c_ in range(cols):
                a=al(min(1,max(0,(c_+.5*(row%2)+ru(-.3,.3))/(cols-1)))); zz=z+ru(-.35,.35); x,y=ring(a,zz); k=ru(k0,k1)*(.62 if zz>-1.2 else 1); nx,ny=ring(a+.01,zz)[0]-ring(a-.01,zz)[0],ring(a+.01,zz)[1]-ring(a-.01,zz)[1]; nl=math.hypot(nx,ny) or 1; ca,sa=ny/nl,-nx/nl; put(random.choice(R1),(x-ca*out*k,y-sa*out*k,min(zz,-.45*k*tall-.12)),(k*ru(.8,1.05),k*.85,k*ru(.9,1.3)*tall),ru(-.5,.5)+random.choice((0,math.pi)),ru(-.12,.12),ru(-.14,.14))
    lay(13,19,-.9,1.3,.85,1.35,.50,1.35); lay(24,27,-.4,.66,.36,.70,.22,1.15)
    for i in range(26): x=-3.2+i*.26; put(random.choice(R1),(x,ring(-math.pi/2,-.9)[1]+.28,-.62-.5*(i%3)*.8),ru(.40,.62),ru(0,6.28),ru(-.2,.2))
    for x,y,k in((-8.6,3.1,.55),(-3.6,3.3,.5),(3.7,3.2,.6),(5.2,3.5,.8),(7.9,3.2,.6),(9.0,3.4,.45),(-5.2,3.5,.5),(1.0,3.6,.45)): put(random.choice(R2),(x,y,.05),k,ru(0,6.28))
    # 木：左の奥に 1本
    T1=asset('island_tree_01','island_tree_01_LOD0',tint=(.36,.70,.55)); put(T1,(-6.7,3.4,-.05),1.32,2.2)
    G=[asset('grass_medium_01','grass_medium_01_'+n+'_LOD0') for n in('tiny_d','tiny_e','tiny_f')]
    with bpy.data.libraries.load(os.path.join(PH,'m/grass_medium_01/grass_medium_01.blend')) as (a_,b_): nm=[n for n in a_.objects if n.endswith('LOD0')]
    big=[asset('grass_medium_01',n) for n in nm if 'large' in n or 'mid' in n or 'tall' in n] or G; sml=[asset('grass_medium_01',n) for n in nm if 'tiny' in n or 'small' in n]
    print('草',len(big),len(sml)); dens=1.0 if q!='lo' else .45
    for _ in range(int(26000*dens)):
        x=ru(-9.9,9.9); y=ru(-2.5,3.9); e=N(Vector((x*.35,y*.6,7)))+(.55 if y>2 else .45 if y<-1.6 else .22); 
        if e<ru(-.1,.25): continue
        put(random.choice(big if y>2.1 and random.random()<.6 else sml),(x,y,topz(x,y)-.01),ru(.8,1.6)*(1.5 if y>2.1 else 1.25),ru(0,6.28),ru(-.2,.2))
    for _ in range(int(4200*dens)): x=ru(-9.9,9.9); put(random.choice(big),(x,ring(-math.pi/2,-.2)[1]+ru(-.05,.35),ru(-.22,.0)),ru(1.1,2.3),ru(-.9,.9),ru(.5,1.5))
    FE=[asset('fern_02','fern_02_'+c) for c in'abcd']; SH=[asset('shrub_02','shrub_02_%s_LOD0'%c) for c in'bcd']
    for _ in range(80): x=ru(-9.6,9.6); y=ru(2.5,3.8); put(random.choice(FE),(x,y,.02),ru(.7,1.25),ru(0,6.28))
    for _ in range(210):
        z=-ru(.3,9)**1.0; a=-math.pi/2+ru(-1.7,1.7); x,y=ring(a,z); put(random.choice(FE),(x,y-.05,z),ru(.6,1.2),ru(0,6.28),ru(.4,1.0))
    for x,y,k in((4.6,3.4,1.0),(6.6,3.5,1.25),(8.3,3.6,.9),(-4.3,3.6,.9),(-9.2,3.5,.8),(2.4,3.7,.6)): put(random.choice(SH),(x,y,0),k,ru(0,6.28))
    for x in(-1.9,2.0):
        for n in('wooden_lantern_01','wooden_lantern_01_door','wooden_lantern_01_handle'): pass
CAM=(0,-46,7); TGT=(0,0,-.6); FOV=36
if GEO:
    bpy.ops.object.select_all(action='DESELECT'); ms=[o for o in s.objects if o.type=='MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object; o.data.materials.clear(); bpy.ops.export_scene.gltf(filepath=OUT+'/stage4.glb',export_format='GLB',use_selection=True,export_normals=True,export_materials='NONE',export_draco_mesh_compression_enable=False); print('tris',sum(len(p.vertices)-2 for p in o.data.polygons))
else:
    w,h,spp={'lo':(1024,1024,16),'hi':(4096,4096,128),'mid':(3072,3072,56),'crop':(4096,4096,32)}[q]; setup(s,w,h,spp,True); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=24
    if os.environ.get('SPP'): s.cycles.samples=int(os.environ['SPP'])
    if q=='crop': r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(v) for v in os.environ.get('BOX','.2,.5,.5,.75').split(',')]
    camera(s,CAM,TGT,FOV); s.view_settings.exposure=float(os.environ.get('EXP','.5')); render(s,OUT+f'/stage4_{q}.png')
