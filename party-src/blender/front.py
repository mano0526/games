# 横から見る 遊び場（遠近のある絵）。 python3 front.py 名前 … → $S/w/f_名前.png
# y=0 の面が 画面と ぴったり 合う：1BU＝40点、地面の線は 画面の y=540。絵は 横 -120〜1400、縦 -150〜870
import sys
from arena import *
from arena import _rk
FX0,FX1,FY0,FY1=-120,1400,-150,870;GY=540;EYE=4.2;D=34
def P2(x,y=0,z=0):return Vector((x/40,y,z))      # x＝画面の点、y＝おくゆき（＋が おく）、z＝高さ(BU)
def camf(eye=EYE):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.sensor_width=36;w=(FX1-FX0)/40;c.lens=36*D/w;cx=(FX0+FX1)/80;cz=(GY-(FY0+FY1)/2)/40;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;o.location=(cx,-D,eye);o.rotation_euler=(math.pi/2,0,0);c.shift_y=(cz-eye)/w;c.clip_end=2000
def box(x,y,z,w,d,h,m,bv=.05,rot=0):return bev(obj('bx',boxm(w,d,h,0),'T',m,(x/40,y,z),(0,0,rot)),bv,3)
def gnd(fn,m,x0=-60,x1=95,y0=-31,y1=150,st=.7):
    X,Y=np.meshgrid(np.arange(x0,x1,st),np.concatenate([np.arange(y0,20,.35),np.geomspace(20,y1,60)]),indexing='ij');Z=fn(X,Y);a,b=X.shape;v=np.stack([X,Y,Z],-1).reshape(-1,3);i=np.arange(a*b).reshape(a,b);f=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4);return obj('gn',mesh('gn',v,f),'T',m)
def clouds(seed=1,n=9,y=120,z=(16,46)):
    r=np.random.RandomState(seed);m=mat('cld',lambda t:{'Base Color':(1,1,1),'Roughness':1.,'Emission Color':(.86,.92,1.),'Emission Strength':.75})
    for k in range(n):
        cx=r.uniform(-60,95);cz=r.uniform(*z)
        for q in range(9):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1,location=(cx+(q-4)*2.6+r.normal(0,.6),y+r.uniform(-4,4),cz+max(0,r.normal(.6,1.2))));o=bpy.context.object;s=(4.6-abs(q-4)*.72)*r.uniform(.75,1.1);o.scale=(s*1.15,s,s*.8);o.data.materials.append(m);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));o.visible_shadow=False
def curtain(x0,x1,y,z0,z1,m,folds=7,open_=0,seed=1):
    n=folds*14;v=[];f=[];K=16;r=np.random.RandomState(seed);ph=r.uniform(0,6.3,folds+2)
    for j in range(K+1):
        k=j/K;z=z1+(z0-z1)*k
        for i in range(n+1):u=i/n;w=u*folds*6.283;v.append((x0/40+(x1-x0)/40*u,y+math.sin(w+.5*math.sin(u*9+ph[0]))*(.30+.22*k)+.10*math.sin(w*2.1+k*2),z))
    for j in range(K):
        for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
    return obj('cu',mesh('cu',v,f),'T',m)
def velvet(n,c,d):return mat(n,lambda t:{'Base Color':t.mix(t.ramp(t.noise(.35,2),.3,.75),srgb(c),srgb(d)),'Roughness':.72,'Sheen Weight':1.,'Sheen Roughness':.35,'Sheen Tint':t.mix(.5,srgb(c),(1,1,1)),'Normal':bump(t,t.noise(22,3),.15,.02)})
def spot(x,y,z,tx,ty,tz,e,col=(1,.92,.78),ang=.5,bl=.5):
    l=bpy.data.lights.new('sp','SPOT');l.energy=e;l.color=col;l.spot_size=ang;l.spot_blend=bl;l.shadow_soft_size=.35;o=bpy.data.objects.new('sp',l);o.location=(x/40,y,z);d=Vector((tx/40,ty,tz))-o.location;o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o)
