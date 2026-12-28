# くもの上の にじ島：雲の海に うかぶ 草の島・白い神殿・滝・気球。にじの はしは ゲーム側で かける
from parts import *
import base as B_
J,N,ND,SEG,LP,R=setup('sky',19);BI=set(J['bids']);MS=[(N[i][:2],N[k][:2]) for i in range(len(N)) for k in N[i][3] if i not in BI and k not in BI];C0=LP.mean(0);dmain=lambda x,y:segdist(x,y,MS)[0]
ISL=((560,560,120,3.0),(1330,520,130,3.0),(-190,300,100,5),(-160,960,110,4.5),(2060,240,120,5.5),(2090,900,120,4.5),(900,1330,100,3.6),(120,-240,120,6),(980,-230,150,6.5),(1720,-260,110,6),(820,840,58,2.4),(1097,962,74,2.7))
def HF(x,y):
    d=dmain(x,y);i=inside(x,y);e=np.where(i<0,112+smooth(320,120,y)*70,58)+fbm(x,y,.011,3)*np.where(i<0,34,9)+fbm(x,y,.05,4,2)*6-d;top=2.4+fbm(x,y,.006,5,3)*.4+smooth(70,190,d)*np.where(i<0,1.4,0);z=-3+(top+3)*smooth(-13,11,e)
    for a,b,r,h in ISL:ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.018,int(abs(a))%97)*24;z=np.maximum(z,-3+(3+h)*smooth(-14,12,ee))
    return z,dict(path=smooth(31.5,28.5,d+fbm(x,y,.09,11,2)*1.5),near=smooth(80,30,d))
L,nz=land(HF,2.2,skip=BI,fix=2.75);B_.L=L
def ground(t):
    p=t.attr('path');sp=t.new('ShaderNodeSeparateXYZ');t.set(sp,0,t.pos());z=sp.outputs[2];nz_=t.nz();g,gr,gn=tex(t,'leafy_grass',.16);g=t.mix(.84,g,t.mix(t.ramp(t.noise(.10,3),.35,.7),srgb('#a6e06a'),srgb('#6cc476')))
    a,ar,an=tex(t,'rock_face_03',.11);r1=t.mix(.62,t.hsv(a,.5,.5,1.2),t.mix(t.ramp(z,.2,2.6),srgb('#8f86c8'),srgb('#f2dcc4')));k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.1,5),.5),.25)),.78,.62);c=t.mix(k,g,r1)
    c1,cr,cn=tex(t,'castle_brick_02_white',.15);c1=t.mix(.55,t.hsv(c1,.5,.5,1.2),srgb('#fff4e2'));ed=t.m('MULTIPLY',p,t.m('SUBTRACT',1,p));c=t.mix(t.ramp(ed,.04,.22),c,srgb('#e8b85a'));pp=t.ramp(p,.55,.72);c=t.mix(pp,c,c1);c=t.mix(t.ramp(z,.75,.0),c,srgb('#e8efff'))
    return {'Base Color':c,'Roughness':t.mix(pp,(.9,)*3,(.6,)*3),'Normal':nmap(t,t.mix(pp,t.mix(k,gn,an),cn),1.05)}
