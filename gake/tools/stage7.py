# 7つ目のステージ「花明かりの水舞台」：谷川を せきとめた 石の堰の上。奥に 桜と 灯籠。あふれる水は ゲームの中で 動かす
from bloom import *
q=os.environ.get('Q','lo'); s=reset(); world_dusk(s,.80); dusk(s,1.9); random.seed(47); ru=random.uniform; GEO=q=='geo'; N=noise.noise; HALF=10.4; Y0,Y1=-2.55,3.95; PL=((-2.7,3.1,2.8),(2.7,3.1,2.8))
def wetstone(name,sc=.34,moss=.62,wet=.55,tex='slate_floor_03',tint=(1,1,1)):
    m,t,b,o=material(name); ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; r=t.add('ShaderNodeObjectInfo').outputs['Random']; up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]; gg=t.vm('ADD',g,t.vm('SCALE',(7.3,3.1,5.7),r))
    h=t.add('ShaderNodeHueSaturation',{'Saturation':.16,'Value':1.35}); t.set(h,'Color',t.mix(.75,box(t,gg,tex+'/diff.jpg',sc),box(t,gg,'rock_face_03/diff.jpg',sc*.9))); c=t.mix(1,h.outputs[0],t.ramp(r,[(0,(.50,.53,.58)),(.5,(.86,.88,.88)),(1,(1.22,1.18,1.08))]),'MULTIPLY'); c=t.mix(1,c,tint,'MULTIPLY')
    ao=t.add('ShaderNodeAmbientOcclusion',{'Distance':.45},samples=4).outputs['AO']; c=t.mix(t.m('MULTIPLY',t.m('SUBTRACT',1,t.rng(ao,.35,.95)),.75),c,(.018,.018,.020))
    st=t.noise(t.vm('MULTIPLY',g,(1.7,1.7,.12)),1,8,.65); c=t.mix(t.m('MULTIPLY',t.m('MULTIPLY',t.rng(st,.48,.62),t.rng(up,.6,.2)),.65),c,(.030,.036,.036))
    n=t.noise(g,1.5,9,.72); k=t.m('MULTIPLY',t.rng(t.m('ADD',t.m('MULTIPLY',up,.35),t.m('ADD',t.m('MULTIPLY',t.m('SUBTRACT',n,.5),1.9),t.m('MULTIPLY',t.m('SUBTRACT',1,ao),.8))),moss,moss+.2),.9); mo=t.ramp(t.noise(g,8,7,.7),[(.35,(.012,.024,.008)),(.55,(.038,.066,.018)),(.7,(.085,.12,.035))]); c=t.mix(k,c,mo)
    w=t.m('MULTIPLY',t.rng(t.noise(g,.55,6,.6),.62-wet*.3,.70-wet*.3),t.m('SUBTRACT',1,k)); c=t.mix(t.m('MULTIPLY',w,.5),c,t.mix(1,c,(.35,.36,.42),'MULTIPLY')); t.set(b,'Base Color',c); t.set(b,'Roughness',t.m('SUBTRACT',.72,t.m('MULTIPLY',w,.58)))
    t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',t.m('MULTIPLY',box(t,gg,tex+'/disp.jpg' if os.path.exists(PH+'/t/'+tex+'/disp.jpg') else 'cliff_side/disp.jpg',sc,True),t.m('SUBTRACT',1,t.m('MULTIPLY',w,.7))),t.m('MULTIPLY',k,t.noise(g,26,5,.75))),'Strength':.8,'Distance':.035})); return m
SF=SW=SC=WD=None
if not GEO: SF=wetstone('sf',.22,.48,.9,tint=(1.18,1.24,1.30)); SW=wetstone('sw',.20,-.01,.30,tint=(1.0,1.16,1.18)); SC=wetstone('sc',.30,.20,.4,tint=(1.25,1.32,1.34))
def boxm(c,sz,mat=None,rz=0,rx=0,ry=0,bev=.035,rough=.0):
    x,y,z=[v/2 for v in sz]; V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; o=mesh_obj('b',V,F,mat,False); o.location=c; o.rotation_euler=(rx,ry,rz)
    if not GEO:
        m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=3
        if rough: 
            bv=o.modifiers.new('s','SUBSURF'); bv.subdivision_type='SIMPLE'; bv.levels=bv.render_levels=3 if q!='lo' else 2; d=o.modifiers.new('d','DISPLACE'); tx=bpy.data.textures.get('ro') or bpy.data.textures.new('ro','CLOUDS'); tx.noise_scale=.32; tx.noise_depth=3; d.texture=tx; d.texture_coords='GLOBAL'; d.strength=rough; d.mid_level=.5
    return o
