"""夕ぐれの路地。Blender（Cycles）で 光と影を計算して、ゲームで使う絵（奥の壁と床／小物）を 焼く。
  python alley.py 素材フォルダ(tex) 絵フォルダ(al) 出力 [back|props|neon|fire|env|beauty] [横] [サンプル]
  ゲームの座標 (x,y上,z手前) → Blender (x, -z, y)。カメラは 横から見る ゲームと同じ向き"""
import bpy,sys,math,random,os
import numpy as np
from mathutils import Vector
TX,AL,OUT,MODE,W,SPP=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],int(sys.argv[5]),int(sys.argv[6])
random.seed(7);np.random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
CAM=(0,-9,1.35);TAN=.62                                     # ゲーム側の投影と 同じ数にする（stage.js）
WALL=4.5
# ───── 材質 ─────
class M:
    """シェーダーの 組み立てを 短く書くための道具"""
    def __init__(s,name):
        s.m=D.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.t.nodes.clear();s.o=s.n('OutputMaterial');s.b=s.n('BsdfPrincipled');s.t.links.new(s.b.outputs[0],s.o.inputs[0]);s.co=s.n('TexCoord').outputs['Object']
    def n(s,k,**a):
        x=s.t.nodes.new('ShaderNode'+k)
        for q,v in a.items():setattr(x,q,v)
        return x
    def set(s,node,i,v):
        k=node.inputs[i]
        if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,k)
        elif isinstance(v,(tuple,list)) and len(v)==3 and k.type=='RGBA':k.default_value=(*v,1)
        else:k.default_value=v
    def map(s,sx,sy=None,sz=None,rot=(0,0,0),loc=(0,0,0),co=None):
        q=s.n('Mapping');s.set(q,0,co or s.co);s.set(q,'Scale',(sx,sy or sx,sz or sx));s.set(q,'Rotation',rot);s.set(q,'Location',loc);return q.outputs[0]
    def img(s,file,co,nc=0,ext='REPEAT',box=0):
        q=s.n('TexImage');q.image=D.images.load(file,check_existing=True);q.extension=ext
        if nc:q.image.colorspace_settings.name='Non-Color'
        if box:q.projection='BOX';q.projection_blend=.25
        s.set(q,0,co);return q
    def noise(s,sc,co=None,det=8,ro=.6,dis=0):
        q=s.n('TexNoise');s.set(q,'Vector',co or s.co);s.set(q,'Scale',sc);s.set(q,'Detail',det);s.set(q,'Roughness',ro);s.set(q,'Distortion',dis);return q.outputs[0]
    def ramp(s,v,a,b,x=0,y=1):
        q=s.n('MapRange',interpolation_type='SMOOTHSTEP');s.set(q,0,v);s.set(q,1,a);s.set(q,2,b);s.set(q,3,x);s.set(q,4,y);return q.outputs[0]
    def mix(s,k,a,b,mode='MIX'):
        q=s.n('MixRGB',blend_type=mode);s.set(q,0,k);s.set(q,1,a);s.set(q,2,b);return q.outputs[0]
    def math(s,op,a,b=0,c=0):
        q=s.n('Math',operation=op);s.set(q,0,a);s.set(q,1,b)
        if op in('MULTIPLY_ADD',):s.set(q,2,c)
        return q.outputs[0]
    def bump(s,h,st=.5,d=.01,n=None):
        q=s.n('Bump');s.set(q,'Strength',st);s.set(q,'Distance',d);s.set(q,'Height',h)
        if n:s.set(q,'Normal',n)
        return q.outputs[0]
    def fin(s,col,rough=.8,normal=None,metal=0,**k):
        s.set(s.b,'Base Color',col);s.set(s.b,'Roughness',rough);s.set(s.b,'Metallic',metal)
        if normal:s.set(s.b,'Normal',normal)
        for q,v in k.items():s.set(s.b,q,v)
        return s.m
def simple(name,col,rough=.6,metal=0,dirt=.5,sc=3,bump=.25,rust=0):
    q=M(name);n=q.noise(sc,dis=.6);f=q.noise(sc*14,det=4);c=q.mix(q.ramp(n,.35,.72,0,dirt),col,tuple(x*.25+.012 for x in col));r=q.math('MULTIPLY_ADD',n,.45,rough-.2);m=metal
    if rust:k=q.ramp(q.math('MULTIPLY_ADD',f,.35,n) if 0 else q.noise(sc*1.7,dis=1.2,det=12,ro=.7),.60-rust*.22,.66-rust*.18);c=q.mix(k,c,q.mix(f,(.16,.045,.012),(.05,.018,.01)));m=q.math('MULTIPLY',q.math('SUBTRACT',1,k),metal);r=q.mix(k,r,(.9,.9,.9))
    return q.fin(c,r,q.bump(q.math('ADD',n,q.math('MULTIPLY',f,.35)),bump,.006),m)
def emit(name,col,st):
    q=M(name);e=q.n('Emission');q.set(e,0,col);q.set(e,1,st);q.t.links.new(e.outputs[0],q.o.inputs[0]);return q.m
