# 人物（仮の体。Tripo の モデルが 来たら 差しかえる）：形の式（SDF）から 頭・体・服を 作り、髪は 束を ならべる。 python chars.py yuuen/p [名前,…]
import sys,json,os,gzip,numpy as np,time
from skimage.measure import marching_cubes
import fast_simplification as FS
from multiprocessing import Pool
from mk import nrm,spline
O=sys.argv[1] if len(sys.argv)>1 else '.';V=lambda *a:np.array(a,float);ln=lambda p:np.sqrt((p*p).sum(-1))
# 骨：名前、親、場所（立ち姿。前は +z、右手は −x）
def bones(s): # s＝背の倍率、b＝体つき
    B=[('hip',-1,V(0,.90,0)),('spine',0,V(0,1.02,0)),('chest',1,V(0,1.14,0)),('neck',2,V(0,1.315,-.012)),('head',3,V(0,1.385,.0)),
     ('armL',2,V(.128,1.262,-.01)),('foreL',5,V(.272,1.055,-.018)),('handL',6,V(.392,.872,.0)),('gripL',7,V(.432,.800,.008)),
     ('armR',2,V(-.128,1.262,-.01)),('foreR',9,V(-.272,1.055,-.018)),('handR',10,V(-.392,.872,.0)),('gripR',11,V(-.432,.800,.008)),
     ('legL',0,V(.076,.865,0)),('shinL',13,V(.082,.475,.012)),('footL',14,V(.084,.080,-.012)),('legR',0,V(-.076,.865,0)),('shinR',16,V(-.082,.475,.012)),('footR',17,V(-.084,.080,-.012)),
     ('hairB',4,V(0,1.46,-.085)),('hairS',4,V(0,1.40,.02)),('skirt',0,V(0,.90,0))]
    return B
BN=bones(1);BI={b[0]:i for i,b in enumerate(BN)};J={b[0]:b[2] for b in BN}
# --- 形の式
def seg(p,a,b,r0,r1,sq=None):
    a,b=np.asarray(a,float),np.asarray(b,float);d=b-a;q=p-a;t=np.clip((q@d)/(d@d),0,1);v=q-t[...,None]*d
    if sq is not None: v=v/np.asarray(sq,float)
    return (ln(v)-(r0+(r1-r0)*t))*(1 if sq is None else min(sq))
def ell(p,c,r): r=np.asarray(r,float);q=(p-c)/r;k=ln(q);return (k-1)*k/np.maximum(ln(q/r),1e-6)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def sU(k,*L): 
    o=L[0]
    for x in L[1:]: o=su(o,x,k)
    return o
def smx(a,b,k): return -su(-a,-b,k)
mir=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
# 体の たての 断面：高さ→(横の半径, 奥の半径, 前後)。だえんの ならびを つなぐ
def loft(p,T,sx=1.,add=0.):
    T=np.array(T,float);y=p[...,1];rx=np.interp(y,T[:,0],T[:,1])*sx+add;rz=np.interp(y,T[:,0],T[:,2])*sx+add;cz=np.interp(y,T[:,0],T[:,3]);x,z=p[...,0],p[...,2]-cz;k=np.sqrt((x/rx)**2+(z/rz)**2);d=(k-1)*np.minimum(rx,rz)*.92;return np.maximum(d,np.maximum(T[0,0]-y,y-T[-1,0]))
def smooth(T,n=60): # 表を なめらかに
    T=np.array(T,float);from scipy.interpolate import PchipInterpolator as PI;y=np.linspace(T[0,0],T[-1,0],n);return np.c_[y,PI(T[:,0],T[:,1:])(y)]
def torso(b): m=b=='m';return smooth([(.80,.110,.082,-.006),(.86,.136 if not m else .125,.098 if not m else .092,-.010),(.93,.132 if not m else .124,.094,-.006),(1.02,.098 if not m else .112,.074 if not m else .080,.002),(1.10,.108 if not m else .124,.080 if not m else .086,.004),(1.18,.121 if not m else .138,.090 if not m else .092,.006),(1.25,.122 if not m else .142,.078,-.004),(1.30,.075,.052,-.010),(1.33,.045,.042,-.010)])
def head(p):
    # アニメの 頭：丸い 頭の鉢 ＋ 下あごへ 細くなる 顔。鼻は 小さな 三角の 山だけ
    q=p-V(0,1.46,0);sk=ell(q,V(0,.030,-.010),(.0885,.094,.098));y=q[...,1];x=np.abs(q[...,0]);z=q[...,2]
    w=np.interp(y,[-.104,-.101,-.093,-.078,-.055,-.024,.02,.05],[.010,.024,.040,.0575,.0745,.0835,.0875,.088]);f=np.interp(y,[-.104,-.092,-.074,-.045,-.01,.03,.07],[.060,.070,.076,.0805,.084,.0870,.080]);b=np.interp(y,[-.108,-.08,-.04,.0],[.035,.020,-.02,-.05])
    # 顔の 断面：前が 平たい だえん
    zc=(f-b)*.0+.0;k=((x/w)**2.35+(np.maximum(z-0.0,0)/f)**2.35)**(1/2.35);kb=((x/w)**2+(np.maximum(-z,0)/np.maximum(.05,.06))**2)**.5;d=np.where(z>0,(k-1)*np.minimum(w,f)*.9,(kb-1)*np.minimum(w,.06)*.9);d=np.maximum(d,np.maximum(-.104-y,y-.05))
    h=su(sk,d,.022);n=seg(q,V(0,-.030,.081),V(0,-.043,.0905),.0030,.0042);h=su(h,n,.010)
    e=mir(q);er=ell(e,V(.089,-.018,-.004),(.010,.026,.016));h=su(h,er,.006);return h
