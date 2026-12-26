"""武道場（朝の光が さしこむ 板の間）。部品と 焼きかたは alley.py・shrine.py と 同じ物を使う（カメラの数も同じ）。
  python dojo.py 素材(tex) 素材(al) 出力 [see|back|props|mask|env] 横 サンプル   環境変数 PH=模型 TM=写真 FONT=筆の字 PART=sky|fire
  素材：Poly Haven（CC0）、字：Yuji Boku（OFL）"""
import re,os
HERE=os.path.dirname(os.path.abspath(__file__));SRC=open(HERE+'/alley.py').read();SH=open(HERE+'/shrine.py').read()
exec(SRC[:SRC.index('# ───── 建物 ─────')])
PH,TM,FONT=os.environ['PH'],os.environ['TM'],os.environ['FONT'];P='props'
exec(SH[SH.index('def photo('):SH.index('pave=photo(')]);exec(SH[SH.index('def grid('):SH.index('FLOOR=grid(')]);exec(SH[SH.index('def load(n):'):SH.index("tr=load(")]);exec(SH[SH.index('def rope('):SH.index('torii(TX0')])
WY=5.2                                                                      # 奥の壁
def planks(name,f,sc,tint,rough,axis=0,w=.24,bump=.006,var=.35,box_=0,wear=.0):
    """板ばり：写真の木目 ＋ 板ごとの 色ちがいと すき間"""
    q=M(name);co=q.map(1/sc,rot=(0,0,0 if axis==0 else math.pi/2));sp=q.n('SeparateXYZ');q.set(sp,0,q.co);u=sp.outputs[1 if axis==0 else 0];k=q.math('DIVIDE',u,w);i=q.math('FLOOR',k);wn=q.n('TexWhiteNoise',noise_dimensions='1D');q.set(wn,'W',i);rv=wn.outputs[0]
    off=q.n('CombineXYZ');q.set(off,0 if axis==0 else 1,q.math('MULTIPLY',rv,7.3));va=q.n('VectorMath',operation='ADD');q.set(va,0,co);q.set(va,1,off.outputs[0]);c=q.img(f'{TM}/{f}_c.jpg',va.outputs[0]).outputs[0];r=q.img(f'{TM}/{f}_r.jpg',va.outputs[0],1).outputs[0];h=q.img(f'{TM}/{f}_h.jpg',va.outputs[0],1).outputs[0]
    fr=q.math('ABSOLUTE',q.math('SUBTRACT',q.math('FRACT',k),.5));gap=q.ramp(fr,.488,.497);c=q.mix(1,c,tint,'MULTIPLY');c=q.mix(1,c,q.mix(rv,(1-var,)*3,(1+var*.55,)*3),'MULTIPLY');big=q.noise(.7,dis=.5);c=q.mix(q.ramp(big,.45,.75,0,.30),c,(.05,.028,.014));c=q.mix(q.math('MULTIPLY',gap,.85),c,(.012,.007,.004))
    ro=q.math('MULTIPLY_ADD',r,.25,rough);ro=q.math('MULTIPLY_ADD',q.ramp(q.noise(1.6,dis=.8),.35,.7),.14,ro)
    if wear:c=q.mix(q.ramp(q.noise(.5,q.map(1,1.6,1)),.40,.66,0,wear),c,q.mix(1,c,(1.5,1.42,1.30),'MULTIPLY'))
    return q.fin(c,ro,q.bump(q.math('SUBTRACT',q.math('MULTIPLY',h,.4),q.math('MULTIPLY',gap,1.4)),.6,bump),0,**{'Coat Weight':.25,'Coat Roughness':.18} if wear else {})
