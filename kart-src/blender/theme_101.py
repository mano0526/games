# ネオンドーム： 夜の 屋内の 競技場。光る 床と まわりの 大画面
from arena import *
RO=60.;CY,MG,YE,PU=(.10,.75,1.0),(1.0,.12,.55),(1.0,.62,.10),(.45,.16,1.0)
def setup(c):
    c.prep(lambda x,z,d:(np.full(np.shape(x),-.06),np.full(np.shape(x),.5)),-1e9,cell=1.2,pad=70,blend=.5);c.allroad();c.H[:]=-.06;c.lamps=[]
def arc(m,r,a0,a1,w,y,h,tint,n=10):
    V=[];F=[]
    for i in range(n+1):
        c_,s_=seg(a0+(a1-a0)*i/n)
        for rr,yy in((r,y-.05),(r,y+h),(r+w,y+h),(r+w,y-.05)): V.append((c_*rr,yy,s_*rr))
    for i in range(n):
        for q in range(3): F.append([i*4+q,i*4+q+1,(i+1)*4+q+1,(i+1)*4+q])
    m.raw(V,F,'neon',tint=tint)
def build(c,m):
    c.solid=[];rg=c.rng
    ringband(m,0,60.4,'metalp',.0,144,24,tint=(.42,.42,.56))
    # 床の 光： 輪と 放射の 線（平らで 走りの じゃまを しない）
    for r,col,k,gp in((10.4,CY,8,.10),(20.2,PU,16,.06),(34.0,MG,24,.05),(47.5,CY,32,.035),(57.6,YE,48,.03)):
        for i in range(k): arc(m,r,2*math.pi*(i+gp)/k,2*math.pi*(i+1-gp)/k,.22,.0,.03,col)
    for i in range(8):
        a=2*math.pi*(i+.0)/8;m.push((0,0,0),-a);m.box((41,.0,0),(11.5,.03,.18),'neon',.0,tint=CY);m.box((15.3,.0,0),(8.4,.03,.18),'neon',.0,tint=PU);m.pop()
    # まん中の 塔（半径 6）
    m.lathe((0,-.1,0),[(6.0,0),(6.0,1.0),(5.4,1.5),(4.6,2.2),(4.0,5.5),(3.6,14),(4.4,17)],'metalp',40,tint=(.32,.30,.48))
    for y,r,col in((.95,6.06,CY),(2.2,4.72,MG),(5.4,4.1,CY),(9.6,3.88,PU),(13.8,3.7,MG)): m.lathe((0,y,0),[(r-.1,0),(r+.03,.04),(r+.03,.24),(r-.1,.28)],'neon',40,tint=col)
    for i in range(4):
        a=math.pi/2*i+math.pi/4;m.push((math.cos(a)*4.4,11.5,math.sin(a)*4.4),-a-math.pi/2+math.pi);m.box((0,0,0),(8.2,4.7,.5),'metalp',.12,tint=(.2,.2,.3));ad(m,7.7,4.1,.3,.27,i);m.pop()
    m.lathe((0,17,0),[(4.4,0),(5.6,.4),(5.6,.9),(1.2,2.2),(.3,9)],'metalp',32,tint=(.32,.30,.48));m.lathe((0,17.3,0),[(5.55,0),(5.7,.05),(5.7,.35),(5.55,.4)],'neon',40,tint=YE)
    # 8本の 柱（半径 2.2）
    for i in range(8):
        a=2*math.pi*(i/8)+.39;x,z=27*math.cos(a),27*math.sin(a);col=(CY,MG)[i%2]
        m.lathe((x,-.1,z),[(2.25,0),(2.25,.9),(1.7,1.5),(1.35,2.4),(1.2,7.4),(1.6,8.2),(1.6,8.6)],'metalp',26,tint=(.34,.32,.5));m.lathe((x,.8,z),[(2.2,0),(2.32,.05),(2.32,.3),(2.2,.35)],'neon',26,tint=col)
        for q in range(4): b=q*math.pi/2+.4;m.tube([(x+math.cos(b)*1.40,2.5,z+math.sin(b)*1.40),(x+math.cos(b)*1.26,7.3,z+math.sin(b)*1.26)],.07,'neon',5,tint=col)
        m.lathe((x,8.6,z),[(1.1,0),(1.5,.7),(1.2,1.6),(.5,2.2),(0,2.3)],'neon',20,tint=tuple(v*.7 for v in col));lamp(c,x,10.6,z,col,1500,.8)
    # かべ・大画面・客席
    N=120
    for i in range(N):
        a=2*math.pi*(i+.5)/N;w=2*math.pi*(RO+.6)/N;m.push((math.cos(a)*(RO+.6),0,math.sin(a)*(RO+.6)),-a-math.pi/2)
        m.box((0,-.3,0),(w+.03,3.0,1.0),'metalp',.03,tint=(.30,.29,.44));m.box((0,2.7,0),(w+.03,.16,1.1),'metalp',.03,tint=(.2,.2,.3))
        if i%10<8 and i%2==0: m.push((0,0,0),0);m.pop()
        elif i%10<8: pass
        else: m.box((0,.1,.52),(w*.5,2.4,.14),'neon',.03,tint=(MG,CY)[(i//10)%2])
        m.pop()
    for i in range(12):# かべの 大きな 帯の 看板（まがった 面）
        for j in range(4):
            a0=2*math.pi*(i*10+j*2)/120;a1=2*math.pi*(i*10+j*2+2)/120;q=(i*3+j)%8;u0,v0=(q%2)/2,1-(q//2+1)/4;nn=4;V=[];F=[];UV=[]
            for z_ in range(nn+1): c_,s_=seg(a0+(a1-a0)*z_/nn);V+= [(c_*(RO+.02),.62,s_*(RO+.02)),(c_*(RO+.02),2.18,s_*(RO+.02))]
            for z_ in range(nn): f=[2*z_,2*z_+2,2*z_+3,2*z_+1];F.append(f);t0,t1=z_/nn*.5,(z_+1)/nn*.5;UV.append([(u0+t0,v0),(u0+t1,v0),(u0+t1,v0+.25),(u0+t0,v0+.25)])
            m.raw(V,F,'ads',uv=UV)
    m.lathe((0,2.45,0),[(RO+.1,0),(RO+.0,.05),(RO+.0,.22),(RO+.1,.27)][::-1],'neon',144,tint=CY,cap=False)
    m.lathe((0,.02,0),[(RO+.1,0),(RO+.0,.03),(RO+.0,.14),(RO+.1,.17)][::-1],'neon',144,tint=MG,cap=False)
    bowl(c,m,RO+1.4,3.2,10,1.2,.72,[],'metalp',120,.70,seat=((.16,.14,.42),(.40,.10,.34)))
    R=RO+1.4+12.4
    for i in range(24):
        a=2*math.pi*(i+.5)/24;w=2*math.pi*R/24;m.push((math.cos(a)*R,10,math.sin(a)*R),-a-math.pi/2)
        m.box((0,-10,0),(w+.1,12.5,1.0),'metalp',.05,tint=(.22,.21,.33))
        if i%3!=1: m.box((0,3.0,.4),(w*.94,7.2,.7),'metalp',.1,tint=(.12,.12,.2));ad(m,w*.88,6.0,3.6,.80,i) if i%3 else ad(m,w*.88,2.4,5.4,.80,mat='banner')
        else: m.box((0,2.5,0),(w+.1,8,1.0),'metalp',.05,tint=(.28,.26,.42));m.box((0,3,.5),(.25,7,.12),'neon',.02,tint=PU)
        m.pop()
    # 屋根の 骨（まん中は 夜空）
    for i in range(24):
        a=2*math.pi*i/24;P=[(math.cos(a)*(R*math.cos(t)+0),16+27*math.sin(t),math.sin(a)*(R*math.cos(t))) for t in np.linspace(0,1.12,14)];m.tube(P,.42,'metalp',7,tint=(.3,.3,.45));m.tube([(p[0]*.992,p[1]-.55,p[2]*.992) for p in P],.10,'neon',5,tint=(CY,MG,PU)[i%3])
    for t in(.0,.38,.74,1.12): r=R*math.cos(t);y=16+27*math.sin(t);m.lathe((0,y-.3,0),[(r-.35,0),(r-.35,.6),(r+.35,.6),(r+.35,0),(r-.35,0)][::-1],'metalp',72,tint=(.3,.3,.45),cap=False)
    r=R*math.cos(1.12);m.lathe((0,16+27*math.sin(1.12)-.55,0),[(r-.3,0),(r-.3,.2),(r+.3,.2),(r+.3,0),(r-.3,0)][::-1],'neon',72,tint=YE,cap=False)
    for i in range(12):
        a=2*math.pi*(i+.5)/12;x,z=seg(a);lamp(c,x*40,26,z*40,(1.0,.93,.86),11000,1.6)
    lamp(c,0,34,0,(.75,.8,1.0),16000,3)