XZ=(math.pi/2,0,0)
def wallmat(name,base,sc,plaster=None,cover=.5,graf=None,tint=(1,1,1),plcol=(.42,.40,.35),seed=0,dark=1):
    """れんが／コンクリートの写真 ＋ はがれかけの しっくい ＋ らくがき ＋ すす・雨だれ"""
    q=M(name);co=q.map(1/sc,rot=(-math.pi/2,0,0),loc=(seed*.37,0,0));a=q.img(f'{TX}/{base}_c.png',co);
    c=q.mix(1,a.outputs[0],tint,'MULTIPLY');v=q.noise(.55,q.map(1,loc=(seed*3,0,0)));v2=q.noise(2.2,q.map(1,loc=(seed*5,1,0)),dis=.4);fine=q.noise(38,det=3);c=q.mix(1,c,q.mix(v2,(.55,.52,.50),(1.15,1.12,1.08)),'MULTIPLY')
    bw=q.n('RGBToBW');q.set(bw,0,a.outputs[0]);h=q.math('MULTIPLY',bw.outputs[0],-.6 if 'red' in base else .4);r=q.ramp(v2,.2,.8,.95,.72)
    if plaster:
        p=q.img(f'{TX}/wall.plaster-white_c.png',q.map(1/1.7,rot=(-math.pi/2,0,.3)));k=q.math('ADD',q.noise(.85,q.map(1,loc=(seed*7,2,1)),det=12,ro=.62,dis=.5),q.math('MULTIPLY',q.math('SUBTRACT',bw.outputs[0],.5),.06));mask=q.ramp(k,1-cover-.012,1-cover+.012);edge=q.ramp(k,1-cover-.05,1-cover+.0);
        pc=q.mix(1,q.mix(.5,p.outputs[0],(.5,.5,.48)),tuple(x*1.9 for x in plcol),'MULTIPLY');cr=q.n('TexVoronoi',feature='DISTANCE_TO_EDGE');q.set(cr,'Vector',q.mix(.12,q.map(1.3),q.n('TexNoise').outputs[1]));ck=q.ramp(cr.outputs[0],.0,.012,.35,1);pc=q.mix(1,pc,q.mix(q.ramp(v,.45,.6),(1,1,1),ck),'MULTIPLY')
        if graf:
            f,x0,z0,w,hh=graf;g=q.img(f,q.map(1/w,1/w,1/hh,rot=(0,0,0),loc=(-x0/w,0,-z0/hh)),ext='CLIP');sep=q.n('SeparateXYZ');q.set(sep,0,g.inputs[0].links[0].from_socket);cb=q.n('CombineXYZ');q.set(cb,0,sep.outputs[0]);q.set(cb,1,sep.outputs[2]);q.set(g,0,cb.outputs[0]);ga=q.math('MULTIPLY',g.outputs[1],q.ramp(q.noise(5,det=10,ro=.7),.24,.38,.55,.98));pc=q.mix(ga,pc,g.outputs[0]);c=q.mix(q.math('MULTIPLY',ga,.72),c,g.outputs[0])
        c=q.mix(mask,c,pc);c=q.mix(q.math('MULTIPLY',q.math('SUBTRACT',edge,mask),.65),c,(.03,.025,.02));h=q.mix(mask,h,q.math('MULTIPLY_ADD',p.outputs[0],.15,1.15));r=q.mix(mask,r,(.82,.82,.82))
    # 雨だれ・足もとの よごれ
    dr=q.noise(1,q.map(5.5,1,.32,loc=(seed,0,0)),det=6);sx=q.n('SeparateXYZ');q.set(sx,0,q.n('TexCoord').outputs['Object']);lo=q.ramp(q.math('MULTIPLY_ADD',v2,-.9,sx.outputs[2]),-.4,.75,1,0);d=q.math('MAXIMUM',q.ramp(dr,.48,.78,0,.72),q.math('MULTIPLY',lo,.86));c=q.mix(d,c,q.mix(.78,c,(.012,.010,.008)));c=q.mix(1,c,(dark,)*3,'MULTIPLY')
    return q.fin(c,q.mix(q.math('MULTIPLY',lo,.5),r,(.38,.38,.38)),q.bump(q.math('ADD',h,q.math('MULTIPLY',fine,.12)),.9,.022))
# ───── 形 ─────
def link(o,m=None,grp='back',sm=0):
    sc.collection.objects.link(o)
    if m:o.data.materials.append(m)
    o['g']=grp
    if sm and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    return o
def mesh(name,v,f,m,grp='back',sm=0,uv=None):
    d=D.meshes.new(name);d.from_pydata(v,[],f)
    if uv:
        l=d.uv_layers.new();
        for p in d.polygons:
            for i in p.loop_indices:l.data[i].uv=uv[d.loops[i].vertex_index]
    return link(D.objects.new(name,d),m,grp,sm)
def bev(o,w=.008,s=2):x=o.modifiers.new('b','BEVEL');x.width=w;x.segments=s;x.limit_method='ANGLE';return o
def box(x,y,z,w,d,h,m,grp='back',b=.008,rz=0,rx=0):
    v=[(i*w/2,j*d/2,k*h/2) for i in(-1,1) for j in(-1,1) for k in(-1,1)];o=mesh('box',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,grp);o.location=(x,y,z);o.rotation_euler=(rx,0,rz)
    if b:bev(o,b)
    return o
def lathe(prof,m,x,y,z,grp='props',n=48,rot=(0,0,0),sm=1,uv=0):
    v=[];f=[];U=[];k=len(prof)
    for i in range(n+1):
        a=i/n*2*math.pi
        for j,(r,h) in enumerate(prof):v.append((r*math.cos(a),r*math.sin(a),h));U.append((i/n,j/(k-1)))
        if i<n:f+=[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for j in range(k-1)]
    o=mesh('lathe',v,f,m,grp,sm,U if uv else None);o.location=(x,y,z);o.rotation_euler=rot;return o
