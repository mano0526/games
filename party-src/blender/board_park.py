# にじいろ遊園地：石だたみの 広場、メリーゴーラウンド・大テント・コースター・お城の門（観覧車は ゲーム側で 回す）
from parts import *
import base as B_
J,N,ND,SEG,LP,R=setup('park',23);FE=(560,520);CA_=(1180,390);TE=(720,800);LAMPS=[]
def HF(x,y):
    e=inside(x,y)+118+fbm(x,y,.010,3)*30+fbm(x,y,.05,4,2)*5;top=2.4+fbm(x,y,.006,5,3)*.18+2.2*smooth(20,-40,y);z=-3+(top+3)*smooth(-24,16,np.maximum(e,(170-y)*.8+fbm(x,y,.007,15,4)*70-60*np.abs((x-920)/900)**2*2))
    for a,b,r,h in((-170,560,110,4),(2050,520,120,4),(-120,1190,100,3.4),(2020,1200,120,4),(900,1340,80,3)):ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.018,int(abs(a))%97)*24;z=np.maximum(z,-3+(3+h)*smooth(-20,18,ee))
    d=dpath(x,y);pl=np.minimum.reduce([np.hypot(x-FE[0],(y-FE[1]-70)*1.2)-150,np.hypot(x-CA_[0],(y-CA_[1])*1.1)-118,np.hypot(x-TE[0],(y-TE[1])*1.1)-122,np.hypot(x-1400,(y-560)*1.1)-90,segdist(x,y,[((560,640),(720,720)),((1180,480),(1000,430)),((1180,480),(1390,560)),((560,640),(440,900)),((1390,560),(1590,600)),((560,420),(660,220)),((1180,300),(1170,210))])[0]-26])+fbm(x,y,.05,61,2)*4
    k=smooth(20,0,pl)*smooth(10,40,e);z=z*(1-k)+2.42*k;return z,dict(path=smooth(31.5,28.5,d+fbm(x,y,.09,11,2)*1.5),near=smooth(80,30,d),plaza=smooth(3,-3,pl),star=np.arctan2(y-CA_[1],x-CA_[0]))
L,nz=land(HF,2.3);B_.L=L
def ground(t):
    p=t.attr('path');q=t.attr('plaza');sp=t.new('ShaderNodeSeparateXYZ');t.set(sp,0,t.pos());z=sp.outputs[2];nz_=t.nz();g,gr,gn=tex(t,'leafy_grass',.16);g=t.mix(.82,g,t.mix(t.ramp(t.noise(.10,3),.35,.7),srgb('#86cc4a'),srgb('#4fa84a')))
    a,ar,an=tex(t,'rock_face_03',.10);a=t.hsv(t.mix(.5,a,srgb('#c2a98c')),.5,.9,1.1);k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.1,5),.5),.25)),.76,.62);c=t.mix(k,g,a)
    c2,cr2,cn2=tex(t,'castle_brick_02_white',.12);ck=t.new('ShaderNodeTexChecker');t.set(ck,'Scale',.62);t.set(ck,0,t.pos());pc=t.mix(.62,t.hsv(c2,.5,.5,1.25),t.mix(ck.outputs[1],srgb('#ffe3c2'),srgb('#f6b9a4')));c=t.mix(t.ramp(t.m('MULTIPLY',q,t.m('SUBTRACT',1,q)),.04,.22),c,srgb('#b98a6a'));qq=t.ramp(q,.5,.7);c=t.mix(qq,c,pc)
    c1,cr,cn=tex(t,'cobblestone_floor_04',.17);c1=t.mix(.5,t.hsv(c1,.5,.8,1.6),srgb('#f2dcc4'));c=t.mix(t.ramp(t.m('MULTIPLY',p,t.m('SUBTRACT',1,p)),.04,.22),c,srgb('#d0607a'));pp=t.ramp(p,.55,.72);c=t.mix(pp,c,c1);c=t.mix(t.ramp(z,.30,.02),c,t.hsv(c,.5,1.1,.65));c=t.mix(t.m('MULTIPLY',t.ramp(z,-.5,-2.6),.8),c,srgb('#5fa09a'))
    return {'Base Color':c,'Roughness':t.mix(t.m('MAXIMUM',pp,qq),(.9,)*3,(.62,)*3),'Normal':nmap(t,t.mix(pp,t.mix(qq,t.mix(k,gn,an),cn2),cn),1.)}