def area(x,y,z,w,e,col,rx=0):
    l=bpy.data.lights.new('ar','AREA');l.energy=e;l.color=col;l.size=w;o=bpy.data.objects.new('ar',l);o.location=(x/40,y,z);o.rotation_euler=(rx,0,0);bpy.context.scene.collection.objects.link(o)
def goldf():return mat('gf',lambda t:{'Base Color':srgb('#f3b53a'),'Metallic':.8,'Roughness':.28})
# ---------------- 劇場の 舞台
def stage():
    wd=mat('plk',lambda t:(lambda q:{'Base Color':t.mix(.55,q[0],srgb('#c07a42')),'Roughness':.28,'Coat Weight':.35,'Coat Roughness':.12,'Normal':nmap(t,q[2],.6)})(tex(t,'brown_planks_03',.16)))
    box(640,3.5,-.6,48,17,.6,wd,.05);box(640,-5.2,-2.2,48,.7,2.25,wood('fr','#8a4a2c',.6),.08);g=goldf();box(640,-5.45,-.28,48,.5,.34,g,.08)
    for x in range(-100,1401,120):
        o=sph_(.34,(x/40,-5.7,-1.05),g);bl=mat('bulb',lambda t:{'Base Color':(1,.9,.6),'Emission Color':(1,.78,.38),'Emission Strength':7.});sph_(.20,(x/40,-5.95,-1.05),bl)
    bk=mat('sky',lambda t:(lambda p:{'Base Color':(0,0,0),'Emission Color':t.mix(t.ramp(p.outputs[2],0,15),srgb('#6a4fb0'),srgb('#1f2a6e')),'Emission Strength':.65})((lambda s:(t.set(s,0,t.pos()),s)[1])(t.new('ShaderNodeSeparateXYZ'))));obj('bk',mesh('bk',[(-12,11.6,-1),(44,11.6,-1),(44,11.6,26),(-12,11.6,26)],[(0,1,2,3)]),'T',bk)
    st=mat('sst',lambda t:{'Base Color':(0,0,0),'Emission Color':(1,.88,.5),'Emission Strength':3.2});r=np.random.RandomState(5)
    for _ in range(34):
        x,z,s=r.uniform(60,1220),r.uniform(5.,15),r.uniform(.12,.38);star2(x/40,11.2,z,s,st)
        if s>.26:o=obj('ln',lathe([(.012,0),(.012,26-z)],5),'T',flat('lin','#8b86b8'),(x/40,11.2,z+s))
    # 書き割りの お城と 丘
    for i,(c,y,zs) in enumerate((('#4a3f96',10.8,3.4),('#5f4fb4',9.8,2.3))):
        n=60;v=[];
        for k in range(n+1):x=-10+k*52/n;z=zs+1.1*math.sin(k*.33+i*2)+.5*math.sin(k*.8+i);v+=[(x,y,-.6),(x,y,z)]
        obj('hl',mesh('hl',v,[(2*k,2*k+2,2*k+3,2*k+1) for k in range(n)],None,False),'T',flat('h'+c,c,.95))
    cs=flat('csl','#7d6bd0',.95);wn=mat('wnd',lambda t:{'Base Color':(0,0,0),'Emission Color':(1,.75,.3),'Emission Strength':2.6})
    for x,w,h in((560,2.2,5.5),(640,3.2,7.4),(720,2.2,5.5),(500,1.6,4.2),(780,1.6,4.2)):
        bx_=box(x,10.3,0,w,.2,h,cs,.01);obj('rf',mesh('rf',[(x/40-w*.62,10.28,h),(x/40+w*.62,10.28,h),(x/40,10.28,h+w*1.1)],[(0,1,2)],None,False),'T',flat('crf','#3b2f86',.95));box(x,10.15,h*.62,w*.22,.05,.7,wn,.01)
    red=velvet('vr','#c41f3a','#8a0f28');curtain(-160,150,2.2,-.02,17,red,7,seed=2);curtain(1130,1440,2.2,-.02,17,red,7,seed=3);curtain(-160,60,-.4,-.02,17,red,5,seed=4);curtain(1220,1440,-.4,-.02,17,red,5,seed=5)
    # 上の かざり幕（弓なり）
    N=5;W_=1600/N
    for k in range(N):
        x0=-160+k*W_;v=[];f=[];n=40;K=9
        for j in range(K+1):
            for i in range(n+1):u=i/n;sag=math.sin(math.pi*u);z=17.4-(1.2+2.6*sag)*j/K-1.6*(j/K);v.append(((x0+W_*u)/40,-.9-.35*math.sin(j/K*9.4)*sag-.25*sag,z))
        for j in range(K):
            for i in range(n):a=j*(n+1)+i;f.append((a,a+1,a+n+2,a+n+1))
        obj('sw',mesh('sw',v,f),'T',red)
        for i in range(0,n+1,1):p=v[K*(n+1)+i];obj('fg',lathe([(.05,-.42),(.10,-.38),(.08,0)],6),'T',g,(p[0],p[1]-.03,p[2]))
        o=sph_(.42,(x0/40,-1.3,15.4),g);curtain(x0-14,x0+14,-1.2,12.4,15.2,red,2,seed=9+k)
    spot(200,-9,20,640,3,1,42000,(1,.86,.66),.62,.7);spot(1080,-9,20,640,3,1,36000,(.85,.86,1),.62,.7);spot(640,-14,15,640,1,2,30000,(1,.95,.88),.95,.9);area(640,-10,3,26,5200,(1,.82,.66),1.35);area(640,6,17,18,2600,(.6,.55,1.),0)
    sv=velvet('sv','#a31c38','#6e0c22');r=np.random.RandomState(2)
    for j in range(3):
        for k in range(26):box(-140+k*62+(j%2)*31,-9-j*2.6,-4.6-j*.35,1.4,.5,2.3,sv,.42)
    return dict(sky=0,skyc=('#120c22','#1a1030','#0d0818'))
