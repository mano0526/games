# 地下の賭場の 部屋を 作る。 W=作業場所 python3 room.py 部屋番号(0 煉瓦の地下室／1 畳の賭場／2 緋の間)
# 間取りは 3つとも 同じ（声の さえぎり方を web/space.js と そろえるため）。素材は Poly Haven（CC0）
import bpy,bmesh,math,random,json,os,sys
from mathutils import Vector,Matrix
W=os.environ['W'];K=int(sys.argv[1]);PH=W+'/ph';R=random.Random(40+K)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;C=sc.collection
def img(p,cs):
    i=bpy.data.images.load(p,check_existing=True);i.colorspace_settings.name=cs;return i
MT={}
# 名前:(写真, 1枚の大きさm, 色, ざらつき倍率, 金属, でこぼこ)
T=dict(brick=('brick_wall_10',2.2,(.62,.50,.44),1,0,1.),brick2=('dark_brick_wall',2.,(.9,.8,.74),1,0,1.),floor=('herringbone_parquet',1.7,(.50,.36,.27),.62,0,.8),planks=('dark_wooden_planks',2.2,(.70,.56,.46),.7,0,.8),wal=('black_walnut_veneer_02',1.1,(.40,.285,.215),.62,0,.5),wal2=('walnut_veneer_02',1.2,(.33,.225,.16),.6,0,.5),rose=('rosewood_veneer1',1.1,(.36,.19,.15),.5,0,.4),lea=('brown_leather',.7,(.42,.26,.18),.75,0,1.),clay=('clay_plaster',2.4,(.46,.40,.31),1,0,1.),tatami=('tatami_mat',1.82,(.80,.74,.55),1,0,1.),velv=('velour_velvet',.9,(.46,.04,.055),1.05,0,.7),wool=('poly_wool_herringbone',.5,(.10,.055,.05),1,0,1.),damask=('quatrefoil_jacquard_fabric',.62,(.40,.05,.06),1,0,1.),marble=('marble_01',1.6,(.62,.56,.52),.35,0,.3),mtile=('marble_tiles',2.,(.55,.50,.47),.5,0,.4),conc=('concrete_wall_008',2.6,(.45,.41,.37),1,0,.8),carpet=('dirty_carpet',1.2,(.30,.06,.06),1,0,1.))
def mat(n):
    if n in MT:return MT[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF']
    if n in T:
        t,s,c,r,me,nb=T[n];p=f'{PH}/t/{t}_';im=N.new('ShaderNodeTexImage');im.image=img(p+('d' if os.path.exists(p+'d.jpg') else 'r')+'.jpg','sRGB')
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;mx.inputs[7].default_value=(*[min(1,v*1.5) for v in c],1);L.new(im.outputs[0],mx.inputs[6]);L.new(mx.outputs[2],b.inputs['Base Color'])
        ri=N.new('ShaderNodeTexImage');ri.image=img(p+'r.jpg','Non-Color');L.new(ri.outputs[0],b.inputs['Roughness']);m['t']=t;m['c']=[v*1.5 for v in c];m['r']=r;m['nb']=nb;m['s']=s
    else:
        c,r,me,em=dict(brass=((.80,.56,.27),.26,1,0),iron=((.055,.05,.047),.5,1,0),steel=((.62,.60,.57),.3,1,0),black=((.012,.011,.010),.4,0,0),ceil=((.085,.072,.062),.9,0,0),amber=((.45,.17,.03),.08,0,0),green=((.03,.10,.045),.08,0,0),clear=((.45,.42,.36),.06,0,0),wine=((.10,.012,.012),.08,0,0),label=((.70,.62,.46),.8,0,0),gold=((.86,.62,.28),.35,1,0),shoji=((1.,.66,.36),.9,0,.62),shoji2=((1.,.55,.24),.9,0,1.5),glow=((1.,.62,.28),.9,0,16.),glow2=((1.,.70,.40),.9,0,7.),cloth=((.62,.55,.44),.95,0,0),scroll=((.62,.55,.44),.95,0,0),ash=((.10,.09,.085),.35,0,0),lat=((.10,.055,.032),.5,0,0),mirror=((.50,.47,.43),.06,1,0))[n]
        b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me;m['c']=list(c);m['r']=r;m['me']=me;m['em']=em
        if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    MT[n]=m;return m
def obj(me,m,g='room'):
    o=bpy.data.objects.new(m,me);me.materials.append(mat(m));C.objects.link(o);o['g']=g;return o
def uvbox(bm,m,axis=None,j=1):
    s=T[m][1] if m in T else 1;u=bm.loops.layers.uv.verify();a,b=R.random()*j,R.random()*j
    for f in bm.faces:
        n=f.normal;k=max(range(3),key=lambda i:abs(n[i]));e=[i for i in range(3) if i!=k]
        if axis is not None and axis!=k:e=[axis,[i for i in e if i!=axis][0]]
        elif k==2:e=[0,1]
        for l in f.loops:p=l.vert.co;l[u].uv=(p[e[0]]/s+a,p[e[1]]/s+b)
def box(m,x0,x1,y0,y1,z0,z1,bv=.004,ax=None,g='room',rot=0,j=1,seg=2):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);S=(x1-x0,y1-y0,z1-z0);c=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
    for v in bm.verts:v.co=Vector((v.co[i]*S[i] for i in range(3)))
    if bv and min(S)>bv*2.5:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bv,segments=seg,affect='EDGES',profile=.5)
    if ax is None:ax=max(range(3),key=lambda i:S[i]) if m in('wal','wal2','rose','planks','lat') else None
    bm.normal_update();uvbox(bm,m,ax,j)
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Matrix.Rotation(rot,4,'Z'),verts=bm.verts);me=bpy.data.meshes.new(m);bm.to_mesh(me);bm.free();o=obj(me,m,g)
    if bv:
        for p in me.polygons:p.use_smooth=True
        with_sharp(me)
    return o
