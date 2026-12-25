# 3つ目のステージ「朝焼けの一枚岩」：台も 仕掛けも ない、赤い砂岩の きのこ岩。stage.py と同じカメラ
from desert import *
q=os.environ.get('Q','lo'); s=reset(); world_dawn(s); dsun(s); random.seed(31); ru=random.uniform
GEO=q=='geo'; D={'lo':.13,'hi':.045,'crop':.045,'mid':.06,'geo':.6}[q]; HALF=9.0; N=noise.noise
RK=sandstone('rock'); SD=None
# きのこ岩：上は 平ら、ふちの下が えぐれ、細い首から また ひろがる
PZ=np.array([0,-.16,-.55,-1.0,-1.35,-1.9,-2.5,-3.1,-4.2,-6.0,-8.0,-10.5,-14,-20,-30.]); PM=np.array([.985,1,1.0,.985,.93,.91,.82,.76,.62,.49,.43,.45,.58,.82,1.2])
def ring(a,z,top=None):
    ca,sa=math.cos(a),math.sin(a); n=7 if z>-3 else 7-4.6*min(1,(-z-3)/6); X=math.copysign(abs(ca)**(2/n),ca)*HALF; Y=.75+math.copysign(abs(sa)**(2/n),sa)*3.2
    if top is not None: return X*top,.75+(Y-.75)*top
    m=float(np.interp(-z,-PZ,PM)); k=min(1,max(0,(-z-.10)/1.2)); x,y=X*m,.75+(Y-.75)*(m if z>-2 else .6+m*.4)
    # 地層：かたい層は 出っぱり、やわらかい層は ひっこむ
    w=z+.30*N(Vector((x*.13,y*.13,3))); l=N(Vector((0,0,w*1.15)))*.55+N(Vector((x*.05,1,w*3.1)))*.32+N(Vector((x*.1,7,w*8)))*.12; big=noise.fractal(Vector((x*.19,y*.19,z*.09)),1,2,4)
    # 縦の割れ目は 地層ごとに ずれる（1段ずつ 四角く 割れた砂岩）
    zz=z+.35*N(Vector((x*.16,y*.16,5)))-.12*N(Vector((x*.9,y*.9,2))); d=0
    for th,am,wd,fq in((2.1,.34,.085,.62),(.72,.13,.05,1.5)):
        q_=zz/th; i_=math.floor(q_); f_=q_-i_; e_=min(f_,1-f_)*th; h_=N(Vector((i_*3.7+.5,x*.12,y*.12))); jn=abs(N(Vector((x*fq+.5*N(Vector((z*.5,i_,0))),y*fq,i_*7.31+.4))))
        d+=am*h_*1.7-am*.9*max(0,1-e_/(wd*2.2))**1.5-am*1.1*max(0,1-jn/(wd*1.3))*min(1,e_/wd)
    d=k*(.12*l+.50*big*min(1,-z/4)+d*min(1,-z/1.2+.15))+.05*noise.fractal(Vector((x,y,z))*2.3,1,2,4)*min(1,.25+k)
    r=math.hypot(ca,sa*1.0); return x+ca*d,y+sa*d
def rock():
    per=2*(HALF*2+6.4); nu=140 if GEO else int(per/D); nz=44 if GEO else int(15/D)+60; nt=8 if GEO else int(3.2/D); V=[];F=[]
    ang=[]; # 前の面は まっすぐなので 角度を 弧の長さで 配る
    A_=np.linspace(0,2*math.pi,4001); P=np.array([ring(a,0,1.0) for a in A_]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; ang=np.interp(np.linspace(0,L[-1],nu,endpoint=False),L,A_)
    zs=np.r_[-np.linspace(0,1,nz-(10 if GEO else 60))**1.25*15,np.linspace(-15.3,-30,10 if GEO else 60)]
    for j in range(nt):
        f=(j/nt)**.8*.985
        for a in ang: x,y=ring(a,0,f); V.append((x,y,topz(x,y)))
    for j,z in enumerate(zs):
        for a in ang:
            x,y=ring(a,z); e=max(0,1+z/.16); zz=z if z<-.16 else topz(x,y)*e+z*(.55+.45*(1-e)); V.append((x,y,zz))
    n=nt+len(zs)
    for j in range(n-1):
        for i in range(nu): i2=(i+1)%nu; F.append((j*nu+i,(j+1)*nu+i,(j+1)*nu+i2,j*nu+i2))
    return mesh_obj('rock',V,F,RK)
def topz(x,y):
    if GEO: return 0
    p=noise.fractal(Vector((x*.55,y*.8,2)),1,2,5)*.035; c=abs(N(Vector((x*.42+.35*N(Vector((y,x,0))),y*.30,5)))); c2=abs(N(Vector((x*.9,y*1.3,8)))); lay=.028*math.floor(3*(N(Vector((x*.23,y*.5,11)))+.5))
    b=.16*max(0,(y-2.6))*max(0,N(Vector((x*.5,y*.6,20)))+.25); return p-.055*max(0,1-c*16)-.022*max(0,1-c2*22)+lay-.03+b
rock()
# 砂のふきだまり（奥と 石のかげ）
def drift(cx,cy,w,d,h):
    nx,ny=(8,4) if GEO else (int(w/D/1.2),int(d/D/1.2)); V=[];F=[]; sd=ru(0,50)
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx*2-1,j/ny*2-1; x,y=cx+u*w/2,cy+v*d/2; e=max(0,1-u*u-v*v)**.8; e*=.8+.5*N(Vector((x*.6+sd,y*.6,0))); rp=.012*math.sin((x*.9+y*2.6+.8*N(Vector((x*.5,y*.5,sd))))*9)*min(1,e*4); V.append((x,y,-.06+(h+.06)*e+rp))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    mesh_obj('sand',V,F,SAND)
def fs(t,b,o):
    g=t.add('ShaderNodeNewGeometry').outputs['Position']; t.set(b,'Base Color',t.ramp(t.m('ADD',t.m('MULTIPLY',t.noise(g,60,5,.7),.5),t.m('MULTIPLY',t.noise(g,1.2,7,.6),.5)),[(.35,(.44,.215,.105)),(.65,(.68,.40,.225))])); t.set(b,'Roughness',.9); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.noise(g,70,4,.7),'Strength':.35,'Distance':.012}))
