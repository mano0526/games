# 闘士づくり：形（距離の式）→ 布シミュレーション → 質感 → 軽いモデルへ焼きつけ → glb
from common import *
from skimage.measure import marching_cubes
WHO=os.environ.get('WHO','shigure'); MODE=os.environ.get('MODE','view'); s=reset(); random.seed(3); np.random.seed(3)
A=lambda *v: np.array(v,float)
# ---- 距離の式 ----
def ln(v): return np.sqrt((v*v).sum(-1))
def cone(P,a,b,ra,rb):
    a,b=A(*a),A(*b); ba=b-a; h=np.clip(((P-a)@ba)/(ba@ba),0,1); return ln(P-a-h[...,None]*ba)-(ra+(rb-ra)*h)
def ell(P,c,r,rot=None):
    q=P-A(*c)
    if rot is not None: q=q@np.array(rot)
    r=A(*r); k0=ln(q/r); k1=ln(q/(r*r))+1e-9; return k0*(k0-1)/k1
def box(P,c,h,r=.01,rot=None):
    q=P-A(*c)
    if rot is not None: q=q@np.array(rot)
    q=np.abs(q)-A(*h)+r; return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def U(k,*d):
    r=d[0]
    for x in d[1:]: r=smin(r,x,k)
    return r
def mir(P): return P*A(-1,1,1)
def rotm(ax,deg): 
    from mathutils import Matrix; return np.array(Matrix.Rotation(math.radians(deg),3,ax))
def nz(P,f,seed=0):
    # なめらかな でこぼこ（正弦の重ね）
    q=P*f+seed; x,y,z=q[...,0],q[...,1],q[...,2]
    return (np.sin(x+1.7*np.sin(y*.9+z*.4))+np.sin(y*1.13+1.4*np.sin(z*1.1+x*.5))+np.sin(z*.93+1.6*np.sin(x*.8+y*.7)))/3
# ---- 骨 ----
SCALE={'kurogane':1.13,'shigure':1.0,'hibana':.97,'nagi':.98,'misaki':.96,'amane':.97,'iwao':1.12,'tsuzumi':1.0,'touma':.98,'yosuga':1.0,'lift':1,'bell':1,'flap':1,'tray':1}[WHO]; BK={'kurogane':1.28,'shigure':1.0,'hibana':1.0,'nagi':.97,'misaki':.96,'amane':.93,'iwao':1.30,'tsuzumi':1.02,'touma':.96,'yosuga':.98,'lift':1,'bell':1,'flap':1,'tray':1}[WHO]
SH=.185*({'kurogane':1.18,'iwao':1.22}.get(WHO,1)); dr=A(.7071,0,-.7071); sL=A(SH,.012,1.445); eL=sL+dr*.285; wL=eL+dr*.255; fL=wL+dr*.17
hL=A(.095,0,.945); kL=A(.112,-.012,.515); aL=A(.122,.018,.095); tL=A(.132,-.125,.03)
BON={'hips':((0,0,.985),(0,0,1.10),None),'spine':((0,0,1.10),(0,.005,1.28),'hips'),'chest':((0,.005,1.28),(0,.02,1.50),'spine'),'neck':((0,.02,1.50),(0,.01,1.60),'chest'),'head':((0,.01,1.60),(0,.01,1.82),'neck')}
for S,m in(('L',1),('R',-1)):
    f=lambda v:(v[0]*m,v[1],v[2])
    BON['arm'+S]=(f(sL),f(eL),'chest'); BON['fore'+S]=(f(eL),f(wL),'arm'+S); BON['hand'+S]=(f(wL),f(fL),'fore'+S)
    BON['thigh'+S]=(f(hL),f(kL),'hips'); BON['shin'+S]=(f(kL),f(aL),'thigh'+S); BON['foot'+S]=(f(aL),f(tL),'shin'+S)
# ---- 体 ----
def torso(P,o=0.0):
    k=BK; a=P.copy(); a[...,0]=np.abs(a[...,0])
    d=U(.07,ell(P,(0,.005,.985),(.158*k,.112*k,.12)),ell(P,(0,0,1.12),(.128*k,.098*k,.13)),ell(P,(0,.012,1.32),(.165*k,.118*k,.17)))
    d=U(.04,d,ell(a,(.075*k,-.062*k,1.365),(.088*k,.058,.068)),cone(a,(.03,.035,1.49),(SH-.03,.018,1.45),.052*k,.054*k)); d=U(.035,d,ell(a,(.085*k,.07*k,1.36),(.085,.05,.12)),cone(P,(0,.022,1.45),(0,.008,1.6),.062*k,.055*k)); return d-o
def arm(P,o=0.0,to=1.0):
    k=BK; d=U(.05,cone(P,sL,eL,.062*k,.046*k),ell(P,sL+A(.012,0,-.008),(.075*k,.072*k,.078*k)),cone(P,sL+dr*.09+A(0,-.02,0),sL+dr*.2+A(0,-.015,0),.043*k,.040*k),cone(P,sL+dr*.09+A(0,.025,0),sL+dr*.2+A(0,.02,0),.040*k,.034*k),cone(P,eL,wL,.046*k,.030*k),cone(P,eL+dr*.05,eL+dr*.12,.047*k,.040*k)); return d-o
def leg(P,o=0.0):
    k=BK; d=U(.05,cone(P,hL+A(.0,0,.02),kL,.092*k,.057*k),ell(P,hL+A(.01,-.025,-.13),(.075*k,.07*k,.17)),ell(P,hL+A(0,.045,-.05),(.085*k,.075*k,.12)),cone(P,kL,aL,.055*k,.038*k),ell(P,kL+A(.004,.036,-.12),(.052*k,.052*k,.125)),ell(P,kL+A(0,-.03,0),(.045*k,.04*k,.055))); return d-o
BH={'shigure':.17,'nagi':.13,'misaki':.12,'amane':.12,'iwao':.12,'tsuzumi':.24,'touma':.14,'yosuga':.13}.get(WHO,.30)
def boot(P,o=0.0,h=None):
    h=BH if h is None else h
    k=BK**.5; sh=U(.03,cone(P,kL+A(0,0,-.20+h-.30),aL,.062*k,.047*k),cone(P,aL+A(0,.0,-.03),aL+A(.008,-.115,-.047),.046*k,.040*k),cone(P,aL+A(.008,-.115,-.043),aL+A(.012,-.158,-.056),.041*k,.033*k),ell(P,aL+A(0,.03,-.045),(.042*k,.05,.05)))-o
    sh=smax(sh,-(P[...,2]-.012),.008); sole=box(P,(aL[0]+.008,-.046,.012),(.042*k,.122,.012),.012); return np.minimum(smin(sh,sole,.004),box(P,(aL[0],.045,.012),(.040*k,.045,.02),.008))
# 手：かるく にぎった形（武器をもてる）
hx=dr; hy=A(0,-1,0); hz=np.cross(hy,hx)  # hx=指の方向 hy=前 hz=手の甲がわ
def H(u,v,w): return wL+hx*u+hy*v+hz*w
def fist(P,o=0.0):
    k=BK**.6; R=np.stack([hx,hy,hz],1); d=box(P,H(.05,0,.004),(.047*k,.041*k,.018*k),.017,R)
    for i in range(4):
        v=(.032-.0215*i)*k; l=[1,1.08,1.0,.86][i]; b=.094*k
        p0=H(b,v,.006); p1=H(b+.031*l,v*.98,-.014); p2=H(b+.018*l,v*.95,-.043); p3=H(b-.008,v*.93,-.043)
        f=np.minimum(np.minimum(cone(P,p0,p1,.0115*k,.0108*k),cone(P,p1,p2,.0108*k,.010*k)),cone(P,p2,p3,.010*k,.0095*k)); d=smin(d,f,.007)
    t=U(.006,cone(P,H(.018,.036*k,-.008),H(.058,.056*k,-.026),.0155*k,.013*k),cone(P,H(.058,.056*k,-.026),H(.092,.040*k,-.046),.0125*k,.0105*k)); return smin(d,t,.01)-o
def head(P,o=0.0): return U(.04,ell(P,(0,.022,1.715),(.077,.098,.105)),ell(P,(0,-.022,1.655),(.058,.072,.072)),cone(P,(0,.02,1.5),(0,.015,1.6),.056,.054))-o
# ---- 部品 ----
PARTS=[]  # name, fn, bbox, mat, bones, tris, opts
def part(name,fn,lo,hi,mat,bones,tris,vox=.0045,both=False,**op):
    if both:
        for S,m in(('L',1),('R',-1)): PARTS.append(dict(n=name+S,f=fn,lo=lo,hi=hi,mat=mat,b=[b+S if b in('arm','fore','hand','thigh','shin','foot') else b for b in bones],t=tris,vox=vox,mir=m<0,**op))
    else: PARTS.append(dict(n=name,f=fn,lo=lo,hi=hi,mat=mat,b=bones,t=tris,vox=vox,mir=False,**op))
def shell(d,off,th): return np.abs(d-off)-th
def plate(d,off,th,reg,trim=.006,k=.006): # reg<0 の所だけの板＋ふちの丸い折り返し
    r=smax(shell(d,off,th),reg,k); return smin(r,np.sqrt((d-off)**2+reg**2)-trim,.004) if trim else r
Zc=lambda P,z0,z1:np.maximum(z0-P[...,2],P[...,2]-z1)
def along(P,a,b): a,b=A(*a),A(*b); d=b-a; return ((P-a)@d)/(d@d)
def rng_(t,a,b,L): return np.maximum(a-t,t-b)*L
def belt(P,z,o=.012,h=.022): return smax(shell(torso(P),o,.004),np.abs(P[...,2]-z-.02*P[...,1])-h,.004)
def buckle(P,z,y): return np.maximum(box(P,(0,y,z),(.028,.006,.026),.005),-box(P,(0,y,z),(.017,.02,.015),.003))
if WHO not in('lift','bell','flap','tray'):
  part('boot',boot,(.0,-.24,-.02),(.24,.13,.42),'black2' if WHO in('tsuzumi','touma','yosuga') else 'leather',['shin','foot'],1500,both=True)
if WHO not in('lift','bell','flap','tray'):
  part('glove',fist,wL-A(.09,.1,.15),wL+A(.20,.1,.08),'skin' if WHO=='tsuzumi' else 'glove',['hand'],1500,.0028,both=True)
if WHO=='shigure':
    part('shirt',lambda P:smax(U(.05,torso(P,.012),arm(P,.014),arm(mir(P),.014)),np.maximum(Zc(P,1.0,1.535),np.maximum(along(P,eL,wL)-.75,along(mir(P),eL,wL)-.75)*.25),.01),(-.55,-.2,.88),(.55,.22,1.6),'indigo',['hips','spine','chest','armL','armR','foreL','foreR'],4200,.006,sim=.09)
    # はかま風の 太いズボン
    part('pants',lambda P:smax(U(.05,torso(P,.014),*[U(.04,leg(Q,.018),cone(Q,hL+A(.012,0,-.05),kL+A(.02,.005,-.16),.098,.112)) for Q in(P,mir(P))]),Zc(P,.33,1.06),.012),(-.32,-.24,.28),(.32,.26,1.1),'dark',['hips','thighL','thighR','shinL','shinR'],3800,.006,sim=.13)
    part('shinwrap',lambda P:smax(leg(P,.012),Zc(P,.14,.44),.006),(.0,-.12,.1),(.24,.14,.48),'wrap',['shin'],700,both=True,cull=lambda P:P[:,2]>.365)
    part('obi',lambda P:smax(torso(P,.028),Zc(P,1.0,1.115)+.002*np.sin(P[...,2]*400),.012),(-.24,-.2,.96),(.24,.2,1.16),'crimson',['hips','spine'],900)
    part('cord',lambda P:np.minimum(np.abs(np.hypot(torso(P,.034),P[...,2]-1.058-.006*np.sin(P[...,0]*20)))-.007,ell(P,(.05,-.142,1.056),(.024,.017,.02))),(-.24,-.22,1.0),(.24,.2,1.12),'gold',['spine'],700,.003)
    # 肩の 小札（重なる板）
    SN=A(.7071,0,.7071)
    def sodeq(P): q=P-(sL+dr*.055+SN*.078); return np.stack([q@SN,q[...,1],-(q@dr)],-1)   # 板は 腕に そって 下へ 重なる
    def sode(P):
        q=sodeq(P); d=1e9
        for i in range(5):
            z=.040-i*.048; x=.018+.014*i*.35; w=.092+.006*i; rr=.15
            cyl=np.abs(np.hypot(q[...,0]-x+rr-.02,q[...,1])-rr-.005*i)-.0045; reg=np.maximum(np.abs(q[...,2]-z)-.032,np.abs(q[...,1])-w); reg=np.maximum(reg,-(q[...,0]+.06)); d=np.minimum(d,smax(cyl,reg,.004))
        return d
    part('sode',sode,(.12,-.18,1.16),(.52,.18,1.66),'lacquer',['arm'],2600,.0036,both=True)
    def odoshi(P):
        # 板と板を つなぐ 朱の ひも（たて 7すじ）
        q=sodeq(P); d=1e9; an=np.arctan2(q[...,1],q[...,0]-.018+.13)
        for i in range(4):
            z=.017-i*.048; rad=np.hypot(q[...,0]-.018-.005*i+.13,q[...,1])-.15-.005*i-.0058
            u=an/.165; k=np.clip(np.round(u),-3,3); d=np.minimum(d,np.sqrt(np.maximum(np.abs((u-k)*.165*.155)-.0042,0)**2+np.maximum(np.abs(rad)-.001,0)**2+np.maximum(np.abs(q[...,2]-z)-.013,0)**2)-.0026)
        return d
    part('odoshi',odoshi,(.12,-.18,1.16),(.52,.18,1.66),'crimson',['arm'],1500,.0030,both=True)
    part('kote',lambda P:plate(arm(P),.027,.0035,np.maximum(rng_(along(P,eL,wL),.18,1.0,.255),(P-eL)@(-hz)*1-.012),.0045),(.30,-.12,.98),(.68,.12,1.30),'lacquer',['fore'],900,.0035,both=True)
    part('tare',lambda P:plate(U(.05,torso(P),leg(P),leg(mir(P)))-.02,.012+.05*np.clip(1.0-P[...,2],0,.3),.004,np.maximum(np.maximum(Zc(P,.735,1.01),np.abs(np.abs(P[...,0])-.115)-.062),P[...,1]+.0),.005),(-.24,-.28,.70),(.24,.05,1.05),'lacquer',['hips'],1500,.0038)
    def cowl(P):
        # かぶり物：前へ 少しつき出た ひさし、後ろへ たれる 布の だぶつき、首へ集まる しわ
        x,y,z=P[...,0],P[...,1],P[...,2]; th=np.arctan2(x,y-.03)   # 0＝うしろ
        h=U(.045,ell(P,(0,.030,1.727),(.112,.132,.134)),ell(P,(0,.105,1.675),(.070,.090,.110)),cone(P,(0,.045,1.56),(0,.03,1.65),.103,.095))
        h=smin(h,cone(P,(0,.02,1.830),(0,-.098,1.826),.046,.020),.055)
        lo=np.clip((1.76-z)/.16,0,1); bk=np.clip(np.cos(th)*1.2+.25,0,1)
        sw=np.sin((z+.16*np.abs(np.sin(th))**1.5)*118+.8*np.sin(th*2+z*9)); rd=np.sin(th*9+3.2*(1.80-z)*np.sign(x+1e-9)+.7*np.sin(z*31))
        h=h-.0075*lo*bk*sw-.0050*lo*(1-.6*bk)*rd-.0028*np.clip((z-1.70)/.1,0,1)*np.sin(th*7+z*22)
        h=smin(h,np.sqrt(np.maximum(np.abs(h),0)**2+x**2)-.0045,.010)*1.0        # まん中の ぬい目
        q=ell(np.stack([x/(1+.13*np.clip((1.74-z)/.1,0,1)),y,z],-1),(0,-.120,1.700),(.078,.105,.118)); r=smax(shell(h,0,.006),-q,.010); r=smin(r,np.sqrt(h**2+q**2)-.0105-.0012*np.sin(z*150+x*60),.007)
        # 首に まいた 布：かたむきの ちがう 三重
        for k,(zc,tx,ty,ra,tr) in enumerate(((1.500,.16,.10,.150,.034),(1.527,-.20,-.05,.128,.031),(1.556,.10,.16,.108,.027))):
            zz=z-zc-tx*x-ty*(y-.02); rr=np.hypot(x*.86,y-.012); ph=np.arctan2(zz,rr-ra); a2=np.arctan2(x,y)
            w=np.hypot((rr-ra)*1.15,zz)-tr-.0042*np.sin(ph*4+a2*3+k*2)-.0030*np.sin(ph*7-a2*2+k)-.0030*np.sin(a2*5+k*1.7); r=smin(r,w*.86,.007)
        return r
    part('hood',cowl,(-.27,-.22,1.40),(.27,.27,1.92),'cloak',['chest','neck','head'],5200,.0042)
    # うしろへ たれる 巻き布の はし
    part('hoodtail',lambda P:np.minimum.reduce([smax(np.abs(P[...,1]-(.165+.05*np.clip((1.50-P[...,2])/.2,0,1)**2)-.006*np.sin(P[...,0]*95+P[...,2]*14))-.0042,np.maximum(np.abs(P[...,0]-c-.12*c/abs(c)*(1.5-P[...,2]))-.030-.05*(1.5-P[...,2]),np.maximum(P[...,2]-1.52,l-P[...,2]+.004*np.sin(P[...,0]*160))),.004) for c,l in((.032,1.27),(-.028,1.33))]),(-.14,.12,1.22),(.14,.25,1.54),'cloak',['chest'],900,.0034)
    def mask(P):
        h=U(.03,ell(P,(0,.0,1.705),(.083,.108,.112)),ell(P,(0,-.055,1.632),(.042,.052,.045))); a=P.copy(); a[...,0]=np.abs(a[...,0]); h=smin(h,cone(P,(0,-.107,1.725),(0,-.117,1.685),.008,.0125),.02); h=smin(h,cone(a,(.014,-.106,1.747),(.06,-.078,1.757),.009,.006),.016)
        eye=ell(a,(.031,-.098,1.722),(.020,.035,.0052),rotm('Y',-12)); r=smax(shell(h,0,.004),P[...,1]+.012,.006); return smax(r,-eye,.003)
    part('mask',mask,(-.11,-.15,1.55),(.11,.01,1.84),'lacquerred',['head'],1500,.0026)
    part('face',lambda P:head(P,-.004),(-.1,-.12,1.5),(.1,.14,1.84),'black',['head','neck'],500,.006)
if WHO=='kurogane':
    part('under',lambda P:smax(U(.05,torso(P,.014),*[U(.04,arm(Q,.016),leg(Q,.018)) for Q in(P,mir(P))]),np.maximum(Zc(P,.30,1.56),np.maximum(along(P,eL,wL)-.8,along(mir(P),eL,wL)-.8)*.25),.01),(-.62,-.26,.26),(.62,.28,1.62),'quilt',['hips','spine','chest','armL','armR','foreL','foreR','thighL','thighR','shinL','shinR'],4600,.0075,sim=.05)
    def cuir(P):
        d=U(.07,ell(P,(0,-.004,1.315),(.262,.196,.215)),ell(P,(0,.0,1.14),(.208,.160,.12))); d=smin(d,cone(P,(0,-.165,1.42),(0,-.150,1.12),.014,.010),.035)
        neck=np.hypot(P[...,0],P[...,1]-.02)-.098; armh=ln((P*A(1,1,.85)-A(0,0,0))[...,1:]-A(.012,1.40*.85))-.092; armh=np.maximum(armh,.205-np.abs(P[...,0])); reg=np.maximum(Zc(P,1.055,1.53),np.maximum(-neck,-armh)); r=plate(d,0,.006,reg,.010,.008)
        rib=np.abs(np.abs(P[...,0])-.10-.05*(P[...,2]-1.2))-.004; return smin(r,np.maximum(np.hypot(d-.004,np.maximum(rib,0))-.006,np.maximum(reg+.03,P[...,1])),.006)
    part('cuirass',cuir,(-.28,-.24,1.0),(.28,.24,1.58),'iron',['chest'],3400,.0045)
    def fauld(P):
        d=1e9
        for i in range(4):
            z=1.075-i*.042; e=ln(P[...,:2]/A(.205+.012*i,.168+.012*i))-1; e=e*.18; d=np.minimum(d,smax(np.abs(e-.10*(z-P[...,2]))-.004,np.abs(P[...,2]-z)-.030,.005))
        return d
    part('fauld',fauld,(-.32,-.28,.88),(.32,.28,1.14),'iron',['hips'],2400,.0042)
    part('tasset',lambda P:plate(np.hypot((P[...,0]-.10)*.92,P[...,1]-.055)-.185-.10*np.clip(.92-P[...,2],0,.4),0,.005,np.maximum(np.maximum(.655+.35*np.abs(P[...,0]-.13)-P[...,2],P[...,2]-.93),np.maximum(P[...,1]+.035,.022-P[...,0])),.008),(.0,-.24,.63),(.32,.02,.95),'iron',['hips','thigh'],1100,.0042,both=True)
    def pauld(P):
        n=A(.50,0,.866); c=sL+A(.018,0,.012); e=ell(P,c,(.150,.168,.142)); d=plate(e,0,.0058,-((P-c)@n)-.022,.0095)
        for i in(1,2):
            ci=c+dr*(.042+.05*i); e=ell(P,ci,(.150-.012*i,.156-.014*i,.150-.012*i)); d=np.minimum(d,plate(e,0,.005,np.maximum(np.abs((P-ci)@dr-.012)-.040,-((P-ci)@hz)-.03),.007))
        rim=np.maximum(np.abs(ell(P,c,(.158,.176,.150)))-.006,np.abs((P-c)@n-.075)-.011); return np.minimum(d,rim)
    part('pauldron',pauld,(.05,-.2,1.25),(.50,.22,1.68),'iron',['arm'],2600,.0042,both=True)
    part('vamb',lambda P:np.minimum(plate(arm(P),.02,.006,rng_(along(P,eL,wL),.12,1.02,.255),.008),np.abs(np.hypot(arm(P)-.028,(along(P,eL,wL)-.55)*.255))-.006),(.30,-.16,.95),(.76,.16,1.32),'iron',['fore'],1500,.0042,both=True)
    part('couter',lambda P:plate(ell(P,eL+A(0,.018,0),(.082,.088,.082)),0,.006,-(P[...,1]-.0),.007),(.28,-.02,1.1),(.58,.14,1.36),'iron',['fore'],600,.0042,both=True)
    part('knuck',lambda P:np.minimum(plate(fist(P),.007,.004,np.maximum(-((P-wL)@hz)+.004,(P-wL)@hx-.10),.005),box(P,H(.104,0,.018),(.014,.05,.014),.008,np.stack([hx,hy,hz],1))),wL-A(.09,.1,.15),wL+A(.22,.1,.1),'iron',['hand'],900,.003,both=True)
    part('greave',lambda P:np.minimum(plate(leg(P),.02,.0055,np.maximum(Zc(P,.12,.45),P[...,1]-.05),.008),plate(ell(P,kL+A(0,.0,.012),(.092,.112,.098)),0,.006,P[...,1]+.035,.008),plate(ell(P,kL+A(.03,.02,.012),(.098,.075,.062)),0,.005,.06-P[...,0]+kL[0],.007)),(.0,-.17,.08),(.28,.15,.64),'iron',['shin'],1900,.0042,both=True)
    part('sabaton',lambda P:plate(boot(P),.008,.005,np.maximum(P[...,1]+.045,.03-P[...,2]),.007),(.0,-.26,-.02),(.26,.0,.2),'iron',['foot'],800,.0042,both=True)
    def helm(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); d=U(.03,ell(P,(0,.012,1.73),(.118,.140,.142)),cone(P,(0,-.01,1.64),(0,.0,1.72),.105,.112)); d=smin(d,cone(P,(0,-.128,1.77),(0,-.140,1.62),.010,.016),.03)
        slit=box(a,(.045,-.13,1.733),(.038,.07,.0068),.004,rotm('Y',-7)); r=smax(shell(d,0,.006),1.565-P[...,2],.008); brow=smax(np.abs(d-.010)-.006,np.maximum(np.abs(P[...,2]-1.765-.25*np.abs(P[...,0]))-.016,P[...,1]-.03),.006); r=smin(r,brow,.004)
        for i in range(4): r=smax(r,-box(a,(.030+.018*i,-.12+.006*i*i*.6,1.655),(.0042,.07,.030-.004*i),.003),.003)
        r=smax(r,-slit,.003); cr=smax(ell(P,(0,.03,1.77),(.014,.155,.145)),-(d-.0),.004); hrn=cone(a,(.108,.03,1.775),(.158,.035,1.80),.032,.026); hrn=smin(hrn,np.minimum(cone(P,(.158,.035,1.80),(.215,.055,1.86),.025,.016),cone(P,(.215,.055,1.86),(.222,.10,1.945),.016,.004)),.012); hrn=smax(hrn,-(ell(P,(-.185,.03,1.81),(.03,.05,.05))+.012*nz(P,95)),.004); return np.minimum(np.minimum(r,cr),hrn)
    part('helm',helm,(-.26,-.2,1.52),(.26,.24,1.98),'iron',['head'],3400,.0034)
    part('gorget',lambda P:plate(U(.05,cone(P,(0,.015,1.48),(0,.01,1.60),.118,.112),ell(P,(0,0,1.47),(.165,.14,.05))),0,.006,Zc(P,1.46,1.592),.008),(-.22,-.2,1.42),(.22,.2,1.63),'iron',['chest','neck'],1000,.0042)
    part('ember',lambda P:head(P,.012),(-.1,-.12,1.58),(.1,.14,1.84),'ember',['head'],400,.007)
    part('belt',lambda P:np.minimum(smax(shell(ell(P,(0,0,1.07),(.222,.186,.4)),0,.006),np.abs(P[...,2]-1.085)-.026,.004),buckle(P,1.085,-.195)),(-.26,-.24,1.03),(.26,.24,1.14),'leather',['hips'],800,.004)
