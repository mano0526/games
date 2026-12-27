# 石の建物：廃墟（あたたかい 砂岩）と 神殿（白い 大理石）。石は 1こずつ 形を 作って 積む
from lib import *
import itertools
reset()
BV=None
def tmpl():# 面取りした 箱：符号と 面取りの 向き
    bpy.ops.mesh.primitive_cube_add(size=2);o=bpy.context.object;mod(o,'BEVEL',width=.2,segments=1,limit_method='NONE');a=bb(o);F=[tuple(p.vertices) for p in o.data.polygons];bpy.data.objects.remove(o);s=np.sign(a);inn=np.abs(a)<.9;return s,inn,F
TS,TI,TF=tmpl()
PATCH={'sand':[(.03,.02),(.27,.03),(.52,.02),(.78,.03),(.02,.35),(.25,.35),(.53,.35),(.80,.35),(.04,.60),(.56,.60),(.80,.60),(.05,.87)],'marble':[(.02,.02),(.36,.02),(.68,.02),(.08,.24),(.48,.24),(.72,.24),(.02,.46),(.34,.46),(.60,.46),(.02,.71),(.36,.71),(.60,.71)]}
def blocks(L,m,name='b',bev=.03,amp=.012,sc=.24,seed=0,gap=.0):
    """L：(中心, (長さ,奥,高さ), 回す行列3x3 か None)"""
    vs=[];fs=[];uv=[];r=np.random.default_rng(seed);n=0
    for i,(c,s,M) in enumerate(L):
        h=np.array(s,float)/2-gap;b=min(bev*(.7+.6*r.random()),h.min()*.45);p=TS*(h-TI*b);ph=r.random(3)*20
        # 欠け：角を ときどき 大きく けずる
        d=amp*(np.sin(p@r.normal(size=(3,3))*3.1+ph)+.6*np.sin(p@r.normal(size=(3,3))*7+ph*2))
        if r.random()<.35:k=TS[r.integers(len(TS))]*h;q_=((p-k)**2).sum(1);w=np.exp(-q_/(min(h.min()*.9,.11)**2));p=p-TS*w[:,None]*min(.055,h.min()*.4)
        p=p+d;q=p if M is None else p@np.array(M).T;u0,v0=PATCH.get(m,PATCH['sand'])[r.integers(12)];fl=r.random(2)<.5;k0=sc/max(s) if max(s)*.24>sc else .24
        for f in TF:
            P=p[list(f)];N=np.cross(P[1]-P[0],P[2]-P[0]);a=int(np.argmax(np.abs(N/h[[1,0,0]]*0+N)))
            ax=[(1,2),(0,2),(0,1)][a]
            for j in f:x=(p[j][ax[0]]/s[ax[0]]+.5)*min(sc,s[ax[0]]*.24);y=(p[j][ax[1]]/s[ax[1]]+.5)*min(sc*.92,s[ax[1]]*.24);uv.append((u0+(x if fl[0] else sc-x),1-(v0+(y if fl[1] else sc*.92-y))))
            fs.append(tuple(j+n for j in f))
        vs+=list(q+np.array(c));n+=len(TS)
    o=mesh(name,vs,fs,m,uv);shade(o,38);return o
Rz=lambda a:np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]])
Rx=lambda a:np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]])
Ry=lambda a:np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
def split(r,L,lo,hi):# 長さ L を ふぞろいに わける
    o=[];x=0
    while x<L-1e-6:
        w=r.uniform(lo,hi)
        if L-x-w<lo:w=L-x
        o.append((x,w));x+=w
    return o
def cbox(s,c=(0,0,0),M=None):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;a=bb(o)*np.array(s);a=a if M is None else a@np.array(M).T;setv(o,a+np.array(c));return o
R=random.Random(21)
# ---- 曲がった 塔の壁：外の 面が 半径 rad、手前は −y。まん中が 0
def curve(name,rad,deg,H,m='sand',win=None,broken=0,seed=1,th=.55,rows=.46,mt=1):
    r=random.Random(seed);L=[];n=round(H/rows);arc=math.radians(deg)*rad
    for j in range(n):
        z=-H/2+(j+.5)*H/n;off=r.uniform(-.3,.3)
        for x,w in split(r,arc,.65,1.35):
            xc=x+w/2-arc/2
            if win and abs(xc)<win[0]/2+w*.3 and win[1]<z<win[2]+ (0 if abs(xc)>win[0]*.25 else .25):continue
            if broken:
                top=H/2-broken*(.5+.5*math.sin(xc*1.3+seed)+.35*math.sin(xc*3.1+seed*2));
                if z>top:continue
            a=xc/rad;d=r.uniform(-.05,.06);c=(math.sin(a)*(rad-th/2+d),-(math.cos(a)*(rad-th/2+d)-rad),z);L.append((c,(w-.015,th,H/n-.012),Rz(a)))
    o=blocks(L,m,name,.035,.012,seed=seed)
    # 当たり：曲面の 板
    K=6;v=[];f=[]
    for k in range(K+1):
        a=(k/K-.5)*math.radians(deg)
        for zz in(-H/2,H/2-(broken*.6)):v.append((math.sin(a)*rad,-(math.cos(a)*rad-rad),zz))
    for k in range(K):f.append((k*2,k*2+2,k*2+3,k*2+1))
    put(name,o,col=mesh('c',v,f),mt=mt,nlo=.3);return o
