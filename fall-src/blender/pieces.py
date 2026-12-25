# まる・ブロック・破片の絵を Cycles で描く。  python pieces.py 出力先 種類(p1..p5,oj,b1..b8,sh) [見本]
import bpy,sys,math,os,numpy as np
from mathutils import Vector
OUT=sys.argv[1];KIND=sys.argv[2];TEST=len(sys.argv)>3
os.makedirs(OUT,exist_ok=True)
S=192
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    s.render.engine='CYCLES';s.cycles.samples=96;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE'
    s.render.threads_mode='FIXED';s.render.threads=2
    s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=S;s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard';s.view_settings.look='None';s.cycles.max_bounces=8
    s.cycles.sample_clamp_indirect=4
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1.0;co=bpy.data.objects.new('c',c);co.location=(0,0,6);s.collection.objects.link(co);s.camera=co
    # まわりの光：上は暖かく 下は青い（平らな光に しない）
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes['Background']
    tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');rp=n.nodes.new('ShaderNodeValToRGB');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1
    n.links.new(tc.outputs['Generated'],sp.inputs[0]);n.links.new(sp.outputs['Y'],mr.inputs[0]);n.links.new(mr.outputs[0],rp.inputs[0]);n.links.new(rp.outputs[0],bg.inputs[0])
    rp.color_ramp.elements[0].color=(.10,.13,.34,1);rp.color_ramp.elements[1].color=(.95,.82,.70,1);bg.inputs[1].default_value=.85
    def area(loc,e,sx,sy,col):
        l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
    area((-1.7,2.3,2.6),150,1.0,.75,(1,.96,.90));area((2.6,-1.6,1.2),46,.5,2.2,(.55,.72,1));area((.6,3,.3),40,2.4,.3,(1,.86,.72))
    return s
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple(((x+.055)/1.055)**2.4 if x>.04 else x/12.92 for x in v)+(1,)
def mesh(name,V,F):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(v) for v in V],[],[tuple(int(i) for i in f) for f in F]);m.update()
    for p in m.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o);return o
def glyph(k,n=256):
    # 色ごとの しるし。ふちを ぼかして 浮き彫りに 使う
    y,x=np.mgrid[0:n,0:n];x=(x+.5)/n*2-1;y=(y+.5)/n*2-1;r=np.hypot(x,y);a=np.arctan2(y,x)
    if k==1: X=x*1.35;Y=y*1.35-.12;d=-(((X*X+Y*Y-.42)**3)-X*X*Y**3*1.35)*9;m=d>0        # ハート
    elif k==2: m=np.zeros_like(x,bool)
    if k==2:
        for t in(90,210,330):cx,cy=.34*math.cos(math.radians(t)),.34*math.sin(math.radians(t));m|=np.hypot(x-cx,y-cy)<.32   # 三つ葉
        m|=(np.abs(x)<.07)&(y<0)&(y>-.8)
    if k==3: m=(np.hypot(x,y+.18)<.48)|((np.abs(x)<(.78-y)*.47)&(y>.05)&(y<.78))                    # しずく
    if k==4: rr=.42+.30*np.cos(5*(a-math.pi/2))**1;q=(np.mod(a-math.pi/2+math.pi/5,2*math.pi/5)-math.pi/5);m=r*np.cos(np.abs(q)-0)+r*np.sin(np.abs(q))*.75<.0+.72*np.cos(0)*.78+.0;m=(r<.78/(np.cos(np.abs(q))+np.sin(np.abs(q))*1.376*.98)) # 星
    if k==5: m=(r<.66)&(np.hypot(x-.30,y-.16)>.52)                                                   # 月
    m=m.astype(float)
    for _ in range(3):
        for ax in(0,1):
            w=5;c=np.cumsum(np.pad(m,[(w+1,w) if i==ax else (0,0) for i in(0,1)],mode='edge'),axis=ax);m=(np.take(c,range(2*w+1,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-2*w-1),ax))/(2*w+1)
    im=bpy.data.images.new('g',n,n,float_buffer=True);im.colorspace_settings.name='Non-Color';px=np.ones((n,n,4),np.float32);px[...,:3]=m[...,None];im.pixels.foreach_set(px.ravel());im.update();return im
def nodes(o):
    m=bpy.data.materials.new('m');m.use_nodes=True;o.data.materials.append(m);return m.node_tree,m.node_tree.nodes['Principled BSDF']
