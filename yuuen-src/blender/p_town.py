# 大通りの 店と 入口の 門
from pw import *
from terr import *
V=Mt
def window(g,G,x,y,w,h,fr,z=0,lit=.5,cur=None,n=(2,2),sill=True,arch=0):
    # 上の階の 窓：わく・さん・灯りの もれる 布
    f=Mt('paint',PAL.get(fr,fr),wear=.45)
    for a in(-w/2,w/2): g.box((x+a,y+h/2,z-.05),(.075,h+.075,.10),f,.012)
    for b in(0,h): g.box((x,y+b,z-.05),(w+.075,.075,.10),f,.012)
    for i in range(1,n[0]): g.box((x-w/2+w*i/n[0],y+h/2,z-.07),(.035,h,.045),f,.006)
    for i in range(1,n[1]): g.box((x,y+h*i/n[1],z-.07),(w,.035,.045),f,.006)
    if sill: g.box((x,y-.07,z+.05),(w+.34,.07,.22),V('conc','#d9cfbd'),.015)
    quad(G,[(x-w/2,y,z-.075),(x+w/2,y,z-.075),(x+w/2,y+h,z-.075),(x-w/2,y+h,z-.075)],(0,0,1),V('marble'))
    c=hexc('#ffc983')*lit if lit>0 else hexc('#0b0d12');quad(g,[(x-w/2,y,z-.34),(x+w/2,y,z-.34),(x+w/2,y+h,z-.34),(x-w/2,y+h,z-.34)],(0,0,1),V('paint',c,emi=4) if lit>0 else V('plaster','#15171c'))
    if cur:
        for s in(-1,1):
            k=np.linspace(0,1,14);X=x+s*(w/2-k*w*.30);Z=z-.20+.022*np.sin(k*24);g.grid(np.stack([np.stack([X,np.full(14,y+h),Z],1),np.stack([X+s*.03*k,np.full(14,y),Z*1.0],1)]),V('linen',PAL.get(cur,cur)),flip=s>0)
