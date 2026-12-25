"""街の光をCyclesで計算： python web_bake.py ground|vert [サンプル]"""
import bpy,sys,json,math,os,numpy as np
from paths import *
from PIL import Image
D=bpy.data; what=sys.argv[1]; SP=int(sys.argv[2]) if len(sys.argv)>2 else 64; O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-web/data/'); pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=SP; c.use_denoising=False; c.max_bounces=4; c.diffuse_bounces=3; c.glossy_bounces=0; c.use_light_tree=True; c.sample_clamp_indirect=3
z=np.load(OUT+'web_world.npz'); P,N,A,U,I=[z[k] for k in 'pnaui']; col=bpy.context.collection
def mat(n,c_,e=0,ec=None):
    m=D.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(*c_,1); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0
    if e: b.inputs['Emission Color'].default_value=(*(ec or c_),1); b.inputs['Emission Strength'].default_value=e
    t.links.new(b.outputs[0],o.inputs[0]); return m
def mesh(n,P,I,ms,mi=None):
    me=D.meshes.new(n); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.astype('f4').ravel()); me.loops.add(I.size); me.loops.foreach_set('vertex_index',I.ravel().astype('i4')); me.polygons.add(len(I)); me.polygons.foreach_set('loop_start',np.arange(0,I.size,3,dtype='i4')); [me.materials.append(m) for m in ms]
    if mi is not None: me.polygons.foreach_set('material_index',mi.astype('i4'))
    me.update(); o=D.objects.new(n,me); col.objects.link(o); return o
M=[mat('wall',(.28,.24,.21)),mat('shopA',(.1,.1,.1),1.6,(1.,.74,.46)),mat('shopB',(.1,.1,.1),1.5,(.85,.93,1.)),mat('dark',(.05,.05,.055)),mat('tower',(.05,.06,.07))]
am=A[I[:,0]]; k=am[:,0]; mi=np.zeros(len(I),int); mi[(k==5)&(am[:,1]==1)]=1; mi[(k==5)&(am[:,1]!=1)]=2; mi[np.isin(k,[7,8,9])]=3; mi[k==12]=4; keep=~np.isin(k,[0,1,2,13,14,17])
city=mesh('city',P,I[keep],M,mi[keep]); E=167.6; PART=len(sys.argv)>3; ZN=[(-126,-126),(42,-126),(-126,-42),(42,42)]
pl=mesh('ground',np.array([[-E,-E,.17],[E,-E,.17],[E,E,.17],[-E,E,.17]]),np.array([[0,1,2],[0,2,3]]),[mat('gr',(.07,.07,.072))]); uv=pl.data.uv_layers.new(name='UV').data; uv.foreach_set('uv',np.array([[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]],'f4').ravel())
P_=(1,.10,.42);BL=(.12,.42,1);RD=(1,.07,.04);GR=(.1,1,.38);YE=(1,.62,.12);CY=(.1,.9,1);WH=(1,.86,.7)
HC=[P_,RD,BL,RD,YE,CY,WH,P_,GR,BL,P_,YE,RD,GR,BL,WH,(.9,.95,1),YE,(.3,1,.7),(1,.5,.35),(.5,.6,1),(1,.85,.6),(1,.3,.2),(.7,.8,1)]; VC=[P_,YE,BL,GR,RD,CY,P_,RD]
def light(p,cd,w):
    ty,e,cl,r='POINT',60,(1,1,1),.4
    if cd<24: cl=HC[int(cd)]; e=130 if cd<16 else 80
    elif cd<200: cl=VC[int(cd-100)]; e=300; r=.8
    elif cd==200: e=170; cl=(.88,.95,1.)
    elif cd==201: e=120; cl=(1,.3,.2)
    elif cd==202: e=260; cl=(1,.72,.6)
    elif cd==300: ty,e,cl='SPOT',330,(.93,.97,1.)
    elif cd==301: ty,e,cl,r='SPOT',1700,(1.,.62,.30),.2
    elif cd==302: e=150; cl=(1.,.78,.5); r=.2
    l=D.lights.new('l',ty); l.energy=e; l.color=cl; l.shadow_soft_size=r
    if ty=='SPOT': l.spot_size=math.radians(145); l.spot_blend=.7
    o=D.objects.new('l',l); o.location=p; col.objects.link(o)
