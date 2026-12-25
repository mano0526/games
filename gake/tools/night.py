# 雪夜：空・月あかり・雪の材質（stage2.py と far2.py の共通部品）
from common import *
MOON=Vector((.62,-.42,.66)).normalized()      # 月あかりの向き（右手前の上から）
MOONV=Vector((.30,.90,.345)).normalized()     # 絵に写る月の向き
def world_night(s,strength=1.0,stars=False):
    w=s.world; w.use_nodes=True; t=NT(w.node_tree); t.n.clear()
    out=t.add('ShaderNodeOutputWorld'); bg=t.add('ShaderNodeBackground'); t.l.new(bg.outputs[0],out.inputs[0])
    d=t.add('ShaderNodeTexCoord').outputs['Generated']; sep=t.add('ShaderNodeSeparateXYZ',{0:d}); z=t.m('MAXIMUM',sep.outputs[2],0.0)
    c=t.ramp(z,[(0,(.30,.33,.46)),(.07,(.17,.23,.40)),(.25,(.060,.105,.23)),(.7,(.018,.036,.10))])
    # 夜明け前：左の低い所だけ うすい あかね色
    dawn=t.m('MULTIPLY',t.m('POWER',t.m('MAXIMUM',t.vm('DOT_PRODUCT',d,tuple(Vector((-.62,.78,0)).normalized())),0.0),4.0),t.m('POWER',t.m('SUBTRACT',1.0,z),13.0))
    c=t.mix(1.0,c,t.mix(dawn,(0,0,0),(.95,.42,.26)),'ADD')
    mv=t.vm('DOT_PRODUCT',d,tuple(MOONV)); c=t.mix(1.0,c,t.mix(t.m('POWER',t.m('MAXIMUM',mv,0.0),90.0),(0,0,0),(.13,.17,.24)),'ADD')
    if stars:
        v=t.vor(d,150); br=t.m('POWER',t.vor(d,150,'F1',1),1.0); br=t.m('POWER',t.add('ShaderNodeSeparateColor',{0:br}).outputs[0],9.0); st=t.m('MULTIPLY',t.rng(v,.13,.02),t.m('MULTIPLY',br,1.6)); c=t.mix(1.0,c,t.mix(t.m('MULTIPLY',st,t.rng(z,.1,.4)),(0,0,0),(1.0,1.05,1.2)),'ADD')
    # うすい筋雲：月のそばが 明るい
    p=t.vm('SCALE',d,t.m('DIVIDE',1.0,t.m('ADD',z,.13))); p=t.vm('MULTIPLY',p,(1,1,0)); n=t.m('ADD',t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',p,(.55,1.5,1)),.75,12,.6,.5),.7),t.m('MULTIPLY',t.noise(p,.2,3),.35))
    cov=t.m('MULTIPLY',t.rng(n,.50,.70),t.rng(z,.02,.16)); lit=t.m('POWER',t.m('MAXIMUM',mv,0.0),14.0)
    c=t.mix(t.m('MULTIPLY',cov,.8),c,t.mix(lit,(.060,.080,.135),(.62,.70,.84)))
    if stars:
        # 月（もようのある 円）
        disc=t.rng(mv,math.cos(math.radians(2.25)),math.cos(math.radians(2.1))); mar=t.rng(t.noise(d,34,8,.6,.4),.40,.62); c=t.mix(disc,c,t.mix(mar,(2.3,2.2,2.0),(1.15,1.16,1.18)))
    c=t.mix(t.rng(sep.outputs[2],-.08,.0),(.16,.20,.30),c); t.set(bg,0,c); t.set(bg,1,strength)
def moon(s,power=3.4):
    l=bpy.data.lights.new('Moon','SUN'); l.energy=power; l.angle=math.radians(1.6); l.color=(.66,.80,1.0)
    o=bpy.data.objects.new('Moon',l); s.collection.objects.link(o); o.rotation_euler=MOON.to_track_quat('Z','Y').to_euler(); return o
def snowmat(name='snow',k=1.0):
    m,t,b,o=material(name); g=t.add('ShaderNodeNewGeometry').outputs['Position']; n=t.noise(g,1.6*k,10,.62,.3); f=t.noise(g,34*k,8,.75); sp=t.noise(g,190*k,3,.8)
    t.set(b,'Base Color',t.ramp(n,[(.3,(.60,.67,.78)),(.55,(.80,.85,.92)),(.7,(.90,.93,.97))])); t.set(b,'Roughness',t.m('SUBTRACT',.72,t.m('MULTIPLY',t.rng(sp,.62,.70),.5)))
    t.set(b,'Subsurface Weight',.35); t.set(b,'Subsurface Radius',(.05,.08,.12)); t.set(b,'Specular IOR Level',.35)
    h=t.m('ADD',t.m('MULTIPLY',n,1.0),t.m('ADD',t.m('MULTIPLY',f,.20),t.m('MULTIPLY',sp,.06))); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':h,'Strength':.7,'Distance':.07/k})); return m