def shop(W,x,s,w,n,st):
    nm_=n
    # 店 1けん。x＝まん中、s＝+1 南がわ / -1 北がわ、w＝はば
    g=M();G=M();q=st;h1=3.35;h=q.get('h',6.6);bc=PAL.get(q['c'],q['c']);wl=V(q.get('m','plaster'),bc,wear=q.get('w',.15));tr=V('paint',PAL.get(q['t'],q['t']),wear=.42);tr2=V('paint',PAL.get(q.get('t2','cream'),'#efe2c8'),wear=.4);D=q.get('d',8.6);R=np.random.default_rng(int(x*7+s*3+900))
    dw=1.15;dx=q.get('door',-w/2+1.25);wx0,wx1=(dx+dw/2+.45,w/2-.55) if dx<0 else (-w/2+.55,dx-dw/2-.45);open_=q.get('open',False)
    hs=[(wx0,wx1,1.02 if open_ else .62,2.62),(dx-dw/2,dx+dw/2,.0,2.45)]
    # 1階：板ばりの 前面
    wall(g,-w/2,w/2,0,h1,hs,V('planks',PAL.get(q['t'],q['t']),wear=.4),.22,tr)
    g.box((0,.13,.03),(w,.26,.10),V('stone','#bdb4a4'),.02)
    for a in(-w/2+.14,w/2-.14,(wx0-.22 if dx<0 else wx1+.22)):
        g.box((a,h1/2,.07),(.26,h1,.16),tr2,.02);g.box((a,.36,.09),(.32,.5,.2),tr2,.025);g.box((a,h1-.16,.10),(.34,.18,.24),tr2,.025)
    for a,b,y0,y1 in hs:
        for c in(a,b): g.box((c,(y0+y1)/2,.02),(.09,y1-y0+.09,.12),tr2,.014)
        g.box(((a+b)/2,y1,.02),(b-a+.09,.09,.12),tr2,.014)
        if y0>.1: g.box(((a+b)/2,y0,.07 if not open_ else .16),(b-a+.16,.09,.26 if not open_ else .62),V('oak') if open_ else tr2,.014)
    # 窓の中：棚・灯り
    a,b,y0,y1=hs[0];m_=3 if b-a>3.6 else 2
    if not open_:
        for i in range(1,m_): g.box((a+(b-a)*i/m_,(y0+y1)/2,-.02),(.055,y1-y0,.08),tr2,.01)
        g.box(((a+b)/2,y1-.42,-.02),(b-a,.045,.07),tr2,.01);quad(G,[(a,y0,-.03),(b,y0,-.03),(b,y1,-.03),(a,y1,-.03)],(0,0,1),V('marble'))
    iw=V('planks',PAL.get(q.get('i','cream'),q.get('i','#e8d8b8')),wear=.03);zz=-2.4;lx,rx=-w/2+.2,w/2-.2
    quad(g,[(lx,0,zz),(rx,0,zz),(rx,h1-.25,zz),(lx,h1-.25,zz)],(0,0,1),iw);quad(g,[(lx,0,zz),(lx,0,-.2),(lx,h1-.25,-.2),(lx,h1-.25,zz)],(1,0,0),iw);quad(g,[(rx,0,zz),(rx,0,-.2),(rx,h1-.25,-.2),(rx,h1-.25,zz)],(-1,0,0),iw);quad(g,[(lx,.02,zz),(rx,.02,zz),(rx,.02,-.2),(lx,.02,-.2)],(0,1,0),V('oak','#b89878'));quad(g,[(lx,h1-.25,zz),(rx,h1-.25,zz),(rx,h1-.25,-.2),(lx,h1-.25,-.2)],(0,-1,0),V('planks','#efe6d2',wear=.03))
    sh=q.get('sh') or {'pop':'s_pop','miya':'s_gift','cam':'s_cam','kissa':'s_cafe','toy':'s_toy','info':'s_info','ice':'s_ice','crepe':'s_crepe','ame':'s_ame','dog':'s_dog','ticket':'s_tick'}[nm_];k=int((rx-lx)/2.3)
    for i in range(k): X=lx+(rx-lx)*(i+.5)/k;sign(g,sh,(X,1.62,zz+.32),1.42,glow=.33,wear=0,back=V('darkwood'),th=.28);g.box((X,.45,zz+.3),(2.2,.86,.55),V('darkwood','#c0a080'),.02)
    if open_:
        g.box(((a+b)/2,.50,-.42),(b-a,1.0,.5),V('darkwood'),.02);g.box(((a+b)/2,1.045,-.36),(b-a+.02,.05,.76),V('oak','#d8c0a0'),.012)
        q.get('goods',lambda *a:0)(g,G,a,b,1.07,-.36)
    else:
        g.box(((a+b)/2,.42,-.50),(b-a,.5,.8),V('oak','#c8a888'),.02);goods(g,G,a+.15,b-.15,.68,-.45,R,q.get('gk','box'))
    for i in range(3): X=lx+(rx-lx)*(i+.5)/3;g.rod((X,h1-.25,-1.1),(X,2.72,-1.1),.008,V('rubber','#222'),4);g.lathe([(.02,.14),(.10,.09),(.19,0),(.17,0),(.08,.08)],V('paint',PAL['teal'],wear=.2),14,(X,2.58,-1.1));g.ball((X,2.60,-1.1),.055,V('paint','#ffdca8',emi=1),8,6)
    # とびら
    d0=V('paint',PAL.get(q.get('dc',q['t']),q['t']),wear=.4);P=[(dx-dw/2+.13,dx+dw/2-.13,.95,2.25)]
    g.push((0,0,-.12));wall(g,dx-dw/2,dx+dw/2,.02,2.45,P,d0,.04);g.box((dx,.48,.012),(dw-.36,.6,.02),d0,.008);quad(G,[(P[0][0],.95,-.02),(P[0][1],.95,-.02),(P[0][1],2.25,-.02),(P[0][0],2.25,-.02)],(0,0,1),V('marble'));g.ball((dx+dw/2-.12,1.05,.05),.035,V('steel','#d8b060',metal=.9,rough=-.2),8,6);g.pop()
    # 店の 名前
    sh_=q.get('sgh',1.0);g.box((0,h1+.06,.10),(w+.10,.14,.34),tr2,.02);bw=sign(g,n,(q.get('sx',0),h1+.20+sh_/2,.19),sh_,glow=.55,back=V('paint',PAL.get(q['t'],q['t']),wear=.4),th=.12,frame=V('paint',PAL['gold'],wear=.35,metal=.5))
    X=q.get('sx',0);W0=[]
    for e in ((X-bw/2-.09,h1+.11,.24),(X-bw/2-.09,h1+.29+sh_,.24),(X+bw/2+.09,h1+.29+sh_,.24),(X+bw/2+.09,h1+.11,.24),(X-bw/2-.09,h1+.11,.24)): W0.append(e)
    # ひさし
    if q.get('aw'): g.push(((a+b)/2 if q.get('awn') else 0,2.98,.10));awning(g,(b-a+.5) if q.get('awn') else w-.3,1.35,.62,*q['aw'],n=q.get('an',11));g.pop()
    # 2階
    y2=h1+.12;ws=q.get('ws',3);wy=h1+1.62 if q.get('sgh',1.)>.8 else h1+1.2;wh=min(1.45,h-wy-.5);H2=[]
    if wh>.6:
        for i in range(ws): X=-w/2+w*(i+.5)/ws;H2.append((X-.5,X+.5,wy,wy+wh))
    wall(g,-w/2,w/2,y2,h,H2,wl,.34)
    for i,(a,b,c,e) in enumerate(H2):
        window(g,G,(a+b)/2,c,b-a,e-c,q.get('t2','cream'),0,lit=[.75,.0,.5,.9][R.integers(4)],cur=['cream','coral','teal','white'][R.integers(4)],n=(2,3))
        if q.get('shut'):
            for sd in(-1,1):
                X=(a+b)/2+sd*(.5+.28);g.box((X,(c+e)/2,.035),(.44,e-c+.1,.045),tr,.01)
                for j in range(int((e-c)/.085)): g.box((X,c+.06+j*.085,.062),(.36,.05,.02),tr,.004,rotX(.5))
        if q.get('box') and i%2==0:
            g.box(((a+b)/2,c-.10,.24),(1.1,.22,.26),V('oldwood','#8a6a4a'),.015);W.flw.append(((a+b)/2,c-.02,.24))
    # 横と うしろ
    for X,nx in((-w/2,-1),(w/2,1)): quad(g,[(X,0,0),(X,0,-D),(X,h,-D),(X,h,0)],(nx,0,0),V('brick','#d8c8bc') if q.get('side')=='brick' else wl)
    quad(g,[(-w/2,0,-D),(w/2,0,-D),(w/2,h,-D),(-w/2,h,-D)],(0,0,-1),V('brick','#cdbdb0'));g.box((w*.2,1.05,-D-.03),(1.,2.1,.08),V('paint','#4c5a58',wear=.6),.01);g.box((-w*.22,2.5,-D-.25),(.9,.65,.5),V('steel','#c8c8c0',wear=.3),.03);g.lathe([(0,0),(.27,0),(.27,.02),(0,.02)],V('paint','#333'),16,(-w*.22,2.5,-D-.5),rotX(-np.pi/2));g.rod((w*.42,0,-D-.07),(w*.42,h,-D-.07),.05,V('paint','#8a8a80',wear=.5),8)
    # 屋根
    rf=q.get('roof','par');co=V('conc','#e2d8c6',wear=.2)
    if rf=='par': # 胸壁：まん中が 山
        k=q.get('peak',.9);pts=[(-w/2,0),(w/2,0),(w/2,.55)]+[(w*.5*np.cos(t)*.62+0,.55+k*np.sin(t)) for t in np.linspace(.12,np.pi-.12,13)]+[(-w/2,.55)];g.extr(pts,-.28,.02,wl,.02,(0,h,0));top=np.array([p for p in pts[2:]]);g.sweep(rect(.42,.12,.02),np.c_[top[:,0],top[:,1]+h+.04,np.full(len(top),-.13)],co,smooth=False,up=(0,0,1),caps=True) if 0 else None
        P=np.c_[top[:,0],top[:,1]+h,np.full(len(top),-.13)];g.sweep(np.array([(-.06,-.21),(.06,-.21),(.10,0),(.06,.21),(-.06,.21)]),P,co,smooth=False,fr=np.stack([np.stack([np.r_[nn_,0],[0,0,1.],np.cross(np.r_[nn_,0],[0,0,1.])],1) for nn_ in _nrm2(top)]));quad(g,[(-w/2,h+.1,-.2),(w/2,h+.1,-.2),(w/2,h+.1,-D),(-w/2,h+.1,-D)],(0,1,0),V('conc','#8a857a'))
        for sd in(-1,1): quad(g,[(sd*w/2,h,-.2),(sd*w/2,h,-D),(sd*w/2,h+.4,-D),(sd*w/2,h+.4,-.2)],(sd,0,0),wl)
        g.box((0,h+.03,.09),(w+.16,.16,.30),co,.03)
        for i in range(int(w/.5)): g.box((-w/2+.25+i*.5,h-.12,.09),(.13,.18,.2),co,.02)
        B=[(p[0],p[1]+h+.06,.10) for p in top]
    else: # 三角屋根
        rh=q.get('rh',2.2);rm=V(q.get('rm','slate'),PAL.get(q.get('rc','#55606c'),q.get('rc','#55606c')));ov=.38
        if rf=='gab': # 妻が 前
            for sd in(-1,1):
                A=np.array([(sd*(w/2+ov),h-ov*rh/(w/2),.5),(0,h+rh,.5),(0,h+rh,-D-.3),(sd*(w/2+ov),h-ov*rh/(w/2),-D-.3)]);n=nrm(np.array([sd*rh,w/2,0]));quad(g,A,n,rm);quad(g,A-n*.12,-n,V('oldwood','#7a6048'));g.beam(A[0]+[0,-.06,0],A[1]+[0,-.06,0],.07,.24,tr2,up=(0,1,0));
            m0=[[-w/2,h,0],[w/2,h,0],[0,h+rh,0]]
            for z,nz_ in((0,1),(-D,-1)): p=np.array(m0)+[0,0,z];g.raw(p,[[0,0,nz_]]*3,p[:,:2]*wl.u,[[0,1,2]] if nz_>0 else [[0,2,1]],wl)
            g.rod((0,h+rh+.03,.5),(0,h+rh+.03,-D-.3),.09,co,8);g.lathe([(.42,0),(.50,.0),(.50,.08),(.42,.08)],tr2,24,(0,h+rh*.42,.01),rotX(np.pi/2));g.lathe([(.43,.02),(0,.02)],V('paint','#ffc983',emi=4),20,(0,h+rh*.42,.0),rotX(np.pi/2));B=[(-w/2-ov,h-ov*rh/(w/2)-.12,.6),(0,h+rh-.1,.6),(w/2+ov,h-ov*rh/(w/2)-.12,.6)]
        else: # まえに 流れる 屋根（マンサード）
            for z0,z1,y0,y1 in((.35,-1.1,h-.05,h+rh),(-1.1,-D/2,h+rh,h+rh+.5),(-D/2,-D-.3,h+rh+.5,h-.05)): 
                n=nrm(np.array([0,z0-z1,y1-y0]));quad(g,[(-w/2-.12,y0,z0),(w/2+.12,y0,z0),(w/2+.12,y1,z1),(-w/2-.12,y1,z1)],n,rm)
            for sd in(-1,1): 
                p=np.array([(0,h,0.3),(0,h+rh,-1.1),(0,h+rh+.5,-D/2),(0,h,-D-.2)])+[sd*w/2,0,0];g.poly(p,(sd,0,0),wl)
            g.box((0,h-.02,.30),(w+.3,.14,.24),co,.03);g.rod((-w/2-.12,h+rh+.02,-1.1),(w/2+.12,h+rh+.02,-1.1),.07,co,8)
            for X in np.linspace(-w/2,w/2,q.get('dm',2)+2)[1:-1]: # 屋根の 窓
                g.push((X,h+.32,.02));G.push((X,h+.32,.02));wall(g,-.62,.62,0,1.15,[(-.42,.42,.12,.98)],wl,.2);window(g,G,0,.12,.84,.86,q.get('t2','cream'),0,lit=.7,cur='cream',n=(2,2),sill=False);g.extr([(-.72,1.12),(.72,1.12),(0,1.62)],-1.2,.08,rm,.01)
                for sd in(-1,1): quad(g,[(sd*.62,0,0),(sd*.62,0,-1.2),(sd*.62,1.15,-1.2),(sd*.62,1.15,0)],(sd,0,0),wl)
                g.pop();G.pop()
            B=[(-w/2-.1,h-.10,.45),(w/2+.1,h-.10,.45)]
        if q.get('ch'): g.box((w*.3,h+rh*.9,-D*.55),(.62,rh*1.3,.5),V('brick'),.02);g.lathe([(.12,0),(.15,.4),(.11,.4)],V('tile','#c07050'),10,(w*.3,h+rh*1.55,-D*.55))
    # 右左に 出る 小さな 看板
    if q.get('flag'):
        X=q.get('fx',w/2-.12);g.rod((X,h1+2.6,.02),(X,h1+2.6,.95),.018,V('paint','#2a2d30',wear=.3),6)
        for sd in(-1,1): sign(g,q['flag'],(X+sd*.03,h1+1.85,.52),1.4,rotY(sd*np.pi/2),glow=.5)
        g.box((X,h1+1.85,.52),(.05,1.42,.48),tr,.01)
    if q.get('menu'):
        o=M();o.box((0,.55,0),(.62,1.1,.03),V('darkwood'),.01);sign(o,q['menu'],(0,.60,.018),.86,glow=.05);g.add(o,(wx1-.2 if dx<0 else wx0+.2,0,1.25),rotX(-.16)@rotY(.0));o2=M();o2.box((0,.55,0),(.62,1.1,.03),V('darkwood'),.01);g.add(o2,(wx1-.2 if dx<0 else wx0+.2,0,.95),rotX(.16));
    Rt=rotY(0 if s<0 else np.pi);T=np.array([x,0,s*9.])
    for m,gl in((g,0),(G,1)): W.put(m,T,Rt,gl)
    w2=lambda p:Rt@np.asarray(p,float)+T
    W.bulbs_on([w2(p) for p in W0],.17,0,[4,1,3][int(abs(x))%3],.03);W.bulbs_on([w2(p) for p in B],.24,q.get('bc',(0,)),3,.032)
    for p in W.flw: W.inst(['flB','flC','flA'][int(abs(x))%3],w2(p),0 if s<0 else np.pi,.62)
    W.flw=[]
    W.light(w2((0,2.5,-1.0)),'#ffd49a',34,8);W.light(w2((-w*.25,2.9,1.2)),'#ffc98a',22,9);W.light(w2((w*.25,2.9,1.2)),'#ffc98a',22,9);W.light(w2((0,5.2,1.6)),'#ffc070',14,8)
    W.cbox(x,s*(9+D/2),w/2,D/2,0,h);W.meta.setdefault('shop',[]).append(dict(n=nm_,p=[round(float(v),2) for v in w2((0,0,1.15))],s=s,m=q.get('menu')))
