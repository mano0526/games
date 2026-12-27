# ミニゲームの 遊び場 その2：画面の点と ぴったり 同じ 場所に 描く（ゲーム側は 伸び縮みなしで 貼る）
#  race（周回コース）・hockey（ホッケー台の 部屋）・night（夜の草原）。使い方は arena.py と 同じ
import sys
import arena as A
from arena import *
from props import star2d
def ball(r,n=20):return lathe([(r[0]*math.sin(t)+.0001,-r[2]*math.cos(t)) for t in np.linspace(0,math.pi,n//2+1)],n)
def ell_(cx,cy,rx,ry,n=128):return [(cx+math.cos(a)*rx,cy+math.sin(a)*ry) for a in np.arange(n)/n*2*math.pi]
def stripe(name,c1,c2,k,axis=0,r=.45):
    def f(t):
        p=t.new('ShaderNodeSeparateXYZ');t.set(p,0,t.pos());a=t.m('ARCTAN2',t.m('MULTIPLY',t.m('ADD',p.outputs[1],CYB),2.6),t.m('SUBTRACT',p.outputs[0],32.));s=t.m('GREATER_THAN',t.m('FRACT',t.m('MULTIPLY',a,k/6.28318)),.5);c=t.mix(s,srgb(c1),srgb(c2));return {'Base Color':t.mix(t.m('MULTIPLY',t.ramp(t.noise(3,4),.4,.75),.3),c,t.hsv(c,.5,.9,.6)),'Roughness':r}
    return mat(name,f)
CX,CY,RX,RY,TW=640,430,470,210,90
CYB=CY/(20*SE)
def tyre(x,y,z,c):
    obj('ty',lathe([(.42,-.26),(.72,-.28),(.82,-.12),(.82,.12),(.72,.28),(.42,.26),(.38,0),(.42,-.26)],26),'T',c,B(x,y,z))
def race():
    dE=lambda X,Y:np.abs(np.hypot((X-CX)/RX,(Y-CY)/RY)-1)*(RX+RY)/2
    out_=lambda X,Y:np.hypot((X-CX)/(RX+TW/2+34),(Y-CY)/(RY+TW/2+30))
    hz=lambda X,Y:np.where(out_(X,Y)>1.02,.2*smooth(1.02,1.2,out_(X,Y))+1.8*smooth(1.35,1.9,out_(X,Y)),0)
    g=gm('gr','#8ccb3a','#5aa836');field(hz,g)
    def lawn(t):
        gg,gr,gn=tex(t,'leafy_grass',.20);p=t.new('ShaderNodeSeparateXYZ');t.set(p,0,t.pos());s=t.m('GREATER_THAN',t.m('FRACT',t.m('MULTIPLY',t.m('ADD',p.outputs[0],p.outputs[1]),.11)),.5);c=t.mix(.82,gg,t.mix(s,srgb('#93d146'),srgb('#74bd3c')));return {'Base Color':t.mix(t.m('MULTIPLY',t.ramp(t.noise(.9,5),.4,.7),.3),c,t.hsv(c,.5,1.,.7)),'Roughness':.95,'Normal':nmap(t,gn,.9)}
    plate(ell_(CX,CY,RX-TW/2-8,RY-TW/2-8),-.4,.07,mat('lawn',lawn))
    def asp(t):
        p=t.new('ShaderNodeSeparateXYZ');t.set(p,0,t.pos());dx=t.m('DIVIDE',t.m('SUBTRACT',p.outputs[0],32.),RX/20);dy=t.m('DIVIDE',t.m('ADD',p.outputs[1],CYB),RY/(20*SE));r=t.m('SQRT',t.m('ADD',t.m('MULTIPLY',dx,dx),t.m('MULTIPLY',dy,dy)))
        n=t.noise(22,3,.7);n2=t.noise(.35,4);c=t.mix(t.ramp(n,.35,.7),srgb('#6e6c78'),srgb('#4d4b58'));c=t.mix(t.m('MULTIPLY',t.ramp(n2,.4,.7),.5),c,srgb('#857f86'))
        for o in(-.035,.035,.012):   # タイヤの あと
            w=t.m('SUBTRACT',1,t.m('MULTIPLY',t.m('ABSOLUTE',t.m('SUBTRACT',r,1+o)),70));c=t.mix(t.m('MULTIPLY',t.m('MULTIPLY',t.clampv(w) if hasattr(t,'clampv') else t.m('MAXIMUM',w,0),t.ramp(t.noise(.5,3),.42,.62)),.55),c,srgb('#2e2b36'))
        return {'Base Color':c,'Roughness':.82,'Normal':bump(t,n,.35,.05)}
    n=160;ringp(ell_(CX,CY,RX+TW/2,RY+TW/2,n),ell_(CX,CY,RX-TW/2,RY-TW/2,n),-.3,.04,mat('asp',asp))
    cb=stripe('cb','#f4efe6','#e03a30',44);cb2=stripe('cb2','#f4efe6','#e03a30',34)
    for rx,ry,w,m in((RX+TW/2+9,RY+TW/2+9,9,cb),(RX-TW/2,RY-TW/2,9,cb2)):bev(ringp(ell_(CX,CY,rx,ry,n),ell_(CX,CY,rx-w-4,ry-w-4,n),-.3,.22,m),.08,3)
    wl=flat('wl','#f3f0ea',.6);bk=flat('bk','#26222e',.6)
    # 白い 点線・矢印・スタートの 市松
    for k in range(44):
        a0=k/44*6.283;a1=a0+.075;q=[]
        for a,e in((a0,-1.6),(a1,-1.6),(a1,1.6),(a0,1.6)):q.append((CX+math.cos(a)*(RX+e),CY+math.sin(a)*(RY+e)))
        plate(q,.03,.055,wl)
    for k in range(8):
        for j in range(3):plate([(CX-18+j*12,CY+RY-TW/2+k*TW/8),(CX-6+j*12,CY+RY-TW/2+k*TW/8),(CX-6+j*12,CY+RY-TW/2+(k+1)*TW/8),(CX-18+j*12,CY+RY-TW/2+(k+1)*TW/8)],.03,.057,wl if (k+j)%2 else bk)
    for k in range(12):
        a=k/12*6.283+.26
        if abs(math.sin(a))<.05:continue
        px,py=CX+math.cos(a)*RX,CY+math.sin(a)*RY;dx,dy=-math.sin(a)*RX,math.cos(a)*RY;l=math.hypot(dx,dy);dx/=l;dy/=l;P_=[(16,0),(-10,-15),(-4,0),(-10,15)];plate([(px+x*dx-y*dy,py+x*dy+y*dx) for x,y in P_],.03,.056,flat('ar','#e9c64a',.6))
    # 芝の うちがわ：池・ふん水・花だん
    wt=water('pd','#1f9fd8','#43c4e6');st=stone('wall','#e6dcc8',.6,.30);plate(ell_(CX,CY,118,56,64),0,.10,wt);bev(ringp(ell_(CX,CY,132,68,64),ell_(CX,CY,116,54,64),-.2,.42,st),.1,3)
    wh=stone('trim','#fff4dc',.75,.5);obj('fn',lathe([(1.1,0),(1.0,.4),(.35,.7),(.28,1.7),(1.5,2.1),(1.6,2.35),(1.45,2.3),(.2,2.1),(.16,2.9),(.7,3.1),(.75,3.25),(.1,3.15),(.001,3.6)],36),'T',wh,B(CX,CY,.05))
    r=np.random.RandomState(3);F=[flower('#ffffff','#ffc21f',.5,1),flower('#ffd42e','#f08a12',.45,2),flower('#ff6f9c','#ffd84d',.5,3),flower('#a678f0','#ffe27a',.55,4)]
    p=[]
    for i in range(1500):
        a=r.uniform(0,6.283);q=r.uniform(.40,.56);p.append((CX+math.cos(a)*(RX-60)*q,CY+math.sin(a)*(RY-60)*q*1.12,int(a/6.283*16)%4))
    p=np.array(p);scatter('fl',np.stack([p[:,0]/20,-p[:,1]/(20*SE),np.full(len(p),.07)],1),np.stack([r.normal(0,.12,len(p)),r.normal(0,.12,len(p)),r.uniform(0,6.3,len(p))],1),r.uniform(1.,1.6,len(p)),p[:,2].astype(int),F,'T')
    # タイヤの かべ（曲がり角の 外）
    tb=[flat('t1','#2a2732',.7),flat('t2','#e8e2da',.6),flat('t3','#d8342c',.5)]
    for s in(-1,1):
        for k in range(15):
            a=(0 if s>0 else math.pi)+(k-7)*.105;x=CX+math.cos(a)*(RX+TW/2+34);y=CY+math.sin(a)*(RY+TW/2+34)
            for z in range(2):tyre(x,y,.35+z*.52,tb[(k+z)%3])
    # 観客席（上）と のぼり
    wd=wood('sw','#c08a54',.6,.5);cc=[flat('p'+str(i),c,.6) for i,c in enumerate(('#ff6b5a','#ffd04a','#4aa8ff','#5fce74','#c08aff','#ffffff','#ff9ac8','#ff9a3c'))]
    for x0 in(180,880):
        for j in range(4):
            y=112-j*24;z=.5+j*1.0;bev(obj('st',boxm(12.4,1.7,.4,z-.4),'T',wd,B(x0+120,y)),.06);obj('sb',boxm(12.4,.2,z,0),'T',wd,B(x0+120,y+12))
            for i in range(15):
                if r.rand()<.12:continue
                x=x0+6+i*16.4+r.uniform(-3,3);m=cc[r.randint(8)];obj('hb',ball((.36,.32,.42)),'T',m,B(x,y,z+.42));obj('hh',ball((.34,.33,.34)),'T',cc[r.randint(8)] if r.rand()<.5 else flat('sk','#ffd9b8',.6),B(x,y,z+1.08))
        for x in(x0-8,x0+248):obj('po',lathe([(.12,0),(.12,7.2),(.25,7.3),(.001,7.6)],10),'T',wh,B(x,34))
        aw_=[flat('aw'+str(x0),'#e5473c' if x0<500 else '#2f78e0',.8),flat('awh','#fff4e2',.8)]
        v=[];n_=26
        for i in range(n_+1):
            u=i/n_;x=x0-8+256*u;v+=[(x/20,-34/(20*SE)+1.4,7.4+.22*math.sin(u*40)),(x/20,-34/(20*SE)-1.7,6.4+.22*math.sin(u*40))]
        obj('rf',mesh('rf',v,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n_)],None,False,[(i//2)%2 for i in range(n_)]),'T',aw_)
    pal=['#ff5a4a','#ffc22e','#3fa8ff','#4fce74','#c07aff']
    for i in range(18):
        x=455+i*22;z=5.4-1.5*math.sin(i/17*math.pi);obj('pn',mesh('pn',[(-.42,0,0),(.42,0,0),(0,0,-1.)],[(0,1,2)],None,False),'T',flat('pn'+str(i%5),pal[i%5],.6),B(x,52,z+1.))
    core,core2,l1,l2,l3,l4,lp=greens();T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(4,l3,core2,4.8,2.1),tree(5,l4,core,5.2,2.1)]
    for x,y,k,s in((-60,60,0,1.5),(40,60,2,1.3),(130,20,1,1.3),(480,10,0,1.3),(560,-14,2,1.2),(650,4,1,1.3),(740,-12,3,1.3),(820,16,2,1.2),(1190,30,1,1.3),(1262,70,0,1.4),(1400,20,3,1.5),(-60,300,1,1.3),(-80,520,3,1.2),(1350,300,0,1.3),(1360,560,2,1.3),(-130,180,3,1.4),(1430,440,1,1.4),(40,760,0,1.),(1250,780,1,1.),(1190,700,2,.9),(80,690,3,.9),(-90,-80,1,1.6),(250,-90,0,1.6),(430,-100,3,1.5),(700,-110,1,1.6),(980,-100,2,1.5),(1240,-80,0,1.6)):put(T[k],x,y,.2,x,s)
    ok=lambda X,Y:((out_(X,Y)>1.06)&~((Y<130)&(X>165)&(X<1145)))|((np.hypot((X-CX)/(RX-TW/2-20),(Y-CY)/(RY-TW/2-20))<1)&(np.hypot((X-CX)/146,(Y-CY)/80)>1))
    grass(9000,ok,.34,flowers=300,z=lambda X,Y:hz(X,Y)+.05)
def hockey():
    ar=(110,140,1060,540);MX=640;MY=410;GH=250
    # 部屋：あい色の じゅうたんに 星もよう、木の こしかべ、ネオン
    def cp(t):
        n=t.noise(9,3);v=t.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=.55
        try:t.set(v,0,t.pos())
        except Exception:pass
        d=v.outputs[0];c=t.mix(t.ramp(n,.35,.7),srgb('#4a3fb0'),srgb('#372f92'));c=t.mix(t.m('LESS_THAN',d,.15),c,v.outputs[1]);return {'Base Color':t.mix(.35,c,srgb('#4338a4')),'Roughness':.98,'Normal':bump(t,n,.4,.05)}
    field(lambda X,Y:X*0-3.2,mat('cpt2',cp),st=60)
    def ice_(t):
        a,b,c_=t.noise(.35,4),t.noise(5,3),t.noise(26,2);c=t.mix(t.ramp(a,.3,.7),srgb('#eef6ff'),srgb('#dcebfb'));return {'Base Color':t.mix(t.m('MULTIPLY',t.ramp(b,.5,.75),.12),c,srgb('#b8d2ee')),'Roughness':.10,'Coat Weight':.6,'Coat Roughness':.04,'Normal':bump(t,c_,.05,.006)}
    pl=rrect(*ar,30,10);plate(pl,-1.2,0,mat('sf',ice_))
    red=flat('ln','#e0382f',.25);blu=flat('lb','#2f74e0',.25);sr=flat('lr2','#f7b9b2',.25);sb=flat('lb2','#b7d2f7',.25)
    def arc(cx,cy,r0,r1,a0,a1,m,z=.012,n=48,fill=False):
        o=[(cx+math.cos(a)*r1,cy+math.sin(a)*r1) for a in np.linspace(a0,a1,n)];i=[(cx+math.cos(a)*r0,cy+math.sin(a)*r0) for a in np.linspace(a0,a1,n)]
        v=[B(*p,z) for p in o]+[B(*p,z) for p in i];obj('a',mesh('a',v,[(k,n+k,n+k+1,k+1) for k in range(n-1)],None,False),'T',m)
    def rect(x,y,w,h,m,z=.012):plate([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],-.05,z,m)
    for s,c,sc in((0,blu,sb),(1,red,sr)):
        gx=ar[0]+ar[2]*s;a0,a1=(-math.pi/2,math.pi/2) if s==0 else (math.pi/2,math.pi*1.5);arc(gx,MY,1,128,a0,a1,sc,.008);arc(gx,MY,126,133,a0,a1,c);rect(ar[0]+ar[2]*(.30 if s==0 else .70)-3,ar[1],6,ar[3],c)
        for y in(MY-150,MY+150):arc(MX+(-1,1)[s]*330,y,30,34,0,6.283,c);arc(MX+(-1,1)[s]*330,y,.5,7,0,6.283,c)
    rect(MX-3.5,ar[1],7,ar[3],red);arc(MX,MY,67,74,0,6.283,red);arc(MX,MY,.5,60,0,6.283,flat('ce','#fbe3a4',.25),.009);star2d(2.3,1.05,.04,flat('cs','#f5b51e',.2),tuple(B(MX,MY,.02)),(0,0,0),b=.01)
    # 空気の 小さな穴
    hp=flat('hp','#9fbede',.6);v=[];f=[]
    for x in range(ar[0]+30,ar[0]+ar[2]-10,40):
        for y in range(ar[1]+30,ar[1]+ar[3]-10,40):
            b=len(v);v+=[B(x+math.cos(a)*1.8,y+math.sin(a)*1.8*SE/SE,.014) for a in np.arange(8)/8*6.283];f.append(tuple(range(b+7,b-1,-1)))
    obj('hp',mesh('hp',v,f,None,False),'T',hp)
    # わく：青い 塗り＋金の へり。ゴールの所は あける
    fr=mat('fr',lambda t:{'Base Color':t.mix(t.ramp(t.noise(.8,3),.3,.7),srgb('#2f5fd0'),srgb('#244bb0')),'Roughness':.28,'Coat Weight':.6,'Coat Roughness':.08});g=flat('gd','#e8b23c',.25,.85)
    w=30;ou=rrect(ar[0]-w,ar[1]-w,ar[2]+2*w,ar[3]+2*w,54,10);inn=rrect(*ar,30,10);bev(ringp(ou,inn,-2.6,.62,fr),.16,4)
    e=5;bev(ringp(rrect(ar[0]-e,ar[1]-e,ar[2]+2*e,ar[3]+2*e,34,10),rrect(ar[0]+1,ar[1]+1,ar[2]-2,ar[3]-2,29,10),.1,.70,g),.05,2)
    dk=flat('gk','#171226',.5)
    for s,c in((0,'#3f8cff'),(1,'#ff5a4a')):
        gx=ar[0]-w-2 if s==0 else ar[0]+ar[2]-4;obj('gl',boxm((w+6)/20,GH/(20*SE),.9,-.1),'T',dk,B(gx+(w+6)/2,MY));nm=mat('ne'+str(s),lambda t:{'Base Color':srgb(c),'Emission Color':srgb(c),'Emission Strength':3.4})
        for y in(MY-GH/2-6,MY+GH/2+6):bev(obj('gp',boxm((w+10)/20,.62,1.15,-.2),'T',g,B(gx+(w+6)/2,y)),.1)
        bev(obj('gt',boxm(.42,GH/(20*SE),.34,.92),'T',nm,B(ar[0]-w+4 if s==0 else ar[0]+ar[2]+w-4,MY)),.1)
        l=bpy.data.lights.new('nl','AREA');l.energy=260;l.color=srgb(c)[:3];l.size=8;o=bpy.data.objects.new('nl',l);o.location=B(ar[0]-90 if s==0 else ar[0]+ar[2]+90,MY,4);bpy.context.scene.collection.objects.link(o)
    # 部屋の まわり：電球の ならび・ポール・ゲーム機・ソファ
    bl=mat('bl',lambda t:{'Base Color':(1,.8,.4),'Emission Color':(1,.72,.30),'Emission Strength':7.});q=rrect(ar[0]-w/2-1,ar[1]-w/2-1,ar[2]+w+2,ar[3]+w+2,42,6)
    L=[];q2=q+[q[0]];acc=0
    for a,b in zip(q2,q2[1:]):
        d=math.hypot(b[0]-a[0],b[1]-a[1]);k=0
        while acc<=d:L.append((a[0]+(b[0]-a[0])*acc/max(d,1e-6),a[1]+(b[1]-a[1])*acc/max(d,1e-6)));acc+=38
        acc-=d
    for x,y in L:
        if abs(y-MY)<GH/2+16 and (x<ar[0] or x>ar[0]+ar[2]):continue
        obj('b',ball((.17,.17,.17)),'T',bl,B(x,y,.68))
    wd=wood('wl','#7a4a30',.5,.4);pw=mat('pw',lambda t:{'Base Color':t.mix(t.ramp(t.noise(1.2,4),.3,.7),srgb('#c8343c'),srgb('#a02838')),'Roughness':.7,'Sheen Weight':.5})
    yb=36;obj('bw',boxm(110,.8,5.2,-3.2),'T',wd,B(640,yb));obj('bg',boxm(110,1.1,.35,2.0),'T',g,B(640,yb));obj('bu',boxm(110,.7,9,2.3),'T',mat('wp',lambda t:{'Base Color':t.mix(t.ramp(t.noise(.4,3),.3,.7),srgb('#5a3f9a'),srgb('#463080')),'Roughness':.9}),B(640,yb))
    sc=[('#54d8ff',.9),('#ff7ad0',.9),('#ffe05a',.8),('#7aff9a',.8)]
    for i,x in enumerate((40,150,1130,1240)):
        c,e_=sc[i];cb_=flat('cab'+str(i),['#e5473c','#2f78e0','#8a4fd0','#f0a020'][i],.35);bev(obj('cb',boxm(3.6,2.6,6.4,-3.2),'T',cb_,B(x,70)),.2);obj('sc',boxm(2.7,.1,2.1,.4),'T',mat('scr'+str(i),lambda t:{'Base Color':srgb(c),'Emission Color':t.mix(t.ramp(t.noise(1.4,2),.45,.6),srgb(c),srgb('#20306a')),'Emission Strength':2.6}),B(x,70+22));bev(obj('cp',boxm(3.4,1.5,.5,-.6),'T',cb_,B(x,70+36)),.1);obj('mq',boxm(3.2,.3,.8,2.7),'T',mat('mq',lambda t:{'Base Color':(1,.9,.6),'Emission Color':(1,.8,.45),'Emission Strength':3.}),B(x,70+20))
    for x,s in((-60,1),(1340,-1)):
        for y in(300,560):bev(obj('sf',boxm(4.2,8.5,1.8,-3.2),'T',pw,B(x,y)),.5,4);bev(obj('sk',boxm(1.4,8.8,3.8,-3.2),'T',pw,B(x-s*46,y)),.5,4)
    return dict(sun=dict(col=(1,.90,.80),e=2.5),w=dict(k=.95),exp=1.08)
def night():
    ar=(100,140,1080,540);D=lambda X,Y:dr(X,Y,ar);hz=lambda X,Y:np.where(D(X,Y)<10,0,.3*np.abs(fbm(X,Y,.01,3))+2.4*smooth(40,260,D(X,Y)))
    g=gm('gn','#5d9c4a','#3b7a44');field(hz,g)
    r=np.random.RandomState(5);core,core2,l1,l2,l3,l4,lp=greens()
    ok=lambda X,Y:True*np.ones_like(X,bool)
    grass(11000,lambda X,Y:D(X,Y)>-4,.62,('#6fae4c','#3f7f48'),3,z=lambda X,Y:hz(X,Y))
    grass(3800,lambda X,Y:(D(X,Y)<0)&(fbm(X,Y,.012,8)>.05),.30,('#76b451','#448a48'),7)
    # 小道と とび石・小川・水たまり
    st=tinted('stp','plastered_stone_wall',.3,'#b9b9c4',.7,dirt=.4)
    for k in range(26):
        u=k/25;x=100+1080*u+r.uniform(-8,8);y=410+90*math.sin(u*6.5)+r.uniform(-6,6);obj('sp',lathe([(.001,.16),(.75,.15),(.95,.05),(.95,-.2)],12,wob=.12,seed=k),'T',st,B(x,y))
    wt=water('nw','#1b4f8a','#3f86c0',.4)
    for cx,cy,a,b in((-30,700,96,40),(1330,690,110,44)):
        plate(ell_(cx,cy,a,b,48),-.1,.03,wt)
        for k in range(26):t_=k/26*6.283;obj('pb',lathe([(.001,.3),(.30,.24),(.42,.05),(.42,-.1)],9,wob=.2,seed=k),'T',st,B(cx+math.cos(t_)*(a+6)+r.uniform(-3,3),cy+math.sin(t_)*(b+5)))
        for k in range(5):t_=r.uniform(0,6.28);q=r.uniform(.2,.7);obj('lp',lathe([(.001,.05),(.55,.06),(.6,.04)],16),'T',flat('lil','#4f9f52',.5),B(cx+math.cos(t_)*a*q,cy+math.sin(t_)*b*q,.02))
    # 光る 花と きのこ
    def gl(n,c,e=.75):return mat('gl'+n,lambda t:{'Base Color':srgb(c),'Emission Color':srgb(c),'Emission Strength':e,'Roughness':.5})
    ms=[gl('a','#2fb4ff'),gl('b','#ffa52a'),gl('c','#b45cff')];sm=flat('stm','#e8e4d8',.7)
    for i in range(54):
        while True:
            x,y=r.uniform(-120,1400),r.uniform(-120,820);d=dr(np.array([x]),np.array([y]),ar)[0]
            if d>8 and d<150 or(d<-20 and i%4==0):break
        s=r.uniform(.6,1.4)*(1 if d>0 else .7);z=float(hz(np.array([x]),np.array([y]))[0])
        for q in range(3):
            x_,y_,s_=x+r.uniform(-16,16),y+r.uniform(-10,10),s*r.uniform(.5,1.);obj('ms',lathe([(.10,0),(.09,.6),(.13,.8)],10),'T',sm,B(x_,y_,z),None,s_);obj('mc',lathe([(.10,.70),(.52,.72),(.50,.92),(.30,1.14),(.001,1.2)],18),'T',ms[i%3],B(x_,y_,z),None,s_)
    # ちょうちんの ならび（まわり）
    pp=mat('pp',lambda t:{'Base Color':srgb('#ffb45a'),'Emission Color':t.mix(t.ramp(t.noise(1.2,2),.35,.7),srgb('#ff8a2a'),srgb('#ffd27a')),'Emission Strength':4.2});wd=wood('pw','#5a3a26',.6,.5);bk=flat('bk','#1d1a26',.6)
    for x,y in((76,150),(76,400),(76,660),(1204,150),(1204,400),(1204,660),(260,108),(480,104),(800,104),(1020,108)):
        z=float(hz(np.array([x]),np.array([y]))[0]);obj('ps',lathe([(.14,-.3),(.12,3.6),(.001,3.8)],10),'T',wd,B(x,y,z));o=1 if x<640 else -1;obj('ar',boxm(1.3,.16,.16,3.3),'T',wd,B(x+o*11,y,z));obj('ln',lathe([(.001,-.62),(.28,-.62),(.55,-.35),(.62,0),(.55,.35),(.28,.62),(.001,.62)],22),'T',pp,B(x+o*20,y,z+2.4));[obj('lc',lathe([(.30,-.08),(.30,.08),(.001,.08)],16),'T',bk,B(x+o*20,y,z+2.4+e*.66)) for e in(-1,1)]
        l=bpy.data.lights.new('l','POINT');l.energy=520;l.color=(1,.58,.24);l.shadow_soft_size=.6;q=bpy.data.objects.new('l',l);q.location=B(x+o*20,y+12,z+2.2);bpy.context.scene.collection.objects.link(q)
    T=[tree(1,l1,core),tree(2,l2,core,5.8,2.3),tree(5,l4,core,5.2,2.1)]
    for x,y,k,s in((-60,60,0,1.5),(50,30,1,1.4),(170,36,2,1.3),(370,10,0,1.4),(590,26,1,1.4),(700,6,2,1.3),(910,20,0,1.4),(1110,36,1,1.35),(1240,40,2,1.5),(1360,80,0,1.6),(-40,330,1,1.3),(-30,560,2,1.2),(1318,300,0,1.3),(1320,560,1,1.3),(-130,180,2,1.4),(1430,440,1,1.4),(-110,760,0,1.1),(1400,760,1,1.1),(-90,-80,1,1.7),(250,-90,0,1.7),(430,-100,2,1.6),(700,-110,1,1.7),(980,-100,2,1.6),(1240,-90,0,1.7)):put(T[k],x,y,.3,x,s)
    crags([(1290,170,.9),(-10,170,.8),(30,740,.8),(1250,745,.9)],'#7a8296',4)
    return dict(sun=dict(col=(.42,.62,1.),e=3.4),w=dict(top=(.20,.34,.95),hor=(.42,.55,1.),gr=(.10,.16,.22),k=.75),exp=1.12)
A.ALL.update(race=race,hockey=hockey,night=night)
if __name__=='__main__':
    for n in sys.argv[1:]:go(n,*((2520,30) if Q=='hi' else (900,10)))
