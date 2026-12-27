# コロコロ火山島：まん中左に 火の山、溶岩の 川、ヤシの浜と 小屋
from base import *
import base as B_
J,N,ND,SEG,LP,R=setup('island',9);VX,VY=590,600   # 火山
LV=[((VX+22,VY+38),(VX+84,VY+140),(VX+50,VY+225),(VX+95,VY+290)),((VX-40,VY-10),(VX-120,VY+70),(VX-150,VY+150))]   # 溶岩の 流れ
def curve(P_,n=24):
    P_=np.array(P_,float);t=np.linspace(0,len(P_)-1,n);from scipy.interpolate import CubicSpline;return CubicSpline(np.arange(len(P_)),P_)(t)
LC=[curve(p) for p in LV];LS=[(tuple(c[i]),tuple(c[i+1])) for c in LC for i in range(len(c)-1)]
def HF(x,y):
    e=inside(x,y)+92+fbm(x,y,.010,3)*46+fbm(x,y,.05,4,2)*6;top=2.0+fbm(x,y,.005,5,3)*.5+.7*smooth(20,140,e)+2.2*smooth(330,80,np.hypot((x-1230)*.9,(y-380)*1.2))
    d=np.hypot(x-VX,(y-VY)*1.08);rg=fbm(x,y,.016,41,4);rd_=np.abs(fbm(np.arctan2(y-VY,x-VX)*60+500,d*.35+80,.09,43,3));con=19*np.maximum(0,1-d/262)**1.3*(1+.10*rg)-rd_*1.1*smooth(262,150,d)*smooth(26,70,d)
    con=np.minimum(con,13.2+.35*fbm(x,y,.06,44));cr=smooth(56,38,d);con=con*(1-cr)+(11.2)*cr;top=top+np.maximum(con,0)
    z=-3+(top+3)*smooth(-52,34,e);dl=segdist(x,y,LS)[0]+fbm(x,y,.05,45,2)*4;lv=smooth(20,11,dl)*(d>34);bk=smooth(36,20,dl)*(1-smooth(20,11,dl));z=np.where(d>38,z-.55*lv+.30*bk,z)
    # まん中右の 入り江
    q=np.hypot((x-1210)/190,(y-690)/96)+fbm(x,y,.012,21,3)*.16;lg=smooth(1.18,.80,q);z=z*(1-lg)+np.minimum(z,-1.7)*lg
    for a,b,r in((-160,330,130),(-200,860,90),(2020,300,140),(2090,930,110),(1900,1290,90),(120,1260,80),(1000,-330,150),(420,-420,110),(1580,-300,120),(1240,1330,70)):
        ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.02,int(abs(a))%97)*26;z=np.maximum(z,-3+(4.6+r*.016)*smooth(-32,34,ee))
    dp=dpath(x,y);fire=np.maximum(lv*smooth(-.3,.3,z),smooth(45,35,d));return z,dict(path=smooth(31.5,28.5,dp+fbm(x,y,.09,11,2)*2.2),near=smooth(80,30,dp),lava=fire,volc=smooth(285,200,d+rg*26),e=np.clip(e/200,0,1))
