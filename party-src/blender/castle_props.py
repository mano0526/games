from kit import *
import kit
G=lambda x,y:float(L.at(np.array([float(x)]),np.array([float(y)]))[0])
def clear(x,y,h,hw=45):
    dx=np.abs(ND[:,0]-x);dy=y-ND[:,1];return not np.any((dx<hw+30)&(dy>-34)&(dy<h*U*.84+34))
wm=stone('wall','#f1e4c6',.55,.30);wm2=stone('wall2','#e3d2ae',.55,.30);blue=roofm('blue','#2f7fd0');red=roofm('red','#d9553f')
bl=cloth('bnr','#c8323c','#ffd05a')
# ---- お城（まん中 CX,CY）
bx,by=CX/U,-CY/U;z0=G(CX,CY)+.05;C='P0';o=[]
WX,WY=8.6,5.7
o+=wall(bx-WX,by+WY,bx+WX,by+WY,z0,4.2,.9,'P0',wm)
for sx in(-1,1):o+=wall(bx+sx*WX,by-WY,bx+sx*WX,by+WY,z0,4.2,.9,'P1',wm);o+=wall(*((bx-WX,by-WY,bx-2.4,by-WY) if sx<0 else (bx+2.4,by-WY,bx+WX,by-WY)),z0,4.4,.9,'P1',wm)
# 前後に 重なる物は 層を 分ける（同じ層だと、カメラが 動いた時に 境目が のびる）
for i,(sx,sy) in enumerate(((-1,1),(1,1),(-1,-1),(1,-1))):o+=tower(bx+sx*WX,by+sy*WY,z0,1.75,6.8 if sy<0 else 4.5,'P2' if sy<0 else 'P0',wm2,blue,roof=1.55 if sy<0 else 1.1,wins=2,seed=i)
C='P1'
g=bev(obj('gh',boxm(4.6,2.6,7.4,-1.2,.97),C,wm,(bx,by-WY-.1,z0)),.08);o+=merlons([(bx+dx,by-WY-.1+dy,z0+6.15,0) for dx in(-1.9,-.95,0,.95,1.9) for dy in(-1.15,1.15)],C,wm)
for sx in(-1,1):o+=tower(bx+sx*2.7,by-WY-.6,z0,1.15,7.4,'P2',wm2,blue,roof=1.6,wins=1,seed=sx+5);o+=banner(bx+sx*1.0,by-WY-1.45,z0+5.6,.95,2.1,0,C,bl,sx)
n=22;v=[];f=[];uv=[]
for k in range(n+1):a=math.pi*k/n;v+=[(math.cos(a)*1.25,0,1.9+math.sin(a)*1.25),(math.cos(a)*1.68,0,1.9+math.sin(a)*1.68),(math.cos(a)*1.68,-.28,1.9+math.sin(a)*1.68),(math.cos(a)*1.25,-.28,1.9+math.sin(a)*1.25)]
for k in range(n):
    for j in range(4):f.append((k*4+j,k*4+(j+1)%4,k*4+4+(j+1)%4,k*4+4+j));uv+=[(k*.18,j*.4),(k*.18,j*.4+.4),(k*.18+.18,j*.4+.4),(k*.18+.18,j*.4)]