def _nrm2(t): d=np.gradient(t,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];return np.stack([-d[:,1],d[:,0]],1)*np.where((-d[:,1:2]*0+d[:,0:1])>=0,1,-1)*[1,1]
def goods(g,G,a,b,y,z,R,k):
    x=a
    while x<b:
        w=R.uniform(.16,.34);c=['coral','teal','must','navy','pink','cream','mint','plum','sky'][R.integers(9)];X=x+w/2;h=R.uniform(.14,.42);u=R.random()
        if k=='jar' or u<.25: g.lathe([(0,0),(w*.42,0),(w*.45,.02),(w*.45,h*.8),(w*.30,h*.92),(w*.30,h)],V('paint',PAL[c],rough=-.3),12,(X,y,z));g.lathe([(0,h+.05),(w*.33,h+.05),(w*.33,h-.01)],V('paint',PAL['gold'],metal=.8),12,(X,y,z))
        elif k=='toy' and u<.7: s=w*.42;g.ball((X,y+s*.9,z),(s,s,s*.85),V('linen',PAL[c]),12,8);g.ball((X,y+s*2.1,z),s*.72,V('linen',PAL[c]),12,8);[g.ball((X+q*s*.5,y+s*2.75,z),s*.26,V('linen',PAL[c]),8,6) or g.ball((X+q*s*.25,y+s*2.2,z+s*.66),s*.09,V('paint','#111',rough=-.4),6,4) for q in(-1,1)];g.ball((X,y+s*1.98,z+s*.62),(s*.28,s*.2,s*.2),V('linen',PAL['cream']),8,6)
        else: g.box((X,y+h/2,z+R.uniform(-.1,.1)),(w*.9,h,w*.7),V('paint',PAL[c],wear=.05),.008,rotY(R.uniform(-.3,.3)));g.box((X,y+h*.5,z+.01),(w*.94,.03,w*.75),V('paint',PAL['cream']),.002) if 0 else None
        x+=w+R.uniform(.03,.10)
