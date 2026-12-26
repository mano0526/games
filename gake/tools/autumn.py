# 「紅葉の懸け舞台」で共通に使う 夕方の光・紅葉・杉の木材。PH の中身は green.py と同じ（t/ に japanese_cedar_planks・japanese_cedar_bark・forest_leaves_03 も）
import green
from mathutils import Vector
green.GSUN=Vector((.66,-.50,.46)).normalized(); green.GHAZE=(.88,.71,.53)
from green import *
def world_eve(s,k=1.0):
    w=s.world; w.use_nodes=True; t=NT(w.node_tree); t.n.clear(); out=t.add('ShaderNodeOutputWorld'); bg=t.add('ShaderNodeBackground'); t.l.new(bg.outputs[0],out.inputs[0])
    d=t.add('ShaderNodeTexCoord').outputs['Generated']; q=t.add('ShaderNodeSeparateXYZ',{0:d}); z=q.outputs[2]; zp=t.m('MAXIMUM',z,0.0)
    c=t.ramp(zp,[(0,(1.0,.74,.50)),(.09,(.92,.74,.60)),(.22,(.58,.64,.70)),(.45,(.26,.42,.62)),(.9,(.10,.21,.42))])
    p=t.vm('MULTIPLY',t.vm('SCALE',d,t.m('DIVIDE',1,t.m('ADD',zp,.10))),(1,1.5,0))
    def den(v): return t.m('ADD',t.m('MULTIPLY',t.noise(v,.55,13,.58,.3),.7),t.m('MULTIPLY',t.noise(v,.15,3,.5),.42))
    a=den(p); b=den(t.vm('ADD',p,(.28,-.2,0))); lit=t.m('ADD',.5,t.m('MULTIPLY',t.m('SUBTRACT',a,b),5),clamp=True); cl=t.ramp(lit,[(0,(.44,.40,.46)),(.5,(1.0,.80,.64)),(1,(2.0,1.42,.92))])
    c=t.mix(t.m('MULTIPLY',t.rng(a,.52,.68),t.rng(z,.02,.16)),c,cl); c=t.mix(t.rng(z,-.05,.0),(.14,.09,.05),c); t.set(bg,0,c); t.set(bg,1,k)
def esun(s,p=5.0):
    o=gsun(s,p); o.data.color=(1.0,.80,.55); o.data.angle=math.radians(.9); return o
RED=[(0,(.40,.040,.010)),(.30,(.60,.085,.012)),(.52,(.78,.20,.018)),(.72,(.84,.38,.035)),(.88,(.60,.42,.07)),(1,(.20,.25,.05))]
def maple(me,shift=0.0,dim=(.78,.74,.76)):
    """葉の 緑を ぬき、木ごと・枝ごとに ちがう 紅葉の色を のせる"""
    for m in me.materials:
        if not m or m.get('mp') or not ('lea' in m.name or 'twig' in m.name): continue
        m['mp']=1; t=NT(m.node_tree); r=t.add('ShaderNodeObjectInfo').outputs['Random']; g=t.add('ShaderNodeNewGeometry').outputs['Position']
        k=t.m('ADD',t.m('ADD',t.m('MULTIPLY',r,.72),shift),t.m('MULTIPLY',t.m('SUBTRACT',t.noise(g,.9,4,.6),.5),.7),clamp=True); col=t.ramp(k,RED)
        for n in [n for n in t.n if n.type=='TEX_IMAGE' and n.image and n.image.colorspace_settings.name=='sRGB']:
            to=[l.to_socket for l in n.outputs[0].links if l.to_socket.type=='RGBA']; h=t.add('ShaderNodeHueSaturation',{'Saturation':.0,'Value':3.2}); t.l.new(n.outputs[0],h.inputs['Color']); c=t.mix(1,t.mix(.25,h.outputs[0],(.8,.8,.8)),t.mix(1,col,dim,'MULTIPLY'),'MULTIPLY')
            for q in to: t.l.new(c,q)
    return me
def cedar(name='cedar',lie=0,dark=1.0,sc=.36,leaf=.0):
    """年をへた 杉。lie=1 は よこ木（木目を 横へ）、2 は 奥へ のびる 板"""
    m,t,b,o=material(name); ob=t.add('ShaderNodeTexCoord').outputs['Object']; q=t.add('ShaderNodeSeparateXYZ',{0:ob})
    if lie==1: ob=t.add('ShaderNodeCombineXYZ',{0:q.outputs[2],1:q.outputs[1],2:q.outputs[0]}).outputs[0]
    if lie==2: ob=t.add('ShaderNodeCombineXYZ',{0:q.outputs[0],1:q.outputs[2],2:q.outputs[1]}).outputs[0]
    r=t.add('ShaderNodeObjectInfo').outputs['Random']; g=t.vm('ADD',ob,t.vm('SCALE',(5.1,3.7,9.3),r)); w=t.add('ShaderNodeNewGeometry'); P=w.outputs['Position']
    a=box(t,g,'weathered_planks/diff.jpg',sc); h=t.add('ShaderNodeHueSaturation',{'Saturation':.55,'Value':.62}); t.set(h,'Color',box(t,g,'japanese_cedar_planks/diff.jpg',sc)); c=t.mix(t.rng(t.noise(P,.6,6,.6),.35,.65,.25,.75),h.outputs[0],a)
    c=t.mix(1,c,t.ramp(r,[(0,(.50*dark,.40*dark,.32*dark)),(.6,(.80*dark,.66*dark,.54*dark)),(1,(1.02*dark,.88*dark,.74*dark))]),'MULTIPLY')
    up=t.add('ShaderNodeSeparateXYZ',{0:w.outputs['Normal']}).outputs[2]; wet=t.rng(t.noise(P,.9,7,.62),.50,.66); c=t.mix(t.m('MULTIPLY',wet,.45),c,(.045,.032,.026)); t.set(b,'Base Color',c); t.set(b,'Roughness',t.m('SUBTRACT',.74,t.m('MULTIPLY',wet,.26)))
    t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',box(t,g,'weathered_planks/disp.jpg',sc,True),t.m('MULTIPLY',t.noise(g,30,4,.7),.12)),'Strength':.8,'Distance':.02})); return m
def leafmesh(n=6):
    """もみじの葉 n 種（7つに さけた形を 少し 反らせる）"""
    L=[]
    for i in range(n):
        m,t,b,o=material('mp%d'%i); r=t.add('ShaderNodeObjectInfo').outputs['Random']; t.set(b,'Base Color',t.ramp(r,RED)); t.set(b,'Roughness',.6); t.set(b,'Subsurface Weight',.0)
        A=[(-90,.55),(-62,.10),(-30,.62),(-8,.30),(22,.92),(48,.36),(90,1.05),(132,.36),(158,.92),(188,.30),(210,.62),(242,.10)]; V=[(0,0,0)]+[(math.cos(math.radians(a))*q,math.sin(math.radians(a))*q,.16*q*q*random.uniform(.2,1.6)) for a,q in A]; k=len(A)
        o=mesh_obj('ml',V,[(0,1+j,1+(j+1)%k) for j in range(k)],m,False); me=o.data; bpy.context.scene.collection.objects.unlink(o); L.append(me)
    return L