def arm(p,r=1.,to=1.,add=0.): # 腕（左右とも）
    q=mir(p);a,b,c=J['armL'],J['foreL'],J['handL'];d=su(seg(q,a,b,.0365*r+add,.0295*r+add),seg(q,b,c,.0300*r+add,.0205*r+add),.012);return d
def hand(p):
    q=mir(p);c=J['handL'];g=J['gripL'];ax=nrm(g-c);sd=nrm(np.cross(ax,V(0,0,1)));fw=np.cross(sd,ax);pl=seg(q,c+ax*.012,c+ax*.060,.020,.025,(1,1,1));
    pq=np.stack([(q-c)@sd,(q-c)@ax,(q-c)@fw],-1);palm=ell(pq,V(0,.046,0),(.0155,.046,.034));L=[seg(q,c+ax*-.01,c+ax*.02,.0195,.020)]
    F=[]
    for i,(o,l) in enumerate(((.0255,.060),(.0088,.069),(-.0085,.064),(-.0245,.050))):
        a=c+ax*.078+fw*o;m=a+ax*l*.52+fw*o*.10-sd*.004*-1;e=m+ax*l*.46-sd*-.012;F.append(su(seg(q,a,m,.0092,.0084),seg(q,m,e,.0084,.0066),.004))
    f=np.minimum.reduce(F);t0=c+ax*.022+fw*.026;t1=t0+ax*.030+fw*.020;t2=t1+ax*.030+fw*.006;th=su(seg(q,t0,t1,.0125,.0100),seg(q,t1,t2,.0100,.0076),.006);return sU(.010,palm,*L,th,) if 0 else su(su(su(palm,L[0],.014),th,.010),f,.007)
def leg(p,r=1.,add=0.,b='f'):
    q=mir(p);h,k,f=J['legL'],J['shinL'],J['footL'];return sU(.03,seg(q,h,k,(.068 if b=='f' else .066)*r+add,.0445*r+add),seg(q,k+V(0,.0,0),k*.62+f*.38+V(0,0,-.010),.0435*r+add,.0455*r+add),seg(q,k*.62+f*.38+V(0,0,-.010),f,.0430*r+add,.0275*r+add))
def neckf(p): return seg(p,V(0,1.28,-.012),V(0,1.40,-.008),.040,.036)
def folds(p,a=.0035,f=60.,s=0.,y0=0.): # 布の しわ：ひじは 輪に つまり、すそは たてに 落ち、わきから ななめに 引かれる
    q=mir(p);x,y,z=p[...,0],p[...,1],p[...,2];A,E,C=J['armL'],J['foreL'],J['handL'];rd=lambda h:(1-np.abs(np.sin(h)))**2-.23
    u=(q-A)@nrm(C-A);el=ln(E-A);v=(q-A)@nrm(np.cross(nrm(C-A),V(0,0,1)));arm_=np.clip((q[...,0]-.150)/.05,0,1);e=np.exp(-((u-el)/.062)**2)+.55*np.exp(-((u-ln(C-A))/.05)**2)
    r1=rd(u*78+v*26+z*30+np.sin(z*40+s)*.7)*e*arm_
    lo=np.clip((1.10-y)/.16,0,1)*np.clip((y-y0-.03)/.04,0,1);r2=rd(np.arctan2(z,x)*7+y*9+np.sin(y*21+s)*.5)*lo*(1-arm_);r3=rd((y-1.20)*46+q[...,0]*70)*np.exp(-(((q[...,0]-.112)/.034)**2+((y-1.17)/.05)**2))*(1-arm_*.6)
    lg=np.clip((.80-y)/.05,0,1);r4=rd(y*70+z*34+np.sin(x*50)*.6)*(np.exp(-((y-.48)/.07)**2)+.6*np.exp(-((y-.13)/.05)**2))*lg
    return -a*1.15*(r1*(1-lg)+r2*.75*(1-lg)+r3*.8+r4)