def food(kind):
    def f(g,G,a,b,y,z):
        R=np.random.default_rng(len(kind)*7)
        if kind=='pop': # ポップコーンの 機械
            X=a+.8;r=V('paint',PAL['coral'],wear=.3);g.box((X,y+.10,z),(.9,.2,.6),r,.02);g.box((X,y+1.0,z),(.94,.16,.64),r,.02)
            for i in(-.42,.42):
                for j in(-.27,.27): g.rod((X+i,y+.2,z+j),(X+i,y+.95,z+j),.018,V('steel','#ddd',metal=.9,rough=-.2),6)
            for i in range(170): q=R.random(3);g.ball((X-.38+q[0]*.76,y+.22+q[1]*.22*(1-abs(q[0]-.5)),z-.24+q[2]*.48),(.022,.018,.022),V('linen',['#fff4d0','#ffeab0'][i%2]),5,4)
            g.lathe([(.0,.72),(.15,.72),(.17,.62),(.02,.60)],V('steel','#ccc',metal=1.,rough=-.3),14,(X,y,z));g.ball((X,y+.90,z),.04,V('paint','#ffe0b0',emi=1),6,5);quad(G,[(X-.42,y+.2,z+.28),(X+.42,y+.2,z+.28),(X+.42,y+.93,z+.28),(X-.42,y+.93,z+.28)],(0,0,1),V('marble'))
            a=X+.7
        if kind=='ice': # 冷たい ケース
            X=(a+b)/2;g.box((X,y+.10,z),(b-a-.6,.2,.62),V('steel','#d8dcdc',metal=.8,rough=-.1),.02)
            for i in range(8): g.lathe([(.0,.21),(.07,.23),(.10,.20)],V('linen',['#fff6ea','#f2b9bf','#a9d8bd','#d9b48a','#e7d27a','#c9b2dd','#8ac3d8','#f7efe0'][i]),12,(X-(b-a-1.2)/2+(b-a-1.2)*i/7,y+.02,z))
            return
        n=int((b-a)/.34)
        for i in range(n):
            X=a+.22+i*.34
            if kind in('ame',): g.rod((X,y,z+.1),(X,y+.20,z+.1),.006,V('oak'),5);g.ball((X,y+.25,z+.1),.05,V('paint',['#c81f2a','#5a2a80','#d8425a'][i%3],rough=-.55),12,8)
            elif kind=='dog': g.ball((X,y+.05,z),(.045,.045,.12),V('leather','#c98a48'),8,6);g.ball((X,y+.08,z),(.026,.026,.14),V('leather','#9a3a22',rough=-.3),8,5)
            elif kind=='crepe': g.lathe([(.012,0),(.065,.17),(.06,.17)],V('linen','#e2b46a'),10,(X,y,z));g.ball((X,y+.19,z),(.06,.05,.06),V('linen','#fff8ec'),8,6);g.ball((X+.02,y+.24,z),.025,V('paint','#c8202a',rough=-.4),6,5)
            else: g.lathe([(0,0),(.055,0),(.075,.18),(.07,.18)],V('paint',PAL['coral'] if i%2 else PAL['white']),10,(X,y,z));[g.ball((X+R.normal(0,.03),y+.18+R.random()*.04,z+R.normal(0,.03)),.024,V('linen','#fff2cc'),5,4) for _ in range(9)]
    return f