def jelly(o,col,deep,g,seed=0):
    t,b=nodes(o);N=t.nodes;L=t.links
    fw=N.new('ShaderNodeLayerWeight');fw.inputs[0].default_value=.42
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=lin(col);mx.inputs[7].default_value=lin(deep)
    rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.35;rp.color_ramp.elements[1].position=.92;L.new(fw.outputs['Facing'],rp.inputs[0]);L.new(rp.outputs[0],mx.inputs[0])
    out=mx.outputs[2]
    if g:
        gm=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.75,1.75,1);mp.inputs['Location'].default_value=(.5,.56,0)
        im=N.new('ShaderNodeTexImage');im.image=g;im.extension='CLIP';L.new(gm.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],im.inputs[0])
        m2=N.new('ShaderNodeMix');m2.data_type='RGBA';c=lin(col);m2.inputs[7].default_value=tuple(min(1,x*.35+.62) for x in c[:3])+(1,)
        ml=N.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=.70;L.new(im.outputs[0],ml.inputs[0]);L.new(ml.outputs[0],m2.inputs[0]);L.new(out,m2.inputs[6]);out=m2.outputs[2]
        bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.035;L.new(im.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    L.new(out,b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value=.55;b.inputs['Subsurface Radius'].default_value=lin(col)[:3];b.inputs['Subsurface Scale'].default_value=.22
    b.inputs['Roughness'].default_value=.24;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.04;b.inputs['Coat IOR'].default_value=1.38;b.inputs['Specular IOR Level'].default_value=.25
def sdf_mesh(fn,ext,n):
    from skimage.measure import marching_cubes
    a=np.linspace(-ext,ext,n);z=np.linspace(-.62,.62,int(n*.62/ext)|1);X,Y,Z=np.meshgrid(a,a,z,indexing='ij');D=fn(X,Y,Z)
    v,f,_,_=marching_cubes(D,0,spacing=(a[1]-a[0],a[1]-a[0],z[1]-z[0]));v+=[a[0],a[0],z[0]];return mesh('s',v,f[:,::-1])
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def blob(mask):
    # つながる方向には となりの まるも 置く → 境目が ぴったり合う
    def f(X,Y,Z):
        sq=.86
        d=np.sqrt(X*X+Y*Y+(Z/sq)**2)-.462
        for i,(dx,dy) in enumerate(((0,1),(1,0),(0,-1),(-1,0))):   # 上 右 下 左
            if not mask>>i&1:continue
            e=np.sqrt((X-dx)**2+(Y-dy)**2+(Z/sq)**2)-.462;d=smin(d,e,.03)
            u=np.clip(X*dx+Y*dy,0,1);c=np.sqrt((X-u*dx)**2+(Y-u*dy)**2+(Z/sq)**2)-.33;d=smin(d,c,.13)
        return d
    return sdf_mesh(f,.78 if mask else .55,105 if mask else 75)
def shot(name):
    s=bpy.context.scene;s.render.filepath=f'{OUT}/{name}.png';bpy.ops.render.render(write_still=True)
PC={1:('#ff4456','#a80a3c'),2:('#36cf62','#067a4a'),3:('#3a93ff','#1236b8'),4:('#ffc62a','#d86a00'),5:('#b067ff','#5a1bb0')}
BC={1:'#2fd0ee',2:'#3b6cf0',3:'#ff9330',4:'#ffd02e',5:'#4fd05c',6:'#b25cf0',7:'#f4485a',8:'#8f8ba6'}
BR={'#2fd0ee':'#7be9ff','#3b6cf0':'#6d97ff','#ff9330':'#ffb765','#ffd02e':'#ffe57c','#4fd05c':'#8cea8a','#b25cf0':'#d095ff','#f4485a':'#ff8088'}
def rbox(sx,sy,sz,r,k=6):
    import bmesh
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);
    for v in bm.verts:v.co=Vector((v.co.x*sx,v.co.y*sy,v.co.z*sz))
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=k,profile=.5,affect='EDGES');m=bpy.data.meshes.new('b');bm.to_mesh(m);bm.free()
    for p in m.polygons:p.use_smooth=True
    o=bpy.data.objects.new('b',m);bpy.context.scene.collection.objects.link(o);return o
