# 5つ目のステージ「紅葉の懸け舞台」：崖から 張り出した 組み木の舞台。両はし（|x|>7.2）の はね床は ゲームの中で 動かすので ここには 描かない
from autumn import *
q=os.environ.get('Q','lo'); s=reset(); world_eve(s,.95); esun(s,5.6); random.seed(23); ru=random.uniform; GEO=q=='geo'; N=noise.noise; FX=7.2; Y0,Y1=-2.55,3.9
MV=None if GEO else cedar('v'); MH=None if GEO else cedar('h',1); MP=None if GEO else cedar('p',2,1.12,.42)
def boxm(c,sz,mat=None,rot=0,bev=.02,ry=0):
    x,y,z=[v/2 for v in sz]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; o=mesh_obj('b',V,F,mat,False); o.location=c; o.rotation_euler=(ry,rot,0)
    if not GEO: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2
    return o
def post(x,y,z0,z1,r,mat=None):
    if GEO: return boxm((x,y,(z0+z1)/2),(r*2.1,r*2.1,z1-z0))
    n=20; nz=max(2,int((z1-z0)/.5)); V=[]; F=[]; sd=x*3+y
    for j in range(nz+1):
        z=z0+(z1-z0)*j/nz
        for i in range(n): a=2*math.pi*i/n; k=r*(1+.035*N(Vector((math.cos(a)*1.3+sd,math.sin(a)*1.3,z*.5)))); V.append((k*math.cos(a),k*math.sin(a),z))
    for j in range(nz):
        for i in range(n): i2=(i+1)%n; F.append((j*n+i,j*n+i2,(j+1)*n+i2,(j+1)*n+i))
    F.append(tuple(nz*n+i for i in range(n))); o=mesh_obj('post',V,F,mat or MV); o.location=(x,y,0); return o
# ---- 床：手前から 奥へ のびる板
if GEO: boxm((0,(Y0+Y1)/2,-.10),(FX*2,Y1-Y0,.20))
else:
    x=-FX
    while x<FX-.05: w=min(ru(.26,.36),FX-x); boxm((x+w/2,(Y0+Y1)/2+ru(-.03,.03),-.05+ru(-.010,.0)),(w-.012,Y1-Y0+ru(-.04,.08),.10),MP,ru(-.004,.004),.012); x+=w
# 大引き（奥へ）と 根太の はな・けた（よこ）
for i in range(13): x=-6.9+i*1.15; boxm((x,(Y0+Y1)/2-.10,-.26),(.17,Y1-Y0+.35,.30),MH if GEO else MP,0,.02)
for y in(-1.95,.9,3.5): boxm((0,y,-.60),(FX*2+.5,.30,.38),MH)
# 柱と 貫：釘を つかわない 組み木
XS=(-5.0,-1.7,1.7,5.0); YS=(-1.95,.9,3.5)
for x in XS:
    for y in YS: post(x,y,-30,-.42,.27 if y<0 else .25)
for i,z in enumerate((-2.5,-5.0,-7.6,-10.3,-13.2,-16.4)):
    for y in YS: boxm((0,y,z),(11.6,.13,.42),MH,0,.02)
    for x in XS: boxm((x,.8,z+.44),(.13,7.0,.40),MP,0,.02)
    if not GEO:
        for x in XS:  # くさび
            for sx in(-1,1): boxm((x+sx*.34,-1.95,z+.27),(.18,.20,.07),MH,ru(-.1,.1)*1.0,.01)
# 張り出しを ささえる 斜めの つっぱり
for sx in(-1,1):
    for y in(-1.95,.9,3.5): boxm((sx*6.05,y,-1.75),(.20,.20,2.95),MV,sx*.80)
# ---- 物見の棚（足場）：左右と まん中の 高い所
def shelf(cx,top,w):
    n=max(6,int(w/.34)); ww=w/n
    if GEO: boxm((cx,.35,top-.11),(w,2.3,.22))
    else:
        for i in range(n): boxm((cx-w/2+ww*(i+.5),.35+ru(-.04,.04),top-.045),(ww-.012,2.3+ru(-.03,.06),.09),MP,ru(-.004,.004),.012)
    for y in(-.62,1.32): boxm((cx,y,top-.22),(w+.36,.17,.24),MH)
    for x in(-.36,.36): boxm((cx+w*x,.35,top-.44),(.17,2.45,.20),MP)