def tube(pts,r,m,grp='back',res=6,cyc=0,smooth=1):
    c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;s=c.splines.new('NURBS' if smooth else 'POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    s.use_cyclic_u=bool(cyc);s.use_endpoint_u=True;s.order_u=3;return link(D.objects.new('tube',c),m,grp)
def cable(a,b,sag,r,m,grp='back'):
    a,b=Vector(a),Vector(b);return tube([tuple(a.lerp(b,t)-Vector((0,0,sag*4*t*(1-t)))) for t in np.linspace(0,1,14)],r,m,grp,3)
def plane(x,y,z,w,h,m,grp='back',rz=0,rx=0):
    o=mesh('p',[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m,grp,0,[(0,0),(1,0),(1,1),(0,1)]);o.location=(x,y,z);o.rotation_euler=(rx,0,rz);return o
def decal(file,rough=.85,em=0,wr=.02):
    q=M('d'+os.path.basename(file));uv=q.n('TexCoord').outputs['UV'];g=q.img(file,uv,ext='CLIP');q.fin(g.outputs[0],rough,q.bump(q.noise(7,uv,dis=1),.35,wr));q.set(q.b,'Alpha',g.outputs[1])
    if em:q.set(q.b,'Emission Color',g.outputs[0]);q.set(q.b,'Emission Strength',em)
    return q.m
def text(t,size,x,y,z,m,grp='back',r=.011,lg='neon',vert=0,off=.0):
    """ネオン管：字の りんかくを 管にする"""
    c=D.curves.new('t','FONT');c.font=D.fonts.load('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',check_existing=True);c.body='\n'.join(t) if vert else t;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.space_line=.92;c.fill_mode='NONE';c.bevel_depth=r;c.bevel_resolution=3;c.resolution_u=4;c.offset=off
    o=link(D.objects.new('t',c),m,grp);o.location=(x,y,z);o.rotation_euler=(math.pi/2,0,0);o.lightgroup=lg;return o
def wall(x0,x1,z0,z1,m,y=WALL,step=.03,axis='x',holes=()):
    """細かい網目の壁（はみ出した れんがや しっくいの厚みは でこぼこ で）"""
    n=max(1,int((x1-x0)/step));k=max(1,int((z1-z0)/step));xs=np.linspace(x0,x1,n+1);zs=np.linspace(z0,z1,k+1);X,Z=np.meshgrid(xs,zs);d=(np.sin(X*1.3+Z*.7)*.012+np.sin(X*.41-Z*1.1+2)*.018)
    v=np.stack([X,y+d,Z],-1) if axis=='x' else np.stack([y+d,X,Z],-1);v=v.reshape(-1,3);i=np.arange((n+1)*(k+1)).reshape(k+1,n+1);cx=(X[:-1,:-1]+X[1:,1:])/2;cz=(Z[:-1,:-1]+Z[1:,1:])/2;ok=np.ones_like(cx,bool)
    for a,b,c,e in holes:ok&=~((cx>a)&(cx<b)&(cz>c)&(cz<e))
    f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1)[ok];return mesh('wall',v.tolist(),f.tolist(),m)
# ───── 建物 ─────
black=simple('black',(.018,.018,.02),.45,.2);iron=simple('iron',(.10,.10,.105),.42,.85,.6,4,.3,.45);zinc=simple('zinc',(.42,.43,.44),.42,.9,.7,2.5,.3,.25);wood=M('wood')
_w=wood.img(f'{TX}/floor.oak_c.png',wood.map(.9),box=1);wood=wood.fin(wood.mix(wood.ramp(wood.noise(3),.3,.75,.25,.85),_w.outputs[0],(.02,.012,.008)),.7,wood.bump(_w.outputs[0],.5,.006))
conc=wallmat('conc','wall.concrete',2.4,None,tint=(.52,.52,.53),seed=3)
WL=wallmat('left','wall.brick-red',1.25,1,.56,(AL+'/graf.png',-7.35,.42,4.75,2.42),(.62,.50,.46),(.40,.385,.35),1)
WR=wallmat('right','wall.concrete',2.6,1,.44,(AL+'/graf2.png',6.05,.5,1.7,1.6),(.50,.52,.52),(.30,.36,.36),4)
WS=wallmat('side','wall.brick-white',2.3,1,.30,None,(.55,.50,.48),(.32,.30,.28),6)
SH=(-2.95,-1.95,0,2.25);WD=(-6.35,-5.25,3.35,4.65)
wall(-10.5,-1.45,0,8.5,WL,holes=[SH,WD,(-4.35,-3.35,3.3,4.7)]);wall(1.75,10.5,0,8.5,WR,holes=[(2.75,5.7,0,2.75),(6.6,7.7,3.4,4.6),(3.0,4.0,3.75,4.9)])
wall(WALL,34,0,8.5,WS,y=-1.45,axis='y',step=.06);wall(WALL,34,0,9.5,WS,y=1.75,axis='y',step=.06)
for x,w in((-1.45,.13),(1.75,.13)):box(x,WALL+.02,4.2,w,.10,8.6,conc,b=.02)
box(-6,WALL-.03,3.0,9.1,.16,.16,conc,b=.02);box(6.1,WALL-.05,3.05,8.8,.22,.20,conc,b=.02)
# シャッター
o=[];n=26
for i in range(n):
    z=SH[2]+(SH[3]-SH[2])*i/n;h=(SH[3])/n;o+=[(z,.0),(z+h*.35,-.028),(z+h*.7,-.028),(z+h*.98,.0)]
shm=simple('shut',(.17,.25,.24),.5,.55,.75,1.6,.3,.5);v=[];
for z,d in o:v+=[(SH[0],WALL+.12+d,z),(SH[1],WALL+.12+d,z)]
mesh('sh',v,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(len(o)-1)],shm);box((SH[0]+SH[1])/2,WALL-.06,SH[3]+.14,1.25,.34,.32,shm,b=.02)
for x in SH[:2]:box(x,WALL+.03,1.12,.07,.16,2.25,iron)
plane(-2.62,WALL+.075,1.35,.46,.64,decal(AL+'/po1.png'),rz=0)
# 窓（鉄格子つき）
glow=M('win');gn=glow.noise(1.8);ge=glow.n('Emission');glow.set(ge,0,(1,.52,.2));glow.set(ge,1,glow.ramp(gn,.3,.7,.15,1.5));glow.t.links.new(ge.outputs[0],glow.o.inputs[0]);glow=glow.m;coldw=emit('wc',(.32,.6,1),.55);dk=simple('dk',(.01,.011,.013),.12,0,.2)
def window(a,b,c,e,m,bars=1):
    cx,cz=(a+b)/2,(c+e)/2;plane(cx,WALL+.24,cz,b-a,e-c,m)
    for x in(a,b):box(x,WALL+.08,cz,.05,.32,e-c+.05,iron)
    box(cx,WALL+.08,e,b-a+.05,.32,.05,iron);box(cx,WALL-.02,c-.03,b-a+.2,.34,.07,conc);box(cx,WALL+.17,cz,.045,.05,e-c,black);box(cx,WALL+.17,cz+.12,b-a,.05,.04,black)
    if bars:
        for x in np.arange(a+.09,b,.115):tube([(x,WALL-.09,c),(x,WALL-.09,e)],.011,iron,smooth=0)
        for z in(c+.15,cz,e-.15):box(cx,WALL-.09,z,b-a,.02,.028,iron,b=.003)
