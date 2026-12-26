# キャラ： python chars.py 名前,…|all  → kart/m/名前.bin.gz
# 立ち姿（A ポーズ）で つくる。足もとが 原点、前が +z、単位 m。頭は 大きめ（2.7頭身）
from sdf import *
import sys,math
from multiprocessing import Pool
OUT=os.path.dirname(os.path.abspath(__file__))+'/../../kart/m/'
SK={'a':(1.,.80,.66),'b':(.98,.72,.55),'c':(.80,.52,.36),'d':(1.,.86,.75)}
# 骨： 名 親 頭（場所）
def bones(P):
    w=P.get('w',1);hy=.45;ch=.60;nk=.775;sx=.165*w
    B=[('hip',-1,(0,hy,0)),('chest',0,(0,ch,0)),('head',1,(0,nk,0))]
    for s,q in((-1,'R'),(1,'L')):# +x が 左手
        i=len(B);B+=[('ua'+q,1,(s*sx,.715,0)),('fa'+q,i,(s*(sx+.115),.60,0)),('ha'+q,i+1,(s*(sx+.225),.485,.01))]
    for s,q in((-1,'R'),(1,'L')):
        i=len(B);B+=[('th'+q,0,(s*.085*w,.44,0)),('sh'+q,i,(s*.10*w,.245,.01)),('ft'+q,i+1,(s*.105*w,.075,0))]
    return B
HC=(0,1.085,0);HR=(.335,.325,.315)
def head():# あごの ほっそりした アニメの頭
    return U(ell((0,1.10,-.012),(.330,.312,.305)),ell((0,.995,.055),(.262,.205,.225)),ell((0,.90,.10),(.13,.115,.15)),k=.11)