def with_sharp(me,a=40):
    bm=bmesh.new();bm.from_mesh(me)
    for e in bm.edges:
        if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(a):e.smooth=False
    bm.to_mesh(me);bm.free()
def lathe(m,prof,x,y,z,n=28,g='room',s=1):
    bm=bmesh.new();u=bm.loops.layers.uv.verify();rings=[[bm.verts.new((r*s*math.cos(2*math.pi*i/n),r*s*math.sin(2*math.pi*i/n),h*s)) for i in range(n)] for r,h in prof]
    for a in range(len(rings)-1):
        for i in range(n):
            j=(i+1)%n;f=bm.faces.new((rings[a][i],rings[a][j],rings[a+1][j],rings[a+1][i]));f.smooth=True
            for l,(p,q) in zip(f.loops,((i,a),(i+1,a),(i+1,a+1),(i,a+1))):l[u].uv=(p/n,q/len(prof))
    if prof[0][0]>1e-3:bm.faces.new(rings[0][::-1])
    if prof[-1][0]>1e-3:bm.faces.new(rings[-1])
    bmesh.ops.translate(bm,vec=(x,y,z),verts=bm.verts);bm.normal_update();me=bpy.data.meshes.new(m);bm.to_mesh(me);bm.free();with_sharp(me,55);return obj(me,m,g)
PC={}
def ph(n,x,y,z=0,rot=0,s=1,g='prop',tint=None,only=None):
    if n not in PC:
        b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{PH}/{n}/{n}.gltf');new=[o for o in bpy.data.objects if o not in b];ms=[o for o in new if o.type=='MESH']
        for o in ms:o.data.transform(o.matrix_world)
        L=[o.data for o in ms];nm=[o.name for o in ms]
        for o in new:bpy.data.objects.remove(o)
        PC[n]=list(zip(nm,L))
        for _,me in PC[n]:
            for m in me.materials:
                if m and not m.name.startswith('ph_'):m.name='ph_'+m.name
    out=[]
    for i,(q,me) in enumerate(PC[n]):
        if only is not None and i not in only:continue
        d=me.copy()
        o=bpy.data.objects.new('ph_'+q,d);C.objects.link(o);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4);o['g']=g;out.append(o)
    return out
