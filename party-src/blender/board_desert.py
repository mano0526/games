# すなじまピラミッド：まん中左に 大ピラミッド、右に オアシスと 神殿、まわりは 砂の海と 赤い岩山
from parts import *
import base as B_
J,N,ND,SEG,LP,R=setup('desert',17);PX,PY=555,560;OA=(1330,640,150,82);SPN=[ND[i] for i in J['spec']]
def HF(x,y):
    d=dpath(x,y);i=inside(x,y);w=fbm(x,y,.004,3,3);du=np.abs(fbm(x+w*90,y*1.7,.0052,5,3));dune=(1-np.minimum(1,du*2.6))**1.6;z=2.3+fbm(x,y,.006,8,3)*.4+dune*(.9+2.6*smooth(-60,-330,i))+smooth(-120,-420,i)*1.2
    for a,b,r,h in((-160,120,150,8),(2010,180,170,9),(2110,900,140,7),(-190,960,120,6),(900,-330,210,8),(1650,-260,130,7),(300,-300,150,7),(1000,1330,90,3.5)):
        ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.018,int(abs(a))%97)*34;st=h*(.42*smooth(-6,10,ee)+.33*smooth(28,42,ee)+.25*smooth(62,74,ee));z=np.maximum(z,2.2+st)*(1.)
    q=np.hypot((x-OA[0])/OA[2],(y-OA[1])/OA[3])+fbm(x,y,.012,21,3)*.14;k=smooth(1.35,.80,q);z=z*(1-k)+np.minimum(z,-1.5)*k
    pq=np.maximum(np.abs(x-PX),np.abs(y-PY));k=smooth(230,180,pq);z=z*(1-k)+2.5*k
    for a,b,w in((720,-190,17),(1180,-250,22),(100,40,9),(1180,380,6.4)):k=smooth(w*13,w*10.4,np.maximum(np.abs(x-a),np.abs(y-b)));z=z*(1-k)+2.4*k
    qs=np.full(x.shape,9.)
    for a,b in SPN:qs=np.minimum(qs,np.hypot(x-a,y-b)/105)
    z=z-.55*smooth(1.,.45,qs)*smooth(30,46,d);return z,dict(path=smooth(31.5,28,d+fbm(x,y,.09,11,2)*4),near=smooth(80,30,d),wet=smooth(1.75,1.2,q),quick=smooth(1.,.75,qs),qr=np.clip(qs,0,2)/2,rock=smooth(3.2,3.9,z)*smooth(-90,-160,i))
L,nz=land(HF,2.3);B_.L=L
def ground(t):
    p=t.attr('path');we=t.attr('wet');qk=t.attr('quick');qr=t.attr('qr');rk_=t.attr('rock');sp=t.new('ShaderNodeSeparateXYZ');t.set(sp,0,t.pos());z=sp.outputs[2];nz_=t.nz()
    s1,sr,sn=tex(t,'coast_sand_01',.12);sand=t.mix(.62,t.hsv(s1,.5,1.0,1.25),t.mix(t.ramp(t.noise(.09,4),.3,.7),srgb('#f2c97e'),srgb('#e6a95c')))
    # 風紋
    wv=t.new('ShaderNodeTexWave',wave_type='BANDS',bands_direction='Y');t.set(wv,'Scale',.55);t.set(wv,'Distortion',5.);t.set(wv,'Detail',2.);t.set(wv,'Detail Scale',.5);t.set(wv,0,t.pos());c=t.mix(t.m('MULTIPLY',wv.outputs[1],.22),sand,srgb('#c98645'))
    a,ar,an=tex(t,'cliff_side',.10);w2=t.new('ShaderNodeTexWave',wave_type='BANDS',bands_direction='Z');t.set(w2,'Scale',1.1);t.set(w2,'Distortion',2.);t.set(w2,0,t.pos());rc=t.mix(.62,a,t.mix(w2.outputs[1],srgb('#b5552f'),srgb('#e39a5c')));k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.0,5),.5),.2)),.80,.66);c=t.mix(k,c,rc)
    g,gr,gn=tex(t,'leafy_grass',.16);c=t.mix(t.m('MULTIPLY',t.ramp(we,.35,.7),t.ramp(z,.5,.9)),c,t.mix(.7,g,srgb('#7fb545')))
    c1,cr,cn=tex(t,'cobblestone_floor_04',.17);c1=t.mix(.55,t.hsv(c1,.5,.8,1.5),srgb('#e2b878'));br=t.m('MULTIPLY',t.ramp(p,.5,.72),t.ramp(t.noise(.8,5,.65),.70,.52));c=t.mix(t.ramp(t.m('MULTIPLY',p,t.m('SUBTRACT',1,p)),.05,.22),c,srgb('#b5803f'));c=t.mix(br,c,c1)
    # 流砂の うず
    an_=t.m('ADD',t.m('MULTIPLY',qr,46.),t.m('MULTIPLY',t.noise(.6,3),7.));c=t.mix(t.m('MULTIPLY',t.m('MULTIPLY',qk,t.m('SUBTRACT',1,t.ramp(p,.75,.95))),t.ramp(t.m('SINE',an_),-.3,.7)),c,srgb('#8a4f22'))
    c=t.mix(t.ramp(z,.30,.02),c,t.hsv(c,.5,1.1,.62));c=t.mix(t.m('MULTIPLY',t.ramp(z,-.3,-1.4),.8),c,srgb('#4fa088'))
    b=bump(t,t.m('ADD',t.m('MULTIPLY',wv.outputs[1],.6),t.m('MULTIPLY',t.noise(3,4),.4)),.35,.22);n=t.new('ShaderNodeMix',data_type='VECTOR');t.set(n,0,t.m('MAXIMUM',k,br));t.set(n,4,b);t.set(n,5,nmap(t,t.mix(br,an,cn),1.));return {'Base Color':c,'Roughness':.88,'Normal':n.outputs[1]}
