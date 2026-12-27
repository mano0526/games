# 三ノ層「月の鐘楼」：塔の てっぺん。吹きぬけの アーチの むこうに 月夜の雲
from kit import *
V=os.environ.get('V','')
ST=mat('medieval_blocks_05',2.2,(.62,.60,.76),moss=.0,per=.28);FG=mat('concrete_wall_008',1.7,(.42,.42,.54),disp=.03,rough=.5,per=.34);WD=mat('brown_planks_05',1.6,(.55,.46,.46),disp=.02,rough=.85,gain=.8);DK=mat('medieval_wood',1.1,(.42,.34,.34),disp=.03);IR=mat('rusty_metal_02',.6,(.36,.35,.40),gain=.8)
BZ=mat('rusty_metal_02',1.3,(.60,.46,.26),disp=.02,rough=.75,gain=1.1);BZ.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.75
GD=mat('rusty_metal_02',.8,(.80,.56,.26),disp=.012,rough=.6,gain=1.2);GD.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.85
RP=flat('rope',(.30,.22,.14),.9)
def lathe(P,m,loc,n=72,rot=(0,0,0)):
    v=[];f=[]
    for r,z in P:
        for k in range(n):a=k/n*6.28319;v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(len(P)-1):
        for k in range(n):f.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    o=obj('lathe',v,f,m,loc);o.rotation_euler=rot
    for p in o.data.polygons:p.use_smooth=True
    b=o.modifiers.new('e','EDGE_SPLIT');b.split_angle=.7;return o
def cyl(p,q,r,m,v=20):
    d=Vector(q)-Vector(p);bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=d.length);o=bpy.context.object;o.location=(Vector(p)+Vector(q))/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return o
def bell(x,y,z,s=1):
    # つり鐘：帯・つぶ（乳）・撞き座・龍の つり手
    P=[(.80,.0),(.86,.0),(.88,.05),(.86,.12),(.82,.14),(.815,.30),(.84,.32),(.84,.36),(.81,.38),(.79,.78),(.815,.80),(.815,.86),(.785,.88),(.76,1.26),(.785,1.28),(.785,1.33),(.74,1.36),(.68,1.52),(.54,1.66),(.30,1.74),(0,1.76)]
    lathe([(r*s,h*s) for r,h in P],BZ,(x,y,z));lathe([(.76*s,1.2*s),(.80*s,.0)],flat('in',(.01,.01,.012),.9),(x,y,z))
    for k in range(48):
        a=k/48*6.283
        if k%12<2:continue
        for j in range(3):
            r=.785-.008*j;h=.95+j*.11;bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=.032*s);o=bpy.context.object;o.location=(x+r*s*math.cos(a),y+r*s*math.sin(a),z+h*s);o.data.materials.append(BZ)
            for f in o.data.polygons:f.use_smooth=True
    for a in(0,math.pi/2,math.pi,-math.pi/2):
        for dz in(.2,.45,.6):pass
        o=block(0,0,0,.05*s,.10*s,1.18*s,BZ,bev=.012,seg=1,j=.003);o.location=(x+.80*s*math.cos(a),y+.80*s*math.sin(a),z+.72*s);o.rotation_euler=(0,-.045,a)
    a=-math.pi/2;lathe([(0,.05*s),(.13*s,.04*s),(.17*s,0),(.18*s,-.03*s)],GD,(x,y-.80*s,z+.55*s),28,(math.pi/2,0,0))
    bpy.ops.mesh.primitive_torus_add(major_radius=.19*s,minor_radius=.055*s,major_segments=36,minor_segments=12);o=bpy.context.object;o.location=(x,y,z+1.86*s);o.rotation_euler=(math.pi/2,0,0);o.data.materials.append(BZ)
    for f in o.data.polygons:f.use_smooth=True
