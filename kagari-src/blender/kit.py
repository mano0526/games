# 背景づくりの道具。単位 m。カメラは y=-13 から 奥（+y）を見る。人が立つのは y=0
import bpy,os,math,random,json,sys
from mathutils import Vector,Matrix
PH=os.environ['PH'];OUT=os.environ.get('OUT','/tmp');Q=os.environ.get('Q','lo');W,H=(2560,1440) if Q=='hi' else (1024,576)
SPP=int(os.environ.get('SPP',160 if Q=='hi' else 40))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=random.Random(5)
FIRE=[];ENV=[]
def mat(n,sc=1.0,tint=(1,1,1),disp=.05,rough=1,box=True,hue=None,moss=0,gain=1,per=0):
    k=f'{n}_{sc}_{tint}_{disp}_{moss}_{gain}_{per}'
    if k in bpy.data.materials:return bpy.data.materials[k]
    m=bpy.data.materials.new(k);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];d=f'{PH}/t/{n}/'
    tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/sc,)*3
    geo=N.new('ShaderNodeNewGeometry');L.new(geo.outputs['Position'],mp.inputs['Vector'])
    if per:
        oi=N.new('ShaderNodeObjectInfo');wn=N.new('ShaderNodeTexWhiteNoise');wn.noise_dimensions='1D';L.new(oi.outputs['Random'],wn.inputs['W']);sv=N.new('ShaderNodeVectorMath');sv.operation='SCALE';sv.inputs[3].default_value=7;L.new(wn.outputs['Color'],sv.inputs[0]);L.new(sv.outputs[0],mp.inputs['Location'])
    def img(f,cs):
        p=next((d+f+e for e in('.jpg','.png') if os.path.exists(d+f+e)),None)
        if not p:return None
        i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(p,check_existing=True);i.image.colorspace_settings.name=cs;i.projection='BOX';i.projection_blend=.15;L.new(mp.outputs[0],i.inputs[0]);return i
    a=img('diff','sRGB');r=img('rough','Non-Color');n_=img('disp','Non-Color')
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L.new(a.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*[c*gain for c in tint],1);out=mx.outputs[2]
    # 大きな むらと よごれ（くり返しを こわす）
    no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.55;no.inputs['Detail'].default_value=5;L.new(geo.outputs['Position'],no.inputs[0]);cr=N.new('ShaderNodeMapRange');cr.inputs[1].default_value=.3;cr.inputs[2].default_value=.72;cr.inputs[3].default_value=.42;cr.inputs[4].default_value=1.18;L.new(no.outputs[0],cr.inputs[0])
    m2=N.new('ShaderNodeMix');m2.data_type='RGBA';m2.blend_type='MULTIPLY';m2.inputs[0].default_value=1;L.new(out,m2.inputs[6]);L.new(cr.outputs[0],m2.inputs[7]);out=m2.outputs[2]
    if per:
        o2=N.new('ShaderNodeObjectInfo');r2=N.new('ShaderNodeMapRange');r2.inputs[3].default_value=1-per;r2.inputs[4].default_value=1+per*.7;L.new(o2.outputs['Random'],r2.inputs[0]);m4=N.new('ShaderNodeMix');m4.data_type='RGBA';m4.blend_type='MULTIPLY';m4.inputs[0].default_value=1;L.new(out,m4.inputs[6]);L.new(r2.outputs[0],m4.inputs[7]);out=m4.outputs[2]
    if moss:
        ms=N.new('ShaderNodeTexNoise');ms.inputs['Scale'].default_value=1.7;ms.inputs['Detail'].default_value=9;L.new(geo.outputs['Position'],ms.inputs[0]);sep=N.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Position'],sep.inputs[0]);mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=0;mr.inputs[2].default_value=2.4;mr.inputs[3].default_value=.13*moss;mr.inputs[4].default_value=-.06;L.new(sep.outputs[2],mr.inputs[0]);ad=N.new('ShaderNodeMath');L.new(ms.outputs[0],ad.inputs[0]);L.new(mr.outputs[0],ad.inputs[1]);st=N.new('ShaderNodeMapRange');st.inputs[1].default_value=.56;st.inputs[2].default_value=.68;L.new(ad.outputs[0],st.inputs[0]);m3=N.new('ShaderNodeMix');m3.data_type='RGBA';L.new(st.outputs[0],m3.inputs[0]);L.new(out,m3.inputs[6]);m3.inputs[7].default_value=(.045,.075,.03,1);out=m3.outputs[2]
    L.new(out,b.inputs['Base Color'])
    if r:
        q=N.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=rough;L.new(r.outputs[0],q.inputs[0]);L.new(q.outputs[0],b.inputs['Roughness'])
    if n_:
        bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.9;bp.inputs['Distance'].default_value=disp;L.new(n_.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def flat(n,c,rough=.6,metal=0,em=0,emc=None):
    m=bpy.data.materials.get(n) or bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if em:b.inputs['Emission Color'].default_value=(*(emc or c),1);b.inputs['Emission Strength'].default_value=em
    return m
def obj(n,v,f,m=None,loc=(0,0,0)):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.location=loc
    if m:me.materials.append(m)
    return o
def noise3(p):
    from mathutils import noise;return noise.noise(Vector(p))
def block(x,y,z,sx,sy,sz,m,rot=0,bev=.03,j=.012,seg=3):
    # 角の丸い・少し欠けた 石
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(sx-.014,sy-.014,sz-.014);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=min(bev,sx*.2,sy*.2,sz*.2)*R.uniform(.7,1.4);b.segments=2;s=o.modifiers.new('s','SUBSURF');s.subdivision_type='SIMPLE';s.levels=s.render_levels=seg
    bpy.ops.object.modifier_apply(modifier='b');bpy.ops.object.modifier_apply(modifier='s');sd=R.random()*50
    for v in o.data.vertices:
        c=v.co;q=noise3((c.x*2.3+sd,c.y*2.3,c.z*2.3))*j*2.2+noise3((c.x*8+sd,c.y*8,c.z*8))*j;v.co=c+c.normalized()*q
        e=sum(1 for a,h in((c.x,sx/2),(c.y,sy/2),(c.z,sz/2)) if abs(a)>h-.05)
        if e>=2:
            t=noise3((c.x*4+sd,c.y*4+9,c.z*4))
            if t>.12:v.co-=c.normalized()*(t-.12)*.16
    o.location=(x,y,z);o.rotation_euler=(R.uniform(-.008,.008),R.uniform(-.008,.008),rot+R.uniform(-.012,.012));o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def wall(x0,x1,z0,z1,y,m,disp,holes=(),res=.03,facing=-1,sc=2):
    # 高さの絵で 本当に へこませた壁。holes＝[(x,幅,高さ)] の 尖ったアーチを ぬく
    import numpy as np;im=bpy.data.images.load(next(p for p in(f'{PH}/t/{disp[0]}/disp.jpg',f'{PH}/t/{disp[0]}/disp.png') if os.path.exists(p)),check_existing=True);w,h=im.size;a=np.empty(w*h*4,dtype=np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,4)[:,:,0];nx=int((x1-x0)/res)+1;nz=int((z1-z0)/res)+1
    X,Z=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(z0,z1,nz));u=((X/disp[1])%1*(w-1)).astype(int);v=((Z/disp[1])%1*(h-1)).astype(int);D=(a[v,u]-.5)*disp[2]
    ok=np.ones_like(X,bool)
    for hx,hw,hh in holes:
        d=np.abs(X-hx);sp=hh-hw*.9;inn=(d<hw/2)&(Z<sp);r=hw*1.0;ar=(Z>=sp)&(((d+ (r-hw/2))**2+(Z-sp)**2)<r*r)&(d<hw/2);ok&=~(inn|ar)
    vs=np.stack([X,np.full_like(X,y)+facing*D,Z],-1).reshape(-1,3);idx=np.arange(nx*nz).reshape(nz,nx);q=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4);k=ok.reshape(-1)[q].all(1);q=q[k]
    if facing>0:q=q[:,::-1]
    o=obj('wall',vs.tolist(),q.tolist(),m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def floor(x0,x1,y0,y1,m,disp,res=.03):
    import numpy as np;im=bpy.data.images.load(next(p for p in(f'{PH}/t/{disp[0]}/disp.jpg',f'{PH}/t/{disp[0]}/disp.png') if os.path.exists(p)),check_existing=True);w,h=im.size;a=np.empty(w*h*4,dtype=np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,4)[:,:,0];nx=int((x1-x0)/res)+1;ny=int((y1-y0)/res)+1;X,Y=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(y0,y1,ny));u=((X/disp[1])%1*(w-1)).astype(int);v=((Y/disp[1])%1*(h-1)).astype(int);D=(a[v,u]-.6)*disp[2]
    vs=np.stack([X,Y,D],-1).reshape(-1,3);idx=np.arange(nx*ny).reshape(ny,nx);q=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4);o=obj('floor',vs.tolist(),q.tolist(),m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def arch(x,w,h,y,m,dep=.7,t=.42,n=7):
    # 柱石と くさび石で 組んだ 尖りアーチ
    sp=h-w*.9;z=0;i=0
    while z<sp-.05:
        s=min(R.uniform(.34,.5),sp-z)
        for sd in(-1,1):block(x+sd*(w/2+t/2+(.05 if i%2 else 0)),y,z+s/2,t+(.1 if i%2 else 0),dep,s,m,bev=.035)
        z+=s;i+=1
    r=w;amax=math.acos((r-w/2)/r)
    for sd in(-1,1):
        for k in range(n):
            a=(k+.5)/n*amax;cx=x-sd*(r-w/2);px=cx+sd*(r+t/2)*math.cos(a);pz=sp+(r+t/2)*math.sin(a);o=block(0,0,0,t,dep,(r+t/2)*amax/n,m,bev=.03);o.location=(px,y,pz);o.rotation_euler=(0,-a if sd>0 else a,0)
    block(x,y-.05,sp+math.sqrt(max(.01,(r+t/2)**2-(r-w/2)**2))+.02,.34,dep+.12,.55,m,bev=.04)
def pillar(x,y,r,h,m,sq=0,cap=1):
    z=0
    block(x,y,.16,r*2.9,r*2.9,.32,m,bev=.05);block(x,y,.44,r*2.5,r*2.5,.26,m,bev=.06);z=.57
    while z<h-.6:
        s=min(R.uniform(.42,.6),h-.6-z);bpy.ops.mesh.primitive_cylinder_add(vertices=40 if not sq else 8,radius=r,depth=s-.012);o=bpy.context.object;b=o.modifiers.new('b','BEVEL');b.width=.022;b.segments=2;b.limit_method='ANGLE';bpy.ops.object.modifier_apply(modifier='b');sb=o.modifiers.new('s','SUBSURF');sb.subdivision_type='SIMPLE';sb.levels=2;bpy.ops.object.modifier_apply(modifier='s');sd=R.random()*40
        for v in o.data.vertices:
            c=v.co;v.co=c+Vector((c.x,c.y,0)).normalized()*(noise3((c.x*3+sd,c.y*3,c.z*3))*.03) if (c.x or c.y) else c
            t=noise3((c.x*5+sd,c.y*5,c.z*5+4))
            if abs(c.z)>s/2-.05 and t>.15:v.co-=Vector((c.x,c.y,0)).normalized()*(t-.15)*.22
        o.location=(x+R.uniform(-.008,.008),y,z+s/2);o.rotation_euler=(0,0,R.random()*6);o.data.materials.append(m)
        for p in o.data.polygons:p.use_smooth=True
        z+=s
    if cap:block(x,y,h-.45,r*2.4,r*2.4,.3,m,bev=.07);block(x,y,h-.15,r*3,r*3,.3,m,bev=.05)
def model(n,loc,s=1,rot=0,only=None,skip=None):
    f=f'{PH}/m/{n}/{n}.blend'
    with bpy.data.libraries.load(f) as (a,b):b.objects=[o for o in a.objects if (not only or any(k in o for k in only)) and not (skip and any(k in o for k in skip))]
    e=bpy.data.objects.new(n,None);S.collection.objects.link(e);L=[]
    for o in b.objects:
        if o is None:continue
        S.collection.objects.link(o);L.append(o)
    for o in L:
        if o.parent not in L:o.parent=e
    e.location=loc;e.scale=(s,)*3 if not isinstance(s,tuple) else s;e.rotation_euler=(0,0,rot) if not isinstance(rot,tuple) else rot;return e
def chain(x,y,z0,z1,m,r=.045,sway=0):
    z=z1;i=0
    while z>z0:
        bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=r*.24,major_segments=20,minor_segments=8);o=bpy.context.object;o.scale=(.72,1.25,1);o.rotation_euler=(math.pi/2,0,math.pi/2*(i%2)+R.uniform(-.2,.2));o.location=(x+math.sin((z1-z)*1.5)*sway,y,z);o.data.materials.append(m)
        for p in o.data.polygons:p.use_smooth=True
        z-=r*1.9;i+=1