flm=planks('flo','hinoki_planks',2.2,(.60,.40,.245),.22,0,.27,.004,.26,wear=.5);wain=planks('wai','hinoki_planks',1.6,(.42,.25,.14),.42,1,.20,.008,.3);ceil=planks('cei','hinoki_planks',2.4,(.17,.105,.065),.7,1,.30,.01,.3)
def wood(name,tint,rough=.5,f='hinoki_planks',sc=1.4,rot=(0,0,0)):
    q=M(name);co=q.map(1/sc,rot=rot);c=q.img(f'{TM}/{f}_c.jpg',co,box=1).outputs[0];c=q.mix(1,c,tint,'MULTIPLY');c=q.mix(q.ramp(q.noise(1.3,dis=.6),.4,.75,0,.5),c,tuple(x*.12 for x in tint));g=q.noise(1,q.map(34,34,1.4),det=5);return q.fin(c,q.math('MULTIPLY_ADD',g,.2,rough-.1),q.bump(g,.25,.004))
post=wood('pos',(.36,.21,.115),.42,rot=(0,math.pi/2,0));beam=wood('bea',(.22,.13,.075),.55);dark=wood('dar',(.13,.075,.045),.4);pale=wood('pal',(.98,.78,.52),.5);lac=simple('lac',(.018,.012,.012),.18,0,.2,4,.05);red=simple('red',(.40,.030,.018),.28,0,.25,5,.05);iron=simple('irn',(.05,.05,.055),.35,.9,.4,6,.2);gold=simple('gol',(.80,.52,.16),.28,1,.35,6,.1)
q=M('pla');n=q.noise(1.1,dis=.5);n2=q.noise(60,det=4);plast=q.fin(q.mix(q.ramp(n,.35,.75,0,.45),(.66,.56,.40),(.44,.35,.23)),.93,q.bump(q.math('ADD',n2,q.math('MULTIPLY',n,1.5)),.35,.006))
def paper(name,st):   # 障子紙：外の光が すける
    q=M(name);f=q.noise(1,q.map(9,9,40),det=6);d=q.n('BsdfDiffuse');q.set(d,0,(.86,.82,.74));t=q.n('BsdfTranslucent');q.set(t,0,q.mix(f,(.92,.86,.74),(.70,.63,.50)));m=q.n('MixShader');q.set(m,0,.62);q.t.links.new(d.outputs[0],m.inputs[1]);q.t.links.new(t.outputs[0],m.inputs[2]);q.t.links.new(m.outputs[0],q.o.inputs[0]);return q.m
shoji=paper('sho',0);straw=M('straw');straw=straw.fin(straw.mix(straw.noise(1,straw.map(40,40,40)),(.42,.29,.12),(.70,.54,.28)),.9,straw.bump(straw.noise(1,straw.map(70,70,12)),.6,.01));white=simple('whi',(.80,.78,.72),.9,0,.1);lanm=emit('lan',(1,.60,.28),4.2)
q=M('moss');n=q.noise(3,dis=.5);f=q.noise(70,det=3);moss=q.fin(q.mix(f,(.030,.060,.012),(.10,.16,.03)),1,q.bump(q.math('ADD',f,q.math('MULTIPLY',n,2)),1,.05))
# ───── 床・壁 ─────
FLOOR=grid(-14,14,-10,WY,0,flm,.25);sx=M.__new__(M);sx.m=flm;sx.t=flm.node_tree;sx.co=[n for n in sx.t.nodes if n.type=='TEX_COORD'][0].outputs['Object'];pud=sx.ramp(sx.noise(.8,sx.map(1,1.8,1)),.2,.8,.16,.30);damp=sx.ramp(sx.noise(.5),.1,.2,.9,1)
B0=1.95;B=[B0+2.75*k for k in range(5)]
for s in(-1,1):
    for x in B:box(s*x,WY,2.6,.24,.24,5.2,post,b=.02);box(s*x,WY-.15,.06,.32,.06,.12,iron,b=.01)
