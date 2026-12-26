"""山の神社（紅葉）。部品と 焼きかたは alley.py と同じ物を使う（カメラの数も同じ）。
  python shrine.py 素材(tex) 素材(ph：Poly Haven の模型) 出力 [see|back|props|mask|env] 横 サンプル   環境変数 PH=模型 TM=写真 PART=sky|fire
  素材：Poly Haven（CC0）"""
import re,os
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'alley.py')).read()
exec(SRC[:SRC.index('# ───── 建物 ─────')])
PH,TM=os.environ['PH'],os.environ['TM'];P='props'
def photo(name,f,sc,box_=0,tint=(1,1,1),dark=.35,bump=.02,rough=1,moss=0,rot=(0,0,0),damp=0):
    """写真の素材：色・でこぼこ・あらさ ＋ 大きな むら ＋ こけ"""
    q=M(name);co=q.map(1/sc,rot=rot);i=lambda k,nc:q.img(f'{TM}/{f}_{k}.jpg',co,nc,box=box_).outputs[0];c=q.mix(1,i('c',0),tint,'MULTIPLY');v=q.noise(.45,dis=.5);v2=q.noise(2.7,dis=.4);c=q.mix(q.ramp(v2,.35,.75,0,dark),c,(.03,.026,.02))
    if moss:g=q.ramp(q.math('MULTIPLY_ADD',q.noise(7),.35,v),.86-moss*.4,.98-moss*.4,0,.85);c=q.mix(g,c,q.mix(q.noise(60,det=3),(.035,.06,.012),(.10,.13,.03)))
    h=i('h',1);return q.fin(c,q.math('MULTIPLY',i('r',1),rough),q.bump(h,.9,bump))
def toon(name,col,sc=2,rough=.45,wear=.25):   # 朱ぬりの 木
    q=M(name);n=q.noise(sc,dis=.8);g=q.noise(1,q.map(30,30,1.2),det=5);c=q.mix(q.ramp(n,.4,.7,0,.5),col,tuple(x*.45 for x in col));k=q.ramp(q.math('MULTIPLY_ADD',g,.35,q.noise(1.4,dis=1.4,det=12,ro=.7)),.80-wear*.3,.86-wear*.3);c=q.mix(k,c,(.10,.065,.04));return q.fin(c,q.mix(k,(rough,)*3,(.85,)*3),q.bump(q.math('ADD',q.math('MULTIPLY',g,.3),q.math('MULTIPLY',k,-.6)),.4,.006))
pave=photo('pave','rectangular_paving',2.6,tint=(1.25,1.2,1.12),dark=.45,bump=.03,moss=.42);gravel=photo('grv','gravel_floor_02',2.2,tint=(.95,.92,.88),dark=.25,moss=.15);swall=photo('sw','japanese_stone_wall',2.4,1,moss=.55,bump=.05);stone=photo('st_','rock_pitted_mossy',1.1,1,tint=(.95,.96,.98),dark=.3,bump=.012,moss=.3);step=photo('stp','stone_tiles_02',1.8,1,tint=(1.9,1.85,1.75),dark=.2,moss=.25);cedar=photo('ced','japanese_cedar_planks',1.6,1,tint=(.55,.42,.34),dark=.5);dwood=photo('dw','dark_wood',1.5,1,tint=(.55,.42,.36));tile=photo('til','grey_roof_tiles',2.2,0,tint=(.55,.58,.62),dark=.35,bump=.05,moss=.25);bark=photo('brk','japanese_cedar_bark',1.8,1,bump=.05,moss=.3);ground=photo('gnd','forest_leaves_02',2.2,tint=(1.25,.85,.6),bump=.04)
red=toon('red',(.52,.045,.016));blk=simple('blk',(.02,.019,.02),.5,0,.4);gold=simple('gold',(.80,.52,.16),.28,1,.35,6,.1);white=simple('whi',(.72,.70,.64),.85,0,.3);straw=M('straw');straw=straw.fin(straw.mix(straw.noise(1,straw.map(40,40,40)),(.42,.29,.12),(.70,.54,.28)),.9,straw.bump(straw.noise(1,straw.map(70,70,12)),.6,.01));lanm=emit('lan',(1,.60,.26),5.0)
# ───── 地面 ─────
def grid(x0,x1,y0,y1,z,m,st=.12,amp=0):
    nx,ny=int((x1-x0)/st),int((y1-y0)/st);v=[(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny,z+amp*(math.sin(i*st*1.7+j*st)*.5+math.sin(j*st*2.3-i*st*.6)*.5)) for j in range(ny+1) for i in range(nx+1)];return mesh('g',v,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],m,'back',1)
