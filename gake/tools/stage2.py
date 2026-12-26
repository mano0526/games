# 2つ目のステージ「雪夜の鐘楼」：雪山の頂に 木組みで せり出した舞台。stage.py と同じカメラ・同じ出し方
# （鐘そのものは ゲームの中で ゆれるので ここには描かない。目安：中心 x=0, y=1.25, z=6）
import os
_src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'stage.py')).read().split("D={'lo'")[0].replace('world_sky(s); sun(s); random.seed(11)','random.seed(23)')
exec(_src)   # 石の材質と Batch（石や木を まとめて作る道具）は stage.py と共通
from night import *
world_night(s,1.0); moon(s)
D={'lo':.16,'hi':.05,'crop':.05,'mid':.07,'ice':.05,'geo':.6}[q]; HALF=9.5; ru=random.uniform; GEO=q=='geo'
SNOW=snowmat()
def paint(t,b,o):
    # はげかけた 朱塗りの柱
    co=t.add('ShaderNodeAttribute',attribute_name='pco').outputs['Vector']; geo=t.add('ShaderNodeNewGeometry'); g=geo.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}).outputs[2]
    gr=t.noise(t.vm('MULTIPLY',g,(9,9,.7)),1.0,12,.65,1.0); wd=t.ramp(gr,[(.3,(.030,.022,.016)),(.5,(.13,.095,.068)),(.7,(.30,.25,.20))])
    zc=t.add('ShaderNodeSeparateXYZ',{0:g}).outputs[2]; low=t.rng(zc,2.4,.2); wear=t.m('ADD',t.m('ADD',t.m('MULTIPLY',t.noise(t.vm('MULTIPLY',g,(1,1,.35)),1.7,10,.7,.6),.8),t.m('MULTIPLY',gr,.35)),t.m('MULTIPLY',low,.16)); pe=t.rng(wear,.575,.605)
    red=t.ramp(t.noise(g,2.6,8,.6),[(.3,(.070,.013,.009)),(.55,(.165,.030,.017)),(.75,(.27,.060,.032))]); c=t.mix(pe,red,wd)
    ao=t.add('ShaderNodeAmbientOcclusion',{'Distance':.5},samples=4).outputs['AO']; c=t.mix(t.m('MULTIPLY',t.m('SUBTRACT',1,t.rng(ao,.35,.9)),.7),c,(.02,.014,.010))
    fr=t.m('MULTIPLY',t.rng(up,.2,.75),t.rng(t.noise(g,3,9,.7),.36,.5)); c=t.mix(fr,c,(.74,.80,.88)); t.set(b,'Base Color',c); t.set(b,'Roughness',t.m('ADD',.42,t.m('MULTIPLY',pe,.38)))
    t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',t.m('MULTIPLY',gr,.6),t.m('MULTIPLY',pe,-.7)),'Strength':.8,'Distance':.02}))
def frost(dens,wet=.0):
    # 古い木：上むきの面と すきまに 霜と雪
    def f(t,b,o):
        fwood(t,b,o); geo=t.add('ShaderNodeNewGeometry'); g=geo.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}).outputs[2]; c=b.inputs['Base Color'].links[0].from_socket
        n=t.m('ADD',t.m('MULTIPLY',t.noise(g,.62,9,.66,.5),.75),t.m('MULTIPLY',t.noise(g,9,8,.75),.25)); k=t.m('MULTIPLY',t.rng(n,.56-dens*.22,.62-dens*.18),t.rng(up,.35,.85))
        ao=t.add('ShaderNodeAmbientOcclusion',{'Distance':.4},samples=4).outputs['AO']; c=t.mix(t.m('MULTIPLY',t.m('SUBTRACT',1,t.rng(ao,.3,.9)),.65),t.mix(1,c,(.78,.70,.62),'MULTIPLY'),(.016,.012,.009))
        t.set(b,'Base Color',t.mix(k,c,(.76,.82,.90))); r=b.inputs['Roughness'].links[0].from_socket; t.set(b,'Roughness',t.m('ADD',t.m('MULTIPLY',r,t.m('SUBTRACT',1,t.m('MULTIPLY',k,.4))),t.m('MULTIPLY',k,.3)))
    return f