def ring(p,y,T,w=.012,h=.012,add=0.,sx=1.): T=np.array(T);return loft(p,np.array([(y-h,*(np.interp(y,T[:,0],T[:,k]) for k in(1,2,3))),(y+h,*(np.interp(y,T[:,0],T[:,k]) for k in(1,2,3)))]),sx,w+add)
# --- 服：名前→[(形, 色の番号, 重みの くせ, ますの 細かさ)]。色 0 はだ 1 髪 2 上着 3 下 4 くつ 5 さし色 6 白 7 髪かざり 8 上着の下 9 こい色
def cloth(st,b):
    T=torso(b);L=[];cut=[] # cut＝はだを けずる 形
    def add(f,c,w='',h=.006,cover=True): L.append((f,c,w,h)); cut.append(f) if cover else 0
    sleeve=lambda t0,t1,r,ad:(lambda p:_sl(p,t0,t1,r,ad))
    def _sl(p,t0,t1,r,ad): # 肩からの 長さ t（0〜1 ひじ、2 手首）
        q=mir(p);a,e,c=J['armL'],J['foreL'],J['handL'];X=np.array([a-V(.03,-.004,0),e,c]);d1=nrm(e-a);d2=nrm(c-e)
        d=seg(q,a,a+(e-a)*min(t1,1),.0375*r+ad,.034*r+ad+(.008 if t1<1 else 0))
        if t1>1: d=su(d,seg(q,e,e+(c-e)*(t1-1),.034*r+ad,.0275*r+ad*1.25),.012)
        end=a+(e-a)*t1 if t1<=1 else e+(c-e)*(t1-1);dd=d1 if t1<=1 else d2;d=smx(d,(q-end)@dd-.002,.006);hole=seg(q,end-dd*.0,end+dd*.05,(.030 if t1<=1 else .0235)*r+ad*.8,(.034 if t1<=1 else .026)*r+ad);return smx(d,-hole,.004)
    def top(t1,ad=.010,y0=.90,flare=0.,col=2,neck=.052,r=1.05,wr=.003,vn=0.):
        def f(p):
            y=p[...,1];Tq=T.copy();Tq[:,1]+=ad+flare*np.clip((1.02-Tq[:,0])/.12,0,1);Tq[:,2]+=ad+flare*np.clip((1.02-Tq[:,0])/.12,0,1);d=loft(p,Tq[(Tq[:,0]>=y0-.02)]);d=np.maximum(d,y0-y);s=_sl(p,0,t1,r,ad*.8);d=su(d,s,.026);d=d+folds(p,wr,55,0.,y0);nk=seg(p,V(0,1.30,.0),V(0,1.42,.02+vn),neck,neck+.012);d=smx(d,-nk,.008)
            if vn: d=smx(d,-seg(p,V(0,1.33,.07),V(0,1.33-vn*2.2,.13),.034,.004),.006)
            hem=loft(p,Tq[:3]*[1,.9,.9,1]);hh=loft(p-V(0,y0-.86-.03,0),np.array([(.80,.10,.075,0),(.89,.128,.092,0)]),1,ad*.2);return smx(d,-hh,.006)
        return f
    def skirt(y1,y0,r0,r1,pl=0,fz=1.):
        r1=r1+.018
        def f(p):
            y=p[...,1];t=np.clip((y1-y)/(y1-y0),0,1);a=np.arctan2(p[...,2],p[...,0]);w=(r0+(r1-r0)*t**.85)*(1+.0*a);w=w+pl*t*np.sin(a*14)*.5+(.010*np.sin(a*5+1)*t if not pl else 0);rr=np.sqrt(p[...,0]**2+(p[...,2]/(.80+.14*t))**2);d=(rr-w)*.72;d=np.abs(d)-.0045;return smx(d,np.maximum(y-y1,y0-y),.004)
        return f
    def pants(y0,ad=.012,r=1.05,fl=0.,hp=.007):
        def f(p):
            q=mir(p);y=p[...,1];Tq=T.copy();Tq[:,1:3]+=hp;d=loft(p,Tq[Tq[:,0]<=.985]);k,ft,h=J['shinL'],J['footL'],J['legL'];l=sU(.03,seg(q,h+V(-.006 if hp<.01 else 0,0,0),k,(.063 if hp<.01 else .070)*r+ad*.4,.052*r+ad),seg(q,k,ft,.052*r+ad,(.040+fl)*r+ad));d=su(d,l,.03);d=d+folds(p,.0025,48,1.)*np.clip((.62-np.abs(y-.47)*2.),.2,1);end=smx(d,y0-y,.005);ho=seg(q,V(ft[0]+(k[0]-ft[0])*(y0-ft[1])/(k[1]-ft[1]),y0,0),V(ft[0],y0-.05,-.0),.040*r+ad*.8 if y0>.3 else (.034+fl)*r+ad*.8,.045*r+ad);return smx(end,-ho,.004)
        return f
    def shoes(h=.105,sole=.018):
        def f(p):
            q=mir(p);x0=J['footL'][0];s=su(ell(q,V(x0+.002,.036,.048),(.041,.036,.078)),seg(q,V(x0,.052,-.018),V(x0,h,-.014),.040,.037),.03);s=np.maximum(s,sole-p[...,1]);s=smx(s,p[...,1]-h,.006);return smx(s,-seg(q,V(x0,h-.02,-.014),V(x0,h+.03,-.014),.030,.031),.004)
        def g(p): q=mir(p);x0=J['footL'][0];z=p[...,2]-.024;x=q[...,0]-x0-.002;w=.0405+.004*np.sin(z*30);d=np.sqrt((x/w)**2+(np.abs(z)/.104)**2.6)-1;return smx(d*w,np.abs(p[...,1]-.011)-.011,.004)
        add(f,4,'',.005);add(g,6,'',.005)
    def boots(h=.27):
        def f(p): q=mir(p);x0=J['footL'][0];s=sU(.03,ell(q,V(x0+.002,.036,.044),(.043,.038,.078)),seg(q,V(x0,.05,-.016),V(.083,h,.0),.043,.052));s=smx(s,p[...,1]-h,.004);s=np.maximum(s,.016-p[...,1])+folds(p,.0015,90);return smx(s,-seg(q,V(.083,h-.04,.0),V(.083,h+.02,.0),.040,.047),.004)
        def g(p): q=mir(p);x0=J['footL'][0];z=p[...,2]-.022;x=q[...,0]-x0-.002;w=.043;d=np.sqrt((x/w)**2+(np.abs(z)/.104)**2.6)-1;return smx(d*w,np.abs(p[...,1]-.010)-.010-.012*(z<-.03),.004)
        add(f,4,'',.0055);add(g,9,'',.005)
    def socks(h,c=6): add(lambda p:np.maximum(leg(p,1.02,.0035,b),p[...,1]-h),c,'',.006)
    band=lambda y,c,w=.012,h=.012,ad=0.:add(lambda p:ring(p,y,T,w,h,ad),c,'',.006,False)
    def collar(c=6,r=.056):
        def f(p): q=p-V(0,1.300,-.004);d=np.sqrt((q[...,0]/r)**2+(q[...,2]/(r*.92))**2)-1;y=q[...,1]-.022*np.clip(-q[...,2]/.05,-1,1)*.5;d=np.abs(d*r*.9-np.clip(y,-.02,.03)*-.25)-.0045;d=np.maximum(d,np.abs(y-.008)-.020);return np.maximum(d,-seg(p,V(0,1.31,.05),V(0,1.27,.09),.010,.018))
        add(f,c,'neck',.004,False)
    def tie(c=5): add(lambda p:np.minimum(su(ell(mir(p),V(.026,1.262,.093),(.026,.017,.010)),ell(p,V(0,1.262,.096),(.010,.010,.010)),.006),ell(mir(p),V(.014,1.222,.098),(.010,.034,.006))),c,'chest',.0035,False)
    def sailor():
        def f(p):
            y=p[...,1];x=np.abs(p[...,0]);d=np.abs(sU(.03,loft(p,T,1,.020),arm(p,1.,add=.012)))-.0035;xi=np.clip((y-1.175)*.46,0,1);fr=np.maximum(np.maximum(xi-x,x-xi-.052*np.clip((y-1.165)/.05,0,1)),1.175-y);bk=np.maximum(x-.112,1.175-y);z=p[...,2]+.002;rg=np.where(z>0,fr,bk);d=smx(d,rg,.003);return np.maximum(d,-seg(p,V(0,1.28,-.0),V(0,1.42,.01),.049,.062))
        add(f,5,'',.0045,False)
    if st=='sailor': top(.62,.012,.915,.006);add(top(.62,.009,.905,.017),2);add(skirt(.955,.60,.112,.205,.030),3,'skirt',.0055);sailor();tie(7);socks(.36,9);shoes()
    elif st=='hood':
        add(top(1.92,.016,.845,.022,r=1.04,wr=.0060),2);add(pants(.40,.016,1.15),3);socks(.17);shoes(.12)
        add(lambda p:smx(np.abs(sU(.02,ell(p,V(0,1.285,-.055),(.098,.052,.068)),seg(mir(p),V(.045,1.29,.02),V(.012,1.262,.078),.024,.016)))-.006,-seg(p,V(0,1.33,-.02),V(0,1.42,.0),.060,.075),.006),2,'chest',.005,False);add(lambda p:np.minimum(seg(mir(p),V(.022,1.262,.096),V(.026,1.16,.114),.0032,.0036),ell(mir(p),V(.026,1.155,.115),(.0055,.010,.0055))),6,'chest',.0035,False);add(lambda p:np.maximum(np.abs(loft(p,T,1,.039))-.004,np.maximum(np.maximum(np.abs(p[...,1]-.97)-.055,np.abs(p[...,0])-.085+.3*np.maximum(p[...,1]-.97,0)),-p[...,2])),5,'spine',.0045,False)
    elif st=='dress': add(top(.42,.009,.98,.0,r=1.0,neck=.056),2);add(skirt(1.035,.50,.100,.245,.0),2,'skirt',.006);band(1.03,5,.016,.014);collar(6,.058);boots(.24);socks(.30)
    elif st=='tee': add(top(.70,.011,.86,.022,r=1.05,wr=.0055),2);add(pants(.092,.014,1.05,.004),3);shoes(.10);band(.862,5,.024,.006) if 0 else 0
    elif st=='jacket':
        add(top(.6,.008,.90,.0,col=8),8);jk=top(1.95,.017,.90,.008,r=1.03,wr=.0062,neck=.058);add(lambda p:smx(jk(p),-np.maximum(np.abs(p[...,0])-.034-.10*np.clip(1.28-p[...,1],0,.4)*0-.045*np.clip((p[...,1]-1.12)/.16,0,1),-p[...,2]+.02),.006),2);add(pants(.092,.010,1.02),3);shoes(.12);collar(5,.064);band(.905,5,.026,.018,.0)
    elif st=='overall':
        add(top(1.55,.009,.90,.0,r=1.0,wr=.0052,col=8),8);add(pants(.16,.016,1.08,.008,.017),3);add(lambda p:np.maximum(np.maximum(np.abs(loft(p,T,1,.021))-.004,np.maximum(np.maximum(.96-p[...,1],p[...,1]-1.205),np.abs(p[...,0])-.082)),-p[...,2]),3,'chest',.0045,False);add(lambda p:np.minimum(np.maximum(np.maximum(np.abs(loft(p,T,1,.022))-.004,np.abs(np.abs(p[...,0])-.066)-.0125),1.18-p[...,1]),ell(mir(p),V(.066,1.19,.112),(.010,.010,.006))),3,'chest',.0045,False);add(lambda p:ell(mir(p),V(.066,1.192,.120),(.008,.008,.005)),5,'chest',.003,False);boots(.18)
    elif st=='yukata':
        add(top(1.55,.011,.90,.0,r=1.12,wr=.004,vn=.045),2);add(lambda p:_yu(p),2,'',.0055)
        def _yu(p): q=mir(p);a,e,c=J['armL'],J['foreL'],J['handL'];m=(a*.35+e*.65);d=np.abs((q-m)@nrm(np.cross(nrm(c-a),V(0,0,1)))-0)-.0;ax=nrm(c-a);u=(q-a)@ax;v=(q-a)@V(0,-1,0);dn=nrm(V(0,-1,0)-ax*(V(0,-1,0)@ax));w=(q-a)@dn;t=(q-a)[...,2];return smx(np.maximum(np.abs(u-.27)-.105,np.maximum(np.abs(w-.085)-.085,np.abs(t+.012)-.030)),-1e3*np.ones_like(u),.01)*.9
        add(lambda p:smx(loft(p,smooth([(.10,.124,.108,0),(.40,.134,.117,.004),(.70,.152,.125,.0),(.90,.156,.117,-.006),(1.0,.115,.09,0)]))+folds(p,.002,30),-loft(p,smooth([(.06,.105,.092,0),(.2,.105,.092,0)])),.006),2,'skirt',.0065);band(1.045,5,.020,.052);band(1.045,7,.025,.010);add(lambda p:sU(.02,ell(mir(p),V(.055,1.075,-.128),(.055,.036,.022)),ell(p,V(0,1.07,-.135),(.022,.026,.022)),ell(mir(p),V(.035,1.00,-.125),(.024,.055,.012))),5,'spine',.005,False);add(lambda p:np.maximum(np.minimum(seg(p,V(.045,1.315,.02),V(-.028,1.10,.112),.012,.014),seg(p,V(-.045,1.315,.02),V(.02,1.12,.108),.012,.014)),-1),6,'chest',.004,False)
        def geta(p): q=mir(p);x0=J['footL'][0];return np.minimum(np.maximum(np.maximum(np.abs(q[...,0]-x0)-.044,np.abs(p[...,2]-.022)-.112),np.abs(p[...,1]-.026)-.008),np.maximum(np.maximum(np.abs(q[...,0]-x0)-.042,np.abs(np.abs(p[...,2]-.02)-.045)-.010),np.abs(p[...,1]-.010)-.012))
        add(geta,4,'',.005,False);add(lambda p:seg(mir(p),V(.084,.052,.082),V(.052,.062,.0),.006,.006),5,'',.004,False)
    elif st=='cardi':
        add(top(.6,.008,.93,.0,col=8),8);jk=top(1.98,.015,.83,.021,r=1.0,wr=.0055,neck=.062);add(lambda p:smx(jk(p),-np.maximum(np.abs(p[...,0])-.030-.05*np.clip((p[...,1]-1.10)/.2,0,1),-p[...,2]+.02),.006),2);add(skirt(.965,.44,.110,.190,.0),3,'skirt',.0055);collar(6,.056);tie(5);socks(.40,6);shoes(.09)
    return L,cut
