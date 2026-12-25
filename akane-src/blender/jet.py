# 戦闘機2種（どちらも 実在の機体ではない 独自の形）。WHO=yatagarasu|nosuri
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from lib import *
WHO=os.environ.get('WHO','yata');RES=int(os.environ.get('RES','4096'))
reset()
A=WHO=='yata'
# 部品番号 0胴 1主翼 2尾翼(垂直) 3水平尾翼/カナード 4ノズル 5吸気口の中 6操縦席 7ミサイル 8細部 9キャノピーの枠 10吸気口のふち 11座席と操縦士
S=np.linspace(0,1,64)**1.15
if A:
    L=18.9
    X=[0,.35,1.1,2.3,3.6,5.0,6.4,8,10,12.5,15,17,18.4,18.9]
    W=[.015,.12,.33,.56,.72,.84,.95,1.0,1.02,.98,.8,.5,.22,.10]
    T=[.01,.09,.23,.38,.50,.66,.90,.96,.92,.84,.68,.45,.22,.10]
    B=[.01,.09,.23,.38,.50,.56,.58,.56,.54,.50,.42,.3,.16,.08]
    Zc=[-.18,-.17,-.12,-.05,0,0,0,0,0,0,.02,.06,.1,.12]
    PT=[2,1.9,1.75,1.7,1.75,1.8,1.9,2,2,2.1,2.1,2,2,2]
else:
    L=20.4
    X=[0,.4,1.3,2.6,4.0,5.6,7.2,9,11,13.5,16,18,19.6,20.4]
    W=[.015,.14,.36,.56,.68,.74,.82,.92,.98,.95,.8,.55,.25,.08]
    T=[.01,.13,.33,.48,.58,.72,.92,1.0,.98,.88,.7,.48,.24,.08]
    B=[.01,.13,.33,.48,.56,.6,.6,.58,.55,.5,.42,.3,.16,.06]
    Zc=[-.42,-.40,-.30,-.16,-.04,0,0,0,0,0,.04,.1,.14,.16]
    PT=[2]*14
xs=S*L;f=lambda a:smooth_interp(X,a,xs)
w,t,b,zc,pt=map(f,(W,T,B,Zc,PT))
parts=[loft('core',xs,[ring(w[i],t[i],b[i],pt[i],2.0,64,zc[i]) for i in range(len(xs))])]
# エンジンの胴（左右）
ex=np.linspace(0,1,26)
if A: E0,E1,ey0,ey1,er=5.9,16.3,1.22,.98,.60
else: E0,E1,ey0,ey1,er=6.6,17.6,1.12,1.18,.62
def nac(i,k=1.0):
    u=ex[i];x=E0+(E1-E0)*u;y=ey0+(ey1-ey0)*smooth_interp([0,.5,1],[0,.6,1],u);s=smooth_interp([0,.45,.8,1],[0,.55,.95,1],u)
    hw=(.47*(1-s)+er*s)*k;zt=(.50*(1-s)+er*s)*k;zb=(.50*(1-s)+er*s)*k;p=5*(1-s)+2*s;c=(-.36 if A else -.55)*(1-s)+(-.02)*s
    return x,ring(hw,zt,zb,p,p,64,c,y)
rk=.75 if A else .55
def rake(x,r,u):  # 吸気口は 上のふちが 前へ出た 斜めの口
    m=max(0,1-u*5);c=r[:,1];return x-(c-c.mean())*rk*m*(1 if A else .8)-(-(r[:,0]-ey0))*0.35*m
N0=3
R=[nac(i) for i in range(len(ex))]
parts.append(loft('nacL',[rake(x,r,ex[i]) for i,(x,r) in enumerate(R)][N0:],[r for x,r in R][N0:]))
parts.append(mirror(parts[-1]))
# 翼と胴を なめらかに つなぐ ふくらみ
def lens(x0,x1,yw,th,z=0,n=30,front=1.6):
    u=np.linspace(.01,.99,n);prof=np.sin(np.pi*u**(1/front))**.8
    return loft('lens',x0+(x1-x0)*u,[ring(yw*q,th*q,th*q,1.25,1.25,56,z) for q in prof])