curve('twA',10,45,5.2,seed=1);curve('twB',10,45,5.2,win=(1.5,-1.3,1.0),seed=2);curve('twC',10,45,5.2,broken=1.7,seed=3)
# ---- 床：不ぞろいの 敷石（上 z=0）
def floor(name,W,D,m='sand',seed=1,th=.34,cut=.18,lo=.6,hi=1.15,mt=1,under=1):
    r=random.Random(seed);L=[];rows=max(2,round(D/.8))
    for j in range(rows):
        y=-D/2+(j+.5)*D/rows;e0=r.uniform(-cut,cut*.4);e1=r.uniform(-cut*.4,cut)
        for x,w in split(r,W-e0*0+e1*0,lo,hi):L.append(((x+w/2-W/2+(e0 if x<.1 else e1 if x+w>W-.1 else 0),y+r.uniform(-.012,.012),-th/2+r.uniform(-.012,.004)),(w-.02,D/rows-.018,th*r.uniform(.85,1.1)),Rz(r.uniform(-.012,.012))))
    if under:# 下の 段：少し 小さく、不ぞろい
        for j in range(max(1,rows-1)):
            y=-D*.36+(j+.5)*D*.72/max(1,rows-1)
            for x,w in split(r,W*.72,.6,1.1):L.append(((x+w/2-W*.36,y,-th-.17+r.uniform(-.05,.03)),(w-.02,D*.72/max(1,rows-1)-.02,.36*r.uniform(.8,1.2)),Rz(r.uniform(-.05,.05))))
    o=blocks(L,m,name,.03,.010,seed=seed);put(name,o,col=cbox((W,D,th),(0,0,-th/2)),mt=mt,nlo=.4);return o
floor('flA',2.5,1.9,seed=3);floor('flB',4.2,2.4,seed=4);floor('flC',1.5,1.4,seed=5);floor('flD',7.6,5.2,seed=6,lo=.8,hi=1.5)
# ---- 階段：はば 1.7、5段（高さ 1.5、奥 2.0）。下の はしが y=-1、上が y=1 で z=0
def stair(name,m,mt,seed):
    r=random.Random(seed);L=[]
    for i in range(5):
        z=-1.5+.3*(i+1)
        for x,w in split(r,1.8,.5,.95):L.append(((x+w/2-.9,-1+.4*(i+.5)+.05,z-.15),(w-.015,.5,.30),None))
        L.append(((0,-1+.4*(i+.5)+.12,z-.45),(1.6,.5,.34),None))
    o=blocks(L,m,name,.025,.008,seed=seed);v=[(-.9,-1,-1.5),(.9,-1,-1.5),(-.9,1,0),(.9,1,0),(-.9,1.05,-.8),(.9,1.05,-.8)];c=mesh('c',v,[(0,1,3,2),(2,3,5,4),(4,5,1,0),(0,2,4),(1,5,3)]);put(name,o,col=c,mt=mt,nlo=.5)
