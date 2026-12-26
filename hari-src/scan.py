# 藁の山と土の床を 本物の形で作り、真上から撮って材質（色・向き・高さ・かげ）にする
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from common import *
import bpy, OpenEXR
what=sys.argv[-1]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name,V,F,col=None,smooth_=True):
    m=bpy.data.meshes.new(name); m.vertices.add(len(V)); m.vertices.foreach_set('co',np.asarray(V,np.float32).ravel())
    F=np.asarray(F); m.loops.add(F.size); m.loops.foreach_set('vertex_index',F.ravel().astype(np.int32)); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start',np.arange(0,F.size,F.shape[1],dtype=np.int32))
    m.update(calc_edges=True); m.polygons.foreach_set('use_smooth',np.full(len(F),smooth_))
    if col is not None:
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=np.ones((len(V),4),np.float32); c[:,:3]=col; a.data.foreach_set('color',c.ravel())
    o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); return o
def mat(o):
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); d=nt.nodes.new('ShaderNodeBsdfDiffuse'); a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='Col'; nt.links.new(a.outputs[0],d.inputs[0]); nt.links.new(d.outputs[0],out.inputs[0]); o.data.materials.append(m)
def shoot(name,size,res,spp,nscale=1):
    sc=bpy.context.scene; cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); cam.data.type='ORTHO'; cam.data.ortho_scale=size; cam.location=(size/2,size/2,3); sc.camera=cam
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=1
    sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_adaptive_sampling=False; sc.cycles.use_denoising=False; sc.cycles.max_bounces=3; sc.render.resolution_x=sc.render.resolution_y=res; sc.render.filter_size=1.0; sc.cycles.pixel_filter_type='BOX'
    vl=bpy.context.view_layer; vl.use_pass_diffuse_color=True; vl.use_pass_normal=True; vl.use_pass_z=True; vl.use_pass_ambient_occlusion=True; w.light_settings.distance=.08
    s=sc.render.image_settings
    try: s.media_type='MULTI_LAYER_IMAGE'
    except Exception: pass
    s.file_format='OPEN_EXR_MULTILAYER'; s.color_depth='32'; sc.render.filepath=f'{OUT}/{name}_raw.exr'
    if not os.environ.get('REUSE'): bpy.ops.render.render(write_still=True)
    P={p.name().split('.')[-1]:[v.pixels for v in p.channels.values()] for p in OpenEXR.File(f'{OUT}/{name}_raw.exr').parts}
    st=lambda L:L[0] if L[0].ndim==3 else np.stack(L,-1)
    col=st(P['Diffuse Color']); nn=st(P['Normal']); z=P['Depth'][0]; ao=st(P['Ambient Occlusion'])[...,0]
    z=np.where(z>1e3,3.0,z); z=3-z
    return col[...,:3],nn[...,:3],z,ao
def wrap(P,L,size):
    """はしをまたぐ物を 反対がわにも置く"""
    out=[np.arange(len(P))]; off=[np.zeros((len(P),3))]
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            if dx or dy:
                Q=P+np.array([dx*size,dy*size,0]); m=L*.6+.02
                k=np.where((Q[:,0]>-m)&(Q[:,0]<size+m)&(Q[:,1]>-m)&(Q[:,1]<size+m))[0]; out.append(k); off.append(np.tile([dx*size,dy*size,0.],(len(k),1)))
    return np.concatenate(out),np.concatenate(off)
def straw_cols(n,rng,age=0.):
    base=lin(np.array([[205,172,104],[222,194,132],[186,148,82],[168,128,70],[196,176,120],[150,140,84],[126,92,52]])/255); p=np.array([.27,.2,.2,.12,.1,.06,.05])
    c=base[rng.choice(7,n,p=p)]*rng.uniform(.78,1.15,(n,1)); return c*(1-age)+age*c.mean(1,keepdims=True)*[1,.92,.8]
