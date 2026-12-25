# 「雪夜の鐘楼」の遠景：雪の峰・雲の海・月（Q=pano で 環境光 env2.hdr）。far.py と同じカメラ
from night import *
q=os.environ.get('Q','lo'); s=reset(); world_night(s,1.0,True); moon(s,2.9); random.seed(8); K={'hi':1,'mid':1.35}.get(q,2.4)
def haze(t,b,o,k,zfog=True):
    # 空気遠近＋低い所ほど もやに しずむ
    dist=t.add('ShaderNodeCameraData').outputs['View Distance']; f=t.m('SUBTRACT',1,t.m('EXPONENT',t.m('MULTIPLY',dist,-k)))
    if zfog: z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]; f=t.m('MAXIMUM',f,t.m('MULTIPLY',t.rng(z,55,-45),t.rng(dist,320,1000)))
    em=t.add('ShaderNodeEmission',{0:(.205,.265,.42,1),1:1.0}); mx=t.add('ShaderNodeMixShader',{0:f}); t.l.new(b.outputs[0],mx.inputs[1]); t.l.new(em.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
def alp():
    m,t,b,o=material('alp'); geo=t.add('ShaderNodeNewGeometry'); g=geo.outputs['Position']; nz=t.add('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}).outputs[2]
    n=t.noise(g,.045,14,.68,.4); f=t.noise(t.vm('MULTIPLY',g,(1,1,.4)),.35,12,.7,.5); rock=t.ramp(t.m('ADD',t.m('MULTIPLY',n,.4),t.m('MULTIPLY',f,.6)),[(.3,(.012,.013,.017)),(.55,(.055,.055,.062)),(.75,(.13,.125,.125))])
    k=t.rng(t.m('ADD',nz,t.m('ADD',t.m('MULTIPLY',t.m('SUBTRACT',f,.5),1.25),t.m('MULTIPLY',t.m('SUBTRACT',n,.5),.7))),.42,.60); t.set(b,'Base Color',t.mix(k,rock,(.78,.84,.93))); t.set(b,'Roughness',.75)
    t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',f,t.m('MULTIPLY',t.noise(g,1.4,8,.7),.3)),'Strength':.8,'Distance':2.4})); haze(t,b,o,.00042); return m
A=alp()
def range_(cx,cy,w,d,h,seed,res,base=-120,sharp=1.0):
    """とがった尾根の山なみ（尾根の強い ゆらぎで 高さを作る）"""
    nx,ny=int(w/res),int(d/res); V=[];F=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx*2-1,j/ny*2-1; x=cx+u*w/2; y=cy+v*d/2; p=Vector((x/w*2.7+seed,y/w*2.7,seed*1.7)); wp=p+noise.noise_vector(p*1.6)*.28
            a=1;f=1;r=0;wt=1;tot=0
            for o_ in range(8): 
                n_=1-abs(noise.noise(wp*f)*1.55); n_=max(0,n_)**(1.25 if o_==0 else 1.9)*wt; r+=n_*a; tot+=a; wt=min(1,n_*1.9); f*=2.07; a*=.5
            e=max(0,1-(abs(u)**2.6))*max(0,1-abs(v)**2.2); V.append((x,y,base+(h-base)*((.42*(.5+.75*noise.noise(p*.8+Vector((0,0,4))))+.78*r/tot))**sharp*e**.6))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    return mesh_obj('alp',V,F,A)
range_(-420,760,820,560,250,1.3,2.6*K); range_(520,900,900,620,300,4.1,3.0*K); range_(40,1650,1900,800,330,7.7,5.5*K); range_(-1500,2300,2300,900,520,2.2,8*K); range_(1500,2500,2300,900,480,9.4,8*K); range_(215,330,190,170,34,5.2,.9*K,-110); range_(-150,300,130,120,6,6.6,.8*K,-110)
def clouds():
    # 雲の海：本物の 体積（光が中を通る もや）
    m=bpy.data.materials.new('cl'); m.use_nodes=True; t=NT(m.node_tree); t.n.clear(); o=t.add('ShaderNodeOutputMaterial'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; z=t.add('ShaderNodeSeparateXYZ',{0:g}).outputs[2]
    q3=t.vm('MULTIPLY',g,(1,.8,1.5)); n=t.m('ADD',t.m('MULTIPLY',t.noise(q3,.0065,3,.5),.62),t.m('MULTIPLY',t.noise(q3,.026,7,.60,.3),.46)); top=t.rng(z,-104,-30,1.0,0.0,False)
    de=t.rng(t.m('ADD',n,t.m('SUBTRACT',t.m('MULTIPLY',top,.95),.33)),.50,.57); v=t.add('ShaderNodeVolumePrincipled'); t.set(v,'Color',(.985,.99,1.0)); t.set(v,'Density',t.m('MULTIPLY',de,.16)); t.set(v,'Anisotropy',.45); t.l.new(v.outputs[0],o.inputs['Volume'])
    V=[(x,y,z_) for z_ in(-104,-30) for x,y in((-3600,20),(3600,20),(3600,4200),(-3600,4200))]; mesh_obj('cl',V,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,False)
    s.cycles.volume_bounces=5; s.cycles.max_bounces=8; s.cycles.volume_max_steps=256
    try: s.cycles.volume_unbiased=False; s.cycles.volume_step_rate=float(os.environ.get('VR','1'))
    except Exception as e: print(e)
def under():
    # 雲の切れ目の 底（まっ黒な穴に ならないように）
    m,t,b,o=material('under'); em=t.add('ShaderNodeEmission',{0:(.19,.25,.39,1),1:1.0}); t.l.new(em.outputs[0],o.inputs[0]); mesh_obj('under',[(-9000,-300,-88),(9000,-300,-88),(9000,9000,-88),(-9000,9000,-88)],[(0,1,2,3)],m)
if q!="pano": clouds(); under()
if q=='pano':
    setup(s,1024,512,64); c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; s.render.image_settings.file_format='HDR'; render(s,OUT+'/env2.hdr')
else:
    w,h,spp={'lo':(960,540,24),'hi':(4096,2304,160),'mid':(3072,1728,72)}[q]; setup(s,w,h,spp); s.cycles.tile_size=2048
    camera(s,(0,-46,7),(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','-.15')); render(s,OUT+f'/far2_{q}.png')