SAND=material('sand')[0]; _t=NT(SAND.node_tree); fs(_t,next(n for n in _t.n if n.type=='BSDF_PRINCIPLED'),None)
for x,y,w,d,h in((-6.4,3.1,4.6,1.6,.30),(-1.6,3.3,5.2,1.3,.22),(3.4,3.0,3.8,1.7,.26),(7.0,3.2,3.4,1.5,.34),(-3.6,1.4,3.6,1.0,.06),(5.3,1.6,4.2,.9,.05),(.6,-1.6,4.4,.7,.045),(-7.0,-1.5,2.8,.6,.04)): drift(x,y,w,d,h)
# 丸い岩・つみ石
def stone_(c,r,sq=(1,1,1),seed=None,rot=0):
    n=6 if GEO else max(14,int(3.2*max(r*max(sq),.12)/D)); n=min(n,90); V=[];F=[]; sd=seed or ru(0,99); cr,sr=math.cos(rot),math.sin(rot)
    for j in range(n+1):
        for i in range(2*n):
            th=math.pi*j/n; ph=math.pi*i/n; p=Vector((math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th))); p=Vector([math.copysign(abs(v)**.72,v) for v in p]); k=1+.26*noise.fractal(p*1.1+Vector((sd,0,0)),1,2,5)+.05*N(Vector((sd,0,p.z*7*sq[2]))); x,y,z=p.x*k*r*sq[0],p.y*k*r*sq[1],p.z*k*r*sq[2]; V.append((c[0]+x*cr-y*sr,c[1]+x*sr+y*cr,c[2]+z))
    for j in range(n):
        for i in range(2*n): i2=(i+1)%(2*n); F.append((j*2*n+i,(j+1)*2*n+i,(j+1)*2*n+i2,j*2*n+i2))
    mesh_obj('st',V,F,RK)
def cairn(x,y,k,sd):
    z=0
    for i,(r,h) in enumerate(((.62,.30),(.50,.24),(.52,.18),(.34,.22),(.36,.13),(.20,.17),(.12,.12))): r*=k; h*=k; z+=h*.86; stone_((x+.05*math.sin(i*2.3+sd),y+.04*math.cos(i*1.9),z),1,(r,r*.82,h),sd+i,i*1.3+sd); z+=h*.80
cairn(-5.6,3.0,1.25,3); cairn(-4.35,3.35,.72,11); cairn(2.7,3.35,.62,23)
for x,y,r in((-8.0,3.1,.72),(-7.2,3.5,.45),(-2.9,3.5,.34),(-1.0,3.45,.50),(.1,3.6,.30),(1.6,3.5,.42),(4.4,3.5,.38),(8.1,3.3,.62),(7.5,2.7,.28),(-6.8,2.4,.22)): stone_((x,y,r*.32),r,(1.25,.9,.72),None,ru(0,6))
for i in range(60 if not GEO else 0): r=ru(.02,.07); stone_((ru(-8.7,8.7),ru(1.6,3.8) if i%3 else ru(-2.2,-1.6),r*.3),r,(1.2,1,.7),None,ru(0,6))
# 枯れ木：風で 左へ ながれた 一本
def bark(t,b,o):
    co=t.add('ShaderNodeAttribute',attribute_name='pco').outputs['Vector']; g=t.add('ShaderNodeNewGeometry').outputs['Position']; f=t.noise(t.vm('MULTIPLY',co,(26,26,1.6)),1,10,.65,.5); n=t.noise(g,5,9,.65); c=t.ramp(t.m('ADD',t.m('MULTIPLY',f,.7),t.m('MULTIPLY',n,.3)),[(.34,(.040,.022,.015)),(.48,(.17,.115,.085)),(.62,(.36,.275,.215)),(.76,(.52,.43,.35))]); t.set(b,'Base Color',c); t.set(b,'Roughness',.8); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':f,'Strength':1.0,'Distance':.03}))
