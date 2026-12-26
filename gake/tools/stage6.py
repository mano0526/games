# 6つ目のステージ「地の底の大炉」：六角の柱の 上に 立つ 岩の舞台。両はし（|x|>7.5）は 柱の すきまから 溶けた鉄が のぞく（合図と 噴き上がりは ゲームの中で 光らせる）
from forge import *
q=os.environ.get('Q','lo'); s=reset(); world_forge(s,1.0); shaft(s,3.6); random.seed(41); ru=random.uniform; GEO=q=='geo'; N=noise.noise; HALF=10.0; VX=7.5; Y0,Y1=-2.55,3.95
BA=None if GEO else basalt('ba',.42,0,.62); BT=None if GEO else basalt('bt',.42,0,1.15); IR=None if GEO else iron('ir',.55,0,1.25); BR=None if GEO else brick('br',.42,0,1.2)
def boxm(c,sz,mat=None,rz=0,rx=0,ry=0,bev=.02):
    x,y,z=[v/2 for v in sz]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; o=mesh_obj('b',V,F,mat,False); o.location=c; o.rotation_euler=(rx,ry,rz)
    if not GEO: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2
    return o
def low(x,y):
    """柱の 下のはし：まん中（|x|<5.2）は 底まで、外は 折れて 短い"""
    a=abs(x); n=N(Vector((x*.8,y*.8,4)))
    if a<5.0+.5*n: return -30
    k=(a-5.0)/5.0; return -(1.9+7.5*(1-min(1,k))**1.4+2.6*n+1.1*ru(-1,1)+.35*max(0,-y))
if GEO:
    boxm((0,(Y0+Y1)/2,-.5),(HALF*2,Y1-Y0,1.0))
    for a,b,z in((9.6,8.4,-2.0),(8.4,7.0,-3.2),(7.0,5.4,-5.0)):
        boxm((0,(Y0+Y1)/2+.1,(z-1)/2),(a*2,Y1-Y0-.3,-1-z))
    boxm((0,.8,-15.5),(11.0,6.2,30))
else:
    P=.62; R=P/math.sqrt(3)*1.0; HT=[[hexmesh('t%d%d'%(i,k),BT if k==0 else BA,L,R*.965,.030,i*7+k,max(6,int(L*2.2))) for i in range(6)] for k,L in enumerate((1.7,3.2,6.0,30.))]
    HV=[hexmesh('v%d'%i,BT,1.0,R*.80,.05,i+90,5) for i in range(6)]; n=0
    for j in range(-6,8):
        y=.55+j*P*.866
        for i in range(-18,19):
            x=(i+.5*(j&1))*P; a=abs(x)
            if a>HALF-.18+.12*N(Vector((x,y,9))) or y<Y0 or y>Y1: continue
            z=ru(-.035,.0)+(ru(.02,.14) if y>2.6 and random.random()<.5 else 0); lo=low(x,y); vent=a>VX-.05
            if vent: put(random.choice(HV),(x,y,z-.005),1,random.randrange(6)*math.pi/3+math.pi/6,ru(-.03,.03),ru(-.03,.03))
            else: put(random.choice(HT[0]),(x,y,z),1,random.randrange(6)*math.pi/3+math.pi/6,ru(-.008,.008),ru(-.008,.008))
            k=1 if lo>-3.3 else 2 if lo>-6.5 else 3; L=(1.7,3.2,6.0,30.)[k]; 
            if lo>-30: 
                zt=min(-1.0-.0*a,lo+L); put(random.choice(HT[k]),(x+ru(-.02,.02),y,lo+L if lo+L<-.35 else -.35-0*L),1 if not vent else .84,random.randrange(6)*math.pi/3+math.pi/6,ru(-.01,.01),ru(-.01,.01))
            else: put(random.choice(HT[3]),(x+ru(-.02,.02),y+ru(-.05,.0),-.30),1,random.randrange(6)*math.pi/3+math.pi/6)
            n+=1
    # 前に せり出した 折れ柱と、下の方の ずれ
    for _ in range(46): x=ru(-5.4,5.4); y=Y0-ru(.0,.75); z=-ru(1.6,14)-abs(x)*.25; put(random.choice(HT[3]),(x,y,z),ru(.95,1.1),random.randrange(6)*math.pi/3+math.pi/6,ru(-.01,.01),ru(-.01,.01))
    print('柱',n)
    # 柱の すきまの 溶けた鉄（弱く 光る。強くは ゲームの中で）
    ML=molten('ml',1.6,.7,.38)
    for sx in(-1,1):
        mesh_obj('m',[(sx*(VX+.1),Y0+.35,-.16),(sx*(HALF-.45),Y0+.35,-.16),(sx*(HALF-.45),Y1-.3,-.16),(sx*(VX+.1),Y1-.3,-.16)],[(0,1,2,3)],ML,False)
        mesh_obj('m2',[(sx*(VX+.1),Y0+.30,-.16),(sx*(HALF-.45),Y0+.30,-.16),(sx*(HALF-.45),Y0+.30,-1.9),(sx*(VX+.1),Y0+.30,-2.3)],[(0,1,2,3)],ML,False)
        for x in(8.2,9.3): l=bpy.data.lights.new('l','POINT'); l.energy=16; l.color=(1,.30,.07); l.shadow_soft_size=.5; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=(sx*x,1.2,-.10); 
