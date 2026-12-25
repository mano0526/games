"""引っ越しセットの確認： 書き出したファイルだけを読み直し、materials.json のとおりに材質を付けて描く。 python ue_check.py street|cars|people|shop 出力.png"""
import bpy,sys,math,json,os
from mathutils import Vector,Euler
E=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-ue/'); k,out=sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; D=bpy.data; R=json.load(open(E+'data/materials.json')); LY=json.load(open(E+'data/layout.json'))
s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=False; s.cycles.max_bounces=4; s.render.resolution_x=960; s.render.resolution_y=540; s.view_settings.view_transform='AgX'; w=D.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.36,.55,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35 if k in('street','shop') else 1.
def mat(m):
    r=R[m.name.split('.')[0]]; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new; b=N('ShaderNodeBsdfPrincipled'); o=N('ShaderNodeOutputMaterial'); L(b.outputs[0],o.inputs[0]); uv=N('ShaderNodeUVMap'); nm=[u for u in ('UVMap','UV0')] ; uv.uv_map='UVMap.001' if r['uv'] else 'UVMap'; mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(r['scale'],)*2+(1,); L(uv.outputs[0],mp.inputs[0])
    def t(f,v=mp,data=False): x=N('ShaderNodeTexImage'); p=[E+'textures/'+f+e for e in('.jpg','.png') if os.path.exists(E+'textures/'+f+e)][0]; x.image=D.images.load(p,check_existing=True); data and setattr(x.image.colorspace_settings,'name','Non-Color'); L(v.outputs[0],x.inputs[0]); return x
    b.inputs['Base Color'].default_value=(*r['color'],1); b.inputs['Roughness'].default_value=r['rough']; b.inputs['Metallic'].default_value=r['metal']; col=None
    def mul(a,c): x=N('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; L(a,x.inputs[6]); x.inputs[7].default_value=(*c,1); return x.outputs[2]
    if r.get('c'): c=t(r['c']); col=mul(c.outputs[0],r['color'])
    if r['kind']=='masked': L(c.outputs[1],b.inputs['Alpha'])
    if r.get('n'): n=t(r['n'],data=True); q=N('ShaderNodeNormalMap'); q.uv_map=uv.uv_map; L(n.outputs[0],q.inputs[1]); L(q.outputs[0],b.inputs['Normal'])
    if r['kind']=='facade':
        u0=N('ShaderNodeUVMap'); u0.uv_map='UVMap'; M=t(r['win']+'_M',u0,True); W=t(r['win']+'_C',u0); e=t(r['win']+'_E',u0); sp=N('ShaderNodeSeparateColor'); L(M.outputs[0],sp.inputs[0]); x=N('ShaderNodeMix'); x.data_type='RGBA'; L(sp.outputs[0],x.inputs[0]); L(col,x.inputs[6]); L(W.outputs[0],x.inputs[7]); col=x.outputs[2]; L(e.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=r['emis']
    elif r['kind']=='shop':
        m2=N('ShaderNodeMapping'); m2.inputs['Scale'].default_value=(1,2,1); L(uv.outputs[0],m2.inputs[0]); f=t(r['front'],m2); f.extension='CLIP'; x=N('ShaderNodeMix'); x.data_type='RGBA'; L(f.outputs[1],x.inputs[0]); L(c.outputs[0],x.inputs[6]); L(f.outputs[0],x.inputs[7]); b.inputs['Base Color'].default_value=(.01,.01,.01,1); col=None; L(x.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=r['emis']
    elif r.get('e'): L(t(r['e']).outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=r['emis']
    elif r['emis']: b.inputs['Emission Color'].default_value=(*r['color'],1); b.inputs['Emission Strength'].default_value=r['emis']
    if r['kind']=='ground': b.inputs['Roughness'].default_value=.22
    if col: L(col,b.inputs['Base Color'])
done=set()
def imp(f):
    b=set(D.objects); (bpy.ops.import_scene.gltf if f.endswith('glb') else bpy.ops.import_scene.fbx)(filepath=E+f); n=list(set(D.objects)-b)
    if not f.endswith('fbx'):
        for o in n:
            if o.type!='MESH': continue
            for i,u in enumerate(o.data.uv_layers): u.name='UVMap' if i==0 else 'UVMap.001'
            for m in o.data.materials:
                if m and m.name not in done: done.add(m.name); mat(m)
    return n
def light(t,e,loc,rot=(0,0,0),col=(1,1,1)): l=D.lights.new('l',t); l.energy=e; l.color=col; o=D.objects.new('l',l); o.location=loc; o.rotation_euler=rot; s.collection.objects.link(o); return l
if k in('street','shop'):
    for n in os.listdir(E+'city'):
        if n[3:] in('ground.glb','markings.glb') or n[9:11] in('00','01','02','10','11','12','20','21','22'): imp('city/'+n)
    X,Y=-42,-10
    for n,L_ in LY['place'].items():
        near=[p for p in L_ if math.hypot(p[0]-X,p[1]-Y)<70]; v=set(p[4] for p in near) if n=='tree' else {None}
        for vv in v:
            src=None
            for p in near:
                if vv is not None and p[4]!=vv: continue
                if src is None: src=[o for o in imp(f"props/SM_{n+(str(vv) if vv is not None else '')}.glb") if o.type=='MESH'][0]; o=src
                else: o=src.copy(); s.collection.objects.link(o)
                o.rotation_mode='XYZ'; o.location=(p[0],p[1],0); o.rotation_euler=(0,0,p[2]); o.scale=(p[3],)*3
                if n=='lamp': light('SPOT',1400,(p[0]+2.6*math.cos(p[2]),p[1]+2.6*math.sin(p[2]),8.4),(0,0,0),(1,.72,.42)).spot_size=2.4
    eye,look,L=((-38,-36,1.9),(-44,10,3.4),24) if k=='street' else ((-46,6,1.7),(-53.6,12,2.2),24)
elif k=='cars':
    J=json.load(open(E+'data/car_wheels.json'))
    for i,n in enumerate(J):
        for o in imp(f'cars/SM_car_{n}.glb'): o.location.x+=i*2.6
        W=[o for o in imp(f'cars/SM_wheel_{n}.glb') if o.type=='MESH'][0]
        for j,p in enumerate(J[n]['wheels']):
            q=W if j==0 else W.copy()
            if j: s.collection.objects.link(q)
            q.location=(p[0]+i*2.6,p[1],p[2]); q.rotation_mode='XYZ'; q.rotation_euler=(0,0,math.pi if p[0]<0 else 0)
    light('SUN',3,(0,0,9),(.7,.3,2.2)); eye,look,L=(9,9,3.2),(3.9,0,.6),32
else:
    for i,n in enumerate(('hero','p1','p2','p3','walk','run','sit')):
        e=D.objects.new('e',None); s.collection.objects.link(e); e.location.x=i*1.05; h=n if i<4 else 'hero'; r=[o for o in imp(f'people/SK_{h}.fbx') if o.type=='ARMATURE'][0]
        if i>=4: a=[o for o in imp(f'people/anim/A_hero_{n}.fbx') if o.type=='ARMATURE'][0]; [(lambda c:(setattr(c,'target',a),setattr(c,'subtarget',b.name),setattr(c,'target_space','POSE'),setattr(c,'owner_space','POSE')))(b.constraints.new('COPY_TRANSFORMS')) for b in r.pose.bones]
        r.parent=e
    s.frame_set(8); light('SUN',3,(0,0,9),(.8,.2,.4)); eye,look,L=(3.15,-9.5,1.2),(3.15,0,.9),40
c=D.cameras.new('c'); c.lens=L; o=D.objects.new('c',c); o.location=eye; o.rotation_euler=(Vector(look)-Vector(eye)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o); s.camera=o; s.render.filepath=out; bpy.ops.render.render(write_still=True)