FLOOR=grid(-14,14,-8,2.75,0,pave);grid(-14,14,2.75,9.2,-.03,gravel,.12,.012);grid(-.9,2.1,2.75,9.2,.012,pave)
for x in(-.98,2.18):box(x,6,.03,.16,6.5,.10,stone,b=.02)
box(0,2.83,.02,28,.18,.10,stone,b=.02)
flm=pave;q=M.__new__(M);q.m=pave;q.t=pave.node_tree;q.co=[n for n in q.t.nodes if n.type=='TEX_COORD'][0].outputs['Object'];pud=q.ramp(q.noise(.55,q.map(1,2.0,1,loc=(3,1,0)),det=4,dis=.5),.60,.66,0,.55);damp=q.ramp(q.noise(.8,det=6),.45,.7,0,.6)
# ───── 石の台・石段・鳥居 ─────
TX0=.6
for k in range(11):box(TX0,9.35+k*.42+2.5,(k+1)*.085,3.7,5.0,(k+1)*.17,step,b=.025),box(TX0,9.13+k*.42,(k+1)*.17-.022,3.74,.10,.05,stone,b=.015)
for s in(-1,1):box(TX0+s*2.05,11.3,1.0,.42,4.6,2.0,stone,b=.05,rx=0)
for x0,x1 in((-14,-1.45),(2.65,14)):
    w_=x1-x0;box((x0+x1)/2,9.6,.95,w_,.7,1.9,swall,b=.06);box((x0+x1)/2,9.45,1.95,w_,1.0,.16,stone,b=.04)
grid(-16,16,9.6,30,1.9,ground,.3,.12)
def torii(x,y,z,s,g='back'):
    H=4.4*s;W=3.1*s
    for k in(-1,1):
        o=lathe([(.23*s,0),(.21*s,H*.5),(.185*s,H)],red,x+k*W/2,y,z,g,40,(0,-k*.035,0));lathe([(.31*s,0),(.31*s,.42*s),(.27*s,.50*s),(.22*s,.5*s)],blk,x+k*W/2,y,z,g,40)
    box(x,y,z+H*.80,W*1.28,.15*s,.27*s,red,g,.012);box(x,y,z+H*.895,.30*s,.13*s,.55*s,red,g,.01)
    n=24;L_=W*1.72
    for yy,h0,hh,m,dd in((0,H*.985,.24*s,red,.34*s),(0,H*.985+.24*s,.16*s,blk,.46*s)):
        v=[];f=[]
        for i in range(n+1):
            u=i/n*2-1;c=.30*s*abs(u)**2.6;xx=x+u*L_/2*(1+.03*(m is blk))
            for a,b in((-1,0),(1,0),(1,1),(-1,1)):v.append((xx+(.06*s*u*b),y+a*dd/2,z+h0+c+b*hh))
        for i in range(n):
            for j in range(4):a,b=i*4+j,i*4+(j+1)%4;f.append((a,b,b+4,a+4))
        f+=[(3,2,1,0),(n*4,n*4+1,n*4+2,n*4+3)];mesh('kasa',v,f,m,g,0)
    box(x,y-.10*s,z+H*.895,.44*s,.05*s,.66*s,blk,g,.01);box(x,y-.13*s,z+H*.895,.34*s,.03*s,.55*s,gold,g,.006)
def rope(a,b,sag,r,m,g='back',tw=26):   # しめなわ：3本より
    a,b=Vector(a),Vector(b);n=150
    for k in range(3):
        pts=[]
        for i in range(n+1):t=i/n;R=r*(.55+.75*math.sin(math.pi*t));c=a.lerp(b,t)-Vector((0,0,sag*4*t*(1-t)));w=t*tw*2+k*2.094;pts.append((c.x,c.y+math.cos(w)*R*.55,c.z+math.sin(w)*R*.55))
        o=tube(pts,r*.62,m,g,4)
    for t in(.2,.4,.6,.8):   # 紙垂（しで）
        c=a.lerp(b,t)-Vector((0,0,sag*4*t*(1-t)+r*.7));x,y,z=c;s=r*1.5
        for j,(dx,dz) in enumerate(((0,0),(.55,-1.0),(0,-2.0),(.55,-3.0))):mesh('sd',[(x+dx*s-s*.5,y-.02-.004*j,z+dz*s),(x+dx*s+s*.5,y-.02-.004*j,z+dz*s-.25*s),(x+dx*s+s*.5,y-.02-.004*j,z+dz*s-1.25*s),(x+dx*s-s*.5,y-.02-.004*j,z+dz*s-1.0*s)],[(0,1,2,3)],white,g)