if WHO=='hibana':
    def coat(P):
        t=np.clip(along(P,sL,wL),0,1); t2=np.clip(along(mir(P),sL,wL),0,1); w=.0045*np.sin(P[...,2]*95+3*np.sin(P[...,0]*22)+2*np.sin(P[...,1]*25))*np.exp(-((P[...,2]-1.12)/.07)**2)+.0055*nz(P*A(1,1,1.7),34); d=U(.045,torso(P,.016),arm(P,.013+.006*np.sin(t*46)*np.exp(-((t-.52)/.16)**2)),arm(mir(P),.013+.006*np.sin(t2*46)*np.exp(-((t2-.52)/.16)**2)),smax(U(.06,torso(P,.03),cone(P,(0,.01,1.0),(0,.015,.70),.180,.268)+.010*np.sin(np.arctan2(P[...,1],P[...,0])*11)*np.clip((1.0-P[...,2])*3,0,1)),-(P[...,2]-.68),.01)); return d+w
    def coatcut(P):
        r=np.maximum(Zc(P,.72,1.56),np.maximum(along(P,eL,wL)-.72,along(mir(P),eL,wL)-.72)*.25); fr=np.maximum(np.abs(P[...,0]-.0)-.012-np.clip(1.08-P[...,2],0,1)*.30,P[...,1]); return np.maximum(r,np.maximum(-fr,-1)*1.0 if False else np.where((P[...,1]<0)&(P[...,2]<1.09),-(np.abs(P[...,0])-.012-np.clip(1.09-P[...,2],0,1)*.22),-1))
    part('coat',lambda P:smax(shell(coat(P),0,.007),coatcut(P),.006),(-.58,-.32,.66),(.58,.34,1.62),'coat',['hips','spine','chest','armL','armR','foreL','foreR','thighL','thighR'],5200,.006)
    part('pants',lambda P:smax(U(.05,torso(P,.0),leg(P,.006),leg(mir(P),.006)),Zc(P,.26,1.04),.01),(-.3,-.2,.22),(.3,.22,1.08),'dark',['hips','thighL','thighR','shinL','shinR'],3000,.006,sim=.12)
    part('shirt',lambda P:smax(torso(P,.003),Zc(P,1.0,1.16),.01),(-.26,-.2,.96),(.26,.2,1.54),'linen',['spine','chest'],700,.007)
    part('strap',lambda P:smax(shell(coat(P),.012,.0045),np.abs(P[...,0]*.62+(P[...,2]-1.27)*.78)-.021,.003),(-.26,-.24,1.02),(.26,.24,1.52),'leather',['chest','spine'],1000,.004)
    # 肩当ての革（すそは 波がた・ふちに ぬい目）と 前合わせ
    def yoke(P):
        ax=np.abs(P[...,0]); lo=np.where(P[...,1]<0.02,1.425+.10*np.clip(ax-.03,0,1)-.05*np.exp(-(ax/.05)**2),1.40-.05*np.exp(-(ax/.07)**2)); r=np.maximum(np.maximum(lo-.010*np.abs(np.sin(P[...,0]*34))-P[...,2],np.maximum(P[...,2]-1.545,.135-np.hypot(P[...,0],P[...,1]-.0)-np.clip(1.50-P[...,2],0,1)*2)),np.maximum(along(P,sL,wL)-.17,along(mir(P),sL,wL)-.17)*.55); d=coat(P); st=np.where(np.abs(r+.017)<.0022,.0022,0)
        return smax(shell(d,.0225,.0052),r,.004)+st-.0016*np.exp(-((r+.006)/.004)**2)
    part('yoke',yoke,(-.40,-.26,1.30),(.40,.28,1.62),'hatl',['hips','spine','chest','armL','armR','foreL','foreR','thighL','thighR'],2800,.0042)
    part('placket',lambda P:smax(shell(coat(P),.0085,.0040),np.maximum(np.maximum(np.abs(P[...,0]-.030)-.030,Zc(P,1.075,1.46)),P[...,1]),.003)+np.where(np.abs(np.abs(P[...,0]-.030)-.023)<.0018,.0018,0),(-.03,-.26,1.05),(.09,.0,1.48),'coat',['chest','spine'],500,.0036)
    def btn(P):
        d=1e9
        for z in(1.12,1.19,1.385): q=P-A(.036,0,z); d=np.minimum(d,smax(shell(coat(P),.0145,.0042),np.maximum(np.hypot(q[...,0],q[...,2])-.0105,P[...,1]),.003))
        return d
    part('btn',btn,(.01,-.26,1.09),(.06,-.02,1.42),'brass',['chest','spine'],300,.0026)
    def shells(P):
        d=1e9
        for i in range(5):
            x=-.062+.043*i; z=1.27-x*.62/.78; Y=-.150+.55*x*x*4; c=A(x,Y,z); up=A(.62,0,.78)*0+A(.30,-.05,.95); up=up/np.linalg.norm(up); d=np.minimum(d,np.minimum(cone(P,c-up*.028,c+up*.030,.0145,.0145),smax(cone(P,c+up*.030,c+up*.046,.0125,.003),-1,.001)))
        return d
    part('shells',shells,(-.18,-.24,1.08),(.18,-.06,1.46),'brass',['chest'],1300,.0028)
    part('belt',lambda P:np.minimum(smax(shell(coat(P),.008,.005),np.abs(P[...,2]-1.055)-.022,.003),buckle(P,1.055,-.158)),(-.26,-.24,1.0),(.26,.24,1.1),'leather',['hips','spine'],900,.004)
    part('pouch',lambda P:np.minimum(box(P,(.150,-.05,1.0),(.03,.045,.045),.014),box(P,(.160,-.05,1.022),(.030,.049,.026),.010)),(.08,-.14,.92),(.24,.04,1.08),'leather',['hips'],400,.004,both=True)
    def launcher(P):
        ax=lambda v,w,a,b,r0,r1:cone(P,eL+dr*a+hy*v+hz*w,eL+dr*b+hy*v+hz*w,r0,r1); d=1e9
        for v,w in((.027,.072),(-.027,.072),(0,.108)): 
            t=np.maximum(ax(v,w,.02,.245,.025,.025),-ax(v,w,.10,.4,.0185,.0185)); d=np.minimum(d,t)
            for q in(.06,.20): d=np.minimum(d,np.maximum(ax(v,w,.02,.245,.029,.029),np.abs((P-eL)@dr-q)-.008))
        d=smax(d,(P-eL)@dr-.252,.003)
        for q in(.07,.19): d=np.minimum(d,smax(shell(U(.02,arm(P,.024),ax(0,.08,q-.02,q+.02,.055,.055)),.004,.0035),np.abs((P-eL)@dr-q)-.013,.003))
        return d
    PARTS.append(dict(n='launcher',f=launcher,lo=(.28,-.15,.95),hi=(.78,.15,1.42),mat='brass',b=['foreR'],t=2600,vox=.0032,mir=True))
    part('cuff',lambda P:plate(arm(P),.018,.004,rng_(along(P,eL,wL),.70,1.12,.255),.006),(.42,-.1,.96),(.68,.1,1.18),'leather',['fore'],500,.0038,both=True)
    def cowl2(P): return U(.04,cone(P,(-.09,.02,1.525),(.09,.02,1.525),.074,.074),ell(P,(0,-.02,1.55),(.118,.115,.055)),ell(P,(.03,-.06,1.52),(.085,.075,.05)))+.008*nz(P*A(1,1,2.6),52)
    part('scarfneck',cowl2,(-.2,-.18,1.4),(.2,.16,1.66),'crimson',['chest','neck'],1500,.0042)
    part('skull',lambda P:U(.03,head(P,.004),ell(P,(0,.028,1.735),(.088,.108,.106)))-.0045*np.abs(np.sin((P[...,2]+.38*P[...,1]+.16*np.abs(P[...,0]))*98))**6+.0015*nz(P,70),(-.12,-.13,1.5),(.12,.16,1.87),'soot',['head','neck'],2000,.0036)
    def hat(P):
        R_=rotm('X',-9)@rotm('Y',6); q=(P-A(0,.028,1.800))@R_; r=np.hypot(q[...,0],q[...,1]*.94); br=np.maximum(np.abs(q[...,2]-.030*np.cos(2*np.arctan2(q[...,1],q[...,0]))*(r/.2)**2+.10*np.clip(r-.12,0,1)**1.0-.004*nz(q,30))-.0042,r-.205-.006*nz(q,26,1)); cr=U(.02,cone(q,(0,.0,.0),(0,.004,.085),.104,.076)); cr=smax(cr,q[...,2]-.115+.028*np.exp(-(q[...,0]/.03)**2),.018); cr=smax(cr,-(q[...,2]+.004),.004); return smin(br,cr+.003*nz(q,40),.014)
    part('hat',hat,(-.25,-.24,1.70),(.25,.29,1.97),'hatl',['head'],1700,.0042)
    part('hatband',lambda P:smax(np.abs(cone((P-A(0,.028,1.800))@(rotm('X',-9)@rotm('Y',6)),(0,.0,.0),(0,.004,.085),.104,.076)-.005)-.004,np.abs(((P-A(0,.028,1.800))@(rotm('X',-9)@rotm('Y',6)))[...,2]-.028)-.014,.003),(-.14,-.12,1.76),(.14,.18,1.88),'brass',['head'],500,.003)
    def resp(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); d=U(.02,ell(P,(0,-.075,1.655),(.048,.045,.042)),cone(a,(.0,-.09,1.655),(.055,-.045,1.67),.030,.020)); ax=A(.62,-.70,-.36); ax/=np.linalg.norm(ax); c=A(.042,-.098,1.640); cyl=np.maximum(ln((a-c)-((a-c)@ax)[...,None]*ax)-.026,np.abs((a-c)@ax-.012)-.018); 
        cyl=np.maximum(cyl,-np.maximum(ln((a-c)-((a-c)@ax)[...,None]*ax)-.019,.022-(a-c)@ax)); st=smax(shell(U(.03,head(P,.004),ell(P,(0,.028,1.735),(.088,.108,.106))),.005,.003),np.abs(P[...,2]-1.665-.25*P[...,1])-.011,.002); return np.minimum(np.minimum(d,cyl),st)
    part('resp',resp,(-.13,-.17,1.58),(.13,.16,1.75),'iron',['head'],1500,.0028)
    def gog(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); ax=A(.16,-1,.05); ax/=np.linalg.norm(ax); c=A(.036,-.088,1.735); r=ln((a-c)-((a-c)@ax)[...,None]*ax); h=(a-c)@ax; d=np.maximum(np.abs(r-.0275)-.0042,np.abs(h-.004)-.017); d=np.minimum(d,cone(P,(-.012,-.10,1.735),(.012,-.10,1.735),.006,.006))
        return np.minimum(d,smax(shell(U(.03,head(P,.004),ell(P,(0,.028,1.735),(.088,.108,.106))),.005,.003),np.maximum(np.abs(P[...,2]-1.735)-.013,-P[...,1]-.07),.002))
    part('goggle',gog,(-.13,-.15,1.68),(.13,.16,1.79),'brass',['head'],1300,.0026)
    def lens(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); return ell(a,(.0375,-.0985,1.7355),(.026,.010,.026))
    part('lens',lens,(-.08,-.13,1.69),(.08,-.08,1.78),'lens',['head'],260,.003)
if WHO=='nagi':
    part('vest',lambda P:smax(torso(P,.014),np.maximum(Zc(P,1.0,1.53),np.maximum(np.abs(P[...,0])-.178,(.10-np.abs(P[...,0])*1.0-(1.53-P[...,2])*.42)*1.0*(P[...,1]<0)-.03)),.01),(-.26,-.2,.96),(.26,.22,1.58),'jade',['spine','chest'],2600,.0055,sim=.12)
    part('bodyarm',lambda P:smax(arm(P,.0),along(P,sL,eL)*.285-.20,.005),(.08,-.12,1.2),(.42,.12,1.56),'dark',['chest','arm'],900,.005,both=True)
    part('undr',lambda P:smax(torso(P,.004),Zc(P,1.1,1.56),.01),(-.26,-.2,1.05),(.26,.22,1.6),'linen',['chest','neck'],1100,.0055)
    part('armwrap',lambda P:smax(arm(P,.008),np.maximum(-along(P,sL,eL)*.285+.14,along(P,eL,wL)*.255-.262),.005),(.22,-.12,.98),(.66,.12,1.40),'wrap',['arm','fore'],1300,.0042,both=True)
    part('pants',lambda P:smax(U(.05,torso(P,.012),*[U(.05,leg(Q,.02),cone(Q,hL+A(.01,0,-.06),kL+A(.012,.006,-.05),.10,.098)) for Q in(P,mir(P))]),Zc(P,.36,1.06),.01),(-.3,-.24,.32),(.3,.24,1.1),'cream',['hips','thighL','thighR','shinL','shinR'],3800,.006,sim=.15)
    part('shinwrap',lambda P:smax(leg(P,.013),Zc(P,.10,.45),.006),(.0,-.12,.06),(.24,.14,.48),'wrap',['shin','foot'],900,both=True,cull=lambda P:P[:,2]>.395)
    part('obi',lambda P:smax(torso(P,.026),Zc(P,1.0,1.10)+.002*np.sin(P[...,2]*420+P[...,0]*30),.012),(-.24,-.2,.96),(.24,.2,1.16),'teal',['hips','spine'],900)
    part('neckwrap',lambda P:U(.04,cone(P,(-.075,.02,1.53),(.075,.02,1.53),.07,.07),ell(P,(0,-.02,1.545),(.105,.105,.05)))+.007*nz(P*A(1,1,2.6),50,2),(-.2,-.16,1.42),(.2,.15,1.64),'teal',['chest','neck'],1300,.0042)
    # たてがみ：頭から うしろへ流れる 毛の束（1束＝先細りの 曲がった棒）
    hr=np.random.RandomState(11); LOCK=[]
    def lock(n,l,w,lift):
        n=A(*n); n/=np.linalg.norm(n); r0=A(0,.030,1.735)+n*A(.086,.106,.100); bk=A(n[0]*.35,1.0,.10); bk-=n*(bk@n)*.80; bk/=np.linalg.norm(bk)  # 頭の丸みに そって うしろへ
        d=[bk+n*lift,bk*.9+A(n[0]*.30,.45,.10+.25*lift),A(n[0]*.22,1.0,-.10),A(n[0]*.12,.85,-.55)]; q=r0-n*.008; pts=[q]
        for i,x in enumerate(d): x=x+hr.uniform(-.13,.13,3); x/=np.linalg.norm(x); q=q+x*l*(.26,.28,.26,.24)[i]; pts.append(q)
        LOCK.append((pts,[w*.75,w,w*.86,w*.55,.0009]))
    for lay,(cnt,l0,lift) in enumerate(((95,.17,.22),(75,.23,.50),(34,.27,.85))):
        i=0
        while i<cnt:
            v=hr.normal(size=3); v/=np.linalg.norm(v)
            if v[2]<-.55 or v[1]<-.62 or (v[1]<-.1 and v[2]<.35): continue
            i+=1; lock(v,l0*hr.uniform(.8,1.2)*(.72 if v[2]<0 else 1),hr.uniform(.0085,.0135),lift*hr.uniform(.6,1.3))
    def mane(P):
        sh=P.shape[:-1]; Q=P.reshape(-1,3); base=ell(Q,(0,.030,1.735),(.089,.109,.103)); base=np.minimum(base,smax(head(Q,.004),-(Q[:,2]-1.60),.01)); d=base.copy()
        for pts,w in LOCK:
            k=np.stack(pts); m=((Q>k.min(0)-.03)&(Q<k.max(0)+.03)).all(-1); q=Q[m]; e=cone(q,pts[0],pts[1],w[0],w[1])
            for j in(1,2,3): e=np.minimum(e,cone(q,pts[j],pts[j+1],w[j],w[j+1]))
            d[m]=smin(d[m],e,.0025)
        return d.reshape(sh)
    part('mane',mane,(-.24,-.12,1.54),(.24,.44,2.04),'hair',['head'],7000,.0030)
    # 狼の面（朱うるし）：鼻先・ひたいの みね・立った耳
    def wface(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); h=U(.035,ell(P,(0,.0,1.725),(.090,.118,.108)),ell(P,(0,-.045,1.655),(.052,.070,.050)))
        h=smin(h,cone(P,(0,-.085,1.700),(0,-.170,1.668),.036,.021),.028); h=smin(h,cone(a,(.012,-.118,1.742),(.066,-.090,1.785),.013,.007),.012);
        r=smax(shell(h,0,.0055),P[...,1]+.012,.006); eye=ell(a,(.037,-.105,1.738),(.021,.060,.0085),rotm('Y',-24)); r=smax(r,-eye,.003)
        mo=np.maximum(np.abs(P[...,2]-1.652-.10*np.abs(P[...,0])-.12*(P[...,1]+.17))-.0022,np.abs(P[...,0])-.050); mo=np.maximum(mo,P[...,1]+.07); r=smax(r,-mo,.002)
        ear=smax(cone(a,(.060,-.022,1.800),(.104,-.012,1.950),.036,.004),-cone(a,(.062,-.056,1.805),(.104,-.040,1.930),.026,.003),.004); return smin(r,ear,.008)
    part('mask',wface,(-.17,-.22,1.56),(.17,.08,1.98),'redlac',['head'],3000,.0026)
    part('nose',lambda P:ell(P,(0,-.189,1.678),(.0145,.012,.0105)),(-.03,-.22,1.65),(.03,-.16,1.70),'black',['head'],120,.002)
    def fang(P): a=P.copy(); a[...,0]=np.abs(a[...,0]); return np.minimum(cone(a,(.0155,-.172,1.655),(.0165,-.176,1.632),.0050,.0010),cone(a,(.0235,-.135,1.657),(.0245,-.137,1.641),.0042,.0010))
    part('fang',fang,(-.04,-.20,1.61),(.04,-.11,1.67),'cream',['head'],160,.0016)
    part('eyes',lambda P:head(P,.002),(-.1,-.12,1.68),(.1,.0,1.78),'black',['head'],200,.006)
    part('beads',lambda P:np.min(np.stack([ell(P,(.118*math.cos(t),-.02+.125*math.sin(t),1.455-.05*max(0,-math.sin(t))),(.0135,.0135,.0135)) for t in np.linspace(math.pi*1.02,math.pi*1.98,13)]),0),(-.15,-.18,1.36),(.15,.02,1.5),'woodmask',['chest'],1300,.0028)