LI=[]
def light(x,y,z,p,col,size=.08,kind='POINT',to=None,sx=None,rt=1):
    d=bpy.data.lights.new('L',kind);d.energy=p;d.color=col
    if kind=='AREA':d.shape='RECTANGLE';d.size=sx;d.size_y=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new('L',d);C.objects.link(o);o.location=(x,y,z)
    if to:o.rotation_euler=(Vector(to)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler()
    if rt:LI.append([x,z,-y,p,*col])
WARM=(1.,.58,.28);H=3.05
WL=['brick','clay','damask'][K];LOW=['wal','lat','rose'][K];WD=['wal','wal2','rose'][K];FL=['floor','planks','mtile'][K]
# ---- 床・天井
box(FL,-3.75,3.75,-3.75,4.05,-.05,0,0);box(['floor','tatami','carpet'][K],-6.6,-3.6,-1.4,2.8,-.05,.0 if K!=1 else .012,0)
box('ceil' if K!=1 else 'wal2',-6.6,3.75,-3.75,4.05,H,H+.05,0)
for i in range(5):
    y=-2.9+i*1.55;box(WD,-3.7,3.7,y-.09,y+.09,H-.20,H,.012)
if K==0:
    for y,r in((-.55,.055),(-.38,.03),(2.0,.045)):
        o=lathe('iron',[(r,0),(r,7.3)],0,0,0,16);o.matrix_world=Matrix.Translation((-3.65,y,H-.32))@Matrix.Rotation(math.pi/2,4,'Y')
        for i in range(6):q=lathe('iron',[(r*1.35,0),(r*1.35,.05)],0,0,0,16);q.matrix_world=Matrix.Translation((-3.3+i*1.25,y,H-.32))@Matrix.Rotation(math.pi/2,4,'Y')
# ---- 壁：腰板＋上の壁。d＝中を向く方向
def wall(a,b,fix,horiz,inn,holes=()):
    seg=[];p=a
    for h0,h1 in sorted(holes):seg.append((p,h0,0));p=h1
    seg.append((p,b,0))
    def bx(m,s,e,d0,d1,z0,z1,bv=.004,ax=None):
        lo,hi=sorted((fix+inn*d0,fix+inn*d1))
        return box(m,s,e,lo,hi,z0,z1,bv,ax) if horiz else box(m,lo,hi,s,e,z0,z1,bv,ax)
    for s,e,_ in seg:
        bx(WL,s,e,-.10,0,1.02 if K!=2 else .92,H,0);h=1.0 if K!=2 else .9
        if K==1: # 和：細い 縦格子の 腰
            bx('clay',s,e,-.10,-.012,0,h+.05,0);n=int((e-s)/.085)
            for i in range(n+1):q=s+(e-s)*i/n;bx('lat',max(s,q-.013),min(e,q+.013),-.012,.016,.10,h-.03,.003,2)
            bx('wal2',s,e,-.02,.032,h-.04,h+.05,.006);bx('wal2',s,e,-.02,.03,0,.11,.006)
        else:
            bx(WD,s,e,-.10,-.014,0,h,0,2);n=max(1,round((e-s)/.62));w=(e-s)/n
            bx(WD,s,e,-.02,.028,0,.15,.007);bx(WD,s,e,-.02,.016,h-.13,h-.03,.004);bx(WD,s,e,-.03,.045,h-.03,h+.025,.009)
            for i in range(n+1):q=s+w*i;bx(WD,max(s,q-.05),min(e,q+.05),-.02,.012,.14,h-.1,.004,2)
            for i in range(n):
                q=s+w*i;bx(LOW,q+.085,q+w-.085,-.02,.007,.19,h-.17,.014,2)
        bx(WD,s,e,-.02,.05,H-.13,H,.012);bx(WD,s,e,-.02,.022,H-.19,H-.13,.006)
    for h0,h1 in holes:
        bx(WL,h0,h1,-.10,0,2.12,H,0);bx(WD,h0,h1,-.02,.05,H-.13,H,.012)
        for q in(h0,h1):
            bx(WD,q-.07,q+.07,-.17,.035,0,2.1,.008,2)
        bx(WD,h0-.09,h1+.09,-.17,.045,2.08,2.22,.01)
wall(-3.7,3.7,4.0,1,-1);wall(-3.7,3.7,-3.7,1,1);wall(-3.7,4.0,3.7,0,-1);wall(-3.7,4.0,-3.62,0,1,[(.55,1.55)])
# 個室
wall(-1.35,2.75,-3.80,0,-1,[(.55,1.55)]);wall(-1.35,2.75,-6.5,0,1);wall(-6.5,-3.8,2.75,1,-1);wall(-6.5,-3.8,-1.35,1,1)
# ---- 酒場カウンターと 棚（奥の壁の 右がわ）
def bottle(x,y,z,k=None,s=1.):
    k=R.randrange(6) if k is None else k;m=R.choice(['amber','amber','green','clear','wine','amber'])
    P=[[(.036,0),(.038,.01),(.038,.17),(.030,.20),(.013,.225),(.012,.285),(.015,.287),(.015,.30)],[(.045,0),(.047,.012),(.047,.12),(.040,.145),(.014,.165),(.013,.21),(.019,.212),(.019,.24)],[(.033,0),(.035,.01),(.035,.20),(.026,.235),(.013,.26),(.013,.30),(.0145,.30),(.0145,.325)],[(.040,0),(.050,.02),(.052,.06),(.040,.11),(.017,.14),(.014,.19),(.021,.192),(.021,.225)],[(.031,0),(.032,.01),(.030,.18),(.022,.21),(.012,.235),(.012,.26),(.016,.262),(.016,.29)],[(.042,0),(.044,.01),(.038,.09),(.042,.17),(.016,.20),(.014,.25),(.02,.252),(.02,.275)]][k]
    lathe(m,P,x,y,z,14,'bot',s);r=max(p[0] for p in P)*s+.0006;h=P[2][1]*s
    if k!=3:
        n=9;a=-math.pi/2+R.uniform(-.5,.5);bm=bmesh.new();u=bm.loops.layers.uv.verify();h0,h1=z+h*.22,z+h*.80;V=[[bm.verts.new((x+r*math.cos(a+(i/(n-1)-.5)*1.9),y+r*math.sin(a+(i/(n-1)-.5)*1.9),q)) for i in range(n)] for q in(h0,h1)]
        for i in range(n-1):
            f=bm.faces.new((V[0][i],V[0][i+1],V[1][i+1],V[1][i]));f.smooth=True
            for l in f.loops:l[u].uv=(0,0)
        me=bpy.data.meshes.new('label');bm.to_mesh(me);bm.free();obj(me,'label','bot')
    lathe(R.choice(['brass','black','wine']),[(P[-1][0]*s*1.05,0),(P[-1][0]*s*1.05,.022)],x,y,z+P[-1][1]*s,10,'bot')
bx0,bx1=.35,3.45
def shelf(x0,x1,lv,yb,dep=.24):
    box(WD,x0-.05,x0,yb-dep-.02,yb,.0,2.62,.006,2);box(WD,x1,x1+.05,yb-dep-.02,yb,0,2.62,.006,2);mid=(x0+x1)/2;box(WD,mid-.025,mid+.025,yb-dep-.01,yb,.95,2.58,.005,2)
    box('mirror',x0,x1,yb-.012,yb-.004,1.0,2.5,0);box(WD,x0-.10,x1+.10,yb-dep-.07,yb,2.58,2.70,.014);box(WD,x0,x1,yb-dep-.16,yb,0,.95,.01)
    for z in lv:
        box(WD,x0,x1,yb-dep,yb,z-.028,z,.004);box('glow2',x0+.03,x1-.03,yb-.035,yb-.02,z-.038,z-.029,0)
        for a,b in((x0+.05,mid-.06),(mid+.06,x1-.05)):
            q=a+.03
            while q<b-.02:
                if R.random()<.86:bottle(q,yb-dep*.56+R.uniform(-.035,.045),z,s=R.uniform(.92,1.08))
                q+=R.uniform(.088,.13)
if K!=1:
    shelf(bx0,bx1,(1.02,1.50,1.98),3.97)
    for a in range(6):
        light(bx0+.3+a*.5,3.80,1.93,1.7,WARM,.03,rt=0);light(bx0+.3+a*.5,3.80,1.45,1.5,WARM,.03,rt=0);light(bx0+.3+a*.5,3.82,2.5,2.0,WARM,.03,rt=0)
    LI.append([1.9,1.8,-3.6,18,*WARM])
    top='rose' if K==0 else 'marble';yb=2.72
    box(top,bx0-.15,bx1+.2,yb-.30,yb+.30,1.06,1.115,.014,0);box(WD,bx0,bx1+.2,yb-.17,yb+.24,0,1.06,.004,2)
    n=6;w=(bx1-bx0+.2)/n
    for i in range(n):box(LOW,bx0+w*i+.05,bx0+w*(i+1)-.05,yb-.195,yb-.16,.22,.94,.014,2)
    box(WD,bx0-.02,bx1+.2,yb-.22,yb-.16,0,.16,.008)
    o=lathe('brass',[(.022,0),(.022,bx1-bx0+.1)],0,0,0,16);o.matrix_world=Matrix.Translation((bx0,yb-.34,.20))@Matrix.Rotation(math.pi/2,4,'Y')
    for i in range(3):ph('bar_chair_round_01',bx0+.45+i*.98,yb-.62,0,R.uniform(-.6,.6))
    for x,y in((1.0,2.75),(2.75,2.66)):
        for q in range(3):lathe('clear',[(.030,0),(.032,.004),(.036,.085),(.033,.085),(.030,.01)],x+q*.085,y+R.uniform(-.04,.04),1.115,18,'bot')
    bottle(1.42,2.70,1.115,0);bottle(3.1,2.75,1.115,2)
else:
    # 和：障子の 光る壁と 床の間
    x0,x1=.35,3.4;box('shoji',x0,x1,3.955,3.965,1.12,2.62,0)
    for i in range(11):q=x0+(x1-x0)*i/10;w=.022 if i%5==0 else .009;box('wal2',q-w,q+w,3.92,3.955,1.1,2.64,.002,2)
    for i in range(7):z=1.12+1.5*i/6;box('wal2',x0,x1,3.925,3.95,z-.008,z+.008,.002,0)
    box('wal2',x0-.08,x1+.08,3.88,3.99,2.62,2.74,.01);box('wal2',x0-.08,x1+.08,3.86,3.99,1.04,1.12,.01)
    light(1.9,3.7,1.9,30,(1.,.62,.33),1.2,'AREA',(1.9,0,1.0),3.0)
    ph('chinese_console_table',1.75,3.62,0,0);ph('antique_ceramic_vase_01',1.2,3.62,.66,0,.85);ph('tea_set_01',1.95,3.6,.66,0,.9);ph('ceramic_vase_03',2.45,3.6,.66)
    for i in range(3):bottle(2.9+i*.12,3.5,0,1,2.)
# ---- 奥の壁の 左がわ
if K==0:
    for i,(x,y) in enumerate(((-3.1,3.45),(-2.35,3.5))):ph('wine_barrel_01',x,y,0,i*1.3,1)
    ph('wine_barrel_01',-2.7,3.55,.875,.4,1);ph('fancy_picture_frame_01',-.45,3.97,1.65,0,1.1);ph('dartboard',-1.9,3.96,1.72)
elif K==1:
    ph('chinese_cabinet',-2.6,3.62,0,0,.92)
    for a in [('ceramic_vase_03',-2.85,1.32),('brass_vase_03',-2.35,1.32),('antique_ceramic_vase_01',-2.55,1.86),('tea_set_01',-2.6,1.05)]:ph(a[0],a[1],3.62,a[2],0,.6 if a[0]!='tea_set_01' else .5)
    for x,y,z,s_ in((-1.55,1.7,2.35,1.25),(1.55,1.9,2.4,1.1),(2.75,.6,2.35,1.25)):
        lathe('iron',[(.006,0),(.006,.6)],x,y,z+.1,6);lathe('shoji2',[(.02,-.30*s_),(.12*s_,-.29*s_),(.165*s_,-.17*s_),(.175*s_,-.04*s_),(.15*s_,.07*s_),(.03,.10*s_)],x,y,z,26,'glow');[lathe('lat',[(.12*s_,q),(.125*s_,q+.02*s_),(.10*s_,q+.03*s_)],x,y,z,24) for q in(-.31*s_,.075*s_)];light(x,y,z-.5*s_,7,WARM,.12)
    ph('wooden_lantern_01',-1.35,3.55,0,.3,1.5);ph('potted_plant_04',-.75,3.6,0,0,3.0)
    box('scroll',-1.0,-.4,3.955,3.965,1.25,2.45,0);box('lat',-1.05,-.35,3.93,3.97,2.45,2.49,.004);box('lat',-1.05,-.35,3.93,3.97,1.21,1.25,.004)
else:
    ph('GothicCabinet_01',-2.45,3.42,0,0,.98);ph('marble_bust_01',-.75,3.6,1.02,0,1.15);lathe('marble',[(.19,0),(.19,.06),(.15,.09),(.14,.90),(.18,.96),(.18,1.02)],-.75,3.6,0,28);ph('fancy_picture_frame_02',-.75,3.98,2.05,0,.9) if 0 else None
# ---- 左右の壁
if K==0:
    ph('vintage_grandfather_clock_01',3.36,.2,0,-math.pi/2,.95);ph('fancy_picture_frame_02',3.68,-1.5,1.5,-math.pi/2,1.0);ph('fancy_picture_frame_01',3.67,1.5,1.7,-math.pi/2,1.2);ph('wooden_crate_01',-3.2,2.55,0,.2);ph('fancy_picture_frame_01',-3.58,-.6,1.7,math.pi/2,1.2)
elif K==1:
    ph('chinese_cabinet',3.38,.3,0,-math.pi/2,.8);ph('fancy_picture_frame_01',3.67,-1.6,1.7,-math.pi/2,1.3);ph('brass_vase_01',3.35,1.9,0,0,1.1);ph('fancy_picture_frame_01',-3.58,-.6,1.7,math.pi/2,1.2)
else:
    ph('vintage_grandfather_clock_01',3.36,.2,0,-math.pi/2,.95);ph('fancy_picture_frame_02',3.68,-1.5,1.6,-math.pi/2,1.1);ph('fancy_picture_frame_02',3.68,1.7,1.6,-math.pi/2,1.1);ph('fancy_picture_frame_02',-3.6,-.7,1.6,math.pi/2,1.1);ph('brass_candleholders',-3.0,2.6,0,.6,1.1) if 0 else None
# 緋の間の 重い 幕
def curtain(x0,x1,y,z0,z1,m='velv',n=90,fold=9):
    bm=bmesh.new();u=bm.loops.layers.uv.verify();rows=14;V=[]
    for j in range(rows+1):
        t=j/rows;V.append([bm.verts.new((x0+(x1-x0)*i/n,y-.05-(.045*(1-.25*t))*math.sin(i/n*fold*2*math.pi+.5*math.sin(i*.37)+.12*math.sin(t*5))-.018*math.sin(i*.9+t*2),z0+(z1-z0)*t)) for i in range(n+1)])
    for j in range(rows):
        for i in range(n):
            f=bm.faces.new((V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]));f.smooth=True
            for l in f.loops:p=l.vert.co;l[u].uv=((p.x*1.5)/.9,p.z/.9)
    me=bpy.data.meshes.new(m);bm.to_mesh(me);bm.free();obj(me,m)