for cx,top,w in((-4.7,2.9,3.4),(4.7,2.9,3.4),(0,5.7,3.6)):
    shelf(cx,top,w); px=w*.36
    for x in(-px,px):  # 柱は どれも 闘士より 奥（手前に 置くと 闘士を かくす）
        post(cx+x,.95,-.02,top-.3,.125); post(cx+x,1.75,-.02,top-.3,.105); boxm((cx+x-math.copysign(.40,x),.95,top-.80),(.11,.11,1.05),MV,-math.copysign(.78,x))
        a=math.radians(40); o=boxm((cx+x,.36,top-.86),(.11,.11,1.30),MV); o.rotation_euler=(a,0,0)  # 前へ のびる 腕木
    for z in((1.0,) if top<4 else (1.35,3.6)): boxm((cx,.95,z),(w*.94,.09,.17),MH)
# ---- 奥の 高欄（手すり）
for i in range(9):
    x=-FX+.12+i*(FX*2-.24)/8; boxm((x,3.72,.56),(.17,.17,1.16),MV)
    if not GEO:
        m=bpy.data.materials.get('cu')
        if not m: m,t,b,o=material('cu'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; k=t.rng(t.noise(g,9,6,.7),.42,.6); t.set(b,'Base Color',t.mix(k,(.30,.17,.08),(.12,.26,.20))); t.set(b,'Metallic',.75); t.set(b,'Roughness',.46)
        V=[];F=[]; pr=[(.0,.11),(.05,.115),(.07,.09),(.10,.075),(.14,.105),(.20,.115),(.26,.085),(.31,.035),(.35,.0)]
        for h,r in pr:
            for j in range(16): a=j*math.pi/8; V.append((r*math.cos(a),r*math.sin(a),h))
        for h in range(len(pr)-1):
            for j in range(16): F.append((h*16+j,h*16+(j+1)%16,h*16+16+(j+1)%16,h*16+16+j))
        o=mesh_obj('gb',V,F,m); o.location=(x,3.72,1.13)
for z,h in((1.0,.12),(.62,.09),(.16,.10)): boxm((0,3.72,z),(FX*2+.3,.11,h),MH)
# はね床を 巻き上げる 滑車の 柱
for sx in(-1,1):
    post(sx*6.95,3.72,-.1,1.85,.12); boxm((sx*7.12,3.72,1.74),(.75,.14,.16),MH)
    if not GEO: boxm((sx*7.36,3.72,1.52),(.10,.10,.30),MV,0,.02)
LT=((-1.0,5.22),(1.0,5.22),(-5.7,2.42),(-3.7,2.42),(3.7,2.42),(5.7,2.42))
if GEO:
    for x,z in LT: boxm((x,.62,z-.18),(.34,.34,.54))
    def card(x0,x1,y,z0,z1): mesh_obj('card',[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)])
    card(-7.6,7.6,3.95,-.1,1.7); card(-17.2,17.2,7.2,-20,1.5)