if WHO=='misaki':
    # みのの 肩の 下に かならず かくれる 面（腕を 上げた時に わらから つきぬける）
    scov=lambda P:(P[:,2]>1.35)&((P[:,2]<1.50)|(np.abs(P[:,0])>.115))&(along(P*A(0,1,1)+A(1,0,0)*np.abs(P[:,:1]),sL,eL)<.44)&((np.abs(P[:,0])-sL[0])+(P[:,2]-sL[2])>-.02)  # わきの下は のこす（ぬくと 穴が 見える）
    part('shirt',lambda P:smax(U(.05,torso(P,.012),*[U(.04,arm(Q,.013),cone(Q,sL+dr*.10,eL+dr*.06,.066,.082)) for Q in(P,mir(P))]),np.maximum(Zc(P,.90,1.535),np.maximum(along(P,eL,wL)-.42,along(mir(P),eL,wL)-.42)*.25),.01),(-.55,-.2,.86),(.55,.22,1.6),'murex',['hips','spine','chest','armL','armR','foreL','foreR'],4200,.006,sim=.10,cull=scov)
    part('pants',lambda P:smax(U(.05,torso(P,.012),*[U(.05,leg(Q,.018),cone(Q,hL+A(.01,0,-.06),kL+A(.014,.004,.02),.100,.104)) for Q in(P,mir(P))]),Zc(P,.44,1.04),.01),(-.3,-.24,.40),(.3,.24,1.08),'dark',['hips','thighL','thighR','shinL','shinR'],3200,.006,sim=.12)
    part('shinwrap',lambda P:smax(leg(P,.012),Zc(P,.09,.47),.006),(.0,-.12,.05),(.24,.14,.5),'wrap',['shin','foot'],900,both=True)
    part('armwrap',lambda P:smax(arm(P,.008),np.maximum(-along(P,eL,wL)+.30,along(P,eL,wL)-1.02)*.255,.005),(.34,-.12,.96),(.68,.12,1.30),'wrap',['fore'],800,.0042,both=True)
    part('apron',lambda P:plate(U(.05,torso(P),leg(P),leg(mir(P)))-.02,.014+.07*np.clip(1.0-P[...,2],0,.4)+.006*np.sin(P[...,0]*46)*np.clip(1.05-P[...,2],0,.3)*3,.004,np.maximum(np.maximum(Zc(P,.60,1.05),np.abs(P[...,0])-.135-.10*(1.05-P[...,2])),P[...,1]+.0),.005),(-.26,-.3,.56),(.26,.05,1.08),'oil',['hips'],1400,.0042)
    # 腰の 太い縄：3まき＋左の腰に 巻いた縄の束
    def rope(P,c,R,r,k=34,ax=2):
        q=P-A(*c); a=np.arctan2(q[...,1],q[...,0]); d0=np.hypot(q[...,0],q[...,1])-R; th=np.arctan2(q[...,2],d0); return np.hypot(d0,q[...,2])-r*(1+.16*np.sin(3*th+a*k))
    def obi(P):
        d=1e9; s0=torso(P,.030); a=np.arctan2(P[...,1],P[...,0])
        for z in(1.012,1.045,1.078): zz=P[...,2]-z-.008*np.sin(a+z*90); th=np.arctan2(zz,s0); d=np.minimum(d,np.hypot(s0,zz)-.0165*(1+.15*np.sin(3*th+a*30)))
        return d
    part('obi',obi,(-.26,-.22,.96),(.26,.22,1.13),'rope',['hips','spine'],2200,.0032)
    def coil(P):
        R=rotm('Y',78)@rotm('X',8); q=(P-A(.205,.015,.90))@R; d=1e9
        for i in range(5): d=np.minimum(d,rope(q*A(1,.82,1),(0.004*math.sin(i*2.1),.005*math.cos(i*1.7),-.034+.017*i),.088+.006*math.sin(i*2.6),.0112,26))
        return np.minimum(d,np.hypot(np.hypot(q[...,0]+.09,q[...,2])-.046,q[...,1])-.012)
    part('coil',coil,(.10,-.16,.74),(.34,.18,1.06),'rope',['hips'],2600,.0030)
    # 蓑：肩から たれる わらの束（1束＝先細りの 曲がった棒）。2だん
    hr=np.random.RandomState(7); TW=[]
    for lay,(cnt,z0,l0,rx,ry) in enumerate(((130,1.395,.40,.300,.170),(120,1.475,.34,.245,.150),(100,1.525,.30,.165,.130),(60,1.555,.20,.105,.105))):
        for i in range(cnt):
            a=2*math.pi*(i+hr.uniform(-.4,.4))/cnt; ca,sa=math.cos(a),math.sin(a); back=.5+.5*sa; l=l0*hr.uniform(.78,1.18)*(.80+.55*back); w=hr.uniform(.0075,.0120); p=A(rx*ca,.02+ry*sa,z0+hr.uniform(-.02,.02)); out=A(ca,sa*.85,0); sd=A(-sa,ca,0)*hr.uniform(-.10,.10); pts=[p-out*.05+A(0,0,.035),p]
            for k in range(3): p=p+(A(0,0,-1)+out*(.62,.30,.12)[k]*(1.0-.25*back)+sd+A(*hr.uniform(-.05,.05,3)))*l/3; pts.append(p)
            TW.append((pts,[w*.6,w,w*1.05,w*.8,.0012]))
    def mino(P):
        sh=P.shape[:-1]; Q=P.reshape(-1,3); a=Q.copy(); a[:,0]=np.abs(a[:,0]); base=smax(shell(U(.05,torso(Q,.022),cone(a,sL,sL+dr*.10,.085,.095)),.004,.006),np.maximum(1.33-.05*np.sin(np.arctan2(Q[:,1],Q[:,0])*9)-Q[:,2],Q[:,2]-1.56),.01); d=base.copy()
        for pts,w in TW:
            k=np.stack(pts); m=((Q>k.min(0)-.026)&(Q<k.max(0)+.026)).all(-1)
            if not m.any(): continue
            q=Q[m]; e=cone(q,pts[0],pts[1],w[0],w[1])
            for j in(1,2,3): e=np.minimum(e,cone(q,pts[j],pts[j+1],w[j],w[j+1]))
            d[m]=smin(d[m],e,.002)
        return d.reshape(sh)
    def mwf(co,bs):
        # 胴の 上の わらは 胴と いっしょに、腕の 外がわ・肩に 近い わらだけ 腕と 動く（腕を 上げると 背中の わらまで めくれて いた）
        s=np.maximum(np.clip((torso(co)-.045)/.09,0,1),np.clip((np.abs(co[:,0])-.135)/.06,0,1)*np.clip((co[:,2]-1.27)/.08,0,1)); hi=np.clip((1.40-co[:,2])/.30,0,1); arm_=np.array([b[:3]=='arm' for b in bs]); side=np.array([1 if b.endswith('L') else -1 if b.endswith('R') else 0 for b in bs])
        return np.where(arm_,((1-s)*(.04+.10*hi)+s*hi*.05)[:,None],0)+np.maximum(0,-co[:,:1]*side)*3
    part('mino',mino,(-.46,-.38,.90),(.46,.42,1.62),'straw',['chest','armL','armR'],9000,.0036,wf=mwf,sm=5)
    part('neckwrap',lambda P:U(.04,cone(P,(-.07,.02,1.545),(.07,.02,1.545),.066,.066),ell(P,(0,-.015,1.555),(.10,.10,.045)))+.006*nz(P*A(1,1,2.6),50,2),(-.2,-.16,1.44),(.2,.15,1.65),'murex',['chest','neck'],1200,.0042)
    # 手ぬぐいの ほっかむり：目もとだけ あく
    def wrapd(P):
        h=U(.03,head(P,.008),ell(P,(0,.030,1.735),(.092,.112,.110)),ell(P,(0,-.035,1.648),(.056,.070,.058))); a=P.copy(); a[...,0]=np.abs(a[...,0]); eye=ell(a,(.0,-.105,1.727),(.072,.075,.0185),rotm('X',0)); f=.0026*np.sin(P[...,2]*120+9*P[...,0]+3*np.sin(P[...,1]*30)); r=smax(shell(h+f,0,.005),-eye,.006); kn=np.minimum(ell(P,(.012,-.088,1.592),(.026,.020,.018)),np.minimum(cone(P,(.012,-.09,1.59),(.050,-.112,1.545),.010,.016),cone(P,(.012,-.09,1.59),(-.022,-.115,1.540),.010,.015))); return smin(r,kn,.008)
    part('headwrap',wrapd,(-.13,-.16,1.50),(.13,.17,1.87),'tenu',['head'],2400,.0032)
    part('face',lambda P:head(P,-.001),(-.1,-.13,1.5),(.1,.14,1.84),'skin',['head','neck'],1200,.0032)
    def eyes_(P): a=P.copy(); a[...,0]=np.abs(a[...,0]); return ell(a,(.0325,-.0865,1.7255),(.0175,.0115,.0066),rotm('Y',-8))
    part('eyes',eyes_,(-.06,-.11,1.71),(.06,-.06,1.74),'black',['head'],200,.0016)
    # 菅笠：浅い 円すい。ふちが 少し そる
    HR=rotm('X',-10)@rotm('Y',4); HO=A(0,.022,1.835)
    def kasa(P):
        q=(P-HO)@HR; r=np.hypot(q[...,0],q[...,1]); a=np.arctan2(q[...,1],q[...,0]); top=.095*(1-(r/.30)**1.15)-.040*np.clip(r/.30,0,1)**3+.0022*np.abs(np.sin(a*30))*np.clip(r/.1,0,1)+.0016*np.sin(r*330); d=np.maximum(np.abs(q[...,2]-top)*.93-.0050,r-.298-.004*np.sin(a*17)-.003*np.sin(a*41)); rim=np.hypot(r-.296,q[...,2]-(.095*(1-(.296/.30)**1.15)-.0385))-.0075; tip=ell(q,(0,0,.094),(.020,.020,.014)); return np.minimum(np.minimum(d,rim),tip)
    part('kasa',kasa,(-.33,-.33,1.70),(.33,.36,1.99),'straw',['head'],2600,.0042)
    part('kasacord',lambda P:np.minimum(np.abs(np.hypot(((P-HO)@HR)[...,0],((P-HO)@HR)[...,1])-.118)*1.0-.006,9)*1.0+np.maximum(0,np.abs(((P-HO)@HR)[...,2]-.066)-.006),(-.15,-.13,1.86),(.15,.19,1.94),'murex',['head'],500,.003)
if WHO=='amane':
    # 舞い手：梅の小袖・広そでの羽織・濃い袴・顔をかくす布（雑面）・長い黒髪
    # 羽織の 下に かくれる所：前の あいた所（えりの はば＋4cm）だけ のこす
    under=lambda P:(np.abs(P[:,0])>.090+.115*np.clip(1.40-P[:,2],0,.34))|(P[:,1]>.0)&(P[:,2]<1.50)
    part('kosode',lambda P:smax(U(.05,torso(P,.012),*[U(.04,arm(Q,.012),cone(Q,sL+dr*.10,eL+dr*.04,.052,.052)) for Q in(P,mir(P))]),np.maximum(Zc(P,.92,1.545),np.maximum(along(P,eL,wL)+.45,along(mir(P),eL,wL)+.45)*.25),.01),(-.55,-.2,.88),(.55,.22,1.6),'ivory',['hips','spine','chest','armL','armR','foreL','foreR'],3000,.006,cull=under)
    part('armwrap',lambda P:smax(arm(P,.009),np.maximum(-along(P,eL,wL)+.22,along(P,eL,wL)-1.04)*.255,.005),(.30,-.12,.94),(.68,.12,1.34),'wrap',['arm','fore'],900,.0042,both=True,cull=lambda P:(P-sL)@dr<.36)
    def eri(P):
        # えりの 合わせ（左前が上）
        d0=torso(P,.018); x=P[...,0]; z=P[...,2]; r=9.0
        for sg,o in((1,.0),(-1,.006)): r=np.minimum(r,np.maximum(np.maximum(np.abs(d0-o)-.0055,np.abs(x*sg-(z-1.215)*.33)-.030),np.maximum(np.maximum(1.10-z,z-1.52),P[...,1]+.02)))
        return smin(r,smax(cone(P,(-.085,.03,1.515),(.085,.03,1.515),.062,.062),1.50-z,.01),.01)
    part('eri',eri,(-.2,-.24,1.06),(.2,.16,1.62),'ume',['spine','chest','neck'],1300,.0036)
    part('hakama',lambda P:smax(U(.05,torso(P,.016),*[U(.05,leg(Q,.018),cone(Q,hL+A(.012,0,-.05),aL+A(.030,.012,.10),.102,.150)) for Q in(P,mir(P))]),Zc(P,.155,1.07),.012),(-.36,-.28,.12),(.36,.30,1.12),'sumi',['hips','thighL','thighR','shinL','shinR'],4600,.006,sim=.10,lr=.35)
    part('obi',lambda P:smax(torso(P,.030),Zc(P,1.02,1.15)+.0022*np.sin(P[...,2]*330),.012),(-.24,-.2,.98),(.24,.2,1.19),'ume',['hips','spine'],1000)
    part('cord',lambda P:np.minimum(np.abs(np.hypot(torso(P,.037),P[...,2]-1.086-.004*np.sin(P[...,0]*18)))-.0072,np.minimum(ell(P,(.0,-.150,1.086),(.020,.014,.018)),np.minimum(cone(P,(.0,-.152,1.08),(-.035,-.170,.93),.0062,.0070),cone(P,(.0,-.152,1.08),(.030,-.172,.89),.0062,.0070)))),(-.24,-.22,.86),(.24,.2,1.13),'gold',['spine','hips'],900,.003)
    part('koshiita',lambda P:np.maximum(np.maximum(np.abs(np.hypot(P[...,0],P[...,1]+.20)-.352)-.006,np.abs(P[...,0])-.095-.25*(1.15-P[...,2])),np.maximum(1.06-P[...,2],P[...,2]-1.19)),(-.16,.05,1.04),(.16,.24,1.21),'sumi',['spine'],300,.004,cull=lambda P:P[:,0]<9)
    # 羽織：前が あいた 広そで
    HO=.047; HB=['chest','spine','hips','thighL','thighR','armL','armR','foreL','foreR']
    def hbody(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); fo=.011*np.sin(np.arctan2(P[...,1],P[...,0])*15)*np.clip(1.12-P[...,2],0,.45)*2
        return U(.06,torso(P,HO),cone(a,(.10,.02,1.10),(.125,.03,.76),.140,.182))+fo
    hedge=lambda P:.050+.115*np.clip(1.40-P[...,2],0,.34)
    def hsurf(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); bd=hbody(P)
        # たもとは ひじから 先だけ（上腕に あると 胴へ めりこむ）
        c=(a-sL)@dr; w=np.clip((c-.17)/.34,0,1.1); w=w*w*(3-2*np.minimum(w,1)); q=a-(sL+dr*np.clip(c,0,.50)[...,None]); dn=A(-.7071,0,-.7071); dq=q@dn; yy=q[...,1]
        slv=np.hypot(np.maximum(np.abs(dq-.055-.105*w**1.4)-(.012+.115*w**1.4),0),yy)-(.074-.010*w); slv=np.maximum(slv,c-.475)
        d=smin(bd,slv,.035); d=smin(d,np.maximum(cone(a,sL-dr*.02,sL+dr*.40,.106,.094),c-.475),.03); return d
    def haori(P):
        d=hsurf(P); sh=smax(shell(d,0,.0055),np.maximum(np.maximum(.775-P[...,2],P[...,2]-1.590),.082-np.hypot(P[...,0],(P[...,1]-.015)*1.1)),.006)
        op=np.maximum(np.abs(P[...,0])-hedge(P),P[...,1]+.02); return smax(sh,-op,.004)
    def hwf(co,bs):
        # たもとは 腕と いっしょに、胴は 胴と いっしょに 動く（まざると 袖が つぶれて 破れる）
        a=co*A(1,1,1); a[:,0]=np.abs(a[:,0]); s=np.clip((hbody(co)-.012)/.05,0,1); arm_=np.array([b[:3]=='arm' or b[:4]=='fore' for b in bs]); side=np.array([1 if b.endswith('L') else -1 if b.endswith('R') else 0 for b in bs])
        lo=np.clip((1.36-co[:,2])/.08,0,1)*(1-s); return np.where(arm_,lo[:,None]*.5,s[:,None]*.6)+np.maximum(0,-co[:,:1]*side)*3
    part('haori',haori,(-.62,-.34,.72),(.62,.36,1.68),'umeh',HB,8500,.0048,wf=hwf,sm=8,twin=hsurf)
    def haoeri(P):
        # 羽織の えり：首のうしろから 裾まで まっすぐ とおる 帯
        x,y,z=P[...,0],P[...,1],P[...,2]; d=hbody(P)-.002; e=np.abs(x)-hedge(P)-.010
        inn=.080-np.hypot(x,(y-.015)*1.1); fr=np.maximum(smax(np.abs(d)-.0095,np.abs(e)-.0200,.006),np.maximum(.768-z,np.maximum(z-1.600,y-.03)))
        nk=np.maximum(smax(np.abs(d)-.0095,1.538+.10*np.clip(y,-.1,.1)-z,.006),np.maximum(z-1.600,np.where(y<0,hedge(P)-.012-np.abs(x),-1.))); return np.maximum(smin(fr,nk,.008),inn)
    part('haoeri',haoeri,(-.24,-.34,.74),(.24,.20,1.60),'sumi2',HB,2400,.0040)
    part('himo',lambda P:np.minimum(np.minimum(cone(P,(-.075,-.186,1.262),(0,-.212,1.236),.0062,.0062),cone(P,(.075,-.186,1.262),(0,-.212,1.236),.0062,.0062)),np.minimum(ell(P,(0,-.214,1.236),(.015,.012,.013)),np.minimum(cone(P,(0,-.214,1.23),(-.016,-.220,1.150),.0045,.0085),cone(P,(0,-.214,1.23),(.018,-.222,1.140),.0045,.0085)))),(-.1,-.25,1.1),(.1,-.14,1.30),'gold',['chest'],500,.0024)
    part('neck',lambda P:head(P,-.001),(-.1,-.13,1.5),(.1,.14,1.84),'skinp',['head','neck'],1200,.0034)
    # 髪：なでつけた 頭＋うしろで 1つに束ねて 腰まで
    hr=np.random.RandomState(11); TW=[]
    for i in range(110):
        a=hr.uniform(0,6.283); rr=.034*hr.uniform(0,1)**.5; p=A(rr*math.cos(a),.128+rr*math.sin(a)*.7,1.655+.4*rr*math.sin(a)); l=hr.uniform(.62,.86); pts=[p]; sw=hr.uniform(-.05,.05); ph=hr.uniform(0,6.28)
        for k,(oy,sp) in enumerate(((.10,1.0),(.05,1.6),(-.02,2.1),(-.03,2.0))): p=p+A((math.cos(a)*.016*sp+sw*.3+.010*math.sin(ph+k)),oy*l+.012*math.sin(ph+k*2),-l/4); pts.append(p)
        w=hr.uniform(.0048,.0082); TW.append((pts,[w*.8,w,w,w*.75,.0010]))
    def strands(P,base):
        sh=P.shape[:-1]; Q=P.reshape(-1,3); d=base(Q)
        for pts,w in TW:
            k=np.stack(pts); m=((Q>k.min(0)-.022)&(Q<k.max(0)+.022)).all(-1)
            if not m.any(): continue
            q=Q[m]; e=cone(q,pts[0],pts[1],w[0],w[1])
            for j in(1,2,3): e=np.minimum(e,cone(q,pts[j],pts[j+1],w[j],w[j+1]))
            d[m]=smin(d[m],e,.003)
        return d.reshape(sh)
    def cap(Q):
        h=U(.03,ell(Q,(0,.030,1.735),(.094,.116,.112)),ell(Q,(0,.085,1.675),(.060,.055,.060))); an=np.arctan2(Q[:,0],Q[:,1]-.03); h=h+.0022*np.sin(an*58+Q[:,2]*30); fr=np.maximum(-(Q[:,1]+.040+.25*(Q[:,2]-1.80)),-(Q[:,2]-1.640)); return smax(h,fr,.012)
    part('mane',lambda P:strands(P,cap),(-.15,-.12,.92),(.15,.36,1.88),'kuro',['head'],6500,.0034)
    part('tie',lambda P:np.minimum(cone(P,(0,.118,1.668),(0,.140,1.640),.046,.040),np.minimum(cone(P,(.01,.17,1.65),(.060,.205,1.545),.010,.017),cone(P,(-.01,.17,1.65),(-.055,.210,1.530),.010,.016))),(-.1,.05,1.5),(.1,.25,1.73),'ume',['head'],700,.0036)
    part('kanzashi',lambda P:np.minimum(cone(P,(-.075,.075,1.795),(.125,.055,1.845),.0042,.0036),np.minimum.reduce([ell(P,(.128+.017*math.cos(t),.055+.004,1.847+.017*math.sin(t)),(.0125,.007,.0125)) for t in [i*1.2566 for i in range(5)]]+[ell(P,(.128,.050,1.847),(.007,.008,.007))])),(-.1,.02,1.76),(.17,.10,1.89),'gold',['head'],700,.0022)
    # 雑面：額の ひもから たれる 1まいの布。鼻のあたりで 少し ふくらみ、すそが ゆれる
    def zatsu(P):
        x,y,z=P[...,0],P[...,1],P[...,2]; t=np.clip((1.795-z)/.235,0,1); f=-.104-.030*np.sin(np.clip(t,0,1)*2.2)-.010*t+1.55*x*x*(1-.35*t)+.0045*np.sin(x*52+t*2)*t**2-.010*np.exp(-((x/.018)**2+((z-1.69)/.035)**2)); return np.maximum(np.maximum(np.abs(y-f)*.86-.0034,np.abs(x)-.079-.004*t),np.maximum(z-1.795,1.560+.004*np.sin(x*40)-z))
    part('mask',zatsu,(-.1,-.17,1.54),(.1,-.05,1.81),'zatsu',['head'],1500,.0024)
    part('kasacord',lambda P:np.maximum(np.abs(ell(P,(0,.028,1.735),(.0985,.122,.117)))-.0045,np.abs(P[...,2]-1.790+.10*P[...,1])-.0085),(-.12,-.12,1.75),(.12,.17,1.84),'ume',['head'],700,.0028)
