# 「潮鳴りの石橋」の遠景：海から立つ岸壁・島々・こわれた 2段の水道橋（第21版で 作り直し。Q=pano で 環境光 env.hdr）
# 岩肌と木は Poly Haven（CC0）の 写し取り。環境変数 PH は green.py と同じ
import green
from green import *
q=os.environ.get('Q','lo'); s=reset(); world_sky(s); sun(s); random.seed(5); ru=random.uniform; N=noise.noise; K={'hi':1,'mid':1.4}.get(q,2.4); HZ=.00058
def hz(t,b,o,k=HZ):
    """空気遠近：遠いほど、海面に近いほど かすむ"""
    d=t.add('ShaderNodeCameraData').outputs['View Distance']; z=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]
    f=t.m('SUBTRACT',1,t.m('EXPONENT',t.m('MULTIPLY',d,-k))); f=t.m('MAXIMUM',f,t.m('MULTIPLY',t.rng(z,40,-26),t.rng(d,420,1900,0,.72)))
    em=t.add('ShaderNodeEmission',{0:(.55,.60,.68,1),1:.80}); mx=t.add('ShaderNodeMixShader',{0:f}); src=o.inputs[0].links[0].from_socket; t.l.new(src,mx.inputs[1]); t.l.new(em.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
green.hazed=hz
def sea():
    m,t,b,o=material('sea'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; g2=t.vm('MULTIPLY',g,(1,.55,1))
    h=t.m('ADD',t.m('MULTIPLY',t.noise(g2,.035,6,.6,.4),5.0),t.m('ADD',t.m('MULTIPLY',t.noise(g2,.22,8,.62,.3),1.15),t.m('MULTIPLY',t.noise(g2,1.3,6,.6),.16)))
    foam=t.m('MULTIPLY',t.rng(t.noise(g2,.11,10,.7,.8),.60,.70),t.rng(t.noise(g,.9,8,.75),.45,.62))
    ao=t.add('ShaderNodeAmbientOcclusion',{'Distance':9.0},samples=8); sh=t.m('MULTIPLY',t.rng(ao.outputs['AO'],.92,.60),t.rng(t.noise(g,.35,9,.75),.36,.54)); foam=t.m('MAXIMUM',foam,sh)  # 岩の根もとに 白い波
    t.set(b,'Base Color',t.mix(foam,(.012,.035,.045),(.62,.66,.66))); t.set(b,'Roughness',t.m('ADD',.07,t.m('MULTIPLY',foam,.6))); t.set(b,'IOR',1.33); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':h,'Strength':.75,'Distance':1.0}))
    S=9000; mesh_obj('sea',[(-S,-300,-26),(S,-300,-26),(S,S,-26),(-S,S,-26)],[(0,1,2,3)],m)
sea()
def greens(t,g): return t.ramp(t.noise(g,.35,8,.75),[(.33,(.016,.026,.008)),(.52,(.050,.064,.018)),(.70,(.13,.125,.045))])
def rockm(name,sc,moss=.30):
    m,t,b,o=material(name); ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; sp=t.add('ShaderNodeSeparateXYZ',{0:g}); up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]
    h=t.add('ShaderNodeHueSaturation',{'Saturation':.55,'Value':.86}); t.set(h,'Color',t.mix(.45,box(t,g,'cliff_side/diff.jpg',sc),box(t,g,'rock_face_03/diff.jpg',sc*.6))); c=h.outputs[0]
    c=t.mix(1,c,t.ramp(t.noise(g,.025,6,.6),[(.3,(.58,.60,.57)),(.65,(1.18,1.13,.88))]),'MULTIPLY')
    st=t.noise(t.vm('MULTIPLY',g,(.11,.11,.012)),1,9,.65); c=t.mix(t.m('MULTIPLY',t.rng(st,.50,.64),.6),c,(.045,.043,.038))
    n=t.noise(g,.11,9,.7); k=t.rng(t.m('ADD',up,t.m('MULTIPLY',t.m('SUBTRACT',n,.5),1.9)),moss,moss+.2); c=t.mix(k,c,greens(t,g))
    wet=t.rng(t.m('ADD',sp.outputs[2],t.m('MULTIPLY',t.noise(g,.12,6,.6),9)),-19,-14); c=t.mix(wet,t.mix(1,c,(.26,.27,.27),'MULTIPLY'),c)
    t.set(b,'Base Color',c); t.set(b,'Roughness',t.m('ADD',.38,t.m('MULTIPLY',wet,.5)))
    t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',box(t,g,'cliff_side/disp.jpg',sc,True),t.m('MULTIPLY',k,t.m('MULTIPLY',t.noise(g,.8,5,.75),1.2))),'Strength':1,'Distance':.055/sc})); hz(t,b,o); return m
RM=rockm('rock',.05); trees=[]
def rock(cx,cy,r,h,sd,res,sq=1.0,flat=.72,tr=1.0):
    """海から立つ岩：たての割れ目・横の地層・くずれた すそ。flat＝上の広さ"""
    base=-34; H=h-base; nu=max(80,int(2*math.pi*r*1.25/res)); nz=max(50,int(H/res)); nt=max(14,int(r*.8/res)); V=[]; F=[]; jn=max(1.6,r/13)
    for j in range(nz+nt):
        top=j>=nz; k=min(j,nz-1)/(nz-1); u=(j-nz+1)/nt if top else 0; m=1.22-(1.22-flat)*k**.75+.07*N(Vector((sd*3,1,k*3.2))); m*=1-max(0,(k-.93)/.07)**2*.07; m*=1-u
        for i in range(nu):
            a=2*math.pi*i/nu; ca,sa=math.cos(a),math.sin(a); z=base+H*k; X,Y=ca*r,sa*r*sq
            e=1+.44*noise.fractal(Vector((ca*1.1+sd,sa*1.1,z/r*.12)),1,2,4)
            for w,am in((jn,.15),(jn*3.1,.055)):  # たての柱状の割れ目：広い列と 細い列
                v,_=noise.voronoi(Vector((ca*w+sd,sa*w,z/r*.8*w/jn+sd))); e-=am*max(0,1-(v[1]-v[0])*4)*(1-u)*min(1,max(.12,.5+2.2*N(Vector((ca*1.7+sd,sa*1.7,z/r*1.3+w)))))
            la=N(Vector((sd,ca*.6,z*.085))); lb=N(Vector((sd+5,ca*2,z*.30))); wr=min(1,30/r)*(1-u); e+=(.085*math.copysign(abs(la)**.4,la)+.040*math.copysign(abs(lb)**.5,lb))*wr
            d=noise.fractal(Vector((X*.16,Y*.16,z*.16+sd)),.9,2,5)*min(2.6,r*.05); x=cx+X*m*e+ca*d*(1-u); y=cy+Y*m*e+sa*d*(1-u); zz=z
            if k>.55: zz+=(k-.55)/.45*H*.16*noise.fractal(Vector((X*m*e*.9/r+sd,Y*m*e*.9/r,1)),1,2,6)
            if top: zz+=r*.10*(1-(1-u)**2)+d*.5
            V.append((x,y,zz))
            if tr and y<cy+r*.2 and random.random()<res*res*(.020 if top else .0035*(k>.35))*tr*(N(Vector((x*.03,y*.03,zz*.05)))>-.05): trees.append((x,y,zz))
    n=nz+nt
    for j in range(n-1):
        for i in range(nu): i2=(i+1)%nu; F.append((j*nu+i,j*nu+i2,(j+1)*nu+i2,(j+1)*nu+i))
    mesh_obj('rock',V,F,RM)
for x,y,r,h,sd,sq,fl in [(-420,600,150,112,1.3,.75,.78),(-190,640,34,50,2.6,.9,.60),(-262,520,22,30,3.1,.9,.5),(330,480,150,118,3.7,.72,.80),(178,400,30,72,9.2,.9,.58),(132,335,14,46,4.2,.9,.55),(152,322,6,8,6.4,1,.5),(-72,262,8.5,24,5.5,1,.42),(-60,256,4,-8,7.5,1,.5),(44,660,36,80,2.1,.9,.60),(88,690,14,34,8.3,.9,.5),(-20,800,16,18,6.8,.9,.5),(-560,1000,230,150,6.1,.7,.78),(600,1250,280,190,7.4,.7,.78)]: rock(x,y,r,h,sd,max(.42,y/560)*K,sq,fl)
# 水平線の 島なみ：高さの面（横へ ずらさないので、ふちが トゲにならない）
def isles():
    V=[];F=[]; ys=np.linspace(1450,4200,int(330/K)); nx=int(900/K)
    for y in ys:
        for i in range(nx+1):
            x=(i/nx-.5)*y*1.75; p=Vector((x*.0011,y*.0011,3.3)); a=noise.fractal(p,1,2,3); rg=1-abs(noise.fractal(Vector((x*.0022,y*.0022,7)),1.25,2.1,7)); mk=min(1,max(0,(a+.10+.16*min(1,abs(x+120)/900))/.42)); mk=mk*mk*(3-2*mk); V.append((x,y,-40+mk*(20+190*rg*(.55+.45*min(1,(y-1450)/900)))+mk*12*noise.fractal(Vector((x*.012,y*.012,1)),.9,2,5)))
    for j in range(len(ys)-1):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    mesh_obj('isles',V,F,rockm('far',.012,.62))
isles()
# 2段の水道橋：くさび形の石を ならべた 本当のアーチ。まん中は 海へ くずれ落ちている
def stonem(brick):
    m,t,b,o=material('stone'); ge=t.add('ShaderNodeNewGeometry'); g=ge.outputs['Position']; ob=t.add('ShaderNodeTexCoord').outputs['Object']; so=t.add('ShaderNodeSeparateXYZ',{0:ob}); up=t.add('ShaderNodeSeparateXYZ',{0:ge.outputs['Normal']}).outputs[2]
    h=t.add('ShaderNodeHueSaturation',{'Saturation':.60,'Value':1.12}); t.set(h,'Color',box(t,g,'rock_face_03/diff.jpg',.13)); c=h.outputs[0]; ht=box(t,g,'rock_face_03/disp.jpg',.13,True)
    if brick:
        co=t.add('ShaderNodeCombineXYZ',{0:t.m('ADD',so.outputs[0],so.outputs[1]),1:so.outputs[2]}); br=t.add('ShaderNodeTexBrick',{'Vector':t.vm('ADD',co,t.vm('SCALE',t.add('ShaderNodeTexNoise',{'Vector':ob,'Scale':.6}).outputs[1],.18)),'Color1':(.72,.70,.68,1),'Color2':(1.18,1.12,1.02,1),'Mortar':(.30,.28,.26,1),'Scale':1.0,'Mortar Size':.055,'Mortar Smooth':.6,'Brick Width':2.1,'Row Height':1.05}); c=t.mix(1,c,br.outputs[0],'MULTIPLY'); ht=t.m('SUBTRACT',t.m('MULTIPLY',ht,.6),br.outputs[1])
    else: c=t.mix(1,c,t.ramp(t.add('ShaderNodeNewGeometry').outputs['Random Per Island'],[(0,(.74,.72,.70)),(1,(1.22,1.15,1.04))]),'MULTIPLY')
    st=t.noise(t.vm('MULTIPLY',g,(.35,.35,.035)),1,8,.65); c=t.mix(t.m('MULTIPLY',t.rng(st,.49,.63),.68),c,(.040,.040,.034)); n=t.noise(g,.45,8,.7); k=t.rng(t.m('ADD',up,t.m('MULTIPLY',t.m('SUBTRACT',n,.5),1.7)),.42,.62); c=t.mix(k,c,greens(t,g))
    wet=t.rng(so.outputs[2],-20,-14); c=t.mix(wet,t.mix(1,c,(.28,.30,.27),'MULTIPLY'),c); t.set(b,'Base Color',c); t.set(b,'Roughness',.85); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':ht,'Strength':1,'Distance':.28})); hz(t,b,o); return m
def ruin():
    W=[[],[]]; B=[[],[]]; P=25.6; HW=3.3; D=5.2; R0=P/2-HW
    def quadgrid(rows):
        n=len(W[0]); c=len(rows[0]); [W[0].extend(r) for r in rows]
        for j in range(len(rows)-1):
            for i in range(c-1): a=n+j*c+i; W[1].append((a,a+1,a+c+1,a+c))
    def wob(x,y,z,k=.16): return (x+k*N(Vector((x*.5,y*.5,z*.5))),y+k*N(Vector((x*.5+9,y*.5,z*.5))),z)
    def blk(cx,cy,cz,sx,sy,sz,ra=0,sk=1.0):
        """石 1こ。ra＝かたむき、sk＝内がわの せばまり（くさび）"""
        n=len(B[0]); c0,s0=math.cos(ra),math.sin(ra)
        for dx,dy,dz in((-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)):
            x=dx*sx/2*(sk if dz<0 else 1)+ru(-.05,.05); z=dz*sz/2+ru(-.05,.05); B[0].append((cx+x*c0+z*s0,cy+dy*sy/2+ru(-.05,.05),cz-x*s0+z*c0))
        B[1].extend([tuple(n+i for i in f) for f in((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))])
    def course(x0,x1,z,d,h,miss=.05):
        x=x0
        while x<x1-.3:
            w=min(ru(1.5,2.6),x1-x)
            if random.random()>miss: blk(x+w/2,0,z,w-.06,d,h)
            x+=w
    def pier(x,top):
        zs=np.arange(-32,top+.01,.9); rows=[]
        for z in zs:
            w=HW+.018*max(0,20-z)+(.5 if z<-14 else 0); d=D/2+.03*max(0,24-z)+(.5 if z<-14 else 0); r=[]
            for a,b in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))):
                for f in np.linspace(0,1,7)[:-1]: r.append(wob(x+(a[0]+(b[0]-a[0])*f)*w,(a[1]+(b[1]-a[1])*f)*d,z))
            r.append(r[0]); rows.append(r)
        c=(x,0,top); rows.append([c]*len(rows[0])); quadgrid(rows)
    def span(x,zs,top,lo=0,hi=1,n=64):
        """アーチと その上の壁。lo〜hi だけ 残っている"""
        cx=x+P/2; X=[cx-R0+2*R0*f for f in np.linspace(lo,hi,n+1)]; bot=[zs+math.sqrt(max(0,R0*R0-(a-cx)**2)) for a in X]; T=[]
        for a,bz in zip(X,bot):
            e=min((a-X[0]) if lo>0 else 99,(X[-1]-a) if hi<1 else 99); t=top-(0 if e>9 else round((9-e)*.75+1.3*N(Vector((a*.7,zs,2))))*1.05); T.append(max(bz+.35,t))
        rows=[[(a,-D/2,bz+(tz-bz)*f) for a,bz,tz in zip(X,bot,T)] for f in np.linspace(0,1,8)]; bk=[[(a,D/2,z) for a,_,z in r] for r in rows]; full=rows+bk[::-1]+[rows[0]]; quadgrid([[wob(*p,.10) for p in r] for r in full])
        for sd in(0,-1): quadgrid([[r[sd] for r in rows],[r[sd] for r in bk]])
        for i in range(23):  # くさび石
            f=(i+.5)/23; an=math.pi*(1-f); px=cx+math.cos(an)*(R0+.85)
            if lo<=(px-(cx-R0))/(2*R0)<=hi or (lo==0 and px<cx) and hi>=.99 or (hi>=1 and lo==0): blk(px,0,zs+math.sin(an)*(R0+.85),2*math.pi*R0/2/23*1.10,D+.75,1.75,math.pi/2-an,.86)
    Z1,T1,Z2,T2=6,22,40,56.5  # 下の段：はじまり・上、上の段
    tops={-1:T2,0:T2,1:T2,2:T2,3:T2,4:T2-7,5:19,6:4,7:T2-3,8:T2}
    for b,tp in tops.items():
        x=b*P; pier(x,tp)
        for z in(Z1,Z2):
            if tp>z: course(x-HW-.55,x+HW+.55,z-.2,D+1.3,.95,0)
        for _ in range(5): blk(x+ru(-HW,HW),ru(-1.5,1.5),tp+.4,ru(1.2,2.2),ru(1.5,3),.95,ru(-.06,.06))
    for b in(0,1,2,3,7): span(b*P,Z1,T1); course(b*P-HW,b*P+P-HW,T1+.4,D+1.2,.9,.06)
    for b in(0,1,2,7): span(b*P,Z2,T2)
    for b in(-1,0,1,2,7): course(b*P+HW-1 if b<0 else b*P-HW,b*P+P+HW,T2+.45,D+1.3,.95,.08); course(b*P-HW,b*P+P+HW-1,T2+1.4,D-.5,1.0,.34); course(b*P+3,b*P+P-4,T2+2.4,D-1.2,1.0,.72)
    span(3*P,Z2,T2,0,.34); span(4*P,Z1,T1,0,.40); span(6*P,Z2-0,T2-3,.70,1); span(-P,Z1,T1); span(-P,Z2,T2)
    for i in range(26): blk(ru(4.4,7)*P,ru(-9,9),-25.6+ru(-.6,1.3),ru(1.5,3.2),ru(1.5,3),ru(1,2),ru(-.6,.6))  # 海に 落ちた石
    for (v,f),mt,bv in((W,stonem(1),0),(B,stonem(0),.12)):
        o=mesh_obj('ruin',v,f,mt,False); o.location=(-168,332,0); o.rotation_euler[2]=math.atan2(9,24)
        if bv: m=o.modifiers.new('b','BEVEL'); m.width=bv; m.segments=2
