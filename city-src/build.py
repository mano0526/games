"""全体を組み立てる： python build.py [出力.blend]"""
import bpy, sys, math, os, time
from core import *; import city, car as K, character as H
def build(quick=False,cloth=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.name='交差点'; F=240; s.frame_start=1; s.frame_end=F; s.render.fps=60
    C={k:coll(k) for k in('街','店と看板','小物','木','車','人','天気','カメラと光')}; M=city.mats(); T0=time.time(); lap=lambda n:print(f'[{time.time()-T0:6.1f}s] {n}',flush=True)
    city.roads(M,C['街']); city.buildings(M,C['街']); city.far_view(M,C['街']); lap('建物'); city.signals(M,C['小物']); city.lamps(M,C['小物']); city.furniture(M,C['小物']); lap('小物')
    for i,(x,y) in enumerate([(-9.4,17.5),(-9.4,27),(-9.4,38),(-9.4,50),(9.3,36),(9.3,47),(9.3,58),(-9.4,64),(9.3,72),(9.6,-13),(-9.4,-15),(20,9.4),(31,9.4),(-20,9.4),(-31,9.4),(19,-9.4),(30,-9.4),(-21,-9.4),(-33,-9.4)]): city.tree(M,C['木'],x,y,30+i,rnd_h(i),5200 if i<6 else 3200)
    lap('木'); city.debris(M,C['小物'],F); city.rain(M,C['天気']); city.fog(M,C['天気']); city.trails(M,C['天気']); city.steam(M,C['天気'],-1.9,2.6); city.neon_spill(C['カメラと光']); lap('天気')
    # ---- 車
    P=K.carpaint; cc=C['車']
    hero_car=K.car('dominus','muscle',P('paint_red',(.26,.010,.010),.22,.45),cc,style='five',plate='plate1',lights=True,brake=False)
    def path(f): t=(f-1)/60; return (-4.6+5.2*t,-1.9+.02*math.sin(t),-math.pi/2,0.)
    K.drive(hero_car,path,1,F)
    K.car('taxi','sedan',P('paint_taxi',(.72,.36,.02),.05,.6),cc,(-1.75,15.6),math.pi,style='steel',plate='plate2',brake=False,taxi=True)
    K.car('suv','suv',P('paint_black',(.012,.014,.018),.3,.55),cc,(-5.15,15.9),math.pi,style='sport',plate='plate3',brake=False)
    K.car('silver','sedan',P('paint_silver',(.36,.37,.39),.6,.5),cc,(5.2,22.),0,style='sport',plate='plate3',brake=True,lights=True)
    K.car('parkL1','sedan',P('paint_blue',(.03,.07,.16),.4,.7,.2),cc,(-5.9,27.5),math.pi,style='steel',lights=False,brake=False); K.car('parkL2','suv',P('paint_white',(.55,.55,.53),.1,.75),cc,(-5.9,34.2),math.pi,style='steel',lights=False,brake=False)
    K.car('parkR1','sedan',P('paint_beige',(.30,.25,.18),.3,.85,.35),cc,(5.95,38.),0.,style='steel',lights=False,brake=False); K.car('gas1','suv',P('paint_green',(.02,.06,.04),.3,.6),cc,(LOTX()+5.9,LOTX()+9.2),.03,style='sport',lights=False,brake=False)
    for i,(x,y) in enumerate(((-1.8,58),(-5.2,72),(1.8,52),(5.2,66),(-1.8,92))): K.car(f'far{i}','sedan' if i%2 else 'suv',D.materials[('paint_silver','paint_black','paint_white')[i%3]],cc,(x,y),math.pi if x<0 else 0,style='steel',lights=x<0,brake=x>0)
    for i,(x,y) in enumerate(((5.9,-24),(5.9,-31),(-5.9,-27),(-5.9,-40),(1.8,-46),(-1.9,-58))): K.car(f'south{i}','sedan' if i%2 else 'suv',D.materials[('paint_silver','paint_beige','paint_blue','paint_black')[i%4]],cc,(x,y),math.pi if x<0 else 0,style='steel',lights=abs(x)<3,brake=False)
    for i,(x,y,r) in enumerate(((24,-1.8,math.pi/2),(36,-5.2,math.pi/2),(48,1.8,-math.pi/2),(-22,1.8,-math.pi/2),(-30,5.1,-math.pi/2),(-44,-1.8,math.pi/2),(31,5.7,-math.pi/2),(-19,-5.8,math.pi/2))): K.car(f'x{i}',('sedan','suv')[i%2],D.materials[('paint_blue','paint_silver','paint_beige','paint_black','paint_white')[i%5]],cc,(x,y),r,style=('sport','steel')[i%2],lights=i<6 and x*(-1 if r>0 else 1)*-1<0,brake=i<6)
    lap('車')
    # ---- 主人公
    ground=lambda x,y:0. if (abs(x)<7 or abs(y)<7) else .15
    arm,parts=H.human('主人公',C['人'],H.HERO['mix'],'skin_young_caucasian_male2.jpg','male_casualsuit05','shoes02','short04',(1.,.9,.8),tint=(1.75,1.65,1.4)); T=H.add_ik(arm,C['人']); H.walk(arm,T,(1.15,-15.2),1,F+4,ground=ground,step=2 if not quick else 4,head=(8,3))
    H.strands(arm,parts); H.face_hair(arm,parts)
    if cloth: H.jacket(arm,parts,F)
    ped=lambda n,mix,sk,of,sh,ha,p,hd,ph,tint=None,sp=1.2:(lambda a:H.walk(a[0],H.add_ik(a[0],C['人']),p,1,F+4,ground=ground,step=4,heading=hd,phase0=ph,speed=sp))(H.human(n,C['人'],mix,sk,of,sh,ha,tint=tint))
    m2=dict(H.HERO['mix']); m2['macrodetails/height/male-young-averagemuscle-averageweight-maxheight']=.05
    ped('通行人1',m2,'skin_middleage_african_male.jpg','male_casualsuit01','shoes05','short01',(-3.2,9.3),math.pi/2,.2); ped('通行人2',H.HERO['mix'],'skin_middleage_asian_male.jpg','male_elegantsuit01','shoes03','short02',(9.2,14.),math.pi*.98,.6); ped('通行人3',m2,'skin_old_caucasian_male.jpg','male_casualsuit03','shoes01','short03',(-9.,21.),math.pi,.4)
    ped('通行人4',m2,'skin_young_caucasian_male2.jpg','male_casualsuit05','shoes02','short03',(2.3,9.2),-math.pi/2,.7,(.9,.95,1.3),1.3); ped('通行人5',H.HERO['mix'],'skin_middleage_african_male.jpg','male_worksuit01','shoes02','short01',(5.6,8.5),math.pi/2,.1,None,1.15)
    lap('人'); camera(arm,F,C['カメラと光']); hero_light(C['カメラと光']); sky(s); settings(s); comp(s); lap('設定'); return s,arm,M
def fcurves(o):
    a=o.animation_data.action; return a.fcurves if hasattr(a,'fcurves') else [q for l in a.layers for s in l.strips for cb in s.channelbags for q in cb.fcurves]
def hero_light(c):
    """街灯とネオンが主人公のふちを拾う光。主人公だけに効かせ、路面や街の明るさは変えない"""
    L=coll('主人公の光の対象')
    for o in D.objects:
        if o.name.startswith('主人公') and o.type in('MESH','CURVES'): link(o,L)
    for n,p,e,co,sz in(('街灯の縁光',(4.3,-12.1,3.7),210,(1.,.66,.36),.5),('ネオンの縁光',(-2.3,-12.5,2.7),190,(1.,.24,.52),.8),('後ろの街灯',(-3.4,-17.6,4.6),14,(1.,.80,.58),.35)):
        l=D.lights.new(n,'AREA'); l.energy=e; l.color=co; l.size=sz; o=link(D.objects.new(n,l),c); o.location=p; o.rotation_euler=(Vector((1.15,-13.6,1.35))-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
        for f in(1,241): o.location.y=p[1]+1.24*(f-60)/60; o.keyframe_insert('location',frame=f)   # 歩く主人公に付いていく
        for q in fcurves(o): 
            for k in q.keyframe_points: k.interpolation='LINEAR'
        o.light_linking.receiver_collection=L
def LOTX(): return city.LOT
def rnd_h(i): return [6.6,7.4,6.2,7.8,6.9,7.3,6.4,7.,7.5,6.8,6.5][i%11]
def camera(arm,F,c):
    """肩越し35mm。主人公をばね（臨界減衰に近い）で追い、わずかに遅れて付いてくる"""
    s=bpy.context.scene; cam=D.cameras.new('肩越し35mm'); cam.lens=35; cam.sensor_width=36; o=link(D.objects.new('肩越しカメラ',cam),c); s.camera=o; o.rotation_mode='QUATERNION'; dt=1/60; p=v=None; look=lv=None
    for f in range(-60,F+3):
        t=(max(f,1)-1)/60 if f>=1 else (f-1)/60; root=Vector((1.15,-15.2+1.24*t,0)); tgt=root+Vector((.80,-2.75,1.66)); lk=root+Vector((.30,9.,1.30))
        if p is None: p,v,look,lv=tgt.copy(),Vector((0,1.24,0)),lk.copy(),Vector((0,1.24,0))
        w=7.; v+=((tgt-p)*w*w-v*2*w*.85)*dt; p+=v*dt; lv+=((lk-look)*25-lv*8.5)*dt; look+=lv*dt
        if f>=1:
            hh=Vector((.006*math.sin(t*2.3)+.003*math.sin(t*5.1+1),0,.005*math.sin(t*2*2*math.pi/1.1)+.003*math.sin(t*1.7))); q=p+hh; o.location=q; o.rotation_quaternion=(look+hh*1.5-q).to_track_quat('-Z','Y'); o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion',frame=f)
    cam.dof.use_dof=True; cam.dof.aperture_fstop=5.; cam.dof.aperture_blades=9; cam.dof.focus_distance=3.0; cam.clip_end=2000
def sky(s):
    w=D.worlds.new('夕空'); s.world=w; t=NT('w',w); mp=t.n('ShaderNodeMapping',{0:t.tc('Generated')}); mp.inputs['Rotation'].default_value=(0,0,-math.pi/2-.10); e=t.n('ShaderNodeTexEnvironment'); e.image=img(GEN+'sky.hdr',True); t.set(e.inputs[0],mp); t.set(t.o.inputs[0],t.n('ShaderNodeBackground',{0:t.mix(1.,e.outputs[0],(1.28,.94,.76),'MULTIPLY'),1:1.25}))
    l=D.lights.new('夕日','SUN'); l.energy=2.4; l.color=(1.,.50,.24); l.angle=math.radians(2.5); o=link(D.objects.new('夕日',l)); o.rotation_euler=(math.radians(-84),0,math.radians(-3))
def comp(s):
    s.render.compositor_device = 'CPU'  # 既定のGPUのままだと、GPUの無い環境で描画が止まる
    """仕上げ：光のにじみ・筋・色収差・周辺減光・色調・フィルムの粒"""
    g=D.node_groups.new('仕上げ','CompositorNodeTree'); s.compositing_node_group=g; g.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor'); N=g.nodes.new; L=g.links.new
    rl=N('CompositorNodeRLayers'); o=N('NodeGroupOutput'); cur=rl.outputs['Image']
    def glare(ty,**k):
        nonlocal cur
        x=N('CompositorNodeGlare'); x.inputs['Type'].default_value=ty
        for a,b in k.items():
            i=x.inputs.get(a.replace('_',' '))
            if i is not None: i.default_value=b
            else: print('glare?',a,[q.name for q in x.inputs])
        L(cur,x.inputs['Image']); cur=x.outputs['Image']
    glare('Bloom',Quality='High',Threshold=1.1,Smoothness=.5,Strength=.26,Size=.62,Saturation=1.)
    glare('Streaks',Quality='High',Threshold=9.,Strength=.018,Streaks=2,Streaks_Angle=0.,Iterations=4,Fade=.93)
    ld=N('CompositorNodeLensdist'); L(cur,ld.inputs['Image']); ld.inputs['Distortion'].default_value=.006; ld.inputs['Dispersion'].default_value=.008; ld.inputs['Fit'].default_value=True; cur=ld.outputs[0]
    cb=N('CompositorNodeColorBalance'); L(cur,cb.inputs['Image'])     # 影を青緑へ、明るい所をわずかに暖かく
    for q in cb.inputs:
        if q.type=='RGBA' and q.name in('Lift','Gamma','Gain'): q.default_value={'Lift':(.985,1.0,1.03,1),'Gamma':(.995,1.,1.01,1),'Gain':(1.045,1.0,.955,1)}[q.name]
    cur=cb.outputs[0]
    m=N('CompositorNodeEllipseMask'); m.inputs['Size'].default_value=(.92,.80); bl=N('CompositorNodeBlur'); L(m.outputs[0],bl.inputs['Image']); bl.inputs['Size'].default_value=(520,520); mr=N('ShaderNodeMapRange'); L(bl.outputs[0],mr.inputs['Value']); mr.inputs['To Min'].default_value=.62; mr.inputs['To Max'].default_value=1.
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1.; L(cur,mx.inputs[6]); L(mr.outputs[0],mx.inputs[7]); cur=mx.outputs[2]
    ic=N('CompositorNodeImageCoordinates'); L(rl.outputs['Image'],ic.inputs[0]); tm=N('CompositorNodeSceneTime') if hasattr(bpy.types,'CompositorNodeSceneTime') else None
    wn=N('ShaderNodeTexWhiteNoise'); wn.noise_dimensions='4D'; L(ic.outputs['Pixel'],wn.inputs['Vector']); L(tm.outputs['Frame'],wn.inputs['W'])
    gr=N('ShaderNodeMapRange'); L(wn.outputs['Value'],gr.inputs['Value']); gr.inputs['To Min'].default_value=.955; gr.inputs['To Max'].default_value=1.045
    m2=N('ShaderNodeMix'); m2.data_type='RGBA'; m2.blend_type='MULTIPLY'; m2.inputs[0].default_value=1.; L(cur,m2.inputs[6]); L(gr.outputs[0],m2.inputs[7]); cur=m2.outputs[2]
    L(cur,o.inputs[0]); return g
def settings(s):
    r=s.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=2560,1440; r.use_motion_blur=True; r.motion_blur_shutter=.35; y=s.cycles; y.samples=256; y.use_adaptive_sampling=True; y.adaptive_threshold=.015; y.adaptive_min_samples=32; y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.denoising_input_passes='RGB_ALBEDO_NORMAL'; y.max_bounces=10; y.diffuse_bounces=4; y.glossy_bounces=5; y.transmission_bounces=8; y.transparent_max_bounces=24; y.volume_bounces=1; y.sample_clamp_indirect=8.; y.caustics_reflective=False; y.caustics_refractive=False; y.blur_glossy=.6; y.use_light_tree=True
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print('look',e)
    s.view_settings.exposure=.25; r.image_settings.file_format='PNG'; r.use_persistent_data=True
if __name__=='__main__':
    q='quick' in sys.argv; s,a,M=build(q,cloth='nocloth' not in sys.argv); p=OUT+'city.blend'; bpy.ops.wm.save_as_mainfile(filepath=p); print('保存',p,os.path.getsize(p)//1000000,'MB')