if WHO=='iwao':
    # 山の力士：鬼瓦の面、刺し子の 稽古着、太い綱、肩に かわら
    def TB(P,o=0.0): return U(.09,torso(P),ell(P,(0,-.058,1.125),(.236,.226,.195)),ell(P,(0,.02,.995),(.210,.172,.115)))-o
    SL=lambda P:along(P,sL,eL)*.285
    def gi(P):
        op=np.maximum(np.abs(P[...,0])-.085-.20*np.clip(1.50-P[...,2],0,.02),0)
        d=U(.05,TB(P,.020),*[cone(Q,sL-dr*.02,sL+dr*.20,.108,.104) for Q in(P,mir(P))])
        return smax(d,np.maximum(Zc(P,.985,1.565),np.maximum(SL(P)-.185,SL(mir(P))-.185)),.01)
    part('gi',gi,(-.48,-.34,.86),(.48,.34,1.62),'koke',['hips','spine','chest','armL','armR'],4200,.0062,sim=.05)
    def eri(P):
        d0=TB(P,.024); x=P[...,0]; z=P[...,2]; r_=9.0
        for sg,o in((1,.0),(-1,.008)): r_=np.minimum(r_,np.maximum(np.maximum(np.abs(d0-o)-.0075,np.abs(x*sg-(z-1.20)*.40)-.034),np.maximum(np.maximum(1.05-z,z-1.555),P[...,1]-.01)))
        nk=smax(shell(U(.03,cone(P,(0,.022,1.46),(0,.018,1.60),.128,.104)),0,.011),np.maximum(1.490-z-.10*P[...,1],z-1.585+.35*np.clip(-P[...,1],0,.2)),.008); return smin(r_,nk,.016)
    part('eri',eri,(-.26,-.34,1.0),(.26,.2,1.66),'dark',['spine','chest','neck'],1300,.0040)
    part('bodyarm',lambda P:smax(arm(P,.004),along(P,sL,wL)*.54-.40,.005),(.1,-.14,1.1),(.60,.14,1.62),'skin',['chest','arm','fore'],1300,.0046,both=True,cull=lambda P:(P-sL)@dr<.13)
    def coil(P):
        t=along(P,eL,wL); d=arm(P); q=P-eL; an=np.arctan2(q@hz,q@hy); k=((t*11.0+an/(2*math.pi))%1)-.5; tw=.0012*np.sin(an*26+t*60)
        return np.maximum(np.hypot(d-.010,k*.0232)-.0128+tw,rng_(t,.17,1.0,.255))
    part('coil',coil,(.28,-.14,.92),(.76,.14,1.36),'rope',['fore'],2600,.0032,both=True)
    part('pants',lambda P:smax(smin(TB(P,.008),smin(*[smax(U(.04,leg(Q,.030),cone(Q,hL+A(.036,0,-.06),kL+A(.036,.004,-.02),.138,.132)),.010-Q[...,0],.03) for Q in(P,mir(P))],.012),.045),Zc(P,.385,1.06),.012),(-.40,-.32,.34),(.40,.32,1.1),'tobi',['hips','thighL','thighR','shinL','shinR'],4200,.0065,sim=.12,lr=.28,sm=26,cull=lambda P:P[:,2]>1.005)
    part('shinwrap',lambda P:smax(leg(P,.022),Zc(P,.10,.425),.006),(.0,-.15,.06),(.30,.17,.46),'wrap',['shin','foot'],900,both=True,cull=lambda P:P[:,2]>.368)
    # 横綱：3本よりの 太い綱。うしろで 1つ 輪に むすぶ
    def twist(a,b,u,R): f=np.arctan2(b,a); return np.hypot(a,b)-R*(.80+.20*np.abs(np.cos(1.5*f+u)))
    def tsuna(P):
        zc=1.030+.045*np.clip(P[...,1]/.24,-1,1); u=np.arctan2(P[...,1],P[...,0]); d=twist(TB(P,.034),P[...,2]-zc,u*11,.055)
        q=P-A(0,.330,1.225); a2=np.arctan2(q[...,2],q[...,0]); d=smin(d,twist(np.hypot(q[...,0],q[...,2]*.86)-.118,q[...,1],a2*7,.041),.006)
        d=smin(d,ell(P,(0,.318,1.085),(.075,.062,.066))+.004*np.sin(P[...,0]*120+P[...,2]*60),.01)
        for sg in(-1,1):
            c0,c1=A(sg*.03,.33,1.07),A(sg*.165,.335,.80); e=c1-c0; t=np.clip(((P-c0)@e)/(e@e),0,1); v=P-c0-t[...,None]*e; d=np.minimum(d,twist(v[...,0]*.855+sg*v[...,2]*.522,v[...,1],t*13,.036-.010*t)+np.maximum(np.abs((P-c0)@e/(e@e)-.5)-.5,0)*.3)
        return d
    part('tsuna',tsuna,(-.40,-.40,.74),(.40,.46,1.42),'asa',['hips'],6500,.0050)
    # 肩：かわらを 3まい 重ねて、まるい 軒がわらで とめる
    def pauld(P):
        n=A(.50,0,.866); c=sL+A(.012,0,.006); d=9.0
        for i in range(3):
            ci=c+dr*(.052*i); e=ell(P,ci,(.158-.010*i,.168-.010*i,.150-.008*i)); w=np.abs(P[...,1]); rd=.010*np.abs(np.cos(np.clip(P[...,1]/.044,-4,4)*math.pi/2)); d=np.minimum(d,smax(np.abs(e-.006*(2-i)-rd)-.0085,np.maximum(np.abs((P-ci)@dr-.018)-.043,-((P-ci)@hz)+.0),.006))
        n=A(.18,-.97,.16); n=n/np.linalg.norm(n); c2=c+A(.034,-.176,-.024); q=P-c2; h=q@n; rr=ln(q-h[...,None]*n); e1=np.cross(n,A(0,0,1.)); e1=e1/np.linalg.norm(e1); e2_=np.cross(n,e1); dsc=np.maximum(rr-.070,np.abs(h+.006)-.022)-.004; dsc=np.maximum(dsc,-np.maximum(rr-.058,.0135-h)); 
        for k in range(3):
            t=k*2.094; cc=c2+(e1*math.cos(t)+e2_*math.sin(t))*.025+n*.013; dsc=smin(dsc,ell(P,cc,(.0165,.0165,.0145)),.004); t2=t+.95; cc2=c2+(e1*math.cos(t2)+e2_*math.sin(t2))*.040+n*.012; dsc=smin(dsc,cone(P,cc,cc2,.010,.0035),.003)
        return smin(d,dsc,.008)
    part('pauldron',pauld,(.06,-.27,1.22),(.52,.22,1.74),'kawara',['arm'],3400,.0042,both=True)
    part('beads',lambda P:np.min(np.stack([ell(P,(.150*math.cos(t),-.035+.175*math.sin(t),1.470-.115*max(0,-math.sin(t))**1.3),(.0235,.0235,.0235)) for t in np.linspace(math.pi*1.0,math.pi*2.0,13)]),0),(-.2,-.26,1.32),(.2,.02,1.52),'woodmask',['chest'],1700,.0034)
    part('hood',lambda P:smax(U(.04,ell(P,(0,.030,1.725),(.108,.128,.125)),cone(P,(0,.022,1.50),(0,.015,1.62),.098,.090)),Zc(P,1.50,1.9),.01)+.004*nz(P*A(1,1,2.2),44,3),(-.16,-.16,1.46),(.16,.2,1.9),'dark',['head','neck'],1200,.0046)
    # 鬼瓦：つり上がった まゆ・金の目・ひろい鼻・きば・うずの 髪・みじかい 角
    def oni(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); x,y,z=a[...,0],a[...,1],a[...,2]
        h=U(.04,ell(P,(0,.020,1.742),(.128,.148,.138)),ell(P,(0,-.048,1.652),(.104,.094,.074)))
        h=smin(h,ell(a,(.074,-.108,1.698),(.034,.030,.027)),.020)
        h=smin(h,ell(P,(0,-.158,1.712),(.027,.030,.024)),.016); h=smin(h,ell(a,(.026,-.150,1.703),(.018,.020,.015)),.010)
        h=smax(h,-ell(a,(.047,-.150,1.749),(.030,.034,.017),rotm('Y',-14)),.006)
        h=smin(h,cone(a,(.010,-.158,1.758),(.060,-.142,1.785),.0165,.0170),.010); h=smin(h,cone(a,(.060,-.142,1.785),(.112,-.082,1.835),.0170,.0060),.010)
        h=smin(h,cone(P,(0,-.146,1.79),(0,-.120,1.86),.011,.006),.012)
        mz=1.650+.35*x*x*10; mo=np.maximum(np.maximum(np.abs(z-mz)-.0155+.10*np.clip(x-.045,0,1),x-.070),y+.085); h=smax(h,-mo,.005)
        lip=np.maximum(np.abs(np.hypot(np.maximum(np.abs(z-mz)-.012,0),np.maximum(x-.058,0))-.012)-.006,np.abs(ell(P,(0,-.048,1.652),(.104,.094,.074)))-.010); h=smin(h,np.maximum(lip,y+.09),.006)
        inn=ell(P,(0,.020,1.735),(.116,.134,.128)); h=np.maximum(h,-np.maximum(inn,y+.02)) if False else h
        for i,(cx,cy,cz,rr) in enumerate(((.040,-.112,1.868,.030),(.088,-.070,1.862,.030),(.118,-.030,1.815,.031),(.130,-.020,1.752,.030),(.124,-.028,1.690,.028),(.104,-.050,1.632,.026),(.030,-.050,1.892,.030),(.080,.0,1.874,.032),(.120,.040,1.800,.032),(.128,.050,1.730,.031),(.035,.030,1.886,.032),(.090,.075,1.840,.033),(.110,.095,1.765,.033),(.045,.115,1.850,.034),(.075,.135,1.780,.034),(.0,.158,1.79,.034),(.045,.160,1.715,.033),(.100,.105,1.690,.032),(.0,.165,1.655,.030))):
            c=A(cx,cy,cz); m_=ln(a-c)<rr+.03
            if m_.any():
                q=a[m_]-c; n=c-A(0,.02,1.74); n=n/np.linalg.norm(n); e1=np.cross(n,A(0,0,1.)); e1/=np.linalg.norm(e1); e2=np.cross(n,e1); u=q@e1; v=q@e2; rr2=np.hypot(u,v); w_=q@n; sp=np.sin(rr2/rr*8.0-np.arctan2(v,u)); e=(np.sqrt(rr2**2+(w_*1.55)**2)-rr*1.12)*.8+.0036*sp*np.clip(rr2/.007,0,1); h[m_]=smin(h[m_],e,.007)
        for i in range(4):
            tx=.0085+.0165*i; h=np.minimum(h,box(a,(tx,-.128+.9*tx*tx*6,1.6625+.35*tx*tx*10),(.0072,.007,.0062),.003)); h=np.minimum(h,box(a,(tx,-.126+.9*tx*tx*6,1.6385+.35*tx*tx*10),(.0070,.007,.0060),.003))
        h=np.minimum(h,cone(a,(.046,-.128,1.636),(.050,-.150,1.690),.0088,.0014)); h=np.minimum(h,cone(a,(.030,-.134,1.668),(.031,-.146,1.634),.0072,.0014))
        hn=smin(cone(a,(.060,-.050,1.862),(.098,-.078,1.930),.031,.022),cone(a,(.098,-.078,1.930),(.094,-.108,2.005),.022,.0030),.018); h=smin(h,hn,.008)
        return h+.0010*nz(P,70)
    part('mask',oni,(-.19,-.22,1.55),(.19,.22,2.04),'kawara',['head'],6500,.0031)
    part('eyes',lambda P:ell(P*A(1,1,1) if False else np.concatenate([np.abs(P[...,:1]),P[...,1:]],-1),(.047,-.122,1.7485),(.0215,.0200,.0170)),(-.08,-.16,1.72),(.08,-.09,1.78),'gold',['head'],420,.0024)
    part('nose',lambda P:ell(np.concatenate([np.abs(P[...,:1]),P[...,1:]],-1),(.044,-.1405,1.7470),(.0068,.0060,.0068)),(-.06,-.155,1.73),(.06,-.13,1.76),'black',['head'],160,.0016)
if WHO=='tsuzumi':
    # 拍子の獅子舞：朱塗りの 獅子頭、紺の はっぴ、腹の前に つった 締太鼓、両手に 太い ばち
    part('shirt',lambda P:smax(torso(P,.006),Zc(P,1.0,1.55),.01)+.0022*np.sin(P[...,2]*300+P[...,0]*26),(-.27,-.2,.96),(.27,.22,1.58),'ivory',['spine','chest'],1300,.0052,cull=lambda P:(P[:,1]>-.02)|(np.abs(P[:,0])>.062+.10*np.clip(1.42-P[:,2],0,.40)))
    part('bodyarm',lambda P:smax(arm(P,.003),along(P,sL,wL)*.54-.46,.005),(.1,-.14,1.05),(.62,.14,1.62),'skin',['chest','arm','fore'],1200,.0046,both=True,cull=lambda P:(P-sL)@dr<.10)
    part('pants',lambda P:smax(U(.05,torso(P,.010),leg(P,.011+.0),leg(mir(P),.011)),Zc(P,.16,1.06),.01)+.0025*np.sin(P[...,2]*90+4*np.sin(P[...,0]*18))*np.exp(-((P[...,2]-.50)/.10)**2),(-.3,-.22,.12),(.3,.24,1.1),'momo',['hips','thighL','thighR','shinL','shinR'],3400,.0058,sim=.07)
    HB=['hips','spine','chest','armL','armR','thighL','thighR']
    def hbody(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); fo=.010*np.sin(np.arctan2(P[...,1],P[...,0])*13)*np.clip(1.06-P[...,2],0,.4)*2.4
        d=U(.06,torso(P,.030),cone(a,(.075,.02,1.06),(.105,.03,.80),.150,.186))+fo
        return smin(d,np.maximum(cone(a,sL-dr*.03,sL+dr*.26,.098,.122),(a-sL)@dr-.225),.04)
    hedge=lambda P:.040+.10*np.clip(1.42-P[...,2],0,.40)
    def happi(P):
        d=hbody(P); sh=smax(shell(d,0,.0058),np.maximum(np.maximum(.800-P[...,2],P[...,2]-1.580),.080-np.hypot(P[...,0],(P[...,1]-.015)*1.1)),.006); a=np.abs(P[...,0]); c=(np.stack([a,P[...,1],P[...,2]],-1)-sL)@dr; ad=ln(np.stack([a,P[...,1],P[...,2]],-1)-sL-dr*c[...,None]); sh=np.maximum(sh,np.minimum(c-.215,.17-ad))
        return smax(sh,-np.maximum(a-hedge(P),P[...,1]+.02),.004)
    part('happi',happi,(-.46,-.34,.76),(.46,.36,1.64),'happi',HB,6500,.0050,sm=6,twin=hbody)
    def heri(P):
        x,y,z=P[...,0],P[...,1],P[...,2]; d=hbody(P)-.002; e=np.abs(x)-hedge(P)-.012; inn=.078-np.hypot(x,(y-.015)*1.1)
        fr=np.maximum(smax(np.abs(d)-.0095,np.abs(e)-.0230,.006),np.maximum(.796-z,np.maximum(z-1.590,y-.03))); nk=np.maximum(smax(np.abs(d)-.0095,1.530-z,.006),np.maximum(np.maximum(z-1.590,np.hypot(x,y-.015)-.122),np.where(y<0,hedge(P)-.012-np.abs(x),-1.))); return np.maximum(smin(fr,nk,.008),inn)
    part('heri',heri,(-.26,-.34,.77),(.26,.20,1.60),'black2',HB,2000,.0042)
    part('obi',lambda P:np.minimum(smax(shell(hbody(P),.010,.006),np.abs(P[...,2]-1.035-.03*P[...,1])-.030,.004)+.0016*np.sin(P[...,2]*400),np.minimum(ell(P,(.0,.205,1.045),(.050,.032,.036)),np.minimum(cone(P,(.02,.215,1.03),(.085,.250,.80),.018,.026),cone(P,(-.02,.215,1.03),(-.070,.262,.76),.018,.026)))),(-.30,-.28,.72),(.30,.31,1.12),'crimson',['hips','spine'],1900,.0044,cull=lambda P:(P[:,1]>.175)&(P[:,2]<1.005))
    part('kote',lambda P:np.maximum(arm(P,.012)+.0016*np.sin(along(P,eL,wL)*150),np.maximum(.10-along(P,eL,wL),along(P,eL,wL)-1.04)*.255),(.32,-.12,.96),(.68,.12,1.28),'wrap',['fore'],900,.0040,both=True)
    # 締太鼓：横に ねかせて 腹の前へ。両がわの 皮を 朱の ひもで しめあげる
    DC=A(.0,-.262,1.165)
    def dloc(P): q=P-DC; return q[...,0],np.hypot(q[...,1],q[...,2]),np.arctan2(q[...,2],q[...,1])
    def dbody(P): u,rr,an=dloc(P); R=.098+.010*np.cos(np.clip(u/.125,-1,1)*math.pi/2); return np.maximum(rr-R,np.abs(u)-.118)
    part('drum',dbody,(-.14,-.40,1.04),(.14,-.13,1.30),'akaur',['spine'],900,.0040)
    part('skin2',lambda P:(lambda u,rr,an:np.minimum(np.maximum(rr-.106,np.abs(np.abs(u)-.122)-.0055),np.hypot(rr-.114,np.abs(u)-.121)-.0105))(*dloc(P)),(-.15,-.41,1.02),(.15,-.12,1.31),'kawa',['spine'],1300,.0034)
    def cords(P):
        u,rr,an=dloc(P); k=an/(2*math.pi)*14; w=np.abs((k+np.abs(u)*0+.5*((u/.236)+.5))%1-.5); w2=np.abs((k-.5*((u/.236)+.5))%1-.5); R=.108+.010*np.cos(np.clip(u/.125,-1,1)*math.pi/2); wd=2*math.pi*R/14; d=np.minimum(np.hypot(w*wd,rr-R),np.hypot(w2*wd,rr-R))-.0048; d=np.maximum(d,np.abs(u)-.120)
        return np.minimum(d,np.hypot(np.maximum(np.abs(u)-.012,0),rr-R-.004)-.0058)
    part('cords',cords,(-.14,-.41,1.02),(.14,-.12,1.31),'crimson',['spine'],2400,.0032)
    part('strap',lambda P:np.maximum(np.minimum(np.abs(np.hypot(hbody(P)-.014,np.maximum(np.abs(P[...,0]*.80+(P[...,2]-1.335)*.55)-.012,0)))-.0055,1),np.maximum(1.18-P[...,2],P[...,2]-1.60)),(-.26,-.30,1.16),(.26,.24,1.62),'crimson',['chest','spine'],900,.0038)
    part('neck',lambda P:smax(U(.04,ell(P,(0,.030,1.70),(.092,.105,.115)),cone(P,(0,.02,1.48),(0,.02,1.62),.070,.074)),Zc(P,1.49,1.8),.01),(-.14,-.14,1.46),(.14,.18,1.86),'black2',['head','neck'],700,.0050)
    # 獅子頭：ひらたく 大きい 鼻づら、むき出しの 金の歯、上あごと 下あごの すき間、うずの まゆ
    def ab(P): a=P.copy(); a[...,0]=np.abs(a[...,0]); return a
    def lionU(P):
        a=ab(P); x,y,z=a[...,0],a[...,1],a[...,2]
        h=U(.045,ell(P,(0,.030,1.800),(.142,.162,.112)),box(P,(0,-.095,1.752),(.108,.110,.034),.030)); h=smin(h,ell(a,(.085,-.02,1.775),(.072,.110,.060)),.03)
        h=smin(h,cone(a,(.018,-.150,1.832),(.070,-.140,1.872),.020,.026),.012); h=smin(h,cone(a,(.070,-.140,1.872),(.128,-.075,1.880),.026,.030),.012)
        c=A(.128,-.062,1.880); q=a-c; rr=np.hypot(q[...,1]*.9+q[...,0]*.3,q[...,2]); sp=ell(a,c,(.040,.046,.044))+.0050*np.sin(rr*260-np.arctan2(q[...,2],q[...,1])); h=smin(h,sp,.008)
        h=smin(h,cone(P,(0,-.120,1.850),(0,-.205,1.800),.022,.026),.02); h=smin(h,ell(a,(.036,-.216,1.788),(.034,.030,.027)),.012); h=smax(h,-ell(a,(.040,-.246,1.782),(.0155,.016,.0115)),.004)
        h=smax(h,-ell(a,(.064,-.152,1.815),(.034,.030,.031)),.006)
        lip=box(P,(0,-.100,1.722),(.124,.128,.013),.012)+.35*np.clip(-(y+.10),0,.2)*0; h=smin(h,lip+.0030*np.sin(x*60),.012); h=smin(h,ell(a,(.112,-.06,1.742),(.030,.075,.024)),.015)
        h=smax(h,-box(P,(0,-.080,1.690),(.100,.125,.026),.01),.004); return smax(h,1.700-z-.5*np.clip(y-.03,0,.2),.006)+.0010*nz(P,60)
    part('mask',lionU,(-.20,-.28,1.66),(.20,.22,1.96),'akaur',['head'],5200,.0031)
    def jaw(P):
        a=ab(P); h=U(.03,box(P,(0,-.080,1.606),(.098,.118,.020),.018),ell(P,(0,.02,1.62),(.104,.095,.045)),ell(P,(0,-.175,1.596),(.060,.030,.030))); h=smin(h,box(P,(0,-.085,1.628),(.108,.124,.009),.009),.008); return smax(h,-box(P,(0,-.080,1.648),(.082,.100,.026),.01),.004)
    part('resp',jaw,(-.15,-.24,1.54),(.15,.13,1.67),'akaur',['head'],1700,.0033)
    def teeth(P):
        a=ab(P); d=1e9
        for i in range(5):
            tx=.0115+.0215*i; ty=-.206+.0; w=.0095
            d=np.minimum(d,box(a,(tx,ty,1.698),(w,.010,.0155),.004)); d=np.minimum(d,box(a,(tx,ty+.004,1.6480),(w,.010,.0130),.004))
        for i in range(5): ty=-.176+.026*i; d=np.minimum(d,box(a,(.106,ty,1.698),(.010,.0112,.0145),.004)); d=np.minimum(d,box(a,(.094,ty,1.6480),(.010,.0112,.0125),.004))
        return np.minimum(d,np.minimum(cone(a,(.100,-.204,1.705),(.103,-.212,1.660),.0135,.004),cone(a,(.088,-.200,1.645),(.090,-.206,1.684),.0125,.004)))
    part('fang',teeth,(-.13,-.23,1.62),(.13,-.04,1.72),'gold',['head'],2300,.0026)
    part('trim',lambda P:np.minimum(np.maximum(np.abs(box(P,(0,-.100,1.722),(.126,.130,.013),.012))-.0028,np.abs(P[...,2]-1.722)-.0042),np.minimum(np.maximum(np.abs(ell(ab(P),(.036,-.216,1.788),(.034,.030,.027))-.002)-.003,np.abs(ell(ab(P),(.040,-.246,1.782),(.024,.026,.019)))-.004),np.maximum(np.abs(np.hypot(ell(ab(P),(.064,-.152,1.815),(.036,.034,.033)),0))-.0045,np.abs(lionU(P))-.0045))),(-.16,-.27,1.70),(.16,.06,1.87),'gold',['head'],1600,.0028)
    part('eyes',lambda P:ell(ab(P),(.064,-.150,1.815),(.0275,.0265,.0275)),(-.1,-.19,1.78),(.1,-.11,1.85),'gold',['head'],500,.0026)
    part('nose',lambda P:ell(ab(P),(.061,-.1745,1.812),(.0115,.0065,.0125)),(-.08,-.19,1.79),(.08,-.16,1.83),'black',['head'],200,.0018)
    def ears(P):
        a=ab(P); R=rotm('Y',-28); c=A(.178,.010,1.872); d=ell(a,c,(.066,.020,.034),R); return smin(smax(d,-ell(a,c+A(.006,-.020,.002),(.050,.018,.022),R),.004),ell(a,(.128,.012,1.850),(.026,.024,.024)),.012)
    part('goggle',ears,(-.27,-.05,1.80),(.27,.06,1.95),'akaur',['head'],1200,.0032)
    part('kanzashi',lambda P:smin(cone(P,(0,-.030,1.895),(0,-.040,1.945),.024,.017),cone(P,(0,-.040,1.945),(0,-.018,1.998),.017,.003),.01)+.0018*np.sin(P[...,2]*330),(-.05,-.09,1.87),(.05,.04,2.02),'gold',['head'],400,.0026)
    # たてがみ：白い 馬の毛を 頭の てっぺんから 肩へ
    hr=np.random.RandomState(8); TW=[]
    for i in range(480):
        an=hr.uniform(-2.0,2.0); up=hr.uniform(0,1)**.8; p=A(math.sin(an)*(.122-.06*up),.045+math.cos(an)*(.132-.05*up),1.790+.112*up); an2=an+hr.uniform(-.25,.25); out=A(math.sin(an2),math.cos(an2)+.25,0); out=out/ln(out); l=hr.uniform(.30,.52); pts=[p]; ph=hr.uniform(0,6.28); fl=hr.uniform(.75,1.15)
        for k,(o,z) in enumerate(((.052,.030),(.045,-.045),(.030,-.15),(.012,-.24),(.006,-.28),(.016,-.26))): p=p+out*o*fl+A(.0055*math.sin(ph+k*1.3),.004*math.sin(ph*2+k),z*l); pts.append(p)
        w=hr.uniform(.0036,.0062); TW.append((pts,[w*.8,w,w,w,w*.85,w*.55,.0008]))
    def mane(P):
        sh=P.shape[:-1]; Q=P.reshape(-1,3); d=smax(ell(Q,(0,.052,1.805),(.140,.150,.108)),-(Q[:,1]-.015-.5*np.clip(1.86-Q[:,2],0,.2)*0),.01)
        for pts,w in TW:
            k=np.stack(pts); m=((Q>k.min(0)-.024)&(Q<k.max(0)+.024)).all(-1)
            if not m.any(): continue
            q=Q[m]; e=cone(q,pts[0],pts[1],w[0],w[1])
            for j in range(1,6): e=np.minimum(e,cone(q,pts[j],pts[j+1],w[j],w[j+1]))
            d[m]=smin(d[m],e,.0022)
        return d.reshape(sh)
    part('mane',mane,(-.36,-.14,1.32),(.36,.42,1.98),'hairw',['head'],9000,.0030)
    # 左手の ばち（右手は 武器として べつに 動く）
    GL=H(.062,0,-.026); SD=hx*.70+hy*.71; SD=SD/np.linalg.norm(SD); e1=np.cross(SD,A(0,0,1.)); e1=e1/np.linalg.norm(e1); e2_=np.cross(SD,e1)
    bq=lambda P:np.stack([(P-GL)@e1,(P-GL)@e2_,(P-GL)@SD],-1); BA=np.stack([GL-SD*.10,GL+SD*.37])
    part('bachi2',lambda P:bachi(bq(P)),BA.min(0)-.03,BA.max(0)+.03,'hinoki',['handL'],500,.0028)
    part('grip2',lambda P:np.maximum(bachi(bq(P))-.0022,np.maximum(-.062-bq(P)[...,2],bq(P)[...,2]-.070)),GL-.09,GL+.09,'crimson',['handL'],300,.0028)
