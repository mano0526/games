# 闘うステージ：こわれた石の橋脚。plate（Cyclesの絵）と、貼りつけ先の形（glb）を出す
from common import *
q=os.environ.get('Q','lo'); s=reset(); world_sky(s); sun(s); random.seed(11)
TEX=os.environ.get('GAKE_TEX','')   # Poly Haven のスキャン素材を置いたフォルダー（あれば使う）
def scan(t,name,scale):
    """スキャン素材（色・粗さ・高さ）を 箱投影で貼る"""
    p=os.path.join(TEX,name); co=t.add('ShaderNodeNewGeometry').outputs['Position']; v=t.vm('SCALE',co,1/scale); r={}
    for k,cs in(('diff','sRGB'),('rough','Non-Color'),('disp','Non-Color')):
        f=next((os.path.join(p,x) for x in os.listdir(p) if k in x),None)
        if not f: r[k]=None; continue
        im=bpy.data.images.load(f); im.colorspace_settings.name=cs
        n=t.add('ShaderNodeTexImage',image=im,projection='BOX',projection_blend=.25); t.set(n,'Vector',v); r[k]=n.outputs[0]
    return r
def stone(name,base=(.23,.205,.175),wetness=1.0,scanname=None,moss=1.0,sscale=2.2):
    m,t,b,o=material(name); geo=t.add('ShaderNodeNewGeometry'); g=geo.outputs['Position']
    N=t.add('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}); up=N.outputs[2]
    rnd=t.add('ShaderNodeObjectInfo').outputs['Random']; at=t.add('ShaderNodeAttribute',attribute_name='bid').outputs['Fac']
    big=t.noise(g,.45,6,.6,.3); mid=t.noise(g,3.2,12,.68,.4); fine=t.noise(g,26,10,.72); pit=t.vor(g,38); crack=t.vor(t.vm('ADD',g,t.vm('SCALE',t.add('ShaderNodeTexNoise',{'Scale':2.0,'Detail':6.0}).outputs[1],.35)),1.15,'DISTANCE_TO_EDGE')
    pits=t.rng(pit,.10,.32); crk=t.rng(crack,.0,.022); crkm=t.m('MAXIMUM',crk,t.rng(big,.46,.54))
    if scanname and TEX and os.path.isdir(os.path.join(TEX,scanname)):
        sc=scan(t,scanname,sscale); c=sc['diff']; h0=sc['disp'] or mid
    else:
        c=t.ramp(t.m('ADD',t.m('MULTIPLY',mid,.6),t.m('MULTIPLY',fine,.4)),[(.30,tuple(x*.38 for x in base)),(.48,tuple(x*.85 for x in base)),(.60,tuple(x*1.25 for x in base)),(.74,tuple(min(1,x*1.9) for x in base))]); h0=None
        sc=None
    # 石ごとの色ちがい・黄色い しみ・たれた汚れ
    c=t.mix(.75,c,t.ramp(at,[(0,(.42,.45,.52)),(.3,(.95,.93,.9)),(.6,(1.35,1.2,1.0)),(.8,(.8,.68,.55)),(1,(.58,.60,.62))]),'MULTIPLY')
    och=t.rng(t.noise(g,1.4,8,.7,.8),.56,.68); c=t.mix(t.m('MULTIPLY',och,.55),c,(.24,.125,.045))
    streak=t.noise(t.vm('MULTIPLY',g,(5.5,5.5,.32)),1,8,.65,.2); side=t.m('SUBTRACT',1,t.rng(t.m('ABSOLUTE',up),.3,.7))
    c=t.mix(t.m('MULTIPLY',t.rng(streak,.50,.64),t.m('MULTIPLY',side,.82)),c,(.025,.022,.018))
    lich=t.m('MULTIPLY',t.rng(t.noise(g,8,6,.6,.2),.61,.65),t.rng(big,.45,.55)); c=t.mix(t.m('MULTIPLY',lich,.8),c,(.42,.42,.33))
    # かど：すれて明るい／すきま：汚れて暗い
    pt=geo.outputs['Pointiness']; edge=t.m('MULTIPLY',t.rng(pt,.515,.58),t.rng(mid,.38,.55)); c=t.mix(t.m('MULTIPLY',edge,.55),c,tuple(min(1,x*2.3) for x in base))
    ao=t.add('ShaderNodeAmbientOcclusion',{'Distance':.5},samples=4).outputs['AO']; cav=t.m('SUBTRACT',1,t.rng(ao,.35,.9)); c=t.mix(t.m('MULTIPLY',cav,.78),c,(.03,.026,.019))
    # 水たまり（上の面だけ）
    pud=t.m('MULTIPLY',t.rng(t.m('ADD',t.noise(g,.55,5,.55,.3),t.m('MULTIPLY',mid,.10)),.575,.625),t.rng(up,.93,.985)); pud=t.m('MULTIPLY',pud,wetness)
    # こけ：上むき・すきま・日かげ
    ms=t.m('ADD',t.m('ADD',t.m('MULTIPLY',up,.30),t.m('MULTIPLY',cav,.32)),t.m('ADD',t.m('MULTIPLY',t.noise(g,1.1,10,.72,.5),.85),t.m('MULTIPLY',fine,.18)))
    mo=t.m('MULTIPLY',t.rng(ms,.63,.80),moss); mo=t.m('MULTIPLY',mo,t.m('SUBTRACT',1,pud))
    mc=t.ramp(t.noise(g,17,8,.75),[(.3,(.018,.028,.006)),(.5,(.062,.085,.016)),(.68,(.17,.18,.04)),(.8,(.26,.22,.07))])
    c=t.mix(mo,c,mc)
    damp=t.rng(t.noise(g,.7,8,.65,.3),.40,.62); damp=t.m('MULTIPLY',damp,wetness)
    c=t.mix(t.m('MULTIPLY',damp,.55),c,t.mix(1,c,(.35,.35,.37),'MULTIPLY')); c=t.mix(pud,c,t.mix(1,c,(.22,.23,.24),'MULTIPLY'))
    t.set(b,'Base Color',c)
    ro=t.m('ADD',.72,t.m('MULTIPLY',fine,.3)); ro=t.m('SUBTRACT',ro,t.m('MULTIPLY',damp,.45)); ro=t.m('ADD',t.m('MULTIPLY',ro,t.m('SUBTRACT',1,mo)),t.m('MULTIPLY',mo,.95)); ro=t.m('ADD',t.m('MULTIPLY',ro,t.m('SUBTRACT',1,pud)),t.m('MULTIPLY',pud,.035))
    t.set(b,'Roughness',ro); t.set(b,'Sheen Weight',t.m('MULTIPLY',mo,.4))
    # 高さ：大きい へこみ＋割れ目＋こまかい ざらざら＋こけの もこもこ（本物の変位）
    h=t.m('ADD',t.m('MULTIPLY',mid,.055),t.m('ADD',t.m('MULTIPLY',fine,.014),t.m('MULTIPLY',pits,.012)))
    if h0 is not None: h=t.m('ADD',t.m('MULTIPLY',h0,.05),t.m('MULTIPLY',mid,.02))
    h=t.m('ADD',h,t.m('MULTIPLY',crkm,.03)); h=t.m('ADD',h,t.m('MULTIPLY',mo,t.m('ADD',.018,t.m('MULTIPLY',t.noise(g,48,5,.7),.05))))
    h=t.m('ADD',t.m('MULTIPLY',h,t.m('SUBTRACT',1,pud)),t.m('MULTIPLY',pud,.062))
    d=t.add('ShaderNodeDisplacement',{'Height':h,'Midlevel':.09,'Scale':1.0}); t.l.new(d.outputs[0],o.inputs['Displacement']); m.displacement_method='BOTH'
    return m
def simple(name,fn):
    m,t,b,o=material(name); fn(t,b,o); return m
def fwood(t,b,o):
    co=t.add('ShaderNodeAttribute',attribute_name='pco').outputs['Vector']; at=t.add('ShaderNodeAttribute',attribute_name='bid').outputs['Fac']; g=t.add('ShaderNodeNewGeometry').outputs['Position']
    v=t.vm('ADD',t.vm('MULTIPLY',co,(1.1,14,14)),t.vm('SCALE',(1,3,7),t.m('MULTIPLY',at,40))); gr=t.noise(v,1.0,12,.62,1.1); fi=t.noise(t.vm('MULTIPLY',v,(1,4,4)),1.6,8,.7)
    c=t.ramp(gr,[(.3,(.030,.021,.014)),(.47,(.115,.082,.055)),(.6,(.235,.185,.135)),(.75,(.36,.31,.25))]); c=t.mix(.5,c,t.ramp(at,[(0,(.6,.6,.62)),(1,(1.15,1.02,.9))]),'MULTIPLY')
    mo=t.rng(t.noise(g,1.7,9,.72,.4),.56,.66); c=t.mix(t.m('MULTIPLY',mo,.8),c,(.06,.075,.018)); t.set(b,'Base Color',c); t.set(b,'Roughness',t.m('ADD',.38,t.m('MULTIPLY',fi,.6)))
    h=t.m('ADD',t.m('MULTIPLY',gr,.8),t.m('MULTIPLY',fi,.35)); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':h,'Strength':.9,'Distance':.03}))
def firon(t,b,o):
    geo=t.add('ShaderNodeNewGeometry'); g=geo.outputs['Position']; n=t.noise(g,9,12,.7,.4); r=t.rng(n,.40,.58)
    c=t.mix(r,(.10,.095,.09),t.ramp(t.noise(g,30,8,.75),[(.3,(.045,.016,.007)),(.5,(.19,.07,.022)),(.72,(.36,.16,.055))])); e=t.rng(geo.outputs['Pointiness'],.53,.6); c=t.mix(t.m('MULTIPLY',e,.5),c,(.42,.38,.34))
    t.set(b,'Base Color',c); t.set(b,'Metallic',t.m('SUBTRACT',1,t.m('MULTIPLY',r,.85))); t.set(b,'Roughness',t.m('ADD',.33,t.m('MULTIPLY',r,.5))); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':n,'Strength':.5,'Distance':.02}))
M1=stone('pave',(.235,.23,.215),1.0,'floor',.9); M2=stone('wall',(.20,.19,.172),.45,'wall',1.0); M3=stone('rock',(.125,.12,.112),.6,'rock',.85,4)
WOOD=simple('wood',fwood); IRON=simple('iron',firon)
class Batch:
    """たくさんの石を 1つの物にまとめる（石ごとの番号つき）"""
    def __init__(s): s.V=[];s.F=[];s.id=[];s.co=[]
    def block(s,c,size,rot=0,div=.12,rough=.022,rnd=.05,axis='z',chip=.5,rx=0,ry=0):
        sx,sy,sz=size; n=[max(2,min(40,int(round(a/div)))) for a in size]; base=len(s.V); bid=random.random(); sd=random.random()*100; idx={}
        R=(Vector((0,0,0)),); from_e=__import__('mathutils').Euler((rx,ry,rot)).to_matrix(); C=Vector(c)
        chips=[(Vector((random.choice((-1,1))*sx/2,random.choice((-1,1))*sy/2,random.choice((-1,1))*sz/2)),random.uniform(.08,.34)*min(1,min(size)*1.6)) for _ in range(5 if random.random()<chip else 1)]
        def vert(i,j,k):
            key=(i,j,k)
            if key in idx: return idx[key]
            p=Vector(((i/n[0]-.5)*sx,(j/n[1]-.5)*sy,(k/n[2]-.5)*sz)); r=rnd*min(1,min(size)*2)
            q=Vector([max(-a/2+r,min(a/2-r,x)) for a,x in zip(size,p)]); d=p-q
            if d.length>1e-6: p=q+d.normalized()*r*(1 if d.length>0 else 0)
            for cc,cr in chips:
                dd=(p-cc).length; cr2=cr*(1+.5*noise.noise(p*6+Vector((sd,0,0))))
                if dd<cr2: p=p+(Vector((0,0,0))-cc).normalized()*(cr2-dd)*.75
            nn=noise.fractal(p*2.3+Vector((sd,sd,0)),1,2,4)*rough; p=p+(d.normalized() if d.length>1e-6 else Vector((0,0,0)))*nn
            idx[key]=len(s.V); s.V.append(tuple(C+from_e@p)); s.id.append(bid); s.co.append(tuple(p)); return idx[key]
        a,b_,c_=n
        for i in range(a):
            for j in range(b_):
                s.F.append((vert(i,j,0),vert(i,j+1,0),vert(i+1,j+1,0),vert(i+1,j,0))); s.F.append((vert(i,j,c_),vert(i+1,j,c_),vert(i+1,j+1,c_),vert(i,j+1,c_)))
        for i in range(a):
            for k in range(c_):
                s.F.append((vert(i,0,k),vert(i+1,0,k),vert(i+1,0,k+1),vert(i,0,k+1))); s.F.append((vert(i,b_,k),vert(i,b_,k+1),vert(i+1,b_,k+1),vert(i+1,b_,k)))
        for j in range(b_):
            for k in range(c_):
                s.F.append((vert(0,j,k),vert(0,j,k+1),vert(0,j+1,k+1),vert(0,j+1,k))); s.F.append((vert(a,j,k),vert(a,j+1,k),vert(a,j+1,k+1),vert(a,j,k+1)))
    def make(s,name,mat):
        o=mesh_obj(name,s.V,s.F,mat); me=o.data
        a=me.attributes.new('bid','FLOAT','POINT'); a.data.foreach_set('value',np.array(s.id,'f')); a=me.attributes.new('pco','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.array(s.co,'f').ravel()); return o
D={'lo':.16,'hi':.05,'crop':.05,'mid':.06,'geo':.6}[q]; HALF=11.0
ru=random.uniform
# 敷石：手前は大きな 縁石、奥は ふぞろい
pv=Batch(); y=-2.3; rows=[1.0,.85,1.1,.9,1.05,.8,1.0]; yy=-2.45
for ri,d in enumerate(rows):
    x=-HALF+(0 if ri==0 else ru(0,.05))
    while x<HALF-.05:
        w=ru(1.0,2.1) if ri else ru(1.4,2.3); w=min(w,HALF-x); 
        if HALF-x-w<.6: w=HALF-x
        dz=0 if ri==0 else ru(-.03,.012)
        pv.block((x+w/2,yy+d/2,-.2+dz-.0),(w-.025,d-.025,.4),ru(-.006,.006),D,.02,.045,rx=ru(-.008,.008),ry=ru(-.006,.006)); x+=w
    yy+=d
pv.make('pave',M1); BACK=yy
# 縁の下：持ち送り（コーベル）と 化粧の帯、石積み
wl=Batch(); x=-HALF+.12
while x<HALF-.2: w=min(ru(1.2,1.9),HALF-.12-x); wl.block((x+w/2,-2.05,-.62),(w-.03,.8,.42),0,D,.02,.05); x+=w
for i in range(19):
    x=-9.9+i*1.1; wl.block((x,-2.0,-1.12),(.42,.85,.56),0,D,.02,.09,chip=.7); wl.block((x,-1.78,-1.52),(.38,.5,.3),0,D,.02,.09,chip=.7)
def halfw(z): # 下へいくほど細く、アーチの折れ残りが左右へ
    return 5.4+4.9*max(0,1-((-z-1.0)/6.2))**2.1 if z>-7.2 else 5.4+max(0,(-z-9))*.12
wl.block((0,-.2,-1.05),(20.4,2.2,1.1),0,.2,.02,.05,chip=0)
z=-.86; r=0
while z>-15:
    h=ru(.62,.86); hw=halfw(z-h/2); x=-hw+ru(-.25,.25)+(0 if r%2 else -.3)
    while x<hw:
        w=ru(.95,1.75); wl.block((x+w/2,-1.35+ru(-.05,.05),z-h/2),(w-.035,1.1,h-.03),0,D*1.15,.03,.06,chip=.6); x+=w
    z-=h; r+=1
# アーチの 楔石（左右の折れ残り）
for sgn in(-1,1):
    for i in range(9):
        a=math.radians(8+i*9.5); rr=6.35; cx=sgn*11.8; cz=-7.6; px=cx-sgn*math.cos(a)*rr; pz=cz+math.sin(a)*rr
        if abs(px)<10.9: wl.block((px,-1.55,pz),(1.05,1.35,.92),0,D*1.1,.03,.07,chip=.8,ry=sgn*(a) if sgn<0 else -a+math.pi)
wl.make('wall',M2)
# 奥の柱・大きなアーチ
bk=Batch()
def column(x,y,h,r=.62,top=True):
    z=0
    bk.block((x,y,.22),(r*2.9,r*2.9,.46),0,D,.02,.05,chip=.8); bk.block((x,y,.58),(r*2.5,r*2.5,.3),0,D,.02,.1,chip=.8); z=.72
    while z<h:
        dh=min(ru(.75,1.1),h-z+.01); V=pv2(x+ru(-.015,.015),y+ru(-.015,.015),z,dh-.02,r*(1-.012*z)); z+=dh
    if top: bk.block((x,y,h+.18),(r*2.4,r*2.4,.36),0,D,.02,.1,chip=.6); bk.block((x,y,h+.52),(r*3,r*3,.36),0,D,.02,.06,chip=.9)
def pv2(x,y,z,h,r):
    nu=int(2*math.pi*r/D*1.2) if q!='geo' else 14; nu=max(14,nu//12*12 if q!='geo' else 14); nv=max(2,int(h/D)); b=len(bk.V); bid=random.random(); sd=ru(0,99); rows=[]
    prof=[(0,0)]+[(r*(.0+1.0),0)]
    lv=[(r*.0,0),(r-.05,0)]+[(r-(.05 if k in(0,nv) else 0),h*k/nv) for k in range(nv+1)]+[(r-.05,h),(0,h)]
    for rr,hh in lv:
        for i in range(nu):
            a=2*math.pi*i/nu; fl=-.045*abs(math.sin(a*10))**.6 if rr>r*.8 and q!='geo' else 0; p=Vector((math.cos(a),math.sin(a),hh)); 
            q3=Vector((x+p.x*rr,y+p.y*rr,z+hh)); n=noise.fractal(q3*1.6+Vector((sd,0,0)),1,2,5)*.045; ch=min(0,noise.noise(q3*1.3+Vector((0,sd,0)))+.28)*.42
            R=max(0,rr+fl+n+ch) if rr>0 else 0; bk.V.append((x+p.x*R,y+p.y*R,z+hh)); bk.id.append(bid); bk.co.append((0,0,0))
    for j in range(len(lv)-1):
        for i in range(nu): bk.F.append((b+j*nu+i,b+j*nu+(i+1)%nu,b+(j+1)*nu+(i+1)%nu,b+(j+1)*nu+i))
PY=2.75
column(-8.9,PY,5.6,.62,True); column(8.9,PY,3.9,.62,False); column(-5.35,PY+.1,8.0,.72); column(5.35,PY+.1,8.0,.72)
column(-10.3,3.9,2.1,.5,False); column(10.35,3.8,1.2,.5,False)
# 大アーチ
R0=5.35
for i in range(19):
    a=math.pi*(i+.5)/19
    if i in(16,): continue
    ln=math.pi*(R0+.45)/19; bk.block((-math.cos(a)*(R0+.2),PY+.1,8.9+math.sin(a)*(R0+.2)*.62),(1.15,1.45,ln*.96),0,D,.03,.06,chip=.85,ry=(a if True else 0)-0.0+ (math.pi/2-a)*2*0 )
bk.block((-7.15,PY,6.35),(2.9,1.1,.62),0,D,.03,.05,chip=.9)
# 奥の低い かべ と がれき
x=-11
while x<11:
    w=ru(.8,1.5); hh=.55+.55*noise.noise(Vector((x*.5,3,1)))+ru(0,.25)
    if hh>.32 and abs(abs(x+w/2)-5.35)>1.0: bk.block((x+w/2,4.15,hh/2-.05),(w-.03,.7,hh),ru(-.03,.03),D,.03,.07,chip=.9)
    x+=w
for i in range(46):
    x=ru(-10.5,10.5); y=ru(2.0,3.7); k=ru(.08,.38); bk.block((x,y,k*.28),(k*ru(.8,1.5),k,k*ru(.5,.9)),ru(0,3),min(D,.08) if q!='geo' else .6,.03,.08,rx=ru(-.4,.4),ry=ru(-.4,.4),chip=1)
bk.make('back',M2)
# 台（木の足場）と くさり・鉄わく
wd=Batch(); ir=Batch(); CH=[]
def deck(cx,z,w):
    x=cx-w/2
    while x<cx+w/2-.02:
        ww=min(ru(.24,.36),cx+w/2-x); L=ru(2.25,2.5); wd.block((x+ww/2,.12+ru(-.05,.05),z-.05+ru(-.008,.004)),(ww-.014,L,.10),ru(-.008,.008),max(.05,D*.8),.006,.014,chip=.5); x+=ww
    for yy in(-.95,1.15): wd.block((cx,yy,z-.21),(w+.12,.2,.22),0,max(.06,D),.01,.02,chip=.3)
    for sx in(-1,1):
        ir.block((cx+sx*(w/2-.22),-1.07,z-.19),(.16,.03,.34),0,.05,.002,.008,chip=0)
        ir.block((cx+sx*(w/2-.22),.1,z-.34),(.11,2.4,.05),0,.06,.002,.01,chip=0)
def chain(p0,p1,sag=0.0):
    p0,p1=Vector(p0),Vector(p1); L=(p1-p0).length; n=max(2,int(L/.115)); d=(p1-p0)/n; rot=(p1-p0).to_track_quat('Z','Y')
    for i in range(n+1): 
        bpy.ops.mesh.primitive_torus_add(major_segments=14 if q!='geo' else 6,minor_segments=7 if q!='geo' else 3,major_radius=.062,minor_radius=.017) if not CH else CH.append(CH[0].copy()) or s.collection.objects.link(CH[-1])
        if not CH: CH.append(bpy.context.object); CH[0].data.materials.append(IRON); CH[0].data.shade_smooth()
        o=CH[-1]; o.scale=(.78,1.35,1); f=i/n; off=Vector((0,0,-math.sin(f*math.pi)*sag))
        import mathutils; o.rotation_mode='QUATERNION'; o.rotation_quaternion=rot@mathutils.Euler((math.pi/2,0,(math.pi/2)*(i%2)),'XYZ').to_quaternion() if False else rot@mathutils.Euler((0,0,math.pi/2*(i%2))).to_quaternion()@mathutils.Euler((math.pi/2,0,0)).to_quaternion(); o.location=p0+d*i+off
PLAT=[(-6.4,2.9,4.6),(1.9,5.4,4.4)]
for cx,z,w in PLAT: deck(cx,z,w)
for dx in(-1.2,1.2): wd.block((-6.4+dx*.9,1.6,2.52),(.26,3.2,.26),0,max(.06,D),.01,.03,chip=.4)
for dx in(-1.85,1.85): chain((-6.4+dx,-.95,2.92),(-5.6+dx*.12,PY-.55,6.6))
for dx in(-1.85,1.85):
    top=8.55+3.44*math.sqrt(1-((1.9+dx)/5.55)**2); chain((1.9+dx,-.95,5.45),(1.9+dx*.93,PY-.5,top)); chain((1.9+dx,1.15,5.45),(1.9+dx*.95,PY-.2,top))
# 右：リフトを つるす 木の腕（リフト本体は ゲームの中で動く）
import mathutils
wd.block((7.0,1.95,7.66),(4.6,.3,.36),0,max(.05,D),.012,.03,chip=.4); wd.block((6.75,1.98,6.72),(2.85,.22,.24),0,max(.05,D),.012,.03,chip=.3,ry=-.62)
for zz in(7.66,5.95): ir.block((5.35,2.02,zz),(1.5,.06,.13),0,.05,.003,.01,chip=0)
wd.block((8.3,.75,7.95),(.26,2.9,.24),0,max(.05,D),.012,.03,chip=.4)
ir.block((8.3,-.55,7.72),(.4,.12,.4),0,.05,.004,.1,chip=0)
wd.make('wood',WOOD); ir.make('iron',IRON)
# つた：ふちから たれる 茎と葉
def vines():
    V=[];F=[];L=[];G=[]
    for _ in range(46):
        x=random.choice((ru(-10.8,10.8),ru(-10.8,-6),ru(5,10.8))); y=-2.52; z=ru(-.1,.05); n=int(ru(8,46)); px=x; z0=z
        for i in range(n):
            z-=.085; px+=ru(-.025,.025); y+=(.012 if z<-.5 and y<-1.95 else 0)+ru(-.008,.008); b=len(V); r=.008*(1-i/n*.6)
            V.extend([(px-r,y,z+.09),(px+r,y,z+.09),(px+r,y,z),(px-r,y,z)]); F.append((b,b+1,b+2,b+3))
            for sd in(-1,1):
                if random.random()<.86:
                    k=ru(.035,.085)*(1-.4*i/n); a=ru(.2,1.2)*sd; c=len(L); ax=Vector((math.sin(a),-.35+ru(-.3,.3),-math.cos(a)*.7)).normalized(); si=ax.cross(Vector((ru(-.4,.4),-1,ru(-.4,.4)))).normalized(); o=Vector((px,y-.01,z))
                    pts=[o,o+ax*k*.7+si*k*.62,o+ax*k*1.25+si*k*.5,o+ax*k*1.9,o+ax*k*1.25-si*k*.5,o+ax*k*.7-si*k*.62]; L.extend([tuple(q_) for q_ in pts]); G.extend([(c,c+1,c+2,c+3),(c,c+3,c+4,c+5)])
        if q=='geo': n0=len(V); V.extend([(x-.2,-2.56,z0+.12),(x+.2,-2.56,z0+.12),(px+.22,min(-2.5,y-.05),z-.12),(px-.22,min(-2.5,y-.05),z-.12)]); F.append((n0,n0+3,n0+2,n0+1))
    if q=='geo':
        K=[f for f in F if abs(V[f[0]][0]-V[f[3]][0])>.0 and abs(V[f[1]][0]-V[f[0]][0])>.3]; mesh_obj('vine',V,K,WOOD,False)
    def fl(t,b,o):
        g=t.add('ShaderNodeNewGeometry'); r=g.outputs['Random Per Island']; t.set(b,'Base Color',t.ramp(r,[(0,(.022,.045,.010)),(.5,(.055,.095,.02)),(.85,(.13,.15,.035)),(1,(.22,.13,.035))])); t.set(b,'Roughness',.66); t.set(b,'Specular IOR Level',.22); t.set(b,'Subsurface Weight',.15)
    if q!='geo': mesh_obj('vine',V,F,WOOD,False); mesh_obj('leaf',L,G,simple('leaf',fl),False)
vines()
# 土台の岩（海へ）
def crag():
    nu,nv=(int(300*.16/D*.5) if q!='geo' else 28),(int(260*.16/D*.5) if q!='geo' else 16); nu=min(nu,620); nv=min(nv,460); V=[];F=[]
    for j in range(nv):
        k=j/(nv-1); z=-12.5-15*k
        for i in range(nu):
            a=2*math.pi*i/nu; ca,sa=math.cos(a),math.sin(a); R=5.4+k*6.2+1.0*math.sin(k*5)
            q3=Vector((ca*1.5,sa*1.5,z*.13)); r=1+.34*noise.fractal(q3,1,2,4); w=Vector((ca*4,sa*4,z*.2)); r-=.13*max(0,1-abs(noise.noise(w))*8); r+=.05*noise.noise(Vector((ca,sa,z*1.3)))
            x,y=ca*R*r,-.2+sa*R*r*.55; d=noise.fractal(Vector((x,y,z))*.9,.9,2,6)*.42; V.append((x+ca*d,y+sa*d,z+d*.3+(1-k)**8*1.5*noise.noise(Vector((x*.4,y*.4,0)))))
    for j in range(nv-1):
        for i in range(nu): F.append((j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu))
    F.append(tuple(range(nu))); o=mesh_obj('crag',V,F,M3); a=o.data.attributes.new('bid','FLOAT','POINT'); a.data.foreach_set('value',np.full(len(V),.5,'f'))
crag()
CAM=(0,-46,7); TGT=(0,0,-.6); FOV=36
if q=='geo':
    for o in s.objects: o.modifiers.clear()
    bpy.ops.object.select_all(action='DESELECT')
    ms=[o for o in s.objects if o.type=='MESH']
    for o in ms: o.data=o.data.copy() if o.data.users>1 else o.data; o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object; o.data.materials.clear(); [o.data.attributes.remove(o.data.attributes[n]) for n in('bid','pco') if n in o.data.attributes]
    bpy.ops.export_scene.gltf(filepath=OUT+'/stage.glb',export_format='GLB',use_selection=True,export_normals=True,export_materials='NONE',export_draco_mesh_compression_enable=False); print('tris',sum(len(p.vertices)-2 for p in o.data.polygons))
else:
    w,h,spp={'lo':(1024,1024,24),'hi':(4096,4096,256),'crop':(4096,4096,48),'mid':(2560,2560,56)}[q]; setup(s,w,h,spp,True)
    if q=='hi': s.cycles.tile_size=2048
    if q=='crop': r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(v) for v in os.environ.get('BOX','.13,.40,.42,.60').split(',')]
    camera(s,CAM,TGT,FOV); s.view_settings.exposure=float(os.environ.get('EXP','.35')); render(s,OUT+f'/stage_{q}.png')