def gate(W):
    g=M();G=M();cr=V('plaster',PAL['cream'],wear=.35);te=V('paint',PAL['teal'],wear=.4);co=V('conc','#e2d8c6',wear=.2);go=V('paint',PAL['gold'],wear=.3,metal=.6);x0=93.5
    for s in(1,-1):
        z=s*11.2;w=4.2;H_=9.6
        for ry in range(4):
            g.push((x0,0,z),rotY(ry*np.pi/2));g.push((0,0,w/2));G.push((x0,0,z),rotY(ry*np.pi/2));G.push((0,0,w/2));hs=[(-.55,.55,4.6,6.6)]+([(-.7,.7,0,2.6)] if ry in(1,3) else []);wall(g,-w/2,w/2,0,H_,hs,cr,.3);window(g,G,0,4.6,1.1,2.0,'teal',0,.8,'coral',(2,4))
            if ry in(1,3): quad(g,[(-.7,0,-.3),(.7,0,-.3),(.7,2.6,-.3),(-.7,2.6,-.3)],(0,0,1),te);g.box((0,2.66,.03),(1.7,.14,.2),co,.02)
            g.pop();g.pop();G.pop();G.pop()
        for y,k in((.3,.35),(3.5,.22),(3.8,.12),(7.6,.2),(9.5,.45)): g.box((x0,y,z),(w+k,.34 if y<1 or y>9 else .16,w+k),co,.04)
        for a in(-1,1):
            for b in(-1,1): g.box((x0+a*w/2,4.8,z+b*w/2),(.34,9.3,.34),co,.03)
        g.lathe([(0,3.4),(.05,3.3),(.35,2.6),(1.0,1.7),(1.9,.9),(2.35,.35),(2.5,0),(2.35,-.05)],V('slate','#3f7f80'),8,(x0,9.7,z),rotY(np.pi/8));g.lathe([(0,0),(.12,0),(.16,.2),(.05,.4),(.03,1.1),(0,1.15)],go,10,(x0,13.0,z));W.bulbs_on([(x0+np.cos(t)*2.52,9.74,z+np.sin(t)*2.52) for t in np.linspace(0,6.283,33)],.26,0,3)
        for a in(-1,1): 
            for b in(-1,1): W.bulbs_on([(x0+a*2.3,.8,z+b*2.3),(x0+a*2.3,9.2,z+b*2.3)],.3,0,2)
        W.cbox(x0,z,2.2,2.2,0,9);W.light((x0-3,4,z),'#ffcf90',40,12);W.light((x0+3,4,z),'#ffcf90',40,12)
    # 弓なりの はり
    t=np.linspace(0,np.pi,33);A=np.stack([np.full(33,x0),6.2+3.4*np.sin(t),9.2*np.cos(t)],1);B=A+[0,1.0,0]
    for dx in(-.35,.35):
        for q in(A,B): g.tube(q+[dx,0,0],.075,te,8)
        for i in range(32): g.rod(A[i]+[dx,0,0],B[i+(i%2)]+[dx,0,0] if i<32 else B[i],.032,te,6);g.rod(A[i]+[dx,0,0],B[i]+[dx,0,0],.026,te,6)
        W.bulbs_on(B+[dx*1.35,.1,0],.24,(0,3),4);W.bulbs_on(A+[dx*1.35,-.1,0],.24,0,3)
    for s,ry in((1,np.pi/2),(-1,-np.pi/2)): sign(g,'gate',(x0+s*.62,8.35,0),2.35,rotY(ry),glow=1.,wear=.1);sign(g,'gate',(x0+s*.62,8.35,0),2.35,rotY(ry),glow=1.,wear=.1) if 0 else None
    for z in np.linspace(-7,7,15): W.light((x0-1.2,7.2,z),'#ffcf90',9,9) if int(z)%2==0 else None
    # 改札と 券売り場
    for z in np.arange(-6.6,6.7,2.2):
        g.box((x0,.52,z),(1.5,1.04,.34),V('oak','#b08a60'),.04);g.box((x0,1.06,z),(1.6,.07,.42),V('steel','#d9b36a',metal=.9,rough=-.1),.02);W.cbox(x0,z,.8,.2,0,1.1)
        g.lathe([(0,0),(.05,0),(.05,.14),(0,.14)],V('steel','#ccc',metal=.9),10,(x0,.86,z+.17),rotX(np.pi/2));[g.rod((x0,.86,z+.25),(x0+np.cos(a)*.05,.86+np.sin(a)*.5,z+.25+abs(np.cos(a))*.55),.018,V('steel','#ddd',metal=.95,rough=-.2),6) for a in(-.4,1.7,3.8)]
    # 外がわの 広場：柵
    f=V('paint',PAL['teal'],wear=.45)
    for s in(1,-1):
        ze=23.4 if s>0 else 40
        for z in np.arange(13.6,ze,.16): g.rod((x0,.15,s*z),(x0,2.3,s*z),.014,f,5)
        for y in(.2,1.2,2.2): g.rod((x0,y,s*13.4),(x0,y,s*ze),.03,f,6)
        for z in np.arange(13.6,ze+1,3.2): g.box((x0,1.3,s*z),(.34,2.6,.34),cr,.03);g.ball((x0,2.75,s*z),.2,co,12,8)
        W.cbox(x0,s*(13.4+ze)/2,.2,(ze-13.4)/2+.2,0,3)
    W.cbox(103,0,.3,18,0,4,k=1);W.cbox(103,17,10,.3,0,4,k=1);W.cbox(103,-17,10,.3,0,4,k=1)
    from p_ground import split
    split(W,g);W.put(G,glass=1)