torii(TX0,8.3,0,1.12);rope((TX0-1.75,8.12,3.50),(TX0+1.75,8.12,3.50),.22,.10,straw)
for i,(y,z,s) in enumerate(((14.4,2.0,.92),(17.2,2.5,.92),(20.2,3.0,.92),(23.4,3.6,.92))):torii(TX0+.12*i,y,z,s)
for k in range(8):box(TX0,15+k*1.5,1.98+k*.2,3.2,1.5,.2,step,b=.02)
# ───── 拝殿（左） ─────
HX0,HX1,HY=-12.6,-3.35,6.6
box((HX0+HX1)/2,HY+2.2,.28,HX1-HX0+.5,5.4,.56,swall,b=.04);box((HX0+HX1)/2,HY+1.9,.98,HX1-HX0+.2,5.0,.12,cedar,b=.015)
for x in np.arange(HX1-.05,HX0,-1.72):
    lathe([(.13,0),(.13,3.15)],red,x,HY-.35,1.02,'back',24);box(x,HY-.35,.80,.2,.2,.55,stone,b=.02);lathe([(.12,0),(.12,3.15)],red,x,HY+1.0,1.02,'back',24)
    for dz,wd in((3.78,.62),(3.94,.95)):box(x,HY-.35,dz,wd,.2,.13,red,b=.015);box(x,HY-.35,dz+.02,.2,wd,.13,red,b=.015)
    box(x,HY-.47,3.35,.26,.04,.05,gold,b=.004)
    if x-1.72>HX0-.5:
        cx=x-.86;box(cx,HY+1.02,1.35,1.5,.06,.62,cedar,b=.01);plane(cx,HY+1.06,2.55,1.5,1.85,lanm)
        for i in range(9):box(cx-.75+i*.1875,HY+1.0,2.55,.026,.05,1.85,dwood,b=0)
        for i in range(8):box(cx,HY+1.0,1.66+i*.262,1.5,.05,.026,dwood,b=0)
        for zz in(1.45,1.80):box(cx,HY-.45,zz,1.6,.05,.07,red,b=.008)
for zz,hh in((3.62,.26),(4.08,.20)):box((HX0+HX1)/2,HY-.35,zz,HX1-HX0+.6,.2,hh,red,b=.02);box((HX0+HX1)/2,HY+1.0,zz,HX1-HX0+.4,.2,hh,red,b=.02)
box(HX1,HY+2.4,2.5,.1,3.0,3.0,white,b=.01);box(HX1+.03,HY+2.4,2.5,.12,.16,3.1,red,b=.01)
for x in np.arange(HX1+.75,HX0,-.24):box(x,HY-.95,4.34,.085,2.2,.10,red,b=.006,rx=.30);box(x,HY-2.02,4.02,.09,.02,.105,gold,b=0)
# 反った 瓦の屋根
n,mm=60,34;v=[];U=[]
rx0,rx1=HX0-1,HX1+1.45
for j in range(mm+1):
    t=j/mm;yy=HY-2.15+t*4.6;zz=4.12+2.9*(t*.62+.38*t*t)
    for i in range(n+1):
        u=i/n;xx=rx0+(rx1-rx0)*u;up_=.55*max(0,(u-.72)/.28)**2.2*(1-t)+.10*t;v.append((xx,yy-.25*max(0,(u-.72)/.28)**2*(1-t),zz+up_));U.append((u*(rx1-rx0)/2.0,t*2.75))
