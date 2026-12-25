"""Unreal への引っ越しセット： python ue_export.py city|props|cars|hero|p1|p2|p3|tex|data → ../city-ue/
形は GLB（街・小物・車）と FBX（人・動き）。単位 m・Z上・右手系（x東 y北）。材質は名前だけ持たせ、Unreal 側の import_ameyo.py で作る"""
import bpy,sys,os,json,math,re,shutil,numpy as np
from PIL import Image
from paths import *
E=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-ue/'); WEB=os.path.join(E,'../city-web/')
WL=['brick','brick2','conc','plast','stone']; D=bpy.data
def md(p): os.makedirs(E+p,exist_ok=True); return E+p
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
PALC={}
def pal():
    for m in re.finditer(r'P\((\d+),([\d.]+),([\d.]+),([\d.]+)\)',open(WEB+'js/gfx.js').read()): PALC[int(m[1])]=[float(m[i]) for i in(2,3,4)]
    return PALC
def mname(a):
    m,b,sd,ex=map(int,a)
    return {0:'M_Road',1:'M_Walk',2:'M_Curb',3:f'M_Wall_{WL[min(b,4)]}_t{sd%4}',4:f'M_Facade_{WL[min(b,4)]}_t{(ex>>3)%4}_w{ex&7}',5:f'M_Shop_{b}',6:f'M_Sign_{ex}',7:f'M_Paint_{b}',8:f'M_Metal_{b}',9:f'M_Emit_{b}',10:'M_Graffiti',11:'M_Shutter',12:f'M_Tower_{b}',13:'M_Water',14:'M_Grass',15:'M_Leaf',16:'M_Bark',17:'M_Glass'}[m]
def smat(n):
    if n in D.materials: return D.materials[n]
    m=D.materials.new(n); m.use_nodes=True; m.use_backface_culling=False; b=m.node_tree.nodes['Principled BSDF']; k=re.match(r'M_(Paint|Metal|Emit)_(\d+)',n)
    if k:
        c=pal().get(int(k[2]),[.2]*3); s=max(1.,max(c)); b.inputs['Base Color'].default_value=(*[q/s for q in c],1); b.inputs['Metallic'].default_value=float(k[1]=='Metal'); b.inputs['Roughness'].default_value=.4
        if k[1]=='Emit': b.inputs['Emission Color'].default_value=(*[q/s for q in c],1); b.inputs['Emission Strength'].default_value=min(s,20)
    return m