if A:parts+=[lens(5.0,16.6,2.1,.40,-.02,front=2.1),lens(7.2,17.6,1.9,.5,.02)]
else:parts+=[lens(5.8,18.2,2.1,.42,0,front=2.1),lens(8,19.2,2.0,.5,.02)]
body=join(parts,'body');remesh(body,.028,8,70000,0)
# 操縦席の穴
cx0,cx1=(2.75,5.75) if A else (2.95,5.95)
czb=.28 if A else .34
tub=box('tubcut',((cx0+cx1)/2+.05,0,czb+.55),(cx1-cx0-.5,.74,1.1),0,.12);cut(body,tub);tag(body,0)
P=[body]
# キャノピー（ガラス）
def cano(k=1,u0=.0,u1=1.,n=30,m=33,name='glass',pid=9):
    V=[];F=[];us=np.linspace(u0,u1,n)
    for u in us:
        x=cx0-.12+(cx1-cx0+.75)*u;q=np.sin(np.pi*np.clip(u,.0001,.9999)**.78)**.62
        hw=(.47*q+.015)*k;h=(.82 if A else .86)*q*k
        base=np.interp(x,xs,zc+t)*.80-.06
        for a in np.linspace(0,np.pi,m):V.append((x,hw*np.cos(a)*(1+.06*np.sin(a)),base+h*np.sin(a)**.92))
    for i in range(n-1):
        for j in range(m-1):F.append((i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j))
    return mk(name,V,F,pid)
glass=cano(1);
def bow(u,wd=.05,k=1.012):
    o=cano(k,u-wd/3.7,u+wd/3.7,3,33,'bow',9);mod(o,'SOLIDIFY',thickness=.022,offset=0);tag(o,9);return o
P+=[bow(.36,.045),bow(.985,.05)]
# 枠のすそ（左右のレール）
for sg in(1,-1):
    pts=[]
    for u in np.linspace(.03,.97,26):
        x=cx0-.12+(cx1-cx0+.75)*u;q=np.sin(np.pi*u**.78)**.62;pts.append((x,sg*(.47*q+.02),np.interp(x,xs,zc+t)*.80-.045))
    P.append(tube('rail',pts,.028,9,8))
# 主翼
if A:
    st=[(1.0,7.0,15.3,.050,0),(1.9,8.15,15.45,.046,0),(6.35,13.05,15.75,.034,-.05),(6.75,13.9,15.7,.030,-.055)]
    lx=[(.55,3.7,9.5,.030,.02),(1.0,5.0,9.6,.030,.01),(1.9,8.15,10.5,.034,0)]
    hinge=((13.95,2.0,0),(14.75,5.9,-.045))
else:
    st=[(1.0,9.6,16.3,.050,0),(2.2,10.6,15.9,.046,0),(7.0,8.6,11.2,.034,.10),(7.35,8.9,10.9,.030,.105)]
    lx=[(.5,4.6,11,.028,.03),(.95,6.1,11,.028,.02),(2.2,10.6,12.5,.032,0)]
    hinge=((14.9,2.3,0),(10.85,6.6,.09))
wL=wing('wingL',st,1,ns=26,nc=26);lL=wing('lerxL',lx,1,ns=14)
flL=None
def flap(w0,name):
    # 後縁の 動く部分を 切り分ける
    (ax,ay,az),(bx,by,bz)=hinge;d=np.array([bx-ax,by-ay]);nrm=np.array([d[1],-d[0]])/np.hypot(*d)
    V=[]
    q=[(ax,ay),(bx,by),(bx+nrm[0]*4,by+nrm[1]*4),(ax+nrm[0]*4,ay+nrm[1]*4)]
    for z in(-1,1):V+=[(x,y,z) for x,y in q]
    c=mk('c',V,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]);c2=dup(c)
    fl=dup(w0,name);cut(fl,c,'INTERSECT');cut(w0,c2,'DIFFERENCE')
    return fl
def retag(o,st,pid):
    P0=np.array([v.co for v in o.data.vertices]);s=np.array(st);L0=np.interp(P0[:,1],s[:,0],s[:,1]);R0=np.interp(P0[:,1],s[:,0],s[:,2]);tag(o,pid,np.stack([(P0[:,0]-L0)/(R0-L0),P0[:,1]],1))