stair('stA','sand',1,7)
# ---- アーチ：あいだ 2.6m、高さ 3.4m。上に のれる（z=0 が 上）
def arch(name,m,mt,seed,W=2.6,H=3.6,D=.95):
    r=random.Random(seed);L=[];z0=-H;sp=-1.75;pw=.72
    for sx in(1,-1):
        n=5
        for j in range(n):h=(sp-z0)/n;L.append(((sx*(W/2+pw/2)+r.uniform(-.02,.02),0,z0+h*(j+.5)),(pw*r.uniform(.96,1.06),D*r.uniform(.96,1.04),h-.012),Rz(r.uniform(-.03,.03))))
        L.append(((sx*(W/2+pw/2-.05),0,sp+.06),(pw+.22,D+.16,.16),None))
    n=11
    for i in range(n):
        a=math.pi*(i+.5)/n;rr=W/2+.26;L.append(((-math.cos(a)*rr,0,sp+.14+math.sin(a)*rr*.86),(.54,D*r.uniform(.94,1.03),.40),Ry(-(math.pi-a) )))
    for j,z in enumerate((-.62,-.20)):
        for x,w in split(r,W+pw*2,.7,1.2):
            xc=x+w/2-W/2-pw
            if j==0 and abs(xc)<.95:continue
            L.append(((xc,0,z),(w-.015,D*r.uniform(.95,1.02),.40),None))
    o=blocks(L,m,name,.03,.012,seed=seed);c=join([cbox((W+pw*2,D,.8),(0,0,-.4)),cbox((pw,D,H),(W/2+pw/2,0,-H/2)),cbox((pw,D,H),(-W/2-pw/2,0,-H/2))],'c');put(name,o,col=c,mt=mt,nlo=.4)
arch('arA','sand',1,9)
# ---- 柱（みぞ入り）。下 z=0
def drum(z0,z1,r0,r1,n=20,seg=8,fl=.055):
    N=n*4;vs=[];fs=[];uv=[]
    for j in range(seg+1):
        t=j/seg;z=z0+(z1-z0)*t;rr=r0+(r1-r0)*t
        for k in range(N):a=k/N*math.tau;g=fl*abs(math.sin(a*n/2))**.8;q=rr-g*rr*1.6+.006*fbm((math.cos(a)*3,math.sin(a)*3,z*2),2);vs.append((q*math.cos(a),q*math.sin(a),z))
    for j in range(seg):
        for k in range(N):k2=(k+1)%N;fs.append((j*N+k,j*N+k2,(j+1)*N+k2,(j+1)*N+k));uv+=[(k/N*.9,z0*.24+j/seg*(z1-z0)*.24),((k+1)/N*.9,z0*.24+j/seg*(z1-z0)*.24),((k+1)/N*.9,z0*.24+(j+1)/seg*(z1-z0)*.24),(k/N*.9,z0*.24+(j+1)/seg*(z1-z0)*.24)]
    fs.append(tuple(range(seg*N,(seg+1)*N)));uv+=[(.3+.12*math.cos(k/N*math.tau),.3+.12*math.sin(k/N*math.tau)) for k in range(N)]
    return vs,fs,uv
def lathe(prof,m,n=40,name='l',us=1.2,vs_=.24):
    vs=[];fs=[];uv=[];s=0
    for i,(r,z) in enumerate(prof):
        for k in range(n):a=k/n*math.tau;vs.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(len(prof)-1):
        d=math.hypot(prof[i+1][0]-prof[i][0],prof[i+1][1]-prof[i][1])*vs_
        for k in range(n):k2=(k+1)%n;fs.append((i*n+k,i*n+k2,(i+1)*n+k2,(i+1)*n+k));uv+=[(k/n*us,s),((k+1)/n*us,s),((k+1)/n*us,s+d),(k/n*us,s+d)]
        s+=d
    o=mesh(name,vs,fs,m,uv);shade(o,35);return o
def column(name,m,mt,H=5.,r=.42,broke=0,seed=3):
    O=[];q=random.Random(seed);O.append(blocks([((0,0,.10),(r*2.9,r*2.9,.20),None)],m,'p',.02,.004,seed=seed));O.append(lathe([(0,.2),(r*1.38,.20),(r*1.42,.26),(r*1.36,.33),(r*1.16,.36),(r*1.14,.41),(r*1.24,.45),(r*1.22,.52),(r*1.04,.55),(0,.55)],m));z=.55;n=4;hh=(H-.55-(0 if broke else .55))/n
    for i in range(n):
        if broke and i>=broke:break
        a=drum(z,z+hh-.012,r*(1-.045*i),r*(1-.045*(i+1)));d=mesh('d',a[0],a[1],m,a[2]);shade(d,30);d.data.transform(Matrix.Rotation(q.random()*6,4,'Z')@Matrix.Translation((q.uniform(-.008,.008),0,0)));O.append(d);z+=hh
    if not broke:
        rr=r*.82;O.append(lathe([(rr,z),(rr*1.12,z+.03),(rr*1.10,z+.07),(rr*1.02,z+.09),(rr*1.15,z+.20),(rr*1.45,z+.31),(rr*1.55,z+.36),(0,z+.36)],m));O.append(blocks([((0,0,z+.45),(r*2.9,r*2.9,.19),None)],m,'q',.02,.004,seed=seed+1));z+=.545
    else:
        O.append(blocks([((.05,.02,z+.05),(r*1.2,r*1.1,.16),Ry(.25))],m,'q',.05,.03,seed=seed+1))
    o=join(O,name);bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r*1.08,depth=z,location=(0,0,z/2));c=bpy.context.object;bpy.ops.object.transform_apply();put(name,o,col=c,mt=mt,nlo=.3);print(name,'高さ',round(z,2));return o