L.mesh(mat('ground',ground))
gm=leafmat('grass','#8fd04a','#58a23a',.4);B_.gm=gm;TU=[tuft(16,.40,.16,i) for i in range(4)];[m.materials.append(gm) for m in TU];A=lambda xy,k=None:L.at(xy[:,0],xy[:,1],k)
n=220000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-560,1420,n)],1);xy=xy[(A(xy)>1.9)&(A(xy,L.M['path'])<.1)&(A(xy,L.M['plaza'])<.1)&(L.slope(xy[:,0],xy[:,1])<.85)][:52000];scatter('gr',P3(xy,-.03),np.stack([R.normal(0,.15,len(xy)),R.normal(0,.15,len(xy)),R.uniform(0,6.3,len(xy))],1),R.uniform(.7,1.2,len(xy))*(1-.42*A(xy,L.M['near'])),R.randint(0,4,len(xy)),TU,'T')
FL=[flower('#ff5a8a','#ffe05a',.6,1,5,.20),flower('#ffd42e','#f08a12',.5,2,5,.18),flower('#8a7bff','#fff2a0',.55,3,5,.18),flower('#ffffff','#ffc21f',.5,4,5,.17)]
n=26000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-500,1400,n)],1);xy=xy[(fbm(xy[:,0],xy[:,1],.017,33,3)>.18)&(A(xy)>2.)&(A(xy,L.M['path'])<.05)&(A(xy,L.M['plaza'])<.05)][:2800];scatter('fl',P3(xy),np.stack([R.normal(0,.1,len(xy)),R.normal(0,.1,len(xy)),R.uniform(-.6,.6,len(xy))],1),R.uniform(1.,1.5,len(xy)),((fbm(xy[:,0],xy[:,1],.006,44,2)+1)*2.6).astype(int)%4,FL,'T')
discs(tinted('rim','castle_brick_02_white',.35,'#ffd9c2',.7,dirt=.2,val=1.15))
gd=GOLD();wh=flat('white','#fff8ee',.35);rd=flat('red','#e8394a',.35);bl=flat('blue','#2f7fe0',.35);yl=flat('yel','#ffc22e',.35);pk=flat('pink','#ff7ab6',.35);gr_=flat('teal','#2fc0a8',.35);bulb=glow('bulb','#ffe9a0',3.2)
def bulbs(put,R0,h,n,r=.10,arc=6.283):
    for j in range(n):a=j/n*arc;put(ball(r,10),bulb,(math.cos(a)*R0,math.sin(a)*R0,h))
# ---- メリーゴーラウンド
def horse(put,x,y,h,a,m):   # 木馬
    M=lambda dx,dz:(x+math.cos(a)*dx,y+math.sin(a)*dx,h+dz)
    q=put(ball(.36,20),m,M(0,0),(0,0,a));q.scale=(1.35,.75,.85);q=put(ball(.22,16),m,M(.52,.42),(0,0,a));q.scale=(1.45,.8,.85);put(lathe([(.17,0),(.14,.55)],12),m,M(.34,.02),(0,.45,a));put(lathe([(.04,-1.1),(.04,1.5),(.09,1.55),(.001,1.7)],8),gd,(x,y,h))
    for s in(-1,1):
        for dx,ry in((.32,.5),(-.32,-.4)):put(lathe([(.09,-.55),(.10,0)],8),m,(x+math.cos(a)*dx-math.sin(a)*.17*s,y+math.sin(a)*dx+math.cos(a)*.17*s,h-.12),(0,ry,a))
    put(boxm(.42,.56,.12,.20),gd,M(-.05,0),(0,0,a),bv=.03);put(lathe([(.10,0),(.05,.4),(.01,.6)],8),yl,M(-.45,.1),(0,-2.2,a))