q=M('til2');uv=q.n('TexCoord').outputs['UV'];a_=q.img(f'{TM}/grey_roof_tiles_c.jpg',uv).outputs[0];h_=q.img(f'{TM}/grey_roof_tiles_h.jpg',uv,1).outputs[0];ns=q.noise(1.2,dis=.6);til2=q.fin(q.mix(q.ramp(ns,.55,.75,0,.5),q.mix(1,a_,(.62,.66,.72),'MULTIPLY'),(.05,.075,.02)),.62,q.bump(h_,1,.06))
R_=mesh('roof',v,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(mm) for i in range(n)],til2,'back',1,U);R_.modifiers.new('s','SOLIDIFY').thickness=.14
edge=[v[i] for i in range(0,n+1,3)];tube([(a,b-.02,c-.05) for a,b,c in edge],.075,blk);tube([(a,b,c+.06) for a,b,c in(v[j*(n+1)+n] for j in range(0,mm+1,3))],.10,blk);box((rx0+rx1)/2,HY+2.5,7.25,rx1-rx0,.5,.6,blk,b=.06)
rope((-9.6,HY-.62,3.42),(-4.95,HY-.62,3.42),.20,.13,straw)
for x in(-6.8,-5.1):   # 軒の つりとうろう
    lathe([(.0,0),(.13,.0),(.15,.03),(.13,.05)],gold,x,HY-1.5,3.10,'back',6);lathe([(.115,.05),(.115,.36)],lanm,x,HY-1.5,3.10,'back',6);lathe([(.24,.36),(.05,.50),(.03,.56),(0,.58)],gold,x,HY-1.5,3.10,'back',6);tube([(x,HY-1.5,3.66),(x,HY-1.5,4.2)],.008,blk,smooth=0)
# ───── 石どうろう ─────
def toro(x,y,s,g):
    a=lambda p,n=6,m=stone,z=0:lathe([(r*s,h*s) for r,h in p],m,x,y,z*s,g,n,(0,0,.52),0)
    a([(0,0),(.40,0),(.40,.14),(.30,.20),(.30,.26),(0,.26)]);a([(.145,.26),(.125,.62),(.155,.66),(.155,.72),(.125,.76),(.145,1.12)],24);a([(.15,1.12),(.34,1.22),(.36,1.32),(.24,1.34),(0,1.34)])
    a([(.205,1.34),(.205,1.70)],6,lanm);
    for k in range(6):an=.52+k*math.pi/3;box(x+.215*s*math.cos(an),y+.215*s*math.sin(an),1.52*s,.07*s,.07*s,.38*s,stone,g,.006,an)
    a([(.0,1.69),(.30,1.69),(.52,1.72),(.54,1.79),(.30,1.93),(.13,2.03),(0,2.05)]);a([(0,2.03),(.10,2.05),(.13,2.13),(.085,2.24),(0,2.31)],20)
toro(-5.0,3.25,.98,P);toro(5.35,3.25,.98,P)
for x,y in((-1.65,7.2),(3.0,7.2),(5.4,8.2),(8.2,8.2)):toro(x,y,.90,'back')
# ───── 御神木・木・岩 ─────
def trunk(x,y,r,h,g='back'):
    v=[];f=[];n=72;k=60
    for j in range(k+1):
        t=j/k;z=h*t
        for i in range(n):
            a=i/n*2*math.pi;rr=r*(1+.75*math.exp(-t*h*1.5)*(1+.35*math.sin(a*5+1)))*(1-.22*t)*(1+.05*math.sin(a*9+t*4)+.03*math.sin(a*17-t*9));v.append((x+rr*math.cos(a)+.12*math.sin(t*2.4),y+rr*math.sin(a),z))
        if j<k:f+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    return mesh('trunk',v,f,bark,g,1)
trunk(6.9,6.2,.72,12)
for k in range(5):   # 御神木に まいた しめなわ
    pass
pts=lambda k:[(6.98+(.80+.03*math.cos(i*.9+k*2.1))*math.cos(i/60*2*math.pi),6.2+(.80+.03*math.cos(i*.9+k*2.1))*math.sin(i/60*2*math.pi),1.75+.07*math.sin(i*.9+k*2.094)-.06*math.sin(i/60*2*math.pi)) for i in range(61)]
for k in range(3):tube(pts(k),.062,straw,'back',4)
for dx in(-.5,-.17,.17,.5):
    x,y,z=6.98+dx,6.2-math.sqrt(.92**2-dx*dx)-.03,1.66;s=.13
    for j,(ex,ez) in enumerate(((0,0),(.55,-1.0),(0,-2.0),(.55,-3.0))):mesh('sd',[(x+ex*s-s*.5,y-.004*j,z+ez*s),(x+ex*s+s*.5,y-.004*j,z+ez*s-.25*s),(x+ex*s+s*.5,y-.004*j,z+ez*s-1.25*s),(x+ex*s-s*.5,y-.004*j,z+ez*s-s)],[(0,1,2,3)],white)