if K==2:
    curtain(-3.65,-3.15,3.93,0,2.95,fold=3,n=40);curtain(-1.85,-1.2,3.93,0,2.95,fold=4,n=44);curtain(-.35,.22,3.93,0,2.95,fold=4,n=40);o=lathe('brass',[(.018,0),(.018,3.9)],0,0,0,14);o.matrix_world=Matrix.Translation((-3.65,3.88,2.97))@Matrix.Rotation(math.pi/2,4,'Y')
# ---- 手前の くつろぐ場所
ph(['Sofa_01','sofa_03','sofa_03'][K],1.6,-3.0,0,math.pi,1.05 if K==0 else .85);ph(['modern_arm_chair_01','chinese_armchair','ArmChair_01'][K],-.5,-2.95,0,math.pi-.5);ph('side_table_01',.45,-3.1,0,.1);ph('book_encyclopedia_set_01',.45,-3.1,.55,.3,.7);ph('potted_plant_01',3.15,-3.1,0,1,1.0)
# 個室
ph(['sofa_03','sofa_03','Sofa_01'][K],-5.2,2.25,0,0,.8 if K<2 else 1.05);ph('side_table_tall_01',-6.1,-.9,0,0);ph('mantel_clock_01',-6.1,-.9,.76,.4);ph(['ArmChair_01','chinese_armchair','GreenChair_01'][K],-5.9,.5,0,math.pi/2+.3);ph('fancy_picture_frame_01',-5.1,2.72,1.7,0,1.3);ph('brass_vase_03',-4.2,2.45,0,0,2)
light(-5.2,.7,2.35,30,WARM,.12);lathe('glow',[(.07,0),(.085,.05),(.07,.11)],-5.2,.7,2.33,18,'glow');lathe('iron',[(.012,0),(.012,.6)],-5.2,.7,2.44,8);lathe('black' if K!=1 else 'cloth',[(.21,0),(.20,.012),(.06,.17),(.02,.19),(.02,.185),(.055,.165),(.195,.008)],-5.2,.7,2.34,32)
# ---- 壁の灯り
def sconce(x,y,z,nx,ny,p=13):
    a=math.atan2(ny,nx);lathe('brass',[(.045,0),(.05,.008),(.03,.02)],0,0,0,20).matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y')
    o=lathe('brass',[(.009,0),(.009,.12)],0,0,0,10);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y');cx,cy=x+nx*.12,y+ny*.12
    lathe('brass',[(.03,-.05),(.034,-.045),(.02,-.02)],cx,cy,z,18);lathe('glow',[(.022,-.03),(.033,.0),(.033,.05),(.018,.09)],cx,cy,z,16,'glow')
    lathe('cloth' if K!=0 else 'iron',[(.085,-.045),(.052,.12),(.050,.12),(.083,-.045)],cx,cy,z+.01,26);light(x+nx*.15,y+ny*.15,z+.15,p*.65,WARM,.05);light(x+nx*.15,y+ny*.15,z-.08,p*.5,WARM,.05,rt=0)
for a in((-1.62 if K==0 else -1.5,4.0,1.95,0,-1),(-.02 if K!=2 else -.45,4.0,1.98,0,-1),(3.7,1.0 if K!=1 else 1.15,1.95,-1,0),(3.7,-.62,1.95,-1,0),(-3.62,2.35,1.95,1,0),(-3.62,-1.6,1.95,1,0),(-1.6,-3.7,1.95,0,1),(2.6,-3.7,2.0,0,1)):sconce(*a)
light(-.2,-1.9,2.7,7,(1.,.66,.40),.4)
# 吊り灯（卓の上）。影は 遊ぶ側で その場で 出すので、焼く時は はね返りだけ
PEN=dict(x=0,y=0,z=1.98)
json.dump(dict(k=K,L=[[round(v,3) for v in l] for l in LI],H=H,em={n:[round(v*m['em'],3) for v in m['c']] for n,m in MT.items() if m.get('em')},mt={n:[list(m['c']),m['r'],m['me']] for n,m in MT.items() if 'me' in m.keys()}),open(f'{W}/room{K}.json','w'))
if not os.environ.get('JS'):bpy.ops.wm.save_as_mainfile(filepath=f'{W}/room{K}.blend')
print(K,'物',len(bpy.data.objects),'面',sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