def ceramic(o,col,seed,stone=False):
    # うわぐすりの かかった 焼き物：角の うすい所は 明るく、色に ゆらぎ
    t,b=nodes(o);N=t.nodes;L=t.links;c=lin(col)
    gm=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(seed*3.7,seed*1.9,0);mp.inputs['Rotation'].default_value=(0,0,seed*1.1);L.new(gm.outputs['Position'],mp.inputs[0])
    nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.6 if not stone else 5;nz.inputs['Detail'].default_value=3;L.new(mp.outputs[0],nz.inputs[0])
    rp=N.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.3;rp.color_ramp.elements[1].position=.72
    rp.color_ramp.elements[0].color=tuple(x*.72 for x in c[:3])+(1,);rp.color_ramp.elements[1].color=tuple(min(1,x*1.12+.02) for x in c[:3])+(1,);L.new(nz.outputs[0],rp.inputs[0])
    bv=N.new('ShaderNodeBevel');bv.inputs[0].default_value=.10;bv.samples=8
    vm=N.new('ShaderNodeVectorMath');vm.operation='DOT_PRODUCT';L.new(bv.outputs[0],vm.inputs[0]);L.new(gm.outputs['Normal'],vm.inputs[1])
    ed=N.new('ShaderNodeMapRange');ed.inputs[1].default_value=.995;ed.inputs[2].default_value=.90;ed.inputs[4].default_value=.55;L.new(vm.outputs['Value'],ed.inputs[0])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[7].default_value=tuple(min(1,x*.5+.5) for x in c[:3])+(1,);L.new(ed.outputs[0],mx.inputs[0]);L.new(rp.outputs[0],mx.inputs[6]);L.new(mx.outputs[2],b.inputs['Base Color'])
    n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=9 if not stone else 22;L.new(mp.outputs[0],n2.inputs[0]);bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.10 if not stone else .5;bp.inputs['Distance'].default_value=.02;L.new(n2.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    b.inputs['Subsurface Weight'].default_value=.22 if not stone else 0;b.inputs['Subsurface Radius'].default_value=c[:3];b.inputs['Subsurface Scale'].default_value=.10
    b.inputs['Roughness'].default_value=.34 if not stone else .7;b.inputs['Coat Weight'].default_value=.85 if not stone else .15;b.inputs['Coat Roughness'].default_value=.09;b.inputs['Coat IOR'].default_value=1.4
def brick(o_seed,col,stone=False):
    # 前の面が 浅く へこんだ 角丸の れんが
    import bmesh
    o=rbox(.965,.965,.62,.135,7);cut=rbox(.60,.60,.30,.10,6);cut.location=(0,0,.31+.105);md=o.modifiers.new('x','BOOLEAN');md.object=cut;md.operation='DIFFERENCE';md.solver='EXACT';cut.hide_render=True
    # へこみの ふちを 丸く
    p=rbox(.53,.53,.20,.095,6);p.location=(0,0,.235)
    for v in p.data.vertices:
        r=max(abs(v.co.x),abs(v.co.y))/.265
        if v.co.z>0:v.co.z+=.075*(1-r*r)
    ceramic(p,col if stone else BR[col],o_seed+3,stone)
    bv=o.modifiers.new('v','BEVEL');bv.width=.022;bv.segments=3;bv.limit_method='ANGLE';bv.angle_limit=.6
    ceramic(o,col,o_seed,stone);return o
if KIND[0]=='p':
    k=int(KIND[1]);s=reset();g=glyph(k)
    for m in ([0,2,7] if TEST else range(16)):
        for o in [o for o in bpy.data.objects if o.type=='MESH']:bpy.data.objects.remove(o)
        jelly(blob(m),*PC[k],g);shot(f'{KIND}_{m}')
elif KIND=='oj':
    s=reset();rng=np.random.default_rng(4);P=rng.normal(size=(9,3));P/=np.linalg.norm(P,axis=1)[:,None]
    def f(X,Y,Z):
        d=np.sqrt(X*X+Y*Y+(Z/.88)**2)-.455
        for i,p in enumerate(P):
            p=p.copy();p[2]=abs(p[2])+.75;p/=np.linalg.norm(p);q=p*.47;e=np.sqrt((X-q[0])**2+(Y-q[1])**2+(Z-q[2])**2)-(.09+.05*(i%3));d=-smin(-d,e,.05)
        return d
    o=sdf_mesh(f,.55,110);ceramic(o,'#8d89ac',2,True);shot('oj_0')
elif KIND[0]=='b':
    k=int(KIND[1])
    for v in ([0] if TEST else range(4)):s=reset();brick(v+k*7,BC[k],k==8);shot(f'{KIND}_{v}')
elif KIND=='sh':
    from random import Random
    R=Random(5)
    for i in range(8):
        s=reset();import bmesh
        if i<4: # しずく（まるの かけら）
            a=R.random()*6;f=lambda X,Y,Z,i=i:smin(np.sqrt(X*X+Y*Y+Z*Z)-(.2+.05*i),np.sqrt((X-.2*math.cos(i*2))**2+(Y-.2*math.sin(i*2))**2+Z*Z)-.10,.12);o=sdf_mesh(f,.5,70);jelly(o,'#e6e6ee','#8f8fa8',None)
        else:   # 焼き物の かけら
            bm=bmesh.new();n=5+i%3
            for j in range(n):
                t=j/n*6.283+R.random()*.5;r=.24+R.random()*.18
                for z in(-.09,.09):bm.verts.new((r*math.cos(t),r*math.sin(t),z+R.random()*.03))
            bmesh.ops.convex_hull(bm,input=bm.verts[:]);m=bpy.data.meshes.new('c');bm.to_mesh(m);o=bpy.data.objects.new('c',m);s.collection.objects.link(o);o.rotation_euler=(.5,.4,i);bv=o.modifiers.new('v','BEVEL');bv.width=.02;bv.segments=2;ceramic(o,'#e4e4ee',i)
        shot(f'sh_{i}')