window(*WD,glow);window(-4.35,-3.35,3.3,4.7,dk);window(6.6,7.7,3.4,4.6,coldw);window(3.0,4.0,3.75,4.9,dk,0)
# 室外機・配管・電線
def ac(x,z,y=WALL):
    m=simple('ac',(.52,.51,.47),.5,.1,.7,2.5,.2,.35);box(x,y-.20,z,.80,.32,.56,m,b=.02);lathe([(.0,0),(.05,.0),(.05,.012),(.0,.012)],black,x-.14,y-.375,z,'back',24,(math.pi/2,0,0))
    for r in np.arange(.05,.235,.022):tube([(x-.14+r*math.cos(t),y-.375,z+r*math.sin(t)) for t in np.linspace(0,2*math.pi,29)[:-1]],.0035,black,cyc=1,res=1)
    lathe([(0,0),(.24,0)],dk,x-.14,y-.363,z,'back',32,(math.pi/2,0,0))
    for q in(-.32,.32):box(x+q,y-.2,z-.32,.035,.36,.04,iron)
    tube([(x+.38,y-.12,z-.1),(x+.5,y-.08,z-.12),(x+.52,y-.06,z-.5),(x+.52,y-.06,0.05)],.022,simple('hose',(.6,.58,.52),.8),res=4)
ac(-6.9,3.75);ac(-2.45,3.05);ac(5.35,3.62);ac(8.6,3.6)
for x,r in((-8.35,.055),(-8.2,.032),(-1.72,.06),(2.15,.05),(6.18,.045),(8.15,.06)):
    tube([(x,WALL-.10,0),(x,WALL-.10,8.4)],r,zinc,smooth=0)
    for z in(.9,2.6,4.3,6):box(x,WALL-.06,z,r*2.8,.13,.05,iron,b=.004)
for x,z in((-8.6,1.45),(2.33,1.5)):box(x,WALL-.10,z,.34,.17,.48,simple('mt',(.36,.38,.36),.45,.5,.6,3,.2,.4),b=.012)
for i in range(9):
    a=random.uniform(-9,-1.6);cable((a,WALL-.12,random.uniform(4.6,6.2)),(a+random.uniform(1.5,5),WALL-.13,random.uniform(4.4,6.2)),random.uniform(.1,.5),.009,black)
for i in range(10):y=random.uniform(3.2,16);cable((-1.5 if y>4.5 else -4,y,random.uniform(4.3,6.8)),(1.8 if y>4.5 else 6,y+random.uniform(-.5,2),random.uniform(4.3,6.8)),random.uniform(.15,.6),random.uniform(.006,.013),black)
# はり紙
for f,x,z,w,r in(('po2',-3.12+.0,1.55,0,0),('po3',2.42,1.0,.36,.03),('po4',8.0,1.75,.46,-.04),('po1',-9.0,1.5,.5,.03),('po2',-9.5,1.55,.5,-.05),('po4',-1.62,1.7,0,0),('po3',8.55,1.62,.46,.05)):
    if w:p=plane(x,WALL-.055,z,w,w*1.43,decal(AL+f'/{f}.png'));p.rotation_euler=(0,r,0)
# ───── 路地の奥 ─────
for k in range(9):
    y=7+k*2.7;s=random.choice((-1,1));x=-1.45 if s<0 else 1.75
    if k%2:box(x-s*.17,y,random.uniform(2.9,4.6),.32,.8,.55,simple('ac2',(.45,.44,.40),.5,.1,.7,2.5,.2,.4))
    else:window_=box(x-s*.02,y,random.uniform(3.2,4.8),.06,.9,1.1,random.choice((glow,glow,dk)))
sgn=[((1,.10,.22),5),((.10,.75,1),5),((1,.42,.06),5),((.35,1,.45),4)]
for k,(c,s) in enumerate(sgn):
    y=8.5+k*4.2;x=(-1.05,1.35)[k%2];box(x,y,3.1+k*.35,.55,.12,1.5,black);text(('呑','湯','麺','宿')[k],.50,x,y-.08,3.42+k*.35,emit(f'sg{k}',c,s*2.4),r=.016);text(('処','屋','家','泊')[k],.50,x,y-.08,2.82+k*.35,emit(f'sh{k}',c,s*2.4),r=.016)
for x,h,w,y in((-7,11,6,58),(-2.4,8.5,2.6,52),(.2,5.0,2.2,60),(2.4,9.6,2,56),(8,13,7,54)):box(x,y,h/2,w,2,h,simple('far2',(.09,.075,.075),.9))
for k in range(6):
    y=8+k*4.4;lamp=emit('lp%d'%k,(1,.55,.22),26);box((-1.25,1.55)[k%2],y,2.7,.16,.16,.22,lamp,b=.02);l=D.lights.new('al','POINT');l.energy=34;l.color=(1,.52,.2);l.shadow_soft_size=.1;o=link(D.objects.new('al',l));o.location=((-1.05,1.35)[k%2],y,2.65)
for x,y,h in((-1.0,9.5,.9),(1.35,7.2,1.1),(1.3,12.5,.8),(-1.05,15,1.2),(1.2,19,1)):box(x,y,h/2,.55,.6,h,simple('bx%d'%y,(.12,.10,.08),.8),b=.02,rz=.15)
vm=box(-1.12,12,.95,.62,.9,1.85,simple('vm',(.35,.04,.04),.4),b=.02);box(-.80,12,1.2,.02,.7,1.0,emit('vmf',(.75,.9,1),3.5),b=0)
# ───── 床（ひび割れた アスファルトと 水たまり） ─────
q=M('floor');a=q.img(f'{TX}/floor.concrete_c.png',q.map(1/2.6,rot=(0,0,.4)));a2=q.img(f'{TX}/floor.concrete_c.png',q.map(1/4.1,rot=(0,0,1.9),loc=(.3,.6,0)));bw=q.n('RGBToBW');q.set(bw,0,q.mix(q.ramp(q.noise(.7),.4,.6),a.outputs[0],a2.outputs[0]))
gr=q.noise(130,det=2,ro=.8);big=q.noise(.9,det=9,ro=.62,dis=.3);col=q.mix(q.ramp(bw.outputs[0],.03,.32),(.032,.032,.035),(.145,.138,.130));col=q.mix(q.ramp(big,.35,.7,0,.6),col,(.05,.046,.042));col=q.mix(q.ramp(gr,.58,.75,0,.55),col,(.24,.23,.21))
vo=q.n('TexVoronoi',feature='DISTANCE_TO_EDGE');dn=q.n('TexNoise');q.set(dn,'Scale',2.2);q.set(dn,'Detail',9);q.set(vo,'Vector',q.mix(.22,q.map(.62),dn.outputs[1]));ck=q.math('MULTIPLY',q.ramp(vo.outputs[0],.001,.010,1,0),q.ramp(q.noise(.5,q.map(1,loc=(4,2,0))),.45,.55));col=q.mix(q.math('MULTIPLY',ck,.9),col,(.006,.006,.006))
pn=q.noise(.62,q.map(1,1.75,1,loc=(1.7,.25,0)),det=7,ro=.5,dis=.25);hgt=q.math('MULTIPLY_ADD',big,.05,pn);pud=q.ramp(hgt,.565,.585);damp=q.ramp(hgt,.47,.585);col=q.mix(q.math('MULTIPLY',damp,.62),col,(.008,.008,.009))
nh=q.math('ADD',q.math('MULTIPLY',gr,.45),q.math('MULTIPLY',q.math('SUBTRACT',1,ck),.8));nh=q.math('MULTIPLY',nh,q.math('SUBTRACT',1,pud));flm=q.fin(col,q.mix(pud,q.ramp(damp,0,1,.86,.34),(.018,.018,.018)),q.bump(q.math('ADD',nh,q.math('MULTIPLY',q.noise(9,det=2),q.math('MULTIPLY',pud,.018))),.85,.010))
FLOOR=mesh('floor',[(-13,-9,0),(13,-9,0),(13,40,0),(-13,40,0)],[(0,1,2,3)],flm)
box(0,WALL-.16,.045,26,.28,.09,conc,b=.02)
gm=simple('grate',(.12,.12,.125),.4,.9,.6,5,.3,.4)
for x in np.arange(-9,9,.62):
    if -1.4<x<1.7:continue
    for k in range(9):box(x+k*.052,WALL-.45,.012,.018,.22,.022,gm,b=0)