tr=stone('trim','#fff4dc',.75,.5);obj('arch',mesh('arch',v,f,uv,False),C,tr,(bx,by-WY-1.42,z0))
for sx in(-1,1):bev(obj('jm',boxm(.43,.28,1.95,-.1),C,tr,(bx+sx*1.465,by-WY-1.56,z0)),.04)
dp=[(-1.25,-.1),(1.25,-.1)]+[(math.cos(a)*1.25,1.9+math.sin(a)*1.25) for a in np.linspace(0,math.pi,17)];obj('dk',mesh('dk',[(p[0],0,p[1]) for p in dp],[tuple(range(len(dp)))],None,False),C,flat('dark','#2a1c14',.9),(bx,by-WY-1.45,z0))
for k in range(5):bev(obj('pt',boxm(.10,.10,3.0-abs(k-2)*.28,0),C,flat('iron','#2c3038',.45,.8),(bx+(k-2)*.45,by-WY-1.52,z0)),.02)
for k in range(4):bev(obj('ph',boxm(2.4-(.5 if k==3 else 0),.08,.10,.5+k*.68),C,flat('iron','#2c3038',.45,.8),(bx,by-WY-1.55,z0)),.02)
# はね橋（ほりの上）
wd=wood()
for k in range(11):bev(obj('pl',boxm(3.0,.56,.16,0,1.,.7),C,wd,(bx+random.uniform(-.05,.05),by-WY-1.9-k*.58,z0-.05-.02*k),(0,random.uniform(-.015,.015),0)),.03)
for sx in(-1,1):bev(obj('rl',boxm(.18,6.6,.22,.12,1.,.7),C,wd,(bx+sx*1.5,by-WY-4.8,z0-.1)),.03)
# 本丸
kz=z0;C='P3';ky=by+2.0;KH=6.6
bev(obj('kp',boxm(8.4,5.0,KH+1,-1,.975),C,wm,(bx,ky,kz)),.10);bev(obj('kt',boxm(8.9,5.5,.35,KH-.1),C,tr,(bx,ky,kz)),.06);o+=merlons([(bx+dx,ky+dy,kz+KH+.2,0) for dx in np.linspace(-4.0,4.0,9) for dy in(-2.45,2.45)],C,wm)+merlons([(bx+sx*4.15,ky+dy,kz+KH+.2,math.pi/2) for sx in(-1,1) for dy in(-1.4,-.4,.6,1.5)],C,wm)
o+=tower(bx,ky-.9,kz+KH-.2,1.95,2.6,C,wm2,blue,roof=1.35,cren=False,wins=2,seed=11,base=False)
for sx in(-1,1):o+=tower(bx+sx*4.2,ky-2.3,kz,1.35,8.2+(.8 if sx>0 else 0),'P0',wm2,blue,roof=1.5,cren=False,wins=2,seed=20+sx)
for dx in(-2.2,0,2.2):o+=window(bx+dx,ky-2.52,kz+4.0,0,C,wm,.42,.9)
for dx in(-1.1,1.1):o+=window(bx+dx,ky-2.52,kz+1.9,0,C,wm,.34)
o+=banner(bx-1.1,ky-2.6,kz+6.1,.95,2.2,0,C,bl,3)+banner(bx+1.1,ky-2.6,kz+6.1,.95,2.2,0,C,bl,4)
# つた
lmI=leafmat('ivy','#6aa83a','#3f7a2c',.25,.2);iv=[];r=np.random.RandomState(9)
def ivy(px,py,pz,w,h,n,seed):
    q=np.random.RandomState(seed);pts=[];ro=[]
    for _ in range(n):u=q.uniform(-1,1);t=q.beta(1,1.7);x_=u*w*(1-t*.6)+.3*math.sin(t*7+seed);pts.append((px+x_,py-q.uniform(.02,.16),pz+t*h));ro.append((math.pi/2+q.normal(0,.35),q.uniform(0,6.3),q.normal(0,.35)))
    return pts,ro
lf=mesh('lf',[(0,-.16,0),(.13,-.02,.03),(0,.17,0),(-.13,-.02,.03)],[(0,1,2),(0,2,3)],[(0,.5),(.5,.7),(1,1),(0,.5),(1,1),(.5,.7)]);lf.materials.append(lmI);pp=[];rr=[]
for a in((bx-6.4,by-WY-.46,z0-.2,1.5,4.2,650,1),(bx+5.2,by-WY-.46,z0-.2,1.9,3.6,650,2),(bx-2.7,ky-2.56,z0+2.2,.6,3.2,300,3)):q,w=ivy(*a);pp+=q;rr+=w
scatter('ivy',pp,rr,r.uniform(1.,1.9,len(pp)),np.zeros(len(pp),int),[lf],'P1')
print('城',flush=True)
# ---- 風車（羽根は ゲームの中で 回す）
mx,my=1425,475;mz=G(mx,my);wmz=(mx/U,-my/U,mz);pls=tinted('mill','plastered_stone_wall',.22,'#fff3da',.75,uv=True,dirt=.45,val=1.35);C='P1'
obj('ml',lathe([(2.35,-1),(2.3,.2),(2.05,2.4),(1.75,5.0),(1.55,6.9),(1.72,7.05),(1.72,7.25)],40,wob=.02,seed=4),C,pls,wmz);obj('mb',lathe([(2.6,-1),(2.55,.5),(2.42,.9),(2.2,.95)],40,wob=.03,seed=5),C,stone('hstone','#c9b99c',.4,.4),wmz);obj('mr',lathe([(1.98,7.1),(2.02,7.22),(1.72,7.9),(1.2,8.8),(.55,9.5),(.05,9.75)],40),C,red,wmz);obj('mf',lathe([(.10,9.6),(.13,9.8),(.05,9.95),(.02,10.5)],12),C,GOLD(),wmz)
obj('ax',lathe([(.24,0),(.24,1.0),(.34,1.02),(.34,1.25),(.1,1.35)],16),C,wood(),(wmz[0],wmz[1]-1.35,wmz[2]+7.7),(math.pi/2,0,0))
for a,h in((-1.9,2.6),(-1.2,4.6),(-1.65,.0)):
    rr_=2.05-(h-2.4)*.115 if h>0 else 2.33
    if h>0:window(wmz[0]+math.cos(a)*rr_,wmz[1]+math.sin(a)*rr_,mz+h,a+math.pi/2,C,None,.34)
    else:bev(obj('md',boxm(1.1,.2,2.0,0),C,wood('door','#4f8a8f',.75,.8),(wmz[0]+math.cos(a)*2.4,wmz[1]+math.sin(a)*2.4,mz),(0,0,a+math.pi/2)),.05)
