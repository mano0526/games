# 「翠谷の風見台」で共通に使う 空・光・こけむした岩・草木。
# 岩・草・木は Poly Haven（CC0）の 実物の写し取り。環境変数 PH に m/〈名前〉/〈名前〉.blend と t/〈名前〉/diff.jpg… を 入れた場所を 渡す
from common import *
PH=os.environ['PH']; GSUN=Vector((-.62,-.46,.64)).normalized(); GHAZE=(.62,.74,.78)
def world_day(s,k=1.0):
    w=s.world; w.use_nodes=True; t=NT(w.node_tree); t.n.clear(); out=t.add('ShaderNodeOutputWorld'); bg=t.add('ShaderNodeBackground'); t.l.new(bg.outputs[0],out.inputs[0])
    d=t.add('ShaderNodeTexCoord').outputs['Generated']; z=t.add('ShaderNodeSeparateXYZ',{0:d}).outputs[2]; zp=t.m('MAXIMUM',z,0.0)
    c=t.ramp(zp,[(0,(.86,.90,.90)),(.08,(.66,.78,.86)),(.25,(.33,.53,.76)),(.8,(.10,.24,.50))]); g=t.m('MAXIMUM',t.vm('DOT_PRODUCT',d,tuple(GSUN)),0.0); c=t.mix(1,c,t.mix(t.m('POWER',g,7),(0,0,0),(.75,.62,.42)),'ADD')
    p=t.vm('MULTIPLY',t.vm('SCALE',d,t.m('DIVIDE',1,t.m('ADD',zp,.12))),(1,1,0))
    def den(q): return t.m('ADD',t.m('MULTIPLY',t.noise(q,.62,13,.56,.2),.68),t.m('MULTIPLY',t.noise(q,.19,3,.5),.42))
    a=den(p); b=den(t.vm('ADD',p,(GSUN.x*.3,GSUN.y*.3,0))); lit=t.m('ADD',.55,t.m('MULTIPLY',t.m('SUBTRACT',a,b),5),clamp=True); cl=t.ramp(lit,[(0,(.42,.50,.60)),(.5,(.95,.96,.97)),(1,(1.9,1.8,1.62))])
    c=t.mix(t.m('MULTIPLY',t.rng(a,.52,.66),t.rng(z,.0,.14)),c,cl); c=t.mix(t.rng(z,-.05,.0),(.10,.15,.09),c); t.set(bg,0,c); t.set(bg,1,k)
def gsun(s,p=5.0):
    l=bpy.data.lights.new('Sun','SUN'); l.energy=p; l.angle=math.radians(.8); l.color=(1.0,.92,.78); o=bpy.data.objects.new('Sun',l); s.collection.objects.link(o); o.rotation_euler=GSUN.to_track_quat('Z','Y').to_euler(); return o
_im={}
def img(p,data=False):
    k=(p,data)
    if k not in _im:
        i=bpy.data.images.load(os.path.join(PH,'t',p)); i.colorspace_settings.name='Non-Color' if data else 'sRGB'; _im[k]=i
    return _im[k]
def box(t,vec,p,sc,data=False):
    n=t.add('ShaderNodeTexImage',{0:t.vm('SCALE',vec,sc)},projection='BOX',projection_blend=.35); n.image=img(p,data); return n.outputs[0]