def sph_(r,c,m,n=24):return obj('s',lathe([(.001 if k in(0,n//2) else math.sin(k/(n//2)*math.pi)*r,-math.cos(k/(n//2)*math.pi)*r) for k in range(n//2+1)],n),'T',m,Vector(c))
def star2(x,y,z,s,m):p=[(math.sin(k/5*math.pi)*(s*.45 if k%2 else s),math.cos(k/5*math.pi)*(s*.45 if k%2 else s)) for k in range(10)];obj('st',mesh('st',[(x+a,y,z+b) for a,b in p],[tuple(range(10))],None,False),'T',m)
# ---------------- 野原
def meadow():
    H=lambda X,Y:.0*X+smooth(4,40,Y)*(1.2*fbm(X*20,Y*20,.0022,3)+.4)+smooth(40,110,Y)*(9*np.abs(fbm(X*20,Y*20,.0011,5))+2.5)-.0
    g=mat('mg',lambda t:(lambda q:{'Base Color':t.mix(.86,q[0],t.mix(t.ramp(t.noise(.16,4),.38,.66),srgb('#93d244'),srgb('#62ad38'))),'Roughness':.9,'Normal':nmap(t,q[2],1.)})(tex(t,'leafy_grass',.18)));gnd(H,g);core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(4,l3,core2,4.8,2.1),tree(5,l4,core,5.2,2.1),bush(11,l1,core),bush(12,l2,core)]
    r=np.random.RandomState(6)
    for x,y,k,s in((-150,9,1,1.9),(-30,14,0,1.8),(90,11,2,1.5),(1180,12,0,1.8),(1290,9,2,1.7),(1420,8,1,2.),(230,24,1,1.6),(1040,26,3,1.7),(380,40,0,1.8),(880,44,2,1.7)):obj('u',T[k],'T',None,(x/40,y,float(H(np.array([x/40.]),np.array([float(y)]))[0])-.1),(0,0,x),s)
    for _ in range(150):
        x,y=r.uniform(-50,85),r.uniform(48,108)
        if fbm(np.array([x*20]),np.array([y*20]),.0016,8)[0]>.02:obj('u',T[r.choice([0,1,3,0,1,2])],'T',None,(x,y,float(H(np.array([x]),np.array([y]))[0])-.2),(0,0,r.uniform(0,6)),r.uniform(1.2,1.9))
    for x,y,k in((-60,3.4,4),(40,4.2,5),(1230,3.6,4),(1330,4.4,5),(300,7,5),(1000,7.4,4)):obj('u',T[k],'T',None,(x/40,y,0),(0,0,x),1.3)
    wd=wood('fw_','#e8dcc4',.6)
    for k in range(27):
        x=-8+k*1.9
        box(x*40,6.6,0,.30,.16,1.75,wd,.05)
        for z in(.62,1.25):bev(obj('fr',boxm(1.95,.10,.22),'T',wd,(x+.95,6.52,z)),.03)
    gm_=leafmat('gm8','#8fd03a','#4f9a34',.3,.6);TT=[]
    for i in range(4):t=tuft(16,.55,.18,40+i);t.materials.clear();t.materials.append(gm_);TT.append(t)
    n=9000;p=np.stack([r.uniform(-12,45,n),np.where(r.rand(n)<.45,r.uniform(-9,-1.6,n),r.uniform(1.6,24,n))],1);scatter('g1',np.stack([p[:,0],p[:,1],H(p[:,0],p[:,1])],1),np.stack([r.normal(0,.12,n),r.normal(0,.12,n),r.uniform(0,6.3,n)],1),r.uniform(.7,1.2,n),r.randint(0,4,n),TT,'T')
    n=520;p=np.stack([r.uniform(-12,45,n),np.where(r.rand(n)<.4,r.uniform(-8,-1.9,n),r.uniform(2.,16,n))],1);F=[flower('#ffffff','#ffc21f',.5,1),flower('#ffd42e','#f08a12',.45,2),flower('#ff6f9c','#ffd84d',.5,3),flower('#a678f0','#ffe27a',.55,4)];scatter('f1',np.stack([p[:,0],p[:,1],H(p[:,0],p[:,1])],1),np.zeros((n,3)),r.uniform(1.,1.7,n),r.randint(0,4,n),F,'T');clouds(3)
    return dict()
# ---------------- 海べ
def shore():
    s1=mat('sd2',lambda t:(lambda q:(lambda p:{'Base Color':t.mix(t.ramp(p.outputs[2],.05,-.25),t.mix(.82,q[0],srgb('#fbdc9a')),srgb('#c99a5c')),'Roughness':.9,'Normal':bump(t,t.noise(.8,4),.4,.25,nmap(t,q[2],.8))})((lambda s:(t.set(s,0,t.pos()),s)[1])(t.new('ShaderNodeSeparateXYZ'))))(tex(t,'coast_sand_01',.16)))
    gnd(lambda X,Y:.10*fbm(X*20,Y*20,.02,3)*smooth(1.2,4,np.abs(Y))-3.2*smooth(8,24,Y+fbm(X*20,Y*20,.004,4)*4),s1);w=water('wt2','#1692c4','#37c6d8',.5);obj('wt',mesh('wt',[(-300,8,-.42),(340,8,-.42),(900,1400,-.42),(-900,1400,-.42)],[(0,1,2,3)]),'T',w)
    P_=[palm(k,9+k*.7) for k in range(3)]
    for x,y,k,s,a in((-70,4,0,1.1,.3),(20,7,1,1.05,.1),(1340,4.5,2,1.1,2.9),(1250,7.5,0,1.,3.1)):obj('u',P_[k],'T',None,(x/40,y,-.1),(0,0,a),s)
    crags_=[(-300,46,9),(1560,52,11),(1300,70,7),(60,82,8)]
    gr=gm('isl','#7cc23a','#4f9a34');core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3)];r=np.random.RandomState(3)
    for x,y,s in crags_:
        o=obj('cr',crag('#b9a184',int(s)%5),'T',None,(x/40,y,-.5),(0,0,s),(s*1.5,s,s*.62))
        for _ in range(16):a=r.uniform(0,6.28);d=r.uniform(0,.85)*s;obj('u',T[r.randint(2)],'T',None,(x/40+math.cos(a)*d*1.1,y+math.sin(a)*d*.6-1,s*.40*(1-(d/s)**2)+.2),(0,0,a),r.uniform(.5,.8))
    for x,y,c1 in((150,6.2,'#ff5a4a'),(1120,6.6,'#3aa0ff')):
        n=16;v=[(0,0,4.6)]+[(math.cos(k/n*6.283)*2.9,math.sin(k/n*6.283)*2.9,3.5) for k in range(n)];obj('ps',mesh('ps',v,[(0,1+k,1+(k+1)%n) for k in range(n)],None,False,[(k//2)%2 for k in range(n)]),'T',[flat('p'+c1,c1,.8),flat('pw','#fff8ea',.8)],(x/40,y,0),(.12,.05,.2));obj('pp',lathe([(.08,0),(.08,4.6)],8),'T',flat('pw','#fff8ea'),(x/40,y,0),(.12,.05,0))
    sl=flat('sail','#fff6e6',.8);hl=flat('hull','#d8412f',.4)
    for x,y in((470,60),(860,84)):obj('hl',lathe([(.001,-.2),(1.2,.1),(1.7,.9),(1.75,1.),(.001,.8)],24),'T',hl,(x/40,y,-.5),None,(2.2,.8,1.4));obj('sl',mesh('sl',[(-.1,0,1.2),(-3.2,.4,1.4),(-.1,0,8.6),(.2,0,1.2),(2.5,.4,1.5),(.2,0,7.4)],[(0,1,2),(3,4,5)],None,False),'T',sl,(x/40,y,0))
    clouds(7,8,150,(10,48));return dict()
# ---------------- 空の上
def sky():
    clouds(2,8,130,(-30,44));r=np.random.RandomState(4);m=mat('cl2',lambda t:{'Base Color':(1,1,1),'Roughness':1.,'Emission Color':(.86,.92,1.),'Emission Strength':.62})
    for k in range(60):
        x=r.uniform(-12,46);y=r.uniform(3,60);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1,location=(x if y<30 else x*2-14,y,-7.6-y*.05+r.uniform(-1,1)));o=bpy.context.object;s=r.uniform(2.4,4.6)*(1+y*.03);o.scale=(s*1.2,s,s*.62);o.data.materials.append(m);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    g=gm('isl','#8ccb3a','#5aa836');core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(4,l3,core2,4.8,2.1)]
    for x,y,z,s in((40,34,2,5.),(1290,40,6,6.),(1060,80,16,6.),(270,86,13,5.)):
        obj('ci',crag('#a98a6c',int(x)%5),'T',None,(x/40+(x/40-16)*y/34,y,z-s*.55),(math.pi,0,x),(s*1.1,s,s*.9));obj('ct',lathe([(s*1.06,-.5),(s*1.08,0),(s*.8,.45),(.001,.6)],40,wob=.04,seed=int(x)),'T',g,(x/40+(x/40-16)*y/34,y,z))
        for q in range(7):a=q*2.4;d=s*.62*math.sqrt(q/7);obj('u',T[q%3],'T',None,(x/40+(x/40-16)*y/34+math.cos(a)*d,y+math.sin(a)*d,z+.4),(0,0,a),s*.13)
    return dict()
def sea():
    w=water('wt3','#1183bd','#35c4d6',.42);obj('wt',mesh('wt',[(-60,-32,0),(95,-32,0),(1200,1800,0),(-1160,1800,0)],[(0,1,2,3)]),'T',w)
    core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3)];P_=[palm(k,9+k*.7) for k in range(3)];r=np.random.RandomState(3);sd=flat('sdd','#f4d9a0',.95)
    for x,y,s in((-260,42,9),(1530,48,10),(1180,90,8),(330,100,9),(700,150,14)):
        obj('sb',lathe([(s*1.9,-.5),(s*1.7,.12),(s*1.2,.5),(.001,.7)],48,wob=.06,seed=int(s)),'T',sd,(x/40,y,0),None,(1.15,.8,1));obj('cr',crag('#b9a184',int(s)%5),'T',None,(x/40,y,-.4),(0,0,s),(s*1.2,s*.8,s*.55))
        for _ in range(14):a=r.uniform(0,6.28);d=r.uniform(0,.8)*s;obj('u',T[r.randint(2)],'T',None,(x/40+math.cos(a)*d*.95,y+math.sin(a)*d*.5-1,s*.36*(1-(d/s)**2)+.2),(0,0,a),r.uniform(.5,.8))
        for q in(-1,1):obj('pm',P_[int(s)%3],'T',None,(x/40+q*s*1.45,y-2,.2),(0,0,.4 if q>0 else 2.7),.62)
    sl=flat('sail','#fff6e6',.8);hl=flat('hull','#d8412f',.4)
    for x,y in((520,64),(930,86)):obj('hl',lathe([(.001,-.2),(1.2,.1),(1.7,.9),(1.75,1.),(.001,.8)],24),'T',hl,(x/40,y,-.1),None,(2.2,.8,1.4));obj('sl',mesh('sl',[(-.1,0,1.2),(-3.2,.4,1.4),(-.1,0,8.6),(.2,0,1.2),(2.5,.4,1.5),(.2,0,7.4)],[(0,1,2),(3,4,5)],None,False),'T',sl,(x/40,y,.3))
    clouds(9,9,170,(14,56));return dict()
def tunnel():
    o=meadow_base(18);st=mat('stn',lambda t:(lambda q:{'Base Color':t.mix(.45,q[0],srgb('#c9b08c')),'Roughness':.9,'Normal':nmap(t,q[2],1.)})(tex(t,'castle_brick_02_white',.3)));bk=flat('in_','#120b1c',1.);X=[(x-640)/40 for x in(330,640,950)]
    g=gm('mgg','#86cf40','#5aa832');n=90;m=26;v=[];f_=[]
    def hill(x):return 10.2*max(0,1-(abs(x)/17.5)**2.3)
    # 山の 手前の 面は トンネルの 口で くりぬく
    for i in range(n+1):
        x=-17.5+35*i/n
        for j in range(m+1):q=j/m;z=hill(x)*q;v.append((x+16,1.3+3.6*(1-(1-q)**.5) if q<1 else 6.5,z))
    def inh(x,z):return any(abs(x-c)<1.72 and z<2.1 or (x-c)**2+(z-2.1)**2<1.72**2 for c in X)
    for i in range(n):
        for j in range(m):
            a=i*(m+1)+j;x=v[a][0]-16+.19;z=(v[a][2]+v[a+1][2])/2
            if not inh(x,z):f_.append((a,a+m+1,a+m+2,a+1))
    obj('hl',mesh('hl',v,f_),'T',g);obj('hb',mesh('hb',[(-2,6.5,0),(34,6.5,0),(16,22,0)]+[(16+x,7+.0*x,hill(x)*.99) for x in(-15,-8,0,8,15)],[(0,1,2)]),'T',g)
    for c in X:
        n2=22;pts=[(-2.0,0)]+[(-2.0*math.cos(k/n2*math.pi),2.1+2.0*math.sin(k/n2*math.pi)) for k in range(n2+1)]+[(2.0,0)]
        for k in range(15):
            a=(k+.5)/15*math.pi;bev(obj('ar',boxm(.52,1.3,.66,-.33),'T',st,(16+c-2.0*math.cos(a),1.3,2.1+2.0*math.sin(a)),(0,math.pi/2+a+math.pi/2*0,0)),.08)
        for z in(.38,1.12,1.84):[bev(obj('ar',boxm(.62,1.3,.70,-.35),'T',st,(16+c+e*2.0,1.3,z)),.08) for e in(-1,1)]
        box((16+c)*40,3.4,0,4.4,.2,4.6,bk,.01)
    core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),bush(12,l2,core)]
    for x,k,s in((-13,1,.5),(-9.5,2,1.),(-3.2,0,.55),(3.4,2,1.1),(9.,1,.5),(13.2,0,.45)):obj('u',T[k],'T',None,(16+x,5.4,hill(x)-.35),(0,0,x),s)
    return dict()
