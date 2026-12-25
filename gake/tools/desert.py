# 「朝焼けの一枚岩」で共通に使う 空・光・砂岩
from common import *
DSUN=Vector((.86,-.27,.37)).normalized(); HAZE=(.80,.60,.54)
def world_dawn(s,strength=1.0,clouds=True):
    w=s.world; w.use_nodes=True; t=NT(w.node_tree); t.n.clear(); out=t.add('ShaderNodeOutputWorld'); bg=t.add('ShaderNodeBackground'); t.l.new(bg.outputs[0],out.inputs[0])
    d=t.add('ShaderNodeTexCoord').outputs['Generated']; z=t.add('ShaderNodeSeparateXYZ',{0:d}).outputs[2]; zp=t.m('MAXIMUM',z,0.0)
    c=t.ramp(zp,[(0,(1.0,.50,.27)),(.06,(.92,.52,.36)),(.16,(.62,.47,.47)),(.34,(.30,.36,.50)),(.75,(.10,.17,.33))])
    g=t.m('MAXIMUM',t.vm('DOT_PRODUCT',d,tuple(DSUN)),0.0); c=t.mix(1,c,t.mix(t.m('POWER',g,5),(0,0,0),(1.1,.55,.20)),'ADD')
    # 高い所の すじ雲：風で のびた うすい雲。下から 朝日に そまる
    p=t.vm('SCALE',d,t.m('DIVIDE',1,t.m('ADD',zp,.09))); p=t.vm('MULTIPLY',p,(.55,1.25,0)); r=t.add('ShaderNodeVectorRotate',{'Vector':p,'Angle':.32}).outputs[0]; wa=t.vm('ADD',r,t.vm('SCALE',t.add('ShaderNodeTexNoise',{'Vector':r,'Scale':.5,'Detail':4.0}).outputs[1],.9))
    a=t.noise(t.vm('MULTIPLY',wa,(.45,2.1,1)),.9,13,.62,.3); b=t.noise(r,.26,4,.5); k=t.m('MULTIPLY',t.rng(t.m('ADD',t.m('MULTIPLY',a,.62),t.m('MULTIPLY',b,.5)),.53,.76),t.rng(z,.015,.12)); lit=t.ramp(t.noise(wa,1.7,8,.6),[(.35,(.62,.34,.34)),(.6,(1.35,.74,.46)),(.8,(1.9,1.15,.72))])
    c=t.mix(t.m('MULTIPLY',k,.85),c,lit); c=t.mix(t.rng(z,-.05,.0),(.36,.17,.10),c); t.set(bg,0,c); t.set(bg,1,strength)
def dsun(s,p=5.6):
    l=bpy.data.lights.new('Sun','SUN'); l.energy=p; l.angle=math.radians(.9); l.color=(1.0,.70,.44); o=bpy.data.objects.new('Sun',l); s.collection.objects.link(o); o.rotation_euler=DSUN.to_track_quat('Z','Y').to_euler(); return o
def sandstone(name,k=1.0,haze=0.0,sand=1.0,detail=1.0):
    """赤い砂岩：横の しま・黒い たれ・すきまの 砂。k＝もようの大きさ（遠景は 大きく）"""
    m,t,b,o=material(name); geo=t.add('ShaderNodeNewGeometry'); g=t.vm('SCALE',geo.outputs['Position'],1/k); up=t.add('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}).outputs[2]
    wp=t.vm('ADD',g,t.vm('SCALE',t.vm('SUBTRACT',t.add('ShaderNodeTexNoise',{'Vector':g,'Scale':.16,'Detail':5.0}).outputs[1],(.5,.5,.5)),1.6))
    st=t.noise(t.vm('MULTIPLY',wp,(.05,.05,1.35)),1,9,.62); fi=t.noise(t.vm('MULTIPLY',wp,(.35,.35,9)),1,8,.62,.2); n=t.noise(g,1.6,12,.66,.3); f2=t.noise(g,19,9,.72)
    c=t.ramp(t.m('ADD',t.m('MULTIPLY',st,.72),t.m('ADD',t.m('MULTIPLY',fi,.20),t.m('MULTIPLY',n,.10))),[(.33,(.085,.034,.022)),(.43,(.21,.075,.040)),(.50,(.33,.140,.075)),(.545,(.47,.27,.165)),(.60,(.25,.090,.048)),(.70,(.37,.18,.105))])
    c=t.mix(.5,c,t.ramp(f2,[(.3,(.55,.52,.52)),(.5,(1,1,1)),(.72,(1.45,1.38,1.3))]),'MULTIPLY')
    pa=t.noise(g,.23,9,.66,.5); c=t.mix(t.m('MULTIPLY',t.rng(pa,.42,.62),.55),c,t.mix(1,c,(.50,.46,.50),'MULTIPLY')); li=t.rng(t.noise(g,3.4,8,.68,.4),.60,.68); c=t.mix(t.m('MULTIPLY',li,.35),c,(.42,.36,.27))
    side=t.m('SUBTRACT',1,t.rng(t.m('ABSOLUTE',up),.35,.75)); va=t.noise(t.vm('MULTIPLY',g,(1.5,1.5,.10)),1,9,.66,.3); c=t.mix(t.m('MULTIPLY',t.m('MULTIPLY',t.rng(va,.50,.63),side),.72),c,(.040,.018,.014))
    ao=t.add('ShaderNodeAmbientOcclusion',{'Distance':.6*k},samples=4).outputs['AO']; cv=t.m('SUBTRACT',1,t.rng(ao,.35,.92)); c=t.mix(t.m('MULTIPLY',cv,.6),c,(.050,.018,.010)); e=t.rng(geo.outputs['Pointiness'],.515,.58); c=t.mix(t.m('MULTIPLY',e,.4),c,(.70,.40,.24))
    if sand: 
        ds=t.m('MULTIPLY',t.rng(up,.80,.97),t.rng(t.m('ADD',t.m('MULTIPLY',t.noise(g,.42,8,.6,.4),.7),t.m('ADD',t.m('MULTIPLY',n,.3),t.m('MULTIPLY',cv,.16))),.50,.60)); c=t.mix(t.m('MULTIPLY',ds,.9*sand),c,t.ramp(t.noise(g,9,9,.7),[(.35,(.46,.235,.12)),(.65,(.66,.39,.22))]))
    t.set(b,'Base Color',c); t.set(b,'Roughness',t.m('ADD',.70,t.m('MULTIPLY',f2,.3)))
    h=t.m('ADD',t.m('MULTIPLY',st,.9),t.m('ADD',t.m('MULTIPLY',fi,.55),t.m('ADD',t.m('MULTIPLY',n,.7),t.m('MULTIPLY',f2,.22*detail)))); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':h,'Strength':.85,'Distance':.10*k}))
    if haze: hazed(t,b,o,haze)
    return m
def hazed(t,b,o,k):
    dist=t.add('ShaderNodeCameraData').outputs['View Distance']; z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]; f=t.m('SUBTRACT',1,t.m('EXPONENT',t.m('MULTIPLY',dist,-k))); f=t.m('MAXIMUM',f,t.m('MULTIPLY',t.rng(z,-20,-66),t.rng(dist,220,900,0,.85)))
    em=t.add('ShaderNodeEmission',{0:(*HAZE,1),1:.92}); mx=t.add('ShaderNodeMixShader',{0:f}); t.l.new(b.outputs[0],mx.inputs[1]); t.l.new(em.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