def carousel(x,y,c):
    z=G(x,y);put=putter(x,y,z,0,1.,c);put(lathe([(4.1,-.3),(4.1,.35),(3.9,.5),(.001,.5)],56),rd);put(torus(4.1,.10),gd,(0,0,.40));put(lathe([(.95,.5),(.85,4.6)],24),wh)
    for j in range(8):a=j/8*6.283;put(boxm(.44,.06,2.6,.8),[pk,bl,yl,gr_][j%4],(math.cos(a)*.92,math.sin(a)*.92,0),(0,0,a+1.57),bv=.02)
    for j in range(8):a=j/8*6.283+.2;horse(put,math.cos(a)*3.35,math.sin(a)*3.35,1.55+.30*math.sin(j*2.1),a+1.57,[wh,pk,wh,bl,wh,yl,wh,gr_][j])
    stripes([(2.55,4.35),(2.6,4.6),(1.9,5.3),(1.0,6.0),(.30,6.5)],12,('#e8394a','#fff8ee'),c,put,4)
    for j in range(24):a=j/24*6.283;put(lathe([(.001,-.30),(.30,-.02),(.32,.16),(.001,.18)],12),[gd,pk][j%2],(math.cos(a)*2.5,math.sin(a)*2.5,4.3))
    bulbs(put,2.68,4.62,22);bulbs(put,4.12,.52,30);put(lathe([(.30,6.4),(.36,6.6),(.10,6.8),(.06,7.4),(.20,7.55),(.001,7.8)],16),gd);KEEP.append((x,y,105));LAMPS.append((x,y+50,1.3))
carousel(*CA_,'P1')
# ---- 大テント
def bigtop(x,y,c):
    z=G(x,y);put=putter(x,y,z,0,1.,c);stripes([(4.0,0),(3.9,1.9)],12,('#2f7fe0','#fff8ee'),c,put,4);stripes([(4.45,1.7),(4.4,2.0),(2.9,3.2),(1.6,4.3),(1.15,5.0)],12,('#2f7fe0','#fff8ee'),c,put,4,pl=.02);stripes([(1.15,5.0),(1.10,5.7)],12,('#ffc22e','#fff8ee'),c,put,4);stripes([(1.38,5.6),(.8,6.3),(.08,7.0)],12,('#2f7fe0','#fff8ee'),c,put,4)
    put(boxm(1.9,.3,1.75,0,.8),flat('dark','#2a1830',.95),(0,-3.95,0))
    for s in(-1,1):put(mesh('ct',[(s*.05,-4.12,1.9),(s*1.15,-4.12,1.9),(s*1.1,-4.16,0),(s*.72,-4.16,.7)],[(0,1,2,3)],None,False),rd,th=.06)
    bulbs(put,4.5,1.98,30);put(lathe([(.05,6.9),(.04,8.3)],8),gd);put(mesh('fg',[(0,0,8.3),(1.1,.1,8.0),(0,0,7.7)],[(0,1,2)],None,False),rd,th=.03);KEEP.append((x,y,108));LAMPS.append((x,y+70,1.3))
bigtop(*TE,'P0')
# ---- コースター：近道の うえを うねる レール
bp=np.array([ND[J['J']]]+[ND[i] for i in J['bids']]+[ND[J['M']]],float);from scipy.interpolate import CubicSpline
cs=CubicSpline(np.arange(len(bp)),bp);K=150;u=np.linspace(.6,len(bp)-1.6,K);xy=cs(u);tg=cs(u,1);tg/=np.linalg.norm(tg,axis=1)[:,None];nn=np.stack([tg[:,1],-tg[:,0]],1);nn=nn*np.sign(-nn[:,1:2]+1e-9);xy=xy+nn*96
hz=3.4+2.6*np.sin(np.linspace(0,9.5,K))**2+1.6*np.exp(-((np.linspace(0,1,K)-.30)/.09)**2);C_=np.stack([xy[:,0]/U,-xy[:,1]/U,np.maximum(L.at(xy[:,0],xy[:,1]),2.)+hz],1);T_=np.gradient(C_,axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];S_=np.cross(T_,[0,0,1.]);S_/=np.linalg.norm(S_,axis=1)[:,None]
def tube(Pn,r,m,c,k=8):
    v=[];f=[]
    for i,p in enumerate(Pn):
        t=Pn[min(i+1,len(Pn)-1)]-Pn[max(i-1,0)];t=t/np.linalg.norm(t);a=np.cross(t,[0,0,1.]);a/=np.linalg.norm(a);b=np.cross(a,t);v+=[tuple(p+(a*math.cos(q)+b*math.sin(q))*r) for q in np.arange(k)/k*6.283]
    for i in range(len(Pn)-1):f+=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for j in range(k)]
    obj('tb',mesh('tb',v,f),c,m)