def cloth(p): return 0
class Ch:
    def __init__(self,nm,**P): s=self;s.nm=nm;s.P=P;s.p=[];s.w=P.get('w',1);s.B=bones(P);s.bi={b[0]:i for i,b in enumerate(s.B)};s.dy=[]
    def bone(s,n,par,pos): s.bi[n]=len(s.B);s.B.append((n,s.bi[par],pos));return n
    def add(s,name,f,lo,hi,col,bn,tri=1800,h=.0105,mt=1,face=False,sig=.05,ln_=0): s.p.append(dict(name=name,f=f,lo=lo,hi=hi,col=col,bn=[bn] if isinstance(bn,str) else bn,tri=tri,h=h,mt=mt,face=face,sig=sig,ln=ln_))
    # ---- 共通の 体
    def body(s,top,pants,shoe,glove=(.94,.93,.9),sleeve=None,skin='a',long=True,skirt=None,belt=None,sole=(.9,.89,.86),short=False,trim=None):
        w=s.w;sk=SK[skin];s.sk=sk;hd=head();s.add('face',hd,(-.36,.74,-.34),(.36,1.43,.34),sk,'head',3000,.0125,2,face=True)
        s.add('ear',mir(U(ell((.325,1.05,-.01),(.035,.062,.045)))),(-.38,.97,-.08),(.38,1.13,.06),sk,'head',360,.009,2)
        s.add('neck',cap((0,.72,-.005),(0,.86,0),.062*w,.07),(-.1,.68,-.1),(.1,.9,.1),sk,['chest','head'],240,.011,2)
        tz=.80 if w<1.15 else .86
        T=U(ell((0,.665,0),(.158*w,.125,.112*w*tz/.8)),ell((0,.545,.004),(.148*w,.13,.118*w)),mir(sph((.125*w,.705,0),.062)),k=.05);s.torso=T
        s.add('top',T,(-.24*w,.42,-.18*w),(.24*w,.82,.18*w),top,['hip','chest'],1700,.0105,1,sig=.09)
        sl=sleeve or top
        for sg,q in((1,'L'),(-1,'R')):
            m=(lambda f:f) if sg>0 else fx;b=lambda n:s.B[s.bi[n+'L']][2];u,f,h=map(b,('ua','fa','ha'))
            if long: s.add('slv',m(U(cap((u[0]-.02,u[1]-.005,0),f,.066*w**.5,.058*w**.5),cap(f,(h[0]-.012,h[1]+.016,h[2]),.057*w**.5,.056*w**.5),k=.02)),(.1,.42,-.12) if sg>0 else(-.52,.42,-.12),(.52,.82,.12) if sg>0 else(-.1,.82,.12),sl,['ua'+q,'fa'+q],900,.0105,1,sig=.035)
            else:
                s.add('slv',m(cap((u[0]-.02,u[1]-.005,0),((u[0]+f[0])/2+.01,(u[1]+f[1])/2,0),.07*w**.5,.075*w**.5)),(.1,.56,-.12) if sg>0 else(-.42,.56,-.12),(.42,.82,.12) if sg>0 else(-.1,.82,.12),sl,'ua'+q,500,.0105,1)
                s.add('arm',m(U(cap(u,f,.042*w**.5,.041*w**.5),cap(f,h,.041*w**.5,.036*w**.5),k=.01)),(.1,.42,-.1) if sg>0 else(-.52,.42,-.1),(.52,.82,.1) if sg>0 else(-.1,.82,.1),sk,['ua'+q,'fa'+q],600,.0095,2,sig=.03)
            # 手袋： にぎりかけの 手（指4本＋親指）
            d=V(*h)-V(*f);d/=ln(d);side=V(0,0,1);out=np.cross(side,d);g=1.12*w**.35;c0=V(*h)+d*.045*g;fin=[cap(c0-d*.02+out*.0,c0+d*.01,.050*g,.054*g)]
            for k,zz in enumerate((-.039,-.013,.013,.039)): a=c0+d*.036*g+side*zz*g;fin.append(U(cap(a-d*.01,a+d*.034*g-out*.010,.0200*g,.0195*g),cap(a+d*.034*g-out*.010,a+d*.030*g-out*.050*g,.0195*g,.0165*g)))
            th_=c0+side*.040*g;fin.append(U(cap(th_-d*.01,th_+side*.030*g+d*.014-out*.012,.022*g,.021*g),cap(th_+side*.030*g+d*.014-out*.012,th_+side*.024*g+d*.030-out*.042*g,.020*g,.0165*g)))
            s.add('hand',m(U(*fin,k=.011)),(.32,.32,-.12) if sg>0 else(-.66,.32,-.12),(.66,.56,.15) if sg>0 else(-.32,.56,.15),glove if glove is not None else sk,'ha'+q,1500,.0065,1 if glove is not None else 2)
            if glove is not None: s.add('cuff',m(cyl(V(*h)-d*.012,V(*h)+d*.026,.066*g,.016)),(.3,.38,-.12) if sg>0 else(-.6,.38,-.12),(.6,.58,.12) if sg>0 else(-.3,.58,.12),trim or glove,'fa'+q,300,.009,1)
            t,k_,a=map(b,('th','sh','ft'));tk=.082*w**.8
            if short:
                s.add('pants',m(cap(V(*t)+V(0,.01,0),V(*t)*.42+V(*k_)*.58,tk,tk*.98)),(-.02,.2,-.14) if sg>0 else(-.26,.2,-.14),(.26,.56,.14) if sg>0 else(.02,.56,.14),pants,['hip','th'+q],600,.0105,1,sig=.05)
                s.add('leg',m(U(cap(t,k_,.055*w**.8,.050*w**.8),cap(k_,V(*a)+V(0,.0,0),.050*w**.8,.044*w**.8),k=.01)),(-.02,.03,-.12) if sg>0 else(-.24,.03,-.12),(.24,.52,.12) if sg>0 else(.02,.52,.12),s.P.get('sock',sk),['th'+q,'sh'+q],600,.0105,2 if 'sock' not in s.P else 1,sig=.03)
            else: s.add('pants',m(U(cap(V(*t)+V(0,.01,0),k_,tk,tk*.80),cap(k_,V(*a)+V(0,.012,0),tk*.80,tk*.78),k=.02)),(-.02,.03,-.14) if sg>0 else(-.26,.03,-.14),(.26,.56,.14) if sg>0 else(.02,.56,.14),pants,['hip','th'+q,'sh'+q],900,.0105,1,sig=.04)
            ax_=a[0];F=U(ell((ax_,.062,.045),(.072*w**.5,.060,.118)),cap((ax_,.09,-.01),(ax_,.135,-.012),.060*w**.5,.062*w**.5),k=.035);pl=half((0,-1,0),-.008);s.add('shoe',m(I(F,half((0,-1,0),-.022),.006)),(.0,0,-.14) if sg>0 else(-.24,0,-.14),(.24,.23,.2) if sg>0 else(.0,.23,.2),shoe,'ft'+q,900,.009,1)
            s.add('sole',m(I(off(F,.010),I(half((0,1,0),.034),half((0,-1,0),-.002),.004),.006)),(.0,-.01,-.15) if sg>0 else(-.24,-.01,-.15),(.24,.05,.2) if sg>0 else(.0,.05,.2),sole,'ft'+q,420,.0085,1)
        if belt is not None: s.add('belt',I(off(T,.010),I(half((0,1,0),.492),half((0,-1,0),-.452),.005),.006),(-.24*w,.43,-.2*w),(.24*w,.51,.2*w),belt,'hip',420,.0095,1)
    # ---- 髪：頭に かぶせる 帽子形＋束
    def hair(s,col,locks,front=.0,k=.022,base=.030,line=1.17,back=.96,tri=5200,extra=None,hole=None):
        cap_=off(ell(HC,HR),base);cut=U(I(half((0,0,1),.03),half((0,-1,0),-back)),I(half((0,0,1),.40),half((0,-1,0),-line)));f=I(cap_,cut,.02)
        L=[lock(*l[:3],**(l[3] if len(l)>3 else {'r0':.05})) for l in locks];g=lambda p:np.minimum.reduce([L_(p) for L_ in L]) if L else np.full(len(p),9.)
        def G(p):
            o=f(p)
            for L_ in L: o=sm(o,L_(p),k)
            if extra: o=sm(o,extra(p),k)
            return np.maximum(o,-hole(p)) if hole else o
        s.add('hair',G,(-.62,.45,-.66),(.62,1.72,.55),col,'head',tri,.0125,3)
    def go(s):
        F=[q['f'] for q in s.p];bb=[(V(*q['lo'])-.32,V(*q['hi'])+.32) for q in s.p]
        def fall(P):
            o=np.full(len(P),9.)
            for f,(a,b) in zip(F,bb):
                k=((P>a)&(P<b)).all(1)
                if k.any(): o[k]=np.minimum(o[k],f(P[k]))
            return o
        VV,NN,CC,AO,UV_,SI,SW,TT,T1=[],[],[],[],[],[],[],[],[];n0=0;J=[V(*b[2]) for b in s.B];ends={}
        for i,b in enumerate(s.B):
            c=[k for k,x in enumerate(s.B) if x[1]==i];e=J[c[0]] if c and not b[0] in('hip','chest','head') else None
            if b[0]=='chest': e=V(0,.76,0)
            if b[0]=='hip': e=V(0,.50,0)
            if b[0]=='head': e=V(0,1.1,0)
            if e is None: p=J[b[1]];d=J[i]-p;e=J[i]+d/ln(d)*.08
            ends[i]=e
        for q in s.p:
            v,n,t=surf(q['f'],q['lo'],q['hi'],q['h'],q['tri']);keep=fall(v+n*.006)>-.004;k=keep[t].any(1);t=t[k];u=np.unique(t);r=np.full(len(v),-1);r[u]=np.arange(len(u));v,n,t=v[u],n[u],r[t]
            v,n,t,col,_=paint(v,n,t,q['col'],q['mt']);col=col[:,:3];ids=[s.bi[b] for b in q['bn']]
            if len(ids)>1: d=np.stack([seg(v,J[i],ends[i]) for i in ids],1);w=np.exp(-((d-d.min(1,keepdims=True))/q['sig'])**1.3*2.2);w/=w.sum(1,keepdims=True)
            else: w=np.ones((len(v),1))
            si=np.zeros((len(v),4),int);sw=np.zeros((len(v),4));m=min(4,len(ids));od=np.argsort(-w,1)[:,:m];si[:,:m]=np.array(ids)[od];sw[:,:m]=np.take_along_axis(w,od,1);sw/=sw.sum(1,keepdims=True);sw=np.round(sw*255);sw[:,0]+=255-sw.sum(1)
            a=ao(fall,v,n,.75);uv=np.stack([(v[:,0])/.72+.5,(v[:,1]-.74)/.72],1)
            mt=np.full(len(v),q['mt']/8.);
            if q['face']: mt=np.where((n[:,2]>.05)&(v[:,2]>0),0.,mt)
            VV.append(v);NN.append(n);CC.append(np.c_[col,mt]);AO.append(a);UV_.append(uv);SI.append(si);SW.append(sw);TT.append(t+n0)
            if len(t)>240: v2,t2=None,fs.simplify(v.astype(np.float32),t.astype(np.int32),target_reduction=.72,agg=5);vv,tt=t2;from scipy.spatial import cKDTree;ix=cKDTree(v).query(vv)[1];tt=ix[tt];tt=tt[(tt[:,0]!=tt[:,1])&(tt[:,1]!=tt[:,2])&(tt[:,0]!=tt[:,2])];T1.append(tt+n0)
            else: T1.append(t+n0)
            n0+=len(v)
        m=dict(name='c',v=np.concatenate(VV),n=np.concatenate(NN),c=np.concatenate(CC),ao=np.concatenate(AO),uv=np.concatenate(UV_),si=np.concatenate(SI),sw=np.concatenate(SW),t=[np.concatenate(TT),np.concatenate(T1)])
        os.makedirs(OUT,exist_ok=True);z=write(OUT+s.nm+'.bin.gz',{'b':[[b[0],b[1],list(b[2])] for b in s.B],'s':s.P.get('s',1),'dy':s.dy},[m]);print(s.nm,'点',len(m['v']),'面',len(m['t'][0]),len(m['t'][1]),z//1000,'KB',flush=True)
R3=(.62,.055,.045);WH=(.90,.89,.86);BK=(.05,.05,.06);NV=(.06,.09,.22)
def L(a,b,c,r=.055,fl=.62,up=None,**k): return (a,b,c,dict(r0=r,fl=fl,up=up or (a[0]-HC[0],(a[1]-HC[1])*.6,a[2]-HC[2]),**k))
def goggles(s,y=1.30,col=(.10,.10,.12),lens=(1.,.55,.12),strap=(.09,.06,.05)):
    H_=off(ell(HC,HR),.058);b=I(H_,I(half((0,1,-.25),y+.028),half((0,-1,.25),-y+.028),.006),.006);s.add('strap',b,(-.46,1.05,-.46),(.46,1.45,.46),strap,'head',900,.011,1)
    for sg in(-1,1):
        c=V(sg*.105,y+.015,.335);ax=V(sg*.22,.32,1);ax/=ln(ax);s.add('gog',U(tor(c,ax,.073,.021),cyl(c-ax*.05,c+ax*.004,.078,.01),k=.008),tuple(c-.13),tuple(c+.13),col,'head',900,.0075,5);s.add('lens',at(ell((0,0,0),(.066,.066,.020)),c+ax*.004,np.array([np.cross([0,1,0],ax)/ln(np.cross([0,1,0],ax)),np.cross(ax,np.cross([0,1,0],ax)/ln(np.cross([0,1,0],ax))),ax]).T),tuple(c-.1),tuple(c+.1),lens,'head',300,.008,6)
    s.add('gogb',cap((-.04,y+.02,.352),(.04,y+.02,.352),.016),(-.08,y-.03,.3),(.08,y+.06,.4),col,'head',160,.007,5)
def scarf(s,col,tail=True,y=.79):
    s.add('scarf',U(disp(tor((0,y,.0),(0,1,.12),.108*s.w**.5,.050,1.15),lambda p:.006*np.sin(np.arctan2(p[:,0],p[:,2])*9+p[:,1]*60)),sph((.05,y-.03,.125),.044),k=.02),(-.2,y-.1,-.2),(.2,y+.1,.22),col,'chest',1300,.0095,1)
    if tail:
        a=s.bone('sc0','chest',(.02,y,-.13));b=s.bone('sc1','sc0',(.03,y-.10,-.22));c=s.bone('sc2','sc1',(.04,y-.17,-.33));s.dy+=['sc0','sc1','sc2']
        for z,dx in((0,0),(1,.07)): s.add('tail',lock((.0+dx*.3,y,-.11),(.02+dx,y-.05,-.26),(.05+dx*1.4,y-.24-z*.02,-.42),.052,.030,fl=.34,up=(.2,1,.6)),(-.1,y-.36,-.52),(.28,y+.1,-.04),col,['sc0','sc1','sc2'],700,.0095,1,sig=.05)
def hayate():
    s=Ch('hayate',s=1.0);s.body(top=lambda v,n:np.where((np.abs(v[:,:1])<.020)|((v[:,1:2]>.60)&(v[:,1:2]<.632)),V(*WH),V(*R3)),pants=NV,shoe=R3,sleeve=lambda v,n:np.where((v[:,1:2]>.585)&(v[:,1:2]<.625),V(*WH),V(*R3)),skin='a',belt=(.12,.07,.04),trim=(.62,.055,.045))
    s.add('collar',tor((0,.775,0),(0,1,.15),.092,.030,1.3),(-.16,.7,-.16),(.16,.85,.16),WH,'chest',700,.009,1)
    K=[]
    for x,dx,l in((-.17,-.09,.17),(-.085,-.055,.205),(0.0,.05,.22),(.085,.075,.195),(.17,.10,.16)): K.append(L((x*.8,1.385,.17),(x*1.25,1.34,.36),(x+dx,1.385-l,.352),.062,.55))# 前髪
    for sg in(-1,1): K+=[L((sg*.27,1.25,.12),(sg*.375,1.17,.20),(sg*.335,.985,.215),.055,.6),L((sg*.30,1.20,-.02),(sg*.42,1.12,.02),(sg*.40,.94,.03),.06,.6)]
    for a,y,l,up,r in((3.14,1.36,.30,.13,.10),(-2.72,1.27,.31,.09,.10),(2.72,1.27,.31,.09,.10),(-2.2,1.33,.27,.13,.09),(2.2,1.33,.27,.13,.09),(-2.35,1.12,.28,.0,.095),(2.35,1.12,.28,.0,.095),(3.14,1.13,.30,.02,.11),(-2.8,.99,.21,-.05,.075),(2.8,.99,.21,-.05,.075)):
        d=V(math.sin(a),0,math.cos(a));p=V(0,y,0)+d*.20;K.append(L(tuple(p),tuple(p+d*l*.62+V(0,up*.15,0)),tuple(p+d*l*1.08+V(0,up,0)),r,.62,bulge=.30))
    for x,z,dx,dz,h_ in((-.05,.10,-.05,.0,.17),(.10,.05,.14,-.05,.16),(-.13,.0,-.15,-.09,.15),(.02,-.06,.03,-.17,.17)): K.append(L((x,1.33,z),(x+dx*.4,1.35+h_*.72,z+dz*.3),(x+dx,1.36+h_,z+dz),.095,.66,up=(0,0,1),bulge=.25))
    s.hair((.23,.088,.033),K,line=1.215,k=.036,tri=6200);goggles(s,1.325);return s
def momo():
    pk=(.93,.36,.55);s=Ch('momo',w=.9,s=.90,sock=(.97,.95,.93));s.body(top=lambda v,n:np.where(v[:,1:2]>.60,V(*pk),V(*WH)),pants=pk,shoe=pk,sleeve=pk,skin='d',short=True,glove=WH,trim=pk)
    # スカート
    sk=S(I(cap((0,.56,0),(0,.30,0),.10,.235),I(half((0,1,0),.55),half((0,-1,0),-.33),.01),.01),cap((0,.52,0),(0,.29,0),.07,.215),.008);s.add('skirt',disp(sk,lambda p:.007*np.cos(np.arctan2(p[:,0],p[:,2])*14)*np.clip((.52-p[:,1])*6,0,1)),(-.3,.26,-.3),(.3,.6,.3),lambda v,n:np.where(v[:,1:2]<.362,V(*WH),V(*pk)),['hip','thL','thR'],2000,.0095,1,sig=.12)
    for sg in(-1,1): s.add('bow',lock((0,.735,.115),(sg*.06,.80,.14),(sg*.125,.72,.12),.032,.028,fl=.45,up=(0,0,1)),(-.18,.62,.05),(.18,.84,.2),(.98,.82,.35),'chest',300,.008,1)
    s.add('bowc',sph((0,.735,.128),.026),(-.05,.69,.09),(.05,.78,.17),(.98,.82,.35),'chest',120,.008,1)
    K=[]
    for x,dx,l in((-.20,-.06,.15),(-.12,-.03,.19),(-.04,-.01,.205),(.04,.01,.205),(.12,.03,.19),(.20,.06,.15)): K.append(L((x*.8,1.39,.16),(x*1.15,1.37,.345),(x+dx*.6,1.385-l,.352),.055,.55,r1=.008))
    for sg in(-1,1): K+=[L((sg*.27,1.25,.13),(sg*.39,1.15,.22),(sg*.335,.93,.20),.055,.6),L((sg*.29,1.22,-.02),(sg*.42,1.06,.02),(sg*.36,.84,.02),.075,.65),L((sg*.24,1.2,-.16),(sg*.36,1.02,-.20),(sg*.28,.80,-.16),.085,.7)]
    for x in(-.12,0,.12): K.append(L((x,1.2,-.24),(x*1.2,1.0,-.39),(x,.79,-.27),.09,.7))
    hc=(.98,.62,.70);s.hair(hc,K,line=1.24,base=.034)
    # うさぎの 耳（カチューシャ）
    s.add('band',I(off(ell(HC,HR),.052),I(half((0,0,1),.055),half((0,0,-1),-.015),.005),.006),(-.42,1.05,-.05),(.42,1.5,.12),WH,'head',700,.0095,1)
    for sg,q in((-1,'R'),(1,'L')):
        a=s.bone('er0'+q,'head',(sg*.12,1.42,.03));b=s.bone('er1'+q,'er0'+q,(sg*.17,1.60,.01));s.dy+=[a,b];E=lock((sg*.115,1.41,.03),(sg*.18,1.62,.04),(sg*.235,1.83,-.03),.062,.030,fl=.5,up=(0,0,1),bulge=.55);s.add('uear',E,(-.36,1.34,-.12) if sg<0 else(0,1.34,-.12),(0,1.92,.14) if sg<0 else(.36,1.92,.14),lambda v,n,sg=sg:np.where((n[:,2:3]>.62)&(np.abs(seg(v,(sg*.12,1.44,.05),(sg*.215,1.76,.0))[:,None])<.045),V(1,.55,.62),V(*WH)),[a,b],1300,.0095,1,sig=.06)
    return s
def gantetsu():
    s=Ch('gantetsu',w=1.32,s=1.10);ar=(.60,.43,.17);cl=(.20,.22,.27);s.body(top=cl,pants=(.13,.13,.17),shoe=(.27,.15,.075),skin='c',glove=(.30,.17,.085),belt=(.55,.40,.14),sleeve=cl)
    w=s.w;s.add('plate',I(off(U(ell((0,.665,0),(.158*w,.125,.112*w*.86/.8)),ell((0,.56,.004),(.15*w,.10,.12*w)),k=.05),.028),I(half((0,1,0),.765),half((0,-1,0),-.51),.012),.014),(-.28,.48,-.25),(.28,.8,.25),lambda v,n:np.where((np.abs(v[:,1:2]-.52)<.016)|(np.abs(v[:,1:2]-.75)<.018),V(.86,.63,.22),V(*ar)),'chest',1700,.0105,5)
    for sg,q in((-1,'R'),(1,'L')): s.add('pad',S(ell((sg*.255,.735,0),(.115,.095,.115)),half((0,1,0),.70),.02),(sg*.255-.15,.66,-.15),(sg*.255+.15,.86,.15),lambda v,n:np.where(v[:,1:2]<.728,V(.86,.63,.22),V(*ar)),['chest','ua'+q],700,.0095,5,sig=.1)
    # かぶと＋角
    H_=off(ell(HC,HR),.050);hel=I(H_,U(I(half((0,0,1),.05),half((0,-1,0),-.93)),half((0,-1,.10),-1.225),k=.05),.02);s.add('helm',U(hel,I(off(H_,.022),I(half((0,1,-.10),1.262),half((0,-1,.10),-1.212),.006),.006),k=.008),(-.45,.88,-.45),(.45,1.52,.45),lambda v,n:np.where((v[:,1:2]-.1*v[:,2:3]<1.268)&(v[:,1:2]-.1*v[:,2:3]>1.206),V(.86,.63,.22),V(*ar)),'head',3200,.0115,5)
    s.add('crest',I(I(off(H_,.045),half((1,0,0),.030)),I(half((-1,0,0),.030),half((0,-1,0),-1.25),.004),.008),(-.05,1.2,-.45),(.05,1.55,.45),(.86,.63,.22),'head',500,.009,5)
    for sg in(-1,1): s.add('horn',lock((sg*.33,1.24,.02),(sg*.60,1.22,.06),(sg*.56,1.56,.10),.082,.010,fl=1,bulge=.05),(-.75,1.1,-.12) if sg<0 else(.25,1.1,-.12),(-.25,1.65,.25) if sg<0 else(.75,1.65,.25),lambda v,n:np.where(v[:,1:2]>1.46,V(.45,.36,.25),V(.93,.87,.72)),'head',800,.0105,1);s.add('hring',tor((sg*.365,1.237,.022),(sg,-.05,.1),.078,.024),(sg*.365-.12,1.12,-.1),(sg*.365+.12,1.35,.14),(.86,.63,.22),'head',360,.0095,5)
    B=[L((sg*.16,.90,.24),(sg*.22,.83,.31),(sg*.13,.70,.27),.075,.6) for sg in(-1,1)]+[L((0,.88,.26),(0,.78,.35),(0,.63,.27),.085,.6)]+[L((sg*.27,.98,.10),(sg*.33,.88,.16),(sg*.25,.76,.17),.07,.6) for sg in(-1,1)]
    s.add('beard',U(*[lock(*b[:3],**b[3]) for b in B],ell((0,.885,.20),(.21,.075,.13)),k=.03),(-.4,.55,-.02),(.4,1.02,.42),(.30,.145,.055),'head',1700,.0115,3)
    s.add('must',U(lock((0,.955,.335),(-.10,.985,.34),(-.19,.915,.28),.036,.008,fl=.7,up=(0,0,1)),lock((0,.955,.335),(.10,.985,.34),(.19,.915,.28),.036,.008,fl=.7,up=(0,0,1)),k=.012),(-.24,.86,.2),(.24,1.03,.42),(.34,.165,.06),'head',700,.0085,3);return s
def luna():
    pu=(.27,.13,.58);s=Ch('luna',w=.94,s=.95);gd=(.98,.74,.22);s.body(top=pu,pants=(.07,.05,.15),shoe=(.16,.08,.33),skin='d',sleeve=pu,glove=(.96,.94,.98),trim=gd)
    ro=S(I(cap((0,.60,0),(0,.24,0),.11,.215),I(half((0,1,0),.60),half((0,-1,0),-.28),.01),.01),cap((0,.54,0),(0,.22,0),.08,.195),.008);s.add('robe',disp(ro,lambda p:.006*np.cos(np.arctan2(p[:,0],p[:,2])*10)*np.clip((.55-p[:,1])*5,0,1)),(-.3,.2,-.3),(.3,.64,.3),lambda v,n:np.where(v[:,1:2]<.315,V(*gd),V(*pu)),['hip','thL','thR'],2000,.0095,1,sig=.12)
    # ケープ
    cp=S(I(cap((0,.80,0),(0,.52,-.01),.085,.255),I(half((0,1,0),.80),half((0,-1,-.10),-.575),.01),.01),cap((0,.77,0),(0,.50,-.01),.06,.235),.008);s.add('cape',cp,(-.34,.5,-.34),(.34,.86,.34),lambda v,n:np.where(v[:,1:2]+.1*v[:,2:3]<.603,V(*gd),V(.14,.08,.34)),['chest','uaL','uaR'],1900,.0095,1,sig=.16)
    s.add('brooch',ell((0,.755,.125),(.034,.034,.018)),(-.06,.7,.08),(.06,.81,.17),gd,'chest',200,.007,5)
    K=[]
    for x,dx,l in((-.20,-.05,.14),(-.12,-.035,.185),(-.035,-.05,.21),(.05,.03,.20),(.13,.05,.18),(.205,.05,.14)): K.append(L((x*.8,1.38,.17),(x*1.2,1.36,.35),(x+dx,1.375-l,.352),.056,.55))
    for sg in(-1,1): K+=[L((sg*.27,1.25,.13),(sg*.40,1.12,.22),(sg*.36,.80,.20),.055,.55),L((sg*.29,1.22,.0),(sg*.44,1.02,.03),(sg*.40,.66,.02),.08,.6),L((sg*.24,1.2,-.16),(sg*.40,.98,-.22),(sg*.34,.56,-.20),.095,.65)]
    for x in(-.17,-.06,.06,.17): K.append(L((x,1.2,-.22),(x*1.2,.95,-.42),(x*1.1,.50,-.30),.095,.65))
    s.hair((.83,.82,.93),K,line=1.22)
    # とんがり帽子
    a=s.bone('ht0','head',(0,1.50,-.02));b=s.bone('ht1','ht0',(0,1.72,-.10));s.dy+=[a,b]
    br=I(ell((0,1.355,-.01),(.60,.060,.56)),lambda p:ln((p-V(0,1.34,-.01))/V(1.0,1,1))-9);br=disp(ell((0,1.36,-.01),(.60,.050,.55)),lambda p:.030*np.sin(np.arctan2(p[:,0],p[:,2])*3+.6)*np.clip(ln(p[:,[0,2]])*2-.6,0,1));cn=U(cap((0,1.38,-.01),(0,1.55,-.03),.345,.215),cap((0,1.55,-.03),(.02,1.74,-.09),.215,.115),cap((.02,1.74,-.09),(.10,1.86,-.20),.115,.035),k=.05);cn=I(cn,half((0,-1,0),-1.345),.01)
    s.add('hat',U(cn,br,k=.03),(-.68,1.2,-.64),(.68,1.98,.62),(.15,.085,.36),['head',a,b],3600,.013,1,sig=.09)
    s.add('hband',I(off(cn,.012),I(half((0,1,0),1.47),half((0,-1,0),-1.395),.006),.006),(-.42,1.36,-.42),(.42,1.51,.42),gd,'head',900,.0105,5)
    m=S(cyl((.0,1.435,.335),(.0,1.435,.40),.062,.008),cyl((.028,1.45,.30),(.028,1.45,.44),.050,.004),.004);s.add('moon',m,(-.1,1.35,.3),(.1,1.52,.42),(1.,.9,.5),'head',400,.0065,5);return s
ALL=dict(hayate=hayate,momo=momo,gantetsu=gantetsu,luna=luna)
def run(k): ALL[k]().go()
if __name__=='__main__':
    try:
        import chars2;ALL.update(chars2.ALL)
    except ImportError: pass
    a=sys.argv[1] if len(sys.argv)>1 else 'all';ks=list(ALL) if a=='all' else a.split(',')
    with Pool(min(4,len(ks))) as p: p.map(run,ks,1)