def gear(x,y,z,r,n,m,ang=0,w=.16,sp=6):
    # 歯車：わ・歯・うで・軸。正面（-y）を 向く
    v=[];f=[];N=n*4;ro=r*1.0;ri=r*.88;rk=r*.72
    for k in range(N):
        a=(k+[.1,-.1,.1,-.1][k%4])/N*6.28319+ang;t=ro if k%4 in(1,2) else ri
        for q in(-w/2,w/2):v+=[(t*math.cos(a),q,t*math.sin(a)),(rk*math.cos(a),q,rk*math.sin(a))]
    for k in range(N):
        a=k*4;b=((k+1)%N)*4;f+=[(a,b,b+1,a+1),(a+2,a+3,b+3,b+2),(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
    o=obj('gear',v,f,m,(x,y,z));b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=2;b.limit_method='ANGLE';o.rotation_euler=(0,0,0)
    for k in range(sp):
        a=k/sp*6.28319+ang+.2;L=rk*1.02;p=block(0,0,0,L*.92,w*.7,r*.11,m,bev=.02,seg=1,j=.004);p.location=(x+math.cos(a)*L*.52,y,z+math.sin(a)*L*.52);p.rotation_euler=(0,-a,0)
    lathe([(0,w*1.1),(r*.12,w*1.1),(r*.2,w*.8),(r*.24,w*.3),(r*.24,-w*.6)],m,(x,y,z),40,(math.pi/2,0,0))
def rail(x0,x1,y,h=1.0):
    n=max(2,round((x1-x0)/.34));block((x0+x1)/2,y,.10,x1-x0,.46,.2,ST,bev=.04);block((x0+x1)/2,y,h,x1-x0,.44,.17,ST,bev=.05)
    for k in range(n):
        x=x0+(k+.5)/n*(x1-x0);lathe([(.10,.2),(.10,.27),(.055,.31),(.07,.40),(.105,.52),(.09,.66),(.05,.76),(.06,.80),(.10,.84),(.10,.92)],ST,(x,y,0),24)
flags(-10,10,-7.5,6.6,FG)
SY=5.6
AR=[(0,4.4,6.4)] if V=='b' else [(-4.0,2.9,5.0),(0,3.1,5.4),(4.0,2.9,5.0)]
wall(-11,11,0,9,SY+.1,mat('castle_wall_slates',2.6,(.56,.54,.70)),('castle_wall_slates',2.6,.16),AR,.026 if Q=='hi' else .05)
for x,w,h in AR:arch(x,w,h,SY,ST,.95,.4,9);rail(x-w/2,x+w/2,SY+.35)
if V=='b':
    for x in(-3.3,3.3,-6.4,6.4):pillar(x,4.5,.5,8,ST)
    for s in(-1,1):gear(s*5.0,4.7,3.4,1.75,30,GD,.1*s);gear(s*6.9,4.85,1.6,1.15,20,BZ,.2);gear(s*3.95,4.9,1.4,.8,14,BZ,.1)
    bell(0,4.4,2.7,1.12)
    B=[(0,4.4,4.85)]
else:
    for x in(-2.0,2.0):pillar(x,4.75,.36,7.6,ST)
    for x in(-6.5,6.5):pillar(x,3.7,.5,7.6,ST)
    gear(6.6,4.9,3.3,1.5,26,GD,.1);gear(5.1,5.05,1.35,.95,17,BZ,.25);gear(7.6,4.4,1.1,.8,14,GD,.05);gear(-7.1,4.7,2.5,1.3,22,BZ,.3);gear(-5.95,4.95,.95,.72,13,GD,.0)
    cyl((6.6,3.9,3.3),(6.6,5.6,3.3),.09,IR);cyl((5.1,4.2,1.35),(5.1,5.6,1.35),.07,IR)
    bell(0,4.7,2.75,.86);bell(4.0,4.8,3.55,.5);bell(-4.0,4.8,3.4,.54);B=[(0,4.7,4.4),(4.0,4.8,4.5),(-4.0,4.8,4.45)]
# 梁（はり）
for y in(3.2,1.2,-1):block(0,y,7.05,22,.42,.46,DK,bev=.04,seg=3,j=.02)
for x in(-7,-3.5,0,3.5,7):block(x,2.6,7.5,.34,9,.36,DK,bev=.03,seg=3,j=.015)
for x,y,z in B:block(x,3.2 if V!='b' else 3.9,6.62 if V!='b' else 7.0,1.5 if V!='b' else 3,.34,.34,DK,bev=.03,seg=2,j=.012);cyl((x,y,z-.1),(x,y,7),.045,IR)
block(0,4.9,7.4,22,.5,.55,ST,bev=.05)
# 綱
def rope(x,y,z0,z1,sw=.05):
    c=bpy.data.curves.new('r','CURVE');c.dimensions='3D';c.bevel_depth=.026;c.bevel_resolution=3;c.materials.append(RP)
    for k in range(3):
        s=c.splines.new('POLY');n=int((z1-z0)*26);s.points.add(n-1)
        for i in range(n):t=i/(n-1);a=t*(z1-z0)*17+k*2.094;s.points[i].co=(x+math.cos(a)*.022+math.sin(t*3.1)*sw,y+math.sin(a)*.022,z1+(z0-z1)*t,1)
    o=bpy.data.objects.new('r',c);S.collection.objects.link(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.075);o=bpy.context.object;o.location=(x,y,z0);o.data.materials.append(RP)
for x,y,z,s in((-1.55,3.1,1.7,.10),(3.0,3.2,2.1,-.06),(-4.9,2.8,2.3,.05),(5.9,2.4,1.5,.08)):rope((x if V!='b' else x*1.5)+(.9 if x<0 and x>-2 else 0),y,z,7,s)
def ph(n,loc,s=1,rot=0,only=None):return model(n,loc,s,rot,only,('Sphere',))
LN=((-2.0,4.15,2.75),(2.0,4.15,2.75),(-6.5,3.0,2.5),(6.5,3.0,2.5)) if V!='b' else ((-3.3,3.75,2.8),(3.3,3.75,2.8),(-6.4,3.75,2.6),(6.4,3.75,2.6))
for x,y,z in LN:torch(x,y,z,120,c=(1,.50,.18))
ph('wooden_crate_02',(-7.6,2.4,0),1.1,.4);ph('wooden_barrels_01',(7.7,2.3,0),1.05,2.1);ph('brass_candleholders',(-3.1,4.1,0),1.4,.2,('holder_03',));ph('wooden_bucket_01',(4.4,3.6,0),1.2,.6)
gear(-5.1,3.4,.5,.55,12,GD,.1);S.collection.objects[-1]
for i in range(60):
    x=R.uniform(-8,8);y=R.uniform(2.6,5.1);s=R.uniform(.03,.11);block(x,y,s*.35,s*R.uniform(1,1.8),s*1.2,s,ST,R.random()*6,bev=.02,seg=2,j=.02)
# 光：月は 奥の空から。手前からも 青い光
l=light('AREA',(1.5,13,9),1500,(.50,.60,1),4,ENV);aim(l,(0,2,0));l=light('SPOT',(-7.5,-6.5,11.5),8500,(.48,.54,1),.25,ENV,None,.42);aim(l,(.6,1.6,0));l=light('SPOT',(8.5,-7.5,11),4200,(.62,.48,1),.25,ENV,None,.3);aim(l,(4.6,1.2,0))
l=light('AREA',(0,-9,7.5),230,(.44,.42,.88),7,ENV);aim(l,(0,3,1));l=light('AREA',(-9.5,0,3),60,(.4,.4,.95),4,ENV);aim(l,(0,3,1))
for o in S.collection.objects:
    if o.type=='LIGHT':o.visible_glossy=o.data.type=='AREA' or o.data.type=='POINT'
def sky(t,bg):
    N=t.nodes.new;L=t.links.new;e=N('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(PH+'/h/k07.hdr');c=N('ShaderNodeTexCoord');m=N('ShaderNodeMapping');m.inputs['Rotation'].default_value=(math.radians(26),0,math.radians(-112))
    L(c.outputs['Generated'],m.inputs[0]);L(m.outputs[0],e.inputs[0]);mx=N('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L(e.outputs[0],mx.inputs[6]);g=float(os.environ.get('SKY','.30'));mx.inputs[7].default_value=(.42*g,.54*g,1.0*g,1);L(mx.outputs[2],bg.inputs[0])
cam();render('a3'+V,sky=sky)
