# 組み立て：map.py の形＋写し取り模型 → 光の絵の わりつけ → scene.blend と geo.npz
import os,sys,json,re; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); S=os.environ['TS']; os.environ['DECAL']=f'{S}/tp/decal.png'; os.environ['DECAL2']=f'{S}/tp/decal2.png'
import bpy,numpy as np,math,cv2
from mathutils import Matrix,Vector
import lib; mp=__import__(os.environ.get('MAP','map')); CFG=getattr(mp,'CFG',{}); GRID=getattr(mp,'GRID',None) if not CFG else [-24.,25,-15.,17,2.]   # MAP=dock … 潮門ドック
mp.build(); lib.fix(getattr(mp,'CFG',{}).get('map','world')); J=json.load(open(f'{HERE}/mats.json')); D={k:np.array(v['dimensions'][:1])/1000 for k,v in json.load(open(f'{S}/ph/textures.json')).items()}
LMR=int(os.environ.get('LMR',4096)); PAD=2
# --- 光の絵の わりつけ（高さ順の 棚づめ）
C=[d for k,L in lib.MATS.items() for d in L if d['Q'] is not None]
def pack(den):
    q=[]
    for d in C: w,h=d['wh']; w=max(2,int(math.ceil(w*den))); h=max(2,int(math.ceil(h*den))); r=h>w; q.append((h,w,r) if r else (w,h,r))
    o=sorted(range(len(q)),key=lambda i:(-q[i][1],-q[i][0])); x=y=row=0; P=[None]*len(q)
    for i in o:
        w,h,r=q[i]; w+=2*PAD; h+=2*PAD
        if w>LMR: return None
        if x+w>LMR: x=0; y+=row; row=0
        if y+h>LMR: return None
        P[i]=(x+PAD,y+PAD,w-2*PAD,h-2*PAD,r); x+=w; row=max(row,h)
    return P
lo,hi=5,120
for _ in range(14):
    m=(lo+hi)/2
    if pack(m): lo=m
    else: hi=m
P=pack(lo); print('光の絵 1mあたり',round(lo,1),'画素',len(C))
for d,(x,y,w,h,r) in zip(C,P): q=d['Q'][:,::-1] if r else d['Q']; d['lm']=(np.array([x,y])+.5+q*(np.array([w,h])-1))/LMR
# --- 写し取り模型
BUD=dict(concrete_road_barrier=7000,concrete_road_barrier_02=6000,fire_hydrant=7000,flood_lights=9000,cardboard_box_01=1800,exterior_aircon_unit=7000,covered_car=12600,industrial_storage_cart=9000,portable_generator=16000,old_tyre=1500,hand_truck=7000)
if CFG.get('map') in(None,'yard'): BUD.update(concrete_road_barrier=2600,concrete_road_barrier_02=2600,industrial_storage_cart=5000,painted_wooden_bench=2500)   # 広いので 数が 多い
KEEP=dict(fire_hydrant=lambda n:'aged' in n,metal_trash_can=lambda n:1,exterior_aircon_unit=lambda n:1,flood_lights=lambda n:'standing_double_a' in n)
CENT={'fire_hydrant','flood_lights'}
LIB={}; PM={}
def load(n,var=None):
    if (n,var) in LIB: return LIB[n,var]
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{S}/mdl/{n}/{n}.gltf'); bpy.context.view_layer.update(); new=[o for o in bpy.data.objects if o not in old]; out=[]; dg=None
    ms=[o for o in new if o.type=='MESH' and (n not in KEEP or KEEP[n](o.name))]
    if n=='exterior_aircon_unit': ms=[ms[var or 0]]
    P=np.array([list(o.matrix_world@Vector(c)) for o in ms for c in o.bound_box]); c=np.array([(P[:,0].min()+P[:,0].max())/2,(P[:,1].min()+P[:,1].max())/2,0]) if n in CENT or n=='exterior_aircon_unit' else np.zeros(3); tot=sum(len(p.vertices)-2 for o in ms for p in o.data.polygons); r=min(1,BUD.get(n,8000)/tot)
    for o in ms:
        if r<1: m=o.modifiers.new('d','DECIMATE'); m.ratio=r
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=e.to_mesh(); me.calc_loop_triangles(); nl=len(me.loops); v=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); li=np.zeros(nl,int); me.loops.foreach_get('vertex_index',li); no=np.zeros(nl*3); me.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3); uv=np.zeros(nl*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); T=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',T); T=T.reshape(-1,3); mi=np.zeros(len(T),int); me.loop_triangles.foreach_get('material_index',mi)
        W=np.array(o.matrix_world); V=v[li]@W[:3,:3].T+W[:3,3]-c; N=no@np.linalg.inv(W[:3,:3]); K=np.c_[V.round(5),no.round(3),uv.round(5)]
        for k in range(len(me.materials)):
            t=T[mi==k]
            if not len(t): continue
            mt=o.material_slots[k].material; img={}
            for nd in mt.node_tree.nodes:
                if nd.type=='TEX_IMAGE' and nd.image: b=os.path.basename(bpy.path.abspath(nd.image.filepath)); q='c' if '_diff' in b else 'n' if '_nor' in b else 'arm' if '_arm' in b or '_rough' in b or '_metal' in b else None; img[q]=b if q else None; img[(q or '')+'p']=bpy.path.abspath(nd.image.filepath)
            u,ix,iv=np.unique(K[t.ravel()],axis=0,return_index=True,return_inverse=True); ii=t.ravel()[ix]; name='ph_'+re.sub(r'_diff.*','',img.get('c') or mt.name); PM[name]={q:img.get(q+'p') for q in('c','n','arm')}; PM[name]['glass']=('c' not in img)
            out.append((name,V[ii],lib.nrm(N[ii]),uv[ii],iv.reshape(-1,3)))
        e.to_mesh_clear()
    for o in new: bpy.data.objects.remove(o)
    LIB[n,var]=out; print(n,var,sum(len(q[4]) for q in out)); return out
