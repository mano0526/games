# chars.py の続き：軽いモデルに 色・凹凸・粗さ・金属・発光を 焼きつけて glb と webp を出す
SZ=int(os.environ.get('SZ','2048')); t0=time.time()
HEADP={'mask','helm','goggle','lens','resp','hood','skull','headwrap','eyes','face','mane','nose','fang','kasa','kasacord','tie','kanzashi'}
lows=[]
for p in PARTS:
    o=p['raw']; l=o.copy(); l.data=o.data.copy(); l.modifiers.clear(); s.collection.objects.link(l); n=sum(len(f.vertices)-2 for f in l.data.polygons)
    m=l.modifiers.new('d','DECIMATE'); m.ratio=min(1,p['t']/n); m.use_collapse_triangulate=True; app(l,'d')
    for a in [a.name for a in l.data.attributes if a.name=='lc']: l.data.attributes.remove(l.data.attributes[a])
    l.vertex_groups.clear(); mt=bpy.data.materials.new('low_'+p['n']); mt.use_nodes=True; l.data.materials.clear(); l.data.materials.append(mt); l.name='low_'+p['n']; p['low']=l; lows.append(l)
    k=1.7 if p['n'] in HEADP else 1.0; p['k']=k
    if k!=1: l.data.transform(__import__('mathutils').Matrix.Scale(k,4))
bpy.ops.object.select_all(action='DESELECT')
for l in lows: l.select_set(True)
bpy.context.view_layer.objects.active=lows[0]
for l in lows: l.data.uv_layers.new(name='uv')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.0022,area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
for p in PARTS:
    if p['k']!=1: p['low'].data.transform(__import__('mathutils').Matrix.Scale(1/p['k'],4))
print('unwrapped',round(time.time()-t0,1),flush=True)
s.render.engine='CYCLES'; s.cycles.use_denoising=False; s.render.use_persistent_data=False
def bakepass(name,typ,spp,noncolor):
    im=bpy.data.images.new(name,SZ,SZ,float_buffer=False); im.colorspace_settings.name='Non-Color' if noncolor else 'sRGB'; s.cycles.samples=spp
    for i,p in enumerate(PARTS):
        l=p['low']; nt=l.data.materials[0].node_tree; n=nt.nodes.get('B') or nt.nodes.new('ShaderNodeTexImage'); n.name='B'; n.image=im; nt.nodes.active=n
        for q in PARTS: q['raw'].hide_render=q is not p; q['low'].hide_render=q is not p
        bpy.ops.object.select_all(action='DESELECT'); p['raw'].select_set(True); l.select_set(True); bpy.context.view_layer.objects.active=l
        b=s.render.bake; b.use_selected_to_active=True; b.cage_extrusion=.007; b.max_ray_distance=.016; b.margin=6; b.use_clear=(i==0); b.normal_space='TANGENT'
        bpy.ops.object.bake(type=typ)
    px=np.empty(SZ*SZ*4,'f'); im.pixels.foreach_get(px); return (np.clip(px.reshape(SZ,SZ,4)[::-1,:,:3],0,1)*255+.5).astype('u1')
from PIL import Image
D=os.path.join(OUT,WHO); os.makedirs(D,exist_ok=True)
if not os.environ.get('GEO'):  # GEO=1：形と 重みだけ 作り直す（絵は 前のまま。形を 変えた時は 使わない）
    nrm=bakepass('n','NORMAL',4,True); Image.fromarray(nrm).save(D+'/n.webp',quality=90,method=5); print('normal',round(time.time()-t0,1),flush=True)
    for k,M in MAT.items():
        t=M['t']; e=t.add('ShaderNodeEmission'); t.set(e,0,M['c']); M['e']=e; t.l.new(e.outputs[0],M['o'].inputs[0])
    col=bakepass('c','EMIT',6,False); Image.fromarray(col).save(D+'/c.webp',quality=90,method=5); print('color',round(time.time()-t0,1),flush=True)
    for k,M in MAT.items():
        t=M['t']; c=t.add('ShaderNodeCombineColor'); t.set(c,0,1.0 if k in('ember','lens','akari') else 0.0); t.set(c,1,M['r']); t.set(c,2,M['me']); t.set(M['e'],0,c)
    orm=bakepass('o','EMIT',4,True); Image.fromarray(orm).save(D+'/o.webp',quality=88,method=5); print('orm',round(time.time()-t0,1),flush=True)
# 骨と 重み
ad=bpy.data.armatures.new('rig'); ao=bpy.data.objects.new('rig',ad); s.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; bpy.ops.object.select_all(action='DESELECT'); ao.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
for n,(h,tl,par) in BON.items():
    b=ad.edit_bones.new(n); b.head=h; b.tail=tl; b.roll=0
    if par: b.parent=ad.edit_bones[par]