if WHO=='touma':
    # 狐面の灯籠守：白い狐面、生なりの 袖なし羽織、藍の 小袖、短い袴、毛の えり巻き、腰に しめ縄と 小さな提灯
    def tcov(P):   # 羽織の 下に かくれる所（前の あき と 袖ぐりの まわりだけ のこす）
        q=np.stack([np.abs(P[:,0]),P[:,1],P[:,2]],-1); c=(q-sL)@dr; ad=ln(q-sL-dr*c[:,None])
        side=(q[:,0]>.050+.13*np.clip(1.42-P[:,2],0,.45)+.014)|(P[:,1]>.0)
        return side&(P[:,2]<1.50)&~((c>.058)&(ad<.120))&(q[:,0]<.27)
    part('shirt',lambda P:smax(U(.05,torso(P,.012),*[U(.04,arm(Q,.014),cone(Q,sL+dr*.12,eL+dr*.03,.066,.078)) for Q in(P,mir(P))]),np.maximum(Zc(P,.92,1.535),np.maximum(along(P,eL,wL)-.24,along(mir(P),eL,wL)-.24)*.25),.01),(-.5,-.2,.86),(.5,.22,1.6),'ai',['hips','spine','chest','armL','armR','foreL','foreR'],4000,.006,sim=.08,cull=tcov)
    part('kote',lambda P:np.maximum(arm(P,.011)+.0017*np.sin(along(P,eL,wL)*165),np.maximum(.16-along(P,eL,wL),along(P,eL,wL)-1.05)*.255),(.32,-.12,.96),(.68,.12,1.28),'wrap',['fore'],1000,.0038,both=True)
    part('pants',lambda P:smax(U(.05,torso(P,.014),*[U(.04,leg(Q,.018),cone(Q,hL+A(.016,0,-.05),kL+A(.026,.008,-.10),.102,.128)) for Q in(P,mir(P))]),Zc(P,.36,1.06),.012),(-.34,-.26,.30),(.34,.28,1.1),'tetsu',['hips','thighL','thighR','shinL','shinR'],4200,.006,sim=.13,lr=.6,sm=8)
    part('shinwrap',lambda P:smax(leg(P,.013),Zc(P,.12,.47),.006)+.0016*np.sin(P[...,2]*150+P[...,0]*30),(.0,-.12,.08),(.24,.14,.50),'wrap',['shin'],900,both=True,cull=lambda P:P[:,2]>.40)
    HB=['hips','spine','chest','armL','armR','foreL','foreR','thighL','thighR']   # 下の着物と 同じ 骨
    def hbody(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); fo=.011*np.sin(np.arctan2(P[...,1],P[...,0])*11)*np.clip(1.06-P[...,2],0,.4)*2.6
        return U(.06,torso(P,.036),cone(a,(.080,.02,1.06),(.112,.03,.80),.150,.190),cone(a,(.10,.02,1.44),(.212,.014,1.446),.070,.093))+fo
    hedge=lambda P:.050+.13*np.clip(1.42-P[...,2],0,.45)
    def vest(P):
        d=hbody(P); a=np.abs(P[...,0]); z=P[...,2]; q=np.stack([a,P[...,1],z],-1); hem=.775+.055*np.clip(-P[...,1]*4,-1,1)
        sh=smax(shell(d,0,.0062),np.maximum(np.maximum(hem-z,z-1.585),.083-np.hypot(P[...,0],(P[...,1]-.015)*1.1)),.006)
        c=(q-sL)@dr; ad=ln(q-sL-dr*c[...,None]); sh=np.maximum(sh,np.minimum(c-.062,.104-ad))   # 袖ぐり
        return smax(sh,-np.maximum(a-hedge(P),P[...,1]+.02),.004)
    part('happi',vest,(-.34,-.34,.72),(.34,.36,1.64),'shiro',HB,6000,.0050,sm=6,twin=hbody)
    def heri(P):
        x,y,z=P[...,0],P[...,1],P[...,2]; d=hbody(P)-.002; e=np.abs(x)-hedge(P)-.013; inn=.081-np.hypot(x,(y-.015)*1.1)
        fr=np.maximum(smax(np.abs(d)-.0098,np.abs(e)-.0200,.006),np.maximum(.800-z,np.maximum(z-1.530,y-.03))); return np.maximum(fr,inn)
    part('heri',heri,(-.28,-.34,.77),(.28,.20,1.60),'ai',HB,1900,.0042,sm=6,twin=hbody)
    # 腰：しめ縄の 帯・紙垂（しで）・小さな 提灯（灯）
    part('tsuna',lambda P:(lambda d,z,an:np.hypot(d,z)-.0215*(.80+.20*np.abs(np.cos(1.5*np.arctan2(z,d)+an*13))))(hbody(P)-.016+.030*np.clip((-P[...,1]-.05)*12,0,1)*np.clip((.17-np.abs(P[...,0]))*14,0,1),P[...,2]-1.040-.03*P[...,1],np.arctan2(P[...,1],P[...,0])),(-.30,-.28,.96),(.30,.28,1.12),'asa',['hips','spine'],2600,.0040)
    def shide(P):
        d=1e9
        for x0 in(-.085,.0,.085):
            for k in range(4): d=np.minimum(d,np.maximum(np.abs(P[...,1]+.222+.012*k+.10*(x0/.085)**2*-.32)-.0032,np.maximum(np.abs(P[...,0]-x0-(.010 if k%2 else -.010))-.0165,np.abs(P[...,2]-.985+.040*k+.35*(P[...,0]-x0))-.0215)))
        return d
    part('shide',shide,(-.12,-.29,.80),(.12,-.15,1.02),'kami',['hips'],900,.0030)
    LC=A(-.305,-.060,.885)
    part('minilamp',lambda P:ell(P,LC,(.048,.048,.060))+.0022*np.sin(P[...,2]*420),LC-.08,LC+.08,'akari',['hips'],700,.0028)
    part('minicap',lambda P:np.minimum(np.minimum(np.maximum(np.hypot(P[...,0]-LC[0],P[...,1]-LC[1])-.030,np.abs(np.abs(P[...,2]-LC[2])-.057)-.007),cone(P,LC+A(0,0,.06),A(-.250,-.045,1.03),.0036,.0036)),cone(P,LC-A(0,0,.06),LC-A(0,0,.125),.0075,.0105)),LC-A(.06,.06,.14),A(-.21,.06,1.05),'black2',['hips'],500,.0026)
    # 毛の えり巻き（首から 右肩の後ろへ）と 狐の しっぽ
    hr=np.random.RandomState(12)
    def tufts(P,base,TW,k=.004):
        sh=P.shape[:-1]; Q=P.reshape(-1,3); d=base(Q)
        for pts,w in TW:
            kk=np.stack(pts); m=((Q>kk.min(0)-.022)&(Q<kk.max(0)+.022)).all(-1)
            if not m.any(): continue
            q=Q[m]; e=cone(q,pts[0],pts[1],w[0],w[1])
            for j in range(1,len(pts)-1): e=np.minimum(e,cone(q,pts[j],pts[j+1],w[j],w[j+1]))
            d[m]=smin(d[m],e,k)
        return d.reshape(sh)
    EC=lambda t:A(.112*math.sin(t),.020-.100*math.cos(t),1.520+.016*math.cos(t)*-1)
    ET=[]
    for i in range(760):
        t=hr.uniform(0,6.283); u=hr.uniform(-.9,1.9); c=EC(t); o=A(math.sin(t),-math.cos(t),0); n=o*math.cos(u)+A(0,0,1)*math.sin(u); p=c+n*.034; l=hr.uniform(.035,.078); g=A(math.cos(t),math.sin(t),0)*hr.uniform(.2,.9)
        ET.append(([p,p+(n*.7+g*.5+A(0,0,-.25))*l*.5,p+(n*.75+g*.9+A(0,0,-.75))*l],[.0052,.0042,.0008]))
    part('eri',lambda P:tufts(P,lambda Q:np.hypot(np.hypot(Q[:,0]/1.12,(Q[:,1]-.020))-.100,(Q[:,2]-1.520-.16*(Q[:,1]-.02)))-.040,ET),(-.26,-.26,1.40),(.26,.26,1.64),'hairw',['chest'],7000,.0029)
    TP=[A(0,.115,1.000),A(0,.235,.945),A(.02,.375,.930),A(.045,.500,.985),A(.050,.585,1.090),A(.030,.615,1.205)]; TR=[.030,.062,.090,.098,.075,.022]
    def tcore(Q): 
        d=cone(Q,TP[0],TP[1],TR[0],TR[1])
        for j in range(1,5): d=smin(d,cone(Q,TP[j],TP[j+1],TR[j],TR[j+1]),.03)
        return d
    TT=[]
    for i in range(1500):
        t=hr.uniform(0,4.85); j=min(4,int(t)); f_=t-j; c=TP[j]*(1-f_)+TP[j+1]*f_; r=TR[j]*(1-f_)+TR[j+1]*f_; ax=TP[j+1]-TP[j]; ax=ax/ln(ax); q=A(*hr.normal(size=3)); q=q-ax*(q@ax); q=q/ln(q); l=hr.uniform(.05,.115); p=c+q*r*.84
        TT.append(([p,p+(q*.38+ax*.85)*l*.5,p+(q*.26+ax*1.45)*l],[.0062,.0050,.0008]))
    part('tail',lambda P:tufts(P,tcore,TT),(-.13,.08,.80),(.20,.76,1.36),'shippo',['hips'],9000,.0034)
    # 頭：頭巾の上に 狐面。長い 鼻づら、立った 耳、朱の くまどり
    part('hood',lambda P:smax(U(.04,ell(P,(0,.034,1.728),(.104,.122,.122)),cone(P,(0,.022,1.50),(0,.015,1.62),.090,.084)),Zc(P,1.50,1.9),.01)+.0035*nz(P*A(1,1,2.2),46,3),(-.16,-.16,1.46),(.16,.2,1.9),'ai',['head','neck'],1300,.0044)
    ab=lambda P:np.concatenate([np.abs(P[...,:1]),P[...,1:]],-1)
    def fox(P):
        a=ab(P); h=U(.035,ell(P,(0,-.010,1.745),(.106,.112,.104)),cone(P,(0,-.085,1.712),(0,-.202,1.684),.050,.0215)); h=smin(h,ell(a,(.066,-.058,1.690),(.036,.042,.032)),.03); h=smin(h,cone(a,(.022,-.100,1.768),(.074,-.074,1.794),.012,.010),.018); h=smin(h,cone(P,(0,-.105,1.755),(0,-.190,1.704),.016,.013),.02)
        r=smax(shell(h,0,.0048),P[...,1]+.012+.35*np.clip(1.70-P[...,2],0,.2),.008)
        r=smax(r,-ell(a,(.047,-.108,1.752),(.0265,.040,.0082),rotm('Y',-24)),.003); r=smax(r,-np.maximum(np.abs(P[...,2]-1.669-.12*a[...,0])-.0016,np.maximum(P[...,1]+.115,a[...,0]-.030)),.002)
        er=cone(a,(.070,.000,1.812),(.108,.004,1.965),.043,.0045); er=np.maximum(er,np.abs(a[...,1]+.004+.35*np.clip(a[...,2]-1.86,0,.2)*0)-.021); er=smax(er,-cone(a,(.073,-.030,1.838),(.103,-.018,1.935),.026,.003),.004); return smin(r,er,.012)+.0006*nz(P,55)
    part('mask',fox,(-.16,-.25,1.60),(.16,.06,1.99),'kitsune',['head'],6500,.0029)
    part('eyes',lambda P:ell(ab(P),(.047,-.088,1.752),(.024,.012,.010),rotm('Y',-24)),(-.09,-.12,1.72),(.09,-.06,1.79),'gold',['head'],300,.0022)
    part('tie',lambda P:np.minimum(np.maximum(np.abs(ell(P,(0,.030,1.735),(.110,.128,.124)))-.0045,np.maximum(np.abs(P[...,2]-1.752+.05*P[...,1])-.0085,-P[...,1]-.0)),np.minimum(ell(P,(0,.160,1.745),(.024,.015,.018)),np.minimum(cone(P,(.006,.162,1.740),(.052,.196,1.590),.0060,.0075),cone(P,(-.006,.162,1.740),(-.040,.205,1.560),.0060,.0075)))),(-.13,-.02,1.54),(.13,.23,1.78),'crimson',['head'],900,.0028)
    part('nose',lambda P:np.minimum(ell(P,(0,-.2215,1.690),(.0125,.0085,.0095)),1e9),(-.03,-.24,1.67),(.03,-.20,1.71),'black',['head'],160,.0018)
if WHO=='yosuga':
    # 天蓋の縁結び：深い編み笠で 顔を かくす。墨染めの 着物・橙の 袈裟・腰と 左腕に まいた 鎖・背に 尺八
    def ringk(a,b,c,R=.0085,l=.0085,w=.0036): return np.hypot(np.hypot(np.maximum(np.abs(a)-l,0),b)-R,c)-w
    def chainf(s,b,c,sp=.0195):   # s＝鎖に そった 長さ、b・c＝まわり。輪を 交互に 90度 ひねる
        d=1e9
        for j in(0,1):
            a=s-(np.round((s/sp-j)/2)*2+j)*sp; d=np.minimum(d,ringk(a,*((b,c) if j else (c,b))))
        return d
    part('shirt',lambda P:smax(U(.05,torso(P,.016),*[U(.04,arm(Q,.016),cone(Q,sL+dr*.10,eL+dr*.10,.070,.098)) for Q in(P,mir(P))]),np.maximum(Zc(P,.92,1.535),np.maximum(along(P,eL,wL)-.42,along(mir(P),eL,wL)-.42)*.25),.01),(-.55,-.2,.86),(.55,.22,1.6),'sumi',['hips','spine','chest','armL','armR','foreL','foreR'],4600,.006,sim=.08)
    part('eri',lambda P:np.maximum(smax(np.abs(torso(P,.026))-.0055,np.abs(np.abs(P[...,0])-.012-.42*np.clip(P[...,2]-1.30,0,.3))-.019,.005),np.maximum(np.maximum(1.255-P[...,2],P[...,2]-1.535),P[...,1]-.0)),(-.2,-.24,1.08),(.2,.06,1.56),'kami',['chest','spine'],1100,.0036)
    part('kote',lambda P:np.maximum(arm(P,.011)+.0017*np.sin(along(P,eL,wL)*165),np.maximum(.22-along(P,eL,wL),along(P,eL,wL)-1.05)*.255),(.32,-.12,.96),(.68,.12,1.28),'wrap',['fore'],1000,.0038,both=True)
    part('pants',lambda P:smax(U(.05,torso(P,.014),*[U(.04,leg(Q,.018),cone(Q,hL+A(.014,0,-.05),kL+A(.020,.006,-.10),.098,.104)) for Q in(P,mir(P))]),Zc(P,.36,1.06),.012),(-.34,-.26,.30),(.34,.28,1.1),'dark',['hips','thighL','thighR','shinL','shinR'],4000,.006,sim=.12,lr=.6,sm=8)
    part('shinwrap',lambda P:smax(leg(P,.013),Zc(P,.11,.47),.006)+.0016*np.sin(P[...,2]*150+P[...,0]*30),(.0,-.12,.08),(.24,.14,.50),'wrap',['shin'],900,both=True,cull=lambda P:P[:,2]>.40)
    HB=['hips','spine','thighL','thighR']
    def skirt(P):
        # 着物の すそ：前で 打ち合わせ、ひざ上まで
        a=P.copy(); a[...,0]=np.abs(a[...,0]); an=np.arctan2(P[...,0],P[...,1]); fo=.010*np.sin(an*13)*np.clip(1.02-P[...,2],0,.4)*2.8
        return U(.06,torso(P,.030),cone(a,(.060,.010,1.04),(.105,.020,.72),.106,.176))+fo
    part('suso',lambda P:np.maximum(smax(np.abs(skirt(P))-.0060,Zc(P,.735+.05*np.clip(-P[...,1]*5,-1,1),1.075),.006),-np.maximum(np.abs(P[...,0]-.035)-.012-.34*np.clip(1.0-P[...,2],0,.4),P[...,1]+.05)),(-.32,-.32,.64),(.32,.32,1.12),'sumi',HB,3800,.0050,sm=6,twin=skirt,lr=.8)
    part('obi',lambda P:smax(torso(P,.046),Zc(P,1.03,1.135)+.0020*np.sin(P[...,2]*330),.012),(-.25,-.22,.99),(.25,.22,1.18),'nezu',['hips','spine'],1100)
    def waist(P):
        d=torso(P,.0560); an=np.arctan2(P[...,0],-P[...,1]); r=1e9; L=.0195*2*25
        for z0,tl in((1.060,.018),(1.098,-.020)): r=np.minimum(r,chainf(an/(2*math.pi)*L,P[...,2]-z0-tl*np.sin(an+.6),d))
        return np.maximum(r,.052-np.abs(P@A(.823,0,-.568)+.753))
    part('kusari',waist,(-.30,-.28,1.01),(.30,.28,1.15),'iron',['hips','spine'],6500,.0021)
    # 橙の 袈裟：左肩から 右腰へ ななめに かける 帯
    NK=A(.823,0,-.568); kd=lambda P:P@NK+.753
    ks=lambda P:U(.05,torso(P),cone(P,(.09,.035,1.47),(.13,.015,1.47),.062,.062),cone(P,(-.075,.004,1.0),(.075,.004,1.0),.112,.112))
    part('kesa',lambda P:plate(ks(P),.050+.004*np.sin(kd(P)*150),.0046,np.abs(kd(P))-.049,.0062,.006),(-.32,-.30,.86),(.32,.30,1.62),'daidai',['chest','spine','hips'],4200,.0044,sm=4)
    RC=A(.050,-.194,1.398)
    part('kan',lambda P:np.hypot(np.hypot(P[...,0]-RC[0],P[...,2]-RC[2])-.038,P[...,1]-RC[1]-.12*(P[...,2]-RC[2]))-.0088,RC-.06,RC+.06,'gold',['chest'],900,.0026)
    part('kanhimo',lambda P:np.minimum(cone(P,RC+A(.02,.002,.030),A(.105,-.135,1.480),.0085,.0085),np.minimum(cone(P,RC-A(.008,0,.036),A(.030,-.212,1.245),.0072,.0085),cone(P,RC-A(-.008,0,.036),A(.064,-.206,1.215),.0072,.0085)))+.0009*np.sin(P[...,2]*520),(-.02,-.26,1.18),(.15,-.10,1.52),'daidai',['chest'],700,.0028)
    # 左腕に まきつけた 鎖
    ux=A(0,1,0); uy=np.cross(dr,ux)
    def armc(P):
        q=P-eL; t=q@dr; a,b=q@ux,q@uy; rr=np.hypot(a,b); an=np.arctan2(b,a); R0=.066-.050*np.clip(t,0,.26); pt=.036; h=t-.045-an/(2*math.pi)*pt; k=np.clip(np.round(h/pt),0,4); return chainf((an/(2*math.pi)+k)*.0195*2*9,h-k*pt,rr-R0)
    part('udekusari',armc,(.32,-.12,.96),(.64,.12,1.28),'iron',['foreL'],7500,.0021)
    # 背に さした 尺八
    F0,F1=A(-.235,.175,.985),A(.075,.205,1.300); fd=(F1-F0)/ln(F1-F0)
    def shaku(P):
        t=(P-F0)@fd; d=cone(P,F0,F1,.0215,.0175)
        for z in(.06,.17,.29): d=smin(d,np.hypot(ln(P-F0-fd*t[...,None])-.0195,t-z)-.0036,.004)
        return d
    part('shakuhachi',shaku,(-.29,.12,.93),(.13,.26,1.34),'take',['spine'],900,.0034)
    # 天蓋：円い 深編み笠。前に 細い のぞき窓、ふちは 縄、あごの 下から 橙の ひも
    TX=rotm('X',5); hq=lambda P:(P-A(0,.004,1.588))@TX
    def bask(q):
        r=np.hypot(q[...,0],q[...,1]); z=q[...,2]; R=.158-.085*np.clip(z,0,.4)-.028*np.clip((z-.05)/.3,0,1)**2; k=.055
        a=r-R; b=z-.335-.10*np.clip(1-(r/.14)**2,0,1)*.45; return smax(a,b,k),a
    def tengai(P):
        q=hq(P); d,a=bask(q); an=np.arctan2(q[...,0],-q[...,1]); z=q[...,2]; r=np.hypot(q[...,0],q[...,1])
        wv=np.sin(an*30)*np.sign(np.sin(z*math.pi/.0125)); top=np.clip((z-.30)/.04,0,1); wt=np.sin(r*250)*np.sign(np.sin(an*18)); d=d-.0030*(wv*(1-top)+wt*top)-.0022*np.exp(-((z-.255)/.006)**2)-.0022*np.exp(-((z-.055)/.006)**2)
        h=smax(np.abs(d)-.0052,-z,.004); win=np.maximum(np.abs(z-.135)-.0230,np.abs(an)-.62); bars=np.minimum(np.abs(((an/.112+.5)%1)-.5)*.112*.15-.0032,1e9); win=np.maximum(win,-bars); win=np.maximum(win,q[...,1]+.02); return smax(h,-win,.0025)
    part('kasa',tengai,(-.19,-.20,1.56),(.19,.20,2.02),'amigasa',['head'],10000,.0026)
    def fuchi(P):
        q=hq(P); r=np.hypot(q[...,0],q[...,1]); an=np.arctan2(q[...,0],-q[...,1]); d=1e9
        for z0,R in((.004,.160),): ph=np.arctan2(q[...,2]-z0,r-R); d=np.minimum(d,np.hypot(r-R,q[...,2]-z0)-.0125-.0024*np.sin(ph*2+an*42))
        return d
    part('kasacord',fuchi,(-.20,-.20,1.55),(.20,.20,1.64),'daidai',['head'],2600,.0030)
    part('tie',lambda P:np.minimum.reduce([np.minimum(cone(P,(m*.150,-.045,1.60),(m*.150,-.085,1.515),.0062,.0068),np.maximum(cone(P,(m*.150,-.085,1.52),(m*.150,-.095,1.445),.0095,.0165)+.0018*np.sin(np.arctan2(P[...,1]+.09,P[...,0]-m*.150)*9),1.448-P[...,2])) for m in(1,-1)]),(-.20,-.11,1.32),(.20,-.02,1.62),'daidai',['head'],900,.0030)
    part('skull',lambda P:np.minimum(head(P,.004),cone(P,(0,.02,1.46),(0,.015,1.62),.066,.062)),(-.12,-.13,1.45),(.12,.15,1.86),'black',['head','neck'],700,.006)