# --- 面にする
def mesh(f,lo,hi,h,chunk=48):
    n=np.ceil((hi-lo)/h).astype(int)+1;ax=[lo[i]+np.arange(n[i])*h for i in range(3)];D=np.empty(n,'f4')
    # あらい ますで 先に 見て、面の 近くだけ 細かく 計算する
    m=4;nc=-(-n//m);cx=[lo[i]+(np.arange(nc[i])*m+(m-1)/2)*h for i in range(3)];gc=np.stack(np.meshgrid(*cx,indexing='ij'),-1);dc=f(gc);from scipy.ndimage import maximum_filter,minimum_filter
    near=(np.abs(dc)<m*h*2.2)|((maximum_filter(dc,3)>0)&(minimum_filter(dc,3)<0));D[:]=np.repeat(np.repeat(np.repeat(dc,m,0),m,1),m,2)[:n[0],:n[1],:n[2]];nf=np.repeat(np.repeat(np.repeat(near,m,0),m,1),m,2)[:n[0],:n[1],:n[2]];k=np.argwhere(nf)
    for i in range(0,len(k),400000): q=k[i:i+400000];D[q[:,0],q[:,1],q[:,2]]=f((lo+q*h)[None])[0]
    if D.min()>0 or D.max()<0: return np.zeros((0,3)),np.zeros((0,3)),np.zeros((0,3),int)
    v,t,_,_=marching_cubes(D,0.,spacing=(h,)*3);v=v+lo;e=h*.5;N=np.stack([f(v+V(*(e*(j==k) for k in range(3))))-f(v-V(*(e*(j==k) for k in range(3)))) for j in range(3)],1);return v,nrm(N),t[:,::-1]
def boxof(f,h0=.02):
    lo,hi=V(-.62,-.01,-.36),V(.62,1.62,.36);ax=[np.arange(lo[i],hi[i],h0) for i in range(3)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1);k=np.argwhere(f(g)<h0*1.1)
    if not len(k): return None
    return lo+k.min(0)*h0-h0*1.2,lo+k.max(0)*h0+h0*1.2
SEG=[('hip','spine',.10),('spine','chest',.10),('chest','neck',.11),('neck','head',.05),('head',V(0,1.55,0),.10)]+[x for s in 'LR' for x in((f'arm{s}',f'fore{s}',.036),(f'fore{s}',f'hand{s}',.030),(f'hand{s}',f'grip{s}',.030),(f'grip{s}',None,.03),(f'leg{s}',f'shin{s}',.060),(f'shin{s}',f'foot{s}',.040),(f'foot{s}',None,.04))]
def weights(P,k=''):
    if k in('chest','head','neck','spine','hairB','hairS'): I=np.zeros((len(P),4),'u1');I[:,0]=BI[k];return I,np.tile([255,0,0,0],(len(P),1)).astype('u1')
    W=np.zeros((len(P),len(BN)))
    for a,b,r in SEG:
        A=J[a];Bp=(J[b] if isinstance(b,str) else b) if b is not None else (A+nrm(J['gripL']-J['handL'])*V(1 if a[-1]=='L' else -1,1,1)*.07 if a[:4]=='grip' else A+V(0,-.05,.11));d=Bp-A;q=P-A;t=np.clip((q@d)/(d@d),0,1);D=ln(q-t[:,None]*d);w=1/(np.maximum(D/r,.25)**5+1e-4)
        if a[-1]=='L' and a!='hip': w=w*(P[:,0]>-.002)
        if a[-1]=='R': w=w*(P[:,0]<.002)
        if a[:3]=='arm': w=w*np.clip((np.abs(P[:,0])-.075)/.07,0,1)
        if a[:3]=='leg': w=w*np.clip((.93-P[:,1])/.12,0,1)
        W[:,BI[a]]=w
    if k=='skirt':
        y0,y1=P[:,1].min(),P[:,1].max();t=np.clip((y1-.03-P[:,1])/(y1-y0),0,1);L=np.clip(.5+P[:,0]/.10,0,1);W[:]=0;W[:,0]=np.clip(1-t*2.2,0,1)+.12;W[:,BI['legL']]=L*np.minimum(t*2.4,1.1);W[:,BI['legR']]=(1-L)*np.minimum(t*2.4,1.1);W[:,BI['skirt']]=t*.30;s=np.clip((.50-P[:,1])/.3,0,1);W[:,BI['shinL']]=L*s*.5;W[:,BI['shinR']]=(1-L)*s*.5
    I=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,I,1);w=w/w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);return I.astype('u1'),q.clip(0,255).astype('u1')