FLOOR=simple('floor2',frost(.42)); BEAM=simple('beam',frost(.75)); RED=simple('red',paint)
# 岩にも雪：M3 の色に 上むきの雪を かぶせる
def snowon(m,a,b_):
    t=NT(m.node_tree); b=next(n for n in t.n if n.type=='BSDF_PRINCIPLED'); geo=t.add('ShaderNodeNewGeometry'); g=geo.outputs['Position']; up=t.add('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}).outputs[2]
    k=t.rng(t.m('ADD',up,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(g,1.5,10,.7,.3),.5),1.3)),a,b_)
    for n,v in(('Base Color',(.78,.84,.92)),('Roughness',.62)):
        src=b.inputs[n].links[0].from_socket
        t.set(b,n,t.mix(k,src,v) if n=='Base Color' else t.m('ADD',t.m('MULTIPLY',src,t.m('SUBTRACT',1,k)),t.m('MULTIPLY',k,v)))
snowon(M3,.38,.56); snowon(M2,.45,.65)
sn=Batch.__new__(Batch); SV=[];SF=[]
def cap(x0,x1,y0,y1,z,th,res=None,sag=.0,fn=None,cut=None):
    """物の上に つもった雪：ふちが 丸い もり上がり。sag＝前のふちが 少し たれる"""
    res=res or max(.045,D*.9); nx=max(3,int((x1-x0)/res)); ny=max(3,int((y1-y0)/res)); b=len(SV); sd=ru(0,99)
    for j in range(ny+1):
        for i in range(nx+1):
            u,v=i/nx,j/ny; x=x0+(x1-x0)*u; y=y0+(y1-y0)*v; e=min(u*(x1-x0),(1-u)*(x1-x0),v*(y1-y0),(1-v)*(y1-y0)); w=min(1,e/(th*1.5)); r=math.sqrt(max(0,1-(1-w)**2)); nn=.75+.5*noise.noise(Vector((x*.9+sd,y*.9,z)))+.16*noise.noise(Vector((x*4+sd,y*4,0)))
            dx=0; dy=0
            if e<th*.2: 
                k=.35*noise.noise(Vector((x*2.2,y*2.2,sd)))*th; dy=(k-th*.12) if v<.5 else k; dx=k if .02<v<.98 else 0
            zz=(fn(x,y) if fn else z)+th*r*nn-(.02 if e<=0 else 0)-(sag*max(0,1-v*(y1-y0)/(th*1.2)) if sag else 0); zz=max(fn(x,y)-.04,zz-cut(x,y)) if cut else zz; SV.append((x+dx*.5,y+dy,zz))
    for j in range(ny):
        for i in range(nx): a=b+j*(nx+1)+i; SF.append((a,a+1,a+nx+2,a+nx+1))
# ---- 舞台の床（奥行きの向きの 板）
fl=Batch(); x=-HALF
while x<HALF-.02:
    w=min(ru(.42,.62),HALF-x); w=HALF-x if HALF-x-w<.25 else w; y0=-2.45+(ru(-.03,.03)); 
    fl.block((x+w/2,.75,-.085+ru(-.012,.004)),(w-.022,6.4+ru(-.05,.1),.17),ru(-.002,.002),max(.055,D),.008,.018,chip=.7,ry=ru(-.008,.008)); x+=w
