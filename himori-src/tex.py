# くり返せる素材の絵。_d 色 / _n 法線(GL) / _r (R=すき間の影, G=粗さ, B=高さ)
import numpy as np,sys,os
from PIL import Image
O='../himori/tex/';n=1024
Y,X=np.mgrid[0:n,0:n]/n
def fn(fx=1,fy=1,p=1.8,lo=1,hi=400,s=0):
    """周期的な雑音。fx,fy で伸びる向き"""
    g=np.random.default_rng(s);F=np.fft.fft2(g.normal(size=(n,n)));a=np.fft.fftfreq(n,1/n);k=np.hypot(a[None]*fx,a[:,None]*fy);k[0,0]=1;w=k**-p*(k>=lo)*(k<=hi);w[0,0]=0;r=np.fft.ifft2(F*w).real;return r/r.std()
def nm(h,st):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*st;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*st;v=np.stack([-dx,dy,np.ones_like(h)],-1);return v/np.linalg.norm(v,axis=-1,keepdims=True)*.5+.5
def cav(h,r=6):
    from scipy.ndimage import gaussian_filter as g
    return np.clip(1-(g(h,r,mode='wrap')-h)*1.6,0,1)
def sv(name,d,h,ro,st=30,sz=1024,q=86):
    f=lambda a,p,ql:Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((sz,sz),3).save(O+name+p+'.webp',quality=ql,method=4)
    h=(h-h.min())/(np.ptp(h)+1e-9);f(d,'_d',q);f(nm(h,st),'_n',90);f(np.stack([cav(h),np.broadcast_to(ro,h.shape),h],-1),'_r',84)
ramp=lambda t,c:np.stack([np.interp(t,np.linspace(0,1,len(c)),[k[i] for k in c]) for i in range(3)],-1)
U=lambda a:np.clip(a*.22+.5,0,1)
def stand_in():
    g=fn(.12,1.4,1.35,1,500,1);w=fn(1,1,2,1,40,2);sv('wood',ramp(U(g*.8+w*.5),[(.10,.085,.07),(.27,.24,.21),(.42,.39,.35)]),g+w*.3,.82-.1*U(g),14)
    g=fn(.15,1.2,1.4,1,500,3);sv('beam',ramp(U(g),[(.045,.032,.024),(.12,.085,.062),(.21,.16,.12)]),g,.72,12)
    g=fn(1.8,.16,1.1,2,500,4);w=fn(1,1,2.1,1,30,5);sv('thatch',ramp(U(g*.8+w*.6),[(.07,.06,.045),(.24,.205,.14),(.42,.37,.26)]),g+w*.2,.95,22)
    g=fn(1,1,1.9,1,500,6);k=np.abs(fn(1,1,2,2,60,7));sv('plaster',ramp(U(g),[(.36,.32,.26),(.54,.50,.42),(.64,.60,.52)])*(.6+.4*np.clip(k*9,0,1))[...,None],g*.4+np.clip(k*5,0,1),.9,18)
    g=fn(1,1,1.7,1,500,8);sv('stone',ramp(U(g),[(.12,.12,.115),(.27,.27,.255),(.42,.41,.38)]),g,.78,24)
    g=np.abs(fn(1.4,.3,1.6,2,400,9));sv('bark',ramp(np.clip(g*.6,0,1),[(.05,.035,.028),(.17,.125,.095),(.28,.22,.18)]),g,.93,20)
    g=fn(1,1,1.75,1,500,10);sv('mud',ramp(U(g),[(.075,.055,.04),(.15,.115,.085),(.24,.19,.145)]),g,.75,24)
    g=fn(1,1,1.2,8,300,11);sv('litter',ramp(U(g),[(.06,.04,.025),(.17,.10,.05),(.30,.17,.07)]),g,.85,24)
    g=fn(1,1,1.3,5,500,12);sv('moss',ramp(U(g),[(.03,.045,.015),(.09,.13,.035),(.2,.26,.08)]),g,.95,24)
    g=fn(1,1,1.2,10,200,13);sv('gravel',ramp(U(g),[(.10,.09,.08),(.24,.22,.2),(.40,.38,.35)]),g,.7,30)
def weave(s=1,tw=1):
    k=128;a=np.sin(X*k*2*np.pi);b=np.sin(Y*k*2*np.pi);c=np.sin((X+Y)*k/2*2*np.pi) if tw else np.sign(a*b);h=np.where(c>0,np.abs(a),np.abs(b)*.9);return h+fn(1,1,1.2,1,300,40+s)*.10
def fabric():
    h=weave();sl=fn(.1,2,1.1,2,400,41)*.5+fn(2,.1,1.1,2,400,42)*.5;sv('fabric',ramp(U(sl*.7+fn(1,1,2,1,40,43)*.7),[(.55,.54,.52),(.78,.77,.75),(.95,.94,.92)])*(.8+.2*h[...,None]),h*.5+sl*.10,.88,9)
def lace():
    """小札＋威し糸。横1枚=小札4枚ぶん(5cm) たて=1段"""
    k=8;u=(X*k)%1;v=Y;h=np.zeros((n,n));top=v<.36
    sc=np.sqrt(np.clip(1-((u-.5)/.5)**2,0,1));pl=.30+.10*sc-.25*(np.abs(u-.5)>.47);h=pl.copy()
    # 組みひも（矢羽根の編み目）
    c=np.clip(1-np.abs(u-.5)/.41,0,1);br=.5+.5*np.sin((v*46+np.abs(u-.5)*7)*2*np.pi/2);cd=(v>.16)&(c>0);hc=.55+.32*c**.5+.12*br*c**.3;h=np.where(cd,hc,h)
    edge=v<.05;h=np.where(edge,h+.1,h);m=cd.astype(float);wear=np.clip(fn(1,1,1.6,2,300,50)*.35+.0,0,1)
    d=np.where(cd[...,None],np.ones(3)*(.55+.35*br*c+.1*c)[...,None]*(1-.4*wear[...,None]),np.array([.10,.095,.09])*(1+.8*wear[...,None]))
    sv('lace',d,h,np.where(cd,.82,.34+.2*wear),16);Image.fromarray((m*255).astype('uint8')).resize((512,512),3).save(O+'lace_m.webp',quality=90)