def wid(z): return HALF if z>-.5 else 5.6+(HALF-5.6)*max(0,1+(z+.5)/6.4)**1.7   # 下へ いくほど 細い
if GEO:
    boxm((0,(Y0+Y1)/2,-.2),(HALF*2,Y1-Y0,.4)); z=-.4
    while z>-7.2: w=wid(z-.35); boxm((0,.75,z-.35),(w*2,6.1,.70)); z-=.70
    boxm((0,.9,-18.5),(11.0,5.9,23)); [boxm((x,1.32,zz-.13),(w,4.24,.26)) for x,zz,w in PL]
    for x,zz,w in PL:
        boxm((x,.85,zz-.92),(.36,.36,.52)); boxm((x,.85,zz-.56),(.05,.05,.24))
        for dx in(-.92,.92): boxm((x+dx,3.24,1.5),(.36,.36,3.0))
else:
    # 床：大きさの ちがう 敷石
    y=Y0
    for d in(1.02,1.36,1.14,1.42,1.56):
        x=-HALF
        while x<HALF-.05:
            w=ru(1.0,2.1); w=HALF-x if HALF-x-w<.7 else w; boxm((x+w/2,y+d/2,-.17+ru(-.012,.0)),(w-.022,d-.022,.34),SF,0,ru(-.004,.004),ru(-.004,.004),.030); x+=w
        y+=d
    boxm((0,.7,-.42),(HALF*2-.5,6.0,.20),SW)
    # 堰の 石づみ：前へ 少しずつ せり出す
    z=-.36; j=0; JN=[]
    while z>-30:
        h=ru(.62,.80) if z>-9 else 1.1; w=wid(z-h/2); x=-w+(ru(.0,.3) if j%2 else 0); yf=Y0+.10+min(.9,(-z)*.10)+(.0 if j%3 else -.10)
        while x<w-.1:
            l=ru(.7,2.3); l=w-x if w-x-l<.5 else l; dp=ru(-.13,.10); boxm((x+l/2,yf+dp+.6,z-h/2),(l-.03,1.2,h-.03),SW,ru(-.018,.018),0,ru(-.010,.010),.075,.13 if z>-14 else 0); JN.append((x+ru(-.1,.3),yf+dp,z-.02,l)) if z<-.9 and N(Vector((x*.35,z*.35,2)))>.02 else None; x+=l
        for sx in(-1,1):
            for k in range(3): boxm((sx*(w-.45),yf+1.9+k*1.55,z-h/2),(.9+ru(-.04,.04),1.52,h-.03),SW,0,0,0,.05)
        boxm((0,yf+3.2,z-h/2),(w*2-.5,4.2,h),SW,0,0,0,.02); z-=h; j+=1
    # 水の おちる 口と、細い 滝
    WA,t,b,o=material('wa'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; n=t.m('ADD',t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(6,6,.35)),1,8,.6),.7),t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(24,24,1.2)),1,5,.6),.3)); al=t.rng(n,.42,.60,.0,.90); t.set(b,'Base Color',(.80,.84,.92)); t.set(b,'Roughness',.18); t.set(b,'Transmission Weight',.35); t.set(b,'Alpha',al)
    for x,z0,w in((-4.9,-1.9,.55),(-1.75,-1.2,.80),(1.75,-1.2,.80),(4.9,-1.9,.55)):
        boxm((x,Y0-.05,z0-.12),(w+.5,1.0,.26),SC,0,-.06,0,.04); boxm((x-w/2-.14,Y0-.05,z0+.09),(.20,1.0,.22),SC,0,-.06); boxm((x+w/2+.14,Y0-.05,z0+.09),(.20,1.0,.22),SC,0,-.06)
        V=[];F=[]; m=12; nn=44
        for j in range(nn+1):
            zz=z0+.05-26*(j/nn)**1.25; yy=Y0-.55-min(.62,.42*math.sqrt(max(0,(z0-zz)*.7)))
            for i in range(m+1): u=i/m*2-1; ww=w*(1-.15*min(1,(z0-zz)/3)+.10*max(0,z0-zz-5)*.35+.16*N(Vector((zz*.55,x,2)))); V.append((x+u*ww/2+.05*N(Vector((u*2,zz*.5,x))),yy-.10*math.sqrt(max(0,1-u*u))+.05*N(Vector((u*5,zz*1.3,x))),zz))
        for j in range(nn):
            for i in range(m): a=j*(m+1)+i; F.append((a,a+1,a+m+2,a+m+1))
        mesh_obj('fall',V,F,WA)
    # ---- 飛び石の 台：奥の 石柱から せり出す
    for x,zz,w in PL:
        [boxm((x+w*sx*.25,yy,zz-.13),(w/2-.012,dd-.014,.26),SC,0,0,0,.05) for sx in(-1,1) for yy,dd in((.03,1.66),(1.60,1.48),(2.89,1.10))]; boxm((x,3.0,zz-.40),(w*.86,.55,.28),SC,0,0,0,.05); boxm((x,1.1,zz-.36),(w*.80,.30,.20),SC,0,0,0,.04)
        for dx in(-.92,.92): boxm((x+dx,3.24,1.42),(.36,.36,2.86),SC,.02*dx,0,0,.05,.03); boxm((x+dx,3.24,.12),(.54,.50,.26),SC); boxm((x+dx,1.9,zz-.44),(.24,2.9,.26),SC,0,.07,0,.04)