if WHO=='lift':
    def planks(P):
        x=P[...,0]; n=9; w=2.9/n; i=np.clip(np.floor(x/w+n/2),0,n-1); cx=(i-n/2+.5)*w; sd=np.sin(i*12.9)*.5; q=np.stack([x-cx,P[...,1]-sd*.09,P[...,2]+.05-sd*.012],-1); return box(q,(0,0,0),(w/2-.009,1.12,.048),.012)+.004*nz(P*A(9,1,3),6)
    part('planks',planks,(-1.52,-1.25,-.13),(1.52,1.25,.03),'woodh',['hips'],3200,.012)
    part('beams',lambda P:np.minimum(box(P,(0,-.82,-.19),(1.52,.09,.095),.012),box(P,(0,.86,-.19),(1.52,.09,.095),.012))+.004*nz(P*A(1,9,9),5),(-1.6,-1.0,-.32),(1.6,1.0,-.06),'woodh',['hips'],1000,.011)
    part('bands',lambda P:np.minimum(np.minimum(box(P,(1.36,0,-.10),(.055,1.18,.20),.012),box(P,(-1.36,0,-.10),(.055,1.18,.20),.012)),1e9),(-1.5,-1.28,-.34),(1.5,1.28,.14),'iron',['hips'],700,.011)
if WHO=='tray':
    # 吊り台：鉄のわくに 厚板を はめた、はりの下を 横へ 走る 台（はば4.2）
    def planks(P):
        x=P[...,0]; n=11; w=3.72/n; i=np.clip(np.floor(x/w+n/2),0,n-1); cx=(i-n/2+.5)*w; sd=np.sin(i*12.9)*.5; q=np.stack([x-cx,P[...,1]-sd*.03,P[...,2]+.058-sd*.010],-1); return box(q,(0,0,0),(w/2-.009,.92,.048),.012)+.004*nz(P*A(9,1,3),6)
    part('planks',planks,(-1.95,-1.0,-.14),(1.95,1.0,.02),'woodh',['hips'],3600,.013)
    def frame(P):
        a=P.copy(); a[...,0]=np.abs(a[...,0]); a[...,1]=np.abs(a[...,1]); d=np.minimum(box(a,(1.98,0,-.13),(.115,1.10,.128),.014),box(a,(0,1.02,-.13),(2.09,.085,.128),.014))
        d=np.minimum(d,box(a,(0,.40,-.20),(2.0,.06,.09),.01)); d=np.minimum(d,box(a,(.70,0,-.22),(.07,1.0,.07),.01))
        for x in(.35,1.05,1.98): d=np.minimum(d,ell(a,(x,1.105,-.13),(.034,.022,.034)))
        for y in(.35,.80): d=np.minimum(d,ell(a,(2.095,y,-.13),(.022,.034,.034)))
        q=a-A(1.98,.86,.03); t=np.sqrt((np.hypot(q[...,1],q[...,2])-.075)**2+q[...,0]**2)-.024; return np.minimum(d,t)+.002*nz(P*7,4)
    part('frame',frame,(-2.16,-1.18,-.34),(2.16,1.18,.15),'iron',['hips'],3000,.0125)
if WHO=='flap':
    # はね床：ちょうつがいは x=0、外へ 3m。奥行きは 舞台と 同じ（-2.55〜3.9）
    def planks(P):
        x=P[...,0]; n=10; w=2.98/n; i=np.clip(np.floor(x/w),0,n-1); cx=(i+.5)*w; sd=np.sin(i*17.3+2); q=np.stack([x-cx,P[...,1]-.675-sd*.05,P[...,2]+.055-sd*.006],-1); return box(q,(0,0,0),(w/2-.008,3.22,.048),.012)+.0035*nz(P*A(9,.8,3),6)
    part('planks',planks,(-.05,-2.75,-.14),(3.05,4.05,.03),'woodh',['hips'],4200,.0145)
    part('beams',lambda P:np.minimum(np.minimum(box(P,(1.45,-1.95,-.25),(1.40,.11,.14),.015),box(P,(1.45,.9,-.25),(1.40,.11,.14),.015)),np.minimum(box(P,(1.45,3.5,-.25),(1.40,.11,.14),.015),box(P,(2.72,.70,-.215),(.085,2.95,.09),.012)))+.004*nz(P*A(1,7,7),5),(-.05,-2.6,-.45),(3.0,4.0,-.08),'woodh',['hips'],1500,.014)
    def iron(P):
        d=None
        for y in(-2.05,.9,3.45): k=np.minimum(box(P,(.42,y,.004),(.42,.075,.012),.006),box(P,(2.80,y,.004),(.20,.075,.012),.006)); d=k if d is None else np.minimum(d,k)
        for y in(-2.05,.9,3.45):
            d=np.minimum(d,np.maximum(np.hypot(P[...,0]-.0,P[...,2]+.02)-.045,np.abs(P[...,1]-y)-.17))
            for x in(.18,.42,.68,2.72,2.90): d=np.minimum(d,np.sqrt((P[...,0]-x)**2+(P[...,1]-y)**2+((P[...,2]-.012)*1.5)**2)-.024)
        d=np.minimum(d,box(P,(3.0,.675,-.055),(.018,3.24,.062),.006)); return d+.0015*nz(P*30,4)
    part('iron',iron,(-.1,-2.65,-.16),(3.06,4.0,.08),'iron',['hips'],2600,.0125)
if WHO=='bell':
    # 大鐘：底が z=1、高さ 2.35。たて・横の帯、上の だんの 突起、つく所の 花の座、龍の つり手
    BZ=np.array([0,.06,.16,.45,1.0,1.5,1.72,1.86,1.95,2.0]); BR=np.array([.965,.985,.955,.885,.835,.800,.745,.62,.42,.0])
    def bell(P):
        x,y,z=P[...,0],P[...,1],P[...,2]-1; rr=np.hypot(x,y); a=np.arctan2(y,x); R=np.interp(z,BZ,BR); d=(rr-R)*.88; d=np.maximum(d,-z); d=np.maximum(d,z-2.0)
        for zz,w,h in((.20,.022,.020),(.27,.010,.012),(.80,.014,.016),(.86,.026,.022),(.92,.014,.016),(1.40,.010,.013),(1.66,.018,.018)): d=smin(d,np.hypot((rr-R),(z-zz)*.7)-w-.004,.008)
        q=np.abs(((a+math.pi/4)%(math.pi/2))-math.pi/4)*rr; v=np.maximum(np.maximum(rr-R-.017,np.abs(np.minimum(q,np.abs(q-.05)))-.012),np.maximum(.24-z,z-1.62)); d=smin(d,v,.007)
        # 上の だんの 突起（1面 4×3）
        aa=(a%(math.pi/2))/(math.pi/2)*6; ia=np.clip(np.floor(aa),1,4); da=(aa-ia-.5)*(math.pi/2/6)*rr; iz=np.clip(np.floor((z-1.44)/.075),0,2); dz=z-1.44-.075*(iz+.5); d=smin(d,np.sqrt(da**2+dz**2+((rr-R-.018)*.8)**2)-.030,.006)
        # つく所
        for s_ in(-1,1):
            u=x; w=z-.86; k=np.hypot(u,w); th=np.arctan2(w,u); f=.135+.018*np.cos(th*8); d=smin(d,np.where(y*s_>0,np.maximum(k-f,np.abs(rr-R-.004)-.026),9),.008)
        inn=np.maximum(rr-(R-.10),z-1.82); d=np.maximum(d,-inn); return d+.0035*nz(P,7)
    part('bell',bell,(-1.06,-1.06,.96),(1.06,1.06,3.04),'bronze',['hips'],9000,.0125)
    part('ryuzu',lambda P:np.minimum(np.minimum(np.maximum(np.abs(np.hypot(P[...,0]*.8,P[...,2]-3.06)-.21)-.055,np.abs(P[...,1])-.075+.02*np.sin(P[...,0]*22)),ell(P,(.27,0,3.04),(.10,.09,.085))),ell(P,(-.27,0,3.04),(.10,.09,.085)))+.006*np.sin(P[...,0]*48)*np.sin(P[...,2]*48),(-.46,-.2,2.92),(.46,.2,3.42),'bronze',['hips'],1400,.0095)
# 武器（右手の にぎりに そわせる：骨 weapon は +Z 方向へのびる）
GR=H(.062,0,-.026)*A(-1,1,1)
WPN={'shigure':'blade','kurogane':'hammer','misaki':'mori','amane':'kasa','tsuzumi':'bachi','touma':'touro','yosuga':'kama'}.get(WHO)
def wp(P): return P-A(1.2,0,0) # 作るときは 横に はなして置く
if WPN=='blade':
    curve=lambda z:.055*(np.clip(z,0,2)/1.05)**2
    def bl(P): q=wp(P); z=q[...,2]; y=q[...,1]-curve(z); w=.0165-.004*np.clip(z,0,1); d=(np.abs(q[...,0])*.95+np.maximum(-y,0)*.13+np.maximum(y,0)*.32-.0030*1.0); d=np.maximum(d*.9,np.abs(y)-w); return np.maximum(np.maximum(d,.11-z),(z-1.06)-(y)*1.2)
    part('blade',bl,(1.14,-.08,.08),(1.26,.12,1.1),'steel',['weapon'],700,.0022,wpn=1)
    part('hilt',lambda P:np.minimum(cone(wp(P)*A(1.25,1,1),(0,-.004,-.20),(0,0,.10),.0165,.0155)+.0016*np.sin(wp(P)[...,2]*230)*np.sin(wp(P)[...,1]*180+wp(P)[...,0]*180),box(wp(P),(0,-.004,-.212),(.014,.018,.012),.006)),(1.14,-.05,-.24),(1.26,.05,.13),'wraph',['weapon'],500,.0026,wpn=1)
    part('guard',lambda P:np.maximum(np.maximum(np.hypot(wp(P)[...,0],wp(P)[...,1])-.041-.0035*np.cos(4*np.arctan2(wp(P)[...,1],wp(P)[...,0])),np.abs(wp(P)[...,2]-.105)-.0045),-np.minimum(np.hypot(wp(P)[...,0]-.024,wp(P)[...,1])-.007,np.hypot(wp(P)[...,0]+.024,wp(P)[...,1])-.007)),(1.13,-.07,.08),(1.27,.07,.13),'gold',['weapon'],700,.002,wpn=1)
if WPN=='hammer':
    part('haft',lambda P:cone(wp(P),(0,0,-.42),(0,0,.66),.0225,.021)+.0012*nz(wp(P)*A(1,1,.2),90),(1.12,-.06,-.46),(1.28,.06,.70),'woodh',['weapon'],500,.004,wpn=1)
    def hh(P):
        q=wp(P); d=box(q,(0,0,.62),(.098,.185,.098),.02); d=smax(d,-(np.abs(np.abs(q[...,1])-.10)-.010+.0*q[...,0])-np.clip(.088-np.maximum(np.abs(q[...,0]),np.abs(q[...,2]-.62)),0,1)*9,.004) if False else d
        for y in(-.115,.115): d=smin(d,box(q,(0,y,.62),(.108,.017,.108),.008),.004)
        for y in(-.178,.178): d=smin(d,box(q,(0,y,.62),(.112,.022,.112),.014),.01)
        d=np.minimum(d,box(q,(0,0,.74),(.032,.032,.035),.006)); return np.minimum(d,box(q,(0,0,.49),(.035,.035,.045),.006))+.0022*nz(q,38)
    part('hhead',hh,(1.05,-.23,.42),(1.35,.23,.80),'iron',['weapon'],2200,.005,wpn=1)
    part('pommel',lambda P:np.minimum(ell(wp(P),(0,0,-.43),(.036,.036,.04)),box(wp(P),(0,0,.0),(.027,.027,.14),.012)),(1.12,-.06,-.5),(1.28,.06,.16),'leather',['weapon'],400,.004,wpn=1)
if WPN=='mori':
    # 銛：鉄の 三角の刃と 大きな かえし、首に 巻いた縄、ながい 樫の柄
    part('haft',lambda P:cone(wp(P),(0,0,-.62),(0,0,.86),.0165,.0185)+.0010*nz(wp(P)*A(1,1,.2),90),(1.14,-.05,-.68),(1.26,.05,.92),'woodh',['weapon'],500,.0036,wpn=1)
    def mh(P):
        q=wp(P); y=np.abs(q[...,1]); z=q[...,2]; x=np.abs(q[...,0]); d=np.minimum(cone(q,(0,0,.80),(0,0,.92),.0255,.0215),cone(q,(0,0,.92),(0,0,1.20),.0125,.0085)); w=np.clip((1.40-z)*.30,0,.062); bl=np.maximum(np.maximum(y-w,x*1.1+y*.22-.0125),1.155-z); bl=np.maximum(bl,z-1.40); d=smin(d,bl*.95,.006)
        a=q.copy(); a[...,1]=y; barb=np.minimum(cone(a,(0,.050,1.175),(0,.080,1.085),.0085,.0020),cone(a,(0,.010,1.05),(0,.052,.985),.0085,.0018)); return smin(d,barb,.007)+.0010*nz(q,60)
    part('mhead',mh,(1.14,-.10,.76),(1.26,.10,1.42),'iron',['weapon'],1500,.0024,wpn=1)
    def mw(P):
        q=wp(P); r=np.hypot(q[...,0],q[...,1]); a=np.arctan2(q[...,1],q[...,0]); d=1e9
        for z0,z1 in((.66,.80),(-.10,.12)): zc=np.clip(q[...,2],z0,z1); k=((q[...,2]*62+a/(2*math.pi))%1)-.5; d=np.minimum(d,np.maximum(np.hypot(r-.0225,k/62)-.0082,np.maximum(z0-q[...,2],q[...,2]-z1)))
        ring=np.hypot(np.hypot(q[...,1]-.034,q[...,2]-.80)-.020,q[...,0])-.0048; return np.minimum(d,ring)
    part('mwrap',mw,(1.15,-.07,-.14),(1.25,.07,.84),'rope',['weapon'],1500,.0028,wpn=1)
    part('butt',lambda P:np.minimum(cone(wp(P),(0,0,-.60),(0,0,-.66),.022,.018),ell(wp(P),(0,0,-.67),(.022,.022,.022))),(1.15,-.05,-.72),(1.25,.05,-.56),'iron',['weapon'],200,.003,wpn=1)
def bachi(q): z=q[...,2]; return cone(q,(0,0,-.085),(0,0,.345),.0185,.0165)+.0006*np.sin(z*60)
if WPN=='bachi':
    part('bachi',lambda P:bachi(wp(P)),(1.16,-.04,-.12),(1.24,.04,.38),'hinoki',['weapon'],500,.0026,wpn=1)
    part('grip',lambda P:np.maximum(bachi(wp(P))-.0022-.0010*np.sin(wp(P)[...,2]*420+np.arctan2(wp(P)[...,1],wp(P)[...,0])),np.maximum(-.062-wp(P)[...,2],wp(P)[...,2]-.070)),(1.16,-.04,-.08),(1.24,.04,.09),'crimson',['weapon'],400,.0024,wpn=1)
if WPN=='kama':
    # 鎖鎌：樫の 短い柄、三日月の 刃、柄じりに 鎖の輪（鎖と 分銅は ゲームの中で 動かす）
    kg=lambda P:wp(P)/1.12
    part('haft',lambda P:cone(kg(P),(0,0,-.20),(0,0,.33),.0165,.0175)*1.12+.0010*nz(kg(P)*A(1,1,.2),90),(1.13,-.06,-.26),(1.27,.06,.42),'woodh',['weapon'],500,.0032,wpn=1)
    def kb(P):
        q=kg(P); y,z=q[...,1]+.150,q[...,2]-.005; r=np.hypot(y,z); a=np.arctan2(-y,z)   # a 0＝柄の がわ → 刃先 1.9
        t=np.clip((a+.50)/1.95,0,1); w=.034*(1-t**2.2)+.0015; rc=r-.318; d=np.maximum(np.abs(rc)-w,np.abs(q[...,0])*1.0-.0052*np.clip((rc+w)/(2*w),.10,1)); d=np.maximum(d,np.maximum(-.52-a,a-1.46)*.3); return d*.9
    part('blade',kb,(1.15,-.62,-.02),(1.25,.08,.45),'steel',['weapon'],1500,.0023,wpn=1)
    part('collar',lambda P:np.minimum(np.minimum(box(kg(P),(0,-.004,.300),(.0215,.030,.030),.006),cone(kg(P),(0,0,.33),(0,0,.350),.020,.016)),np.minimum(cone(kg(P),(0,0,-.175),(0,0,-.208),.0205,.0205),np.hypot(np.hypot(kg(P)[...,1],kg(P)[...,2]+.232)-.020,kg(P)[...,0])-.0055)),(1.14,-.08,-.31),(1.26,.06,.43),'iron',['weapon'],1100,.0026,wpn=1)
    part('grip',lambda P:np.maximum(np.hypot(kg(P)[...,0],kg(P)[...,1])-.0205+.0016*np.sin(kg(P)[...,2]*300+2*np.arctan2(kg(P)[...,1],kg(P)[...,0])),np.maximum(-.13-kg(P)[...,2],kg(P)[...,2]-.10)),(1.15,-.04,-.17),(1.25,.04,.14),'daidai',['weapon'],700,.0026,wpn=1)