def build(name,P,N,A,U,I):
    """UV0＝材質ごとの座標（看板は絵の位置、窓は1窓=1）／UV1＝メートル"""
    me=D.meshes.new(name); u,inv=np.unique(I,return_inverse=True); I2=inv.reshape(-1,3); me.vertices.add(len(u)); me.vertices.foreach_set('co',P[u].ravel()); me.loops.add(I2.size); me.loops.foreach_set('vertex_index',I2.ravel()); me.polygons.add(len(I2)); me.polygons.foreach_set('loop_start',np.arange(0,I2.size,3)); a=A[I[:,0]].copy(); a[a[:,0]==3,3]=0; U=U.copy(); mt=A[:,0]
    for k,d in((4,(4,4)),(5,(16,4.1)),(12,(16,16))): U[mt==k]/=np.array(d)
    
    keys={}; mi=np.empty(len(I),'i4')
    for i,q in enumerate(a):
        n=mname(q); 
        if n not in keys: keys[n]=len(keys); me.materials.append(smat(n))
        mi[i]=keys[n]
    me.polygons.foreach_set('material_index',mi); me.polygons.foreach_set('use_smooth',np.ones(len(I),bool)); L=I.ravel(); n=N[L]; T=np.stack([-n[:,1],n[:,0]],1); l=np.linalg.norm(T,axis=1,keepdims=True); T=np.where(l>.3,T/np.maximum(l,1e-6),[1,0]); p=P[L]; flat=np.abs(n[:,2:])>.6; m=np.where(flat,p[:,:2],np.stack([(p[:,:2]*T).sum(1),p[:,2]],1))
    me.uv_layers.new(name='UV0').data.foreach_set('uv',U[L].astype('f4').ravel()); me.uv_layers.new(name='UV1').data.foreach_set('uv',m.astype('f4').ravel()); me.update(); me.validate(clean_customdata=False); me.normals_split_custom_set(n.tolist()) if len(me.loops)==len(n) else print('  法線は自動',name); o=D.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def glb(f,sel=None):
    bpy.ops.export_scene.gltf(filepath=E+f,export_format='GLB',export_yup=True,export_apply=True,export_materials='EXPORT',export_animations=False,export_cameras=False,export_lights=False); print(f,os.path.getsize(E+f)//1000,'KB')
def city():
    md('city'); w=np.load(OUT+'web_world.npz'); P,N,A,U,I=[w[k] for k in 'pnaui']; c=P[I].mean(1); far=c[:,1]<-157; gr=np.isin(A[I[:,0],0],[0,1,2,13,14]); kx=np.floor((c[:,0]+168)/84).clip(0,3).astype(int); ky=np.floor((c[:,1]+168)/84).clip(0,3).astype(int); G={'ground':gr&~far,'harbor':far}; [G.__setitem__(f'block_{x}{y}',~gr&~far&(kx==x)&(ky==y)) for x in range(4) for y in range(4)]; man={}
    for n,m in G.items():
        if not m.any(): continue
        reset(); o=build('SM_'+n,P,N,A,U,I[m]); glb(f'city/SM_{n}.glb'); q=P[np.unique(I[m])]; man['SM_'+n]=dict(tris=int(m.sum()),min=q.min(0).round(2).tolist(),max=q.max(0).round(2).tolist(),mats=[x.name for x in o.data.materials])
    json.dump(man,open(md('data')+'/city_parts.json','w'),indent=1)
def marks():
    """道の白線・黄線（ブラウザ版の計算と同じ寸法を、薄い板にしたもの）"""
    Q={'White':[],'Yellow':[]}; RX=(-126.,-42.,42.,126.); LIM=137.6
    def add(c,cx,cy,k,x0,x1,y0,y1):
        for sy in(1,-1):
            a,b=sorted((y0*sy,y1*sy)); q=[(x0,a),(x1,a),(x1,b),(x0,b)]; q=[(cx+u,cy+v) if k==0 else (cx+v,cy+u) for u,v in q]; q=q if k==0 else q[::-1]
            if max(max(abs(u),abs(v)) for u,v in q)<=LIM: Q[c].append(q)
    for cx in RX:
        for cy in RX:
            for k in(0,1):
                for i in range(13):
                    x=-7+1.12*i+.28
                    if x>=-6.65 and x+.56<=6.65: add('White',cx,cy,k,x,x+.56,8.2,11.2)
                for s_ in(1,-1):
                    e=(-s_)*(1 if k==0 else -1); a,b=sorted((.2*e,6.7*e)); q=[(a,12.4*s_),(b,12.4*s_),(b,12.95*s_),(a,12.95*s_)]; q=q if s_>0 else q[::-1]; q=[(cx+u,cy+v) if k==0 else (cx+v,cy+u) for u,v in q]; q=q if k==0 else q[::-1]
                    if max(max(abs(u),abs(v)) for u,v in q)<=LIM: Q['White'].append(q)
                    add('Yellow',cx,cy,k,*sorted((.07*s_,.17*s_)),13,42)
                    for a,b in((13,20),(23,26),(32,35),(41,42)): add('White',cx,cy,k,3.5*s_-.05,3.5*s_+.05,a,b)
    reset(); me=D.meshes.new('SM_markings'); V=[];F=[];M=[]
    for i,c in enumerate(Q):
        me.materials.append(D.materials.new('M_Mark_'+c))
        for q in Q[c]: F.append(tuple(range(len(V),len(V)+4))); V+=[(x,y,.008) for x,y in q]; M.append(i)
    me.from_pydata(V,[],F); me.polygons.foreach_set('material_index',M); u=me.uv_layers.new(name='UV0'); [setattr(u.data[l.index],'uv',V[l.vertex_index][:2]) for l in me.loops]; u=me.uv_layers.new(name='UV1'); [setattr(u.data[l.index],'uv',V[l.vertex_index][:2]) for l in me.loops]
    me.update(); print('線',len(F),'裏向き',sum(p.normal.z<0 for p in me.polygons)); o=D.objects.new('SM_markings',me); bpy.context.scene.collection.objects.link(o); md('city'); glb('city/SM_markings.glb')
def recipe():
    """材質の決まり。Unreal の取りこみと、ここでの確認（ue_check.py）が同じ表を読む"""
    P=pal(); parts=json.load(open(E+'data/city_parts.json')); N=sorted({m for q in parts.values() for m in q['mats']}|{'M_Mark_White','M_Mark_Yellow'}); R={}; tint=[(1,1,1),(.72,.66,.62),(1.12,1.0,.88),(.80,.88,.98)]
    import struct
    for d in('props','cars'):
        for f in os.listdir(E+d):
            b=open(E+d+'/'+f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; N+=[m['name'] for m in json.loads(b[20:20+n]).get('materials',[])]
    SC=dict(brick=.62,brick2=.42,conc=.34,plast=.4,stone=.4)
    for n in sorted(set(N)):
        k=n.split('_')[1]; a=n.split('_')[2:]; r=dict(kind='surface',color=[1,1,1],rough=.6,metal=0,uv=1,scale=1.,emis=0)
        if k=='Road': r.update(kind='ground',c='T_asphalt_C',n='T_asphalt_N',scale=1/5.2,color=[.8]*3,rough=.55)
        elif k=='Walk': r.update(kind='ground',c='T_walk_C',n='T_conc_N',scale=1/3.04,rough=.5)
        elif k=='Curb': r.update(c='T_conc_C',n='T_conc_N',scale=.4,color=[.55]*3,rough=.35)
        elif k=='Mark': r.update(color=[.5,.49,.45] if a[0]=='White' else [.42,.25,.035],rough=.4)
        elif k=='Wall': r.update(c=f'T_{a[0]}_C',n=f'T_{a[0]}_N',scale=SC[a[0]],color=list(tint[int(a[1][1])]),rough=.75)
        elif k=='Facade': r.update(kind='facade',c=f'T_{a[0]}_C',n=f'T_{a[0]}_N',scale=SC[a[0]],color=list(tint[int(a[1][1])]),win=f'T_window{a[2][1]}',emis=3.,rough=.75)
        elif k=='Shop': r.update(kind='shop',c=f'T_shop_{a[0]}',front=f'T_shop_{a[0]}_front',emis=.6 if a[0]=='6' else 2.5,uv=0,rough=.05)
        elif k=='Tower': r.update(c=f'T_tower{a[0]}_C',e=f'T_tower{a[0]}_E',emis=2.5,uv=0,rough=.12)
        elif k=='Sign': r.update(c='T_signs',e='T_signs' if a[0]=='0' else None,emis=2.5 if a[0]=='0' else 0,uv=0,rough=.4)
        elif k in('Paint','Metal'): r.update(color=P.get(int(a[0]),[.2]*3),metal=int(k=='Metal'),rough=.4)
        elif k=='Emit': c=P.get(int(a[0]),[1]*3); s=max(1.,*c); r.update(color=[q/s for q in c],emis=min(s,20)*1.5)
        elif k=='Graffiti': r.update(kind='masked',c='T_graffiti',uv=0,rough=.7)
        elif k=='Leaf': r.update(kind='masked',c='T_leaf',uv=0,rough=.45,color=[1.0,.95,.42])
        elif k=='Shutter': r.update(c='T_conc_C',color=[.45,.47,.5],metal=.6,rough=.45,scale=.6)
        elif k=='Grass': r.update(color=[.07,.10,.04],rough=.8)
        elif k=='Water': r.update(color=[.008,.014,.02],rough=.06)
        elif k=='Bark': r.update(color=[.05,.04,.032],rough=.7)
        elif k=='Glass': r.update(kind='glass',color=[.6,.7,.7],rough=.03)
        elif k=='Car':
            b=a[-1]; q=CM.get(b,((.012,.012,.013),.6,0)); r.update(color=list(q[0]),rough=q[1],metal=q[2],kind='carpaint' if b=='paint' else 'carglass' if b in('glass','lens') else 'surface',emis=dict(brake=8,drl=20,bulb=30,amber=3,lensred=1).get(b,0))
            if os.path.exists(E+f'textures/T_{b}.png'): r.update(c='T_'+b,uv=0,color=[1,1,1])
        else: print('決まりがない',n)
        R[n]=r
    json.dump(R,open(E+'data/materials.json','w'),indent=0); print('材質',len(R))
def props():
    import web_world as WW
    md('props')
    for n,g in WW.props().items(): reset(); P,N,A,U,I=g.arr(); build('SM_'+n,P,N,A,U,I); glb(f'props/SM_{n}.glb')
CM=dict(paint=((.3,.01,.01),.3,.4),glass=((.02,.025,.025),.05,0),lens=((.8,.82,.85),.05,0),lensred=((.5,.01,.008),.08,0),brake=((1,.03,.012),.2,0),drl=((1,.94,.84),.2,0),bulb=((1,.93,.8),.2,0),amber=((1,.3,.02),.2,0),chrome=((.72,.73,.75),.07,1),rim=((.42,.43,.45),.22,1),rimdk=((.035,.035,.038),.3,.6),disc=((.33,.31,.29),.35,1),tire=((.02,.02,.02),.75,0),stripe=((.62,.6,.56),.3,0),mesh=((.02,.02,.02),.4,.3))
def car_mat(nm):
    b=nm.split('.')[0]; b=b[2:] if b.startswith('c_') else 'paint' if b.startswith('paint') else b; n='M_Car_'+b
    if n in D.materials: return D.materials[n]
    m=D.materials.new(n); m.use_nodes=True; q=m.node_tree.nodes['Principled BSDF']; c,r,me=CM.get(b,((.012,.012,.013),.6,0)); q.inputs['Base Color'].default_value=(*c,1); q.inputs['Roughness'].default_value=r; q.inputs['Metallic'].default_value=me
    f=GEN+('sign_'+b+'.png' if b.startswith('plate') else 'sign_taxi.png' if b.startswith(('s_taxi','taxi')) else 'x')
    f=f if os.path.exists(f) else GEN+'sign_'+b.replace('plate_','').replace('s_','')+'.png'
    if b.startswith(('plate','s_','taxi')) and os.path.exists(f): t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=D.images.load(f); m.node_tree.links.new(t.outputs[0],q.inputs['Base Color'])
    return m
def cars():
    from core import coll; import core,car as K
    md('cars'); J={}
    for k,(kind,style,taxi) in {'muscle':('muscle','five',False),'sedan':('sedan','sport',False),'suv':('suv','sport',False),'taxi':('sedan','steel',True)}.items():
        reset(); core._img.clear(); K._wheel.clear(); c=coll('車'); K.car('c',kind,K.carpaint('paint_x',(.3,.01,.01),.2,.4),c,style=style,plate='plate%d'%(1+len(J)%3),lights=True,brake=True,taxi=taxi); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); ms=[o for o in D.objects if o.type=='MESH']; inv=D.objects['c'].matrix_world.inverted(); new=[]; wh=[o for o in ms if o.data.name.startswith('wheel')]
        def bake(o,M): me=D.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg); me.transform(M); q=D.objects.new('n',me); return q
        body=[bake(o,inv@o.matrix_world) for o in ms if o not in wh]; from mathutils import Matrix; w=bake(wh[0],Matrix()); pos=[[round(v,4) for v in (inv@o.matrix_world).translation] for o in wh]
        for o in list(D.objects):
            if o not in body and o is not w: D.objects.remove(o)
        s=bpy.context.scene; 
        for o in body+[w]:
            for i,m in enumerate(o.data.materials): o.data.materials[i]=car_mat(m.name if m else 'trim')
        def ex(L,n):
            for o in list(s.collection.objects): s.collection.objects.unlink(o)
            for o in L: s.collection.objects.link(o)
            with bpy.context.temp_override(active_object=L[0],object=L[0],selected_objects=L,selected_editable_objects=L): len(L)>1 and bpy.ops.object.join()
            L[0].name=L[0].data.name=n; glb(f'cars/{n}.glb'); return len(L[0].data.polygons)
        t=ex(body,'SM_car_'+k); ex([w],'SM_wheel_'+k); J[k]=dict(wheels=pos,faces=t)
    json.dump(J,open(md('data')+'/car_wheels.json','w'),indent=1)