column('clA','sand',1,4.2,.40);column('clB','sand',1,4.2,.40,2,5)
# ---- 回る 台：木の 円い 床と 石の こしき（半径 2.7）。上 z=0
def wheel():
    O=[];r=random.Random(3);n=18;Rr=2.7
    for i in range(n):
        x=-Rr+(i+.5)*2*Rr/n;l=2*math.sqrt(max(.1,Rr*Rr-x*x));
        for a,b in ((-l/2,l/2),):
            w=2*Rr/n-.018;s=blocks([((0,0,0),(w,l*r.uniform(.985,1.0),.07),None)],'plank','q',.008,.003,seed=i);me=s.data
            b_=bb(s);U=[];u0=r.random()
            for p in me.polygons:
                for k in p.loop_indices:q=me.vertices[me.loops[k].vertex_index].co;U+=[u0+(q.x+q.z)*.55,q.y*.55+u0*3]
            me.uv_layers.active.data.foreach_set('uv',U);s.data.transform(Matrix.Translation((x,0,-.035+r.uniform(-.006,.004))));O.append(s)
    from math import tau
    def ring(rad,z,rr,m,k=64):
        vs=[];fs=[];uv=[]
        for i in range(k):
            a=i/k*tau
            for j in range(8):b=j/8*tau;vs.append(((rad+rr*math.cos(b))*math.cos(a),(rad+rr*math.cos(b))*math.sin(a),z+rr*math.sin(b)))
        for i in range(k):
            for j in range(8):i2=(i+1)%k;j2=(j+1)%8;fs.append((i*8+j,i2*8+j,i2*8+j2,i*8+j2));uv+=[(j/8,i/k*rad*3.),(j/8,(i+1)/k*rad*3.),((j+1)/8,(i+1)/k*rad*3.),((j+1)/8,i/k*rad*3.)]
        o=mesh('r',vs,fs,m,uv);shade(o,60);return o
    O+=[ring(Rr-.02,-.07,.085,'iron'),ring(Rr*.55,-.15,.07,'log')]
    for i in range(6):a=i/6*tau;s=blocks([((Rr*.5,0,-.17),(Rr*.98,.17,.15),None)],'plank','q',.012,.006,seed=50+i);s.data.transform(Matrix.Rotation(a,4,'Z'));O.append(s)
    O.append(lathe([(0,.10),(.20,.10),(.26,.06),(.27,.0),(.42,-.02),(.46,-.10),(.46,-.5),(.38,-.62),(.38,-1.1),(.62,-1.2),(.66,-1.6),(0,-1.6)],'sand'));o=join(O,'whA');bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=Rr,depth=.14,location=(0,0,-.07));c=bpy.context.object;bpy.ops.object.transform_apply();put('whA',o,col=c,mt=2,nlo=.4)
    # 半円の 回る 台（かけている）：あいた所で 待つ
wheel()
# 回る 長い 梁（まん中が 軸。長さ 7.4、はば .95）
def beam(name,Lx,W,m='plank'):
    O=[];r=random.Random(8);n=4
    for i in range(n):
        w=W/n;s=blocks([((0,0,0),(Lx*r.uniform(.96,1),w-.014,.12),None)],m,'q',.012,.006,seed=80+i);U=[];u0=r.random()
        for p in s.data.polygons:
            for k in p.loop_indices:q=s.data.vertices[s.data.loops[k].vertex_index].co;U+=[u0+(q.y+q.z)*.55,q.x*.55]
        s.data.uv_layers.active.data.foreach_set('uv',U);s.data.transform(Matrix.Translation((r.uniform(-.05,.05),-W/2+w*(i+.5),-.06+r.uniform(-.006,.004))));O.append(s)
    for x in np.linspace(-Lx*.43,Lx*.43,5):O.append(blocks([((x,0,-.18),(.16,W*1.02,.12),None)],'log','q',.02,.01,seed=int(x*10)+99))
    for x in(-Lx*.43,Lx*.43,-Lx*.21,Lx*.21):O.append(blocks([((x,0,-.055),(.09,W*1.03,.15),None)],'iron','q',.01,.003,seed=5))
    o=join(O,name);put(name,o,col=cbox((Lx,W,.14),(0,0,-.07)),mt=2,nlo=.5)