def load(n):
    old=set(sc.objects);bpy.ops.import_scene.gltf(filepath=f'{PH}/{n}/{n}.gltf');new=[o for o in sc.objects if o not in old];ms=[o for o in new if o.type=='MESH']
    for o in ms:o['g']='back';o.hide_render=True
    return ms
def leafcol(m):   # 葉の色は 木（物体）ごとの色で そめる。形は 1つだけ持って 使い回す（メモリーのため）
    t=m.node_tree;b=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0];k=b.inputs['Base Color'];fr=k.links[0].from_socket;bw=t.nodes.new('ShaderNodeRGBToBW');t.links.new(fr,bw.inputs[0]);mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.02;mr.inputs[2].default_value=.30;mr.inputs[3].default_value=.25;t.links.new(bw.outputs[0],mr.inputs[0]);oi=t.nodes.new('ShaderNodeObjectInfo');r=t.nodes.new('ShaderNodeVectorMath');r.operation='SCALE';t.links.new(oi.outputs['Color'],r.inputs[0]);t.links.new(mr.outputs[0],r.inputs['Scale']);t.links.new(r.outputs[0],k)
def put(ms,x,y,z,s,rz,mats=None,g='back',pick=None):
    for o in ms if pick is None else [ms[pick%len(ms)]]:
        c=o.copy();sc.collection.objects.link(c);c['g']=g;c.hide_render=False;c.parent=None;off=o.matrix_world.translation if pick is None else Vector((0,0,0));c.location=(x,y,z);c.rotation_mode='XYZ';c.rotation_euler=(o.matrix_world.to_euler().x,0,rz);c.scale=[s*q for q in o.matrix_world.to_scale()]
        if mats:c.color=(*mats,1)
tr=load('tree_small_02');print([ (o.name,[m.name for m in o.data.materials],tuple(round(q,1) for q in o.dimensions)) for o in tr])
lf=[m for o in tr for m in o.data.materials if m and re.search('leav|leaf|twig',m.name)]
H0=max(o.dimensions.z for o in tr)
TC={'r':(.62,.050,.018),'o':(.80,.20,.025),'y':(.82,.46,.05),'d':(.36,.028,.020),'g':(.14,.19,.035)};[leafcol(m) for m in set(lf)];LM=TC;print('面',sum(len(o.data.polygons) for o in tr))
for x,y,z,h,k in((4.6,10.6,1.9,6.2,'r'),(9.6,10.2,1.9,7.2,'o'),(-2.6,12.0,1.9,6.5,'o'),(3.6,14.5,2.2,7.5,'y'),(-3.6,15.5,2.4,8.5,'r'),(7.0,14.8,2.2,8.6,'d'),(11.5,14,2.2,8.5,'y'),(-6.5,17,2.6,10,'y'),(-10,17.5,2.6,10,'r'),(5.2,19.5,3.0,9.5,'o'),(-2.4,20.5,3.4,9,'g'),(9.6,20.5,3.0,10.5,'r'),(14,18.5,2.6,10.5,'o'),(-13.5,18,2.6,10.5,'g'),(3.8,25,4.0,10,'r'),(-4.8,25,4.0,11,'o')):put(tr,x,y,z,h/H0,random.uniform(0,6.28),LM[k])
for x,y,z,h in((-9.5,-8.5,0,9),(-6.5,-11,0,10),(-13,-6,0,10)):put(tr,x,y,z,h/H0,x,LM['r'])
rk=load('rock_moss_set_01');sh=load('shrub_02');fe=load('fern_02');gr=load('grass_medium_01')
for i in range(16):
    x=random.choice((random.uniform(3.4,12),random.uniform(-2.9,-1.5)));put(rk,x,9.0+random.uniform(-.15,.1),0,random.uniform(.5,1.0),random.uniform(0,6),pick=i)