L.mesh(mat('ground',ground))
STN=[asset('rock_moss_set_02',f'rock_moss_set_02_rock{k}',.4,.5,1.4) for k in('08','09','11','12')];edges(STN,(.16,.30),(14,26))
discs(tinted('rim','castle_brick_02_white',.35,'#f0cf94',.75,dirt=.3,val=1.1))
ss=tinted('sst','castle_brick_02_white',.30,'#ecc27c',.70,uv=True,dirt=.40,val=1.15,st=1.5);sd=tinted('ssd','castle_brick_02_white',.30,'#d49a58',.70,uv=True,dirt=.45,val=1.05,st=1.5);gd=GOLD();blu=flat('lap','#2f6fc8',.35);dk=flat('dark','#2a1a14',.95)
def pyramid(x,y,w,n,c,a=0,door=True,cap=True):   # 段の 石を 1段ずつ 積む
    z=2.35;put=putter(x,y,z,a,1.,c);h=w*.66/n;r=np.random.RandomState(int(x))
    for i in range(n):
        s=w*(1-i/n);
        if cap and i>=n-3:put(boxm(s,s,h*1.02,i*h),gd,bv=.05);continue
        put(boxm(s,s,h,i*h,.992),ss if i%2 else sd,bv=.06);q=max(1,int(s/2.1));l=s/q
        for sd_ in range(4):   # ところどころ とび出した 石
            for j in range(q):
                if r.rand()>.34:continue
                o=(j+.5)*l-s/2;e=r.uniform(.04,.13);t=(o,-s/2-e+.4) if sd_==0 else (o,s/2+e-.4) if sd_==1 else (-s/2-e+.4,o) if sd_==2 else (s/2+e-.4,o);put(boxm(l*.94 if sd_<2 else .8,.8 if sd_<2 else l*.94,h*.93,i*h+.02,.97),ss if r.rand()<.5 else sd,(t[0],t[1],0),bv=.05)
    if door:
        put(boxm(3.8,3.4,3.3,-.3,.86,1.),ss,(0,-w/2+.3,0),bv=.08);put(boxm(1.7,.3,2.3,-.2,.9,1.),dk,(0,-w/2-1.32,0));put(boxm(4.1,3.8,.42,3.0),ss,(0,-w/2+.3,0),bv=.06);put(ball(.42,24),gd,(0,-w/2-1.55,2.62))
        for sx in(-1,1):put(boxm(1.1,.1,.34,2.45,.9),blu,(sx*.95,-w/2-1.46,0));put(boxm(.75,.75,5.6,-.3,.72),ss,(sx*3.6,-w/2-1.6,0),bv=.05);put(mesh('ob',[(-.27,-.27,0),(.27,-.27,0),(.27,.27,0),(-.27,.27,0),(0,0,.7)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],None,False),gd,(sx*3.6,-w/2-1.6,5.3))
    KEEP.append((x,y,w*U*.66))