box(0,WY-.03,3.02,27,.20,.24,post,b=.02);box(0,WY-.05,4.55,27,.34,.40,beam,b=.05);box(0,WY-.14,3.20,27,.06,.10,post,b=.01)
for s in(-1,1):box(s*(B0+5.5+.0),WY+.12,3.80,11,.10,1.3,plast,b=0)
box(0,WY+.12,3.80,3.9,.10,1.3,plast,b=0);box(0,WY+.2,5.9,27,.1,2.4,plast,b=0)
for k in range(4):   # らんま（高い所の 格子窓）
    for s in(-1,1):
        cx=s*(B0+1.375+2.75*k);plane(cx,WY+.06,3.79,1.9,.62,shoji);box(cx,WY+.02,4.12,2.0,.09,.06,post,b=.005);box(cx,WY+.02,3.46,2.0,.09,.06,post,b=.005)
        for i in range(17):box(cx-.96+i*.12,WY+.01,3.79,.035,.05,.62,post,b=.003)
# 右：腰板の壁・名札・木刀かけ
for k in range(4):cx=B0+1.375+2.75*k;box(cx,WY+.08,2.0,2.55,.10,1.9,plast,b=0);box(cx,WY+.03,.54,2.55,.08,1.06,wain,b=0);box(cx,WY-.02,1.09,2.55,.12,.07,post,b=.01);box(cx,WY-.02,.05,2.55,.12,.10,post,b=.01)
def kanji(t,size,x,y,z,m,grp='back',vert=1,sp=1.0,rz=0):
    c=D.curves.new('k','FONT');c.font=D.fonts.load(FONT,check_existing=True);c.body='\n'.join(t) if vert else t;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.space_line=sp;c.resolution_u=5;c.extrude=.0008;o=link(D.objects.new('k',c),m,grp);o.location=(x,y,z);o.rotation_euler=(math.pi/2,0,rz);return o
ink=simple('ink',(.012,.011,.011),.6,0,0)
NM=['隼人','牙王','椿','豪山','渡津','玄斎','一心','不動','風早','岩戸','千鳥','朝霧','松風','鳴海','深山','白波','雷電','青葉']
for r in range(2):   # 門人の 木札
    for i in range(15):
        x=B0+.32+i*.152;z=2.62-r*.44;box(x,WY-.02,z,.125,.022,.38,pale,b=.004,rx=random.uniform(-.02,.02));kanji(NM[(i+r*7)%len(NM)],.098,x,WY-.034,z+.035,ink,sp=.92)
    box(B0+1.38,WY-.01,2.845-r*.44,2.4,.05,.03,dark,b=.004)
bk=simple('bok',(.30,.155,.075),.32,0,.3,5,.05)
def bokuto(x,y,z,L=1.02,rz=0,m=bk,g='back',tilt=0,cu=.035):
    pts=[(x+(t-.5)*L*math.cos(rz),y+(t-.5)*L*math.sin(rz),z+cu*(1-(2*t-1)**2)+(t-.5)*L*tilt) for t in np.linspace(0,1,9)];tube(pts,.0135,m,g,4);k=pts[2];box(k[0],k[1],k[2],.012,.075,.075,lac,g,.004,rz)
for i in range(5):bokuto(B0+4.13,WY-.12,1.42+i*.185,1.10)
for s in(-1,1):box(B0+4.13+s*.36,WY-.07,1.80,.06,.10,1.02,dark,b=.008);[box(B0+4.13+s*.36,WY-.14,1.385+i*.185,.05,.10,.022,dark,b=.004) for i in range(5)]
for i in range(6):   # たてかけた 竹刀・薙刀
    x=B0+5.85+i*.20;L=1.18 if i<4 else 2.25;o=tube([(x,WY-.32,.12),(x+.02,WY-.13,L)],.0145,pale if i<4 else bk,'back',4);(tube([(x,WY-.32,.12),(x+.005,WY-.27,.42)],.017,white,'back',4) if i<4 else 0);
    if i>=4:tube([(x+.02,WY-.13,L),(x+.03,WY-.13,L+.22),(x+.085,WY-.13,L+.42)],.010,iron,'back',3)