L.mesh(mat('ground',ground))
gm=leafmat('grass','#a6e06a','#6cc060',.4);gm2=leafmat('grass2','#c4ec84','#8ad070',.4);TU=[tuft(16,.42,.16,i) for i in range(4)]+[tuft(14,.68,.15,i+9) for i in range(3)];B_.gm=gm
for i,m in enumerate(TU):m.materials.append(gm if i%2 else gm2)
A=lambda xy,k=None:L.at(xy[:,0],xy[:,1],k);n=260000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-560,1420,n)],1);xy=xy[(A(xy)>1.9)&(A(xy,L.M['path'])<.1)&(L.slope(xy[:,0],xy[:,1])<.85)][:60000];nr=A(xy,L.M['near']);tall=(fbm(xy[:,0],xy[:,1],.02,21)>.15)&(nr<.5);ix=np.where(tall,R.randint(4,7,len(xy)),R.randint(0,4,len(xy)))
scatter('gr',P3(xy,-.03),np.stack([R.normal(0,.15,len(xy)),R.normal(0,.15,len(xy)),R.uniform(0,6.3,len(xy))],1),R.uniform(.7,1.2,len(xy))*(1-.42*nr),ix,TU,'T')
FL=[flower('#ff9ac8','#ffe05a',.6,1,5,.20),flower('#ffffff','#ffc21f',.5,2,5,.18),flower('#b89aff','#fff2a0',.55,3,5,.18),flower('#ffd84a','#ff9a2c',.5,4,5,.18)]
n=30000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-560,1400,n)],1);xy=xy[(fbm(xy[:,0],xy[:,1],.017,33,3)>.12)&(A(xy)>2.)&(A(xy,L.M['path'])<.05)][:3200];scatter('fl',P3(xy),np.stack([R.normal(0,.1,len(xy)),R.normal(0,.1,len(xy)),R.uniform(-.6,.6,len(xy))],1),R.uniform(1.,1.5,len(xy)),((fbm(xy[:,0],xy[:,1],.006,44,2)+1)*2.6).astype(int)%4,FL,'T');print('木 草',len(xy),flush=True)
gd=GOLD();wh=stone('mar','#fffaf2',.80,.34);wh2=stone('mar2','#e9e2f6',.7,.34)
# マスの台（はしの マスは ゲームの 橋に のるので 台なし）
al=[(i,n_) for i,n_ in enumerate(N) if i not in BI];Nk,nk=B_.N,B_.nz;B_.N=[n_ for _,n_ in al];B_.nz=[nz[i] for i,_ in al];discs(gd);B_.N,B_.nz=Nk,nk
# ---- 雲
cm=mat('cloud',lambda t:{'Base Color':(.97,.98,1.),'Roughness':1.,'Subsurface Weight':.35,'Subsurface Radius':(1.,1.,1.),'Subsurface Scale':.6,'Emission Color':(.80,.88,1.),'Emission Strength':.34,'Normal':bump(t,t.noise(1.6,6,.62),.55,.25)})
def cloudm(seed,w):
    r=np.random.RandomState(seed);o=[]
    for k in range(13):
        a=r.uniform(-1,1);q=(1-a*a)**.5;R0=w*(.20+.22*q)*r.uniform(.8,1.15);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=R0,location=(a*w*.95,r.uniform(-.22,.22)*w,R0*.42+r.uniform(0,.18)*w*q));b=bpy.context.object;b.scale=(1,1,.86);b.data.materials.append(cm);b.data.polygons.foreach_set('use_smooth',[True]*len(b.data.polygons));bpy.context.collection.objects.unlink(b);coll('tmp').objects.link(b);o.append(b)
    return join(o,f'cl{seed}','tmp')
CL=[cloudm(i,w) for i,w in enumerate((2.2,2.8,1.8,3.4))]
# 島の へりに まとわりつく 雲
q=poisson(150,(-440,2300,-520,1430),92,lambda x,y:G(x,y)<-1.5 and max(G(x+a,y+b) for a,b in((55,0),(-55,0),(0,55),(0,-55),(40,-40),(-40,-40)))>1. and clear(x,y,1.7,46) and dpath(np.array([float(x)]),np.array([float(y)]))[0]>95,31);r=np.random.RandomState(3);pt=P3(q);pt[:,2]=r.uniform(-.7,-.1,len(q));g=np.arange(len(q))%2
for k in(0,1):scatter('cl%d'%k,pt[g==k],np.stack([np.zeros((g==k).sum())]*2+[r.uniform(-.4,.4,(g==k).sum())],1),r.uniform(.7,1.15,(g==k).sum()),r.randint(0,4,(g==k).sum()),CL,f'P{k}')
print('木 雲',len(q),flush=True)
# ---- 白い神殿（うしろの 島）・かねの塔
def temple(x,y,s,c):
    z=G(x,y)-.05;put=putter(x,y,z,0,s,c)
    for i in range(3):put(lathe([(4.6-i*.4,-.6 if i==0 else i*.28-.05),(4.6-i*.4,i*.28+.28),(.001,i*.28+.28)],56),wh if i%2 else wh2)
    for j in range(10):a=j/10*6.283+.314;column(put,3.9,.30,wh,math.cos(a)*3.1,math.sin(a)*3.1,.84)
    put(lathe([(2.7,5.0),(3.6,5.0),(3.65,5.35),(3.5,5.5),(2.7,5.5)],56),wh);put(torus(3.6,.09),gd,(0,0,5.22));put(lathe([(3.3*math.cos(t),5.5+2.7*math.sin(t)) for t in np.linspace(0,1.5,16)]+[(.05,8.2)],56),mat('dom',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.2,4),.3,.7),srgb('#6fc4f0'),srgb('#4f9fe0')),'Roughness':.25,'Metallic':.2}))
    for j in range(12):a=j/12*6.283;v=[(math.cos(a)*3.36*math.cos(t),math.sin(a)*3.36*math.cos(t),5.5+2.76*math.sin(t)) for t in np.linspace(0,1.45,14)];d=(-math.sin(a)*.07,math.cos(a)*.07);put(mesh('rb',[(p[0]+d[0]*s_,p[1]+d[1]*s_,p[2]) for p in v for s_ in(-1,1)],[(i*2,i*2+1,i*2+3,i*2+2) for i in range(13)]),gd,th=.08)
    put(lathe([(.30,8.1),(.36,8.35),(.10,8.5),(.05,9.2),(.22,9.35),(.001,9.6)],20),gd);put(lathe([(.9,.84),(.8,1.6),(.95,1.75),(.001,1.75)],28),wh2);put(ball(.55,28),glow('orb','#9fe8ff',1.4),(0,0,2.35));KEEP.append((x,y,100*s))
