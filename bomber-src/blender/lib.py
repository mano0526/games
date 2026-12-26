# 舞台づくりの 共通の道具。座標：マス(x,y) → Blender X=x-7, Y=6-y, Z=上。1マス=1
import bpy,os,math,sys,json,numpy as np,mathutils as M
PH=os.environ.get('PH','');V3=M.Vector;W,H=15,13
rng=np.random.default_rng(7)
def reset(seed=7):
    global rng;bpy.ops.wm.read_factory_settings(use_empty=True);rng=np.random.default_rng(seed)
def link(o,c=None):(c or bpy.context.scene.collection).objects.link(o);return o
def cell(x,y):return x-7,6-y
# ---- ざらつき（値のノイズ） ----
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return((n^(n>>16))&0xffff)/65535.
def vn(p,f=1,s=0):
    p=np.asarray(p,float)*f;i=np.floor(p).astype(np.int64);u=p-i;u=u*u*u*(u*(u*6-15)+10);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+_h(i[...,0]+a,i[...,1]+b,i[...,2]+c,s)*np.where(a,u[...,0],1-u[...,0])*np.where(b,u[...,1],1-u[...,1])*np.where(c,u[...,2],1-u[...,2])
    return r
def fbm(p,f=1,o=4,s=0,g=.5):
    r=0;a=1;t=0
    for k in range(o):r=r+a*vn(p,f*2**k,s+k*17);t+=a;a*=g
    return r/t
# ---- 形 ----
def mesh(name,v,f,mats=(),uv=None,col=None,smooth=True,mi=None):
    m=bpy.data.meshes.new(name);f=np.asarray(f);n=f.shape[1];m.vertices.add(len(v));m.vertices.foreach_set('co',np.asarray(v,np.float32).ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel().astype(np.int32));m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,f.size,n,dtype=np.int32));m.polygons.foreach_set('use_smooth',np.full(len(f),smooth))
    if mi is not None:m.polygons.foreach_set('material_index',np.asarray(mi,np.int32))
    if uv is not None:m.uv_layers.new(name='u').data.foreach_set('uv',np.asarray(uv,np.float32)[f.ravel()].ravel())
    if col is not None:
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');c=np.ones((len(v),4),np.float32);c[:,:np.asarray(col).shape[1]]=col;a.data.foreach_set('color',c.ravel())
    for q in mats:m.materials.append(q)
    m.update();m.validate();return m
def obj(name,m,loc=(0,0,0),rot=(0,0,0),s=1):
    o=bpy.data.objects.new(name,m);o.location=loc;o.rotation_euler=rot;o.scale=(s,)*3 if np.isscalar(s) else s;return link(o)
def boxgrid(n,sx,sy,sz,r):
    """角の丸い箱を 細かい ますで。戻り値 点・法線・面（z=0 が底）"""
    V=[];F=[];ix={}
    g=np.linspace(-1,1,n+1)
    P=[];Q=[]
    for ax,sg in((0,1),(0,-1),(1,1),(1,-1),(2,1)):
        a,b=[k for k in range(3) if k!=ax];A,B=np.meshgrid(g,g,indexing='ij');p=np.zeros((n+1,n+1,3));p[...,ax]=sg;p[...,a]=A;p[...,b]=B
        o=len(P)*(n+1)**2;P.append(p.reshape(-1,3));i=np.arange((n+1)**2).reshape(n+1,n+1)+o;q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
        if (sg<0)^(ax==1):q=q[:,::-1]
        Q.append(q)
    P=np.concatenate(P);Q=np.concatenate(Q);k=np.round(P*1e5).astype(np.int64);_,u,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);P=P[u];Q=inv.ravel()[Q]
    h=np.array([sx/2,sy/2,sz/2]);p=P*h;c=np.clip(p,-(h-r),h-r);d=p-c;l=np.linalg.norm(d,axis=1,keepdims=True);N=np.where(l>1e-6,d/np.maximum(l,1e-9),0);p=c+N*r
    flat=l[:,0]<1e-6;return p+[0,0,sz/2],N,Q