reset(); rng=np.random.default_rng(5)
if what=='hay':
    size=1.2;n=17000
    P=np.c_[rng.random((n,2))*size,rng.random(n)*.10]; th=rng.uniform(0,np.pi,n); sw=.9*np.sin(P[:,0]/size*2*np.pi)*np.cos(P[:,1]/size*2*np.pi); th=np.where(rng.random(n)<.6,sw+rng.normal(0,.55,n),th)
    D=np.c_[np.cos(th),np.sin(th),rng.normal(0,.16,n)]; L=rng.uniform(.1,.34,n); R=rng.uniform(.0014,.0027,n); fl=np.where(rng.random(n)<.35,.25,.85); R=np.where(fl<.5,R*1.6,R)
    P[:,2]*=1-.25*(1+np.sin(P[:,0]/size*4*np.pi+1)*np.sin(P[:,1]/size*2*np.pi))/2
    k,off=wrap(P,L,size); 
    # 同じ藁の写しは 同じまがり方にするため 先に全部つくってから写す
    V,F,idx,t,a=straws(P,D,L,R,rng,seg=8,flat=fl); vs=len(V)//n; C=straw_cols(n,rng)[idx]
    node=np.exp(-((np.abs(t)-.22)/.012)**2); C=C*(1-.45*node[:,None]); C*=(1-.18*np.cos(a*2*np.pi*3+idx)[:,None]*.5)
    V=V.reshape(n,vs,3)[k]+off[:,None]; C=C.reshape(n,vs,3)[k]; f0=F[:len(F)//n]; F=(f0[None]+(np.arange(len(k))*vs)[:,None,None]).reshape(-1,4)
    mat(mesh('s',V.reshape(-1,3),F,C.reshape(-1,3)))
    mat(mesh('g',[[-1,-1,-.03],[3,-1,-.03],[3,3,-.03],[-1,3,-.03]],[[0,1,2,3]],np.tile(lin([.25,.17,.09]),(4,1))))
    col,nn,h,ao=shoot('hay',size,2048,24)
    h=np.clip((h+.03)/.14,0,1); save('hay_c',srgb(col*(.35+.65*ao[...,None]**1.0)),86); save('hay_n',nn*.5+.5,90); save('hay_h',h,85); print('hay',h.mean(),ao.mean())
if what=='floor':
    size=2.0; N=700; g=np.linspace(0,size,N); X,Y=np.meshgrid(g,g)
    H=fnoise(N-1,2.6,seed=1); H=np.pad(H,((0,1),(0,1)),'wrap'); H2=np.pad(fnoise(N-1,1.7,seed=2,lo=12),((0,1),(0,1)),'wrap'); Z=H*.006+H2*.0022
    M=np.pad(fnoise(N-1,2.2,seed=3),((0,1),(0,1)),'wrap'); base=mix(np.broadcast_to(lin([.44,.34,.245]),(N,N,3)),np.broadcast_to(lin([.29,.215,.15]),(N,N,3)),smooth(-1,1.4,M))*(1+.10*H2[...,None])
    i=np.arange((N-1)*N).reshape(N-1,N)[:,:-1].ravel(); F=np.c_[i,i+1,i+N+1,i+N]
    mat(mesh('g',np.c_[X.ravel(),Y.ravel(),Z.ravel()],F,base.reshape(-1,3)))
    # 小石
    n=2600; P=np.c_[rng.random((n,2))*size,np.zeros(n)]; r=rng.lognormal(-6.0,.55,n).clip(.0012,.013); 
    import mathutils
    import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); iv=np.array([v.co[:] for v in bm.verts]); iff=np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free()
    def gz(P): return Z[(P[:,1]/size*(N-1)).astype(int)%(N-1),(P[:,0]/size*(N-1)).astype(int)%(N-1)]
    P[:,2]=gz(P)+r*.1; k,off=wrap(P,r*2,size); sc=rng.uniform(.6,1.25,(n,1,3))*[1,1,.6]; defm=1+.16*np.sin(iv[None]@rng.normal(0,2.2,(n,3,1))+rng.uniform(0,6,(n,1,1)))
    pv=iv[None]*sc*defm*r[:,None,None]+P[:,None]; pc=lin(rng.choice([[.5,.45,.4],[.42,.36,.3],[.6,.56,.5],[.34,.3,.27]],n))*rng.uniform(.7,1.1,(n,1)); pv=pv[k]+off[:,None]
    mat(mesh('p',pv.reshape(-1,3),(iff[None]+(np.arange(len(k))*len(iv))[:,None,None]).reshape(-1,3),np.repeat(pc[k],len(iv),0)))
    # ちった藁くず
    n=1500; P=np.c_[rng.random((n,2))*size,np.zeros(n)]; cl=np.pad(fnoise(N-1,2.4,seed=9),((0,1),(0,1)),'wrap'); keep=cl[(P[:,1]/size*(N-1)).astype(int),(P[:,0]/size*(N-1)).astype(int)]+rng.normal(0,.7,n)>.1; P=P[keep]; n=len(P); P[:,2]=gz(P)+.003
    th=rng.uniform(0,6.28,n); D=np.c_[np.cos(th),np.sin(th),rng.normal(0,.03,n)]; L=rng.uniform(.015,.16,n); R=rng.uniform(.0011,.0022,n); V,F,idx,t,a=straws(P,D,L,R,rng,seg=4,flat=np.full(n,.5)); vs=len(V)//n; k,off=wrap(P,L,size); C=(straw_cols(n,rng,.3)*.72)[idx].reshape(n,vs,3)[k]; V=V.reshape(n,vs,3)[k]+off[:,None]; f0=F[:len(F)//n]
    mat(mesh('s',V.reshape(-1,3),(f0[None]+(np.arange(len(k))*vs)[:,None,None]).reshape(-1,4),C.reshape(-1,3)))
    col,nn,h,ao=shoot('floor',size,2048,24); h=np.clip((h+.02)/.05,0,1)
    fine=fnoise(2048,1.2,seed=8,lo=60); col=col*(1+.07*fine[...,None]); n2=normal(fine*.5,1.0)*2-1; nn=nn+[1,1,0]*n2*.35; nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    save('floor_c',srgb(col*(.5+.5*ao[...,None])),86); save('floor_n',nn*.5+.5,90); save('floor_h',h,85)