def lacq():
    s=np.clip(fn(6,.4,1.0,4,500,60)-1.6,0,1)+np.clip(fn(.5,5,1.0,4,500,61)-1.9,0,1);c=np.clip(fn(1,1,1.7,2,300,62)-1.35,0,1);g=fn(1,1,2,1,50,63);sv('lacq',ramp(np.clip(s*.8+c,0,1),[(.62,.6,.58),(1,.9,.8)])*(.85+.15*U(g))[...,None],g*.03-c*.35-s*.15,np.clip(.26+.10*U(g)+.35*s+.4*c,0,1),10)
def metal():
    g=fn(1,1,1.8,1,400,64);p=np.clip(fn(1,1,1.5,3,400,65)-.9,0,1);sv('metal',ramp(np.clip(p,0,1),[(.72,.71,.70),(.42,.28,.18)])*(.8+.2*U(g))[...,None],g*.1-p*.3,np.clip(.34+.5*p+.1*U(g),0,1),12)
def straw():
    k=26;u=(X*k)%1;r=np.floor(X*k);v=(Y*11+(r%2)*.5)%1;h=np.sin(u*np.pi)**.5*(.7+.3*np.sin(v*np.pi)**.4)+fn(3,.2,1.1,3,500,70)*.07;t=U(fn(2,.15,1.2,2,500,71));sv('straw',ramp(t,[(.23,.17,.095),(.50,.40,.25),(.70,.60,.42)])*(.45+.55*np.clip(h,0,1))[...,None],h,.86,14)
def rope():
    h=.5+.5*np.sin((X*16+Y*16)*2*np.pi)+fn(1,1,1.2,8,400,72)*.10;sv('rope',ramp(np.clip(h*.7+.1,0,1),[(.20,.15,.09),(.62,.52,.36)]),h,.92,12)
def tsuka():
    a=((X*2+Y*6)%1);b=((X*2-Y*6)%1);w=.30;A=np.abs(a-.5)<w;B=np.abs(b-.5)<w;h=np.where(A|B,.7+.2*np.where(A,np.cos((a-.5)*3),np.cos((b-.5)*3))+.05*np.sin(X*900),.18+.07*np.clip(fn(1,1,.8,30,120,73),0,2));d=np.where((A|B)[...,None],np.array([.5,.5,.5]),np.array([.86,.83,.74]))*(.8+.2*U(fn(1,1,1.4,2,300,74)))[...,None];sv('tsuka',d,h,np.where(A|B,.85,.5),18);Image.fromarray(((A|B)*255).astype('uint8')).resize((256,256)).save(O+'tsuka_m.webp')
def blade():
    """たて=刃(0)→峰(1)。刃文と研ぎの境"""
    v=1-Y;ha=.34+.045*np.sin(X*2*np.pi*3)+.03*np.sin(X*2*np.pi*7+1)+.02*fn(1,40,1.4,2,60,75);t=np.clip((ha-v)*18+.5,0,1);nie=np.exp(-((v-ha)*26)**2);g=fn(.25,2,1.3,2,500,76)*.5
    c=np.where((v<.62)[...,None],np.stack([.60+.03*g]*3,-1),np.array([.50,.51,.53]));c=c*(1-t[...,None])+np.array([.86,.87,.88])*t[...,None]+nie[...,None]*.10;ro=np.where(v<.62,.20+.16*t,.13)+.02*g;sv('blade',c,g*.02,np.clip(ro,.08,1),1)
def banner():
    w=weave(3,0);f=fn(1,1,1.8,1,200,77);d=ramp(U(f),[(.46,.42,.35),(.68,.64,.55),(.74,.71,.63)]);y=Y*4.7;import math
    m=np.zeros((n,n),bool);  # 灯りの紋：円と三つの炎
    for cy in(.9,):q=np.hypot(X-.5,(y-cy));m|=(np.abs(q-.32)<.035);[m.__ior__(np.hypot(X-.5-.13*math.sin(a),(y-cy)+.13*math.cos(a))<.075) for a in(0,2.09,4.19)]
    m|=(np.abs(X-.5)<.36)&(((y>1.6)&(y<1.72))|((y>1.86)&(y<1.92)));fade=np.clip(.75+f*.12,0,1);d=np.where(m[...,None],np.array([.30,.045,.035])*(fade+.3)[...,None],d);stain=np.clip((Y-.7)*2+f*.12,0,.75)[...,None];d=d*(1-stain)+np.array([.16,.13,.10])*stain;sv('banner',d,w*.4,.9,6)
def noise():
    a=np.stack([U(fn(1,1,1.7,1,120,80+i)) for i in range(3)]+[U(fn(1,1,.9,4,200,90))],-1);Image.fromarray((a*255).astype('uint8')).resize((512,512),2).save(O+'noise.png')
def _x():pass
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    for f in(sys.argv[1:] or ['stand_in','fabric','lace','lacq','metal','straw','rope','tsuka','blade','banner','noise']):globals()[f]()