fl.make('floor',FLOOR)
bm=Batch(); rd=Batch(); ir=Batch()
# 床の下：ふち桁と 根太の鼻
for yy,zz in((-2.18,-.36),(.6,-.36),(3.4,-.36)): bm.block((0,yy,zz),(HALF*2-.25,.34,.38),0,max(.07,D),.012,.03,chip=.4)
x=-HALF+.45
while x<HALF-.3: bm.block((x,.6,-.70),(.24,6.15,.28),0,max(.07,D),.01,.025,chip=.6); x+=1.14
bm.block((0,-1.95,-1.02),(HALF*2-1.6,.36,.38),0,max(.07,D),.012,.03,chip=.4); bm.block((0,2.6,-1.02),(HALF*2-1.6,.36,.38),0,.14,.012,.03,chip=.4)
# 懸け造り：たての柱と つらぬく ぬき
def post(b,x,y,z0,z1,r,mat=0):
    nu=max(12,int(2*math.pi*r/D*1.1)) if not GEO else 8; nv=max(3,int((z1-z0)/max(.08,D*1.6))) if not GEO else 1; n0=len(b.V); bid=random.random(); sd=ru(0,99)
    for k in range(nv+1):
        z=z0+(z1-z0)*k/nv
        for i in range(nu):
            a=2*math.pi*i/nu; ca,sa=math.cos(a),math.sin(a); R=r*(1+.035*noise.noise(Vector((ca*1.4+sd,sa*1.4,z*.6)))) ; ck=abs(noise.noise(Vector((ca*4+sd,sa*4,z*.12)))); R-=.022*max(0,1-ck*14) if not GEO else 0
            b.V.append((x+ca*R,y+sa*R,z)); b.id.append(bid); b.co.append((z,ca*r,sa*r))
    for k in range(nv):
        for i in range(nu): b.F.append((n0+k*nu+i,n0+k*nu+(i+1)%nu,n0+(k+1)*nu+(i+1)%nu,n0+(k+1)*nu+i))
    b.F.append(tuple(n0+nv*nu+i for i in range(nu))); b.F.append(tuple(n0+nu-1-i for i in range(nu)))
def rocktop(x): return -11.2+1.9*noise.noise(Vector((x*.42,3.3,0)))-abs(x)*.38
CX=[-5.1,-2.55,0,2.55,5.1]
for y in(-1.55,.7,2.7):
    for x in CX: post(bm,x,y,rocktop(x)-1.6,-1.2,.23)
for i,z in enumerate((-2.55,-4.45,-6.35,-8.25)):
    bm.block((0,-1.55,z),(11.9-(i==3)*.4,.17,.34),0,max(.07,D),.01,.02,chip=.4); bm.block((0,2.7,z),(11.9,.17,.34),0,.14,.01,.02,chip=.3)
    for x in CX: bm.block((x,.6,z+.36),(.16,5.2,.30),0,max(.08,D),.01,.02,chip=.4)
    cap(-5.9,5.9,-1.66,-1.44,z+.165,.10)
    for x in CX: cap(x-.09,x+.09,-2.02,-1.68,z+.50,.08)
def strut(b,p0,p1,s_,y):
    dx,dz=p1[0]-p0[0],p1[1]-p0[1]; L=math.hypot(dx,dz); b.block(((p0[0]+p1[0])/2,y,(p0[1]+p1[1])/2),(L,s_,s_*1.15),0,max(.07,D),.012,.03,chip=.5,ry=-math.atan2(dz,dx))
for sgn in(-1,1):
    for y in(-1.55,2.7): strut(bm,(sgn*8.6,-1.15),(sgn*5.15,-5.9),.27,y); strut(bm,(sgn*7.0,-1.15),(sgn*5.15,-3.7),.22,y)
for a,b_ in((0,1),(3,4)):  # すじかい
    strut(bm,(CX[a],-9.6),(CX[b_],-6.6),.15,-1.50); strut(bm,(CX[b_],-4.6),(CX[a],-2.7),.15,-1.50)