for s in(-1,1):tube(C_+S_*s*.42,.09,rd,'P1')
tube(C_-np.array([0,0,.42]),.13,wh,'P1')
for i in range(0,K,2):a=C_[i]-S_[i]*.46;b=C_[i]+S_[i]*.46;tube(np.array([a,C_[i]-np.array([0,0,.38]),b]),.045,wh,'P1',5)
for i in range(4,K,10):
    x,y=C_[i][0]*U,-C_[i][1]*U
    if np.min(np.hypot(ND[:,0]-x,ND[:,1]-y))<34:continue
    for s in(-1,1):tube(np.array([[C_[i][0]+S_[i][0]*s*1.0,C_[i][1]+S_[i][1]*s*1.0,G(x,y)-.3],[C_[i][0],C_[i][1],C_[i][2]-.45]]),.08,bl,'P1',6)
    KEEP.append((x,y,26))
for k in range(4):
    i=48+k*5;p=C_[i]+np.array([0,0,.12]);a=math.atan2(T_[i][1],T_[i][0]);e=-math.asin(T_[i][2]);co=[rd,yl,gr_,pk][k];q=obj('cr',boxm(1.15,.95,.55,0,1.08),'P1',co,p,(0,e,a));bev(q,.10);q=obj('cs',boxm(.8,.72,.10,.52),'P1',flat('dark','#2a1830',.9),p,(0,e,a));q=obj('cg',boxm(1.2,.98,.10,.05),'P1',gd,p,(0,e,a))
# ---- 観覧車の 台（輪は ゲーム側）
z=G(*FE);put=putter(FE[0],FE[1],z,0,1.,'P1');put(boxm(7.5,3.4,.5,-.2),bl,bv=.08);put(boxm(7.0,2.9,.2,.3),wh,bv=.05)
for s in(-1,1):
    for sy in(-1,1):tube(np.array([[FE[0]/U+s*2.6,-FE[1]/U+sy*1.2,z+.3],[FE[0]/U,-FE[1]/U+sy*.75,z+7.6]]),.17,wh,'P1' if sy>0 else 'P1',10)
KEEP.append((FE[0],FE[1],105));LAMPS.append((FE[0],FE[1]+60,1.5))
# ---- お店・ふうせん・コーヒーカップ・ベンチ
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#ff5a8a' if k==0 else '#2fa8e0');KEEP.append((x,y-74,70));LAMPS.append((x,y-60,.8))
def cups(x,y,c):
    z=G(x,y);put=putter(x,y,z,0,1.,c);put(lathe([(3.0,-.2),(3.0,.25),(2.85,.35),(.001,.35)],48),pk);put(torus(3.0,.08),gd,(0,0,.28))
    for j,m in enumerate((bl,yl,gr_,rd)):
        a=j/4*6.283+.5;p=(math.cos(a)*1.75,math.sin(a)*1.75,.35);put(lathe([(.95,0),(1.0,.08),(.5,.14),(.55,.22),(.92,.85),(.98,.90),(.90,.90),(.5,.35),(.001,.32)],32),wh if j%2 else m,p);put(lathe([(.96,.60),(.97,.70),(.94,.72)],32),m if j%2 else wh,p);put(lathe([(.86,.70),(.001,.70)],28),flat('cocoa','#7a4326',.25),p);put(torus(.24,.07,20,8),wh if j%2 else m,(p[0]+math.cos(a)*1.02,p[1]+math.sin(a)*1.02,.88),(math.pi/2,0,a))
    KEEP.append((x,y,82));LAMPS.append((x,y+30,1.))
cups(1400,560,'P0')
def bal(x,y,c,n=7):
    z=G(x,y);put=putter(x,y,z,0,1.,c);r=np.random.RandomState(int(x));put(boxm(1.1,.7,.9,.1),rd,bv=.06);put(boxm(1.25,.85,.1,1.0),gd,bv=.03)
    for j in range(n):p=(r.uniform(-.75,.75),r.uniform(-.3,.3),3.0+r.uniform(0,1.3));m=[rd,bl,yl,gr_,pk][j%5];q=put(ball(.42,20,1.18),m,p);tube(np.array([[x/U+p[0],-y/U+p[1],z+p[2]-.48],[x/U+p[0]*.4,-y/U+p[1]*.4,z+1.9],[x/U,-y/U,z+1.05]]),.014,wh,c,4)
    KEEP.append((x,y,32))
for x,y in((900,300),(1010,620),(400,760),(1500,330),(1300,500),(880,470),(560,960),(960,880),(1240,840)):
    if G(x,y)>2 and clear(x,y,4.6,34) and free(x,y,10):bal(x,y,'P0')
    else:print('木 ふうせん なし',x,y)