# ---- 材質 ----
def mat(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;return m,nt,nt.nodes,nt.links,nt.nodes['Principled BSDF']
def img(p,nc=False):
    i=bpy.data.images.load(p,check_existing=True)
    if nc:i.colorspace_settings.name='Non-Color'
    return i
def N(nt,t,**k):
    n=nt.nodes.new(t)
    for a,v in k.items():
        if a[0]=='i' and a[1:].isdigit():n.inputs[int(a[1:])].default_value=v
        else:setattr(n,a,v)
    return n
def pbr(name,tex,scale=1,box=True,sat=1,val=1,tint=None,rough=1,bump=.3,hue=.5,gam=1,coord='Object',vary=.0,after=None):
    """スキャン材質。box=三方向から貼る"""
    m,nt,ns,L,b=mat(name);tc=N(nt,'ShaderNodeTexCoord');mp=N(nt,'ShaderNodeMapping');mp.inputs[3].default_value=(scale,)*3;L.new(tc.outputs[coord],mp.inputs[0])
    oi=N(nt,'ShaderNodeObjectInfo')
    ad=N(nt,'ShaderNodeVectorMath',operation='ADD');sc=N(nt,'ShaderNodeVectorMath',operation='SCALE');cx=N(nt,'ShaderNodeCombineXYZ');L.new(oi.outputs['Random'],cx.inputs[0]);L.new(oi.outputs['Random'],cx.inputs[1]);L.new(cx.outputs[0],sc.inputs[0]);sc.inputs[3].default_value=7.3;L.new(mp.outputs[0],ad.inputs[0]);L.new(sc.outputs[0],ad.inputs[1])
    def im(s,nc):
        n=N(nt,'ShaderNodeTexImage',image=img(f'{PH}/t/{tex}/{s}.jpg',nc))
        if box:n.projection='BOX';n.projection_blend=.25
        L.new(ad.outputs[0],n.inputs[0]);return n
    d=im('diff',0);hs=N(nt,'ShaderNodeHueSaturation');hs.inputs[0].default_value=hue;hs.inputs[1].default_value=sat;hs.inputs[2].default_value=val;L.new(d.outputs[0],hs.inputs[4]);c=hs.outputs[0]
    if gam!=1:g=N(nt,'ShaderNodeGamma');g.inputs[1].default_value=gam;L.new(c,g.inputs[0]);c=g.outputs[0]
    if tint:t=N(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');t.inputs[0].default_value=1;t.inputs[7].default_value=(*tint,1);L.new(c,t.inputs[6]);c=t.outputs[2]
    if vary:
        t=N(nt,'ShaderNodeHueSaturation');mr=N(nt,'ShaderNodeMapRange');mr.inputs[3].default_value=1-vary;mr.inputs[4].default_value=1+vary;L.new(oi.outputs['Random'],mr.inputs[0]);L.new(mr.outputs[0],t.inputs[2]);L.new(c,t.inputs[4]);c=t.outputs[0]
    r=im('rough',1);rm=N(nt,'ShaderNodeMath',operation='MULTIPLY');rm.inputs[1].default_value=rough;L.new(r.outputs[0],rm.inputs[0]);L.new(rm.outputs[0],b.inputs['Roughness'])
    bp=N(nt,'ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;h=im('disp',1);L.new(h.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    if after:c=after(nt,L,b,c,tc,h)
    L.new(c,b.inputs['Base Color']);return m
# ---- 草 ----
def blade_mat(name,a,b,tip,trans=.35,rough=.5):
    """Col.r=根元0〜先1, Col.g=株ごとの色むら"""
    m,nt,ns,L,p=mat(name);at=N(nt,'ShaderNodeAttribute',attribute_name='Col');sp=N(nt,'ShaderNodeSeparateColor');L.new(at.outputs[0],sp.inputs[0])
    x=N(nt,'ShaderNodeMix',data_type='RGBA');x.inputs[6].default_value=(*a,1);x.inputs[7].default_value=(*b,1);L.new(sp.outputs[1],x.inputs[0])
    # 場所による 大きな色むら
    g=N(nt,'ShaderNodeNewGeometry');nz=N(nt,'ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.55;L.new(g.outputs['Position'],nz.inputs[0]);hs=N(nt,'ShaderNodeHueSaturation');mr=N(nt,'ShaderNodeMapRange');mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.72;mr.inputs[4].default_value=1.25;L.new(nz.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],hs.inputs[2]);L.new(x.outputs[2],hs.inputs[4])
    y=N(nt,'ShaderNodeMix',data_type='RGBA');y.inputs[7].default_value=(*tip,1);pw=N(nt,'ShaderNodeMath',operation='POWER');pw.inputs[1].default_value=2.5;L.new(sp.outputs[0],pw.inputs[0]);ml=N(nt,'ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=.6;L.new(pw.outputs[0],ml.inputs[0]);L.new(ml.outputs[0],y.inputs[0]);L.new(hs.outputs[0],y.inputs[6])
    dk=N(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');dk.inputs[0].default_value=1;r=N(nt,'ShaderNodeMapRange');r.inputs[3].default_value=.35;r.inputs[2].default_value=.7;L.new(sp.outputs[0],r.inputs[0]);L.new(y.outputs[2],dk.inputs[6]);L.new(r.outputs[0],dk.inputs[7])
    L.new(dk.outputs[2],p.inputs['Base Color']);p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=.25
    t=N(nt,'ShaderNodeBsdfTranslucent');L.new(y.outputs[2],t.inputs[0]);mx=N(nt,'ShaderNodeMixShader');mx.inputs[0].default_value=trans;L.new(p.outputs[0],mx.inputs[1]);L.new(t.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],ns['Material Output'].inputs[0]);return m
def patch(name,m,n,hgt,wid,lean=.5,size=1.,clump=0,r=None,hv=.4):
    """size×size の草のかたまり。1本=5点"""
    r=r or rng;p=r.uniform(-size/2,size/2,(n,2))
    if clump:
        c=r.uniform(-size/2,size/2,(clump,2));p=c[r.integers(0,clump,n)]+r.normal(0,.035*size,(n,2))
    a=r.uniform(0,6.283,n);h=hgt*(1-hv+2*hv*r.random(n));w=wid*r.uniform(.7,1.3,n);ln=lean*h*r.uniform(.2,1.2,n);fa=a+r.normal(0,.6,n);ex,ey=np.cos(a+1.57)*w/2,np.sin(a+1.57)*w/2;dx,dy=np.cos(fa)*ln,np.sin(fa)*ln
    v=np.zeros((n,5,3));z=np.zeros(n)
    v[:,0]=np.stack([p[:,0]-ex,p[:,1]-ey,z],1);v[:,1]=np.stack([p[:,0]+ex,p[:,1]+ey,z],1)
    k=.3;v[:,2]=np.stack([p[:,0]+ex*.8+dx*k,p[:,1]+ey*.8+dy*k,h*.62],1);v[:,3]=np.stack([p[:,0]-ex*.8+dx*k,p[:,1]-ey*.8+dy*k,h*.62],1);v[:,4]=np.stack([p[:,0]+dx,p[:,1]+dy,h*(1-.12*lean)],1)
    i=np.arange(n)*5;f=np.concatenate([np.stack([i,i+1,i+2],1),np.stack([i,i+2,i+3],1),np.stack([i+3,i+2,i+4],1)]);g=r.random(n);c=np.zeros((n,5,3));c[:,2:4,0]=.62;c[:,4,0]=1;c[...,1]=g[:,None];return mesh(name,v.reshape(-1,3),f,[m],col=c.reshape(-1,3))
# ---- 写し取りモデル ----
_a={}
def asset(n,pick=None,skip=()):
    """名前に pick を ふくむ メッシュの一覧（原点を 底の まん中へ）"""
    k=(n,pick)
    if k in _a:return _a[k]
    with bpy.data.libraries.load(f'{PH}/m/{n}/{n}.blend',link=False) as(a,b):b.objects=[o for o in a.objects if (pick is None or pick in o) and not any(s in o for s in skip)]
    out=[]
    for o in b.objects:
        if not o or o.type!='MESH':continue
        me=o.data;v=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);mw=np.array(o.matrix_world);v=v@mw[:3,:3].T+mw[:3,3];mn,mx=v.min(0),v.max(0);v-=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,mn[2]];me.vertices.foreach_set('co',v.astype(np.float32).ravel());me.update();out.append((o.name,me,mx-mn))
    _a[k]=out;return out
def tone(name_part,sat=1,val=1,hue=.5):
    """読みこんだ材質の 色を なおす"""
    for m in bpy.data.materials:
        if name_part in m.name and m.use_nodes and not m.get('tn'):
            m['tn']=1;nt=m.node_tree
            for b in [n for n in nt.nodes if n.type=='BSDF_PRINCIPLED']:
                i=b.inputs['Base Color']
                if i.is_linked:s=i.links[0].from_socket;h=N(nt,'ShaderNodeHueSaturation');h.inputs[0].default_value=hue;h.inputs[1].default_value=sat;h.inputs[2].default_value=val;nt.links.new(s,h.inputs[4]);nt.links.new(h.outputs[0],i)
# ---- 光と 写真機 ----
CAM=dict(el=56,fov=15,dist=48.6,ty=-.12,tz=.1,aspect=2.2)
def camera(rx=4096,**k):
    c=dict(CAM,**k);sc=bpy.context.scene;o=link(bpy.data.objects.new('cam',bpy.data.cameras.new('cam')));e=math.radians(c['el']);t=V3((0,c['ty'],c['tz']));o.location=t+V3((0,-math.cos(e),math.sin(e)))*c['dist'];o.rotation_euler=(math.radians(90-c['el']),0,0)
    d=o.data;d.sensor_fit='VERTICAL';d.angle_y=math.radians(c['fov']);d.clip_start=1;d.clip_end=300;sc.camera=o;sc.render.resolution_x=rx;sc.render.resolution_y=int(round(rx/c['aspect']/8))*8;sc.render.resolution_percentage=100
    c['aspect']=sc.render.resolution_x/sc.render.resolution_y;c['pos']=[o.location.x,o.location.z,-o.location.y];c['tgt']=[t.x,t.z,-t.y];return c
def sun(dirv,e,col,ang=1.2):
    l=link(bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')));l.data.energy=e;l.data.color=col;l.data.angle=math.radians(ang);l.rotation_euler=(-V3(dirv)).to_track_quat('-Z','Y').to_euler();return l
def world(hdr=None,strength=1,rot=0,tint=None,col=(.5,.7,1)):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];bg.inputs[1].default_value=strength
    if hdr:
        e=N(nt,'ShaderNodeTexEnvironment',image=img(f'{PH}/h/{hdr}.hdr'));tc=N(nt,'ShaderNodeTexCoord');mp=N(nt,'ShaderNodeMapping');mp.inputs[2].default_value=(0,0,math.radians(rot));nt.links.new(tc.outputs[0],mp.inputs[0]);nt.links.new(mp.outputs[0],e.inputs[0]);c=e.outputs[0]
        # 空の 強い太陽は けずる（影は 別の光で 作る）
        mn=N(nt,'ShaderNodeVectorMath',operation='MINIMUM');mn.inputs[1].default_value=(3,3,3);nt.links.new(c,mn.inputs[0]);c=mn.outputs[0]
        if tint:t=N(nt,'ShaderNodeVectorMath',operation='MULTIPLY');t.inputs[1].default_value=tint;nt.links.new(c,t.inputs[0]);c=t.outputs[0]
        nt.links.new(c,bg.inputs[0])
    else:bg.inputs[0].default_value=(*col,1)
    return w
def render(path,spp=48,mode='full',bounces=5):
    """mode full=全部の光(EXR 多層) / sun=太陽の 直接の光だけ"""
    sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=spp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL';c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.max_bounces=bounces;c.diffuse_bounces=min(3,bounces);c.glossy_bounces=min(2,bounces);c.transmission_bounces=4;c.transparent_max_bounces=12;c.sample_clamp_indirect=4;c.sample_clamp_direct=12;c.caustics_reflective=c.caustics_refractive=False;c.film_exposure=1;c.pixel_filter_type='BLACKMAN_HARRIS';c.filter_width=1.3
    c.use_fast_gi=False;sc.render.use_persistent_data=True;vl=sc.view_layers[0];sc.view_settings.view_transform='Raw';sc.render.film_transparent=False
    im=sc.render.image_settings;
    try:im.media_type='MULTI_LAYER_IMAGE'
    except Exception:pass
    im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16' if mode!='full' else '32';im.exr_codec='ZIP'
    if mode=='full':vl.use_pass_z=True;vl.use_pass_normal=True;vl.use_pass_diffuse_color=True;vl.use_pass_emit=True
    st=None
    if mode=='sun':
        c.max_bounces=c.diffuse_bounces=c.glossy_bounces=0;c.transmission_bounces=0;st=sc.world.node_tree.nodes['Background'].inputs[1].default_value;sc.world.node_tree.nodes['Background'].inputs[1].default_value=0;vl.use_pass_z=vl.use_pass_normal=vl.use_pass_diffuse_color=vl.use_pass_emit=False
    if os.environ.get('BOX'):x0,y0,x1,y1=map(float,os.environ['BOX'].split(','));sc.render.use_border=sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=x0,x1,1-y1,1-y0
    sc.render.filepath=path;bpy.ops.render.render(write_still=True)
    if st is not None:sc.world.node_tree.nodes['Background'].inputs[1].default_value=st
