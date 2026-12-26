# ガケップチ：Blender(bpy) 用の共通部品
import bpy, math, random, os, sys, time
import numpy as np
from mathutils import Vector, noise
OUT=os.environ.get('GAKE_OUT','/tmp/gake'); os.makedirs(OUT,exist_ok=True)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    if s.world is None: s.world=bpy.data.worlds.new('W')
    return s
def setup(s,w,h,spp=256,transparent=False,look='AgX - High Contrast'):
    s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=0.015 if spp>=128 else 0.06
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=12
    c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.use_persistent_data=True
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
    s.render.film_transparent=transparent
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look=look
    except Exception as e: print(e)
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if transparent else 'RGB'
class NT:
    """ノードを短く書くための道具"""
    def __init__(s,tree): s.t=tree; s.n=tree.nodes; s.l=tree.links
    def add(s,typ,_in=None,**kw):
        n=s.n.new(typ)
        for k,v in kw.items(): setattr(n,k,v)
        for k,v in (_in or {}).items(): s.set(n,k,v)
        return n
    def set(s,n,k,v):
        i=n.inputs[k]
        if hasattr(v,'is_output'): s.l.new(v,i)
        elif hasattr(v,'outputs'): s.l.new(v.outputs[0],i)
        else: i.default_value=(*v,1) if i.type=='RGBA' and isinstance(v,tuple) and len(v)==3 else v
    def m(s,op,a,b=0.0,c=0.0,clamp=False):
        n=s.n.new('ShaderNodeMath'); n.operation=op; n.use_clamp=clamp
        for i,v in enumerate((a,b,c)): s.set(n,i,v)
        return n.outputs[0]
    def vm(s,op,a,b=(0,0,0)):
        n=s.n.new('ShaderNodeVectorMath'); n.operation=op; s.set(n,0,a); 
        if op=='SCALE': s.set(n,'Scale',b)
        else: s.set(n,1,b)
        return n.outputs[1] if op in('DOT_PRODUCT','LENGTH','DISTANCE') else n.outputs[0]
    def ramp(s,f,stops,interp='LINEAR'):
        n=s.n.new('ShaderNodeValToRGB'); r=n.color_ramp; r.interpolation=interp
        while len(r.elements)<len(stops): r.elements.new(0.5)
        for e,(p,c) in zip(r.elements,stops):
            e.position=p; e.color=(c,c,c,1) if isinstance(c,(int,float)) else (*c,1)
        s.set(n,0,f); return n.outputs[0]
    def rng(s,v,a,b,c=0.0,d=1.0,smooth=True):
        n=s.n.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR'
        for i,x in enumerate((v,a,b,c,d)): s.set(n,i,x)
        return n.outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        n=s.n.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=blend
        s.set(n,0,f)
        for i,v in((6,a),(7,b)): s.set(n,i,(*v,1) if isinstance(v,tuple) and len(v)==3 else v)
        return n.outputs[2]
    def noise(s,vec,scale,detail=8,rough=.55,dist=0.0,typ='FBM'):
        n=s.n.new('ShaderNodeTexNoise'); n.noise_type=typ
        s.set(n,'Vector',vec); s.set(n,'Scale',scale); s.set(n,'Detail',detail); s.set(n,'Roughness',rough); s.set(n,'Distortion',dist)
        return n.outputs[0]
    def vor(s,vec,scale,feature='F1',out=0,rand=1.0):
        n=s.n.new('ShaderNodeTexVoronoi'); n.feature=feature
        s.set(n,'Vector',vec); s.set(n,'Scale',scale); s.set(n,'Randomness',rand); return n.outputs[out]
def material(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=NT(m.node_tree); t.n.clear()
    out=t.add('ShaderNodeOutputMaterial'); b=t.add('ShaderNodeBsdfPrincipled'); t.l.new(b.outputs[0],out.inputs[0])
    return m,t,b,out
def mesh_obj(name,verts,faces,mat=None,smooth=True,col=None):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    o=bpy.data.objects.new(name,me); (col or bpy.context.scene.collection).objects.link(o)
    if mat: me.materials.append(mat)
    if smooth: me.shade_smooth()
    return o
def camera(s,pos,target,fov_deg,name='Cam'):
    c=bpy.data.cameras.new(name); c.sensor_fit='HORIZONTAL'; c.angle=math.radians(fov_deg); c.clip_end=20000
    o=bpy.data.objects.new(name,c); s.collection.objects.link(o); o.location=pos
    o.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); s.camera=o; return o