# ---- 門：2本の大柱と はり、その上の屋根
PX=4.35; PY=2.9
for sx in(-1,1):
    rd.block((sx*PX,PY,.13),(1.35,1.35,.30),0,D,.02,.05,chip=.7); post(rd,sx*PX,PY,.25,8.6,.40); post(rd,sx*PX,PY+1.75,0,8.4,.28); post(rd,sx*7.55,PY+.2,.1,5.3,.25)
    cap(sx*PX-.72,sx*PX+.72,PY-.72,PY+.72,.24,.16)
    ir.block((sx*PX,PY,.95),(.9,.9,.10),0,.06,.004,.02,chip=0); ir.block((sx*PX,PY,7.7),(.88,.88,.12),0,.06,.004,.02,chip=0)
    # ひじ木（はりを受ける 組みもの）
    for k,(w_,z_) in enumerate(((1.3,8.02),(1.9,8.36),(2.5,8.70))): rd.block((sx*PX,PY,z_),(w_,.34,.26),0,max(.05,D),.008,.03,chip=.2); rd.block((sx*PX,PY-.55-.28*k,z_),(.30,1.3+.55*k,.24),0,max(.05,D),.008,.03,chip=.2)
rd.block((0,PY,6.55+1.2),(11.4,.34,.50),0,max(.05,D),.01,.03,chip=.3); cap(-5.65,5.65,PY-.18,PY+.18,8.0,.12)
rd.block((0,PY,7.05),(8.6,.22,.34),0,max(.05,D),.01,.03,chip=.3)
rd.block((0,1.25,8.86),(10.6,.42,.46),0,max(.05,D),.01,.03,chip=.3); rd.block((0,PY,8.98),(11.6,.40,.36),0,max(.05,D),.01,.03,chip=.3)
for x in(-.32,.32): bm.block((x,2.0,8.52),(.2,2.6,.26),0,.06,.01,.02,chip=.2)
ir.block((0,1.25,8.55),(.5,.5,.12),0,.05,.004,.02,chip=0)
# 横の台と それを支える うで木
PLAT=[(-6.0,2.9,3.8),(6.0,2.9,3.8)]
def deck(cx,z,w):
    x=cx-w/2
    while x<cx+w/2-.02: ww=min(ru(.26,.38),cx+w/2-x); bm.block((x+ww/2,.2+ru(-.04,.04),z-.055+ru(-.006,.003)),(ww-.014,ru(2.3,2.5),.11),ru(-.006,.006),max(.05,D*.8),.006,.014,chip=.5); x+=ww
    for yy in(-.85,1.2): bm.block((cx,yy,z-.22),(w+.1,.2,.22),0,max(.06,D),.01,.02,chip=.3)
    for sx in(-1,1): bm.block((cx+sx*(w/2-.35),1.5,z-.43),(.24,3.6,.24),0,max(.06,D),.01,.03,chip=.4)
    cap(cx-w/2+.05,cx-w/2+1.0,.75,1.38,z-.01,.13); cap(cx+w/2-1.3,cx+w/2-.05,.6,1.38,z-.01,.15)
for p in PLAT: deck(*p)
for sx in(-1,1):
    rd.block((sx*6.0,PY+.2,5.05),(4.1,.24,.32),0,max(.05,D),.01,.03,chip=.3); cap(sx*6-2.05,sx*6+2.05,PY+.08,PY+.32,5.21,.12); rd.block((sx*6.0,PY+.2,2.55),(3.6,.2,.26),0,max(.05,D),.01,.03,chip=.3)
# 屋根：板ぶき＋厚い雪。のきが 反り上がる
RY0,RYM,RY1=.35,3.4,6.2; RW=7.1
def roofz(x,y): 
    k=abs(x)/RW; return 9.25+(1.95*max(0,(y-RY0)/(RYM-RY0))**1.22 if y<RYM else 1.95*max(0,(RY1-y)/(RY1-RYM))**1.22)+.62*k**3.2
def slid(x,y):
    # すべり落ちた所：のき側は 板が見え、雪は 舌のように 残る
    v=(y-RY0)/(RYM-RY0); e=v-(.30+.34*noise.noise(Vector((x*.55,1.7,0)))+.13*noise.noise(Vector((x*2.1,5,0)))+.05*noise.noise(Vector((x*7,9,0)))); pit=.10*max(0,noise.noise(Vector((x*.8,y*1.5,7))))
    return pit+(0 if e>.10 else .62*(1-max(0,e)/.10)**.6)