pyramid(PX,PY-20,15.5,15,'P1');pyramid(1180,380,6.4,9,'P1',.0,False,True);pyramid(720,-190,17,15,'P1',0,False,False);pyramid(1180,-250,22,18,'P1',0,False,False);pyramid(100,40,9,10,'P0',0,False,False)
# ---- 神殿（柱と はり）
def temple(x,y,c):
    z=G(x,y)+.1;put=putter(x,y,z,0,1.,c)
    for i in range(3):put(boxm(9.4-i*.7,5.2-i*.7,.32,-.4+i*.30),ss,bv=.06)
    for j in range(5):column(put,4.4,.42,ss,-3.4+j*1.7,-1.6,.5,seed=j)
    for j in(0,1,3,4):column(put,4.4,.42,ss,-3.4+j*1.7,1.6,.5,br=.55 if j==3 else 0,seed=j+9)
    put(boxm(8.8,1.1,.62,5.22),ss,(0,-1.6,0),bv=.06);put(boxm(9.2,1.4,.24,5.84),ss,(0,-1.6,0),bv=.05)
    for k in range(9):put(boxm(.42,.06,.42,5.32),blu if k%2 else gd,(-3.6+k*.9,-2.17,0),bv=.02)
    put(boxm(2.0,1.2,1.5,.5,.9),sd,(0,.7,0),bv=.06);put(ball(.62),gd,(0,.7,2.6));KEEP.append((x,y,105))
temple(1400,430,'P0')
for x,y,h,b in((720,330,4.2,.6),(690,360,4.2,0),(330,740,3.8,.45),(1010,760,4.,.5),(1050,790,4.,0),(1500,850,3.6,.6),(350,330,3.6,0),(1180,820,3.6,.4)):
    if clear(x,y,h*(b or 1)+.6,30) and free(x,y,-20):put=putter(x,y,G(x,y)-.05,0,1.,'P0');column(put,h,.45,ss,br=b,seed=int(x));KEEP.append((x,y,24))
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#c8402f' if k==0 else '#2f7fc8','#fbe7bf');KEEP.append((x,y-74,70))
# ---- テント・じゅうたん・つぼ
def tent(x,y,a,cols,c,s=1.):
    z=G(x,y)-.05;put=putter(x,y,z,a,s,c);stripes([(2.5,0),(2.35,1.4),(2.7,1.5),(1.5,2.5),(.7,3.3),(.10,4.1)],12,cols,c,put,4,pl=.03);put(lathe([(.10,4.0),(.06,4.6),(.16,4.7),(.001,4.95)],12),gd);put(boxm(1.15,.2,1.55,0,.75),dk,(0,-2.36,0))
    put(boxm(2.4,1.6,.05,.03),flat('rug','#b5303f',.9),(0,-3.4,0),bv=.02);put(boxm(1.9,1.1,.05,.05),flat('rug2','#f0b23c',.9),(0,-3.4,0),bv=.02)
    for i in range(4):q=(-1.9+i*.42 if i<2 else 1.5+(i-2)*.45);put(lathe([(.001,0),(.20,.03),(.30,.28),(.24,.52),(.12,.62),(.17,.74),(.13,.72)],16),[sd,blu,flat('pot','#b5532f',.7),ss][i],(q,-2.9-(i%2)*.3,0))
    KEEP.append((x,y,70*s))
for x,y,a,co in((1010,860,.1,('#d8493a','#fbe7bf')),(1530,560,-.1,('#2f8fb8','#fbe7bf')),(640,850,.0,('#e09a2c','#fbe7bf')),(330,430,.1,('#7a4fb8','#fbe7bf')),(1130,640,.0,('#2fa07a','#fbe7bf'))):
    if clear(x,y,4.3,56) and free(x,y,10):tent(x,y,a,co,'P1',.92)
    else:print('木 テント なし',x,y)
# ---- サボテン・ヤシ・草
gmat=lambda n,a,b:mat(n,lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.4,4),.3,.7),srgb(a),srgb(b)),'Roughness':.6})
cg=gmat('cact','#6a9a56','#44764a')
def arm(pts,r,cap=True):
    v=[];f=[];K=20;Pn=np.array(pts,float)
    for i,p in enumerate(Pn):
        t=Pn[min(i+1,len(Pn)-1)]-Pn[max(i-1,0)];t/=np.linalg.norm(t);a=np.cross(t,[0,1.,0]);a/=np.linalg.norm(a);b=np.cross(t,a);e=1. if i<len(Pn)-3 else [.92,.66,.08][i-len(Pn)+3]
        v+=[tuple(p+(a*math.cos(q)+b*math.sin(q))*r*e*(1-.13*(j%2))) for j,q in enumerate(np.arange(K)/K*6.283)]
    f=[(i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j) for i in range(len(Pn)-1) for j in range(K)];return mesh('ar',v,f)
def cactus(seed,h):
    r=np.random.RandomState(seed);o=[obj('c',arm([(0,0,q) for q in(-.3,h*.3,h*.6,h*.85,h*.95,h)],.36),'tmp',cg)]
    for s in(-1,1):
        q=r.uniform(.32,.5)*h;l=r.uniform(.6,.85);up=r.uniform(.25,.4)*h;o.append(obj('c',arm([(0,0,q),(s*l*.6,0,q+.02),(s*l*.95,0,q+.18),(s*l,0,q+.5),(s*l,0,q+up*.8),(s*l,0,q+up*.95),(s*l,0,q+up)],.24),'tmp',cg))
    o.append(obj('f',lathe([(.001,0),(.10,.02),(.22,.16),(.001,.14)],10),'tmp',flat('cfl','#ff6aa0',.6),(0,0,h-.03)));return join(o,f'cac{seed}','tmp')