# --- 髪：束（先細り・レンズの 断面）
SC=V(0,1.490,-.012);SR=V(.0935,.099,.104)
LOD=0
def lock(path,w,th,twist=0.,n=9,out=None,m=7,taper=(.55,1.,.95,.75,0.)):
    if LOD: n=max(4,n//2);m=5
    p=spline(path,5);l=np.r_[0,np.cumsum(ln(np.diff(p,axis=0)))];l/=l[-1];t=np.linspace(0,1,n);p=np.stack([np.interp(t,l,p[:,k]) for k in range(3)],1);d=nrm(np.gradient(p,axis=0));o=nrm((p-SC)*V(1,.45,1)) if out is None else np.tile(out,(n,1));sd=nrm(np.cross(d,o));o=np.cross(sd,d);tp=np.interp(t,np.linspace(0,1,len(taper)),taper);a=np.arange(m)/m*2*np.pi
    ca,sa=np.cos(a),np.sin(a);sh=np.sign(ca)*np.abs(ca)**1.15;P=p[:,None]+(sd[:,None]*(sh*w)[None,:,None]+o[:,None]*((sa*th)*np.where(sa>0,1.,.35))[None,:,None])*tp[:,None,None];N=nrm(sd[:,None]*(ca/w)[None,:,None]+o[:,None]*(sa/th*np.where(sa>0,1,.6))[None,:,None]);i=(np.arange(n-1)[:,None]*m+np.arange(m)).ravel();j=(np.arange(n-1)[:,None]*m+(np.arange(m)+1)%m).ravel();F=np.r_[np.c_[i,j,j+m],np.c_[i,j+m,i+m]];Pf=P.reshape(-1,3);Nf=N.reshape(-1,3);cr=np.cross(Pf[F[:,1]]-Pf[F[:,0]],Pf[F[:,2]]-Pf[F[:,0]]);bad=(cr*Nf[F].sum(1)).sum(1)<0;F[bad]=F[bad][:,::-1];ed=np.abs(sh);T=np.repeat(t,m);return Pf,Nf,F,np.stack([T,np.tile(ed,n)],1)
def onhead(th,ph,k=1.): # th 上からの 角、ph 前＝0 左＋
    return SC+V(np.sin(th)*np.sin(ph),np.cos(th),np.sin(th)*np.cos(ph))*SR*k
def hair(st,seed):
    r=np.random.default_rng(seed);L=[];back=[]
    cr=onhead(.42,np.pi,1.05) # つむじ
    def fall(ph,th1,ln_,w,out=.02,b='head',curl=0.,k=1.07,th0=.30,tk=.011,sw=0.):
        a=onhead(th0,ph,1.02);m=onhead((th0+th1)/2,ph,k+.02);e=onhead(th1,ph,k);dr=V(np.sin(ph+sw),0,np.cos(ph+sw));P=[a,m,e]
        if ln_>0:
            for q in np.linspace(.34,1,3): P.append(e+V(0,-ln_*q,0)+dr*(out*np.sin(q*2.4)+curl*q*q)+V(np.cos(ph),0,-np.sin(ph))*sw*ln_*q*.6)
        L.append((lock(P,w,tk),b))
    # 後ろと 横
    N={'bob':(26,.115,.030),'long':(30,.40,.030),'short':(24,.030,.028),'twin':(24,.02,.026),'pony':(24,.0,.026),'wolf':(28,.12,.026),'bun':(24,.0,.026),'curl':(26,.10,.032)}[st]
    for i in range(N[0]):
        ph=np.pi+(i/(N[0]-1)-.5)*3.9+r.normal(0,.03);sd=abs(((ph+np.pi)%(2*np.pi))-np.pi);l=N[1]*r.uniform(.85,1.1)
        if st in('bob','curl'): l*=.75+.35*np.clip((sd-1.1)/1.5,0,1)*0+.25
        if st=='long': l*=.70+.30*np.clip((sd-1.25)/1.2,0,1)
        if st=='wolf': l*=.5+.7*np.clip((sd-1.4)/1.2,0,1)
        fall(ph,1.95 if st not in('twin','pony','bun') else 1.85,max(l,.001)*(1 if l>.005 else 0),N[2]*r.uniform(.85,1.1),out=.012 if st!='wolf' else .034*r.uniform(.4,1.3),b='hairB' if N[1]>.09 and sd>1.7 else 'hairS' if N[1]>.09 else 'head',curl={'bob':-.030,'curl':.030*(-1)**i,'long':.010}.get(st,0.) if st!='wolf' else .05*r.uniform(0,1),th0=.35)
    # 上の おおい
    for i in range(18): ph=i/18*2*np.pi+r.normal(0,.05);a=cr+V(0,.002,0);m=onhead(.8,ph,1.09);e=onhead(1.45 if abs(((ph+np.pi)%(2*np.pi))-np.pi)>.9 else 1.12,ph,1.075);L.append((lock([a,(a+m)/2+V(0,.012,0),m,e],.030,.010,n=8,taper=(.35,.9,1,.8,.1)),'head'))
    # 前髪：目の 上まで。まん中と 横で 長さを かえる
    FB={'bob':[(-.88,.078,.35),(-.58,.060,.30),(-.27,.052,.28),(.02,.060,.16),(.30,.050,-.22),(.60,.058,-.30),(.90,.078,-.4)],'long':[(-.85,.075,.5),(-.55,.058,.4),(-.28,.050,.32),(-.02,.046,.22),(.24,.050,.10),(.50,.055,-.22),(.80,.070,-.42)],'short':[(-.80,.052,-.5),(-.52,.054,-.45),(-.22,.058,-.4),(.08,.054,-.35),(.38,.050,-.3),(.66,.050,-.35),(.90,.05,-.4)],'wolf':[(-.85,.070,.3),(-.55,.062,.55),(-.25,.068,.50),(.02,.040,.3),(.26,.060,-.45),(.55,.064,-.4),(.84,.070,-.3)]}
    FB['twin']=FB['bob'];FB['pony']=FB['long'];FB['bun']=FB['long'];FB['curl']=FB['wolf']
    for ph,l,sl in FB[st]:
        for q,(dw,dl) in enumerate(((0,1.),(.10*r.choice([-1,1]),r.uniform(.45,.75)),(.05*r.choice([-1,1]),r.uniform(.70,.9)))):
            p0=ph+dw;a=onhead(.62,p0*.72,1.07);m=onhead(1.05,p0*.92,1.12);e=onhead(1.36,p0,1.11);t=e+V(np.sin(p0+sl)*.010-sl*-.018,-l*dl,.004*np.cos(p0));L.append((lock([a,m,e,t],.0215*(1,.62,.7)[q],.0085+.0015*(q==0),n=9,taper=(.6,1.,1.,.8,.0)),'head'))
    # 顔の よこの 毛
    for s in(-1,1):
        for k,(ph,l,w) in enumerate(((1.12,.135,.0165),(1.30,.115,.017),(1.5,.09,.018))):
            if st=='short': l*=.45
            if st in('long','twin'): l*=1.25
            a=onhead(.8,s*ph,1.07);m=onhead(1.3,s*ph,1.10);e=onhead(1.62,s*ph,1.10);L.append((lock([a,m,e,e+V(s*.004,-l*.5,.006),e+V(-s*.010,-l,.012)],w,.008,n=11),'hairS' if l>.08 else 'head'))
    if st=='twin':
        for s in(-1,1):
            c=onhead(1.25,s*2.1,1.12);
            for i in range(9): a=i/9*6.283;o=V(np.cos(a)*.022,0,np.sin(a)*.022);e=c+V(s*(.085+.02*np.cos(a)),-.34*r.uniform(.85,1.1),-.02+.02*np.sin(a));L.append((lock([c,c+V(s*.045,.008,-.012)+o,c+V(s*.085,-.13,-.02)+o*1.7,e],.022,.013,n=12),'hairS'))
    if st=='pony':
        c=onhead(1.0,np.pi,1.13)
        for i in range(12): a=i/12*6.283;o=V(np.cos(a)*.024,np.sin(a)*.012,0);e=c+V(.03*np.cos(a),-.33*r.uniform(.8,1.1),-.075+.02*np.sin(a));L.append((lock([c,c+V(0,.016,-.045)+o,c+V(0,-.10,-.095)+o*1.7,e],.023,.013,n=12,out=V(0,.3,-1)),'hairB'))
    if st=='bun':
        c=onhead(.75,np.pi,1.0)+V(0,.035,-.03)
        for i in range(10): a=i/10*6.283;o=V(np.cos(a),0,np.sin(a))*.045;L.append((lock([c+V(0,.040,0),c+o*.8+V(0,.026,0),c+o+V(0,-.006,0),c+o*.6+V(0,-.034,0)],.021,.011,n=8,out=None,taper=(.4,1,1,.8,.4)),'head'))
    P=[];N_=[];F=[];U=[];I=[];W=[];o=0
    # 下じき：頭の 鉢を おおう
    def cap(p): d=ell(p,SC,SR*1.035);q=p-V(0,1.46,0);return smx(d,-np.maximum(np.maximum(q[...,1]-.062,.028-q[...,2]),-1),.01) if 0 else np.maximum(d,-(np.maximum(-(q[...,2]-.030-np.clip(q[...,1]-.050,0,1)*3.0),0)*1.+np.where(q[...,2]>.030+np.clip(q[...,1]-.050,0,1)*3.0,.05,-(.030+np.clip(q[...,1]-.05,0,1)*3-q[...,2]))) )
    v,n,t=mesh(lambda p:np.maximum(np.maximum(ell(p,SC,SR*1.03),1.41-p[...,1]),np.minimum(p[...,2]-.022,1.515+.02-p[...,1])),V(-.12,1.38,-.14),V(.12,1.62,.12),.006);P.append(v);N_.append(n);F.append(t);U.append(np.c_[np.full(len(v),.25),np.zeros(len(v))]);i,w=weights(v,'head');I.append(i);W.append(w);o=len(v)
    for (p,n,f,u),b in L:
        P.append(p);N_.append(n);F.append(f+o);o+=len(p);U.append(u);i=np.zeros((len(p),4),'u1');w=np.zeros((len(p),4),'u1');k=np.clip((u[:,0]-.35)/.5,0,1) if b!='head' else u[:,0]*0;i[:,0]=BI['head'];i[:,1]=BI[b];w[:,1]=(k*255).astype('u1');w[:,0]=255-w[:,1];I.append(i);W.append(w)
    return [np.concatenate(x) for x in(P,N_,F,U,I,W)]
CH=[ # 名前、体つき、背、服、髪、種
 ('nagi','f',1.00,'sailor','bob',1),('riku','m',1.08,'hood','short',2),('mio','f',.97,'dress','twin',3),('haru','m',1.10,'jacket','wolf',4),('kana','f',1.02,'overall','pony',5),('sena','m',1.04,'tee','curl',6),('yuzu','f',.99,'yukata','bun',7),('shiori','f',1.04,'cardi','long',8)]
def smoo(v,F,n): # ちぢまない ならし（Taubin）
    from scipy.sparse import coo_matrix,diags
    E=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(v),)*2).tocsr();A=((A+A.T)>0).astype(float);D=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(n): v=v+.55*(D@v-v);v=v-.57*(D@v-v)
    return v