box(B0+6.35,WY-.16,1.02,1.35,.05,.06,dark,b=.008);box(B0+6.35,WY-.36,.09,1.35,.05,.14,dark,b=.008)
box(B0+9.6,WY-.02,2.0,1.1,.05,1.5,pale,b=.01);kanji('不動心',.40,B0+9.6,WY-.05,2.0,ink)
# まん中：床の間（かけじく・刀・花）と 神棚
box(0,WY+.55,.09,3.66,1.2,.18,dark,b=.015);box(0,WY+.0,.10,3.66,.14,.20,lac,b=.012);box(0,WY+1.1,1.6,3.66,.08,2.9,plast,b=0)
for s in(-1,1):box(s*1.86,WY+.55,1.6,.08,1.1,2.9,plast,b=0)
box(0,WY+.55,3.0,3.66,1.2,.06,ceil,b=0);box(0,WY+.02,2.80,3.66,.12,.16,post,b=.01)
q=M('kake');wv=q.noise(1,q.map(90,90,4),det=2);kake=q.fin(q.mix(wv,(.12,.15,.11),(.17,.20,.14)),.8);q=M('wasi');washi=q.fin(q.mix(q.noise(22,det=6),(.80,.75,.62),(.70,.63,.48)),.95)
plane(0,WY+1.045,1.66,.98,2.12,kake);plane(0,WY+1.040,1.66,.76,1.44,washi);box(0,WY+1.02,2.72,1.06,.03,.03,dark,b=.006)
o=tube([(-.57,WY+1.02,.60),(.57,WY+1.02,.60)],.024,lac,'back',6,0,0);tube([(-.22,WY+1.03,2.73),(0,WY+1.05,2.86),(.22,WY+1.03,2.73)],.004,lac,'back',2,0,0);kanji('不動',.60,0,WY+1.030,1.70,ink,sp=.96);box(.24,WY+1.034,1.08,.075,.004,.075,red,b=.0)
def lowobj(n,x,y,z,s,rz,g='back',X=None):
    ms=load(n);sc.view_layers[0].update()
    for o in ms:o.hide_render=False;o['g']=g;mw=o.matrix_world.copy();o.parent=None;o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(s,4)@(X or Matrix())@mw
from mathutils import Matrix
lowobj('katana_stand_01',.98,WY+.52,.18,1.9,0);lowobj('ceramic_vase_02',-1.05,WY+.55,.18,1.15,0)
for z in(.33,.50):lowobj('antique_katana_01',.98-.20,WY+.49,z,1.05,0,'back',Matrix.Rotation(math.pi/2,4,'Y'));q_=[(.815,.008),(1.0,.016),(1.18,.012),(1.36,-.004),(1.54,-.030)];tube([(x,WY+.49,z+h) for x,h in q_],.0205,lac,'back',6);lathe([(.024,0),(.024,.03)],gold,.812,WY+.49,z+.008,'back',20,(0,math.pi/2,0))
box(0,WY-.10,3.30,2.5,.42,.05,pale,b=.006)   # 神棚
for x in(-.0,):
    box(x,WY-.08,3.58,.62,.24,.42,pale,b=.006);box(x,WY-.215,3.56,.24,.02,.32,dark,b=.003)
    for s in(-1,1):box(x+s*.205,WY-.10,3.86,.47,.42,.03,pale,b=.004,rz=0).rotation_euler=(0,s*.50,0)
    tube([(x-.45,WY-.08,3.985),(x+.45,WY-.08,3.985)],.022,pale,'back',4,0,0)