temple(1330,500,.92,'P1');temple(980,-250,1.25,'P1')
def bell(x,y,c):
    z=G(x,y)-.05;put=putter(x,y,z,0,1.,c);put(boxm(3.6,2.0,.4,-.2),wh2,bv=.06)
    for sx in(-1,1):column(put,3.8,.30,wh,sx*1.25,0,.2)
    n=24;v=[];f=[]
    for i in range(n+1):
        t=math.pi*i/n
        for r_ in(1.0,1.55):
            for y_ in(-.35,.35):v.append((math.cos(t)*r_,y_,4.1+math.sin(t)*r_))
    for i in range(n):b=i*4;f+=[(b,b+2,b+6,b+4),(b+1,b+5,b+7,b+3),(b+2,b+3,b+7,b+6),(b,b+4,b+5,b+1)]
    put(mesh('ac',v,f),wh);put(lathe([(.62,2.9),(.58,3.05),(.40,3.35),(.34,3.9),(.18,4.15),(.001,4.2)],28),gd);put(ball(.14,14),gd,(0,0,2.85));KEEP.append((x,y,50))
bell(ND[J['bids'][0]][0]+100,ND[J['bids'][0]][1]-128,'P1') if G(ND[J['bids'][0]][0]+100,ND[J['bids'][0]][1]-128)>2 else print('かね 木 なし');bell(560,540,'P0')
for k,i in enumerate(J['shops']):x,y=ND[i];stall(x/U,-(y-74)/U,G(x,y-74),0,'P1','#4fb0f0' if k==0 else '#ff8ac0');KEEP.append((x,y-74,70))
# ---- 滝（島の ふちから 雲へ）
wf=mat('fall',lambda t:(lambda n_:{'Base Color':t.mix(n_,srgb('#9fdcff'),(1,1,1)),'Roughness':.2,'Emission Color':t.mix(n_,srgb('#8fd4ff'),(1,1,1)),'Emission Strength':.55})(t.ramp(t.noise(3.2,4,.6),.38,.62)))
for x,y,w in((560,672,1.9),(1330,646,2.2),(1430,1080,2.4),(300,1010,2.0)):
    yy=y
    for k in range(60):
        if G(x,yy)<1.2:break
        yy+=3
    if k<2 or k>58:print('木 滝 なし',x,y);continue
    z0=G(x,yy-14)+.05;n=12;m=9;v=[];f=[]
    for i in range(n+1):
        u=i/n
        for j in range(m+1):q=j/m-.5;v.append((x/U+q*w*(1+.25*u),-(yy-8)/U-.25-.9*u**.5+.06*math.sin(j*2.3+i),z0-(z0+1.2)*u**1.7))
    for i in range(n):
        for j in range(m):k_=i*(m+1)+j;f.append((k_+m+1,k_+m+2,k_+1,k_))
    obj('wf',mesh('wf',v,f),'P0',wf);obj('ws',CL[2],'P0',None,(x/U,-(yy+18)/U,-.7),sc=.55)