beam('bmA',7.4,1.0);beam('bmB',5.4,1.35)
o=lathe([(0,.0),(.30,.0),(.34,-.05),(.34,-.5),(.26,-.58),(.24,-1.4),(.46,-1.5),(.5,-1.9),(0,-1.9)],'sand',name='hub');put('hub',o,mt=1,ncol=60)
# 三角の 支え（シーソーの 下）
o=blocks([((0,0,-.62),(.9,1.3,.42),None),((0,0,-.28),(.55,1.2,.34),None),((0,0,-.06),(.22,1.1,.14),None)],'sand','fcA',.04,.012,seed=4);put('fcA',o,mt=1,ncol=60)
# ---- つり下がる 台：鉄の わく＋板。軸（回る 中心）が 上 4.2m
def swing():
    O=[];r=random.Random(12)
    for i in range(7):
        s=blocks([((0,0,0),(.27,1.55,.07),None)],'plank','q',.008,.004,seed=120+i);U=[];u0=r.random()
        for p in s.data.polygons:
            for k in p.loop_indices:q=s.data.vertices[s.data.loops[k].vertex_index].co;U+=[u0+(q.x+q.z)*.55,q.y*.55]
        s.data.uv_layers.active.data.foreach_set('uv',U);s.data.transform(Matrix.Translation((-.9+i*.30,0,-4.235)));O.append(s)
    for y in(-.62,.62):O.append(blocks([((0,y,-4.33),(2.15,.12,.11),None)],'iron','q',.012,.004,seed=3))
    # 鎖 4本 → 1点
    for sx in(1,-1):
        for sy in(1,-1):
            a=np.array([sx*.95,sy*.62,-4.28]);b=np.array([sx*.06,sy*.05,-.1]);n=int(np.linalg.norm(b-a)/.13)
            for i in range(n):
                c=a+(b-a)*(i+.5)/n;d=(b-a)/np.linalg.norm(b-a);vs=[];K=10;e=np.cross(d,[0,1,0] if i%2 else [1,0,0]);e/=np.linalg.norm(e);f=np.cross(d,e)
                for k in range(K):
                    t=k/K*math.tau;p=c+d*math.cos(t)*.085+e*math.sin(t)*.042;nr=d*math.cos(t)+e*math.sin(t)
                    for j in range(4):u=j/4*math.tau;vs.append(p+nr*.014*math.cos(u)+f*.014*math.sin(u))
                fs=[(k*4+j,((k+1)%K)*4+j,((k+1)%K)*4+(j+1)%4,k*4+(j+1)%4) for k in range(K) for j in range(4)];O.append(mesh('c',vs,fs,'iron',[(0.1*q,.1*w) for _ in fs for q,w in((0,0),(1,0),(1,1),(0,1))]))
    O.append(blocks([((0,0,0),(.22,.22,.26),None)],'iron','q',.03,.004,seed=9));o=join(O,'swA');put('swA',o,col=cbox((2.1,1.55,.12),(0,0,-4.26)),mt=2,nlo=.45)
swing()
# 梁の 腕（つり下げる 元。先が 0、奥 +y へ 3m）
o=blocks([((0,1.5,.22),(.30,3.4,.30),None),((0,2.3,-.45),(.2,.2,1.5),Rx(.9))],'log','armA',.03,.012,seed=6);boxuv(o,.5,ax=1);put('armA',o,mt=2,ncol=40)
# ---- 布の 旗（ぼろ）
def flag(name,W,H,seed):
    nx,ny=14,26;vs=[];fs=[];uv=[];r=random.Random(seed)
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx-.5;v=j/ny;cut=.0
            z=-H*v;edge=.10*fbm((u*7+seed,2.2,0),3)+.07*math.sin(u*9+seed)
            if j>=ny-3:z+=edge*(j-(ny-3))/3*H*.35
            vs.append((u*W*(1-.07*v),.07*math.sin(u*9+v*2.5)*(.3+v)+.05*math.sin(v*7+u*3),z));uv.append((u+.5,1-v))
    U=[]
    for j in range(ny):
        for i in range(nx):
            f=(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i);fs.append(f);U+=[uv[k] for k in f]
    o=mesh(name,vs,fs,'cloth',U);shade(o,80);b=blocks([((0,.02,.03),(W+.3,.06,.06),None)],'log','q',.01,.003,seed=2);o=join([o,b],name);put(name,o,mt=9,ncol=60)
flag('fgA',1.1,2.9,3)
save('ruin')