L,nz=land(HF,2.0);B_.L=L
def ground(t):
    p=t.attr('path');lv=t.attr('lava');vo=t.attr('volc');sp=t.new('ShaderNodeSeparateXYZ');t.set(sp,0,t.pos());z=sp.outputs[2];nz_=t.nz()
    g,gr,gn=tex(t,'leafy_grass',.16);g=t.mix(.82,g,t.mix(t.ramp(t.noise(.10,3),.35,.7),srgb('#7fcb3e'),srgb('#3f9a3c')))
    s1,sr,sn=tex(t,'coast_sand_01',.12);s1=t.mix(.45,t.hsv(s1,.5,.9,1.25),srgb('#f6e3b0'));rk,rr,rn=tex(t,'rock_face_03',.10);r1=t.hsv(t.mix(.45,rk,srgb('#a89a86')),.5,1.1,1.0);r2=t.mix(.62,t.hsv(rk,.5,.6,.55),t.mix(t.ramp(t.noise(.5,5),.35,.7),srgb('#4a3a3c'),srgb('#7a4a3c')))
    zz=t.m('ADD',z,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(.35,4),.5),2.0));c=t.mix(t.ramp(zz,2.35,1.85),g,s1);k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.1,5),.5),.25)),.78,.64);c=t.mix(k,c,r1);c=t.mix(t.ramp(t.m('ADD',vo,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.0,5),.5),.6)),.35,.6),c,r2)
    c1,cr,cn=tex(t,'cobblestone_floor_04',.17);c1=t.mix(.42,t.hsv(c1,.5,.9,1.5),srgb('#e0c08a'));ed=t.m('MULTIPLY',p,t.m('SUBTRACT',1,p));c=t.mix(t.ramp(ed,.04,.22),c,srgb('#8a6a42'));pp=t.ramp(p,.55,.72);c=t.mix(pp,c,c1)
    wet=t.ramp(z,.30,.02);c=t.mix(wet,c,t.hsv(c,.5,1.15,.62));c=t.mix(t.m('MULTIPLY',t.ramp(z,-.5,-2.6),.8),c,srgb('#5aa090'))
    # 溶岩：黒い 皮の われ目から 光る
    v=t.new('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');t.set(v,'Scale',.95);w=t.new('ShaderNodeVectorMath',operation='ADD');t.set(w,0,t.pos());ns=t.new('ShaderNodeTexNoise');t.set(ns,'Scale',1.1);sc=t.new('ShaderNodeVectorMath',operation='SCALE');t.set(sc,0,ns.outputs[1]);t.set(sc,3,1.1);t.set(w,1,sc.outputs[0]);t.set(v,0,w.outputs[0])
    ht=t.m('ADD',t.m('MULTIPLY',t.ramp(v.outputs[0],.26,.0),.8),t.m('MULTIPLY',t.ramp(t.noise(.8,4),.40,.66),.75),cl=True);lc=t.mix(t.ramp(ht,.0,.55),srgb('#c81e00'),t.mix(t.ramp(ht,.5,1.),srgb('#ff6a00'),srgb('#ffd850')));lk=t.ramp(lv,.35,.6);c=t.mix(lk,c,srgb('#2a1210'))
    n=nmap(t,t.mix(pp,t.mix(k,gn,rn),cn),1.1);hh=t.ramp(lv,.02,.35);gl=t.m('MULTIPLY',t.m('SUBTRACT',hh,lk,cl=True),.35)
    return {'Base Color':c,'Roughness':t.mix(pp,(.9,)*3,(.74,)*3),'Normal':n,'Emission Color':lc,'Emission Strength':t.m('ADD',t.m('MULTIPLY',lk,t.m('ADD',.9,t.m('MULTIPLY',ht,3.2))),gl)}
