# 「翠谷の風見台」の遠景：霧の谷に ならぶ 石灰岩の柱と 滝（Q=pano で 環境光 env4.hdr）
from green import *
q=os.environ.get('Q','lo'); s=reset(); world_day(s); gsun(s,6.2); random.seed(8); ru=random.uniform; K={'hi':1,'mid':1.3}.get(q,2.1); N=noise.noise; HZ=.00085
def pilm(name,sc):
    m,t,b,o=material(name); ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]
    h=t.add('ShaderNodeHueSaturation',{'Saturation':.35,'Value':1.25}); t.set(h,'Color',box(t,g,'cliff_side/diff.jpg',sc)); c=h.outputs[0]; st=t.noise(t.vm('MULTIPLY',g,(.10,.10,.006)),1,9,.65); c=t.mix(t.m('MULTIPLY',t.rng(st,.48,.62),.7),c,(.05,.055,.05)); w=t.noise(t.vm('MULTIPLY',g,(.13,.13,.012)),1,7,.6,.3); c=t.mix(t.m('MULTIPLY',t.rng(w,.58,.68),.5),c,(.42,.36,.26))
    n=t.noise(g,.09,9,.7); k=t.rng(t.m('ADD',up,t.m('MULTIPLY',t.m('SUBTRACT',n,.5),2.1)),.22,.42); gr=t.ramp(t.noise(g,.45,6,.75),[(.35,(.010,.022,.005)),(.55,(.034,.060,.012)),(.72,(.085,.115,.028))]); t.set(b,'Base Color',t.mix(k,c,gr)); t.set(b,'Roughness',.9)
    t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',box(t,g,'cliff_side/disp.jpg',sc,True),t.m('MULTIPLY',k,t.m('MULTIPLY',t.noise(g,.7,5,.75),1.6))),'Strength':1,'Distance':1.2})); hazed(t,b,o,HZ); return m
PM=pilm('p',.045); trees=[]
def pillar(cx,cy,r,h,sd,res,base=-120,squash=1.0,tr=1):
    H=h-base; nu=max(70,int(2*math.pi*r*1.3/res)); nz=max(60,int(H/res)); V=[];F=[]; nt=12
    for j in range(nz+nt):
        top=j>=nz; k=min(j,nz-1)/(nz-1); m=1.75-.80*k**.6+.16*N(Vector((sd*3,1,k*3.2))); m*=1-max(0,(k-.90)/.10)**3*.22
        if top: m*=1-(j-nz+1)/nt
        for i in range(nu):
            a=2*math.pi*i/nu; ca,sa=math.cos(a),math.sin(a); z=base+H*k; p=Vector((ca*1.2+sd,sa*1.2,z/r*.22)); v,_=noise.voronoi(Vector((ca*2.3+sd,sa*2.3,z/r*.16+sd))); cr=max(0,1-(v[1]-v[0])*4.5); e=1+.62*noise.fractal(p,1,2,5)-.24*cr*(0 if top else 1)+.07*noise.fractal(Vector((ca*7+sd,sa*7,z/r*1.1)),1,2,4)
            led=.028*math.copysign(abs(N(Vector((sd,ca*.5,z/r*2.2))))**.5,N(Vector((sd,ca*.5,z/r*2.2)))); e+=led*(0 if top else 1); x=cx+ca*r*m*e; y=cy+sa*r*m*e*squash; zz=z+(r*.55*(1-(1-(j-nz+1)/nt)**2)+r*.12*N(Vector((x*.1,y*.1,sd))) if top else 0); V.append((x,y,zz))
            if tr and random.random()<(.13*tr if top else .040*tr*(1 if k>.80 or N(Vector((x*.05,y*.05,z*.09+sd)))>.12 else .06)): trees.append((x,y,zz,cy))
    n=nz+nt
    for j in range(n-1):
        for i in range(nu): i2=(i+1)%nu; F.append((j*nu+i,j*nu+i2,(j+1)*nu+i2,(j+1)*nu+i))
    mesh_obj('pil',V,F,PM)
P=[(-112,235,24,40,2.1),(-84,262,12,64,6.3),(-60,345,11,22,5.4),(126,262,27,50,7.7),(158,285,15,78,4.1),(72,420,13,34,1.2),(-205,400,44,78,3.3),(230,450,40,66,9.1),(-6,600,20,40,4.6),(26,640,12,62,2.2),(-95,680,42,64,6.2),(140,720,30,96,8.4),(-330,740,70,112,1.9),(370,800,74,124,2.7),(-20,1000,62,84,5.9),(230,1100,50,146,7.1),(-240,1130,76,150,3.8),(520,1250,110,180,4.4),(-560,1300,130,205,6.6),(70,1600,120,160,8.9),(-330,1900,170,250,1.1),(420,2100,210,270,5.1)]
for x,y,r,h,sd in P: pillar(x,y,r,h,sd,max(.7,y/520)*K,tr=min(1,400/y))
# 谷底の森と 両がわの 山
def land():
    m,t,b,o=material('land'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; v=t.vor(g,.13); c=t.ramp(t.m('ADD',t.m('MULTIPLY',t.noise(g,.03,8,.65),.6),t.m('MULTIPLY',v,.35)),[(.3,(.075,.10,.026)),(.5,(.035,.058,.013)),(.7,(.012,.024,.006))]); t.set(b,'Base Color',c); t.set(b,'Roughness',.95); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('SUBTRACT',1,v),'Strength':1,'Distance':4})); hazed(t,b,o,HZ); V=[];F=[]; ys=np.r_[np.linspace(-60,900,int(240/K)),np.linspace(912,6000,int(150/K))]; nx=int(400/K)
    for y in ys:
        for i in range(nx+1): x=(i/nx-.5)*(420+y*3); d=noise.fractal(Vector((x*.004,y*.004,1)),1,2,6); V.append((x,y,-118+22*d+150*max(0,(y-1500)/4500)*(.6+noise.fractal(Vector((x*.0012,y*.0012,4)),1,2,6))*2.2))
    for j in range(len(ys)-1):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    mesh_obj('land',V,F,m)