def sushiya():
    wd=wood('sw1','#d9a566',.55);dw=wood('sw2','#6d4022',.6);pl=flat('shk','#f3e6c8',.95);box(640,6,0,60,.3,26,pl,.01)
    for x in range(-200,1500,170):box(x,5.7,0,.34,.3,26,dw,.04)
    for z in(11.4,16.6):box(640,5.6,z,60,.4,.5,dw,.06)
    pp=flat('ppr','#fffaf0',.9);ink=flat('ink_','#2a1c14',.9);rd=flat('rdd','#d8362a',.6)
    for k,x in enumerate(range(-30,1330,150)):
        box(x,5.35,12.35,1.5,.06,3.6,pp,.02)
        for q in range(4):box(x,5.28,15.1-q*.75,.62+.2*((k+q)%3),.03,.13,ink,.005);box(x+(-5 if q%2 else 5),5.28,14.86-q*.75,.13,.03,.42,ink,.005)
        box(x,5.28,12.52,.7,.03,.34,rd,.005)
    nv=velvet('nrn','#22407e','#182e60')
    for k in range(9):curtain(-160+k*200,20+k*200,3.4,16.2,20.6,nv,2,seed=k+2)
    lt=mat('lnt',lambda t:{'Base Color':srgb('#ff6a3a'),'Emission Color':(1,.42,.14),'Emission Strength':1.9});bk=flat('blk','#231a1c',.5)
    for x in(60,380,900,1220):obj('ln',lathe([(.45,-1.05)]+[(1.0*math.sin(.5+q/14*2.14)*(1+.05*(q%2)),-1.0+q/14*2.0) for q in range(15)]+[(.45,1.05)],30),'T',lt,(x/40,2.6,13.3));[obj('lc',lathe([(.001,0),(.5,0),(.5,.2),(.001,.2)],24),'T',bk,(x/40,2.6,13.3+z)) for z in(-1.2,1.0)];obj('lr',lathe([(.03,0),(.03,6)],6),'T',bk,(x/40,2.6,14.4))
    box(640,2.4,-1.2,60,3.2,6.6,wd,.12);box(640,.72,5.1,60,.2,.5,dw,.05);ml=mat('mtl',lambda t:{'Base Color':(.62,.66,.72),'Metallic':.85,'Roughness':.32});box(640,2.3,5.4,60,2.2,.14,ml,.05);fl=mat('tlf',lambda t:(lambda q:{'Base Color':t.mix(.5,q[0],srgb('#a5673c')),'Roughness':.4,'Normal':nmap(t,q[2],.6)})(tex(t,'brown_planks_03',.2)));box(640,-12,-.6,60,27,.6,fl,.02)
    area(640,-12,18,30,2600,(1,.86,.68),.7);area(640,-20,8,30,1500,(1,.9,.8),1.2);area(640,-6,12,24,2400,(1,.88,.72),1.1)
    for x in(60,380,900,1220):
        l=bpy.data.lights.new('p','POINT');l.energy=160;l.color=(1,.6,.3);l.shadow_soft_size=.8;o=bpy.data.objects.new('p',l);o.location=(x/40,.9,13.);bpy.context.scene.collection.objects.link(o)
    return dict(sky=0,exp=1.75)