for s in(-1,1):lathe([(.0,0),(.045,0),(.05,.05),(.03,.11),(.022,.16),(.028,.18)],white,s*.62,WY-.16,3.325,'back',24);[tube([(s*.62,WY-.16,3.49),(s*.62+random.uniform(-.06,.06),WY-.17,3.62),(s*.62+random.uniform(-.12,.12),WY-.18,3.74)],.010,moss,'back',2) for i in range(7)]
rope((-1.18,WY-.34,3.36),(1.18,WY-.34,3.36),.11,.055,straw)
# 左：開けはなした 障子と 縁側・庭
def panel(cx,y,w=1.36,h=2.84):
    plane(cx,y+.012,h*.5+.27,w-.1,h-.62,shoji)
    for s in(-1,1):box(cx+s*(w/2-.03),y,h/2+.04,.06,.045,h,post,b=.004)
    for z,t in((.08,.10),(.50,.05),(h+.0,.08)):box(cx,y,z,w,.045,t,post,b=.004)
    box(cx,y,.29,w-.1,.02,.40,wain,b=0)
    for i in range(1,4):box(cx-w/2+i*w/4,y-.008,h*.5+.27,.016,.022,h-.6,post,b=0)
    for i in range(1,9):box(cx,y-.008,.52+i*(h-.6)/9,w-.1,.022,.016,post,b=0)
for cx,y in((-B0-.80,WY+.03),(-B0-.95,WY-.035),(-B0-2.75-.75,WY+.03),(-B0-5.5-1.98,WY+.03),(-B0-5.5-1.80,WY-.035),(-B0-8.25-.7,WY+.03),(-B0-8.25-2.05,WY+.03)):panel(cx,y)
box(-8.2,WY-.0,.035,12.6,.16,.07,post,b=.008)
grid(-15,-1.6,WY+.08,WY+1.55,-.02,planks('eng','wood_floor_worn',2.0,(.75,.62,.48),.40,0,.16,.008,.3),.25);box(-8,WY+1.57,-.10,13,.05,.2,dark,b=.01)
for x in(-4.7,-7.45,-10.2):box(x,WY+1.50,1.4,.13,.13,3.0,post,b=.012)
box(-8.2,WY+1.5,2.80,13.5,.14,.16,post,b=.012);o=box(-8.2,WY+1.62,2.98,13.5,2.7,.07,ceil,b=0,rx=-.20)
for x in np.arange(-14,-1.7,.42):box(x,WY+1.62,2.90,.06,2.6,.08,post,b=.004,rx=-.20)
def hill(x0,x1,y0,y1,st=.18):
    nx,ny=int((x1-x0)/st),int((y1-y0)/st);v=[]
    for j in range(ny+1):
        for i in range(nx+1):x=x0+(x1-x0)*i/nx;y=y0+(y1-y0)*j/ny;v.append((x,y,-.45+.28*math.sin(x*.7+1)*math.sin(y*.55)+.06*math.sin(x*3.1)*math.sin(y*2.7)+max(0,y-13)*.12))
    return mesh('hill',v,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],moss,'back',1)
hill(-34,8,WY+1.6,40);tr=load('tree_small_02');[leafcol(m) for m in set(m for o in tr for m in o.data.materials if m and re.search('leav|leaf|twig',m.name))];H0=max(o.dimensions.z for o in tr)
GC=((.17,.30,.035),(.11,.22,.03),(.26,.36,.04),(.60,.10,.03))
for x,y,h,k in((-6.2,11.5,5.2,0),(-10.4,12.5,6.2,2),(-14.5,15,8,1),(-3.4,14.5,7,1),(-8.2,17.5,8.5,0),(-13,20,9.5,1),(-18,22,10,0),(-5,22,10,1),(-10.5,25,11,1),(-1,24,11,0),(-20,30,13,1),(-14,31,13,0),(-6,31,13,1),(-7.6,10.4,2.6,3)):put(tr,x,y,-.4,h/H0,random.uniform(0,6.28),GC[k])
put(tr,-1.05,WY+.52,.46,.62/H0,1.9,(.62,.10,.02))
for o in sc.objects:   # 朝日を さえぎらない（こもれ日は 1本だけ）
    if o.name.startswith('tree_small') and o.location.y>9 and not(-10.6<o.location.x<-10.2):o.visible_shadow=False