def light(k,loc,e,c,size=.12,lst=None,rot=None,sx=None):
    l=bpy.data.lights.new('l',k);l.energy=e;l.color=c
    if k=='POINT':l.shadow_soft_size=size
    if k=='AREA':l.size=size;l.shape='RECTANGLE' if sx else 'SQUARE'
    if k=='AREA' and sx:l.size_y=sx
    if k=='SPOT':l.shadow_soft_size=size;l.spot_size=sx or 1;l.spot_blend=.6
    o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc
    if rot:o.rotation_euler=rot
    lst.append(o);return o
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
TOR=[]
def torch(x,y,z,e=300,m=None,wallside=1,c=(1,.42,.13)):
    m=m or mat('rusty_metal_02',.6,(.35,.33,.35),gain=.8);wd=flat('char',(.02,.014,.012),.9)
    def cyl(p,q,r0,r1,mm,v=16):
        d=Vector(q)-Vector(p);bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r0,radius2=r1,depth=d.length);o=bpy.context.object;o.location=(Vector(p)+Vector(q))/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(mm)
        for f in o.data.polygons:f.use_smooth=True
    cyl((x,y-.28*wallside,z-.75),(x,y-.36*wallside,z-.05),.035,.055,mat('medieval_wood',.5,(.5,.4,.35)));cyl((x,y,z-.5),(x,y-.31*wallside,z-.5),.022,.022,m)
    cyl((x,y-.35*wallside,z-.12),(x,y-.36*wallside,z+.05),.07,.115,m);cyl((x,y-.36*wallside,z-.02),(x,y-.36*wallside,z+.08),.08,.06,wd)
    for k in range(6):
        a=k/6*6.283;cyl((x+math.cos(a)*.1,y-.36*wallside+math.sin(a)*.1,z-.03),(x+math.cos(a)*.135,y-.36*wallside+math.sin(a)*.135,z+.17),.011,.007,m,6)
    p=(x,y-.36*wallside,z+.27);light('POINT',p,e,c,.13,FIRE);TOR.append((p,1))