L.mesh(mat('ground',ground))
gm=leafmat('grass','#7fc93a','#4d9a2c',.4);gm2=leafmat('grass2','#a8d64a','#6bb13a',.4);TU=[tuft(16,.42,.16,i) for i in range(4)]+[tuft(14,.72,.15,i+9) for i in range(3)];B_.gm=gm
for i,m in enumerate(TU):m.materials.append(gm if i%2 else gm2)
def okg(x,y):return G(x,y)>2.35 and G(x,y,L.M['path'])<.1 and G(x,y,L.M['volc'])<.25 and L.slope(np.array([float(x)]),np.array([float(y)]))[0]<.8
n=240000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-600,1420,n)],1);A=lambda k=None:L.at(xy[:,0],xy[:,1],k);xy=xy[(A()>2.25+.4*fbm(xy[:,0],xy[:,1],.018,22))&(A(L.M['path'])<.1)&(A(L.M['volc'])<.3)&(L.slope(xy[:,0],xy[:,1])<.85)][:80000];nr=A(L.M['near']);tall=(fbm(xy[:,0],xy[:,1],.02,21)>.15)&(nr<.5);ix=np.where(tall,R.randint(4,7,len(xy)),R.randint(0,4,len(xy)))
scatter('gr',P3(xy,-.03),np.stack([R.normal(0,.15,len(xy)),R.normal(0,.15,len(xy)),R.uniform(0,6.3,len(xy))],1),R.uniform(.7,1.25,len(xy))*(1-.42*nr),ix,TU,'T')
FL=[flower('#ff5a7a','#ffe05a',.6,1,5,.20),flower('#ffd42e','#f08a12',.5,2,5,.18),flower('#ff8a3c','#ffe27a',.55,3,5,.18),flower('#ffffff','#ffc21f',.5,4,5,.17)]
n=26000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-500,1400,n)],1);xy=xy[(fbm(xy[:,0],xy[:,1],.017,33,3)>.30)&(A()>2.35)&(A(L.M['path'])<.05)&(A(L.M['volc'])<.2)][:2600];scatter('fl',P3(xy),np.stack([R.normal(0,.1,len(xy)),R.normal(0,.1,len(xy)),R.uniform(-.6,.6,len(xy))],1),R.uniform(1.,1.5,len(xy)),((fbm(xy[:,0],xy[:,1],.006,44,2)+1)*2.6).astype(int)%4,FL,'T');print('草',len(xy),flush=True)
STN=[asset('rock_moss_set_02',f'rock_moss_set_02_rock{k}',.6,.5,1.4) for k in('08','09','11','12')];edges(STN)
discs(tinted('rim','castle_brick_02_white',.35,'#f0d8a8',.7,dirt=.25,val=1.1))
# ---- ヤシの木
from palm import palm
PL=[palm(1),palm(2,7.0,2.2),palm(3,5.4,1.2),palm(4,6.4,2.8),palm(5,4.6,1.0)]
# ---- 小屋（かやぶき）・店・小物
H=[(1300,520,-.10,2,1.1),(1450,470,.10,3,1.),(1390,860,.06,5,1.05),(1080,860,-.08,6,1.),(1500,700,.14,7,.95)]
TP=tinted('thatch','brown_planks_03',.42,'#e0b45a',.85,uv=True,dirt=.45,val=1.25,st=1.6);bam=tinted('bam','brown_planks_03',.6,'#d8b26a',.75,uv=True,dirt=.35,val=1.2)
def hut(x,y,a,c,s):
    z=min(G(x+dx,y+dy) for dx in(-35,35) for dy in(-28,28))+.55;M=Matrix.Translation(P(x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4);wd=wood()
    def put(me,m,loc=(0,0,0),rot=(0,0,0),bv=0):q=obj('ht',me,c,m);q.matrix_world=M@Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4();bv and bev(q,bv);return q
    for i in range(9):put(boxm(.50,4.4,.14,0,1.,.7),wd,(-2.05+i*.51,0,-.05),bv=.03)
    for sx in(-1,1):
        for sy in(-1,1):put(lathe([(.16,-2),(.15,2.9)],10),wd,(sx*1.95,sy*1.9,0))
    for i in range(22):
        t=i/22*6.283;px,py=1.72*np.sign(math.cos(t))*min(1,abs(math.cos(t))*1.35),1.62*np.sign(math.sin(t))*min(1,abs(math.sin(t))*1.35)
        if py<-1.3 and abs(px)<.75:continue
        put(lathe([(.20,0),(.215,.8),(.20,.85),(.21,1.7),(.195,1.75),(.20,2.5)],9),bam,(px,py,.05))
    nseg=40;v=[];f=[];uv=[];pr=[(3.05,2.15),(2.55,2.62),(1.9,3.22),(1.2,3.95),(.55,4.62),(.10,5.0)]
    for i,(rr,zz) in enumerate(pr):
        for j in range(nseg):t=j/nseg*6.283;k=rr*(1+.045*math.sin(j*2.7+i)+.02*math.sin(j*7.1));v.append((math.cos(t)*k,math.sin(t)*k*.95,zz-(.16*abs(math.sin(j*1.9)) if i==0 else 0)))
    for i in range(len(pr)-1):
        for j in range(nseg):p,q=i*nseg+j,i*nseg+(j+1)%nseg;f.append((p,q,q+nseg,p+nseg));uv+=[(j*.35,i*.6),((j+1)*.35,i*.6),((j+1)*.35,i*.6+.6),(j*.35,i*.6+.6)]
    q=put(mesh('rf',v,f,uv),TP);m=q.modifiers.new('s','SOLIDIFY');m.thickness=.30;put(lathe([(.22,4.8),(.28,5.0),(.12,5.35),(.02,5.5)],12),bam);put(boxm(1.2,.08,2.0,.05),flat('dark2','#2a1a10',.9),(0,-1.55,0));put(boxm(1.6,.8,.25,-.35),wd,(0,-2.6,0),bv=.04)
for i,(x,y,a,sd,s) in enumerate(H):
    if not clear(x,y,5.2*s,52):print('小屋 かくす',x,y)
    hut(x,y,a,'P0' if i%2 else 'P1',s);KEEP.append((x,y,88))
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#ff8a1e' if k==0 else '#12a5a0');KEEP.append((x,y-74,70))
# さん橋と ふね（入り江）
wd=wood();x0,y0=1330,655
for k in range(9):bev(obj('pr',boxm(.52,1.9,.14,0,1.,.7),'P1',wd,P(x0-k*11,y0+k*3,.62),(0,random.uniform(-.02,.02),random.uniform(-.03,.03)+.27)),.03)
for k in(0,3,6,8):
    for s in(-1,1):obj('ps',lathe([(.14,-2.5),(.13,.95),(.02,1.0)],9),'P1',wd,P(x0-k*11+s*4,y0+k*3+s*17,0))
def canoe(x,y,a,col,c):
    n=16;v=[];f=[];cs=8
    for i in range(n+1):
        u=i/n*2-1;w=.62*(1-abs(u)**2.6)+.03;h=.50+.55*abs(u)**3
        for j in range(cs+1):t=math.pi*(j/cs);v.append((u*2.3,-math.cos(t)*w,h-math.sin(t)*(.55+.30*abs(u)**3)))
    for i in range(n):
        for j in range(cs):k=i*(cs+1)+j;f.append((k,k+1,k+cs+2,k+cs+1))
    q=obj('cn',mesh('cn',v,f),c,flat('cn'+col,col,.45),P(x,y,.05),(0,0,a));m=q.modifiers.new('s','SOLIDIFY');m.thickness=.10
    for u in(-.8,.7):bev(obj('cs',boxm(.35,1.05,.08,.42),c,wd,P(x,y,.05)+Vector((math.cos(a)*u,math.sin(a)*u,0)),(0,0,a)),.02)
canoe(1215,715,.35,'#e5423f','P0');canoe(1150,660,-.5,'#ffb52e','P0')
LTR=[]
for x,y in((700,850),(1000,450),(1140,540),(1560,560),(400,320),(1310,970),(520,860)):
    if clear(x,y,2.6,18) and free(x,y) and G(x,y)>.8:
        z=G(x,y);obj('to',lathe([(.10,-.4),(.09,2.1),(.24,2.3),(.26,2.6),(.18,2.62)],10),'P0',bam,P(x,y,z));obj('tf',lathe([(.17,2.58),(.22,2.8),(.13,3.1),(.02,3.45)],10),'P0',mat('flame',lambda t:{'Base Color':srgb('#ff8a1e'),'Emission Color':srgb('#ffa030'),'Emission Strength':5.}),P(x,y,z))
B_1=asset('Barrel_01','Barrel_01');CR=asset('wooden_crate_01','wooden_crate_01')
for x,y,a,m in((1360,600,.3,B_1),(1372,612,1.,B_1),(1345,615,.4,CR),(1040,900,0,CR),(1470,560,1,B_1)):
    if clear(x,y,1.2,14):obj('b',m,'P0',None,P(x,y,G(x,y)),(0,0,a),1.35)
okp=lambda x,y,h=6.:G(x,y)>1.0 and G(x,y,L.M['path'])<.1 and G(x,y,L.M['volc'])<.15 and G(x,y,L.M['lava'])<.05 and L.slope(np.array([float(x)]),np.array([float(y)]))[0]<1.1 and clear(x,y,8.6,84) and free(x,y,38)
p=poisson(80,(60,1800,40,1130),84,lambda x,y:okp(x,y) and dpath(np.array([float(x)]),np.array([float(y)]))[0]>50,11);spread('pal',p,PL,(.80,1.10),13,tilt=.05)
q=poisson(260,(-420,2280,-560,1420),58,lambda x,y:G(x,y)>1.0 and inside(np.array([float(x)]),np.array([float(y)]))[0]<-60 and clear(x,y,9.5,95),18);spread('pf',q,PL,(.9,1.3),19)
core=flat('core','#2f5a22',.9);BU=[bush(10+i,leafmat('lb%d'%i,*c,.38,.5),core) for i,c in enumerate((('#86c93c','#4f9a32'),('#5cc05a','#2f8a4a'),('#b8d64a','#86b838')))]
b=poisson(170,(80,1760,60,1120),32,lambda x,y:okg(x,y) and fbm(np.array([float(x)]),np.array([float(y)]),.011,66,3)[0]>-.02 and clear(x,y,1.2,16) and free(x,y,6) and dpath(np.array([float(x)]),np.array([float(y)]))[0]>42,23);spread('bsh',b,BU,(.55,1.5),24)
RK=[asset('rock_moss_set_01',f'rock_moss_set_01_rock0{k}',.6,.5,1.2) for k in(2,3,4,6)];b=poisson(110,(-380,2260,-260,1400),58,lambda x,y:-1.6<G(x,y)<1.1 or (G(x,y,L.M['volc'])>.4 and G(x,y,L.M['lava'])<.02 and clear(x,y,1.5,20) and R.rand()<.6),29);spread('rk',b,RK,(.4,1.1),30,'T',-.35);print('木',len(p),len(q),flush=True)
wm=stone('gst','#c9b08a',.6,.35);q=ND[J['bids'][0]]
for sx in(-1,1):
    x,y=q[0]+sx*52,q[1];z=G(x,y);bev(obj('gp',boxm(1.1,1.0,2.7,-.4,.88,.9),'P1',wm,P(x,y,z)),.10);bev(obj('gc',boxm(1.3,1.2,.28,2.25),'P1',wm,P(x,y,z)),.06)
    for ex_ in(-.22,.22):obj('ge',lathe([(.001,-.02),(.13,0),(.001,.06)],12),'P1',mat('geye',lambda t:{'Base Color':srgb('#ff8a1e'),'Emission Color':srgb('#ff8a1e'),'Emission Strength':3.}),P(x,y,z)+Vector((ex_,-.52,1.55)),(math.pi/2,0,0))
    obj('gf',lathe([(.17,2.5),(.34,2.8),(.20,3.3),(.02,3.8)],10),'P1',mat('flame',lambda t:{'Base Color':srgb('#ff8a1e'),'Emission Color':srgb('#ffa030'),'Emission Strength':5.}),P(x,y,z))
finish(w1='#0f8fc8',w2='#5fe6d8',pet='#ff9a3c',crater=[VX,VY,round(11.4*U,1)]);sun();world();camera()
if __name__=='__main__':go()
