# 「地の底の大炉」で共通に使う 柱の形に 固まった 溶岩・溶けた鉄・さびた鉄・すすけた れんが。PH の中身は green.py と同じ（t/ に rusty_metal_03・castle_brick_07 も）
import green
from mathutils import Vector
green.GSUN=Vector((.52,-.50,.69)).normalized()
from green import *
def world_forge(s,k=1.0):
    """下は 溶けた鉄の照り、上は 天の穴から さす 冷たい光"""
    w=s.world; w.use_nodes=True; t=NT(w.node_tree); t.n.clear(); out=t.add('ShaderNodeOutputWorld'); bg=t.add('ShaderNodeBackground'); t.l.new(bg.outputs[0],out.inputs[0])
    d=t.add('ShaderNodeTexCoord').outputs['Generated']; z=t.add('ShaderNodeSeparateXYZ',{0:d}).outputs[2]
    t.set(bg,0,t.ramp(t.m('ADD',t.m('MULTIPLY',z,.5),.5),[(0,(1.5,.42,.09)),(.40,(.85,.22,.05)),(.50,(.20,.10,.075)),(.70,(.075,.085,.12)),(1,(.16,.21,.30))])); t.set(bg,1,k)
def shaft(s,p=3.0):
    o=gsun(s,p); o.data.color=(.78,.88,1.0); o.data.angle=math.radians(2.2); return o
def fhaze(t,o,k,lake=-60.):
    """奥ほど 煙に とける。低い所は 赤く、高い所は 青黒い"""
    dist=t.add('ShaderNodeCameraData').outputs['View Distance']; z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]
    f=t.m('SUBTRACT',1,t.m('EXPONENT',t.m('MULTIPLY',dist,-k))); u=t.m('DIVIDE',t.m('SUBTRACT',z,lake),180.,clamp=True); c=t.ramp(u,[(0,(.52,.13,.028)),(.12,(.25,.066,.026)),(.30,(.066,.038,.036)),(.55,(.030,.036,.052)),(1,(.050,.068,.105))])
    em=t.add('ShaderNodeEmission',{0:c,1:1.0}); mx=t.add('ShaderNodeMixShader',{0:f}); src=o.inputs[0].links[0].from_socket; t.l.new(src,mx.inputs[1]); t.l.new(em.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
def basalt(name='basalt',sc=.45,haze=0,val=1.0):
    m,t,b,o=material(name); ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]; r=t.add('ShaderNodeObjectInfo').outputs['Random']; big=1 if not haze else .06
    h=t.add('ShaderNodeHueSaturation',{'Saturation':.10,'Value':.55*val}); t.set(h,'Color',box(t,g,'rock_face_03/diff.jpg',sc)); c=t.mix(1,h.outputs[0],t.ramp(r,[(0,(.44,.45,.50)),(1,(.92,.90,.92))]),'MULTIPLY'); n=t.noise(g,1.6*big,8,.65)
    c=t.mix(t.m('MULTIPLY',t.rng(up,.5,.8),t.rng(n,.42,.62)),c,(.105*val,.098*val,.094*val))                          # 上に つもった灰
    c=t.mix(t.m('MULTIPLY',t.rng(t.noise(g,.55*big,6,.6),.56,.68),.55),c,(.085*val,.045*val,.030*val))                    # 鉄さび色の しみ
    t.set(b,'Base Color',c); t.set(b,'Roughness',t.rng(n,.3,.7,.42,.80)); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',box(t,g,'rock_face_03/disp.jpg',sc,True),t.m('MULTIPLY',n,.4)),'Strength':.8,'Distance':.045/sc*.45}))
    if haze: fhaze(t,o,haze)
    return m
def molten(name,sc,k=9.0,crust=.52,haze=0,flow=(1,1,1)):
    """溶けた鉄：黒い かさぶたの すきまから 光る"""
    m,t,b,o=material(name); g=t.vm('MULTIPLY',t.add('ShaderNodeNewGeometry').outputs['Position'],flow); w=t.vm('ADD',g,t.vm('SCALE',t.add('ShaderNodeTexNoise',{'Vector':g,'Scale':sc*.6,'Detail':5}).outputs[1],1.2/sc*.35))
    e=t.vor(w,sc,'DISTANCE_TO_EDGE'); e2=t.vor(t.vm('ADD',w,t.vm('SCALE',t.add('ShaderNodeTexNoise',{'Vector':g,'Scale':sc*3,'Detail':4}).outputs[1],.5/sc)),sc*2.9,'DISTANCE_TO_EDGE'); n=t.noise(w,sc*.8,8,.62); v=t.m('ADD',t.m('ADD',t.m('MULTIPLY',t.m('SUBTRACT',1,t.rng(e,.0,.075)),.62),t.m('MULTIPLY',t.m('SUBTRACT',1,t.rng(e2,.0,.10)),t.rng(n,.40,.62,0,.55))),t.m('MULTIPLY',t.rng(n,crust,crust+.16),.9),clamp=True); fine=t.noise(w,sc*9,6,.7); v=t.m('MULTIPLY',v,t.rng(fine,.25,.6,.55,1.0))
    c=t.ramp(v,[(0,(.010,.0035,.002)),(.22,(.20,.018,.003)),(.50,(1.0,.16,.018)),(.78,(1.0,.42,.07)),(1,(1.0,.72,.28))]); t.set(b,'Base Color',(.02,.018,.018)); t.set(b,'Roughness',.6); t.set(b,'Emission Color',c); t.set(b,'Emission Strength',t.m('ADD',.25,t.m('MULTIPLY',t.m('POWER',v,1.6),k)))
    if haze: fhaze(t,o,haze)
    return m