lathe([(0,.012),(.30,.012),(.33,.006),(.36,.0)],gm,-1.0,1.9,.0,'back',64)
for i in range(5):
    for j in range(5):
        if (i-2)**2+(j-2)**2<6:box(-1.0+(i-2)*.115,1.9+(j-2)*.115,.016,.06,.06,.012,gm,b=.003,rz=.78)
trash=[simple('tr1',(.5,.46,.38),.9),simple('tr2',(.30,.05,.04),.5),simple('tr3',(.1,.16,.26),.4)]
for i in range(46):
    x,y=random.uniform(-8,8),random.uniform(3.4,4.3) if random.random()<.75 else random.uniform(5,14)
    if y>4.6:x=random.uniform(-1.2,1.5)
    s=random.uniform(.02,.06);v=[(random.uniform(-s,s)*1.6,random.uniform(-s,s),random.uniform(0,s*.7)) for _ in range(8)];o=mesh('t',v,[(0,1,2,3),(2,3,4,5),(4,5,6,7),(6,7,0,1)],random.choice(trash));o.location=(x,y,.005)
# ───── 小物（別の絵にする） ─────
P='props'
def drum(x,y,m,z=0,rot=(0,0,0),top=1):
    p=[(0,.0),(.27,.0),(.29,.012),(.285,.03)]
    for k in range(3):b=.27*k+.03;p+=[(.283,b+.02),(.283,b+.21),(.292,b+.235),(.292,b+.25),(.283,b+.27)]
    p+=[(.285,.855),(.29,.872),(.28,.88)]+([(.272,.866),(0,.862)] if top else [(.272,.86),(.27,.2),(0,.2)]);return lathe(p,m,x,y,z,P,64,rot)
dr=[simple('d1',(.05,.13,.30),.42,.6,.55,2.2,.35,.62),simple('d2',(.36,.06,.03),.45,.6,.6,2.4,.35,.7),simple('d3',(.30,.23,.05),.5,.6,.6,2,.35,.8)]
drum(-7.32,3.45,dr[0],rot=(0,0,.5));drum(-6.70,3.72,dr[1],rot=(0,0,2));drum(-7.95,3.7,dr[2]);drum(-7.42,3.55,dr[1],.885,(0,0,1));drum(6.35,3.2,simple('d4',(.10,.06,.045),.7,.6,.5,3,.5,1.1),top=0)
rub=M('rub');rn=rub.noise(20);rub=rub.fin(rub.mix(rub.ramp(rub.noise(3),.4,.7,0,.6),(.016,.016,.017),(.09,.08,.07)),.72,rub.bump(rn,.3,.004))
def tyre(x,y,z,rot=(0,0,0),R=.32,w=.20):
    p=[(R*.56,-w*.36),(R*.60,-w*.46),(R*.80,-w*.52),(R*.94,-w*.44),(R,-w*.36),(R,-w*.13),(R*.965,-w*.11),(R*.965,-w*.07),(R,-w*.05),(R,w*.05),(R*.965,w*.07),(R*.965,w*.11),(R,w*.13),(R,w*.36),(R*.94,w*.44),(R*.80,w*.52),(R*.60,w*.46),(R*.56,w*.36),(R*.62,w*.1),(R*.62,-w*.1),(R*.56,-w*.36)];o=lathe(p,rub,x,y,z,P,72,rot,0)
    for i in range(36):
        a=i/36*2*math.pi
        for s in(-1,1):b=box(0,0,0,.035,.012,.055,rub,P,0);b.parent=o;b.location=(R*math.cos(a+s*.04),R*math.sin(a+s*.04),s*w*.30);b.rotation_euler=(0,0,a)
    return o
for k in range(4):tyre(-3.72+random.uniform(-.03,.03),3.72+random.uniform(-.03,.03),.105+k*.205,(random.uniform(-.03,.03),random.uniform(-.03,.03),k))
for k in range(2):tyre(-4.42+k*.02,3.85,.105+k*.205,(0,.02,k));
tyre(-3.15,3.95,.30,(math.pi/2-.28,0,.25))
def crate(x,y,z,m,rz=0):
    w,d,h=.46,.34,.30;c=[]
    for k in range(5):
        for s in(-1,1):c.append(box(0,s*d/2,.03+k*.062,w,.014,.042,m,P,.003));c.append(box(s*w/2,0,.03+k*.062,.014,d,.042,m,P,.003))
    for a in(-1,1):
        for b in(-1,1):c.append(box(a*w/2,b*d/2,h/2,.03,.03,h,m,P,.004))
    c.append(box(0,0,.01,w,d,.014,m,P,0));e=D.objects.new('e',None);sc.collection.objects.link(e);e.location=(x,y,z);e.rotation_euler=(0,0,rz)
    for o in c:o.parent=e