flL=flap(wL,'flapL');retag(flL,st,1);retag(wL,st,1)
P+=[wL,lL,mirror(wL),mirror(lL)]
flR=mirror(flL,'flapR')
# 垂直尾翼（外へ／内へ かたむける）
ca=math.radians(27 if A else -9)
def fin(name):
    if A:s_=[(0,12.9,17.0,.045,0),(2.55,15.5,17.55,.035,0),(2.8,15.95,17.5,.03,0)];o=(0,1.62,.22)
    else:s_=[(0,13.6,18.2,.045,0),(2.9,16.7,18.9,.035,0),(3.15,17.1,18.9,.03,0)];o=(0,1.95,.1)
    return wing(name,s_,2,span=(0,math.sin(ca),math.cos(ca)),up=(0,math.cos(ca),-math.sin(ca)),org=o,ns=12),s_,o
fL,fs_,fo=fin('finL')
# 方向舵
def rud():
    (l0,r0),(l1,r1)=(fs_[0][1],fs_[0][2]),(fs_[1][1],fs_[1][2]);sp=np.array((0,math.sin(ca),math.cos(ca)));up=np.array((0,math.cos(ca),-math.sin(ca)));o=np.array(fo)
    p0=o+sp*.35;p1=o+sp*(fs_[1][0]-.2);x0=l0+(r0-l0)*.74+.0;x1=l1+(r1-l1)*.70
    V=[]
    for k in(-.5,.5):
        for p,x in((p0,x0),(p1,x1)):V+=[p+up*k+np.array([x,0,0]),p+up*k+np.array([x+3,0,0])]
    c=mk('c',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);c2=dup(c)
    r=dup(fL,'rudL');cut(r,c,'INTERSECT');cut(fL,c2);
    for q in(r,fL):
        PP=np.array([v.co for v in q.data.vertices])-o;y=PP@sp;s=np.array(fs_);L0=np.interp(y,s[:,0],s[:,1]);R0=np.interp(y,s[:,0],s[:,2]);tag(q,2,np.stack([(PP[:,0]-L0)/(R0-L0),y],1))
    return r,p0+np.array([x0,0,0]),p1+np.array([x1,0,0])
rL,rh0,rh1=rud();P+=[fL,mirror(fL)];rR=mirror(rL,'rudR')
# 尾翼の つけ根の ふくらみ
for sg in(1,-1):
    P.append(loft('fair',np.linspace(12.4 if A else 13.1,17.6 if A else 18.9,20),[ring(.15*q+.004,.16*q+.004,.3*q+.004,2,2,20,fo[2]-.02,sg*(fo[1]-.03)) for q in np.sin(np.pi*np.linspace(.02,.98,20))**.6]))
# 水平尾翼（全体が動く）
if A:hs=[(0,15.2,17.9,.045,0),(2.55,17.35,18.75,.035,-.02),(2.75,17.7,18.7,.03,-.02)];ho=(0,1.55,-.12);hp=(16.6,1.55,-.12)
else:hs=[(0,16.4,19.2,.045,0),(2.3,18.6,19.9,.035,0),(2.5,18.9,19.9,.03,0)];ho=(0,1.75,-.05);hp=(17.9,1.75,-.05)
stL=wing('stabL',hs,3,org=ho,ns=10);stR=mirror(stL,'stabR')
# カナード（敵機だけ）
mov=[]
if not A:
    cL=wing('canL',[(0,6.3,8.1,.045,0),(1.65,7.7,8.7,.035,0),(1.8,7.95,8.7,.03,0)],3,org=(0,.95,.22),ns=8);cR=mirror(cL,'canR');mov+=[(cL,(7.3,.95,.22)),(cR,(7.3,-.95,.22))]
