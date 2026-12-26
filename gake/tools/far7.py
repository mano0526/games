# 「花明かりの水舞台」の遠景：桜の谷・段になった 滝・大きな 水門の やしろ（Q=pano で 環境光 env7.hdr）
from bloom import *
q=os.environ.get('Q','lo'); s=reset(); world_dusk(s,.50); dusk(s,.70); random.seed(71); ru=random.uniform; N=noise.noise; FR=noise.fractal; HZ=.00085; K={'hi':1,'mid':1.35}.get(q,2.2); WZ=-34.
GH=green.GHAZE
def hz(t,b,o,k=HZ):
    d=t.add('ShaderNodeCameraData').outputs['View Distance']; z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]
    f=t.m('SUBTRACT',1,t.m('EXPONENT',t.m('MULTIPLY',d,-k))); f=t.m('MAXIMUM',f,t.m('MULTIPLY',t.rng(z,20,-32),t.rng(d,150,620,0,.62))); em=t.add('ShaderNodeEmission',{0:t.mix(t.rng(z,-20,160),(.40,.25,.38),(.21,.19,.38)),1:.62}); mx=t.add('ShaderNodeMixShader',{0:f}); src=o.inputs[0].links[0].from_socket; t.l.new(src,mx.inputs[1]); t.l.new(em.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
green.hazed=hz; import bloom; bloom.hazed=hz
def rockm(name,sc,moss=.42):
    m,t,b,o=material(name); ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]; h=t.add('ShaderNodeHueSaturation',{'Saturation':.25,'Value':.95}); t.set(h,'Color',t.mix(.5,box(t,g,'cliff_side/diff.jpg',sc),box(t,g,'rock_face_03/diff.jpg',sc*.7))); c=h.outputs[0]
    st=t.noise(t.vm('MULTIPLY',g,(.13,.13,.012)),1,9,.65); c=t.mix(t.m('MULTIPLY',t.rng(st,.50,.62),.6),c,(.035,.040,.042)); n=t.noise(g,.10,9,.7); k=t.rng(t.m('ADD',up,t.m('MULTIPLY',t.m('SUBTRACT',n,.5),1.8)),moss,moss+.2); c=t.mix(k,c,t.ramp(t.noise(g,.5,8,.75),[(.35,(.014,.028,.012)),(.55,(.035,.058,.020)),(.72,(.10,.11,.045))]))
    t.set(b,'Base Color',c); t.set(b,'Roughness',.75); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',box(t,g,'cliff_side/disp.jpg',sc,True),t.m('MULTIPLY',k,t.noise(g,.9,6,.75))),'Strength':1,'Distance':.05/sc})); hz(t,b,o); return m
RM=rockm('rm',.055); RS=rockm('rs',.10,.62)
# ---- 水面：灯と 空を うつす。花びらの 帯
m_,t,b,o=material('lake'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; h=t.m('ADD',t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(1,.5,1)),.10,6,.6,.4),1.0),t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(1,.6,1)),.8,6,.6),.12)); raft=t.m('MULTIPLY',t.rng(t.m('ADD',t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(.35,1,1)),.035,7,.62,1.2),.8),t.m('MULTIPLY',t.noise(g,.5,6,.7),.2)),.535,.58),t.rng(t.noise(g,3.0,6,.8),.38,.56))
t.set(b,'Base Color',t.mix(raft,(.010,.022,.030),(.78,.52,.60))); t.set(b,'Roughness',t.m('ADD',.05,t.m('MULTIPLY',raft,.6))); t.set(b,'IOR',1.33); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':h,'Strength':.35,'Distance':.8})); hz(t,b,o); mesh_obj('lake',[(-500,-80,WZ),(500,-80,WZ),(500,420,WZ),(-500,420,WZ)],[(0,1,2,3)],m_,False)
# ---- 谷：左右の 山はだと 奥
def ground(x,y):
    n=FR(Vector((x*.008,y*.008,3)),1,2,7); n2=FR(Vector((x*.035,y*.035,9)),1,2,5); hw=64+.10*y+20*n+6*math.sin(y*.035+1); a=abs(x-10*math.sin(y*.012)); z=WZ-10
    if a>hw-12: u=a-hw+12; z=WZ-6+u*.95-.0016*u*u+9*n2*min(1,u/20)+16*n*min(1,u/60)
    if y>285: u=y-285; z=max(z,WZ-4+min(u,18)*3.2+max(0,u-18)*.55+7*n2)
    st=9.5; k=z/st; f=k-math.floor(k); return (math.floor(k)+(f**3*(f*(f*6-15)+10) if 0<f<1 else f))*st*.55+z*.45 if z>WZ else z