bpy.ops.wm.read_factory_settings(use_empty=True)
G={}   # 名前 → 面の一覧（LM と PV に分ける）
for k,L in lib.MATS.items():
    for d in L: G.setdefault((k,'lm' if d['Q'] is not None else 'pv'),[]).append(d)
for n,M,v in lib.PROP:
    for name,V,N,U,F in load(n,v): G.setdefault((name,'pv'),[]).append(dict(P=V@M[:3,:3].T+M[:3,3],N=lib.nrm(N@np.linalg.inv(M[:3,:3])),U=U,F=F,T=np.ones((len(V),3)),E=np.zeros(len(V)),far=False))
BR=[]
for b in lib.BRK: BR.append(dict(b,parts=[q[0] for q in load(b['m'])]))
brk={n:load(n) for n in {b['m'] for b in lib.BRK}}
# --- 点ごとの光をはかる 小さな立方体（動く物のための 光の格子）
GR=CFG.get('grid',GRID); gx=GR[0]+np.arange(GR[1])*GR[4]; gy=GR[2]+np.arange(GR[3])*GR[4]; gz=np.array(CFG.get('pz',mp.PZ if not CFG else [.35,1.5,3.7,6.2])); gp=np.array([(x,y,z) for z in gz for y in gy for x in gx]); r=.03; V=[];F=[];Nn=[]
ax=[((1,0,0),(0,1,0),(0,0,1)),((-1,0,0),(0,-1,0),(0,0,1)),((0,1,0),(-1,0,0),(0,0,1)),((0,-1,0),(1,0,0),(0,0,1)),((0,0,1),(1,0,0),(0,1,0)),((0,0,-1),(-1,0,0),(0,1,0))]
cube=np.array([[np.array(n)*r+np.array(u)*r*a+np.array(v)*r*b for a,b in((-1,-1),(1,-1),(1,1),(-1,1))] for n,u,v in ax]).reshape(-1,3); V=(gp[:,None]+cube[None]).reshape(-1,3); f=np.array([[k*4,k*4+1,k*4+2] for k in range(6)]+[[k*4,k*4+2,k*4+3] for k in range(6)]); F=(np.arange(len(gp))[:,None,None]*24+f[None]).reshape(-1,3); N=np.tile(np.repeat(np.array([a[0] for a in ax],float),4,0),(len(gp),1))
G['probe','pv']=[dict(P=V,N=N,U=V[:,:2]*0,F=F,T=np.ones((len(V),3)),E=np.zeros(len(V)),far=False)]
out={}
TM=dict(inn=(4.2,5.4,7.6),innf=(2.9,4.,6.),siding=(1.7,1.7,1.75))   # 訓練場の ぬった壁と 床：gfx.js の kind と 同じ数
def mk(key,L):
    n=0; F=[]
    for d in L: F.append(d['F']+n); n+=len(d['P'])
    P=np.concatenate([d['P'] for d in L]); N=np.concatenate([d['N'] for d in L]); U=np.concatenate([d['U'] for d in L]); T=np.concatenate([d['T'] for d in L]); E=np.concatenate([np.broadcast_to(d['E'],(len(d['P']),)) for d in L]); F=np.concatenate(F); Q=np.concatenate([d['lm'] for d in L]) if key[1]=='lm' else None
    A=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1); F=F[A>1e-10]
    m,k=key; 
    if m in J: U=U/D[J[m][0]][0]
    elif m=='mesh': U=U/.0566/8
    nm=f'{m}__{k}'; me=bpy.data.meshes.new(nm); me.from_pydata(P,[],F.tolist()) if 0 else None
    me.vertices.add(len(P)); me.vertices.foreach_set('co',P.astype(np.float32).ravel()); me.loops.add(len(F)*3); me.loops.foreach_set('vertex_index',F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(len(F),dtype=np.int32)*3); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update(calc_edges=True)
    f=F.ravel(); uv=me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv',U[f].astype(np.float32).ravel())
    if Q is not None: q=me.uv_layers.new(name='LM'); q.data.foreach_set('uv',Q[f].astype(np.float32).ravel())
    c=me.color_attributes.new('tint','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.c_[T*np.array(TM.get(key[0],(1,1,1))),np.ones(len(T))].astype(np.float32).ravel()); me.normals_split_custom_set_from_vertices(N.astype(np.float32).tolist())
    o=bpy.data.objects.new(nm,me); bpy.context.collection.objects.link(o); out[nm]=dict(P=P.astype('f4'),N=N.astype('f4'),U=U.astype('f4'),T=T.astype('f4'),E=E.astype('f4'),F=F.astype('u4'),**({'Q':Q.astype('f4')} if Q is not None else {})); return o
def mat(n):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; ln=nt.links.new; tn=nt.nodes.new('ShaderNodeVertexColor'); tn.layer_name='tint'
    def im(p,nc=False): t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p,check_existing=True); t.image.alpha_mode='CHANNEL_PACKED'; t.image.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return t
    def mul(a,c,fac=1.): x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=fac; ln(a,x.inputs[6]); ln(c,x.inputs[7]); return x
    b.inputs['Roughness'].default_value=.6
    if n in J:
        t=im(f'{S}/tp/{J[n][0]}_1k.png'); x=mul(t.outputs[0],tn.outputs[0]); q=x.outputs[2]; b.inputs['Roughness'].default_value=J[n][2]
        if J[n][1]: y=nt.nodes.new('ShaderNodeMix'); y.data_type='RGBA'; ln(t.outputs[1],y.inputs[0]); ln(q,y.inputs[6]); ln(t.outputs[0],y.inputs[7]); q=y.outputs[2]
        ln(q,b.inputs['Base Color'])
    elif n in PM and PM[n]['c']: ln(im(PM[n]['c']).outputs[0],b.inputs['Base Color'])
    elif n in('decal','decal2'): t=im(f'{S}/tp/{n}.png'); ln(t.outputs[0],b.inputs['Base Color']); ln(t.outputs[1],b.inputs['Alpha'])
    elif n in('lampw','lampc','lampr'): e=nt.nodes.new('ShaderNodeEmission'); ln(tn.outputs[0],e.inputs[0]); e.inputs[1].default_value=CFG.get('lampE',6.); ln(e.outputs[0],nt.nodes['Material Output'].inputs[0])
    elif n in('glass','glass2') or n in PM: b.inputs['Base Color'].default_value=(.05,.06,.06,1); b.inputs['Roughness'].default_value=.1
    else: ln(tn.outputs[0],b.inputs['Base Color'])
    if n in('glass','mesh') : # 光は 通す
        tr=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.3 if n=='glass' else .12; ln(tr.outputs[0],mx.inputs[1]); ln(b.outputs[0],mx.inputs[2]); ln(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
    return m
MT={}
for key,L in G.items(): o=mk(key,L); MT.setdefault(key[0],mat(key[0])); o.data.materials.append(MT[key[0]])
bpy.data.objects['probe__pv'].hide_render=False
# --- 海（はね返り用）、空、太陽、灯り
me=bpy.data.meshes.new('sea'); wx0,wy0,wx1,wy1,wz=CFG.get('water',[(-300,-300,300,-14.96,-1.55)])[0]; me.from_pydata([(wx0,wy0,wz),(wx1,wy0,wz),(wx1,wy1,wz),(wx0,wy1,wz)],[],[(0,1,2,3)]); m=bpy.data.materials.new('sea'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.02,.035,.04,1); b.inputs['Roughness'].default_value=.18; me.materials.append(m); bpy.context.collection.objects.link(bpy.data.objects.new('sea',me))
SKYS=.35; SUNE=6.0; SUNC=(1.,.50,.22); el=math.radians(10.5); az=math.radians(231.5); sd=np.array([math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)]); SKYF='sky_b'
if CFG: day=__import__(CFG.get('light','day')); SKYS,SUNE,SUNC,sd,SKYF=day.SKYS,day.SUNE,day.SUNC,day.sd,{'noon':'sky_y','eve':'sky_b'}.get(CFG.get('light'),'sky_d')