# 吸気口：うすい ふちと 奥の筒とファン
for sg in(1,-1):
    out_=[];xx=[]
    for i in range(0,N0+3):
        x,r=nac(i,1.004);xx.append(rake(x,r,ex[i]));out_.append(r)
    inn=[];xi=[]
    for i in range(0,14):
        x,r=nac(i,.93);r=r.copy();u=i/13;c=r.mean(0);r=c+(r-c)*(1-.12*u);xi.append(rake(x,r,ex[i])+(0.0));inn.append(r)
    lipx,lipr=(xx[0]+xi[0])/2-.035,(out_[0]+inn[0])/2
    o=loft('lip',xx[::-1]+[lipx]+xi[:3],out_[::-1]+[lipr]+inn[:3],10,(0,0));d=loft('duct',xi[2:],inn[2:],5,(0,1))
    if sg<0:
        a,b2=mirror(o),mirror(d);bpy.data.objects.remove(o);bpy.data.objects.remove(d);o,d=a,b2
    P+=[o,d]
# 胴と吸気口の間の しきり板
# ノズル
noz=[]
for sg in(1,-1):
    nx=E1-.25;y=sg*ey1;z=-.02;n=15;V=[];F=[];r0,r1,ln=er*1.0,er*.70,1.35
    pet=[]
    for k in range(n):
        a0=2*np.pi*(k+.035)/n;a1=2*np.pi*(k+.965)/n;q=[]
        for i,u in enumerate(np.linspace(0,1,9)):
            r=r0+(r1-r0)*(u**1.5)+.035*np.sin(np.pi*u)
            for a in np.linspace(a0,a1,5):
                bump=.010*(1-((a-(a0+a1)/2)/((a1-a0)/2))**2);q.append((nx+ln*u+(.05*np.cos((a-(a0+a1)/2)/(a1-a0)*np.pi) if i==8 else 0),y+(r+bump)*np.cos(a),z+(r+bump)*np.sin(a)))
        o=mk('pet',q,[(i*5+j,i*5+j+1,(i+1)*5+j+1,(i+1)*5+j) for i in range(8) for j in range(4)],4);mod(o,'SOLIDIFY',thickness=.022,offset=-1 if True else 1);tag(o,4);pet.append(o)
    # 花びらの間の 下板、内がわ、奥の炎の輪
    pet.append(revolve('under',[(nx-.05,r0*.985),(nx+ln*.5,r0*.90),(nx+ln*.93,r1*.95)],4,60,(0,y,z)))
    pr=[(nx+ln*.97,r1*.93),(nx+ln*.5,r0*.74),(nx+ln*.05,r0*.80),(nx-1.2,r0*.86),(nx-1.6,r0*.86),(nx-1.6,.02)]
    pet.append(revolve('inner',pr,4,60,(0,y,z)))
    for k in range(30):
        a=2*np.pi*k/30;pet.append(tube('rib',[(nx+ln*.95,y+r1*.925*np.cos(a),z+r1*.925*np.sin(a)),(nx+ln*.5,y+r0*.73*np.cos(a),z+r0*.73*np.sin(a)),(nx-.5,y+r0*.81*np.cos(a),z+r0*.81*np.sin(a))],.010,4,5))
    for rr in(.20,.36):pet.append(tube('fh',[(nx-1.25,y+rr*np.cos(a),z+rr*np.sin(a)) for a in np.linspace(0,2*np.pi,41)],.022,4,6))
    for k in range(8):
        a=2*np.pi*k/8;pet.append(tube('fs',[(nx-1.25,y+.05*np.cos(a),z+.05*np.sin(a)),(nx-1.25,y+.48*np.cos(a),z+.48*np.sin(a))],.016,4,5))
    pet.append(revolve('collar',[(nx-.35,er*1.0),(nx-.34,er*1.025),(nx+.02,er*1.03),(nx+.05,er*1.0),(nx+.05,er*.9)],4,60,(0,y,z)))
    noz+=pet
P+=noz
# 操縦席・座席・操縦士
zf=czb
P+=[box('tubfloor',((cx0+cx1)/2,0,zf+.03),(cx1-cx0-.5,.72,.06),6),box('coam',(cx0+.80,0,zf+.36),(.50,.46,.22),6,.08),box('panel',(cx0+1.06,0,zf+.27),(.05,.50,.30),6,.02),
    box('hudg',(cx0+.92,0,zf+.55),(.015,.16,.15),6,.01,Matrix.Rotation(-.6,4,'Y')),
    box('conL',(cx0+1.55,.31,zf+.22),(1.2,.13,.3),6,.02),box('conR',(cx0+1.55,-.31,zf+.22),(1.2,.13,.3),6,.02),box('deck',(cx1-.12,0,zf+.36),(.5,.40,.24),6,.08)]