def build(a):
    global LOD
    a,LOD=a;n,b,s,st,hs,sd=a;t0=time.time();CL,cut=cloth(st,b);out=[]
    T=torso(b);hands=lambda p:hand(p)
    def skin(p):
        d=sU(.018,loft(p,T),neckf(p));d=su(d,arm(p,1. if b=='f' else 1.12),.03);d=su(d,leg(p,1.,0,b),.02);d=su(d,hand(p),.010);x=mir(p);d=su(d,ell(x,V(.084,.032,.045),(.034,.028,.070)),.02);return d
    def skinc(p):
        d=skin(p);
        for f in cut: d=np.maximum(d,-(f(p)+.0006))
        return d
    # 内がわの 服は 外の 服の 中で けずる（つき出さない）
    OUT=[f for f,c,w,h in CL if c==2 and w!='skirt']
    def under(f): return lambda p:np.maximum(f(p),-(np.minimum.reduce([g(p) for g in OUT])+.0006))
    if st in('hood','tee','jacket','cardi'): CL=[((under(f) if c==8 or (c==3 and w=='') else f),c,w,h) for f,c,w,h in CL]
    fine=lambda h:h*(.62 if h>=.005 else .8)
    parts=[(skinc,0,'',.0055),(head,10,'head',.0036)]+CL
    for f,c,w,h in parts:
        bx=boxof(f)
        if bx is None: continue
        h=fine(h) if c!=10 else h;v,N,F=mesh(f,bx[0],bx[1],h)
        if not len(v): continue
        if c!=10: v=smoo(v,F,6)
        q=dict(target_reduction=((.95 if c!=10 else .80) if not LOD else (.987 if c!=10 else .95)))
        v2,F2=FS.simplify(v.astype('f4'),F.astype('u4'),**q,agg=4);e=.0012;g=lambda p:f(p);N=nrm(np.stack([g(v2+V(e,0,0))-g(v2-V(e,0,0)),g(v2+V(0,e,0))-g(v2-V(0,e,0)),g(v2+V(0,0,e))-g(v2-V(0,0,e))],1));cr=np.cross(v2[F2[:,1]]-v2[F2[:,0]],v2[F2[:,2]]-v2[F2[:,0]]);bad=(cr*N[F2].sum(1)).sum(1)<0;F2=F2.astype(int);F2[bad]=F2[bad][:,::-1]
        # 小さな 切れはしを 捨てる
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as CCo
        k,lb=CCo(coo_matrix((np.ones(len(F2)*2),(np.r_[F2[:,0],F2[:,1]],np.r_[F2[:,1],F2[:,2]])),shape=(len(v2),)*2),directed=False);cn=np.bincount(lb);keep=cn[lb]>24;mp=np.cumsum(keep)-1;F2=mp[F2[keep[F2].all(1)]];v2=v2[keep];N=N[keep]
        if not len(v2): continue
        # 影の たまり：ほかの部品への 近さ
        ao=np.ones(len(v2));pp=v2+N*.022
        for g2,c2,_,_ in parts:
            if g2 is f and c!=0: continue
            ao=np.minimum(ao,np.clip((g2(pp)+.004)/.022,0,1))
        I,W=weights(v2,w);out.append((v2,N,F2,np.full(len(v2),c),ao,np.c_[v2[:,0]*0,v2[:,0]*0],I,W))
    P,N,F,U,I,W=hair(hs,sd);out.append((P,N,F,np.full(len(P),1),np.ones(len(P)),U,I,W));o=0;Fs=[]
    for x in out: Fs.append(x[2]+o);o+=len(x[0])
    P,N,C,A,U,I,W=[np.concatenate([x[k] for x in out]) for k in(0,1,3,4,5,6,7)];F=np.concatenate(Fs);print(n,LOD,len(P),len(F),{int(c):int((C[F[:,0]]==c).sum()) for c in np.unique(C)},round(time.time()-t0,1),flush=True)
    return n+('_l' if LOD else ''),s,b,P,N,C,A,U,I,W,F