def grid(x0,x1,y0,y1,res,mat):
    nx=int((x1-x0)/res); ny=int((y1-y0)/res); V=[(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny,ground(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny)) for j in range(ny+1) for i in range(nx+1)]; return mesh_obj('gr',V,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],mat)
grid(-330,330,-10,520,1.5*K,RM)
# 遠い 山なみ（高さの面）
def range_(cy,w,d,h,sd,res):
    nx,ny=int(w/res),int(d/res); V=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx*2-1,j/ny*2-1; x=u*w/2; y=cy+v*d/2; p=Vector((x/w*3.2+sd,y/w*3.2,sd)); r=1-abs(noise.noise(p*1.1))*1.6; f=FR(p*2.2,1,2,7); V.append((x,y,-60+(h+60)*max(0,(.45+.40*r+.42*f))*max(0,1-v*v)**.6*(.72+.55*min(1,abs(u)*1.4))))
    mesh_obj('rg',V,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],RM)
range_(900,2000,460,190,2.7,6*K); range_(1500,3200,700,330,6.1,10*K); range_(2400,5000,900,520,9.3,16*K)
# ---- 桜の木：4種を つくって たくさん おく（まとめて 1つの形に）
PT=petalmat('pf',HZ); BK=barkmat('bkf',HZ); CL=[cluster(PT,7,.34,.13,seed=i) for i in range(5)]; TR=[]
def bigpuff(sd):  # 遠い木用：花の かたまりを 1つの 面の束に
    C,P=sakura(sd,9.0,(0,0),spread=1.1,depth=5,r0=.34); V=[];F=[];A=[]; rd=random.Random(sd); src=[([v.co.copy() for v in c.vertices],[tuple(p.vertices) for p in c.polygons],[d.value for d in c.attributes['pt'].data]) for c in CL]; step=1 if q!='lo' else 2
    for p,k in P[::step]:
        vs,fs,at=rd.choice(src); b=len(V); R=Matrix.Rotation(rd.uniform(0,6.28),3,'Z')@Matrix.Rotation(rd.uniform(0,6.28),3,'X'); kk=k*1.25; V+=[tuple(p+R@v*kk) for v in vs]; F+=[tuple(b+i for i in f) for f in fs]; A+=at
    me=bpy.data.meshes.new('cr'); me.from_pydata(V,[],F); a=me.attributes.new('pt','FLOAT','POINT'); a.data.foreach_set('value',A); me.materials.append(PT); me.shade_smooth(); return me,branches(C,BK,.02)
TR=[bigpuff(i) for i in (3,8,12,17)]; n=0; LAN=[]
def tree(x,y,k,z=None):
    global n
    z=ground(x,y)-.4 if z is None else z; me,br=random.choice(TR); rz=ru(0,6.28); put(me,(x,y,z),k,rz); put(br,(x,y,z),k,rz); n+=1
for i in range(5200):
    y=ru(20,470); x=ru(-300,300); z=ground(x,y); 
    if z<WZ+4 or z>150: continue
    sl=abs(ground(x+2,y)-z)+abs(ground(x,y+2)-z); d=.42+.9*N(Vector((x*.018,y*.018,4)))-.0030*max(0,z-20)
    if sl>3.4 or random.random()>d or n>900: continue
    if abs(x)<46 and y>270: continue
    tree(x,y,ru(1.0,1.9)*(1+.0012*y))
    if random.random()<.12: LAN.append((x+ru(-3,3),y-4,z))
print('木',n,'灯',len(LAN))
# ---- 水門の やしろ：石の せき（幅110）に 5つの 水の口、上に 木の 楼
def boxm(c,sz,mat,rz=0,rx=0,ry=0,bev=.12):
    x,y,z=[v/2 for v in sz]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; o=mesh_obj('b',V,F,mat,False); o.location=c; o.rotation_euler=(rx,ry,rz); m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=2; return o