# ---- 気球・風車の花
def balloon(x,y,h,s,cols,c):
    put=putter(x,y,h,0,s,c);stripes([(.42,1.55),(.75,1.9),(1.35,2.7),(1.68,3.6),(1.60,4.5),(1.15,5.2),(.45,5.6),(.02,5.66)],8,cols,c,put,6);put(torus(.44,.06),gd,(0,0,1.55));put(lathe([(.42,0),(.50,.62),(.46,.66),(.40,.08),(.001,.06)],18),wood('bas','#b07a42',.6))
    for j in range(4):a=j/4*6.283+.785;put(lathe([(.02,.6),(.02,1.6)],6),wood('bas','#b07a42',.6),(math.cos(a)*.40,math.sin(a)*.40,0))
for x,y,h,s,co,c in((60,620,5.,1.15,('#ff6a6a','#fff6e4'),'P1'),(1850,540,5.5,1.25,('#4fb0f0','#fff6e4'),'P0'),(1180,-60+40,8.5,.95,('#ffb93c','#ff7ab0'),'P0'),(1900,1230,4.5,1.2,('#7bd36a','#fff6e4'),'P1'),(-250,700,6,1.1,('#a07bf0','#ffd86a'),'P0')):balloon(x,y,h,s,co,c)
def pin(x,y,c,col):
    z=G(x,y);put=putter(x,y,z,0,1.,c);put(lathe([(.09,-.3),(.07,2.7)],10),wh)
    for k in range(6):
        a=k/6*6.283;ca,sa=math.cos(a),math.sin(a);p=lambda u,w,d:(u*ca-w*sa,-.22-d,2.7+u*sa+w*ca);put(mesh('pw',[p(0,0,0),p(.95,-.05,.0),p(.85,.42,.22),p(.35,.30,.12)],[(0,1,2,3)],None,False),flat('pw'+col[k%2],col[k%2],.5),th=.03)
    put(ball(.13,14),gd,(0,-.30,2.7));KEEP.append((x,y,22))
for i,(x,y) in enumerate(((880,150),(1450,190),(220,560),(1700,700),(700,1040),(1420,1010),(420,330),(1000,1090))):
    if G(x,y)>1.8 and clear(x,y,3.7,26) and free(x,y,-10):pin(x,y,'P0',[('#ff6a9a','#fff2c0'),('#4fb0f0','#fff2c0'),('#ffb93c','#ff7a5a')][i%3])
# ---- パステルの 木・しげみ
core=flat('core','#4f8a5a',.9);TR=[tree(20+i,leafmat('lt%d'%i,*c,.4,.5),core,h,w) for i,(c,h,w) in enumerate(((('#ffc0dc','#f08ab8'),4.8,1.9),(('#a8e88a','#5cb86a'),5.2,2.0),(('#e8daff','#c4a8f4'),4.4,1.8),(('#fff0a0','#f0c850'),4.0,1.6)))]
d1=lambda x,y:dpath(np.array([float(x)]),np.array([float(y)]))[0];sl=lambda x,y:L.slope(np.array([float(x)]),np.array([float(y)]))[0]
p=poisson(170,(-420,2280,-560,1420),50,lambda x,y:G(x,y)>2. and sl(x,y)<1. and d1(x,y)>54 and clear(x,y,5.4,46) and free(x,y,20),18);spread('tr',p,TR,(.72,1.05),19)
BU=[bush(10+i,leafmat('lb%d'%i,*c,.38,.5),core) for i,c in enumerate((('#b4ec84','#6cc060'),('#ffb0d4','#e87ab0'),('#dccaff','#b498ec')))];b=poisson(170,(-300,2150,-300,1300),32,lambda x,y:G(x,y)>2. and d1(x,y)>42 and clear(x,y,1.2,16) and free(x,y,2) and sl(x,y)<.9,23);spread('bsh',b,BU,(.6,1.1),24);print('木',len(p),len(b),flush=True)
finish(w1='#3f8fe0',w2='#8fc8f8',pet='#ffffff',sky=2,bridge=1);sun((1,.95,.84),4.0,(-.45,-.55,.72));world((.42,.62,1.),(.95,.95,1.),(.80,.86,1.),1.0);camera()
if __name__=='__main__':go()