def roof():
    b=Batch(); n=8
    for r in range(n):
        y=RY0+(RYM-RY0)*(r+.5)/n; x=-RW-.0
        while x<RW-.02:
            w=min(ru(.24,.42),RW-x); xm=x+w/2; sl=math.atan2(roofz(xm,y+.1)-roofz(xm,y-.1),.2); tx=math.atan2(roofz(xm+.1,y)-roofz(xm-.1,y),.2)
            b.block((xm,y-.03+ru(-.02,.02),roofz(xm,y)+.02),(w-.012,.56,.075),0,max(.06,D),.006,.012,chip=.6,rx=sl,ry=-tx); x+=w
    # たる木（のきの下に ならぶ 角材）
    x=-RW+.2
    while x<RW-.1:
        y0,y1=RY0+.12,RYM; L=math.hypot(y1-y0,1.8); sl=math.atan2(roofz(x,1.4)-roofz(x,.6),.8); b.block((x,1.15,roofz(x,1.15)-.17),(.12,1.7,.15),0,max(.05,D),.006,.015,chip=.2,rx=sl); x+=.41
    b.make('roof',BEAM)
    cap(-RW+.01,RW-.01,RY0+.02,RYM+.2,9,.40,fn=lambda x,y:roofz(x,min(y,RYM))+.05,cut=slid)
    # むね
    bm.block((0,RYM+.1,11.42),(12.4,.5,.42),0,max(.06,D),.01,.04,chip=.3); cap(-6.25,6.25,RYM-.2,RYM+.4,11.62,.26)
    for sx in(-1,1): strut(rd,(sx*(RW+.02),9.75),(sx*(RW-.02),9.75),.2,2)
roof()
# 後ろの欄干と 手前の雪だまり
for sx in(-1,1):
    for x in(5.4,6.7,8.0,9.2): post(rd,sx*x,3.75,0,1.0,.085); cap(sx*x-.1,sx*x+.1,3.65,3.85,.99,.10,res=.05)
    rd.block((sx*7.3,3.75,.92),(4.1,.11,.13),0,.05,.006,.02,chip=.2); rd.block((sx*7.3,3.75,.5),(4.1,.08,.10),0,.05,.006,.02,chip=.2); cap(sx*7.3-2.0,sx*7.3+2.0,3.69,3.81,.97,.07,res=.05)