DY=250.; TOP=17.
WD,t,b,o=material('wdf'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; t.set(b,'Base Color',t.mix(1,box(t,g,'weathered_planks/diff.jpg',.12),(.42,.24,.18),'MULTIPLY')); t.set(b,'Roughness',.6); hz(t,b,o)
RF,t,b,o=material('rf'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; t.set(b,'Base Color',t.mix(1,box(t,g,'grey_roof_tiles_02/diff.jpg',.16),(.42,.50,.58),'MULTIPLY')); t.set(b,'Roughness',.5); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',t.add('ShaderNodeSeparateXYZ',{0:g}).outputs[0],3.6))),'Strength':.8,'Distance':.4})); hz(t,b,o)
WN,t,b,o=material('wn'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; t.set(b,'Base Color',(.5,.3,.12)); t.set(b,'Emission Color',(1,.52,.20)); t.set(b,'Emission Strength',t.rng(t.noise(g,.3,3,.5),.3,.7,2.2,6.0)); hz(t,b,o,HZ*.6)
LM,t,b,o=material('lm'); t.set(b,'Emission Color',(1,.58,.24)); t.set(b,'Emission Strength',11.)
FW,t,b,o=material('fw'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; nn=t.m('ADD',t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(1.1,1.1,.05)),1,9,.62),.7),t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(4,4,.22)),1,6,.6),.3)); t.set(b,'Base Color',(.86,.86,.94)); t.set(b,'Roughness',.6); t.set(b,'Emission Color',(.62,.56,.78)); t.set(b,'Emission Strength',.16); t.set(b,'Alpha',t.rng(nn,.36,.58,.10,1.0)); hz(t,b,o)
j=0; z=WZ-2
while z<TOP:
    x=-62+(j%2)*2.0
    while x<62: l=ru(3.2,6.5); boxm((x+l/2,DY+5+ru(-.3,.3)+(z-WZ)*.10,z+1.5),(l-.12,10,2.9),RS,0,0,0,.22); x+=l
    z+=3.0; j+=1
boxm((0,DY+5.5,TOP+.8),(128,15,1.8),RS)
GX=(-40,-20,0,20,40)
for gx in GX:
    w=11 if gx else 14; boxm((gx,DY+1.2,TOP-7),(w+4,5,1.8),RS)
    for sx in(-1,1): boxm((gx+sx*(w/2+1.2),DY-.5,TOP-11),(2.4,6,14),RS)
    V=[];F=[]; mm=30; nn_=40; z0=TOP-9 if gx else TOP-8
    for a in range(nn_+1):
        zz=z0+(WZ-z0)*(a/nn_)
        for i in range(mm+1): u=i/mm*2-1; V.append((gx+u*w/2*(1+.10*(a/nn_))+.5*N(Vector((u*4,zz*.1,gx))),DY-2.6-4.2*math.sqrt(a/nn_)-.8*math.sqrt(max(0,1-u*u))+.7*N(Vector((u*7,zz*.18,gx))),zz))
    for a in range(nn_):
        for i in range(mm): c=a*(mm+1)+i; F.append((c,c+1,c+mm+2,c+mm+1))
    mesh_obj('fw',V,F,FW)
def roof(cx,cy,z,w,d,h,cv=1.6,n_=18):
    """そり屋根：軒が すこし 反る 寄棟"""
    V=[];F=[]; m=n_
    def P(u,v): a=max(abs(u),abs(v)); r=(1-a); e=(abs(u)*abs(v))**3 if a>.0 else 0; return (cx+u*w/2,cy+v*d/2,z+h*(r**1.35)+cv*e*(a**4))
    for j in range(m+1):
        for i in range(m+1): V.append(P(i/m*2-1,j/m*2-1))
    for j in range(m):
        for i in range(m): c=j*(m+1)+i; F.append((c,c+1,c+m+2,c+m+1))
    o=mesh_obj('roof',V,F,RF); o.modifiers.new('s','SOLIDIFY').thickness=.9; return o
def hall(cx,cy,z,w,d,h,rh,n_):
    boxm((cx,cy,z+.4),(w+3,d+3,.8),WD); boxm((cx,cy,z+h/2+.8),(w-1.6,d-1.6,h),WN)
    for i in range(n_+1):
        x=cx-w/2+w*i/n_
        for y in(cy-d/2,cy+d/2): boxm((x,y,z+h/2+.8),(.75,.75,h),WD)
    for zz in(.22,.62): boxm((cx,cy-d/2+.35,z+.8+h*zz),(w,.35,.35),WD,0,0,0,.05)
    for i in range(n_*3): x=cx-w/2+w*(i+.5)/(n_*3); boxm((x,cy-d/2+.5,z+.8+h*.42),(.20,.2,h*.84),WD,0,0,0,.03)
    boxm((cx,cy,z+h+.9),(w+1.6,d+1.6,.7),WD); boxm((cx,cy-d/2-1.3,z+1.6),(w+3,.25,.3),WD,0,0,0,.05); roof(cx,cy,z+h+1.0,w+9,d+9,rh)