cy,cr_=simple('cy',(.55,.36,.03),.45,0,.6),simple('cr',(.42,.05,.03),.45,0,.6)
crate(2.35,3.75,0,cy,.1);crate(2.33,3.77,.31,cr_,-.06);crate(2.37,3.74,.62,cy,.2);crate(7.35,3.75,0,cr_,.12);crate(7.32,3.77,.31,cy,-.1);crate(7.9,3.7,0,cy,-.2)
bag=M('bag');bag=bag.fin((.010,.010,.012),.17,bag.bump(bag.noise(9,bag.map(1,1,.45),det=4,ro=.45,dis=2.2),.9,.045))
for x,y,s in((-6.05,3.85,.30),(-5.72,3.6,.23),(8.45,3.7,.33),(8.15,3.4,.25),(-9.2,3.7,.32)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=26,location=(x,y,s*.74));o=bpy.context.object;o.scale=(s*1.05,s*.92,s*.84);o.data.materials.append(bag);o['g']=P;t=D.textures.new('n','CLOUDS');t.noise_scale=.16;k=o.modifiers.new('d','DISPLACE');k.texture=t;k.strength=.085;k.texture_coords='GLOBAL';[setattr(p,'use_smooth',True) for p in o.data.polygons];tube([(x,y,s*1.35),(x+.02,y,s*1.62),(x+.06,y-.02,s*1.78)],.035,bag,P)
# 屋台
sx0,sx1,sy=3.05,5.45,3.1;cw=(sx0+sx1)/2
box(cw,sy+.32,.50,sx1-sx0,.66,1.0,wood,P,.01);box(cw,sy+.22,1.03,sx1-sx0+.24,.92,.055,wood,P,.012)
for x in(sx0-.02,sx1+.02):
    for y in(sy-.1,sy+1.15):box(x,y,1.25,.075,.075,2.5,wood,P,.006)
rf=simple('roof',(.36,.075,.05),.62,0,.75,2);v=[];nn=60
for i in range(nn+1):
    x=sx0-.32+(sx1-sx0+.64)*i/nn;e=.018*math.sin(i/nn*math.pi*30)
    v+=[(x,sy-.62,2.34+e),(x,sy+1.35,2.92+e)]
mesh('roof',v,[(i*2,i*2+2,i*2+3,i*2+1) for i in range(nn)],rf,P,1);box(cw,sy-.60,2.32,sx1-sx0+.66,.05,.09,wood,P);
nm=M('noren');uv=nm.n('TexCoord').outputs['UV'];nt=nm.img(AL+'/noren.png',uv);nm.fin(nt.outputs[0],.9,nm.bump(nm.noise(240,uv,det=1),.2,.002));nm.set(nm.b,'Transmission Weight',0);nm=nm.m
v=[];U=[];f=[];g=80
for j in range(9):
    for i in range(g+1):
        u=i/g;pan=(u*5)%1;v.append((sx0+.05+(sx1-sx0-.1)*u,sy-.56+math.sin(u*46)*.018*j/8+math.sin(u*11+1)*.02*j/8,2.25-.50*j/8));U.append((u,1-j/8))
        if j<8 and i<g and not(j>0 and (i+1)%16==0):f.append((j*(g+1)+i,j*(g+1)+i+1,(j+1)*(g+1)+i+1,(j+1)*(g+1)+i))
o=mesh('noren',v,f,nm,P,1,U);o.modifiers.new('s','SOLIDIFY').thickness=.004
lm=M('lan');uv=lm.n('TexCoord').outputs['UV'];lt=lm.img(AL+'/lant.png',uv);lm.fin(lt.outputs[0],.6);lm.set(lm.b,'Emission Color',lm.mix(1,lt.outputs[0],(1,.62,.36),'MULTIPLY'));lm.set(lm.b,'Emission Strength',4.2);lm=lm.m
def lantern(x,y,z,s=1):
    p=[(.055,0)]
    for k in range(15):
        t=(k+.5)/15;r=.075+.085*math.sin(math.pi*t)**.55;p+=[(r-.004,.36*(k)/15+.012),(r,.36*(k+.5)/15+.012)]
    p+=[(.055,.385)];lathe([(r*s,h*s) for r,h in p],lm,x,y,z,P,48,(0,0,random.uniform(-.4,.2)+math.pi*1.0),1,1);lathe([(0,-.02),(.062,-.02),(.062,.012),(.05,.012)],black,x,y,z,P);lathe([(.05,.372*s),(.062,.372*s),(.062,.41*s),(0,.41*s)],black,x,y,z,P);tube([(x,y,z+.40*s),(x,y,z+.62*s)],.006,black,P)
for x in(sx0-.22,sx1+.22):lantern(x,sy-.58,1.72)
l=D.lights.new('st','AREA');l.energy=70;l.color=(1,.56,.24);l.size=1.7;l.size_y=.5;l.shape='RECTANGLE';o=link(D.objects.new('st',l));o.location=(cw,sy+.45,2.4)
steel=simple('steel',(.6,.6,.6),.3,.95,.4)
for x,r,h in((3.5,.19,.30),(3.95,.15,.22)):lathe([(0,0),(r,0),(r,h),(r*1.05,h+.01),(r*.98,h+.012),(r*.98,h*.4),(0,h*.4)],steel,x,sy+.4,1.06,P)
for i in range(7):
    x=4.35+i*.13;c=random.choice(((.02,.09,.03),(.12,.05,.01),(.03,.05,.10)));b=M('bt');b=b.fin(c,.08,None,0);lathe([(0,0),(.034,0),(.036,.02),(.036,.17),(.014,.23),(.014,.29),(0,.29)],b,x,sy+.45+random.uniform(-.05,.05),1.06,P,24)
bw_=simple('bowl',(.7,.66,.6),.3);
for x in(3.3,4.6):lathe([(0,0),(.045,0),(.05,.02),(.10,.085),(.096,.085),(.05,.03),(0,.025)],bw_,x,sy-.08,1.06,P)
for x in(3.45,4.2,4.95):
    lathe([(0,.0),(.16,0),(.165,.03),(.0,.032)],simple('stl',(.45,.06,.04),.4),x,sy-.62,.62,P)
    for a in(.8,2.4,4,5.5):tube([(x+.10*math.cos(a),sy-.62+.10*math.sin(a),.62),(x+.17*math.cos(a),sy-.62+.17*math.sin(a),0)],.011,iron,P,smooth=0)