for i in range(26):put(tr,-26+i*1.25+random.uniform(-.4,.4),random.uniform(24,27),-.2,random.uniform(5,8)/H0,random.uniform(0,6.28),GC[i%3],'back');sc.objects[-1].visible_shadow=False
rk=load('rock_moss_set_01');sb=load('shrub_02');fe=load('fern_02');gr=load('grass_medium_01')
for i in range(20):put(rk,random.uniform(-13,-3),random.uniform(8.6,13),-.4,random.uniform(.5,1.15),random.uniform(0,6),pick=i)
for i in range(70):put(random.choice((sb,fe,gr,sb)),random.uniform(-19,-1.5),random.uniform(8.2,19),-.35,random.uniform(.8,1.7),random.uniform(0,6),pick=random.randrange(9))
STN=simple('stn',(.34,.33,.30),.9,0,.6,3,.8)
exec(SH[SH.index('def toro('):SH.index('toro(-5.0')].replace('stone','STN'));toro(-5.4,9.2,.86,'back')
# 屋根うら
for x in(-8.6,-4.7,4.7,8.6,0):
    tube([(x,-10,4.72),(x,-3,4.86),(x,WY,4.76)],.185,beam,'back',8);box(x,WY-2.2,5.65,.18,.18,1.5,beam,b=.02)
for y,z in((3.0,6.0),(.4,7.0)):tube([(-14,y,z),(14,y,z)],.12,beam,'back',6)
o=box(0,WY-4.4,7.45,28,11.5,.06,ceil,b=0,rx=-.42)
for x in np.arange(-13.6,13.8,.62):box(x,WY-4.4,7.36,.075,11.4,.11,beam,b=.006,rx=-.42)
# ───── 手前の小物（z -3.25 の 面） ─────
def taiko(x,y,z,R,L,rz):
    n=64;o=[];v=[(R*(.86+.20*(1-(2*t-1)**2)),(t-.5)*L) for t in np.linspace(0,1,17)];body=lathe(v,red,x,y,z,P,n,(math.pi/2,0,rz));q=M('kawa');rr=q.n('VectorMath',operation='LENGTH');q.set(rr,0,q.co);d=rr.outputs[1];kawa=q.fin(q.mix(q.ramp(d,R*.18,R*.62,.75,0),q.mix(q.noise(5),(.74,.62,.42),(.60,.47,.29)),(.33,.22,.12)),.62,q.bump(q.noise(30),.2,.003))
    M_=Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')
    for s in(-1,1):
        c=lathe([(0,0),(R*.5,0),(R*.855,-.003),(R*.885,-.02),(R*.90,-.06)],kawa,0,0,0,P,n,(0,0,0));c.matrix_world=M_@Matrix.Translation((0,s*L/2,0))@Matrix.Rotation(-s*math.pi/2,4,'X')
        for r_ in(0,1):
            for i in range(46):
                a=(i+r_*.5)/46*2*math.pi;ry=R*(.905+.018*r_);b=lathe([(.0,.012),(.010,.009),(.014,0)],iron,0,0,0,P,8);b.matrix_world=M_@Matrix.Translation((ry*math.cos(a),s*(L/2-.045-.045*r_),ry*math.sin(a)))@Vector((math.cos(a),0,math.sin(a))).to_track_quat('Z','Y').to_matrix().to_4x4()
    for s in(-1,1):   # 台
        for k in(-1,1):
            w=Vector((s*R*.74,k*L*.30,0));w.rotate(Matrix.Rotation(rz,3,'Z'));box(x+w.x,y+w.y,(z-R*.45)/2+.04,.09,.09,z-R*.45+.08,lac,P,.012,rz)
        w=Vector((0,s*L*.30,0));w.rotate(Matrix.Rotation(rz,3,'Z'));box(x+w.x,y+w.y,z-R*.98,R*1.62,.08,.10,lac,P,.012,rz);box(x+w.x,y+w.y,.06,R*1.9,.10,.12,lac,P,.015,rz)