def person(nm):
    import core,character as H,web_models as WM; from core import coll
    F={'macrodetails/caucasian-female-young':1,'macrodetails/universal-female-young-averagemuscle-averageweight':1}; m2=dict(H.HERO['mix']); m2['macrodetails/height/male-young-averagemuscle-averageweight-maxheight']=.05
    mix,sk,of,sh,ha,tint,ht={'hero':(H.HERO['mix'],'skin_young_caucasian_male2.jpg','male_casualsuit05','shoes02','short04',(1.75,1.65,1.4),(.75,.68,.6)),'p1':(F,'skin_young_asian_female.jpg','female_casualsuit02','shoes05','bob01',None,(.8,)*3),'p2':(H.HERO['mix'],'skin_middleage_asian_male.jpg','male_elegantsuit01','shoes03','short02',None,(.8,)*3),'p3':(m2,'skin_middleage_african_male.jpg','male_casualsuit01','shoes05','short01',(.8,.85,1.),(.5,)*3)}[nm]
    reset(); core._img.clear(); H._palm.cache_clear(); c=coll('人'); arm,parts=H.human(nm,c,mix,sk,of,sh,ha); T=H.add_ik(arm,c); arm.rotation_mode='QUATERNION'; tx=md(f'people/tex')+'/'; cat=H.catalog(); g=lambda k,i:H.item(k,i)[0]['material']
    src=dict(body=(sk,None,None),outfit=(g('outfits',of)['diffuse'],g('outfits',of).get('normal'),tint),shoes=(g('shoes',sh)['diffuse'],g('shoes',sh).get('normal'),None),hair=(g('hair',ha)['diffuse'],None,ht),eyes=([x for x in cat['eyes'] if x['id']=='brown'][0]['material']['diffuse'],None,None),brows=(g('eyebrows','eyebrow006')['diffuse'],None,ht),lashes=(g('eyelashes','eyelashes02')['diffuse'],None,ht))
    for k,o in parts.items():
        for m in list(o.modifiers):
            if m.type!='ARMATURE': o.modifiers.remove(m)
        d,nr,t=src[k]; im=Image.open(H.TX+d).convert('RGBA'); a=np.asarray(im,'f4').copy(); a[...,:3]*=np.array(t or(1,1,1)); im=Image.fromarray(np.clip(a,0,255).astype('u1')); z=2048 if k in('body','outfit') else 1024; im=im if im.size[0]<=z else im.resize((z,z),Image.LANCZOS); al=k in('hair','brows','lashes','eyes'); f=tx+f'T_{nm}_{k}.'+('png' if al else 'jpg'); im.save(f) if al else im.convert('RGB').save(f,quality=92)
        if nr: Image.open(H.TX+nr).convert('RGB').save(tx+f'T_{nm}_{k}_N.jpg',quality=92)
        m=D.materials.new(f'M_{nm}_{k}'); m.use_nodes=True; q=m.node_tree.nodes['Principled BSDF']; n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=D.images.load(f); m.node_tree.links.new(n.outputs[0],q.inputs['Base Color']); al and m.node_tree.links.new(n.outputs[1],q.inputs['Alpha']); q.inputs['Roughness'].default_value=.6; o.data.materials.clear(); o.data.materials.append(m)
        if o.name.startswith(nm) is False: o.name=f'{nm}_{k}'
    ts=set(id(v) for v in T.values()) if isinstance(T,dict) else set()
    for q in 'LR': T[q].rotation_mode='QUATERNION'
    arm.name='Armature'; low=-min(v.co.z for v in parts['shoes'].data.vertices); md('data'); json.dump(dict(json.load(open(E+'data/people.json')) if os.path.exists(E+'data/people.json') else {},**{nm:round(low,4)}),open(E+'data/people.json','w'))
    s=bpy.context.scene; s.render.fps=30; vl=bpy.context.view_layer
    def out(f,objs,anim):
        for o in D.objects: o.select_set(False)
        for o in objs: o.select_set(True)
        vl.objects.active=arm; bpy.ops.export_scene.fbx(filepath=E+f,use_selection=True,object_types={'ARMATURE','MESH'},use_mesh_modifiers=False,mesh_smooth_type='FACE',add_leaf_bones=False,primary_bone_axis='Y',secondary_bone_axis='X',bake_anim=anim,bake_anim_use_all_actions=False,bake_anim_use_nla_strips=False,bake_anim_simplify_factor=0,path_mode='RELATIVE'); print(f,os.path.getsize(E+f)//1000,'KB')
    arm.data.pose_position='REST'; vl.update(); out(f'people/SK_{nm}.fbx',[arm]+list(parts.values()),False); arm.data.pose_position='POSE'
    if nm!='hero': return
    md('people/anim'); ob=[arm]+[T[q] for q in 'LR']
    for k,sec in(('idle',4.),('walk',1.06),('run',.66),('hold',4.),('umb',4.),('sit',4.)):
        n=max(8,round(sec*30)); 
        for o in ob: o.animation_data_clear()
        for i in range(n+1):
            WM.gait(arm,T,(i%n)/n,k); f=i+1
            for o in ob: o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion',frame=f)
            for b in arm.pose.bones: b.keyframe_insert('location',frame=f); b.keyframe_insert('rotation_quaternion' if b.rotation_mode=='QUATERNION' else 'rotation_euler',frame=f)
        s.frame_start=1; s.frame_end=n+1; s.frame_set(1); out(f'people/anim/A_{nm}_{k}.fbx',[arm],True)
def tex():
    """2K の素材＋窓の重ね絵（4×4窓。色・光・マスク）"""
    t=md('textures')+'/'; j=lambda im,n,q=92:im.convert('RGB').save(t+n+'.jpg',quality=q)
    for n,s in(('brick','wall.brick-red'),('brick2','wall.brick-white'),('conc','wall.concrete'),('plast','wall.plaster-white'),('stone','wall.stone')):
        for a,b in(('_col','_C'),('_nor','_N'),('_orm','_ORM')):
            if os.path.exists(PH+s+a+'.png'): im=Image.open(PH+s+a+'.png').convert('RGB'); j(im if im.size[0]<=2048 else im.resize((2048,2048),Image.LANCZOS),'T_'+n+b)
    for a,b in(('_col','_C'),('_nor','_N')): j(Image.open(GEN+'asphalt'+a+'.png').convert('RGB').resize((2048,2048),Image.LANCZOS),'T_asphalt'+b)
    j(Image.open(OUT+'atlas.png'),'T_signs',94); [shutil.copy(WEB+'data/'+a,t+b) for a,b in(('graf.png','T_graffiti.png'),('leaf.png','T_leaf.png'),('noise.png','T_noise.png'),('sky.jpg','T_sky_ldr.jpg'))]
    s=Image.open(WEB+'data/shops.jpg'); [s.crop((0,k*512,2048,k*512+512)).save(t+f'T_shop_{k}.jpg',quality=92) for k in range(7)]
    f=Image.open(WEB+'data/shopf.jpg').convert('RGB'); al=Image.open(WEB+'data/shopa.jpg').resize(f.size); 
    for k in range(7): q=f.crop((0,k*256,2048,k*256+256)); q.putalpha(al.crop((0,k*256,2048,k*256+256)).convert('L')); q.save(t+f'T_shop_{k}_front.png')
    # 歩道の敷石（2×2枚で 3.04m）
    c=np.asarray(Image.open(PH+'wall.concrete_col.png').convert('RGB').resize((2048,2048)),'f4')/255; c=c**2.2*.62; yy,xx=np.mgrid[0:2048,0:2048]/1024.; q=np.array([[.62,.8],[.72,.56]])[(yy.astype(int)),(xx.astype(int))]; f=np.minimum(np.minimum(xx%1,1-xx%1),np.minimum(yy%1,1-yy%1))*1.52; c*=q[...,None]*(1-.75*np.clip((.022-f)/.008,0,1))[...,None]; Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('u1')).save(t+'T_walk_C.jpg',quality=92)
    Image.new('RGB',(8,8),(255,255,255)).save(t+'T_white.png'); Image.new('RGB',(8,8),(128,128,255)).save(t+'T_flat_N.png'); Image.new('RGB',(8,8),(0,0,0)).save(t+'T_black.png')
    for f in os.listdir(GEN):
        m=re.match(r'sign_(plate\d|taxi).*png',f)
        if m: Image.open(GEN+f).convert('RGB').save(t+f'T_{m[1]}.png')
    import random; r=random.Random(9)
    for w,tn in enumerate([(.05,.075,.09),(.075,.065,.05),(.03,.045,.07)]):   # 高層ビル 16×16窓
        Z=128; C=np.zeros((16*Z,16*Z,3),'f4'); Em=C.copy(); yy,xx=np.mgrid[0:Z,0:Z]; X=(xx+.5)/Z; Y=1-(yy+.5)/Z; fr=(np.minimum(X,1-X)<.06); sp=Y<.24
        for i in range(16):
            on5=[r.random()>.52 for _ in range(4)]; col=[(1.,.70,.40) if r.random()<.45 else (.78,.90,1.) for _ in range(4)]
            for k in range(16):
                sl=(slice(i*Z,i*Z+Z),slice(k*Z,k*Z+Z)); c=np.full((Z,Z,3),tn,'f4'); c[sp]*=.6; c[fr]*=1.6; e=np.zeros((Z,Z,3),'f4')
                if on5[k//4] and r.random()>.3: e[...]=np.array(col[k//4])*r.uniform(.1,.95)*np.clip((Y+.15-.24)/.76,0,1)[...,None]; e[fr|sp]=0
                C[sl]=c; Em[sl]=e
        for a,b in((C,'C'),(Em,'E')): Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('u1')).save(t+f'T_tower{w}_{b}.jpg',quality=90)
    r=random.Random(5); Z=512
    for w,(x0,y0,x1,y1) in enumerate([(.25,.21,.75,.78),(.10,.27,.90,.78),(.31,.13,.69,.86)]):
        C=np.zeros((4*Z,4*Z,3),'f4'); Em=C.copy(); M=C.copy(); yy,xx=np.mgrid[0:Z,0:Z]; X=(xx+.5)/Z; Y=1-(yy+.5)/Z; inn=(X>x0)&(X<x1)&(Y>y0)&(Y<y1); sill=(X>x0-.03)&(X<x1+.03)&(((Y>y0-.045)&(Y<=y0))|((Y>=y1)&(Y<y1+.06))); qx=(X-x0)/(x1-x0); qy=(Y-y0)/(y1-y0); fw=.05/((x1-x0)*2.7); fh=.05/((y1-y0)*3.35); fr=(np.minimum(qx,1-qx)<fw)|(np.minimum(qy,1-qy)<fh)|(np.abs(qy-.52)<fh*.6)|((w==1)&(np.abs(qx-.5)<fw*.6))
        for i in range(4):
            for k in range(4):
                sl=(slice(i*Z,i*Z+Z),slice(k*Z,k*Z+Z)); on=r.random()>.6; col=np.array([1,.62,.28] if r.random()<.75 else [.78,.9,1.]); cu=r.uniform(.3,.95); cur=(qy>cu)&(r.random()>.35); fold=.75+.25*np.sin(qx*60); c=np.zeros((Z,Z,3),'f4'); e=c.copy(); c[...]=(.02,.022,.026); g=on*r.uniform(.35,1.)*(.55+.45*np.clip(qy,0,1)); e[...]=(col*g if np.isscalar(g) else col*g[...,None]); cc=np.array([.5,.44,.36]); c[cur]=(cc*fold[...,None])[cur]; e[cur]*=.55; c[fr]=(.18,.17,.15) if r.random()<.5 else (.03,.03,.03); e[fr]=0; c[~inn]=0; e[~inn]=0; c[sill]=(.30,.27,.23); C[sl]=c; Em[sl]=e; m=np.zeros((Z,Z,3),'f4'); m[...,0]=inn|sill; m[...,1]=np.where(sill|fr,.8,np.where(cur,.8,.08)); m[...,2]=inn&~fr; M[sl]=m
        g=lambda a:Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('u1')); j(g(C),f'T_window{w}_C'); j(g(Em),f'T_window{w}_E'); j(Image.fromarray((np.clip(M,0,1)*255).astype('u1')),f'T_window{w}_M',95)