BK=material('bark')[0]; _t=NT(BK.node_tree); bark(_t,next(n for n in _t.n if n.type=='BSDF_PRINCIPLED'),None)
TV=[];TF=[];TC=[]
def limb(p,d,r,L,dep):
    if GEO and dep: return
    ns=5 if GEO else max(7,int(6*r/D)+7); nv=3 if GEO else max(4,int(L/D/2.2)); b0=len(TV); q=p.copy(); sd=ru(0,99); pts=[]
    for k in range(nv+1):
        f=k/nv; rr=r*(1-.48*f)*(1+(.55*(1-f)**6 if dep==0 else 0)); u=d.orthogonal().normalized(); v=d.cross(u); pts.append((q.copy(),d.copy(),rr))
        for i in range(ns): a=2*math.pi*i/ns; w=rr*(1+.22*N(Vector((math.cos(a)*1.4+sd,math.sin(a)*1.4,f*L*.9)))+.10*math.sin(a*3+f*L*1.6+sd)); TV.append(tuple(q+u*math.cos(a)*w+v*math.sin(a)*w)); TC.append((math.cos(a)*.3,math.sin(a)*.3,f*L+sd))
        d=(d+Vector((N(Vector((f*L*1.3+sd,0,0)))*.30-.055,N(Vector((0,f*L*1.3+sd,0)))*.26,.035)) *(.9 if dep else .6)*3/nv*1.2).normalized(); q=q+d*L/nv
    for k in range(nv):
        for i in range(ns): TF.append((b0+k*ns+i,b0+k*ns+(i+1)%ns,b0+(k+1)*ns+(i+1)%ns,b0+(k+1)*ns+i))
    if dep<(2 if GEO else 4):
        for _ in range((6,4,3,2)[dep]):
            q_,d_,r_=pts[int(len(pts)*ru(.38,.97))]; e=(d_+Vector((ru(-1.9,1.5),ru(-1.0,1.0),ru(-.35,.7)))).normalized(); limb(q_,e,r_*ru(.45,.70),L*ru(.50,.78),dep+1)
random.seed(47)
if GEO: TV+=[(.6,3.0,.3),(7.8,3.0,.3),(7.8,3.0,5.2),(.6,3.0,5.2)]; TF.append((0,1,2,3)); TC+=[(0,0,0)]*4  # 絵を貼る先は 1枚の板（細い枝が 切れないように）
limb(Vector((6.1,3.0,-.1)),Vector((-.30,.05,1)).normalized(),.30,2.7,0); o=mesh_obj('tree',TV,TF,BK); a=o.data.attributes.new('pco','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.array(TC,'f').ravel()); random.seed(5)
# かれ草
def grass():
    V=[];F=[]
    for _ in range(0 if GEO else 46):
        cx=ru(-8.6,8.6); cy=ru(2.3,3.8) if random.random()<.8 else ru(-2.35,-2.05); k=ru(.18,.46)*(1 if cy>0 else .45)
        for _ in range(26):
            a=ru(0,6.28); x=cx+math.cos(a)*ru(0,.10); y=cy+math.sin(a)*ru(0,.10); lx=math.cos(a)*ru(.1,.6)*k-.25*k; ly=math.sin(a)*ru(.1,.5)*k; h=k*ru(.5,1.1); w=.007; n=len(V)
            for f in(0,.35,.7,1): V.extend([(x+lx*f*f-w*(1-f),y+ly*f*f,h*f*(1-.18*f)-.03),(x+lx*f*f+w*(1-f)+.001,y+ly*f*f,h*f*(1-.18*f)-.03)])
            for i in range(3): F.append((n+i*2,n+i*2+1,n+i*2+3,n+i*2+2))
    if V:
        m,t,b,o=material('gr'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; t.set(b,'Base Color',t.ramp(t.noise(g,3,4,.6),[(.35,(.25,.155,.06)),(.65,(.56,.40,.18))])); t.set(b,'Roughness',.6); t.set(b,'Subsurface Weight',.15); mesh_obj('grass',V,F,m,False)
grass()
CAM=(0,-46,7); TGT=(0,0,-.6); FOV=36
if GEO:
    bpy.ops.object.select_all(action='DESELECT'); ms=[o for o in s.objects if o.type=='MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object; o.data.materials.clear(); [o.data.attributes.remove(o.data.attributes[n]) for n in('pco',) if n in o.data.attributes]
    bpy.ops.export_scene.gltf(filepath=OUT+'/stage3.glb',export_format='GLB',use_selection=True,export_normals=True,export_materials='NONE',export_draco_mesh_compression_enable=False); print('tris',sum(len(p.vertices)-2 for p in o.data.polygons))
else:
    w,h,spp={'lo':(1024,1024,20),'hi':(4096,4096,160),'crop':(4096,4096,40),'mid':(2560,2560,56)}[q]; setup(s,w,h,spp,True); s.cycles.tile_size=2048
    if q=='crop': r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(v) for v in os.environ.get('BOX','.55,.85,.45,.70').split(',')]
    camera(s,CAM,TGT,FOV); s.view_settings.exposure=float(os.environ.get('EXP','.2')); render(s,OUT+f'/stage3_{q}.png')