def cam(w=11.0,hz=.37):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=(0,-13,1.7);o.rotation_euler=(math.pi/2,0,0);c.sensor_width=36;c.lens=36*13/w;c.shift_y=-(.5-hz)*9/16;S.camera=o;return o
def render(name,world=(.004,.005,.009),sky=None):
    import numpy as np,OpenEXR
    S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.use_adaptive_sampling=True;C.adaptive_threshold=.02;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=7;C.diffuse_bounces=5;C.glossy_bounces=3;C.sample_clamp_indirect=4;C.caustics_reflective=False;C.caustics_refractive=False
    S.render.resolution_x=W;S.render.resolution_y=H;S.render.threads_mode='AUTO';S.view_settings.view_transform='Raw'
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(*world,1)
    if sky:sky(w.node_tree,bg)
    S.render.image_settings.file_format='OPEN_EXR';S.render.image_settings.color_mode='RGB';S.render.image_settings.color_depth='16'
    S.view_layers[0].use_pass_z=False;G=[('env',ENV,FIRE,1),('fire',FIRE,ENV,0)]
    only=os.environ.get('ONLY')
    for n,on,off,wd in G:
        if only and n not in only:continue
        for l in on:l.hide_render=False
        for l in off:l.hide_render=True
        bg.inputs[1].default_value=wd;S.render.filepath=f'{OUT}/{name}_{n}_{Q}.exr';bpy.ops.render.render(write_still=True)
    # 奥行き：1標本で y だけを 色に
    dm=bpy.data.materials.new('dep');dm.use_nodes=True;t=dm.node_tree;t.nodes.clear();g=t.nodes.new('ShaderNodeNewGeometry');s=t.nodes.new('ShaderNodeSeparateXYZ');e=t.nodes.new('ShaderNodeEmission');o=t.nodes.new('ShaderNodeOutputMaterial');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-13;mr.inputs[2].default_value=27;t.links.new(g.outputs[0],s.inputs[0]);t.links.new(s.outputs[1],mr.inputs[0]);t.links.new(mr.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],o.inputs[0])
    if not only or 'dep' in only:
        # 光る材質は ふつう 全部の面が 照明として 数えられ 14GB使う。emission_sampling を 切る
        def swap(t):
            t.nodes.clear();N=t.nodes.new;L=t.links.new;g=N('ShaderNodeNewGeometry');s=N('ShaderNodeSeparateXYZ');mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=-13;mr.inputs[2].default_value=27;e=N('ShaderNodeEmission');o=N('ShaderNodeOutputMaterial');L(g.outputs[0],s.inputs[0]);L(s.outputs[1],mr.inputs[0]);L(mr.outputs[0],e.inputs[0]);L(e.outputs[0],o.inputs[0])
        for m in bpy.data.materials:
            m.use_nodes=True;swap(m.node_tree);m.cycles.emission_sampling='NONE'
        C.samples=4;C.use_denoising=False;bg.inputs[1].default_value=0;S.render.filepath=f'{OUT}/{name}_dep_{Q}.exr';bpy.ops.render.render(write_still=True)
    from bpy_extras.object_utils import world_to_camera_view as wc
    json.dump({'torch':[[*wc(S,S.camera,Vector(p))[:2],p[1],s] for p,s in TOR]},open(f'{OUT}/{name}.json','w'))

def flags(x0,x1,y0,y1,m,row=(.55,.85),col=(.6,1.35),seg=4,gap=None):
    # 1枚ずつ 形も高さも ちがう 石だたみ
    o=obj('soil',[(x0,y0,-.05),(x1,y0,-.05),(x1,y1,-.05),(x0,y1,-.05)],[(0,1,2,3)],gap or flat('soil',(.012,.011,.013),.95));y=y0
    while y<y1:
        d=R.uniform(*row);x=x0-R.random()
        while x<x1:
            w=R.uniform(*col)
            if not(R.random()<.012):
                near=y<1.5;b=block(x+w/2,y+d/2,-.11+R.uniform(-.014,.014),w-.012,d-.012,.22,m,bev=.028,j=.007,seg=seg if near else 3);b.rotation_euler=(R.uniform(-.012,.012),R.uniform(-.012,.012),R.uniform(-.006,.006))
            x+=w
        y+=d