def meadow_base(ymin):
    r=np.random.RandomState(6);g=mat('mg',lambda t:(lambda q:{'Base Color':t.mix(.86,q[0],t.mix(t.ramp(t.noise(.16,4),.38,.66),srgb('#93d244'),srgb('#62ad38'))),'Roughness':.9,'Normal':nmap(t,q[2],1.)})(tex(t,'leafy_grass',.18)));H=lambda X,Y:smooth(20,90,Y)*(6*np.abs(fbm(X*20,Y*20,.0011,5))+1.5);gnd(H,g)
    core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(4,l3,core2,4.8,2.1),tree(5,l4,core,5.2,2.1)]
    for _ in range(130):x,y=r.uniform(-45,80),r.uniform(ymin+8,95);obj('u',T[r.choice([0,1,3,0,1,2])],'T',None,(x,y,float(H(np.array([x]),np.array([y]))[0])-.2),(0,0,r.uniform(0,6)),r.uniform(1.2,1.9))
    gm_=leafmat('gm8','#8fd03a','#4f9a34',.3,.6);TT=[]
    for i in range(4):t=tuft(16,.55,.18,40+i);t.materials.clear();t.materials.append(gm_);TT.append(t)
    n=1500;p=np.stack([r.uniform(-12,45,n),np.where(r.rand(n)<.5,r.uniform(-16,-9.5,n),r.uniform(.2,1.2,n)),np.zeros(n)],1);scatter('g1',p,np.zeros((n,3)),r.uniform(.6,1.,n),r.randint(0,4,n),TT,'T');clouds(3)