# ---- うしろの お城の門と 旗
for i,(x,h) in enumerate(((430,6.5),(620,8.5),(1000,9.5),(1240,9.5),(1500,7.))):tower(x/U,60/U,G(x,-60),1.5 if h<9 else 1.8,h,'P1',stone('gst',['#ffe0ee','#e4e6ff'][i%2],.75,.32),roofm(['rfA','rfB'][i%2],['#e85a9a','#5a7bf0'][i%2]),1.5,False,3,i);KEEP.append((x,-60,60));LAMPS.append((x,-30,.8))
wall(430/U,60/U,1500/U,60/U,min(G(x,-60) for x in range(430,1500,60)),3.4,1.0,'P0',stone('gst2','#fff0e0',.75,.32))
fc=['#ff5a6a','#ffc22e','#4fb0f0','#7bd36a','#c07bff']
def bunting(a,b,c):
    a,b=np.array(a),np.array(b);n=max(5,int(np.linalg.norm(b-a)/.62));pts=[a+(b-a)*(i/n)-np.array([0,0,1.])*4*.55*(i/n)*(1-i/n) for i in range(n+1)];tube(np.array(pts),.02,wh,c,4)
    for i in range(n):p,q=pts[i],pts[i+1];m=(p+q)/2;obj('bf',mesh('bf',[tuple(p),tuple(q),(m[0],m[1],m[2]-.55)],[(0,1,2)],None,False),c,flat('b'+fc[i%5],fc[i%5],.7))
# ---- 街灯（夜は ゲームで 光る）＋ 旗かざり
LP_=[]
for i in range(1,J['N'],5):
    x,y=ND[i];v=np.array([x,y])-LP.mean(0);v/=np.linalg.norm(v);x,y=np.array([x,y])+v*56
    if G(x,y)>1.8 and clear(x,y,3.6,16) and free(x,y,-10):lamp(x/U,-y/U,G(x,y),'P0',3.0);LAMPS.append((x,y,1.));LP_.append((x/U,-y/U,G(x,y)+2.9));KEEP.append((x,y,16))
for x,y in((880,740),(1010,330),(420,640),(860,560),(1290,650),(620,960)):
    if clear(x,y,3.6,16) and free(x,y,0):lamp(x/U,-y/U,G(x,y),'P0',3.0);LAMPS.append((x,y,1.))
for a,b in zip(LP_,LP_[1:]):
    if np.hypot(a[0]-b[0],a[1]-b[1])<22 and a[1]>-18 and b[1]>-18:bunting(a,b,'P0')
# ---- 木・かりこみ
core=flat('core','#2f5a22',.9);TR=[tree(20+i,leafmat('lt%d'%i,*c,.4,.5),core,h,w) for i,(c,h,w) in enumerate(((('#8fcf4a','#4f9a34'),4.6,1.8),(('#6fbf52','#3f8a3e'),5.2,2.0),(('#ffb0d0','#e87aa8'),4.4,1.7)))];top=[join([obj('b',lathe([(.8*math.sin(t)+.0001,.9-.8*math.cos(t)) for t in np.linspace(0,math.pi,16)],24),'tmp',core)]+leafcloud([(0,0,.9,.88)],1500,.20,40,leafmat('lbx','#7fc94a','#3f8f34',.35,.4),core),'top','tmp')]
d1=lambda x,y:dpath(np.array([float(x)]),np.array([float(y)]))[0];sl=lambda x,y:L.slope(np.array([float(x)]),np.array([float(y)]))[0];ok=lambda x,y,h,w:G(x,y)>1.9 and G(x,y,L.M['plaza'])<.1 and d1(x,y)>52 and sl(x,y)<1. and clear(x,y,h,w)
p=poisson(200,(-420,2280,-560,1420),50,lambda x,y:ok(x,y,5.4,44) and free(x,y,18),18);spread('tr',p,TR,(.72,1.05),19);b=poisson(90,(80,1760,60,1120),36,lambda x,y:ok(x,y,1.7,18) and free(x,y,2),23);spread('tp',b,top,(.6,.95),24);print('木',len(p),len(b),flush=True)
finish(w1='#1186c8',w2='#5fe4e0',pet='#ffd0e4',lamps=[[round(a),round(b),c] for a,b,c in LAMPS][:32],ferris=[FE[0],FE[1],round((z+7.6)*U,1)]);sun();world();camera()
if __name__=='__main__':go()