for x in(-3.0,-1.5,0,1.5,3.0): post(rd,x,3.75,0,1.0,.085); cap(x-.1,x+.1,3.65,3.85,.99,.10,res=.05)
rd.block((0,3.75,.92),(7.2,.11,.13),0,.05,.006,.02,chip=.2); rd.block((0,3.75,.5),(7.2,.08,.10),0,.05,.006,.02,chip=.2); cap(-3.6,3.6,3.69,3.81,.97,.07,res=.05)
for i in range(9): x=ru(-9,9); w=ru(.8,2.4); cap(max(-9.45,x-w),min(9.45,x+w),2.0+ru(0,.9),3.98,-.02,ru(.22,.5))
x=-HALF
while x<HALF-.3: w=min(ru(.7,2.6),HALF-x); (cap(x,x+w-.03,-2.52,-2.52+ru(.22,.5),-.012,ru(.06,.12),sag=.04) if random.random()<.72 else 0); x+=w+ru(0,.4)
cap(-9.3,9.3,-2.36,-2.02,-.18,.05)
# つらら
def ice():
    V=[];F=[];L=[]
    def one(x,y,z,l,r):
        L.append((x,y,z,l,r))
        n=len(V); nv=6; ns=7
        for k in range(nv+1):
            f=k/nv; rr=r*(1-f)**.8*(1+.18*math.sin(k*2.4+x*9))+.0015
            for i in range(ns): a=2*math.pi*i/ns; V.append((x+math.cos(a)*rr+.01*math.sin(f*3+x*5),y+math.sin(a)*rr,z-l*f))
        for k in range(nv):
            for i in range(ns): F.append((n+k*ns+i,n+(k+1)*ns+i,n+(k+1)*ns+(i+1)%ns,n+k*ns+(i+1)%ns))
    def row(x0,x1,y,zf,dens,lm):
        for _ in range(int((x1-x0)*dens)): 
            x=ru(x0,x1); c=.35+.65*max(0,noise.noise(Vector((x*1.3,y,1)))*2+.3); one(x,y+ru(-.02,.02),zf(x),ru(.10,lm)*c,ru(.012,.032)*(.6+c*.5))
    if not GEO: row(-HALF,HALF,-2.42,lambda x:-.15,9,.95); row(-7,7,RY0-.02,lambda x:roofz(x,RY0)+.0,8,.9); [row(cx-w/2,cx+w/2,-.95,lambda x:z-.30,7,.5) for cx,z,w in PLAT]; row(-5.8,5.8,-1.6,lambda x:-2.7,5,.4)
    if q=='ice': np.save(OUT+'/ice.npy',np.array(L)); print('つらら',len(L)); sys.exit()
    if GEO:  # 絵を貼る先：1本ずつの とがった立体。場所は Q=ice で 絵と同じ乱数から 書きだした表（板で すませると 後ろの柱と煙まで かくす）
        for x,y,z,l,r in np.load(OUT+'/ice.npy'):
            n=len(V); T=[(math.cos(a)*r,math.sin(a)*r) for a in (-math.pi/2,math.pi/6,math.pi*5/6)]
            for f,g in((-.03/l,1),(.5,.62)):
                for u,v in T: V.append((x+u*g+.01*math.sin(f*3+x*5),y+v*g,z-l*f))
            V.append((x+.01*math.sin(3+x*5),y,z-l)); F.extend([(n+i,n+3+i,n+3+(i+1)%3,n+(i+1)%3) for i in range(3)]+[(n+3+i,n+6,n+3+(i+1)%3) for i in range(3)])
    def im(t,b,o): t.set(b,'Base Color',(.80,.90,1.0)); t.set(b,'Roughness',.09); t.set(b,'Transmission Weight',.72); t.set(b,'IOR',1.31); t.set(b,'Subsurface Weight',.2)
    o=mesh_obj('ice',V,F,simple('ice',im))
    if GEO: o.data.normals_split_custom_set_from_vertices([(0,-1,0)]*len(V))  # ゲームは 向きに 3.5cm ふくらませる。細い物は 太らせず 手前へ
ice()
# つり灯籠：鉄わくと あたたかい紙
LAMPS=[(-7.55,2.35,4.55),(7.55,2.35,4.55),(-3.35,1.7,8.15),(3.35,1.7,8.15)]
def lamp(x,y,z):
    h=.62; w=.40
    for a in(-1,1):
        for b in(-1,1): ir.block((x+a*w/2,y+b*w/2,z-h/2),(.035,.035,h),0,.05,.001,.006,chip=0)
    for k in range(1,3): ir.block((x,y-w/2-.004,z-h*k/3),(w,.014,.016),0,.05,.0,.003,chip=0); ir.block((x-w/6+(k-1)*w/3,y-w/2-.004,z-h/2),(.014,.014,h),0,.05,0,.003,chip=0)
    ir.block((x,y,z+.02),(w+.22,w+.22,.05),0,.05,.002,.01,chip=0); ir.block((x,y,z+.09),(w*.6,w*.6,.10),0,.05,.002,.02,chip=0); ir.block((x,y,z-h-.02),(w+.10,w+.10,.05),0,.05,.002,.01,chip=0); ir.block((x,y,z+.30),(.03,.03,.40),0,.05,0,.005,chip=0)
    cap(x-.31,x+.31,y-.31,y+.31,z+.045,.10,res=.05)
    pa.block((x,y,z-h/2),(w-.05,w-.05,h-.05),0,.08,.002,.01,chip=0)
    if not GEO: l=bpy.data.lights.new('L','POINT'); l.energy=85; l.color=(1.0,.50,.19); l.shadow_soft_size=.22; o=bpy.data.objects.new('L',l); s.collection.objects.link(o); o.location=(x,y-.42,z-h/2-.05)