def data():
    import gzip,base64; md('data'); z=json.loads(gzip.decompress(base64.b64decode(json.load(open(WEB+'data/world.json'))[0]))); json.dump(dict(unit='m, 右手系 x東 y北 z上。rz はラジアン（反時計まわり）',place=z['place'],col=z['col'],lamps=z['lamps'],roads=z['rx'],road_half=7,sidewalk=4.6,edge=137.6,start=dict(hero=[-32.9,-28.2],parcel=[-31.4,-20.6],car=[-36.35,-15.2])),open(E+'data/layout.json','w'))
    js=open(WEB+'js/game.js').read(); b=js[js.index('export const CAR={')+18:]; b=b[:b.index('};')+1]; C={}
    for m in re.finditer(r"(\w+):\{(name:.*?)\}",b): C[m[1]]={k:(float(v) if not v.startswith("'") else v[1:-1]) for k,v in re.findall(r"(\w+):('[^']*'|[-\d.]+)",m[2])}
    json.dump(C,open(E+'data/cars.json','w'),ensure_ascii=False,indent=1); json.dump(pal(),open(E+'data/palette.json','w')); print(C)
if __name__=='__main__':
    for a in sys.argv[1:]: dict(city=city,props=props,cars=cars,tex=tex,data=data,marks=marks,recipe=recipe).get(a,lambda:person(a))()