# ---- 奥の 鉄やぐらと、吊り台の 走る はり
TOPB=8.75
def lattice(x,y,z0,z1,w=.46,k=.075):
    for dx in(-1,1):
        for dy in(-1,1): boxm((x+dx*w/2,y+dy*w/2,(z0+z1)/2),(k,k,z1-z0),IR)
    m=int((z1-z0)/w)
    for i in range(m):
        z=z0+(z1-z0)*(i+.5)/m; st=(z1-z0)/m
        for dy in(-1,1): boxm((x,y+dy*w/2,z),(.035,.02,math.hypot(w,st)*.98),IR,0,0,math.atan2(w,st)*(1 if i%2 else -1),.004)
        if i%3==0:
            for dy in(-1,1): boxm((x,y+dy*w/2,z-st/2),(w+k,k*.9,k),IR)
def ibeam(x0,x1,y,z,h=.44,w=.26):
    c=(x0+x1)/2; L=x1-x0; boxm((c,y,z),(L,.05,h),IR); boxm((c,y,z+h/2),(L,w,.05),IR); boxm((c,y,z-h/2),(L,w,.05),IR)
    if not GEO:
        for i in range(int(L/1.1)): boxm((x0+.55+i*1.1,y-.02,z),(.05,w*.8,h-.05),IR)
if GEO:
    for sx in(-1,1): boxm((sx*8.95,3.45,TOPB/2),(.54,.54,TOPB)); boxm((sx*8.95,2.1,TOPB),(.26,2.9,.44))
    boxm((0,.75,TOPB),(18.6,.26,.5))