def render(s,path):
    s.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',path,round(time.time()-t,1),'s',flush=True)
SUN_DIR=Vector((-0.80,-0.20,0.36)).normalized()  # 太陽の向き（左の低い光）
def world_sky(s,strength=1.0,cam_only_boost=1.0):
    w=s.world; w.use_nodes=True; t=NT(w.node_tree); t.n.clear()
    out=t.add('ShaderNodeOutputWorld'); bg=t.add('ShaderNodeBackground'); t.l.new(bg.outputs[0],out.inputs[0])
    d=t.add('ShaderNodeTexCoord').outputs['Generated']
    sky=t.add('ShaderNodeTexSky'); 
    try: sky.sky_type='MULTIPLE_SCATTERING'
    except Exception: pass
    sky.sun_disc=False; sky.sun_elevation=math.radians(15); 
    sky.sun_rotation=math.atan2(SUN_DIR.x,SUN_DIR.y)
    sep=t.add('ShaderNodeSeparateXYZ',{0:d}); z=t.m('MAXIMUM',sep.outputs[2],0.0)
    # 雲：高さのある板に うつした もくもく（光の方向に ずらした値との差で 陰をつける）
    zz=t.m('ADD',z,0.10); inv=t.m('DIVIDE',1.0,zz)
    p=t.vm('SCALE',d,inv); p=t.vm('MULTIPLY',p,(1,1,0))
    def dens(q):
        a=t.noise(q,.55,12,.56,.25); b=t.noise(t.vm('ADD',q,(7.3,2.1,0)),.17,3,.5)
        return t.m('ADD',t.m('MULTIPLY',a,.68),t.m('MULTIPLY',b,.42))
    c0=dens(p); c1=dens(t.vm('ADD',p,(SUN_DIR.x*.34,SUN_DIR.y*.34,0)))
    cov=t.rng(c0,.485,.62); thick=t.rng(c0,.55,.80)
    lit=t.m('ADD',.5,t.m('MULTIPLY',t.m('SUBTRACT',c0,c1),5.5),clamp=True)
    lit=t.m('MULTIPLY',lit,t.m('SUBTRACT',1.0,t.m('MULTIPLY',thick,.45)))
    ccol=t.ramp(lit,[(0,(.115,.135,.185)),(.35,(.27,.27,.32)),(.62,(.95,.66,.47)),(1,(2.1,1.45,.95))])
    sunv=t.vm('DOT_PRODUCT',d,tuple(SUN_DIR)); glow=t.m('POWER',t.m('MAXIMUM',sunv,0.0),6.0)
    skyc=t.vm('SCALE',sky.outputs[0],0.11 )
    haze=t.mix(t.m('POWER',t.m('SUBTRACT',1.0,z),9.0),(0,0,0),(.62,.50,.42))
    base=t.mix(1.0,skyc,haze,'ADD')
    base=t.mix(1.0,base,t.mix(glow,(0,0,0),(1.1,.62,.3)),'ADD')
    horizon=t.rng(z,.0,.16)
    col=t.mix(t.m('MULTIPLY',cov,horizon),base,ccol)
    # 水平線の下は 暗い海の色
    col=t.mix(t.rng(sep.outputs[2],-.06,.0),(.05,.07,.085),col)
    t.set(bg,0,col); t.set(bg,1,strength)
def sun(s,power=5.2):
    l=bpy.data.lights.new('Sun','SUN'); l.energy=power; l.angle=math.radians(1.2); l.color=(1.0,.76,.54)
    o=bpy.data.objects.new('Sun',l); s.collection.objects.link(o); o.rotation_euler=SUN_DIR.to_track_quat('Z','Y').to_euler(); return o