# ---- 村
H=[(1250,585,-.12,'#d9553f','#fff1d6',1),(1395,690,.10,'#e08a34','#ffe9c8',2),(1235,770,.08,'#3fa48a','#fff4e0',3),(1420,845,-.1,'#d9553f','#f6e4d8',4),(1545,730,.16,'#3f86cf','#fff1d6',5),(1310,350,.05,'#3fa48a','#fff1d6',6),(400,455,.12,'#d9553f','#fff1d6',8),(385,790,-.1,'#e08a34','#fff4e0',9)]
for i,(x,y,a,rc,pc,sd) in enumerate(H):
    k=1.0 if i%3 else 1.08;house(x/U,-y/U,min(G(x+dx,y+dy) for dx in(-40,40) for dy in(-30,30))+.12,a,'P0' if i%2 else 'P1',4.0*k,3.3*k,2.4*k,2.3*k,rc,pc,sd)
# 店・大砲・噴水・小物
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#e5423f' if k==0 else '#7a4fc0')
CA=[asset('cannon_01',n) for n in('cannon_01_frame','cannon_01_barrel','cannon_01_wheel_01','cannon_01_wheel_02','cannon_01_wheel_03','cannon_01_wheel_04')]
with bpy.data.libraries.load(f'{PH}/m/cannon_01/cannon_01.blend') as(a_,b_):b_.objects=[n for n in a_.objects if n.startswith('cannon_01_') and 'ball' not in n and 'pusher' not in n]
CO=[(o_.name.split('.')[0],o_.matrix_world.copy()) for o_ in b_.objects if o_.type=='MESH']
CAN=[]
for (x,y),a in(((1738,585),2.2),((205,985),-2.4)):
    z=G(x,y)+.05;M=Matrix.Translation((x/U,-y/U,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(2.0,4);obj('cb',lathe([(2.3,-1.5),(2.3,.12),(2.15,.22),(.01,.22)],36),'P1',wm2,(x/U,-y/U,z-.12))
    for nm,mw in CO:
        q=obj('cn',asset('cannon_01',nm),'P1');q.matrix_world=M@Matrix.Translation((0,0,.05))@mw@(Matrix.Rotation(math.radians(-24),4,'X') if 'barrel' in nm else Matrix())
    CAN.append([x,y,z*U])
fx,fy=715,815;fz=G(fx,fy)-.02;obj('f1',lathe([(2.5,-.6),(2.5,.62),(2.62,.66),(2.62,.86),(2.25,.86),(2.22,.5),(.6,.5),(.5,1.2),(.36,1.9),(1.15,2.25),(1.25,2.42),(1.12,2.42),(.3,2.2),(.22,2.9),(.55,3.1),(.6,3.22),(.05,3.2)],44,wob=.006),'P1',tr,(fx/U,-fy/U,fz));obj('f2',lathe([(2.24,.70),(.01,.70)],40),'P1',mat('fw',lambda t:{'Base Color':srgb('#5fc4e0'),'Roughness':.06,'Specular IOR Level':.8,'Normal':bump(t,t.noise(1.6,3),.25,.2)}),(fx/U,-fy/U,fz))
obj('f3',lathe([(1.13,2.40),(.01,2.40)],30),'P1',bpy.data.materials['fw'],(fx/U,-fy/U,fz))
for x,y in((590,770),(690,770),(590,850),(850,750),(1180,470),(1000,480),(960,860),(820,900),(1330,480),(1500,600),(340,300),(1160,900)):
    if clear(x,y,0,20):lamp(x/U,-y/U,G(x,y),'P0')
B_=asset('Barrel_01','Barrel_01');CR=[asset('wooden_crate_01','wooden_crate_01')];PT=asset('wooden_picnic_table','wooden_picnic_table')
for x,y,a in((1335,630,.3),(1352,642,1.),(1180,800,.2),(1470,755,2.),(1295,812,0),(940,150,1),(1085,140,2),(1100,152,0),(470,962,0),(612,966,2),(1500,515,1)):obj('b',B_,'P0',None,P(x,y,G(x,y)),(0,0,a),1.35)
for x,y,a in((820,820,.4),(560,900,-.2)):obj('pt',PT,'P1',None,P(x,y,G(x,y)),(0,0,a),1.0)
# 石の橋（左の小川）
i0=[i for i in range(J['N']) if L.at(*N[i][:2],L.M['br'])>.02 or abs(N[i][1]-612)<75 and N[i][0]<330];zb=np.mean([nz[i] for i in i0]);ln=[N[i] for i in sorted(i0,key=lambda i:N[i][1])];x0,y0=ln[0][:2];x1,y1=ln[-1][:2]
nb=30;v=[];f=[];uv=[]
for k in range(nb+1):
    u=k/nb;cx=np.interp(u*(y1-y0)+y0,[q[1] for q in ln],[q[0] for q in ln]);cy=y0+(y1-y0)*u;zz=zb+.0;lo=zb-.35-1.75*(1-math.sqrt(max(0,1-min(1,abs((cy-612)/52))**2)));lo=lo if abs(cy-612)<52 else zb-4
    for sx,hh in((-36,lo),(-36,zz+.62),(-30,zz+.66),(-29,zz),(29,zz),(30,zz+.66),(36,zz+.62),(36,lo)):v.append((float(cx+sx)/U,-cy/U,hh))
for k in range(nb):
    for j in range(8):a,b=k*8+j,k*8+(j+1)%8;f.append((a,a+8,b+8,b));uv+=[(k*.22,j*.6),(k*.22+.22,j*.6),(k*.22+.22,j*.6+.6),(k*.22,j*.6+.6)]
obj('brg',mesh('brg',v,f,uv,False),'T',wm2)
# ---- 木
core=flat('core','#2f5a22',.9);core2=flat('core2','#7a4a5a',.9);l1=leafmat('lf1','#86c93c','#5aa432',.38,.55);l2=leafmat('lf2','#6cb548','#3f8a3a',.38,.55);l3=leafmat('lf3','#ffc2d8','#ff9cc0',.4,.35);l4=leafmat('lf4','#c5d64a','#98bf38',.4,.5);lp=leafmat('lfp','#4f8f4a','#2f6b3f',.25,.6)
TR=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(3,l1,core,4.4,2.0),tree(4,l3,core2,4.8,2.1),tree(5,l4,core,5.2,2.1),pine(6,lp,core),pine(7,lp,core,7.4,2.0),pine(8,lp,core,5.4,1.7)];BU=[bush(10+i,[l1,l2,l4][i%3],core) for i in range(4)]
TH=[5.2,5.8,4.4,4.8,5.2,6.5,7.4,5.4];hs=np.array([[h[0],h[1]] for h in H]+[[mx,my],[fx,fy]]+[list(c[:2]) for c in CAN]+[[ND[i][0],ND[i][1]-74] for i in J['shops']])
def okt(x,y,h=5.5):
    if not okg(x,y) or not clear(x,y,h,44):return False
    if abs(x-CX)<262 and abs(y-CY)<215 or abs(x-CX)<70 and 600<y<800:return False
    return np.min(np.hypot(hs[:,0]-x,hs[:,1]-y))>92 and not np.any((np.abs(hs[:,0]-x)<60)&(y-hs[:,1]>0)&(y-hs[:,1]<130))
p=poisson(300,(120,1740,150,1080),56,lambda x,y:fbm(np.array([float(x)]),np.array([float(y)]),.0065,77,2)[0]>.02 and okt(x,y),11);k=np.array([RandomK for RandomK in np.random.RandomState(12).choice([0,1,2,3,4,0,1,3],len(p))]);
def puttrees(nm,p,k,sc,seed):
    r=np.random.RandomState(seed);g=np.arange(len(p))%2
    for c in(0,1):q=g==c;scatter(nm+str(c),np.stack([p[q,0]/U,-p[q,1]/U,L.at(p[q,0],p[q,1])-.12],1),np.stack([r.normal(0,.04,q.sum()),r.normal(0,.04,q.sum()),r.uniform(0,6.3,q.sum())],1),r.uniform(*sc,q.sum()),k[q],TR,f'P{c}')
puttrees('tin',p,k,(.80,1.10),13);print('中の木',len(p))
rr=np.random.RandomState(17);fo=poisson(900,(-420,2280,-820,1420),lambda x,y:52+max(0,(-y-250))*.02,lambda x,y:G(x,y)>.9 and (y<-190 or x<60 or x>1830 or y>1130) and inside(np.array([float(x)]),np.array([float(y)]))[0]<-60,18);fk=np.where(fbm(fo[:,0],fo[:,1],.004,51,2)>-.05,rr.randint(5,8,len(fo)),rr.choice([0,1,2,4,3],len(fo),p=[.3,.3,.2,.15,.05]));puttrees('far',fo,fk,(.9,1.35),19);print('森',len(fo))
b=poisson(170,(80,1760,100,1120),36,lambda x,y:okg(x,y) and clear(x,y,1.2,16) and (abs(x-CX)>225 or abs(y-CY)>170) and np.min(np.hypot(hs[:,0]-x,hs[:,1]-y))>48,23);r=np.random.RandomState(24);scatter('bsh',np.stack([b[:,0]/U,-b[:,1]/U,L.at(b[:,0],b[:,1])-.05],1),np.stack([r.uniform(0,0,len(b)),r.uniform(0,0,len(b)),r.uniform(0,6.3,len(b))],1),r.uniform(.55,1.15,len(b)),r.randint(0,4,len(b)),BU,'P1')
RK=[asset('rock_moss_set_01',f'rock_moss_set_01_rock0{k}',.7,.5,1.5) for k in(2,3,4,6)];b=poisson(60,(-380,2260,-260,1400),70,lambda x,y:-1.6<G(x,y)<.9 or (okt(x,y,2) and rr.rand()<.05),29);scatter('rk',np.stack([b[:,0]/U,-b[:,1]/U,L.at(b[:,0],b[:,1])-.35],1),r.uniform(0,6.3,(len(b),3))*[.08,.08,1],r.uniform(.45,1.15,len(b)),r.randint(0,4,len(b)),RK,'P0')
# さく：がけ側の 道ぞい
wf=wood('fw_','#b98d5c',.6);c0=LP.mean(0);run=[]
for i in range(J['N']):
    a,b_=LP[i],LP[(i+1)%J['N']]
    for u in(0,.5):
        q=a+(b_-a)*u;d=b_-a;d=d/np.linalg.norm(d);nn=np.array([d[1],-d[0]]);nn=nn if np.dot(nn,q-c0)>0 else -nn;q=q+nn*56
        ok=1.2<G(*q) and L.at(*q,L.M['br'])<.01 and L.slope(*q)<1.0 and (i//6)%3!=1 and np.min(np.hypot(hs[:,0]-q[0],hs[:,1]-q[1]))>80
        if ok:run.append(q)
        else:
            if len(run)>2:fence([(w[0]/U,-w[1]/U) for w in run],[G(*w) for w in run],'P0',wf)
            run=[]
if len(run)>2:fence([(w[0]/U,-w[1]/U) for w in run],[G(*w) for w in run],'P0',wf)
# 近道の門柱
q=ND[J['bids'][0]]
for sx in(-1,1):
    x,y=q[0]+sx*50,q[1];z=G(x,y);bev(obj('gp',boxm(1.0,1.0,2.6,-.4,.92,.9),'P1',wm2,P(x,y,z)),.07);bev(obj('gc',boxm(1.25,1.25,.25,2.2),'P1',tr,P(x,y,z)),.05);obj('gb',lathe([(.001,2.4),(.35,2.5),(.48,2.85),(.35,3.2),(.001,3.32)],20),'P1',GOLD(),P(x,y,z))
json.dump(dict(h=[round((max(nz[i],float(L.at(*N[i][:2])) if L.at(*N[i][:2],L.M['br'])<.5 else nz[i])-.02+.165)*U,1) for i in range(len(N))],mill=[mx,my+27,round((mz+7.7)*U,1)],can=CAN,fount=[fx,fy,round(fz*U,1)]),open(f'{S}/w/castle_h.json','w'))
if 'tmp' in COL:bpy.context.scene.collection.children.unlink(COL.pop('tmp'))
