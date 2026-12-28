# ひかりの行列：紙の 灯籠の ような 山車 4つ（くじら・帆船・月・くらげ）
from pw import *
from p_carou import surf,seg,ell,su,sU,smx,V
def glow(c,k=1.): return Mt('plaster',c,emi=6)
def tint(m,i0,f): # いま 足した 部品の 色を 場所で ぬり直す
    P=m.P[i0:];
    for j in range(i0,len(m.P)): p=m.P[j];C=m.C[j].copy();C[:,:3]=np.clip(f(p,C[:,:3]),0,1);m.C[j]=C
def base(m,L,W_,c1,c2):
    dk=Mt('paint',c1,wear=.1,rough=-.2);m.box((0,.52,0),(W_,.22,L),dk,.06);go=Mt('steel',PAL['gold'],metal=1.,rough=-.15);lamp=Mt('plaster','#ffdf9e',emi=1)
    # すその 布：波
    p=rect(W_+.05,L+.05,.35,5);p=np.vstack([p,p[:1]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=int(s[-1]/.09);u=np.linspace(0,s[-1],n);x=np.interp(u,s,p[:,0]);z=np.interp(u,s,p[:,1]);w=.035*np.sin(u*14)
    k=np.hypot(x/W_,z/L)+1e-6;P=np.stack([np.stack([x,np.full(n,.60),z],1),np.stack([x*(1+w*.6),np.full(n,.32),z*(1+w*.3)],1),np.stack([x*(1+w*1.6),.09+.03*np.abs(np.sin(u*5)),z*(1+w*.8)],1)]);i0=len(m.P);m.grid(P,glow(c2),flip=True);tint(m,i0,lambda p,c:c*(.35+.9*np.clip((.6-p[:,1:2])/.5,0,1)))
    for h in (.44,.62):
        for t in np.linspace(0,1,int(s[-1]/.24),endpoint=False): m.ball((np.interp(t*s[-1],s,p[:,0])*1.02,h,np.interp(t*s[-1],s,p[:,1])*1.01),.026,lamp,6,4)
    m.tube(np.stack([p[:,0]*1.01,np.full(len(p),.53),p[:,1]*1.005],1),.03,go,6)
ribs=lambda q,d,w=.045:np.clip(np.abs(((q/d)%1)-.5)*2-(1-w*2/d),0,1)*d/(w*2)
def whale():
    m=M();base(m,5.4,2.5,'#173a5e','#3aa9d8')
    def f(p):
        q=p.copy();z=p[...,2];q[...,1]=p[...,1]-.32*np.clip((-z-.6)/2.2,0,1)**2*1.2;a=np.stack([np.abs(q[...,0]),q[...,1],q[...,2]],-1)
        b=sU(.25,ell(q,V(0,2.05,.95),(1.02,.92,1.55)),seg(q,V(0,1.95,.2),V(0,1.98,-2.15),.80,.16,(1,.95,1)));t=sU(.06,seg(a,V(0,2.02,-2.15),V(.78,2.16,-2.72),.12,.05,(1,.45,1)),seg(a,V(.78,2.16,-2.72),V(.95,2.18,-3.02),.10,.02,(1,.5,1)))
        fi=sU(.05,seg(a,V(.86,1.62,.85),V(1.55,1.18,.30),.20,.09,(1,.45,1)),seg(a,V(1.55,1.18,.30),V(1.72,1.05,-.05),.09,.02,(1,.5,1)));return su(su(b,t,.12),fi,.08)
    i0=len(m.P);surf(m,f,(-2,.7,-3.3),(2,3.2,2.7),glow('#58c4ea'),.05,keep=.5)
    def col(p,c):
        y=p[:,1:2];z=p[:,2:3];b=np.clip((1.75-y)/.35,0,1);o=np.array([.16,.52,.92])*(1-b)+np.array([1.,.88,.66])*b;g=.55+.55*np.clip((y-1.0)/1.6,0,1);r=np.maximum(ribs(z,.42),ribs(np.arctan2(p[:,0:1],p[:,1:2]-2.),.52,.03));st=(np.abs((p[:,0:1]*9)%1-.5)<.10)*b*(z>.3);return o*g*(1-.55*r)*(1-.4*st)
    tint(m,i0,col)
    for s in (1,-1): m.ball((s*.93,2.02,1.72),(.05,.13,.13),Mt('paint','#101828',rough=-.4),12,8);m.ball((s*.965,2.07,1.76),(.03,.045,.045),glow('#ffffff'),8,6)
    m.tube(spline([(s*.92,1.60+.30*s*s,1.12+1.36*np.cos(s*1.18)) for s in np.linspace(-.98,.98,9)],5),.022,Mt('paint','#123a66'),5)
    for i in range(9): a=i/9*6.28;m.tube(spline([(0,2.92,1.0),(np.cos(a)*.18,3.45,1.+np.sin(a)*.18),(np.cos(a)*.55,3.72,1.+np.sin(a)*.55),(np.cos(a)*.82,3.42,1.+np.sin(a)*.82)],5),.022,glow('#bfefff'),5);m.ball((np.cos(a)*.82,3.40,1.+np.sin(a)*.82),.06,Mt('plaster','#d8f6ff',emi=1),8,6)
    return m
def ship():
    m=M();base(m,5.2,2.3,'#5a2420','#ff9a4a');wd=Mt('oak','#a8743f',rough=-.1);go=Mt('steel',PAL['gold'],metal=1.,rough=-.15)
    z=np.linspace(-2.1,2.4,22);P=[]
    for h in np.linspace(0,1,8): w=.95*np.sqrt(np.clip(1-((z-.0)/2.45)**2,0,1))**.8*(.45+.55*h**.6);w[0]=.62*(.5+.5*h);y=.72+h*(.95+.35*((z+.1)/2.3)**2);P.append((w,y))
    for s in (1,-1): m.grid(np.stack([np.stack([w*s,y,z+(.25*h if 0 else 0)],1) for h,(w,y) in enumerate(P)]),wd,flip=s>0)
    m.grid(np.stack([np.stack([P[-1][0]*s,P[-1][1]-.18,z],1) for s in (1,-1)]),Mt('deck','#c09a6a'),flip=False)
    for s in (1,-1): m.tube(np.stack([P[-1][0]*s,P[-1][1]+.02,z],1),.045,go,7);[m.ball((np.interp(t,z,P[-1][0])*s*1.03,np.interp(t,z,P[-1][1])-.33,t),.085,Mt('plaster','#ffb45a',emi=1),10,7) for t in np.linspace(-1.6,1.6,6)]
    i0=len(m.P)
    for zc,hh,ww in ((.75,2.35,1.75),(-.85,2.05,1.5)):
        m.rod((0,1.5,zc),(0,1.9+hh,zc),.045,wd,9)
        for k in range(2):
            y0=1.75+hh*(0 if k==0 else .55);y1=y0+hh*(.50 if k==0 else .36);w0=ww*(1 if k==0 else .74);u=np.linspace(-1,1,13);v=np.linspace(0,1,9);Pp=np.stack([np.stack([u*w0/2*(1-.12*t),np.full(13,y0+(y1-y0)*t)-.05*(1-t)*np.cos(u*1.5),zc+.10+.42*np.sin(np.pi*(.12+t*.80))*(1-.35*u**2)],1) for t in v])
            for f in (0,1): m.grid(Pp+[0,0,.01*f],glow('#ffd79a'),flip=bool(f))
            m.rod((-w0/2*.9,y1,zc+.06),(w0/2*.9,y1,zc+.06),.03,wd,7)
    tint(m,i0,lambda p,c:np.where(c[:,:1]>.9,np.array([1.,.72,.40])*(.75+.35*np.sin(p[:,1:2]*2.2))*(1-.55*(np.abs((p[:,0:1]*2.1)%1-.5)<.12)),c))
    m.rod((0,1.75,2.2),(0,2.25,3.2),.04,wd,8);m.ball((0,2.28,3.25),.11,Mt('plaster','#ffd070',emi=1),12,8)
    for a,b in (((0,4.2,.75),(0,2.25,3.2)),((0,4.2,.75),(0,3.9,-.85)),((0,3.9,-.85),(0,2.0,-2.1))):
        for t in np.linspace(.06,.94,12): p=np.array(a)*(1-t)+np.array(b)*t;m.ball((p[0],p[1]-.25*np.sin(t*np.pi),p[2]),.035,Mt('plaster',['#ffd070','#ff7a6a','#8fe0d8'][int(t*30)%3],emi=1),6,4)
    return m
def moon():
    m=M();base(m,4.6,2.3,'#2a2350','#b98af0');cz=lambda p:np.maximum(np.maximum(ln_(p-V(0,2.55,-.1))-1.42,-(np.hypot(p[...,1]-2.72,p[...,2]-.52)-1.10)),np.abs(p[...,0])-.34)
    def f(p): # 三日月：丸みを つける
        r=np.hypot(p[...,1]-2.55,p[...,2]+.1);d=np.maximum(r-1.45,1.12-np.hypot(p[...,1]-2.72,p[...,2]-.55));return np.where(1,np.sqrt(np.maximum(d+.30,0)**2+(p[...,0]*.95)**2)-.30+np.minimum(d+.30,0)*.0,0)
    i0=len(m.P);surf(m,f,(-.5,.85,-1.8),(.5,4.2,1.6),glow('#ffe9a0'),.042,keep=.5);tint(m,i0,lambda p,c:np.array([1.,.82,.42])*(.70+.40*np.clip((p[:,1:2]-1.)/3.,0,1))*(1-.45*ribs(np.arctan2(p[:,1:2]-2.55,p[:,2:3]+.1),.33,.025)))
    # 星
    for (x,y,z,r,c) in ((0,3.15,.75,.42,'#fff0b0'),(.75,2.2,1.55,.26,'#a8e8ff'),(-.8,2.6,1.3,.30,'#ffb0d8'),(.7,3.3,-.9,.25,'#fff0b0'),(-.75,1.9,-1.5,.28,'#a8e8ff')):
        pt=[(np.sin(i*np.pi/5)*r*(1 if i%2==0 else .46),np.cos(i*np.pi/5)*r*(1 if i%2==0 else .46)) for i in range(10)];R=rotY(np.pi/2 if abs(x)<.1 else .4)
        for s in (1,-1): m.raw([(0,0,s*r*.32)]+[(a,b,0) for a,b in pt],[(0,0,s)]*11,np.zeros((11,2)),[[0,1+i,1+(i+1)%10] if s<0 else [0,1+(i+1)%10,1+i] for i in range(10)],glow(c)) if 0 else m.push((x,y,z),R).raw([(0,0,s*r*.32)]+[(a,b,0) for a,b in pt],[(0,0,s)]*11,np.zeros((11,2)),[[0,1+i,1+(i+1)%10] if s<0 else [0,1+(i+1)%10,1+i] for i in range(10)],glow(c)).pop()
        m.rod((x,.62,z),(x,y-r*.9,z),.014,Mt('steel','#aab0c0',metal=1.),5)
    # うさぎ
    def rab(p): q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);return sU(.06,ell(p,V(0,1.02,.95),(.26,.34,.28)),ell(p,V(0,1.50,1.05),(.21,.19,.20)),seg(q,V(.075,1.62,1.0),V(.12,2.02,.93),.055,.045,(1,1,.6)),seg(q,V(.17,1.12,1.10),V(.10,1.16,1.32),.06,.05))
    i0=len(m.P);surf(m,rab,(-.4,.6,.5),(.4,2.15,1.45),glow('#fff4f8'),.03,keep=.45);tint(m,i0,lambda p,c:np.array([1.,.80,.88])*(.65+.4*np.clip((p[:,1:2]-.7)/1.2,0,1)))
    for s in (1,-1): m.ball((s*.085,1.52,1.235),.024,Mt('paint','#b0304a',rough=-.4),8,6)
    return m
from chars import ln as ln_
def jelly(c,c2):
    m=M();u=np.linspace(0,1,14);a=np.linspace(0,2*np.pi,37);R=.78
    P=np.stack([np.stack([np.cos(a)*R*np.sin(t*1.75)*(1+.04*np.cos(a*8)*t**3),.62*np.cos(t*1.75)+0*a-.05*np.cos(a*8)*t**4,np.sin(a)*R*np.sin(t*1.75)*(1+.04*np.cos(a*8)*t**3)],1) for t in u]);i0=len(m.P);m.grid(P,glow(c),cu=True);m.grid(P*[.96,.96,.96]-[0,.02,0],glow(c2),cu=True,flip=True)
    A,B=hexc(c),hexc(c2);tint(m,i0,lambda p,k:(A*(1-np.clip(.5-p[:,1:2],0,1))+B*np.clip(.5-p[:,1:2],0,1))*(.75+.4*np.clip(p[:,1:2]+.2,0,1))*(1-.4*ribs(np.arctan2(p[:,0:1],p[:,2:3]),np.pi/8,.03)))
    for i in range(8): b=i/8*6.28;m.tube(spline([(np.cos(b)*r+.06*np.sin(y*5+i),y,np.sin(b)*r+.06*np.cos(y*4+i)) for r,y in ((.66,-.10),(.60,-.5),(.55,-.95),(.60,-1.45),(.48,-1.9))],5),.018,glow(c2),5)
    for i in range(4): b=i/4*6.28+.4;m.tube(spline([(np.cos(b)*r,y,np.sin(b)*r) for r,y in ((.10,.2),(.22,-.3),(.12,-.75),(.24,-1.2))],5),.05,glow(c),6)
    return m
def jbase():
    m=M();base(m,5.0,2.3,'#123f4a','#4ae0c8')
    for i in range(11): b=i*2.4;r=.25+.07*i;x,z=np.cos(b)*r*.9,np.sin(b)*r*2.1;h=.7+.5*((i*7)%5)/5;m.tube(spline([(x,.6,z),(x+.10,.6+h*.4,z),(x-.06,.6+h*.75,z+.05),(x+.05,.6+h,z)],5),.05,glow(['#ff8fa8','#ffd27a','#8ff0d0'][i%3]),7);m.ball((x+.05,.64+h,z),.085,Mt('plaster',['#ffb0c0','#ffe0a0','#b0ffe8'][i%3],emi=1),9,7)
    for x,z in ((0,1.4),(.55,-.2),(-.5,-1.5)): m.rod((x,.6,z),(x,2.5,z),.02,Mt('steel','#99a5b0',metal=1.),6)
    return m
def make(W):
    for n,f in (('fl0',whale),('fl1',ship),('fl2',moon),('fl3',jbase)): W.proto(n,f());W.fl(n,sh=2,far=140)
    W.proto('jel0',jelly('#7ae8ff','#5a7aff'));W.proto('jel1',jelly('#ff9ad0','#a86aff'));W.proto('jel2',jelly('#b8ffd8','#3ac8c0'))
