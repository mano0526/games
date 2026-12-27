import bpy,sys,math,numpy as np,mathutils
K=sys.argv[1]; view=sys.argv[2]; RES=int(sys.argv[3]); SPP=int(sys.argv[4])
z=np.load(K+'/seg.npz'); V,F,comp=z['V'],z['F'],z['c']; g=np.load(K+'/cr.npz')['g']; C=V[F].mean(1); X,Y,Z=C.T; ax=abs(X)
N=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
M=['hair','skin','jacket','trim','shirt','pants','rubber','strap','metal','pack','packd','shoe','sole','lace','lens','frame','zip','patch','cord']; I={m:i for i,m in enumerate(M)}
m=np.full(len(F),-1)
def S(n,*a): m[np.isin(g,a)]=I[n]
# はじめは 場所で（こまかい かけら）
m[:]=I['strap']; m[Z>1.655]=I['hair']; m[(Z<.20)]=I['shoe']; m[(ax>.36)&(Z>1.1)]=I['trim']; m[(ax<.34)&(Z>1.07)&(Z<1.5)]=I['strap']
S('skin',174,403,61,480,299); S('jacket',102); S('trim',402,99,459,103,556,557,98); S('shirt',110,147); S('pants',23,27,13,295,36,37,314,571,121,307,309)
S('rubber',16,296,498,723); S('strap',22,34,24,26,303,46,492,493,583,133,594,595,856,854,627,630,626,419,928,414,879,621,625,420,421,154,107,137,838,123,104,109,567,731,835,390)
S('metal',112,614,909,31,494,509,561,316,732,592,585,269,270,274,20,611); S('pack',264,465); S('packd',273,265,266,267,466,467,468,964,695); S('shoe',0,282); S('packd',8,288)
S('lace',3,4,6,7,9,15,285,286,287,289,290,294); S('lens',153,428); S('frame',151,152,657,656); S('zip',118,159,116,366,343,353); S('patch',148,150,149,455,951,454,458,427,930); S('cord',67,958,960); S('trim',144,397,398,155)
hairp=(Z>1.62)&~np.isin(g,[174,151,152,153,428,657,656]); m[hairp&(np.isin(comp,[0]))]=I['hair']
sm=np.isin(comp,[13,20,35,37,14,15,16,41]); m[sm&~np.isin(g,[153,428])]=I['frame']; m[np.isin(comp,[42,9])]=I['strap']; m[np.isin(comp,[24,36,33,38,18])]=I['metal']; m[np.isin(comp,[23,12])]=I['metal']; m[np.isin(comp,[25])]=I['metal']; m[np.isin(comp,[1,53,54,55,56])]=I['cord']
kn=np.isin(g,[174]); m[(comp==0)&(Z>1.5)&(Z<1.62)&(ax<.075)&(Y<-.09)&(m==I['strap'])]=I['skin']

bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; me=bpy.data.meshes.new('k'); me.from_pydata(V.tolist(),[],F.tolist()); o=bpy.data.objects.new('k',me); s.collection.objects.link(o)
srgb=lambda h:[((c/255)/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4) for c in bytes.fromhex(h)]
#      色       むら色   粗さ 金属 でこぼこ(細かさ,強さ)
P={'hair':('c9541a','f08a3a',.5,0,220,.15),'skin':('d9a07c','c98a68',.5,0,500,.05),'jacket':('d9601c','b84a12',.72,0,900,.22),'trim':('27324a','1d2638',.85,0,700,.3),'shirt':('d9d6cd','bdb9ae',.85,0,900,.18),'pants':('3a4350','2c343f',.85,0,800,.28),'rubber':('1d1f22','34373b',.5,0,400,.12),'strap':('2a2c2e','3b3d3e',.8,0,1200,.3),'metal':('8b8f94','5d6166',.48,1,300,.06),'pack':('4b4a3c','3a392e',.85,0,800,.3),'packd':('343428','292a22',.8,0,800,.3),'shoe':('c8c4ba','a39d90',.6,0,500,.1),'sole':('2b2b2d','1c1c1e',.8,0,300,.1),'lace':('d8651f','b04c14',.8,0,1200,.3),'lens':('3a1c08','8a3f10',.06,.35,50,0),'frame':('1b1d20','2d3034',.4,0,300,.06),'zip':('6b6e72','4a4d50',.4,.8,1500,.4),'patch':('e8e2d2','1f4f78',.8,0,700,.2),'cord':('b52f22','7f1d15',.8,0,900,.3)}
for n in M:
    a,b,ro,mt,fs,bs=P[n]; q=bpy.data.materials.new(n); q.use_nodes=True; t=q.node_tree; L=t.links.new; B=t.nodes['Principled BSDF']; B.inputs['Roughness'].default_value=ro; B.inputs['Metallic'].default_value=mt
    tc=t.nodes.new('ShaderNodeNewGeometry'); nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9 if n not in('hair',) else 30; nz.inputs['Detail'].default_value=6; L(tc.outputs['Position'],nz.inputs['Vector'])
    r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=srgb(a)+[1]; r.color_ramp.elements[1].color=srgb(b)+[1]; L(nz.outputs['Fac'],r.inputs['Fac']); col=r.outputs['Color']
    def mix(col,fac,c,mode='MIX'):
        x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode; L(fac,x.inputs[0]) if not isinstance(fac,(int,float)) else setattr(x.inputs[0],'default_value',fac); L(col,x.inputs[6]); x.inputs[7].default_value=c if len(c)==4 else list(c)+[1]; return x.outputs[2]
    def mth(op,*a):
        x=t.nodes.new('ShaderNodeMath'); x.operation=op
        for i,v in enumerate(a): (L(v,x.inputs[i]) if not isinstance(v,(int,float)) else setattr(x.inputs[i],'default_value',v))
        return x.outputs[0]
    sp=t.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Position'],sp.inputs[0]); x_,y_,z_=sp.outputs
    ao=t.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.035; ao.samples=6; d=mth('MULTIPLY',mth('SUBTRACT',1.,ao.outputs['AO']),.75); col=mix(col,d,[.25,.2,.18],'MULTIPLY')     # くぼみの よごれ
    if n in('jacket','pack','pants','rubber','shoe','strap','frame'):   # 角の すれ
        rr=t.nodes.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=.53; rr.color_ramp.elements[1].position=.60; L(tc.outputs['Pointiness'],rr.inputs['Fac']); col=mix(col,mth('MULTIPLY',rr.outputs['Color'],.38),srgb('d8b49a' if n=='jacket' else '9a9a94'))
    if n=='shoe': col=mix(col,mth('LESS_THAN',z_,.03),srgb('2b2b2d'))
    if n=='jacket':   # そでの 反射テープ
        ab=mth('ABSOLUTE',x_); band=lambda v,c,h:mth('LESS_THAN',mth('ABSOLUTE',mth('SUBTRACT',v,c)),h); col=mix(col,mth('MULTIPLY',band(ab,.335,.017),mth('GREATER_THAN',z_,1.15)),srgb('d9dcd8')); col=mix(col,mth('MULTIPLY',band(z_,1.135,.013),mth('LESS_THAN',ab,.25)),srgb('d9dcd8')); col=mix(col,mth('LESS_THAN',z_,1.068),srgb('27324a'))
    if n=='skin':     # くちびる・ほほの 赤み
        def bl(cx,cz,rx,rz): return mth('MULTIPLY',mth('SUBTRACT',1.,mth('MINIMUM',1.,mth('ADD',mth('POWER',mth('DIVIDE',mth('SUBTRACT',x_,cx),rx),2.),mth('POWER',mth('DIVIDE',mth('SUBTRACT',z_,cz),rz),2.)))),mth('LESS_THAN',y_,-.1))
        col=mix(col,mth('MULTIPLY',bl(.003,1.562,.027,.010),.75),srgb('b0604c')); col=mix(col,mth('MULTIPLY',bl(-.045,1.585,.03,.025),.25),srgb('d07050')); col=mix(col,mth('MULTIPLY',bl(.05,1.585,.03,.025),.25),srgb('d07050')); B.inputs['Subsurface Weight'].default_value=.12; B.inputs['Subsurface Radius'].default_value=(.012,.005,.003)
    L(col,B.inputs['Base Color'])
    if bs: n2=t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=fs; L(tc.outputs['Position'],n2.inputs['Vector']); bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bs; bu.inputs['Distance'].default_value=.0012; L(n2.outputs['Fac'],bu.inputs['Height']); L(bu.outputs['Normal'],B.inputs['Normal'])
    me.materials.append(q)
me.polygons.foreach_set('material_index',m.astype('i4')); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update()
bpy.context.view_layer.objects.active=o; o.select_set(True)
w=o.modifiers.new('w','WELD'); w.merge_threshold=2e-5; sb=o.modifiers.new('e','EDGE_SPLIT'); sb.split_angle=math.radians(38)
wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.9,.95,1,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.55
sx={'f':-1,'b':1}[view[0]]
def area(p,e,sz):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=sz; q=bpy.data.objects.new('a',l); s.collection.objects.link(q); q.location=p; q.rotation_euler=(mathutils.Vector((0,0,1))-q.location).to_track_quat('-Z','Y').to_euler()
area((-2.2*-sx*-1,3*sx,2.8),110,2.2); area((2.6,2.6*sx,1.6),45,2.5); area((0,-3*sx,2.6),50,1.5)
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; cd.type='ORTHO'; zc,sc=(.9,1.92) if len(view)==1 else (1.6,.5); cd.ortho_scale=sc; cam.location=(0,6*sx,zc); cam.rotation_euler=(mathutils.Vector((0,0,zc))-cam.location).to_track_quat('-Z','Y').to_euler()
s.render.engine='CYCLES'; s.cycles.samples=SPP; s.cycles.use_denoising=True; s.cycles.max_bounces=4; s.render.resolution_x=s.render.resolution_y=RES; s.render.film_transparent=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.render.threads_mode='FIXED'; s.render.threads=2
s.render.filepath=f'{K}/ref/{view}.png'; bpy.ops.render.render(write_still=True)