sx=cx0+1.95
tl=Matrix.Rotation(-.30,4,'Y')
P+=[box('seat',(sx+.20,0,zf+.36),(.14,.42,.78),11,.04,Matrix.Rotation(.30,4,'Y')),box('seath',(sx+.33,0,zf+.80),(.16,.30,.24),11,.06,Matrix.Rotation(.30,4,'Y')),box('seatb',(sx-.05,0,zf+.18),(.5,.44,.14),11,.05)]
def ell(name,c,r,pid,rot=None,n=20):
    pr=[(np.cos(a)*r[0],np.sin(a)) for a in np.linspace(0,np.pi,n)];o=revolve(name,pr,pid,24);o.data.transform(Matrix.Translation(c)@(rot or Matrix.Identity(4))@Matrix.Diagonal((1,r[1],r[2],1)));return o
P+=[ell('torso',(sx+.04,0,zf+.42),(.20,.21,.28),11,Matrix.Rotation(.25,4,'Y')),ell('helm',(sx+.10,0,zf+.85),(.165,.135,.15),12),ell('visor',(sx+.045,0,zf+.855),(.125,.118,.085),13),ell('mask',(sx-.06,0,zf+.765),(.085,.06,.07),11)]
P+=[tube('hose',[(sx-.10,0,zf+.74),(sx-.18,.05,zf+.65),(sx-.10,.14,zf+.5)],.022,11,8)]
for sg in(1,-1):P+=[tube('arm',[(sx+.05,sg*.21,zf+.66),(sx-.10,sg*.27,zf+.45),(sx-.38,sg*.24,zf+.36)],[.065,.055,.045],11,10),tube('leg',[(sx-.05,sg*.11,zf+.28),(sx-.5,sg*.15,zf+.36),(sx-.85,sg*.12,zf+.12)],[.085,.07,.05],11,10)]
# 細部：速度を測る管、アンテナ、機銃口、放電索、翼の下のつり台
nx0=0
P.append(tube('pitot',[(-.75,0,zc[0]),(-.35,0,zc[0]),(.12,0,zc[0])],[.008,.012,.028],8,10))
if A:
    P+=[ell('irst',(2.35,.0,.30),(.12,.10,.11),8)]
else:P+=[ell('irst',(2.62,.12,.24),(.15,.13,.15),8)]
def blade(x,y,z,h,c,up=1):return wing('ant',[(0,x,x+c,.10,0),(h,x+c*.55,x+c*1.05,.08,0)],8,8,(0,1,0),(0,0,up),(0,y,z))
zt_=lambda x:np.interp(x,xs,zc+t);zb_=lambda x:np.interp(x,xs,zc-b)
P+=[blade(7.6,0,zt_(7.6)-.02,.22,.34),blade(4.3,0,zb_(4.3)+.02,.16,.28,-1),blade(9.6,.3,-.5,.15,.26,-1),blade(2.1,.0,zb_(2.1)+.02,.09,.2,-1)]
P+=[tube('gun',[(5.75,.90 if A else -.80,.20),(6.7,.94 if A else -.84,.20)],.05,8,14,(0,1))]
P+=[ell('gunf',(6.7,.92 if A else -.82,.16),(1.0,.13,.13),8)]
tipx=(14.0,15.7) if A else (9.0,10.9);ty=st[-1][0];tz=st[-1][4]
for sg in(1,-1):
    for k in range(4):
        u=.45+.14*k;y=np.interp(u,[0,1],[st[1][0],st[2][0]]);x=np.interp(y,[s[0] for s in st],[s[2] for s in st]);z=np.interp(y,[s[0] for s in st],[s[4] for s in st]);P.append(tube('wick',[(x-.02,sg*y,z),(x+.16,sg*(y+.01),z-.005)],[.006,.003],8,5))
    # 翼端の ミサイル台
    P.append(box('rail2',((tipx[0]+tipx[1])/2,sg*(ty+.02),tz),(2.2,.07,.13),8,.025))