if not CFG: h=cv2.imread(f'{S}/hdr/the_sky_is_on_fire_4k.hdr',-1); H,W=h.shape[:2]; h=np.roll(h,int(round((.357-.6643)*W)),1); yy=np.arange(H)/H; k=np.clip((yy-.5)/.01,0,1)[:,None,None]; hz=h[int(H*.485):int(H*.495)].mean(0,keepdims=True); hz=cv2.GaussianBlur(np.tile(hz,(8,3,1)),(0,0),60)[:1,W:2*W]; h=h*(1-k)+hz*.35*k; cv2.imwrite(f'{S}/hdr/sky_b.hdr',h.astype(np.float32))
w=bpy.data.worlds.new('w'); sc=bpy.context.scene; sc.world=w; w.use_nodes=True; nt=w.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(f'{S}/hdr/{SKYF}.hdr'); nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=SKYS
L=bpy.data.lights.new('sun','SUN'); L.energy=SUNE; L.color=SUNC; L.angle=.012; o=bpy.data.objects.new('sun',L); o.rotation_euler=Vector(-sd).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
assert len(lib.LAMP)<=10,'灯りは 10個まで：%d'%len(lib.LAMP)   # ゲームの上限
for i,l in enumerate(lib.LAMP): L=bpy.data.lights.new(f'lamp{i}','SPOT'); L.energy=l['e']; L.color=l['c']; L.spot_size=min(math.radians(l['a']*2),3.1); L.spot_blend=.6; L.shadow_soft_size=.06; o=bpy.data.objects.new(f'lamp{i}',L); o.location=l['p']; o.rotation_euler=Vector(l['d']).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
np.savez(f'{S}/geo.npz',**{f'{k}|{a}':v for k,d in out.items() for a,v in d.items()})
mvz={}
for nm,D_ in lib.MV.items():      # 動く物：焼かずに そのまま 書き出す
    for m,L in D_.items():
        n=0; F=[]
        for d in L: F.append(d['F']+n); n+=len(d['P'])
        U=np.concatenate([d['U'] for d in L]); U=U/D[J[m][0]][0] if m in J else U
        for a,x in (('P',np.concatenate([d['P'] for d in L])),('N',np.concatenate([d['N'] for d in L])),('U',U),('T',np.concatenate([d['T'] for d in L])),('E',np.concatenate([np.broadcast_to(d['E'],(len(d['P']),)) for d in L]))): mvz[f'{nm}|{m}|{a}']=np.asarray(x,'f4')
        mvz[f'{nm}|{m}|F']=np.concatenate(F).astype('u4')
np.savez(f'{S}/mv.npz',**mvz)
bz={}
for n,L in brk.items():
    for i,(name,V,N,U,F) in enumerate(L): [bz.__setitem__(f'{n}|{i}|{name}|{a}',x) for a,x in zip('PNUF',(V.astype('f4'),N.astype('f4'),U.astype('f4'),F.astype('u4')))]
np.savez(f'{S}/brk.npz',**bz)
json.dump(dict(col=lib.COL,ramp=lib.RAMP,lamp=lib.LAMP,brk=BR,pm=PM,sun=sd.tolist(),sunc=[c*SUNE for c in SUNC],sky=SKYS,cfg=CFG,probe=dict(x=[GR[0],GR[4],GR[1]],y=[GR[2],GR[4],GR[3]],z=gz.tolist())),open(f'{S}/scene.json','w'))
print('三角', {k:len(d['F']) for k,d in out.items()}, sum(len(d['F']) for d in out.values()))
bpy.ops.wm.save_as_mainfile(filepath=f'{S}/scene.blend',compress=False)