def iron(name='iron',sc=.6,haze=0,val=1.0):
    m,t,b,o=material(name); g=t.add('ShaderNodeNewGeometry').outputs['Position']; n=t.noise(g,1.3/ (12 if haze else 1),8,.65); h=t.add('ShaderNodeHueSaturation',{'Saturation':.75,'Value':.50*val}); t.set(h,'Color',box(t,g,'rusty_metal_03/diff.jpg',sc)); c=t.mix(t.rng(n,.44,.60),h.outputs[0],(.040*val,.040*val,.044*val))
    t.set(b,'Base Color',c); t.set(b,'Metallic',t.rng(n,.42,.6,.25,.85)); t.set(b,'Roughness',t.rng(n,.42,.6,.72,.42)); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':box(t,g,'rusty_metal_03/disp.jpg',sc,True),'Strength':.5,'Distance':.02/sc}))
    if haze: fhaze(t,o,haze)
    return m
def brick(name='brick',sc=.35,haze=0,val=1.0):
    m,t,b,o=material(name); g=t.add('ShaderNodeNewGeometry').outputs['Position']; n=t.noise(g,.9/(14 if haze else 1),8,.65); h=t.add('ShaderNodeHueSaturation',{'Saturation':.8,'Value':.62*val}); t.set(h,'Color',box(t,g,'castle_brick_07/diff.jpg',sc)); c=t.mix(t.rng(n,.42,.64),h.outputs[0],(.022*val,.019*val,.018*val)); t.set(b,'Base Color',c); t.set(b,'Roughness',.85); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':box(t,g,'castle_brick_07/disp.jpg',sc,True),'Strength':.9,'Distance':.05/sc*.35}))
    if haze: fhaze(t,o,haze)
    return m
def hexmesh(name,mat,L,r=1.0,bev=.06,seed=0,nz=14):
    """六角の柱：てっぺんが 原点。ところどころ よこに 割れ目"""
    R=random.Random(seed); rad=[r*R.uniform(.90,1.06) for _ in range(6)]; off=[R.uniform(-.09,.09) for _ in range(6)]; V=[]; F=[]; zs=[-.0,-bev]; z=-bev
    while z>-L: z-=R.uniform(.5,1.6)*L/nz; zs+= [max(-L,z+.012*L/nz*1.5),max(-L,z),max(-L,z-.012*L/nz*1.5)]
    pr=[1-bev/r]+[1.0]+[v for _ in range((len(zs)-2)//3) for v in (1.0,.955,1.0)]; tw=[(0,0)]*2
    for j,(z_,p) in enumerate(zip(zs,pr)):
        q=(j-2)//3 if j>1 else -1; RR=random.Random(seed*99+q); dx,dy=(RR.uniform(-.03,.03)*r,RR.uniform(-.03,.03)*r) if j>1 else (0,0)
        for i in range(6): a=(i+off[i])*math.pi/3; V.append((rad[i]*p*math.cos(a)+dx,rad[i]*p*math.sin(a)+dy,z_))
    for j in range(len(zs)-1):
        for i in range(6): i2=(i+1)%6; F.append((j*6+i,(j+1)*6+i,(j+1)*6+i2,j*6+i2))
    F.append(tuple(range(6))); me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.update(); me.materials.append(mat); return me
def linkmesh(mat,r=1.0,w=.24,len_=1.55):
    """鎖の 1つの輪（たて長）"""
    V=[];F=[];n=28;k=10
    for i in range(n):
        a=2*math.pi*i/n; cx=math.cos(a)*r*.72; cz=math.sin(a)*r*.72+math.copysign(max(0,(len_-1)*r*.72)*min(1,abs(math.sin(a))*3),math.sin(a)); nx,nz=math.cos(a),math.sin(a)
        for j in range(k): b=2*math.pi*j/k; V.append((cx+nx*w*math.cos(b),w*math.sin(b),cz+nz*w*math.cos(b)))
    for i in range(n):
        for j in range(k): F.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k))
    me=bpy.data.meshes.new('link'); me.from_pydata(V,[],F); me.update(); me.shade_smooth(); me.materials.append(mat); return me
def chain(link,a,b,size):
    """a から b へ 鎖を わたす"""
    a,b=Vector(a),Vector(b); d=b-a; L=d.length; st=size*1.66; n=max(1,int(L/st)); q=d.normalized().to_track_quat('Z','Y')
    for i in range(n):
        o=bpy.data.objects.new('c',link); bpy.context.scene.collection.objects.link(o); o.location=a+d*((i+.5)/n); o.rotation_mode='QUATERNION'; o.rotation_quaternion=q@__import__('mathutils').Quaternion((0,0,1),(i%2)*math.pi/2); o.scale=(size,)*3