taiko(6.35,3.5,1.28,.66,.92,.38)
for i,s in enumerate((-1,1)):tube([(5.35+i*.07,3.18,.02),(5.62+i*.05,3.02,.03)],.017,pale,P,4,0,0)
def andon(x,y):
    s=.17
    for a in(-1,1):
        for b in(-1,1):box(x+a*s,y+b*s,.42,.028,.028,.84,lac,P,.004)
    for z in(.20,.80):
        for a in(-1,1):box(x,y+a*s,z,s*2,.024,.024,lac,P,.003);box(x+a*s,y,z,.024,s*2,.024,lac,P,.003)
    lp=M('lan2');e=lp.n('Emission');lp.set(e,0,lp.mix(lp.ramp(lp.n('SeparateXYZ').outputs[2],0,1),(1,.62,.30),(1,.62,.30)));lp.set(e,1,3.6);lp.t.links.new(e.outputs[0],lp.o.inputs[0])
    for a in(-1,1):plane(x,y+a*(s-.012),.50,s*2-.03,.58,lp.m,P);plane(x+a*(s-.012),y,.50,s*2-.03,.58,lp.m,P,math.pi/2)
    for z in(.40,.60):box(x,y-s,z,s*2,.012,.012,lac,P,0)
    box(x,y,.03,.44,.44,.06,lac,P,.008)
andon(-2.55,3.55);andon(2.55,3.55)
# 巻きわら（突きの 稽古台）
box(-6.7,3.45,.72,.16,.07,1.44,pale,P,.012);[tube([(-6.7+.115*math.cos(t/40*2*math.pi),3.45+.075*math.sin(t/40*2*math.pi),1.12+k*.026) for t in range(41)],.0145,straw,P,3) for k in range(11)];box(-6.7,3.45,.05,.62,.42,.10,dark,P,.012)
# ───── 光：庭の 左おくから 朝日 ─────
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new
tc=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(float(os.environ.get('SKYROT','40'))));env=N('ShaderNodeTexEnvironment');env.image=D.images.load(f'{TM}/sky.hdr');bg=N('ShaderNodeBackground');bg.inputs[1].default_value=float(os.environ.get('SKY','.75'));ow=N('ShaderNodeOutputWorld');L(tc.outputs['Generated'],mp.inputs[0]);L(mp.outputs[0],env.inputs[0]);L(env.outputs[0],bg.inputs[0]);L(bg.outputs[0],ow.inputs[0])
exec(SRC[SRC.index('def light('):SRC.index("light('SUN'")])
light('SUN',(-10.5,16,6.0),(0,0,0),float(os.environ.get('SUN','17')),(1,.80,.56),.010)
light('AREA',(-4,-8.5,5.2),(0,3.5,1.2),420,(1,.90,.78),4.0);light('AREA',(6,-7,4.8),(3,4.5,1.6),150,(.74,.85,1),3.5)
light('POINT',(-2.55,3.2,.6),(0,0,0),16,(1,.56,.24),.12,'fire');light('POINT',(2.55,3.2,.6),(0,0,0),16,(1,.56,.24),.12,'fire');light('POINT',(0,WY+.5,2.5),(0,0,0),12,(1,.62,.30),.08,'fire')
TAIL=SRC[SRC.index('# ───── 焼く ─────'):]
if os.environ.get('BX'):TAIL=TAIL.replace('r.filepath=OUT;','r.use_border=r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=map(float,os.environ["BX"].split(","));r.filepath=OUT;')
exec(TAIL)