else:
    for sx in(-1,1):
        lattice(sx*8.95,3.45,-.1,TOPB); boxm((sx*8.95,3.45,.10),(.86,.80,.24),IR); boxm((sx*8.95,2.05,TOPB),(.24,3.1,.40),IR)
        o=boxm((sx*8.95,2.55,TOPB-.85),(.10,.10,2.1),IR); o.rotation_euler=(-.80,0,0)
    ibeam(-9.3,9.3,.75,TOPB)
    # ---- 奥の 道具：金敷・立てかけた 大づち・たがね箱・地金の山・水おけ・さがる鎖
    LM=linkmesh(IR,1.0,.27)
    for x0,x1,dz in((-8.7,-4.4,2.6),(4.6,8.7,2.2),(-4.4,-.4,1.5),(.6,4.6,1.7)):
        m=16; pts=[(x0+(x1-x0)*i/m,3.45,TOPB-.3-dz*(1-(2*i/m-1)**2)) for i in range(m+1)]
        for a_,b_ in zip(pts,pts[1:]): chain(LM,a_,b_,.085)
    for x,z in((-6.6,4.2),(6.9,3.4),(3.4,5.2)): chain(LM,(x,3.5,z),(x+ru(-.05,.05),3.5,TOPB),.10); 
    def prof(pr,L,c,mat,rz=0):
        V=[(x,-L/2,z) for x,z in pr]+[(x,L/2,z) for x,z in pr]; k=len(pr); F=[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]; o=mesh_obj('pf',V,F,mat,False); o.location=c; o.rotation_euler=(0,0,rz); m=o.modifiers.new('b','BEVEL'); m.width=.018; m.segments=3; return o
    prof([(-.26,0),(.26,0),(.24,.10),(.13,.17),(.13,.34),(.30,.44),(.34,.62),(-.78,.62),(-.55,.50),(-.22,.42),(-.13,.34),(-.13,.17),(-.24,.10)],.30,(-3.2,3.25,.62),IR,.18); boxm((-3.2,3.25,.30),(.72,.62,.62),BR)
    bk=asset('wooden_bucket_01','wooden_bucket_01'); put(bk,(-2.25,3.2,.02),1.5,1.1)
    ba=asset('barrel_03','barrel_03'); ba.materials.clear(); ba.materials.append(IR)
    for x,k,rz in((5.15,1,0.4),(5.85,1,2.1)): put(ba,(x,3.35,.02),k,rz)
    sl=asset('sledgehammer_01','sledgehammer_01'); put(sl,(-4.15,3.4,.06),1.25,.3,-.10,.16); put(asset('cross_pein_hammer','cross_pein_hammer'),(-3.05,3.2,1.26),1.4,1.9)
    IG,t,b,o=material('ig'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; t.set(b,'Base Color',t.mix(t.rng(t.noise(g,7,6,.6),.4,.6),(.16,.15,.15),(.10,.055,.035))); t.set(b,'Metallic',.8); t.set(b,'Roughness',.45)
    for lay in range(4):
        for i in range(5-lay):
            for r_ in range(1): boxm((2.0+i*.30+lay*.15,3.25,.10+lay*.155),(.26,.86,.14),IG,ru(-.04,.04),0,0,.03)
    # 奥の ひくい れんがの かべ（ところどころ くずれ）
    for i in range(52):
        x=-8.3+i*.32; h=int(3+2.2*N(Vector((x*.5,2,1)))+1.0*N(Vector((x*2,5,1))))
        if abs(x)<1.2 or 4.6<x<6.4: h=min(h,1)
        for j in range(max(0,h)): boxm((x+.16*(j&1),3.80,.11+j*.215),(.305,.30+ru(-.03,.03),.20),BR,ru(-.03,.03),0,0,.022)
    # 作業の灯：やぐらに 1つずつ
    G_,t,b,o=material('gl'); t.set(b,'Emission Color',(1,.60,.26)); t.set(b,'Emission Strength',14.)
    for sx in(-1,1):
        x=sx*8.3; boxm((sx*8.6,3.45,5.3),(.75,.05,.05),IR); bpy.ops.mesh.primitive_uv_sphere_add(radius=.10,location=(x,3.45,5.0)); bpy.context.object.data.materials.append(G_); bpy.ops.mesh.primitive_cone_add(radius1=.26,radius2=.05,depth=.20,location=(x,3.45,5.17)); bpy.context.object.data.materials.append(IR)
        l=bpy.data.lights.new('l','POINT'); l.energy=90; l.color=(1,.62,.30); l.shadow_soft_size=.10; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=(x,3.35,4.85)
    l=bpy.data.lights.new('u','AREA'); l.size=26; l.energy=4200; l.color=(1,.33,.09); o=bpy.data.objects.new('u',l); s.collection.objects.link(o); o.location=(0,-7,-30); o.rotation_euler=(math.pi-.35,0,0); o.visible_camera=False
if GEO:
    def card(x0,x1,y,z0,z1): mesh_obj('card',[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)])
    card(-10.2,10.2,3.95,-.1,1.6); card(-9.2,9.2,3.5,5.2,8.8); card(-7.6,-5.6,3.5,4,8.8)
CAM=(0,-46,7); TGT=(0,0,-.6); FOV=36
if GEO:
    bpy.ops.object.select_all(action='DESELECT'); ms=[o for o in s.objects if o.type=='MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object; o.data.materials.clear(); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.export_scene.gltf(filepath=OUT+'/stage6.glb',export_format='GLB',use_selection=True,export_normals=True,export_materials='NONE',export_draco_mesh_compression_enable=False); print('tris',sum(len(p.vertices)-2 for p in o.data.polygons))
else:
    w,h,spp={'lo':(1024,1024,24),'hi':(4096,4096,128),'mid':(3072,3072,56),'crop':(4096,4096,40)}[q]; setup(s,w,h,spp,True); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=24
    if os.environ.get('SPP'): s.cycles.samples=int(os.environ['SPP'])
    if q=='crop': r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(v) for v in os.environ.get('BOX','.2,.5,.5,.75').split(',')]
    camera(s,CAM,TGT,FOV); s.view_settings.exposure=float(os.environ.get('EXP','.35')); render(s,OUT+f'/stage6_{q}.png')