if WPN=='touro':
    # 灯籠杖：黒塗りの 長い柄、先に 六角の 灯籠（鉄の わく・和紙・反った 屋根・宝珠）
    def hexr(q,off=0.): a=np.arctan2(q[...,1],q[...,0])+off; r=np.hypot(q[...,0],q[...,1]); return r*np.cos((a+math.pi/6)%(math.pi/3)-math.pi/6)
    part('haft',lambda P:cone(wp(P),(0,0,-.62),(0,0,.80),.0150,.0160)+np.where(np.abs((wp(P)[...,2]+.05)%.24-.12)<.007,-.0022,0),(1.15,-.04,-.68),(1.25,.04,.84),'kurobo',['weapon'],700,.0032,wpn=1)
    part('hilt',lambda P:np.maximum(np.hypot(wp(P)[...,0],wp(P)[...,1])-.0195+.0016*np.sin(wp(P)[...,2]*300+2*np.arctan2(wp(P)[...,1],wp(P)[...,0])),np.maximum(-.16-wp(P)[...,2],wp(P)[...,2]-.14)),(1.15,-.04,-.2),(1.25,.04,.18),'crimson',['weapon'],700,.0026,wpn=1)
    def cage(P):
        q=wp(P); z=q[...,2]; h=hexr(q); r=np.hypot(q[...,0],q[...,1]); a=np.arctan2(q[...,1],q[...,0]); k=np.round((a+math.pi/6)/(math.pi/3))*(math.pi/3)-math.pi/6; vx,vy=.0745/math.cos(math.pi/6)*np.cos(k),.0745/math.cos(math.pi/6)*np.sin(k)
        d=np.maximum(h-.084,np.abs(z-.838)-.0105); d=smin(d,np.maximum(h-.060,np.abs(z-.815)-.018),.008); d=np.minimum(d,np.maximum(np.hypot(q[...,0]-vx,q[...,1]-vy)-.0068,np.abs(z-.930)-.090)); d=np.minimum(d,np.maximum(np.abs(h-.075)-.0045,np.minimum(np.abs(z-.878),np.abs(z-.985))-.0038)); d=np.minimum(d,np.maximum(h-.086,np.abs(z-1.020)-.0085))
        t=np.clip((z-1.026)/.085,0,1); rf=np.maximum(h-(.128*(1-t)**1.7+.016)-.020*np.exp(-((z-1.032)/.010)**2)*(r/.12)**4,np.maximum(1.024-z,z-1.112)); d=np.minimum(d,rf*.8); d=smin(d,ell(q,(0,0,1.128),(.022,.022,.024)),.006); return smin(d,cone(q,(0,0,1.140),(0,0,1.172),.010,.0015),.006)+.0008*nz(q,60)
    part('cage',cage,(1.03,-.17,.78),(1.37,.17,1.19),'iron',['weapon'],4200,.0030,wpn=1)
    part('paper',lambda P:np.maximum(hexr(wp(P))-.0705,np.abs(wp(P)[...,2]-.930)-.084),(1.10,-.10,.83),(1.30,.10,1.03),'akari',['weapon'],400,.0030,wpn=1)
    part('butt',lambda P:np.minimum(cone(wp(P),(0,0,-.60),(0,0,-.66),.0205,.0185),cone(wp(P),(0,0,-.66),(0,0,-.70),.0185,.006)),(1.15,-.05,-.72),(1.25,.05,-.56),'gold',['weapon'],220,.003,wpn=1)
if WPN=='kasa':
    # 蛇の目傘の 柄・頭・石づき。紙の部分は 開け閉めするので ゲームの中で 作る（gfx.js の Kasa）
    part('haft',lambda P:cone(wp(P),(0,0,-.30),(0,0,.93),.0125,.0115)+np.where(np.abs((wp(P)[...,2]+.02)%.21-.105)<.006,-.0022,0),(1.15,-.04,-.34),(1.25,.04,.97),'take',['weapon'],700,.0030,wpn=1)
    part('hilt',lambda P:cone(wp(P),(0,0,-.17),(0,0,.12),.0175,.0165)+.0016*np.sin(wp(P)[...,2]*330+3*np.arctan2(wp(P)[...,1],wp(P)[...,0])),(1.15,-.04,-.2),(1.25,.04,.15),'umeh',['weapon'],600,.0026,wpn=1)
    part('kashira',lambda P:np.minimum(np.minimum(cone(wp(P),(0,0,.90),(0,0,.985),.034,.022),cone(wp(P),(0,0,.985),(0,0,1.045),.0105,.0045)),np.minimum(cone(wp(P),(0,0,-.30),(0,0,-.345),.018,.012),cone(wp(P),(0,0,.40),(0,0,.45),.024,.021))),(1.14,-.05,-.38),(1.26,.05,1.07),'lacquer',['weapon'],900,.0028,wpn=1)
# ---- 質感 ----
MAT={}
MOT=.30 if WHO in('shigure','amane','tsuzumi','touma','yosuga') else 1.0  # 布の まだらの 強さ
def mk(name,fn):
    m,t,b,o=material(name); geo=t.add('ShaderNodeNewGeometry'); g=t.add('ShaderNodeTexCoord').outputs['Object']; pt=geo.outputs['Pointiness']; ao=t.add('ShaderNodeAmbientOcclusion',{'Distance':.035},samples=8,inside=False).outputs['AO']; lc=t.add('ShaderNodeAttribute',attribute_name='lc').outputs['Fac']
    z=t.add('ShaderNodeSeparateXYZ',{0:g}).outputs[2]; r=fn(t,g,pt,ao,z,lc); c,ro,me,h,dist=r[:5]
    cav=t.m('SUBTRACT',1,t.rng(ao,.30,.95)); c=t.mix(t.m('MULTIPLY',cav,.72),c,(.018,.014,.010)); dirt=t.m('MULTIPLY',t.rng(z,.62,.02),t.rng(t.noise(g,9,9,.7,.4),.38,.62)); c=t.mix(t.m('MULTIPLY',dirt,.62 if MOT==1 else .22),c,(.095,.07,.045)); ro=t.m('ADD',ro,t.m('MULTIPLY',dirt,.2),clamp=True)
    t.set(b,'Base Color',c); t.set(b,'Roughness',ro); t.set(b,'Metallic',me); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':h,'Strength':1.0,'Distance':dist}))
    if len(r)>5: t.set(b,'Emission Color',r[5]); t.set(b,'Emission Strength',r[6])
    MAT[name]=dict(m=m,t=t,b=b,o=o,c=c,r=ro,me=me)
def cloth(col,hi,sc=1.0,ro=.88):
    def f(t,g,pt,ao,z,lc):
        a=t.noise(g,14,9,.65,.3); w=t.m('MULTIPLY',t.m('SINE',t.m('MULTIPLY',t.vm('DOT_PRODUCT',g,(1,.6,0)),2300*sc)),t.m('SINE',t.m('MULTIPLY',z,2500*sc))); fi=t.noise(t.vm('MULTIPLY',g,(1,1,.2)),420,3,.6)
        c=t.ramp(a,[(.28,tuple(x*(1-.45*MOT) for x in col)),(.5,col),(.72,tuple(a_+(b_-a_)*MOT for a_,b_ in zip(col,hi)))]); c=t.mix(t.m('MULTIPLY',t.rng(pt,.505,.56),.42),c,tuple(min(1,x*1.7+.03) for x in hi)); st=t.rng(t.noise(g,5.5,8,.7,.7),.57,.67); c=t.mix(t.m('MULTIPLY',st,.4*MOT),c,tuple(x*.35 for x in col)); c=t.mix(.22,c,t.ramp(fi,[(.3,.3),(.7,1.3)]),'MULTIPLY')
        return c,ro,0.0,t.m('ADD',t.m('MULTIPLY',fi,.8),t.m('MULTIPLY',a,2.2)),.0016
    return f
def leather(col,hi):
    def f(t,g,pt,ao,z,lc):
        n=t.noise(g,11,10,.66,.5); v=t.vor(t.vm('ADD',g,t.vm('SCALE',t.add('ShaderNodeTexNoise',{'Vector':g,'Scale':30.0}).outputs[1],.02)),210,'DISTANCE_TO_EDGE'); cr=t.rng(v,.0,.14); cre=t.noise(t.vm('MULTIPLY',g,(1,1,2.6)),24,9,.62,1.2); sc=t.rng(t.noise(t.vm('MULTIPLY',g,(1,3,1)),60,6,.75,1.5),.60,.68)
        c=t.ramp(n,[(.28,tuple(x*.45 for x in col)),(.52,col),(.75,hi)]); e=t.m('MULTIPLY',t.rng(pt,.51,.565),t.rng(n,.36,.55)); c=t.mix(t.m('MULTIPLY',e,.65),c,tuple(min(1,x*2.1+.05) for x in hi)); c=t.mix(t.m('MULTIPLY',sc,.35),c,tuple(min(1,x*1.8) for x in hi))
        ro=t.m('ADD',.56,t.m('MULTIPLY',n,.36)); return c,t.m('SUBTRACT',ro,t.m('MULTIPLY',e,.1)),0.0,t.m('ADD',t.m('MULTIPLY',cr,.35),t.m('MULTIPLY',cre,2.4)),.0017
    return f
def metal(col,rust=.5,ro0=.30,hammered=1.0,edge=(.72,.70,.66)):
    def f(t,g,pt,ao,z,lc):
        n=t.noise(g,8,12,.7,.5); fine=t.noise(g,70,8,.7); dent=t.vor(g,30,'SMOOTH_F1'); s1=t.noise(t.vm('MULTIPLY',g,(1,9,1.4)),46,6,.8,.6); s2=t.noise(t.vm('MULTIPLY',g,(8,1,1.2)),52,6,.8,.9); scr=t.m('MAXIMUM',t.rng(s1,.63,.70),t.rng(s2,.64,.71)); cav=t.m('SUBTRACT',1,t.rng(ao,.4,.98))
        ru=t.rng(t.m('ADD',t.m('ADD',t.m('MULTIPLY',n,.9),t.m('MULTIPLY',cav,.42)),t.m('MULTIPLY',fine,.22)),.80-.32*rust,.92-.30*rust); ed=t.m('MULTIPLY',t.rng(pt,.515,.57),t.rng(t.noise(g,26,6,.7),.34,.52)); ru=t.m('MULTIPLY',ru,t.m('SUBTRACT',1,t.m('MULTIPLY',ed,.85)))
        c=t.mix(.6,col,t.ramp(n,[(.3,.45),(.55,1.0),(.75,1.45)]),'MULTIPLY'); c=t.mix(t.m('MULTIPLY',scr,.45),c,edge); c=t.mix(ed,c,edge); c=t.mix(ru,c,t.ramp(fine,[(.3,(.030,.012,.006)),(.5,(.125,.045,.016)),(.7,(.27,.115,.04))]))
        ro=t.m('ADD',t.m('ADD',ro0,t.m('MULTIPLY',fine,.26)),t.m('SUBTRACT',t.m('MULTIPLY',ru,.42),t.m('MULTIPLY',ed,.12)),clamp=True); me=t.m('SUBTRACT',1,t.m('MULTIPLY',ru,.92)); return c,ro,me,t.m('ADD',t.m('ADD',t.m('MULTIPLY',dent,2.6*hammered),t.m('MULTIPLY',fine,.35)),t.m('SUBTRACT',t.m('MULTIPLY',ru,.5),t.m('MULTIPLY',scr,.35))),.0022
    return f
def lacq(col,chip=(.10,.055,.03)):
    def f(t,g,pt,ao,z,lc):
        n=t.noise(g,12,10,.7,.4); fine=t.noise(g,95,7,.7); ch=t.m('MULTIPLY',t.rng(pt,.512,.555),t.rng(t.noise(g,38,8,.72),.44,.53)); ch=t.m('MAXIMUM',ch,t.rng(t.noise(g,21,9,.75,.6),.675,.70)); sc=t.rng(t.noise(t.vm('MULTIPLY',g,(1,7,1.2)),58,6,.8,.7),.62,.69)
        c=t.mix(.5,col,t.ramp(n,[(.3,.5),(.7,1.6)]),'MULTIPLY'); c=t.mix(t.m('MULTIPLY',sc,.18),c,(.35,.32,.30)); c=t.mix(ch,c,t.ramp(fine,[(.35,tuple(x*.4 for x in chip)),(.65,tuple(x*1.6 for x in chip))])); ro=t.m('ADD',t.m('ADD',.16,t.m('MULTIPLY',n,.30)),t.m('ADD',t.m('MULTIPLY',ch,.42),t.m('MULTIPLY',sc,.14)),clamp=True)
        return c,ro,0.0,t.m('ADD',t.m('MULTIPLY',n,1.6),t.m('MULTIPLY',ch,-1.1)),.0014
    return f
def bronze(t,g,pt,ao,z,lc):
    # 青銅：上から たれる 緑青、つかれた所と かどは 地金が光る
    n=t.noise(g,3.2,12,.7,.5); fine=t.noise(g,42,9,.72); st=t.noise(t.vm('MULTIPLY',g,(9,9,.55)),1.0,9,.66,.4); cav=t.m('SUBTRACT',1,t.rng(ao,.45,.98)); ed=t.m('MULTIPLY',t.rng(pt,.512,.56),t.rng(t.noise(g,9,7,.7),.36,.52))
    pa=t.rng(t.m('ADD',t.m('ADD',t.m('MULTIPLY',st,.62),t.m('MULTIPLY',n,.42)),t.m('ADD',t.m('MULTIPLY',cav,.16),t.m('MULTIPLY',fine,.14))),.56,.70); pa=t.m('MULTIPLY',pa,t.m('SUBTRACT',1,t.m('MULTIPLY',ed,.8)))
    x=t.add('ShaderNodeSeparateXYZ',{0:g}); k=t.vm('LENGTH',t.vm('MULTIPLY',t.vm('ADD',g,(0,0,-1.86)),(1,0,1))); wr=t.rng(k,.24,.10); pa=t.m('MULTIPLY',pa,t.m('SUBTRACT',1,wr))
    c=t.mix(.6,(.125,.078,.038),t.ramp(n,[(.3,.4),(.55,1.0),(.75,1.5)]),'MULTIPLY'); c=t.mix(t.m('MAXIMUM',t.m('MULTIPLY',ed,.75),t.m('MULTIPLY',wr,.7)),c,(.52,.35,.16)); c=t.mix(pa,c,t.ramp(fine,[(.3,(.028,.070,.056)),(.52,(.075,.175,.140)),(.72,(.20,.33,.265))]))
    ro=t.m('ADD',t.m('ADD',.33,t.m('MULTIPLY',fine,.25)),t.m('SUBTRACT',t.m('MULTIPLY',pa,.38),t.m('MULTIPLY',wr,.12)),clamp=True); return c,ro,t.m('SUBTRACT',1,t.m('MULTIPLY',pa,.9)),t.m('ADD',t.m('MULTIPLY',n,2.2),t.m('ADD',t.m('MULTIPLY',fine,.5),t.m('MULTIPLY',pa,.5))),.0035
def wrapf(t,g,pt,ao,z,lc):
    n=t.noise(g,15,9,.68); fi=t.noise(t.vm('MULTIPLY',g,(1,1,1)),260,4,.6); sw=t.m('FRACT',t.m('ADD',t.m('MULTIPLY',lc,1.0),t.m('MULTIPLY',t.noise(g,9,2),.9))); lip=t.rng(sw,.0,.10); c=t.ramp(n,[(.3,(.20,.155,.105)),(.52,(.44,.37,.275)),(.72,(.60,.53,.42))]); c=t.mix(t.m('MULTIPLY',t.m('SUBTRACT',1,lip),.8),c,(.06,.042,.028)); st=t.rng(t.noise(g,6,8,.7,.6),.55,.66); c=t.mix(t.m('MULTIPLY',st,.5),c,(.13,.085,.05)); return c,.93,0.0,t.m('ADD',t.m('MULTIPLY',sw,2.4),t.m('ADD',t.m('MULTIPLY',lip,1.2),t.m('MULTIPLY',fi,.7))),.0030
def woodf(col,hi):
    def f(t,g,pt,ao,z,lc):
        v=t.vm('MULTIPLY',g,(26,26,4)); gr=t.noise(v,1.6,11,.66,1.5); fi=t.noise(t.vm('MULTIPLY',g,(1,1,.12)),240,5,.7); c=t.ramp(gr,[(.3,tuple(x*.35 for x in col)),(.5,col),(.68,hi)]); e=t.m('MULTIPLY',t.rng(pt,.512,.565),t.rng(gr,.35,.55)); c=t.mix(t.m('MULTIPLY',e,.6),c,tuple(min(1,x*1.6+.04) for x in hi)); return c,t.m('ADD',.40,t.m('MULTIPLY',gr,.4)),0.0,t.m('ADD',t.m('MULTIPLY',gr,1.8),t.m('MULTIPLY',fi,.7)),.0016
    return f
def quilt(t,g,pt,ao,z,lc):
    c,ro,me,h,d=cloth((.062,.054,.047),(.12,.10,.082))(t,g,pt,ao,z,lc); x=t.add('ShaderNodeSeparateXYZ',{0:g}); u=t.m('ADD',x.outputs[0],x.outputs[1]); p=lambda a:t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',a,62))); q=t.m('MULTIPLY',p(t.m('ADD',u,z)),p(t.m('SUBTRACT',u,z))); return c,ro,me,t.m('ADD',h,t.m('MULTIPLY',t.m('POWER',q,.35),4.5)),.0024
flat=lambda c,r,m:(lambda t,g,pt,ao,z,lc:(c,r,m,0.0,.001))
emi=lambda c,e:(lambda t,g,pt,ao,z,lc:(c,.4,0.0,0.0,.001,c,e))
def hairf(t,g,pt,ao,z,lc):
    x=t.add('ShaderNodeSeparateXYZ',{0:g}); al=t.m('MULTIPLY',t.m('ADD',x.outputs[1],x.outputs[2]),7); ac=t.m('MULTIPLY',t.m('SUBTRACT',x.outputs[1],x.outputs[2]),120); v=t.add('ShaderNodeCombineXYZ',{0:t.m('MULTIPLY',x.outputs[0],170),1:al,2:ac}).outputs[0]
    st=t.noise(v,1.0,6,.62,.9); cl=t.noise(g,16,5,.6,.4); c=t.ramp(st,[(.30,(.16,.155,.15)),(.5,(.46,.45,.425)),(.70,(.78,.76,.71))]); c=t.mix(.45,c,t.ramp(cl,[(.3,.45),(.7,1.35)]),'MULTIPLY'); return c,t.m('ADD',.36,t.m('MULTIPLY',st,.30)),0.0,t.m('MULTIPLY',st,2.6),.0020
def strawf(col,hi):
    def f(t,g,pt,ao,z,lc):
        fi=t.noise(t.vm('MULTIPLY',g,(1,1,.05)),250,5,.7); n=t.noise(g,13,8,.65,.4); b=t.noise(t.vm('MULTIPLY',g,(1,1,.12)),70,6,.7); c=t.ramp(t.m('ADD',t.m('MULTIPLY',fi,.55),t.m('MULTIPLY',b,.45)),[(.32,tuple(x*.30 for x in col)),(.5,col),(.68,hi)]); c=t.mix(.45,c,t.ramp(n,[(.3,(.55,.50,.46)),(.6,(1.15,1.12,1.05))]),'MULTIPLY'); return c,t.m('ADD',.50,t.m('MULTIPLY',fi,.35)),0.0,t.m('ADD',t.m('MULTIPLY',fi,2.6),t.m('MULTIPLY',b,1.4)),.0026
    return f
def skinf(t,g,pt,ao,z,lc):
    n=t.noise(g,22,8,.6); p=t.noise(g,300,4,.7); c=t.ramp(n,[(.3,(.30,.135,.080)),(.55,(.44,.225,.140)),(.75,(.54,.30,.20))]); return c,t.m('ADD',.42,t.m('MULTIPLY',p,.2)),0.0,t.m('MULTIPLY',p,.9),.0008
def tenuf(t,g,pt,ao,z,lc):
    # 手ぬぐい：生なりに 貝紫の 波もよう
    c,ro,me,h,d=cloth((.42,.38,.31),(.60,.56,.47))(t,g,pt,ao,z,lc); x=t.add('ShaderNodeSeparateXYZ',{0:g}); an=t.m('MULTIPLY',t.m('ARCTAN2',x.outputs[0],t.m('MULTIPLY',x.outputs[1],-1)),9); w=t.m('SINE',t.m('ADD',t.m('MULTIPLY',z,300),t.m('MULTIPLY',t.m('SINE',an),1.6))); return t.mix(t.m('MULTIPLY',t.rng(w,.25,.55),.85),c,(.105,.020,.105)),ro,me,h,d
def ropef(t,g,pt,ao,z,lc):
    fi=t.noise(g,330,4,.7); n=t.noise(g,18,8,.65); c=t.ramp(n,[(.3,(.155,.105,.060)),(.52,(.33,.245,.150)),(.74,(.50,.40,.27))]); c=t.mix(.35,c,t.ramp(fi,[(.3,.35),(.7,1.4)]),'MULTIPLY'); return c,.9,0.0,t.m('MULTIPLY',fi,1.6),.0020
def umehf(t,g,pt,ao,z,lc):
    # 羽織：深い梅色から、すそへ向かって 夜の藍へ。ごく細い雨の織りすじ
    c,ro,me,h,d=cloth((.30,.045,.095),(.50,.13,.20),1.0,.74)(t,g,pt,ao,z,lc); ra=t.noise(t.vm('MULTIPLY',g,(210,210,2.2)),1.0,2,.4); r1=t.m('MULTIPLY',t.rng(ra,.60,.66),t.rng(z,1.30,.95)); c=t.mix(t.m('MULTIPLY',t.rng(z,1.22,.80),.88),c,(.040,.022,.075)); return t.mix(t.m('MULTIPLY',r1,.20),c,(.62,.40,.46)),ro,me,h,d
def kurof(t,g,pt,ao,z,lc):
    x=t.add('ShaderNodeSeparateXYZ',{0:g}); st=t.noise(t.vm('MULTIPLY',g,(170,170,3.5)),1.0,5,.6,.5); c=t.ramp(st,[(.30,(.006,.005,.006)),(.52,(.020,.017,.019)),(.72,(.075,.062,.066))]); return c,t.m('ADD',.27,t.m('MULTIPLY',st,.26)),0.0,t.m('MULTIPLY',st,2.2),.0016
def zatsuf(t,g,pt,ao,z,lc):
    # 雑面：生なりの布に 墨で 目・鼻・口を 図形で えがく
    c,ro,me,h,d=cloth((.60,.56,.47),(.80,.76,.67))(t,g,pt,ao,z,lc); x=t.add('ShaderNodeSeparateXYZ',{0:g}); X=x.outputs[0]; aX=t.m('ABSOLUTE',X); w=t.m('MULTIPLY',t.m('SUBTRACT',t.noise(g,55,4),.5),.006)
    def sq(a,b,p,q): return t.m('SQRT',t.m('ADD',t.m('POWER',t.m('DIVIDE',t.m('SUBTRACT',a,p),q),2),b))
    zz=lambda c0,k:t.m('POWER',t.m('ABSOLUTE',t.m('DIVIDE',t.m('SUBTRACT',z,c0),k)),2)
    ink=0; 
    def add(v):
        nonlocal ink; ink=t.m('MAXIMUM',ink,v)
    # ふせた 目（外へ下がる 細い すじ）と、額から 鼻へ 朱の ひとすじ
    sl=t.m('ADD',z,t.m('MULTIPLY',t.m('POWER',t.m('ABSOLUTE',t.m('SUBTRACT',aX,.030)),1.6),1.9))
    e=t.m('ADD',sq(aX,t.m('POWER',t.m('ABSOLUTE',t.m('DIVIDE',t.m('SUBTRACT',sl,1.702),.0046)),2),.040,.030),t.m('MULTIPLY',w,16)); add(t.rng(e,1.08,.90))
    f=t.m('ADD',sq(X,zz(1.752,.027),0.0,.0050),t.m('MULTIPLY',w,14)); red=t.rng(f,1.08,.88)
    q=t.m('ADD',sq(X,zz(1.628,.0040),0.0,.0105),t.m('MULTIPLY',w,14)); red=t.m('MAXIMUM',red,t.rng(q,1.08,.88))
    c=t.mix(t.m('MULTIPLY',ink,.93),c,(.012,.010,.011)); c=t.mix(t.m('MULTIPLY',red,.92),c,(.42,.020,.028)); return c,ro,me,h,d