# 翼の下の つり台とミサイル
def missile(name,L=3.1,r=.075):
    o=[revolve('m',[(0,.001),(.05,.028),(.14,.052),(.30,r*.95),(.42,r),(L-.05,r),(L,r*.8),(L,r*.55),(L-.12,r*.5),(L-.12,.001)],7,22)]
    for k in range(4):
        a=math.pi/4+k*math.pi/2;s=(0,math.cos(a),math.sin(a));u=(0,-math.sin(a),math.cos(a))
        o+=[wing('mf',[(r*.9,L-.62,L-.08,.03,0),(.27,L-.32,L-.06,.03,0)],7,8,u,s),wing('mc',[(r*.9,.62,.98,.04,0),(.21,.86,1.0,.03,0)],7,8,u,s)]
    o+=[revolve('band',[(1.1,r),(1.1,r*1.03),(1.14,r*1.03),(1.14,r)],7,22)]
    return join(o,name)
ms=missile('msl0');sts=[]
def slot(i,x,y,z):
    for sg in(1,-1):
        o=dup(ms,f'msl{i}'+('L' if sg>0 else 'R'),Matrix.Translation((x,sg*y,z)));sts.append(o)
slot(1,tipx[0]-.75,ty+.13,tz)
for i,(yy) in enumerate((3.0,4.3) if A else (3.0,4.4)):
    xl=np.interp(yy,[s[0] for s in st],[s[1] for s in st]);zz=np.interp(yy,[s[0] for s in st],[s[4] for s in st])
    for sg in(1,-1):
        P.append(wing('pyl',[(0,xl+.35,xl+2.6,.07,0),(.38,xl+.25,xl+2.35,.06,0)],8,10,(0,1,0),(0,0,-1),(0,sg*yy,zz-.03)));P.append(box('prail',(xl+1.35,sg*yy,zz-.44),(2.1,.07,.09),8,.02))
    slot(2+i,xl+.05,yy,zz-.565)
bpy.data.objects.remove(ms)
hull=join(P,'hull');shade(hull,38)
moving=[(flL,hinge[0]),(flR,(hinge[0][0],-hinge[0][1],hinge[0][2])),(rL,rh0),(rR,(rh0[0],-rh0[1],rh0[2])),(stL,hp),(stR,(hp[0],-hp[1],hp[2]))]+mov
allp=[hull]+[m for m,_ in moving]
for o,_ in moving:shade(o,38)
mis=sts
print('TRIS',{o.name:tris(o) for o in allp+[mis[0],glass]})
if os.environ.get('VIEW'):
    pass
else:
    # ミサイルは 1つ分の絵を 全部で使う
    m0=mis[0]
    unwrap(allp+[m0]);bake(allp+[m0],WHO,RES)
    uvs=np.empty(len(m0.data.loops)*2,np.float32);m0.data.uv_layers.active.data.foreach_get('uv',uvs)
    for o in mis[1:]:
        if not o.data.uv_layers:o.data.uv_layers.new(name=m0.data.uv_layers.active.name)
        o.data.uv_layers.active.data.foreach_set('uv',uvs)
        o.data.materials.clear();o.data.materials.append(m0.data.materials[0])
    g=bpy.data.materials.new('glass');glass.data.materials.append(g)
for o,p in moving:pivot(o,p)
for o in mis:
    c=np.mean([v.co for v in o.data.vertices],0);pivot(o,c)
import json
json.dump(dict(noz=[[E1-.25+1.35,s*ey1,-.02] for s in(1,-1)],nr=er*.70,tip=[[tipx[1],s*(ty+.1),tz] for s in(1,-1)],gun=[5.7,.98 if A else -.86,.34],eye=[sx+.0,0,zf+.85],hinge={'flapL':[float(a) for a in np.array(hinge[1])-np.array(hinge[0])],'rudL':[float(a) for a in rh1-rh0]},com=[10.5 if A else 11.2,0,0]),open(f'{OUT}/{WHO}.json','w'))
if not os.environ.get('VIEW'):export(WHO)
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{WHO}.blend')