ALLF=dict(tunnel=tunnel,sushiya=sushiya,sea=sea,stage=stage,meadow=meadow,shore=shore,sky=sky)
def gof(n,W,spp):
    reset();COL.clear();_rk.clear();lib._as.clear();lib._im.clear();lib._mn.clear();random.seed(3);t=time.time();o=ALLF[n]() or {}
    if o.get('sky',1):sun(**o.get('sun',dict(d=(-.45,-.62,.62))));world(**o.get('w',dict(top=(.16,.42,.95),hor=(.72,.88,1.))))
    else:world(top=(.05,.05,.10),hor=(.08,.07,.13),gr=(.04,.03,.05))
    camf()
    if 'tmp' in COL:bpy.context.scene.collection.children.unlink(COL.pop('tmp'))
    s=bpy.context.scene;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','4'));s.render.resolution_x=W;s.render.resolution_y=int(W*(FY1-FY0)/(FX1-FX0));s.render.resolution_percentage=100;s.cycles.samples=spp;s.render.film_transparent=True;s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_depth='16';s.render.image_settings.color_mode='RGBA';f=f'{S}/w/f_{n}.exr';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    import OpenEXR;from PIL import Image;from comp import tone
    c=OpenEXR.File(f).channels();a=(c['RGBA'].pixels if 'RGBA' in c else np.dstack([c[k].pixels for k in 'RGBA'])).astype('f4');al=np.clip(a[...,3:],0,1);im=np.clip(tone(np.maximum(a[...,:3]/np.maximum(al,1e-3),0)*.95*o.get('exp',1)),0,1)**.84
    # 空は 絵の 後から 重ねる（上は こい青、地平は 白く あたたかい）
    h=im.shape[0];yy=(FY0+(np.arange(h)+.5)/h*(FY1-FY0))[:,None,None];sk=o.get('skyc',('#2f8fe8','#8fd0fa','#eaf6ff'));k=np.clip((yy+150)/(o.get('hz',400)+150),0,1);C_=[np.array(srgb(q)[:3])**(1/2.2) for q in sk];im=im*al+(1-al)*np.where(k<.6,C_[0]+(C_[1]-C_[0])*k/.6,C_[1]+(C_[2]-C_[1])*(k-.6)/.4);im=np.clip(im,0,1);Image.fromarray((im*255+.5).astype('uint8')).save(f'{S}/w/f_{n}.png');os.remove(f);print('描いた',n,round(time.time()-t),'秒',flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]:gof(n,*((2280,30) if Q=='hi' else (760,10)))