# ---- 奥の 低い かべと 灯籠
LX=(-9.55,-5.9,5.9,9.55)
if GEO:
    boxm((0,3.72,.38),(HALF*2-.4,.42,.78))
else:
    x=-HALF+.15
    while x<HALF-.3:
        w=ru(.8,1.4); w=HALF-.15-x if HALF-.15-x-w<.5 else w; boxm((x+w/2,3.74,.27),(w-.02,.44,.56),SW,0,0,0,.05,.05); boxm((x+w/2,3.72,.62),(w-.015,.54,.16),SC,0,0,0,.05); x+=w
    PA,t,b,o=material('pa'); t.set(b,'Base Color',(.9,.7,.45)); t.set(b,'Emission Color',(1,.55,.22)); z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeTexCoord').outputs['Object']}).outputs[2]; t.set(b,'Emission Strength',t.rng(t.m('ABSOLUTE',z),.26,.0,1.6,6.5)); WD=cedar=None
    WD,t,b,o=material('wd'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; t.set(b,'Base Color',t.mix(1,box(t,g,'weathered_planks/diff.jpg',.6),(.30,.20,.16),'MULTIPLY')); t.set(b,'Roughness',.6)
    def lantern(x,y,z0,k=1.0):
        boxm((x,y,z0+.10*k),(.62*k,.62*k,.20*k),SC); boxm((x,y,z0+.55*k),(.30*k,.30*k,.75*k),SC,0,0,0,.05); boxm((x,y,z0+.98*k),(.60*k,.60*k,.14*k),SC); boxm((x,y,z0+1.28*k),(.36*k,.36*k,.46*k),PA,0,0,0,.01)
        for i in(-1,1):
            for j in(-1,1): boxm((x+i*.20*k,y+j*.20*k,z0+1.28*k),(.06*k,.06*k,.48*k),WD,0,0,0,.008)
        for zz in(1.20,1.38): boxm((x,y-.19*k,z0+zz*k),(.40*k,.025,.025),WD,0,0,0,.004)
        boxm((x,y-.19*k,z0+1.28*k),(.025,.025,.46*k),WD,0,0,0,.004); e=[(-1,-1),(1,-1),(1,1),(-1,1)]; V=[(a*.50*k,b_*.50*k,0) for a,b_ in e]+[(a*.47*k,b_*.47*k,.09*k) for a,b_ in e]+[(a*.14*k,b_*.14*k,.34*k) for a,b_ in e]+[(0,0,.52*k)]
        F=[(3,2,1,0)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]+[(i+4,(i+1)%4+4,(i+1)%4+8,i+8) for i in range(4)]+[(i+8,(i+1)%4+8,12) for i in range(4)]; o=mesh_obj('kasa',V,F,SC,False); o.location=(x,y,z0+1.52*k); m=o.modifiers.new('b','BEVEL'); m.width=.03; m.segments=2; pt(s,(x,y-.42*k,z0+1.28*k),46*k,r=.14)
    for x in LX: lantern(x,3.72,.0 if abs(x)>9 else .68,1.18 if abs(x)>9 else .92)
    PM,t,b,o=material('pm'); z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeTexCoord').outputs['Object']}).outputs[2]; rib=t.m('POWER',t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',z,70))),.4); c=t.mix(rib,(.55,.20,.06),(1,.66,.34)); t.set(b,'Base Color',c); t.set(b,'Emission Color',c); t.set(b,'Emission Strength',t.m('MULTIPLY',t.rng(t.m('ABSOLUTE',z),.22,.0),2.6))
    for x,zz,w in PL:   # 台の 下に つるした 紙の灯
        V=[];F=[]
        for j in range(17):
            f=j/16; h=-.21+.42*f; r=.155*math.sqrt(max(.18,1-(2*f-1)**2*.82))
            for i in range(24): a=i*math.pi/12; V.append((r*math.cos(a),r*math.sin(a),h))
        for j in range(16):
            for i in range(24): F.append((j*24+i,j*24+(i+1)%24,(j+1)*24+(i+1)%24,(j+1)*24+i))
        o=mesh_obj('cho',V,F,PM); o.location=(x,.85,zz-.92); boxm((x,.85,zz-.68),(.14,.14,.05),WD,0,0,0,.01); boxm((x,.85,zz-1.15),(.14,.14,.05),WD,0,0,0,.01); boxm((x,.85,zz-.58),(.012,.012,.2),WD,0,0,0,.001); pt(s,(x,.55,zz-.95),16,r=.16)