for i in range(34):x=random.uniform(2.9,13) if i%4 else random.uniform(-3,-1.6);put(random.choice((sh,fe,gr)),x,9.7+random.uniform(0,1.4),2.0,random.uniform(.8,1.5),random.uniform(0,6),pick=random.randrange(9))
for i in range(10):put(random.choice((fe,gr)),random.uniform(4.6,9.2),5.2+random.uniform(-.6,.4),0,random.uniform(.7,1.2),random.uniform(0,6),pick=random.randrange(9))
for x,y,s in((5.9,4.2,.9),(6.6,3.8,.6),(-5.9,4.0,.7)):put(rk,x,y,-.02,s*1.2,x,pick=int(s*10),g='back')
# 山：遠くの 尾根（木の つぶつぶと 紅葉の まだら）
def mtm(k,c):
    q=M(f'mt{k}');n=q.noise([1.1,.8,.55][k],det=5,ro=.75);a=q.noise([.22,.13,.07][k],dis=.6);col=q.mix(q.ramp(a,.42,.62),c,(.30-.07*k,.12+.01*k,.05+.05*k));return q.fin(q.mix(q.ramp(n,.35,.65),tuple(x*.35 for x in c),col),1)
for k,(y,h,c) in enumerate(((60,13,(.16,.13,.10)),(95,25,(.13,.15,.17)),(150,44,(.14,.18,.23)))):
    v=[];n=240
    for i in range(n+1):x=(i/n-.5)*y*2.4;hh=h*(.50+.25*math.sin(x/y*5+k*2)+.12*math.sin(x/y*13+k)+.05*math.sin(x/y*37)+.025*math.sin(x/y*90+k)+.02*random.random());v+=[(x,y,-2),(x,y+h*.4,hh)]
    mesh('mt',v,[(i*2,i*2+2,i*2+3,i*2+1) for i in range(n)],mtm(k,c))
# 落ち葉（床・石段・小物の足もと）
def leaves(n,fn,g='back'):
    for key in'royd':
        v=[];f=[];lm_=simple('fl'+key,TC[key],.7,0,.3,9)
        for i in range(n):
            x,y,z=fn();s=random.uniform(.028,.055);a=random.uniform(0,6.28);b=len(v);tl=random.uniform(-.35,.35)
            for j in range(10):r=s*(1 if j%2==0 else .42)*(1.15 if j==0 else 1);w=a+j*math.pi/5;v.append((x+r*math.cos(w),y+r*math.sin(w),z+.006+abs(math.sin(w-a)*r*tl)))
            f.append(tuple(range(b,b+10)))
        mesh('lv'+key,v,f,lm_,g)
def spot():
    while 1:
        x,y=random.uniform(-10,10),random.uniform(-7,2.7);k=math.exp(-((y-2.4)/1.0)**2)+math.exp(-((y+4)/2.0)**2)*.5+.10+.5*math.exp(-((x-5.5)/2)**2)+.3*math.exp(-((x+6)/2)**2)
        if random.random()<k*.8:return x,y,0
leaves(210,spot);leaves(420,lambda:(random.uniform(-10,11),random.uniform(2.8,9),-.02));leaves(160,lambda:(random.uniform(-1.2,2.4),9.2+(j:=random.randrange(11))*.42+random.uniform(-.1,.15),.20+j*.18));leaves(120,lambda:(random.uniform(2.7,12),random.uniform(9.0,9.9),2.03))
# ───── 光 ─────
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new
tc=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,math.radians(float(os.environ.get('SKYROT','40'))));env=N('ShaderNodeTexEnvironment');env.image=D.images.load(f'{TM}/sky.hdr');bg=N('ShaderNodeBackground');bg.inputs[1].default_value=float(os.environ.get('SKY','.55'));ow=N('ShaderNodeOutputWorld');L(tc.outputs['Generated'],mp.inputs[0]);L(mp.outputs[0],env.inputs[0]);L(env.outputs[0],bg.inputs[0]);L(bg.outputs[0],ow.inputs[0])
exec(SRC[SRC.index('def light('):SRC.index("light('SUN'")])
light('SUN',(-7,-6.5,6.6),(0,0,0),7.5,(1,.78,.52),.012)
light('SUN',(9,30,13),(0,0,0),5,(1,.66,.38),.03)
fire=light('POINT',(-5.1,5.0,3.2),(0,0,0),30,(1,.55,.22),.2,'fire');light('POINT',(-5.0,2.9,1.5),(0,0,0),7,(1,.5,.2),.1,'fire');light('POINT',(5.35,2.9,1.5),(0,0,0),7,(1,.5,.2),.1,'fire')
exec(SRC[SRC.index('# ───── 焼く ─────'):])