bpy.ops.object.mode_set(mode='OBJECT')
def seg(P,a,b): a,b=A(*a),A(*b); d=b-a; h=np.clip(((P-a)@d)/(d@d),0,1); return ln(P-a-h[:,None]*d)
body=[];wpn=[]
for p in PARTS:
    l=p['low']; l.data.materials.clear(); l.hide_render=False
    if p.get('wpn'): l.data.transform(__import__('mathutils').Matrix.Translation((-1.2,0,0))); wpn.append(l); continue
    co=np.empty(len(l.data.vertices)*3,'f'); l.data.vertices.foreach_get('co',co); co=co.reshape(-1,3).astype(float); bs=[b if b in BON else b for b in p['b']]
    if p['mir']: bs=[(b[:-1]+'R') if b.endswith('L') else b for b in bs]
    d=np.stack([seg(co,BON[b][0],BON[b][1]) for b in bs],1)
    # 左右の足が まざらないように
    for i,b in enumerate(bs):
        if b[:-1] in('thigh','shin','foot'): m_=1 if b.endswith('L') else -1; d[:,i]+=np.maximum(0,-co[:,0]*m_)*p.get('lr',3)
    if p.get('wf'): d=d+p['wf'](co,bs)
    w=(d+.012)**-5.0; w/=w.sum(1,keepdims=True); w[w<.04]=0; w/=w.sum(1,keepdims=True)
    if p.get('sm'):  # 重みを となりと ならす（胴と 袖の 境目が ギザギザに 裂けて 見えるため）
        ed=np.empty(len(l.data.edges)*2,'i'); l.data.edges.foreach_get('vertices',ed); ed=ed.reshape(-1,2); n_=np.bincount(ed.ravel(),minlength=len(w))[:,None]+1.
        for _ in range(int(os.environ.get('SM',p['sm']))):
            z=w.copy(); np.add.at(z,ed[:,0],w[ed[:,1]]); np.add.at(z,ed[:,1],w[ed[:,0]]); w=z/n_
        k_=np.sort(w,1)[:,-min(4,w.shape[1])][:,None]; w=np.where(w<np.maximum(k_,.02),0,w); w/=w.sum(1,keepdims=True)
    if p.get('twin'):  # 布の 裏は いちばん近い 表と 同じに 動かす（ずれると 裏地が 表へ つきぬける）
        from mathutils.kdtree import KDTree
        sd=p['twin'](co); O=np.nonzero(sd>0)[0]; I=np.nonzero(sd<=0)[0]; kd=KDTree(len(O))
        for v in O: kd.insert(co[v],int(v))
        kd.balance(); w[I]=w[[kd.find(co[v])[1] for v in I]]; print('twin',p['n'],len(I),len(O))
    for i,b in enumerate(bs):
        g=l.vertex_groups.new(name=b)
        q=np.round(w[:,i],2)
        for v in np.unique(q):
            if v>0: g.add(np.nonzero(q==v)[0].tolist(),float(v),'REPLACE')
    if p.get('cull'):  # 上着の下に かくれて 見えない面を のぞく（曲げた時に つきぬけるため）。絵の わりあては 変わらない
        c=p['cull'](co*A(-1,1,1) if p['mir'] else co); import bmesh; bm=bmesh.new(); bm.from_mesh(l.data); bm.verts.ensure_lookup_table(); F=[f for f in bm.faces if all(c[v.index] for v in f.verts)]; print('cull',p['n'],len(F),'/',len(bm.faces)); bmesh.ops.delete(bm,geom=F,context='FACES'); bm.to_mesh(l.data); bm.free()
    body.append(l)
def join(L,n):
    bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in L]; bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=n; o.data.name=n
    m=bpy.data.materials.new(n); o.data.materials.clear(); o.data.materials.append(m); o.data.shade_smooth(); return o
bo=join(body,'body'); bo.parent=ao; bo.modifiers.new('a','ARMATURE').object=ao; sel=[bo,ao]
if wpn: sel.append(join(wpn,'weapon'))
bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in sel]
bpy.ops.export_scene.gltf(filepath=D+'/m.glb',export_format='GLB',use_selection=True,export_materials='NONE',export_skins=True,export_animations=False,export_all_influences=False,export_def_bones=False,export_yup=True)
print('DONE',WHO,'tris',[sum(len(f.vertices)-2 for f in x.data.polygons) for x in sel if x.type=='MESH'],round(time.time()-t0,1),flush=True)