area(s,(0,-16,13),(0,0,1),14,1500,(.80,.74,1.0)) if not GEO else None
# ---- 桜：左に 大きい木、右に ひくい木
if GEO:
    def card(x0,x1,y,z0,z1): mesh_obj('card',[(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[(0,1,2,3)])
    [card(min(a,b),max(a,b),3.72,.5,2.62) for a,b in((-10.4,-4.9),(10.4,4.9))]   # 灯籠（手前の台が うつらない所だけ）
    for a,b,z in((-16.9,-10.9,-6),(-10.9,-5.0,2.64),(-5.0,5.0,3.02),(5.0,10.9,2.64),(10.9,16.9,-6)): card(a,b,6.4,z,13.8)
else:
    PT=petalmat(); CL=[cluster(PT,10,.20,.058,seed=i) for i in range(8)]; BK=barkmat()
    def tree(sd,p,H,lean,k,rz=0,**kw):
        C,P=sakura(sd,H,lean,**kw); M=Matrix.Rotation(rz,3,'Z'); C=[[(M@a,r) for a,r in c] for c in C]; P=[(M@a,z) for a,z in P]; pv=Vector(p); ok=lambda a:abs(a.x+pv.x)<15.4-.05*(a.y) and a.z+pv.z<12.6 and a.y+pv.y>4.05 and (a.z+pv.z>3.4+1.3*N(Vector((a.x*.5,a.y*.5,sd))) or abs(a.x+pv.x)>10.8)
        P=[(a+pv,z) for a,z in P if ok(a)]; C=[c for c in C if ok(c[-1][0]) or c[0][1]>.16]; put(branches(C,BK,sides=9),p); scatter('f',P,CL,sd,k); print('花',len(P)); return P
    A=tree(int(os.environ.get('SA','3')),(-8.6,6.4,-3.0),12.0,(-.06,.02),1.25,float(os.environ.get('RA','2.4')),spread=1.05); B=tree(int(os.environ.get('SB','8')),(9.6,6.8,-4.0),11.4,(.06,.02),1.25,float(os.environ.get('RB','0.4')),spread=1.05)
    for x,e_ in((-8.2,420),(9.2,340)): pt(s,(x,4.6,2.9),e_,(1,.60,.34),.5)
    # 花びら：床・台・水の口に
    PF=[]; 
    for i in range(4):
        cup=.25+.2*i; V=[(0,0,0)]+[(math.cos(a)*r,math.sin(a)*r*.72,cup*r*r) for a,r in((-.9,.6),(-.45,.95),(-.12,1.05),(0,.92),(.12,1.05),(.45,.95),(.9,.6))]; o=mesh_obj('hp',V,[(0,k,k+1) for k in range(1,7)],PT); me=o.data; at=me.attributes.new('pt','FLOAT','POINT'); at.data.foreach_set('value',[.9]*8); s.collection.objects.unlink(o); PF.append(me)
    D=1.0 if q!='lo' else .5
    for i in range(int(15000*D)):
        x=ru(-HALF+.05,HALF-.05); y=ru(Y0+.03,3.5); e=max((y-2.2)*.45,(-1.9-y)*.5,-.30)
        if N(Vector((x*.55,y*.9,3)))+.4*N(Vector((x*2.2,y*3,7)))+e<ru(-.12,.38): continue
        put(random.choice(PF),(x,y,ru(.006,.018)),ru(.046,.070),ru(0,6.28),ru(-.3,.3),ru(-.3,.3))
    for x,zz,w in PL:
        for i in range(int(420*D)): put(random.choice(PF),(x+ru(-.48,.48)*w,ru(-.72,3.2),zz+.012),ru(.046,.070),ru(0,6.28),ru(-.3,.3),ru(-.3,.3))
    for i in range(int(500*D)): put(random.choice(PF),(ru(-HALF,HALF),3.72+ru(-.25,.25),.712),ru(.046,.070),ru(0,6.28),ru(-.3,.3),ru(-.3,.3))
    # 石の すきまの 草と シダ
    FE=[asset('fern_02','fern_02_'+c) for c in 'abcd']; GR=[asset('grass_medium_01','grass_medium_01_tiny_'+c+'_LOD0') for c in 'def']
    for x,yf,z,w in JN:
        if ru(0,1)<.62: put(random.choice(FE if ru(0,1)<.6 else GR),(x,yf-.02,z),ru(.55,1.15),ru(0,6.28),ru(.25,.75),ru(-.3,.3))
    for i in range(70): x=ru(-HALF+.3,HALF-.3); put(random.choice(GR),(x,3.48+ru(-.05,.05),-.02),ru(.6,1.2),ru(0,6.28))
    for i in range(26): x=ru(-HALF+.3,HALF-.3); put(random.choice(FE),(x,3.95+ru(-.05,.08),.45),ru(.6,1.0),ru(0,6.28))
CAM=(0,-46,7); TGT=(0,0,-.6); FOV=36
if GEO:
    bpy.ops.object.select_all(action='DESELECT'); ms=[o for o in s.objects if o.type=='MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object; o.data.materials.clear(); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.export_scene.gltf(filepath=OUT+'/stage7.glb',export_format='GLB',use_selection=True,export_normals=True,export_materials='NONE',export_draco_mesh_compression_enable=False); print('tris',sum(len(p.vertices)-2 for p in o.data.polygons))
else:
    w,h,spp={'lo':(1024,1024,24),'hi':(4096,4096,128),'mid':(3072,3072,56),'crop':(4096,4096,40)}[q]; setup(s,w,h,spp,True); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=24
    if os.environ.get('SPP'): s.cycles.samples=int(os.environ['SPP'])
    if q=='crop': r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(v) for v in os.environ.get('BOX','.2,.5,.5,.75').split(',')]
    camera(s,CAM,TGT,FOV); s.view_settings.exposure=float(os.environ.get('EXP','.15')); render(s,OUT+f'/stage7_{q}.png')