land()
# 木：近い柱の上と 棚に 本物の木
T0=asset('tree_small_02','tree_small_02_LOD1',haze=HZ); T1=asset('island_tree_01','island_tree_01_LOD1',haze=HZ); random.shuffle(trees); print('木',len(trees))
for x,y,z,cy in trees[:6500]:
    if y<=cy+6: put(T0 if random.random()<.6 else T1,(x,y,z-.4),ru(.7,1.7)*max(1,cy/420),ru(0,6.28),ru(-.15,.15))
# 滝：岩はだに そって 落ちる 白いすじ。上は 細い流れが 木かげから しみ出し、だんだん 広がる（板のまま 置くと 上の端が 四角く見える）
bpy.context.view_layer.update(); DG=bpy.context.evaluated_depsgraph_get(); RK=[o for o in s.objects if o.name.startswith('pil')]
from mathutils.bvhtree import BVHTree
def fall(x,y,z0,z1,w,far):
    m,t,b,o=material('fall'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; uv=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeUVMap').outputs['UV']}); u,v=uv.outputs[0],uv.outputs[1]
    n=t.noise(t.vm('MULTIPLY',g,(4.2/w,1,.16/w)),1,9,.7); e=t.m('SUBTRACT',1,t.m('ABSOLUTE',t.m('SUBTRACT',t.m('MULTIPLY',u,2),1))); br=t.noise(t.vm('MULTIPLY',g,(1.6/w,1,.30/w)),1,6,.7)
    al=t.m('MULTIPLY',t.rng(n,.40,.66),t.rng(t.m('ADD',e,t.m('MULTIPLY',t.m('SUBTRACT',br,.5),1.5)),.12,.62)); al=t.m('MULTIPLY',al,t.rng(t.m('ADD',v,t.m('MULTIPLY',t.m('SUBTRACT',n,.5),.10)),.0,.10)); al=t.m('MULTIPLY',al,t.rng(v,1.0,.72))
    t.set(b,'Base Color',(.95,.97,1.0)); t.set(b,'Roughness',.6); t.set(b,'Alpha',al); t.set(b,'Emission Color',(.8,.9,1)); t.set(b,'Emission Strength',.22); hazed(t,b,o,HZ*.6)
    tr=[BVHTree.FromObject(k,DG) for k in RK if abs(k.data.vertices[0].co.x-x)<130 and abs(k.data.vertices[0].co.y-y)<130]; nz=150; nu=6; V=[];F=[];U=[]; yy=1e9
    for j in range(nz+1):
        f=j/nz; z=z0+(z1-z0)*f; ww=w*(.22+.78*min(1,f/.16)**.8)*(1+f*1.3); cx=x+.22*w*math.sin(f*7)+.5*w*N(Vector((x,1,f*9)))*max(0,1-f*3)
        hs=[h[0].y for k in tr for q0 in (-.4,0,.4) for h in [k.ray_cast(Vector((cx+q0*ww,y-far,z)),Vector((0,1,0)))] if h[0]]; yy=min(yy,(min(hs) if hs else yy)-.12*w)
        for i in range(nu+1): V.append((cx+(i/nu-.5)*ww,yy+.10*w*(2*i/nu-1)**2,z)); U.append((i/nu,f))
    print('滝',x,len(tr),V[0],V[-1])
    for j in range(nz):
        for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
    ob=mesh_obj('fall',V,F,m); me=(ob or bpy.context.scene.objects['fall']).data; lay=me.uv_layers.new(name='UVMap')
    for l in me.loops: lay.data[l.index].uv=U[l.vertex_index]
fall(112,226,46,-110,3.0,60); fall(-88,632,56,-110,6,80)
if q=='pano':
    setup(s,1024,512,64); c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; s.render.image_settings.file_format='HDR'; render(s,OUT+'/env4.hdr')
else:
    w,h,spp={'lo':(960,540,16),'hi':(4096,2304,72),'mid':(3072,1728,56)}[q]; setup(s,w,h,spp); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=20
    camera(s,(0,-46,7),(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','.0')); 
    bx=os.environ.get('BOX')  # 一部だけ描き直す時：左,上,右,下（4096×2304の点）を ; でつなぐ
    if bx:
        for i,k in enumerate(bx.split(';')): x0,y0,x1,y1=map(float,k.split(',')); r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x=x0/4096; r.border_max_x=x1/4096; r.border_min_y=1-y1/2304; r.border_max_y=1-y0/2304; render(s,OUT+f'/far4_box{i}.png')
    else: render(s,OUT+f'/far4_{q}.png')