back=simple('bk',(.05,.035,.03),.8);box(cw,WALL+.9,1.4,3.1,.1,2.9,back)
# 鉄格子の さく（左はし）
for x in np.arange(-10.6,-8.75,.13):tube([(x,2.9,0),(x,2.9,2.35)],.012,iron,P,smooth=0)
for z in(.12,1.2,2.3):box(-9.68,2.9,z,1.9,.035,.045,iron,P,.004)
# 物干しの布・ロープ（動かすため 小物の側）
clo=[simple('c1',(.52,.50,.46),.95,0,.35),simple('c2',(.10,.17,.27),.95,0,.35),simple('c3',(.38,.09,.07),.95,0,.35)]
cable((-4.9,3.9,5.05),(-1.5,4.2,5.2),.22,.008,black,P)
for k,(x,w,h) in enumerate(((-4.45,.62,.86),(-3.7,.5,.7),(-3.05,.66,.95),(-2.3,.44,.62))):
    v=[];f=[];g=18;t=(x+4.9)/3.4;z=5.05+.15*t-.88*t*(1-t)
    for j in range(g+1):
        for i in range(g+1):u,w_=i/g,j/g;v.append((x+(u-.5)*w*(1-.08*w_*math.sin(u*9)),4.0+.05*t+math.sin(u*13+k)*.045*w_+w_*.05,z-h*w_-.03*math.sin(u*math.pi)*(1-w_)))
    f=[(j*(g+1)+i,j*(g+1)+i+1,(j+1)*(g+1)+i+1,(j+1)*(g+1)+i) for j in range(g) for i in range(g)];mesh('cl',v,f,clo[k%3],P,1).modifiers.new('s','SOLIDIFY').thickness=.006
# はだか電球の つらなり
bulb=emit('bulb',(1,.50,.17),15)
for a,b,sg in(((-7.5,3.4,3.55),(-1.6,3.9,3.75),.32),((1.9,3.6,3.7),(8.2,3.2,3.5),.34)):
    cable(a,b,sg,.007,black,P);A,B=Vector(a),Vector(b)
    for t in np.linspace(.07,.93,8):c=A.lerp(B,t)-Vector((0,0,sg*4*t*(1-t)));lathe([(0,-.085),(.018,-.08),(.030,-.055),(.026,-.03),(.013,-.01)],bulb,*c,P,20);lathe([(.015,-.018),(.016,.012),(0,.014)],black,*c,P,16)
# ───── ネオン ─────
pk,cyc,am=emit('pk',(1,.055,.20),34),emit('cn',(.05,.62,1),30),emit('am',(1,.30,.03),30)
def board(x,z,w,h,y=WALL-.22,d=.10):box(x,y+.06,z,w,d,h,black,b=.012);[box(x+s*w*.35,y+.17,z+h*.3,.03,.2,.03,iron) for s in(-1,1)]
board(-.0-7.55,5.25,.0001,.0001) if 0 else None
board(2.32,3.55,.62,2.0);text('居酒屋',.56,2.32,WALL-.235,3.55,pk,vert=1);tube([(2.32+a*.28,WALL-.225,3.55+b*.96) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],.009,cyc,cyc=1,smooth=0).lightgroup='neon'
board(-5.15,2.62+3.05,1.9,.62);text('BAR 虎',.50,-5.15,WALL-.235,5.66,cyc);
board(5.55,5.45,2.5,.78);text('路地裏闘技',.46,5.55,WALL-.235,5.45,am);tube([(5.55+a*1.2,WALL-.225,5.45+b*.35) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],.009,pk,cyc=1,smooth=0).lightgroup='neon'
# ───── 光 ─────
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new
tc=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(float(os.environ.get('SKYROT','-126'))));env=N('ShaderNodeTexEnvironment');env.image=D.images.load(os.path.abspath(os.path.join(os.path.dirname(__file__),'../../assets/sky.hdr')));bg=N('ShaderNodeBackground');bg.inputs[1].default_value=float(os.environ.get('SKY','.75'));ow=N('ShaderNodeOutputWorld');L(tc.outputs['Generated'],mp.inputs[0]);L(mp.outputs[0],env.inputs[0])
hs=N('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=1.05;L(env.outputs[0],hs.inputs['Color']);L(hs.outputs[0],bg.inputs[0]);L(bg.outputs[0],ow.inputs[0])
def light(kind,loc,tgt,e,col,size,lg=None):
    l=D.lights.new('l',kind);l.energy=e;l.color=col
    if kind=='SUN':l.angle=size
    elif kind=='AREA':l.size=size
    else:l.shadow_soft_size=size
    o=link(D.objects.new('l',l));o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
    if lg:o.lightgroup=lg
    return o
light('SUN',(1.4,30,6.6),(0,0,0),9,(1,.46,.17),.02)                 # 路地の奥からの 夕日
light('AREA',(-3.5,-3.5,7.2),(-2.5,3,1),230,(1,.76,.54),.9)           # 手前の 街灯
light('AREA',(5.5,-5,6.0),(3,3,1),85,(.50,.68,1),2.5)                  # 空の 青い照り返し
light('AREA',(-5.15,3.9,6.3),(-5.15,4.5,3),0 if 0 else 20,(.4,.8,1),.8)
fire=light('POINT',(6.35,3.2,1.05),(0,0,0),75,(1,.36,.08),.12,'fire')
# ───── 焼く ─────
r=sc.render;r.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.015;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=7;cy.diffuse_bounces=4;cy.glossy_bounces=4;cy.sample_clamp_indirect=6;cy.caustics_reflective=cy.caustics_refractive=False;r.use_persistent_data=True
cam=D.cameras.new('c');co=link(D.objects.new('c',cam));sc.camera=co;sc.view_settings.view_transform='AgX'
if MODE=='mask':   # 水たまり（赤）・しめった所（緑）の印
    t=flm.node_tree;q=M('mask');q.t=t;c=q.n('CombineColor');q.set(c,0,pud);q.set(c,1,damp);e=q.n('Emission');q.set(e,0,c.outputs[0]);o_=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0];t.links.new(e.outputs[0],o_.inputs[0]);r.image_settings.file_format='OPEN_EXR';cy.use_denoising=False
    for o in sc.objects:o.hide_render=o not in(FLOOR,co)
    bg.inputs[1].default_value=0