if __name__=='__main__':
    os.makedirs(O,exist_ok=True);S=[c for c in CH if len(sys.argv)<3 or c[0] in sys.argv[2].split(',')]
    with Pool(4) as p: R=p.map(build,[(c,l) for c in S for l in(0,1)],chunksize=1)
    J_=dict(bones=[[b[0],b[1],*b[2].round(4).tolist()] for b in BN],ch={})
    if len(S)<len(CH) and os.path.exists(O+'/ch.json'): J_['ch']=json.load(open(O+'/ch.json'))['ch']
    for n,s,b,P,N,C,A,U,I,W,F in R:
        L=[P.astype('<f4'),np.c_[np.round(N*127),np.zeros(len(N))].astype('i1'),np.c_[C,np.clip(A*255,0,255),np.clip(U*255,0,255)].astype('u1'),I,W,F.astype('<u4' if len(P)>65535 else '<u2')];buf=b'';e=[]
        for a in L: a=a.tobytes();e.append([len(buf),len(a)]);buf+=a+b'\0'*(-len(a)%4)
        open(f'{O}/{n}.bin.gz','wb').write(gzip.compress(buf,7));J_['ch'][n]=dict(s=s,b=b,n=len(P),f=F.size,e=e)
    json.dump(J_,open(O+'/ch.json','w'),separators=(',',':'))