ruin()
T0=asset('tree_small_02','tree_small_02_LOD1',haze=HZ); S0=asset('shrub_04',next(n for n in os.environ.get('SHR','shrub_04_a_LOD1').split(',')),haze=HZ) if os.environ.get('SHR') else None; random.shuffle(trees); print('木',len(trees))
for x,y,z in trees[:7000]: put(T0,(x,y,z-.5),ru(.55,1.35)*max(1,y/600),ru(0,6.28),ru(-.15,.15))
if q=='pano':
    setup(s,1024,512,64); c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; s.render.image_settings.file_format='HDR'; render(s,OUT+'/env.hdr')
else:
    w,h,spp={'lo':(960,540,16),'hi':(4096,2304,72),'mid':(3072,1728,56)}[q]; w=int(os.environ.get('W',w)); h=w*9//16; setup(s,w,h,spp); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=20; camera(s,(0,-46,7),(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','0'))
    bx=os.environ.get('BOX')  # 一部だけ：左,上,右,下（4096×2304の点）を ; でつなぐ
    if bx:
        for i,k in enumerate(bx.split(';')): x0,y0,x1,y1=map(float,k.split(',')); r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x=x0/4096; r.border_max_x=x1/4096; r.border_min_y=1-y1/2304; r.border_max_y=1-y0/2304; render(s,OUT+f'/far_box{i}.png')
    else: render(s,OUT+f'/far_{q}.png')