g=lambda o:o.get('g') or (o.parent and o.parent.get('g')) or 'back'
if MODE=='env':
    co.location=(0,0,1.25);co.rotation_euler=(math.pi/2,0,0);cam.type='PANO';cam.panorama_type='EQUIRECTANGULAR';r.resolution_x,r.resolution_y=W,W//2;r.image_settings.file_format='HDR'
else:
    co.location=CAM;co.rotation_euler=(math.pi/2,0,0);cam.sensor_width=36;cam.lens=36/(2*TAN);HR=float(os.environ.get('ASP','0.476'));r.resolution_x,r.resolution_y=W,int(W*HR);cam.shift_y=float(os.environ.get('SHY','0.0766'));r.image_settings.file_format='OPEN_EXR' if MODE!='see' else 'PNG'
    if MODE!='see':r.image_settings.color_depth='16'
    if MODE=='props':
        r.film_transparent=True
        for o in sc.objects:
            if o.type in('MESH','CURVE','FONT') and g(o)!='props':o.visible_camera=False
    elif MODE in('back',):
        for o in sc.objects:
            if g(o)=='props':o.visible_camera=False
 
part=os.environ.get('PART','')   # sky=空・太陽・街灯 ／ neon=ネオンだけ ／ fire=たき火・屋台・ちょうちん・電球だけ
if part:
    isn=lambda o:o.lightgroup=='neon';FM=('bulb','lan','lp','win')
    for o in sc.objects:
        if o.type=='LIGHT':k='fire' if (o.lightgroup=='fire' or o.data.name[:2] in('st','al')) else 'sky';o.hide_render=k!=part
    for m in D.materials:
        t=m.node_tree
        if not t:continue
        k='neon' if m.name[:2] in('pk','cn','am','sg','sh') and m.name not in('shut',) else 'fire' if m.name[:3] in('bul','lan','lp0','lp1','lp2','lp3','lp4','lp5','win') or m.name in('wc','vmf') else 'sky'
        for n in t.nodes:
            if k!=part and n.type=='EMISSION':n.inputs[1].default_value=0;[t.links.remove(l) for l in list(n.inputs[1].links)]
            if k!=part and n.type=='BSDF_PRINCIPLED':n.inputs['Emission Strength'].default_value=0
    if part!='sky':bg.inputs[1].default_value=0
if MODE in('back','props') and part in('','sky'):sc.view_layers[0].use_pass_z=True;r.image_settings.media_type='MULTI_LAYER_IMAGE';r.image_settings.file_format='OPEN_EXR_MULTILAYER'
if os.environ.get('THR'):cy.adaptive_threshold=float(os.environ['THR'])
if MODE=='crowd':
    # 観客：1コマずつ 点を入れかえて 描く（ほかの物は 影と照り返しだけ）
    r.film_transparent=True;PE=np.load(os.environ['CROWD'],allow_pickle=True);TD=os.environ['CTEX'];obs=[];mats={}
    for o in sc.objects:
        if o.type in('MESH','CURVE','FONT'):o.visible_camera=False
    def cmat(k,df,nm,al,col,sh=None):   # sh＝染めなおした上着の絵（shirts.py）
        key=(k,df,col,sh)
        if key in mats:return mats[key]
        q=M('p_'+k);uv=q.n('TexCoord').outputs['UV'];c=(.05,.035,.03);t=None
        if df and os.path.exists(f'{TD}/{df}'):t=q.img(sh or f'{TD}/{df}',uv);c=t.outputs[0]
        sk=k=='skin';hr=k.startswith('hair')
        if len(col)>3 and k.startswith('outfit'):hv=q.n('HueSaturation');q.set(hv,'Saturation',col[3]);q.set(hv,'Color',c);c=hv.outputs[0]
        if not sk:c=q.mix(1,c,(.55,.5,.45) if hr else tuple(x*.8 for x in col[:3]),'MULTIPLY')
        N=None
        if nm:n_=q.n('NormalMap');q.set(n_,'Color',q.img(f'{TD}/{nm}',uv,1).outputs[0]);N=n_.outputs[0]
        q.fin(c,.5 if sk else .55 if hr else .88,N)
        if sk:q.set(q.b,'Subsurface Weight',.12);q.set(q.b,'Subsurface Radius',(.012,.004,.002))
        if t and al!='opaque':q.set(q.b,'Alpha',t.outputs[1])
        mats[key]=q.m;return q.m
    SH={i:f"{os.environ['SHIRTS']}/p{i}.jpg" for i in(0,2,3,5)} if os.environ.get('SHIRTS') else {}
    for i,p in enumerate(PE):
        d=D.meshes.new('p');F=[tuple(int(z) for z in t) for f in p['f'] for t in f[0]];d.from_pydata(p['v'][0].tolist(),[],F);l=d.uv_layers.new();l.data.foreach_set('uv',np.concatenate([f[1] for f in p['f']]).ravel());o=link(D.objects.new('p',d),None,'props',1);mi=[]
        for k,f in enumerate(p['f']):o.data.materials.append(cmat(f[2],f[3],f[4],f[5],(.8,.8,.8) if f[2].startswith('outfit') and i in SH else tuple(p['col']),SH.get(i) if f[2].startswith('outfit') else None));mi+=[k]*len(f[0])
        d.polygons.foreach_set('material_index',mi);d.shade_smooth();obs.append((o,p['v']))
    for i,(o,v) in enumerate(obs):o.hide_render=(i in(2,4,6))!=(os.environ.get('SET','A')=='B')
    a,b=map(int,os.environ.get('FR','0,24').split(','));r.use_persistent_data=False
    r.image_settings.file_format='PNG' if os.environ.get('SEE') else 'OPEN_EXR'
    r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=.05,.98,.10,.62
    for k in range(a,b):
        for o,v in obs:o.data.vertices.foreach_set('co',v[k].ravel());o.data.update()
        r.filepath=OUT%k;bpy.ops.render.render(write_still=True)
    print('できた');sys.exit()
r.filepath=OUT;bpy.ops.render.render(write_still=True);print('できた',OUT)