pa=Batch()
for L_ in LAMPS: lamp(*L_)
for sx in(-1,1): ir.block((sx*7.55,2.7,5.0),(.07,.95,.07),0,.05,0,.01,chip=0)
def pm(t,b,o):
    g=t.add('ShaderNodeNewGeometry').outputs['Position']; n=t.noise(g,14,8,.7); t.set(b,'Base Color',(.8,.6,.4)); t.set(b,'Emission Color',t.ramp(n,[(.3,(1.0,.36,.09)),(.7,(1.0,.58,.24))])); t.set(b,'Emission Strength',1.9)
pa.make('paper',simple('paper',pm))
fl=None; bm.make('beam',BEAM); rd.make('red',RED); ir.make('iron2',IRON); mesh_obj('snow',SV,SF,SNOW)
# 岩の頂
def peak():
    nu,nv=(min(620,int(150/D*.5)),min(460,int(130/D*.5))) if not GEO else (28,16); V=[];F=[]
    for j in range(nv):
        k=j/(nv-1)
        for i in range(nu):
            a=2*math.pi*i/nu; ca,sa=math.cos(a),math.sin(a)
            if k<.16: q0=k/.16; R=6.4*q0; x=ca*R; y=.6+sa*R*.62; z=rocktop(x)-.55*abs(sa)*q0
            else:
                q0=(k-.16)/.84; R=6.4+q0*8.0; x=ca*R; y=.6+sa*R*.62; z=rocktop(ca*6.4)-.55*abs(sa)-q0*17
            q3=Vector((ca*1.6,sa*1.6,z*.14)); f=min(1,k/.16)**2; r=1+f*(.30*noise.fractal(q3,1,2,4)-.12*max(0,1-abs(noise.noise(Vector((ca*4,sa*4,z*.22))))*8)); x*=r; y=.6+(y-.6)*r
            d=noise.fractal(Vector((x,y,z))*.8,.9,2,6)*.45; V.append((x+ca*d*f,y+sa*d*f,z+d*.7))
    for j in range(nv-1):
        for i in range(nu): F.append((j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu))
    o=mesh_obj('peak',V,F,M3); a=o.data.attributes.new('bid','FLOAT','POINT'); a.data.foreach_set('value',np.full(len(V),.5,'f'))
peak()
CAM=(0,-46,7); TGT=(0,0,-.6); FOV=36
if GEO:
    for o in s.objects: o.modifiers.clear()
    bpy.ops.object.select_all(action='DESELECT'); ms=[o for o in s.objects if o.type=='MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object; o.data.materials.clear(); [o.data.attributes.remove(o.data.attributes[n]) for n in('bid','pco') if n in o.data.attributes]
    bpy.ops.export_scene.gltf(filepath=OUT+'/stage2.glb',export_format='GLB',use_selection=True,export_normals=True,export_materials='NONE',export_draco_mesh_compression_enable=False); print('tris',sum(len(p.vertices)-2 for p in o.data.polygons))
else:
    w,h,spp={'lo':(1024,1024,24),'hi':(4096,4096,200),'crop':(4096,4096,48),'mid':(2560,2560,56)}[q]; setup(s,w,h,spp,True)
    if q=='hi': s.cycles.tile_size=2048
    if q=='crop': r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=[float(v) for v in os.environ.get('BOX','.13,.40,.42,.60').split(',')]
    camera(s,CAM,TGT,FOV); s.view_settings.exposure=float(os.environ.get('EXP','.6')); render(s,OUT+f'/stage2_{q}.png')