CA=[cactus(1,2.9),cactus(2,2.3),cactus(3,3.4)]+[join([obj('b',lathe([(.001,0),(.5,.08),(.62,.45),(.45,.82),(.001,.92)],24,wob=.05,seed=i),'tmp',cg),obj('f',lathe([(.001,0),(.12,.02),(.26,.18),(.001,.15)],10),'tmp',bpy.data.materials['cfl'],(0,0,.88))],f'bc{i}','tmp') for i in range(2)]
from palm import palm
PLM=[palm(1),palm(2,7.0,2.2),palm(3,5.4,1.2),palm(4,6.4,2.8)];d1=lambda x,y:dpath(np.array([float(x)]),np.array([float(y)]))[0];sl=lambda x,y:L.slope(np.array([float(x)]),np.array([float(y)]))[0]
p=poisson(26,(OA[0]-240,OA[0]+240,OA[1]-150,OA[1]+160),46,lambda x,y:G(x,y)>.8 and G(x,y,L.M['wet'])>.25 and clear(x,y,7.6,72) and free(x,y,14),11);spread('pal',p,PLM,(.70,.95),13,tilt=.05)
q=poisson(120,(-420,2280,-560,1420),64,lambda x,y:G(x,y)>1.9 and G(x,y,L.M['wet'])<.1 and G(x,y,L.M['rock'])<.3 and d1(x,y)>50 and sl(x,y)<.8 and clear(x,y,3.6,28) and free(x,y,16),18);spread('cac',q,CA,(.75,1.25),19)
gm=leafmat('grass','#a8b84a','#7f8f35',.4);B_.gm=gm;TU=[tuft(14,.55,.14,i) for i in range(4)];[m.materials.append(gm) for m in TU];q=poisson(700,(-420,2280,-560,1420),15,lambda x,y:G(x,y)>.5 and d1(x,y)>40 and sl(x,y)<.9 and (G(x,y,L.M['wet'])>.4 or fbm(np.array([float(x)]),np.array([float(y)]),.02,51,2)[0]>.55),28);spread('gr',q,TU,(.8,1.6),29,'T',-.03)
BU=[bush(10+i,leafmat('lb%d'%i,*c,.38,.5),flat('core','#3a5a22',.9)) for i,c in enumerate((('#86b03c','#4f8a32'),('#ff8ab0','#d8507f')))];q=poisson(26,(OA[0]-230,OA[0]+230,OA[1]-140,OA[1]+150),34,lambda x,y:G(x,y)>.6 and G(x,y,L.M['wet'])>.3 and clear(x,y,1.2,18) and free(x,y,0) and d1(x,y)>42,38);spread('bs',q,BU,(.6,1.),39)
RK=[asset('rock_moss_set_01',f'rock_moss_set_01_rock0{k}',.4,.5,1.4) for k in(2,3,4,6)]
for m in bpy.data.materials:
    if m.name.startswith('rock_moss'):
        t=NT(m.node_tree)
        for b in [n for n in t.n if n.type=='BSDF_PRINCIPLED']:i=b.inputs['Base Color'];c=i.links[0].from_socket if i.is_linked else tuple(i.default_value)[:3];t.set(b,'Base Color',t.mix(.55,c,srgb('#c98650')))
q=poisson(90,(-400,2270,-500,1410),70,lambda x,y:G(x,y)>1.5 and d1(x,y)>56 and clear(x,y,1.3,24) and free(x,y,10),48);spread('rk',q,RK,(.35,.95),49,'T',-.3)
for x,y in((560,860),(1200,180),(1000,360),(1540,740),(270,560),(700,1010)):
    if clear(x,y,2.6,18) and free(x,y):
        z=G(x,y);put=putter(x,y,z,0,1.,'P0');put(lathe([(.42,-.3),(.40,.2),(.20,.35),(.17,1.5),(.44,1.8),(.50,2.1),(.40,2.1)],18),ss);put(lathe([(.34,2.0),(.38,2.3),(.20,2.8),(.02,3.3)],12),mat('flame',lambda t:{'Base Color':srgb('#ff8a1e'),'Emission Color':srgb('#ffa030'),'Emission Strength':5.}))
print('木',len(p),flush=True)
finish(w1='#1a9ab0',w2='#6fe8d0',pet='#ffe2a8');sun((1,.88,.68),4.5,(-.50,-.55,.66));world((.36,.52,.92),(1.,.88,.72),(.60,.42,.24),.95);camera()
if __name__=='__main__':go()