def make(W):
    W.flw=[]
    S_=[(-1,29.6,9.6,'pop',dict(c='cream',t='coral',aw=('coral','white'),open=True,goods=food('pop'),menu='m_pop',peak=1.2,ws=3,i='#f0d8b0',bc=(0,1),flag='n5')),
     (-1,39.6,9.8,'miya',dict(c='#c9d6cf',t='navy',roof='man',rc='#46566a',shut=1,gk='box',ws=3,h=6.7,aw=('navy','cream'),an=13,i='#d8c8a0')),
     (-1,49.8,9.8,'cam',dict(c='#dfe5dc',t='teal',roof='gab',rm='tile',rc='#b56a4a',rh=2.7,h=6.4,ws=2,box=1,i='#a8c8c0',m='wall')),
     (-1,60.4,10.6,'kissa',dict(c='#b9674c',m='brick',t='#3f2a20',t2='cream',roof='man',rc='#4a4a50',h=6.8,ws=4,aw=('#5a3426','cream'),menu='m_kissa',gk='jar',i='#8a5a3a',box=1)),
     (-1,71.0,9.8,'toy',dict(c='lav',t='plum',roof='par',peak=1.6,h=6.5,ws=3,gk='toy',aw=('plum','must'),an=9,i='#e8c8d8',bc=(0,5,3),m='wall')),
     (-1,81.4,10.2,'info',dict(c='cream',t='green',roof='gab',rm='slate',rc='#4f6a5a',rh=2.5,h=6.3,ws=3,shut=1,i='#d8e0c8')),
     (1,29.6,9.6,'ice',dict(c='#cfe2e8',t='sky',aw=('sky','white'),open=True,goods=food('ice'),menu='m_ice',roof='gab',rm='shingle',rc='#6a8a9a',rh=2.4,h=6.2,ws=2,i='#e0eef0',flag='n1')),
     (1,39.8,10.0,'crepe',dict(c='#f0d8a0',t='must',aw=('must','cream'),open=True,goods=food('crepe'),menu='m_crepe',roof='par',peak=1.0,h=6.5,ws=3,box=1,i='#f0dca8',m='wall')),
     (1,50.2,10.0,'ame',dict(c='pink',t='#b9505e',aw=('pink','white'),open=True,goods=food('ame'),roof='man',rc='#7a4a58',h=6.6,ws=3,i='#f6d0d4',flag='n6',bc=(0,5))),
     (1,60.8,10.4,'dog',dict(c='#e8ded0',t='coral',aw=('cream','coral'),open=True,goods=food('dog'),menu='m_dog',roof='par',peak=1.4,h=6.4,ws=3,shut=1,flag='n4',i='#e8c890')),
     (1,71.4,10.0,'ticket',dict(c='#d5ddd0',t='teal',aw=('coral','cream'),roof='gab',rm='tile',rc='#a85c42',rh=2.6,h=6.5,ws=3,sgh=1.0,box=1,i='#e0d8b8',m='wall')),
     (1,81.6,9.8,'toy',dict(c='#a9c2b0',t='brown',roof='man',rc='#5a5248',h=6.7,ws=3,gk='toy',aw=('green','cream'),i='#c8b890'))]
    for s,x,w,n,q in S_: shop(W,x,s,w,n,q)
    m=M() # 入口の 両わきの 壁画
    for n,z in(('mu_a',-13.3),('mu_b',13.3)): sign(m,n,(24.8-.03,3.35,z),4.35,rotY(-np.pi/2),glow=.20,wear=.12,back=V('plaster','#e8dcc4'),th=.05);m.box((24.66,1.02,z),(.18,.10,7.5),V('oldwood','#8a6a48'),.02);m.box((24.66,5.66,z),(.30,.12,7.7),V('oldwood','#8a6a48'),.02);[W.light((23.6,4.9,z+d),'#ffd9a0',20,7) for d in(-2.3,2.3)];[m.rod((24.7,5.72,z+d),(23.95,5.95,z+d),.018,V('paint','#2a2d30',wear=.2),6) or m.lathe([(0,.10),(.05,.09),(.13,0),(.12,0),(0,.07)],V('paint','teal' if 0 else '#1d6a68',wear=.2),14,(23.92,5.84,z+d)) for d in(-2.3,0,2.3)]
    W.put(m)
    gate(W)
    # 喫茶の 前の 丸い卓と 日がさ
    for x,z in((57.6,-4.7),(61.2,-4.4),(64.4,-4.8),(42,4.8),(37.6,4.6),(-24,0.),(-41,2.6),(-47,-2.4)):
        g=M();g.lathe([(0,.0),(.26,0),(.24,.03),(.04,.06),(.035,.70),(.42,.71),(.44,.725),(.42,.74),(0,.74)],V('paint','#e8e2d4',wear=.3),20);n=8
        for i in range(n):
            a0,a1=i*2*np.pi/n,(i+1)*2*np.pi/n;c=V('canvas',PAL['coral'] if i%2 else PAL['cream']);P=np.array([[(np.cos(a0+(a1-a0)*u)*r*(1-.04*np.sin(u*np.pi)),y,np.sin(a0+(a1-a0)*u)*r*(1-.04*np.sin(u*np.pi))) for u in(0,.5,1)] for r,y in((.03,2.62),(.7,2.42),(1.35,2.12),(1.36,1.95))]);g.grid(P,c)
        g.rod((0,.7,0),(0,2.7,0),.022,V('oak'),8)
        for i in range(3):
            a=i*2.094+x;g.push((np.cos(a)*.78,0,np.sin(a)*.78),rotY(-a-np.pi/2));f=V('paint',PAL['teal'],wear=.4);g.lathe([(0,.44),(.19,.44),(.20,.455),(.19,.47),(0,.47)],f,16)
            for b in range(4): t=b*np.pi/2+.78;g.rod((np.cos(t)*.14,.44,np.sin(t)*.14),(np.cos(t)*.21,0,np.sin(t)*.21),.011,f,5)
            g.tube(spline([(-.17,.46,-.1),(-.18,.75,-.19),(0,.90,-.22),(.18,.75,-.19),(.17,.46,-.1)],4),.012,f,6);g.pop()
        W.put(g,(x,0,z));W.ccyl(x,z,.95,0,2)