Z=TOP+1.6; hall(0,DY+6,Z,34,11,7.5,5.5,8); hall(0,DY+6,Z+11.2,22,8.5,6.0,8.0,5)
for sx in(-1,1): hall(sx*40,DY+6,Z,16,9,6,5.5,4); boxm((sx*24,DY+6,Z+3.2),(18,3.4,.7),WD); [boxm((sx*(17.5+i*2.6),DY+4.6,Z+1.7),(.4,.4,3.4),WD) for i in range(6)]; roof(sx*24,DY+6,Z+5.8,19,7,2.4,.3); [boxm((sx*(16.5+i*5),DY+4.6,Z+4.6),(.4,.4,2.4),WD) for i in range(4)]
# ---- 灯：水辺の 石段と 橋
def lamp(x,y,z,k=1.0): bpy.ops.mesh.primitive_uv_sphere_add(radius=.62*k,location=(x,y,z+3.0*k),segments=12,ring_count=8); bpy.context.object.data.materials.append(LM); boxm((x,y,z+1.2*k),(.5*k,.5*k,2.6*k),WD)
for x,y,z in LAN[:70]: lamp(x,y,z,.85)
for i in range(15): lamp(-56+i*8,DY-1.2,TOP+1.7,.9)
for sx in(-1,1):   # 水辺に そった 灯の 列
    for i in range(16):
        y=40+i*13; x=sx*58
        while ground(x,y)<WZ+1.5 and abs(x)<140: x+=sx*1.5
        lamp(x,y,max(ground(x,y),WZ),.95)
        if i%3==1: pt(s,(x-sx*3,y-2,WZ+5),9000,(1,.52,.22),.8)
for gx in(-30,-10,10,30): pt(s,(gx,DY-7,TOP-3),26000,(1,.52,.24),1.5)
for sx in(-1,1): pt(s,(sx*20,DY-6,TOP+14),15000,(1,.55,.26),1.5)
area(s,(-120,60,150),(20,240,0),90,6.5e5,(.60,.62,1.0)); area(s,(40,330,-10),(30,430,60),90,1.2e5,(1,.55,.4))
# ---- 霧と 水けむり
def card(y,z0,z1,x0,x1,a,sd,c,k):
    m,t,b,o=material('fog'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; G=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeTexCoord').outputs['Generated']}); u,v=G.outputs[0],G.outputs[2]; n=t.noise(t.vm('ADD',t.vm('MULTIPLY',g,(.014,1,.030)),(sd,0,0)),1,8,.60); al=t.m('MULTIPLY',t.m('MULTIPLY',t.rng(n,.34,.66),t.m('MULTIPLY',t.rng(v,1.0,.15),t.rng(v,.0,.08))),a); al=t.m('MULTIPLY',al,t.m('MULTIPLY',t.rng(u,0,.18),t.rng(u,1,.82)))
    e_=t.add('ShaderNodeEmission',{0:(*c,1),1:k}); tr=t.add('ShaderNodeBsdfTransparent'); mx=t.add('ShaderNodeMixShader',{0:al}); t.l.new(tr.outputs[0],mx.inputs[1]); t.l.new(e_.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0]); mesh_obj('fog',[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)],m,False).visible_shadow=False
card(DY-9,WZ-1,WZ+26,-62,62,.75,2.,(.56,.46,.66),.42); card(175,WZ-1,WZ+20,-130,130,.42,5.,(.46,.36,.54),.36); card(105,WZ-1,WZ+13,-90,90,.30,8.,(.42,.34,.52),.32); card(330,-10,70,-260,260,.55,11.,(.46,.33,.48),.42)
if q=='pano':
    setup(s,1024,512,96); c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; s.render.image_settings.file_format='HDR'; render(s,OUT+'/env7.hdr')
else:
    w,h,spp={'lo':(960,540,24),'hi':(4096,2304,96),'mid':(3072,1728,72)}[q]; setup(s,w,h,spp); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=20
    if os.environ.get('SPP'): s.cycles.samples=int(os.environ['SPP'])
    camera(s,(0,-46,7),(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','.3'))
    bx=os.environ.get('BOX')
    if bx:
        for i,k in enumerate(bx.split(';')): x0,y0,x1,y1=map(float,k.split(',')); r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x=x0/4096; r.border_max_x=x1/4096; r.border_min_y=1-y1/2304; r.border_max_y=1-y0/2304; render(s,OUT+f'/far7_box{i}.png')
    else: render(s,OUT+f'/far7_{q}.png')