for p,cd,w in json.load(open(OUT+'web_light.json'))['light']: light(p,cd,w)
w=D.worlds.new('w'); s.world=w; w.use_nodes=True; t=w.node_tree; bg=t.nodes['Background']; e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=D.images.load(GEN+'sky.hdr'); mp=t.nodes.new('ShaderNodeMapping'); tc=t.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value=(0,0,-pi/2-.10); t.links.new(tc.outputs['Generated'],mp.inputs[0]); t.links.new(mp.outputs[0],e.inputs[0]); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; t.links.new(e.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1.1,.95,.95,1); t.links.new(mx.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=.55
bk=s.render.bake; bk.use_pass_direct=bk.use_pass_indirect=True; bk.use_pass_color=False; bk.margin=0
def go(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.bake(type='DIFFUSE')
if what=='ground' and PART: # 裏道のある4区画の路面だけ焼き直して、前の絵にはめる
    a=np.load(OUT+'web_ground.npy' if not os.path.exists(OUT+'web_ground0.npy') else OUT+'web_ground0.npy'); np.save(OUT+'web_ground0.npy',a); s_=2*E/2048; m=pl.data.materials[0]; q=m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active=q
    for zx,zy in ZN:
        i0,j0=round((zx+E)/s_),round((zy+E)/s_); n=514; x,y=i0*s_-E,j0*s_-E; w=n*s_; pl.data.vertices.foreach_set('co',np.array([[x,y,.17],[x+w,y,.17],[x+w,y+w,.17],[x,y+w,.17]],'f4').ravel()); pl.data.update()
        im=D.images.new('lp',n,n,float_buffer=True); q.image=im; go(pl); b=np.empty(n*n*4,'f4'); im.pixels.foreach_get(b); b=b.reshape(n,n,4)[...,:3]; old=a[j0:j0+n,i0:i0+n]; print('区画',zx,zy,'前',old.mean(),'今',b.mean(),'道',old[:30].mean(),b[:30].mean(),flush=True); a[j0:j0+n,i0:i0+n]=b
    np.save(OUT+'web_ground.npy',a)
elif what=='ground':
    n=2048; im=D.images.new('lm',n,n,float_buffer=True); m=pl.data.materials[0]; q=m.node_tree.nodes.new('ShaderNodeTexImage'); q.image=im; m.node_tree.nodes.active=q; go(pl); a=np.empty(n*n*4,'f4'); im.pixels.foreach_get(a); a=a.reshape(n,n,4)[...,:3]; np.save(OUT+'web_ground.npy',a)
else:
    if PART: # 裏道のある区画と新しい所だけ
        F0=OUT+'web_bake0.npz'; old=np.load(F0 if os.path.exists(F0) else OUT+'web_bake.npz')['c']; np.savez(F0,c=old); al_=(P,N,A); se=np.arange(len(P))>=len(old)
        for zx,zy in ZN: se|=(P[:,0]>zx-1)&(P[:,0]<zx+85)&(P[:,1]>zy-1)&(P[:,1]<zy+85)
        us=np.zeros(len(P),bool); us[I.ravel()]=True; se&=us; P,N,A=P[se],N[se],A[se]; print('点',se.sum(),'/',len(se),flush=True)
    k=A[:,0]; off=np.where(np.isin(k,[3,4,12]),.42,.06)[:,None]; Q=P+N*off; Q[:,2]=np.maximum(Q[:,2],.3); u=np.cross(N,np.where(np.abs(N[:,2:])>.9,[[1.,0,0]],[[0,0,1.]])); u/=np.linalg.norm(u,axis=1)[:,None]; v=np.cross(N,u); r=.03; T=np.stack([Q+u*r,Q+(-u*.5+v*.87)*r,Q+(-u*.5-v*.87)*r],1).reshape(-1,3); J=np.arange(len(T)).reshape(-1,3)
    far=Q[:,1]<-200; pr=mesh('probe',T,J,[mat('p',(.5,.5,.5))]); [setattr(pr,a,False) for a in('visible_camera','visible_diffuse','visible_glossy','visible_transmission','visible_shadow','visible_volume_scatter')]
    at=pr.data.color_attributes.new('B','FLOAT_COLOR','POINT'); pr.data.color_attributes.active_color=at; bk.target='VERTEX_COLORS'; go(pr); at=pr.data.color_attributes['B']; a=np.empty(len(T)*4,'f4'); at.data.foreach_get('color',a); a=a.reshape(-1,3,4).mean(1); 
    if PART: f=np.full((len(se),4),.12,'f4'); f[:len(old)]=old; m=se[:len(old)]; o_=old[m][:,:3].mean(); f[se]=a; print('前からある点',o_,'→',f[:len(old)][m][:,:3].mean()); a=f
    np.savez(OUT+'web_bake.npz',c=a)
print('焼き付け',what,a[...,:3].mean(),np.percentile(a[...,:3],[1,10,50,90,99]))