def hazed(t,b,o,k):
    dist=t.add('ShaderNodeCameraData').outputs['View Distance']; z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]
    f=t.m('SUBTRACT',1,t.m('EXPONENT',t.m('MULTIPLY',dist,-k))); f=t.m('MAXIMUM',f,t.m('MULTIPLY',t.rng(z,-30,-95),t.rng(dist,120,600,0,.80))); em=t.add('ShaderNodeEmission',{0:(*GHAZE,1),1:.95}); mx=t.add('ShaderNodeMixShader',{0:f}); src=o.inputs[0].links[0].from_socket; t.l.new(src,mx.inputs[1]); t.l.new(em.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
def cliff(name='cliff',sc=.28,haze=0,rock='rock_face_03',moss=.55):
    """岩肌の写真＋上を向いた面と くぼみに こけ"""
    m,t,b,o=material(name); ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]
    c=box(t,g,rock+'/diff.jpg',sc); mo=t.mix(.55,box(t,g,'aerial_grass_rock/diff.jpg',sc*1.4),(.075,.12,.022)); n=t.noise(g,.9 if not haze else .05,8,.6); k=t.rng(t.m('ADD',up,t.m('MULTIPLY',t.m('SUBTRACT',n,.5),1.5)),moss,moss+.3)
    big=t.noise(g,.35 if not haze else .02,6,.6); c=t.mix(1,c,t.ramp(big,[(.3,(.62,.64,.66)),(.65,(1.15,1.1,1.0))]),'MULTIPLY'); st=t.noise(t.vm('MULTIPLY',g,(1.4,1.4,.09) if not haze else (.08,.08,.006)),1,7,.6); c=t.mix(t.m('MULTIPLY',t.rng(st,.52,.66),.6),c,(.05,.055,.045))
    t.set(b,'Base Color',t.mix(k,c,mo)); t.set(b,'Roughness',.86); h=t.m('ADD',box(t,g,rock+'/disp.jpg',sc,True),t.m('MULTIPLY',k,t.noise(g,14 if not haze else .6,6,.7))); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':h,'Strength':.9,'Distance':.05/sc*.28}))
    if haze: hazed(t,b,o,haze)
    return m
def stoned(t,c,moss=.50):
    ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]; h=t.add('ShaderNodeHueSaturation',{'Saturation':.32,'Value':1.0}); t.set(h,'Color',c); c=t.mix(1,h.outputs[0],(.86,.90,.86),'MULTIPLY')
    st=t.noise(t.vm('MULTIPLY',g,(1.5,1.5,.10)),1,8,.65); c=t.mix(t.m('MULTIPLY',t.rng(st,.50,.62),.72),c,(.035,.040,.036)); c=t.mix(t.m('MULTIPLY',t.rng(t.noise(g,.5,5,.6),.55,.68),.35),c,(.42,.33,.20))
    n=t.noise(g,1.7,9,.7); k=t.rng(t.m('ADD',up,t.m('MULTIPLY',t.m('SUBTRACT',n,.5),1.9)),moss,moss+.22); return t.mix(k,c,t.ramp(t.noise(g,7,7,.7),[(.35,(.018,.034,.006)),(.55,(.060,.095,.016)),(.7,(.13,.17,.035))]))
_as={}
def asset(blend,match,tint=None,haze=0,stone=0):
    """写し取りモデルを 1つの形として 読む（置くのは put）"""
    key=(blend,match)
    if key in _as: return _as[key]
    p=os.path.join(PH,'m',blend,blend+'.blend')
    with bpy.data.libraries.load(p,link=False) as (a,b): b.objects=[n for n in a.objects if n==match]
    o=b.objects[0]; bpy.context.scene.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg); bpy.context.scene.collection.objects.unlink(o)
    for m in me.materials:
        if not m or m.get('hz'): continue
        m['hz']=1
        for n in m.node_tree.nodes:
            if n.type=='TEX_IMAGE' and n.image and not n.image.has_data and not n.image.packed_file:
                f=os.path.join(PH,'m',blend,'textures',os.path.basename(n.image.filepath.replace('\\','/')))
                if os.path.exists(f): n.image.filepath=f; n.image.reload()
        t=NT(m.node_tree); out=next((n for n in t.n if n.type=='OUTPUT_MATERIAL'),None)
        if tint and 'lea' in m.name:
            for n in [n for n in t.n if n.type=='TEX_IMAGE' and n.image and n.image.colorspace_settings.name=='sRGB']:
                to=[l.to_socket for l in n.outputs[0].links]; c=t.mix(1,n.outputs[0],tint,'MULTIPLY')
                for q in to: t.l.new(c,q)
        if stone:  # 色を 石灰岩の灰に そろえ、上を向いた面に こけ
            b_=next((n for n in t.n if n.type=='BSDF_PRINCIPLED'),None); src=b_.inputs['Base Color'].links[0].from_socket if b_ and b_.inputs['Base Color'].links else None
            if src: t.set(b_,'Base Color',stoned(t,src))
        if haze and out and out.inputs[0].links: hazed(t,None,out,haze)
    _as[key]=me; return me
def put(me,p,s=1,rz=0,rx=0,ry=0,name='i'):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=p; o.rotation_euler=(rx,ry,rz); o.scale=(s,s,s) if not isinstance(s,tuple) else s; return o