else:
    # ---- 紅葉の海：崖の下から せり上がる 木々。闘士の 後ろ（左右の 外）は 低く、遠い はしだけ 高く
    L=leafmesh(); TA=maple(asset('island_tree_01','island_tree_01_LOD0')); TB=maple(asset('tree_small_02','tree_small_02_LOD0'),.03)
    def top(x,y): a=abs(x); return -6.9-(.5 if x>0 else 0)-max(0,a-7)*.22-max(0,a-11.2)**2*1.0+.30*(y-5)+1.0*N(Vector((x*.4,y*.4,5)))  # 絵の はし（|x|=16.9）までに 消える 小山
    bb=lambda me:max(v.co.z for v in me.vertices); HB=bb(TB); HA=bb(TA); print('木の高さ',HA,HB); n=0
    for row in range(7):
        y=5.2+row*1.7; x=-14.4+ru(0,1.5)
        while x<14.4:
            me=TB if row<3 or random.random()<.6 else TA; h=HB if me is TB else HA; k=ru(1.25,1.9); drop=ru(0,1.2)
            put(me,(x,y+ru(-.6,.6),top(x,y)-h*k-drop),k,ru(0,6.28),ru(-.12,.12),ru(-.12,.12)); n+=1; x+=ru(2.0,3.2)
        for d in (5.5,10.5):  # 下の だん
            x=-12+ru(0,2)
            while x<12: me=TB; k=ru(1.4,2.0); put(me,(x,y+ru(-.6,.6),top(x*.6,y)-d-HB*k),k,ru(0,6.28)); n+=1; x+=ru(2.6,3.8)
    put(TB,(-11.6,6.4,-.4-HB*1.25),1.25,2.1); put(TB,(-9.6,7.2,-2.6-HB*1.2),1.2,.6); put(TB,(11.4,6.6,-2.4-HB*1.2),1.2,4.0)
    print('木',n)
    # ---- 落ち葉：床の 奥と 手前の ふち・棚・崖に たまる
    D=1.0 if q!='lo' else .5
    for i in range(int(3600*D)):
        x=ru(-FX,FX); y=ru(Y0+.05,3.75); e=(y-1.4)/2.4 if y>1.4 else (-1.6-y)*.6 if y<-1.6 else -.35
        if N(Vector((x*.5,y*.8,3)))+e<ru(-.05,.55): continue
        put(random.choice(L),(x,y,ru(.006,.03)),ru(.045,.085),ru(0,6.28),ru(-.35,.35),ru(-.35,.35))
    for cx,top,w in((-4.7,2.9,3.4),(4.7,2.9,3.4),(0,5.7,3.6)):
        for i in range(int(90*D)): put(random.choice(L),(cx+ru(-.48,.48)*w,ru(-.7,1.4),top+.012),ru(.045,.08),ru(0,6.28),ru(-.3,.3),ru(-.3,.3))
    # ---- 紙の ちょうちん：棚の けたに
    pm,t,b,o=material('paper'); z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeTexCoord').outputs['Object']}).outputs[2]; rib=t.m('POWER',t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',z,62))),.4); c=t.mix(rib,(.55,.16,.03),(1,.56,.22)); t.set(b,'Base Color',c); t.set(b,'Emission Color',c); t.set(b,'Emission Strength',t.m('MULTIPLY',t.rng(t.m('ABSOLUTE',z),.24,.0),1.15)); t.set(b,'Roughness',.8); bk,t,b,o=material('bk'); t.set(b,'Base Color',(.02,.016,.014)); t.set(b,'Roughness',.5)
    for x,z in LT:
        V=[];F=[]
        for j in range(17):
            f=j/16; zz=-.24+.48*f; r=.17*math.sqrt(max(.18,1-(2*f-1)**2*.82))
            for i in range(24): a=i*math.pi/12; V.append((r*math.cos(a),r*math.sin(a),zz))
        for j in range(16):
            for i in range(24): F.append((j*24+i,j*24+(i+1)%24,(j+1)*24+(i+1)%24,(j+1)*24+i))
        o=mesh_obj('cho',V,F,pm); o.location=(x,.62,z-.18); boxm((x,.62,z+.08),(.16,.16,.05),bk,0,.01); boxm((x,.62,z-.44),(.16,.16,.05),bk,0,.01); boxm((x,.62,z+.20),(.012,.012,.22),bk,0,.001)
        l=bpy.data.lights.new('l','POINT'); l.energy=7; l.color=(1,.55,.22); l.shadow_soft_size=.16; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=(x,.30,z-.2)
CAM=(0,-46,7); TGT=(0,0,-.6); FOV=36
if GEO:
    bpy.ops.object.select_all(action='DESELECT'); ms=[o for o in s.objects if o.type=='MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object; o.data.materials.clear(); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.export_scene.gltf(filepath=OUT+'/stage5.glb',export_format='GLB',use_selection=True,export_normals=True,export_materials='NONE',export_draco_mesh_compression_enable=False); print('tris',sum(len(p.vertices)-2 for p in o.data.polygons))
else:
    w,h,spp={'lo':(1024,1024,16),'hi':(4096,4096,128),'mid':(3072,3072,56),'crop':(4096,4096,32)}[q]; setup(s,w,h,spp,True); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=24
    if os.environ.get('SPP'): s.cycles.samples=int(os.environ['SPP'])
    if q=='crop': r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(v) for v in os.environ.get('BOX','.2,.5,.5,.75').split(',')]
    camera(s,CAM,TGT,FOV); s.view_settings.exposure=float(os.environ.get('EXP','.35')); render(s,OUT+f'/stage5_{q}.png')