def takef(t,g,pt,ao,z,lc):
    n=t.noise(t.vm('MULTIPLY',g,(60,60,3)),1.5,7,.6); c=t.ramp(n,[(.3,(.075,.040,.016)),(.55,(.20,.115,.045)),(.75,(.36,.23,.10))]); return c,t.m('ADD',.24,t.m('MULTIPLY',n,.25)),0.0,t.m('MULTIPLY',n,.9),.0010
def sumif(t,g,pt,ao,z,lc):
    # 袴：墨色。たての ひだ
    c,ro,me,h,d=cloth((.030,.026,.040),(.075,.066,.095))(t,g,pt,ao,z,lc); x=t.add('ShaderNodeSeparateXYZ',{0:g}); p=t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',x.outputs[0],78))); k=t.rng(z,1.0,.90); return t.mix(t.m('MULTIPLY',t.m('MULTIPLY',t.rng(p,.35,.0),k),.75),c,(.006,.005,.009)),ro,me,t.m('ADD',h,t.m('MULTIPLY',t.m('MULTIPLY',t.m('POWER',p,.5),k),5.0)),d
def kawaraf(t,g,pt,ao,z,lc):
    # いぶし瓦：銀ねずの 焼きもの。かどは 欠けて 白っぽく、くぼみに 土と こけ
    n=t.noise(g,9,12,.7,.5); fine=t.noise(g,85,8,.7); cav=t.m('SUBTRACT',1,t.rng(ao,.42,.98)); ch=t.m('MULTIPLY',t.rng(pt,.512,.558),t.rng(t.noise(g,34,8,.72),.42,.54)); st=t.noise(t.vm('MULTIPLY',g,(26,26,2.4)),1.0,8,.65,.4)
    c=t.ramp(n,[(.28,(.040,.044,.049)),(.5,(.090,.096,.104)),(.74,(.185,.190,.198))]); c=t.mix(.4,c,t.ramp(st,[(.32,.45),(.68,1.4)]),'MULTIPLY'); c=t.mix(t.m('MULTIPLY',ch,.8),c,t.ramp(fine,[(.35,(.20,.19,.175)),(.65,(.40,.385,.355))])); mo=t.m('MULTIPLY',t.rng(t.m('ADD',t.m('MULTIPLY',cav,.6),t.noise(g,7,9,.7,.6)),.66,.86),.75); c=t.mix(mo,c,t.ramp(fine,[(.3,(.030,.040,.012)),(.7,(.105,.125,.040))]))
    ro=t.m('ADD',t.m('ADD',.34,t.m('MULTIPLY',fine,.26)),t.m('ADD',t.m('MULTIPLY',mo,.35),t.m('MULTIPLY',ch,.2)),clamp=True); return c,ro,0.0,t.m('ADD',t.m('ADD',t.m('MULTIPLY',n,1.6),t.m('MULTIPLY',fine,.7)),t.m('MULTIPLY',ch,-1.0)),.0020
def kokef(t,g,pt,ao,z,lc):
    # 刺し子：こけ色の 厚い布に、生なりの糸で ひし形の ぬいめ
    c,ro,me,h,d=cloth((.056,.071,.028),(.118,.140,.062))(t,g,pt,ao,z,lc); x=t.add('ShaderNodeSeparateXYZ',{0:g}); u=t.m('ADD',x.outputs[0],t.m('MULTIPLY',x.outputs[1],.9)); f=lambda a:t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',a,95))); da=lambda a:t.rng(t.m('SINE',t.m('MULTIPLY',a,900)),-.35,.0)
    p1=t.m('ADD',u,z); p2=t.m('SUBTRACT',u,z); s1=t.m('MULTIPLY',t.rng(f(p1),.20,.08),da(p2)); s2=t.m('MULTIPLY',t.rng(f(p2),.20,.08),da(p1)); st=t.m('MAXIMUM',s1,s2); q=t.m('MULTIPLY',f(p1),f(p2)); c=t.mix(t.m('MULTIPLY',st,.72),c,(.44,.41,.30)); return c,ro,me,t.m('ADD',h,t.m('ADD',t.m('MULTIPLY',t.m('POWER',q,.4),3.6),t.m('MULTIPLY',st,1.4))),.0024
def happif(t,g,pt,ao,z,lc):
    # はっぴ：紺に 白ぬき。すそと 袖に 角つなぎ、背に 三つどもえ
    c,ro,me,h,d=cloth((.016,.030,.088),(.050,.085,.180))(t,g,pt,ao,z,lc); x=t.add('ShaderNodeSeparateXYZ',{0:g}); X,Y=x.outputs[0],x.outputs[1]; an=t.m('ARCTAN2',X,Y); tr=lambda a,k:t.m('ABSOLUTE',t.m('SUBTRACT',t.m('MULTIPLY',t.m('FRACT',t.m('MULTIPLY',a,k)),2),1))
    zg=t.m('ADD',z,t.m('MULTIPLY',tr(an,1.91),.030)); b=t.m('MAXIMUM',t.m('MULTIPLY',t.rng(zg,.872,.868),t.rng(zg,.846,.850)),t.m('MULTIPLY',t.rng(zg,.908,.904),t.rng(zg,.890,.894)))
    kx,kz=X,t.m('SUBTRACT',z,1.315); r_=t.m('SQRT',t.m('ADD',t.m('POWER',t.m('ABSOLUTE',kx),2),t.m('POWER',t.m('ABSOLUTE',kz),2))); th=t.m('ARCTAN2',kz,kx); sp=t.m('SINE',t.m('ADD',t.m('MULTIPLY',th,3),t.m('MULTIPLY',r_,46))); ring=t.m('MULTIPLY',t.rng(r_,.108,.105),t.rng(r_,.094,.097)); tom=t.m('MULTIPLY',t.m('MULTIPLY',t.rng(sp,-.05,.10),t.rng(r_,.086,.083)),1); mk_=t.m('MULTIPLY',t.m('MAXIMUM',ring,tom),t.rng(Y,.06,.08))
    w=t.m('MULTIPLY',t.m('MAXIMUM',b,mk_),t.rng(t.noise(g,60,5,.7),.30,.42)); return t.mix(t.m('MULTIPLY',w,.90),c,(.62,.58,.49)),ro,me,h,d
def hairwf(t,g,pt,ao,z,lc):
    st=t.noise(t.vm('MULTIPLY',g,(190,190,4)),1.0,5,.6,.4); c=t.ramp(st,[(.30,(.34,.31,.27)),(.5,(.66,.63,.57)),(.70,(.88,.86,.80))]); return t.mix(t.m('MULTIPLY',t.rng(z,1.58,1.38),.45),c,(.36,.27,.18)),t.m('ADD',.42,t.m('MULTIPLY',st,.25)),0.0,t.m('MULTIPLY',st,2.0),.0014
def akarif(t,g,pt,ao,z,lc):
    # 灯の入った 和紙：まん中ほど 明るい、すじ目
    n=t.noise(g,40,6,.6); fi=t.noise(t.vm('MULTIPLY',g,(1,1,.3)),200,4,.7); c=t.ramp(n,[(.3,(.70,.30,.075)),(.55,(.92,.50,.17)),(.75,(1.0,.68,.32))]); c=t.mix(.3,c,t.ramp(fi,[(.3,.5),(.7,1.3)]),'MULTIPLY'); return c,.7,0.0,t.m('MULTIPLY',fi,.6),.0008
def kitsunef(t,g,pt,ao,z,lc):
    # 狐面：胡粉の 白。目の ふち・耳の内・額・ひげを 朱で、鼻先と ふちは 灰
    n=t.noise(g,14,9,.65,.4); fine=t.noise(g,120,6,.7); cr=t.vor(g,95,'DISTANCE_TO_EDGE'); c=t.ramp(n,[(.3,(.52,.49,.44)),(.55,(.74,.71,.65)),(.75,(.84,.82,.77))]); c=t.mix(t.m('MULTIPLY',t.rng(cr,.035,.0),t.m('MULTIPLY',t.rng(n,.50,.62),.45)),c,(.20,.16,.12))
    x=t.add('ShaderNodeSeparateXYZ',{0:g}); X,Y=t.m('ABSOLUTE',x.outputs[0]),x.outputs[1]; w=t.m('MULTIPLY',t.m('SUBTRACT',t.noise(g,60,4),.5),.006); P2=lambda a:t.m('POWER',t.m('ABSOLUTE',a),2); S=lambda a,b:t.m('SUBTRACT',a,b); D=lambda a,b:t.m('DIVIDE',a,b); AD=lambda a,b:t.m('ADD',a,b)
    # 目の ふち（かたむいた だ円の 輪）
    u=AD(t.m('MULTIPLY',S(X,.050),.914),t.m('MULTIPLY',S(z,1.752),.407)); v=S(t.m('MULTIPLY',S(z,1.752),.914),t.m('MULTIPLY',S(X,.050),.407)); e=t.m('SQRT',AD(P2(D(AD(u,S(w,.004)),.040)),P2(D(v,.0145)))); fr=t.rng(Y,-.045,-.055); red=t.m('MULTIPLY',t.rng(e,1.06,.96),fr)
    red=t.m('MAXIMUM',red,t.m('MULTIPLY',t.rng(AD(D(X,.0085),P2(D(S(z,1.805),.022))),1.05,.90),fr)); 
    for dz in(.0,.016): red=t.m('MAXIMUM',red,t.m('MULTIPLY',t.m('MULTIPLY',t.rng(t.m('ABSOLUTE',S(S(z,1.702-dz),t.m('MULTIPLY',X,.22))),.0030,.0018),t.m('MULTIPLY',t.rng(X,.048,.053),t.rng(X,.094,.086))),fr))
    red=t.m('MAXIMUM',red,t.m('MULTIPLY',t.m('MULTIPLY',t.rng(z,1.850,1.862),t.rng(ao,.86,.70)),.95))
    c=t.mix(t.m('MULTIPLY',red,.93),c,(.42,.022,.018)); mouth=t.m('MULTIPLY',t.rng(t.m('ABSOLUTE',S(S(z,1.669),t.m('MULTIPLY',X,.12))),.0036,.0020),t.rng(Y,-.10,-.12)); c=t.mix(mouth,c,(.06,.012,.010)); return c,t.m('ADD',.30,t.m('MULTIPLY',fine,.22)),0.0,t.m('MULTIPLY',n,1.2),.0010
def shippof(t,g,pt,ao,z,lc):
    # しっぽ：白。先だけ すすけた 藍
    c,ro,me,h,d=hairwf(t,t.vm('MULTIPLY',g,(1,.35,1)),pt,ao,t.m('ADD',1.6,0),lc); x=t.add('ShaderNodeSeparateXYZ',{0:g}); return t.mix(t.m('MULTIPLY',t.rng(t.m('ADD',z,t.m('MULTIPLY',t.noise(g,30,4),.10)),1.13,1.26),.88),c,(.030,.045,.085)),ro,me,h,d
def shirof(t,g,pt,ao,z,lc):
    # 袖なし羽織：生なりの白から、すそへ 浅葱。背に 灯の紋、すそに 波
    c,ro,me,h,d=cloth((.50,.50,.47),(.70,.70,.66),1.0,.80)(t,g,pt,ao,z,lc); c=t.mix(t.m('MULTIPLY',t.rng(z,1.12,.80),.86),c,(.060,.190,.235)); x=t.add('ShaderNodeSeparateXYZ',{0:g}); X,Y=x.outputs[0],x.outputs[1]; an=t.m('ARCTAN2',X,Y)
    wv=t.m('ABSOLUTE',t.m('SUBTRACT',t.m('FRACT',t.m('MULTIPLY',t.m('ADD',z,t.m('MULTIPLY',t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',an,9))),.026)),42)),.5)); w1=t.m('MULTIPLY',t.rng(wv,.10,.05),t.rng(z,.905,.885))
    kz=t.m('SUBTRACT',z,1.300); r_=t.m('SQRT',t.m('ADD',t.m('POWER',t.m('ABSOLUTE',X),2),t.m('POWER',t.m('ABSOLUTE',kz),2))); ring=t.m('MULTIPLY',t.rng(r_,.092,.089),t.rng(r_,.078,.081)); fl=t.rng(t.m('ADD',t.m('DIVIDE',t.m('ABSOLUTE',t.m('ADD',X,t.m('MULTIPLY',t.m('SINE',t.m('MULTIPLY',kz,60)),.007))),t.m('ADD',.006,t.m('MULTIPLY',t.rng(kz,.055,-.030),.030))),t.m('MULTIPLY',t.m('GREATER_THAN',t.m('ABSOLUTE',kz),.056),9)),1.05,.92); cr=t.m('MULTIPLY',t.m('MAXIMUM',ring,fl),t.rng(Y,.06,.08))
    wr=t.rng(t.noise(g,60,5,.7),.28,.40); c=t.mix(t.m('MULTIPLY',t.m('MULTIPLY',w1,wr),.85),c,(.62,.64,.60)); return t.mix(t.m('MULTIPLY',t.m('MULTIPLY',cr,wr),.90),c,(.42,.085,.022)),ro,me,h,d
def amigasaf(t,g,pt,ao,z,lc):
    # 編み笠：あめ色の い草。編み目の くぼみは 濃く、下と 上に 焦げ茶の 帯
    n=t.noise(g,12,9,.65,.4); fi=t.noise(t.vm('MULTIPLY',g,(120,120,40)),1.0,5,.6); c=t.ramp(n,[(.28,(.30,.185,.075)),(.52,(.50,.335,.150)),(.75,(.68,.50,.26))]); c=t.mix(.45,c,t.ramp(fi,[(.3,.45),(.7,1.4)]),'MULTIPLY'); c=t.mix(t.m('MULTIPLY',t.rng(pt,.497,.470),.85),c,(.070,.036,.014)); return c,t.m('ADD',.50,t.m('MULTIPLY',fi,.25)),0.0,t.m('MULTIPLY',fi,1.2),.0012
for k,f in dict(akari=akarif,amigasa=amigasaf,daidai=cloth((.50,.125,.016),(.78,.27,.055),1.0,.80),nezu=cloth((.13,.125,.12),(.26,.25,.235)),kitsune=kitsunef,shippo=shippof,shiro=shirof,ai=cloth((.020,.040,.092),(.055,.095,.180)),tetsu=cloth((.026,.052,.066),(.070,.120,.145)),kami=cloth((.62,.60,.55),(.80,.78,.73)),kurobo=lacq((.016,.014,.016),(.10,.055,.03)),happi=happif,hairw=hairwf,akaur=lacq((.36,.016,.010),(.050,.018,.012)),momo=cloth((.022,.024,.032),(.060,.064,.080)),black2=cloth((.013,.013,.016),(.040,.040,.046)),kawa=leather((.46,.38,.27),(.66,.57,.43)),hinoki=woodf((.36,.215,.10),(.60,.41,.22)),kawara=kawaraf,koke=kokef,tobi=cloth((.066,.040,.026),(.140,.092,.062)),asa=strawf((.46,.39,.27),(.74,.68,.54)),soot=cloth((.040,.046,.058),(.115,.125,.145),.7),hatl=leather((.040,.024,.017),(.125,.075,.045)),ume=cloth((.42,.055,.115),(.62,.15,.22)),umeh=umehf,sumi2=cloth((.055,.018,.040),(.120,.050,.085)),ivory=cloth((.50,.45,.38),(.72,.67,.58)),sumi=sumif,kuro=kurof,zatsu=zatsuf,take=takef,skinp=skinf,straw=strawf((.40,.27,.115),(.68,.52,.27)),skin=skinf,tenu=tenuf,rope=ropef,murex=cloth((.070,.017,.092),(.150,.050,.180)),oil=leather((.085,.062,.030),(.19,.145,.075)),bronze=bronze,hair=hairf,redlac=lacq((.30,.022,.012),(.34,.24,.13)),leather=leather((.075,.042,.024),(.17,.10,.058)),glove=leather((.040,.028,.021),(.10,.068,.046)),coat=leather((.092,.034,.022),(.20,.085,.05)),indigo=cloth((.018,.030,.066),(.048,.074,.135)),cloak=cloth((.030,.040,.058),(.068,.086,.115)),dark=cloth((.022,.021,.024),(.055,.052,.055)) if WHO!='shigure' else cloth((.036,.036,.046),(.085,.083,.098)),crimson=cloth((.20,.018,.014),(.38,.055,.035)),jade=cloth((.024,.105,.080),(.06,.19,.145)),teal=cloth((.012,.13,.135),(.04,.25,.24)),cream=cloth((.36,.30,.215),(.55,.48,.37)),linen=cloth((.20,.16,.115),(.36,.30,.225)),quilt=quilt,iron=metal((.155,.150,.148),.42,.30),steel=metal((.56,.57,.60),.0,.13,.05,(.85,.86,.88)),brass=metal((.46,.27,.085),.22,.26,.35,(.88,.66,.32)),gold=metal((.46,.29,.10),.15,.28,.2,(.9,.7,.38)),lacquer=lacq((.014,.013,.016)),lacquerred=lacq((.30,.30,.285),(.05,.045,.04)),wrap=wrapf,wraph=cloth((.022,.035,.07),(.06,.085,.15)),woodmask=woodf((.15,.070,.034),(.30,.165,.085)),woodh=woodf((.13,.075,.038),(.26,.16,.085)),black=flat((.006,.006,.007),.6,0.0),ember=emi((1.0,.26,.04),5.0),lens=emi((1.0,.50,.09),2.4)).items(): mk(k,f)
# ---- 形にする ----
def build(p):
    lo,hi=np.array(p['lo'],float),np.array(p['hi'],float); v=p['vox']; n=np.ceil((hi-lo)/v).astype(int)+1; ax=[lo[i]+np.arange(n[i])*v for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); d=p['f'](G); d=np.pad(d,1,constant_values=.05); V,F,_,_=marching_cubes(d,0); V=(V-1)*v+lo; F=F[:,::-1]
    if p['mir']: V=V*A(-1,1,1); F=F[:,::-1]
    o=mesh_obj(p['n'],V.tolist(),F.tolist(),MAT[p['mat']]['m'])
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    m=o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=3; app(o,'s'); o.data.shade_smooth(); return o
def app(o,m): bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier=m)
def simulate(o,p):
    """布を ひとまわり大きくして 体にかぶせ、本当に しわをよせる"""
    body=[]
    def bf(P): return U(.05,torso(P,.002),*[U(.05,arm(Q,.002),leg(Q,.002)) for Q in(P,mir(P))])
    c=build(dict(n='col',f=bf,lo=(-.62,-.26,.0),hi=(.62,.28,1.62),vox=.011,mir=False,mat='black')); cm=c.modifiers.new('c','COLLISION'); c.collision.thickness_outer=.004; c.collision.cloth_friction=12
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=.0085; app(o,'r'); co=np.empty(len(o.data.vertices)*3,'f'); o.data.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    # はし（そで口・すそ・えり）を とめる
    lo,hi=co[:,2].min(),co[:,2].max(); t=np.maximum(along(co,eL,wL),along(mir(co),eL,wL)); pin=(co[:,2]<lo+.02)|(co[:,2]>hi-.02)|((t>t.max()-.06)&(np.abs(co[:,0])>.3)); g=o.vertex_groups.new(name='pin'); g.add(np.nonzero(pin)[0].tolist(),1.0,'REPLACE')
    m=o.modifiers.new('cl','CLOTH'); st=m.settings; st.quality=6; st.mass=.25; st.tension_stiffness=st.compression_stiffness=18; st.shear_stiffness=8; st.bending_stiffness=.35; st.shrink_min=-p['sim']; st.vertex_group_mass='pin'; st.air_damping=3; m.collision_settings.distance_min=.004; m.collision_settings.collision_quality=3; st.effector_weights.gravity=.5; m.point_cache.frame_end=26
    for fr in range(1,25): s.frame_set(fr)
    app(o,'cl'); bpy.data.objects.remove(c); su=o.modifiers.new('su','SUBSURF'); su.levels=1; app(o,'su'); o.data.shade_smooth(); s.frame_set(1)
def limbco(o,p):
    co=np.empty(len(o.data.vertices)*3,'f'); o.data.vertices.foreach_get('co',co); co=co.reshape(-1,3); q=co*A(-1,1,1) if p['mir'] else co
    l=(along(q,sL,wL)*.54/.030 if 'arm' in p['n'] else (q[:,2])/.032)+np.arctan2(q[:,1],q[:,0]-.1)/6.283*.6; a=o.data.attributes.new('lc','FLOAT','POINT'); a.data.foreach_set('value',l.astype('f'))
if MODE=='view' and os.environ.get('ONLY'): PARTS=[p for p in PARTS if p['n'].rstrip('LR') in os.environ['ONLY'].split(',')]
t0=time.time(); OBJ=[]
for p in PARTS:
    o=build(p); p['raw']=o
    if p.get('sim'): simulate(o,p)
    limbco(o,p); OBJ.append(o); 
print('built',len(OBJ),round(time.time()-t0,1),flush=True)
if MODE=='view':
    # 武器を 手もとへ
    for p in PARTS:
        if p.get('wpn'): p['raw'].location=(-1.2+.75,0,.95)
    world_sky(s); sun(s,4.5); fl=mesh_obj('f',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],material('g')[0]); setup(s,int(os.environ.get('RES','1100')),int(os.environ.get('RES','1100')),int(os.environ.get('SPP','40'))); camera(s,(-1.6,-4.6,1.35),(.02,0,.93),28 if not WPN else 30) if WHO not in('bell','flap','tray') else camera(s,(2.6,-9,2.6),(0,0,-.2),34) if WHO=='tray' else camera(s,(3.6,-9,3.2),(1.5,0,-.2),34) if WHO=='flap' else camera(s,(-2,-7,1.9),(0,0,2.1),28); render(s,OUT+f'/v_{WHO}.png')
    camera(s,(-.35,-1.7,1.62),(0,0,1.5),30); s.render.resolution_x=s.render.resolution_y=700; render(s,OUT+f'/vf_{WHO}.png')
    camera(s,(1.1,2.2,1.6),(0,0,1.4),30); render(s,OUT+f'/vb_{WHO}.png')
else:
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bake.py')).read())
