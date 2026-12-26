# 8人の 体。 python3 chars.py 出力.bin   高さ 約1.1マス。骨の番号は B、色は CH。
from geo import *
import sys
B={n:i for i,n in enumerate('root hips chest head uaL laL haL uaR laR haR thL shL ftL thR shR ftR a1 a2 b1 b2 t1 t2'.split())}
BP=[(0,0,0),(0,.27,0),(0,.37,0),(0,.525,0),(.112,.462,0),(.196,.375,.0),(.262,.285,.012),(-.112,.462,0),(-.196,.375,0),(-.262,.285,.012),(.066,.26,0),(.072,.165,0),(.076,.07,0),(-.066,.26,0),(-.072,.165,0),(-.076,.07,0),(.1,1.0,0),(.15,1.12,0),(-.1,1.0,0),(-.15,1.12,0),(0,.29,-.1),(0,.3,-.24)]
PA=[-1,0,1,2,2,4,5,2,7,8,1,10,11,1,13,14,3,16,3,18,1,20]
HC=np.array([0,.775,.0])# 頭の まん中
SKIN='#ffe0cb'
# ---- 頭の 面（方向 → 位置）。あごは 小さく、ほおは やわらかく ----
def H(d,k=1.):
    d=nz(np.asarray(d,float));x,y,z=d[...,0],d[...,1],d[...,2];lo=np.clip(-y,0,1);w=1-.13*lo**3+.045*np.exp(-((y+.42)/.26)**2);zz=1-.16*lo**2.4;ay=np.where(y<0,.226,.262)
    return np.stack([x*.272*w,y*ay,np.where(z>0,z*.243*zz+.016*lo**2,z*.262*zz)],-1)*k
def D(az,el):a,e=np.radians(az),np.radians(el);return np.stack([np.cos(e)*np.sin(a),np.sin(e)*np.ones_like(a),np.cos(e)*np.cos(a)],-1)
class Ch:
    def __init__(s):s.P=[]
    def add(s,p,col,bone,mat=2,line=1.,bias=0.,spec=0.,w=None,sph=0.):
        """bone=名前 か [(名前,重さ関数(v,t))…]  sph=丸い光に よせる"""
        n=p['n']
        if sph:q=nz(p['v']-HC);n=nz(n*(1-sph)+q*sph)
        N=len(p['v']);I=np.zeros((N,4),int);WW=np.zeros((N,4))
        if isinstance(bone,str):I[:,0]=B[bone];WW[:,0]=1
        else:
            for k,(b,f) in enumerate(bone):I[:,k]=B[b];WW[:,k]=np.clip(f(p['v'],p['t']),0,1)
            WW/=np.maximum(WW.sum(1,keepdims=True),1e-6)
        c=np.asarray([hexc(col)]*N) if isinstance(col,str) else np.asarray(col);s.P.append((p['v'],n,p['f'],c,I,WW,np.tile([mat,line*100,bias*127+128,spec*255],(N,1))));return s
    def both(s,p,col,bl,br,**k):s.add(p,col,bl,**k);s.add(mirror(p),col,br,**k)
    def out(s,frac=1):
        o=0;V=[];N_=[];F=[];C=[];I=[];W=[];X=[]
        for v,n,f,c,i,w,x in s.P:
            if frac<1:v,f,(n,c,i,w,x)=lite(v,f,(n,c,i,w,x),frac)
            V.append(v);N_.append(n);F.append(f+o);C.append(c);I.append(i);W.append(w);X.append(x);o+=len(v)
        return dict(p=(np.concatenate(V),'f'),n=((np.concatenate(N_)*32767),'h'),f=(np.concatenate(F).ravel(),'I' if o>65535 else 'H'),c=(np.concatenate(C)*255+.5,'B'),i=(np.concatenate(I),'B'),w=(np.round(np.concatenate(W)*255),'B'),x=(np.clip(np.concatenate(X),0,255),'B'))
def ab(a,b,t0,t1):return [(a,lambda v,t:1-sm(t0,t1,t)),(b,lambda v,t:sm(t0,t1,t))]
# ---- 体 ----
def body(c,o):
    jk,tr,pn,gl,bt,sl=o['jk'],o['tr'],o['pn'],o['gl'],o['bt'],o.get('sl','#3a2f3c');acc=o.get('ac','#ffd23a')
    # 胴（すそが ひろがる 上着）
    y=[.245,.262,.30,.35,.41,.465,.505,.53];rx=[.128,.150,.146,.130,.124,.116,.088,.052];rz=[.104,.122,.118,.105,.100,.092,.072,.046]
    tw=[('hips',lambda v,t:1-sm(.30,.40,v[:,1])),('chest',lambda v,t:sm(.30,.40,v[:,1]))]
    c.add(loft([(0,q,0) for q in y],rx,rz,up=(0,0,1),n=22,m=30),jk,tw)
    c.add(loft([(0,.243,0),(0,.252,0),(0,.268,0),(0,.276,0)],[.132,.156,.157,.146],[.108,.128,.129,.118],n=8,m=30),tr,'hips')
    # 前の 合わせ
    c.add(loft([(0,.27,.121),(0,.31,.121),(0,.36,.107),(0,.42,.102),(0,.47,.094)],[.015]*5,[.006]*5,up=(0,0,1),n=12,m=8),tr,tw,line=.6)
    # おび と 金具（みんな おそろい）
    c.add(loft([(0,.318,0),(0,.324,0),(0,.350,0),(0,.356,0)],[.139,.146,.142,.133],[.113,.120,.116,.107],n=8,m=30),o.get('be','#5b3a2c'),'hips')
    c.add(ell((0,.337,.122),(.034,.030,.014),12,18),acc,'hips',mat=3,spec=.8);c.add(ell((0,.337,.134),(.019,.017,.008),8,14),o.get('bu','#3b3f5c'),'hips',mat=3,line=.4)
    # えり
    c.add(loft([(0,.488,.0),(0,.503,0),(0,.530,.0),(0,.538,0)],[.100,.112,.098,.080],[.084,.095,.083,.066],n=8,m=26),tr,'chest')
    # うで
    sh=[(.088,.470,-.004),(.128,.452,-.004),(.168,.410,-.004),(.205,.362,.0),(.236,.322,.006)];aw=[('chest',lambda v,t:1-sm(.0,.22,t)),('uaL',lambda v,t:sm(0,.22,t)*(1-sm(.5,.8,t))),('laL',lambda v,t:sm(.5,.8,t))];awr=[(a.replace('L','R'),f) for a,f in aw]
    p=loft(sh,[.044,.054,.051,.053,.056],[.044,.054,.051,.053,.056],n=16,m=16)
    c.add(p,o.get('sv',jk),aw);q=mirror(p);c.add(q,o.get('sv',jk),awr)
    d=nz(np.array([.031,-.040,.006]));w0=np.array([.236,.322,.006]);p=loft([w0-d*.016,w0-d*.008,w0+d*.014,w0+d*.022],[.054,.064,.064,.050],n=8,m=18);c.both(p,tr,'laL','laR')
    # 手ぶくろ：丸い ミトン。親指だけ 分ける（指を こまかく 作らない）
    h0=np.array([.268,.281,.012])
    def fg(q):
        a=sE(q,h0+[.006,-.010,.002],(.066,.070,.062));b=sC(q,h0+[-.020,.004,.045],h0+[-.030,.030,.078],.026,.024);w=sC(q,h0-d*.045,h0,.044,.05);return smin(smin(a,b,.022),w,.02)
    g=sdf(fg,h0-.13,h0+.13,.0075,.42);c.both(g,gl,'haL','haR',mat=2,spec=.12)
    p=loft([h0-d*.050,h0-d*.044,h0-d*.026,h0-d*.020],[.052,.063,.063,.052],n=8,m=18);c.both(p,o.get('gc','#ffffff'),'haL','haR')
    # 足
    p=loft([(.058,.275,0),(.066,.235,0),(.070,.19,.0),(.073,.145,.002)],[.066,.070,.064,.056],[.072,.074,.066,.058],n=14,m=18)
    c.add(ell((0,.262,0),(.122,.042,.100),12,24),pn,'hips');lw=[('hips',lambda v,t:1-sm(.0,.3,t)),('thL',lambda v,t:sm(0,.3,t)*(1-sm(.5,.85,t))),('shL',lambda v,t:sm(.5,.85,t))];c.add(p,pn,lw);c.add(mirror(p),pn,[(a.replace('L','R'),f) for a,f in lw])
    def bo(q):
        a=sE(q,np.array([.078,.052,.034]),(.064,.052,.094));b=sC(q,(.075,.06,-.006),(.073,.142,-.004),.055,.060);e=smin(a,b,.035);return smax(e,.016-q[...,1],.008)
    g=sdf(bo,(-.02,-.02,-.12),(.18,.23,.16),.0075,.42);sp=[('ftL',lambda v,t:1-sm(.085,.14,v[:,1])),('shL',lambda v,t:sm(.085,.14,v[:,1]))];c.add(g,bt,sp,spec=.18);c.add(mirror(g),bt,[(a.replace('L','R'),f) for a,f in sp],spec=.18)
    def so(q):a=sE(q*[1,0,1]+[0,.02,0],np.array([.078,.02,.034]),(.068,.05,.099));b=sE(q*[1,0,1]+[0,.02,0],np.array([.075,.02,-.006]),(.058,.05,.062));return smax(smin(a,b,.02),np.abs(q[...,1]-.012)-.013,.006)
    g=sdf(so,(-.01,-.02,-.09),(.17,.05,.16),.0065,.4);c.both(g,sl,'ftL','ftR')
    p=loft([(.073,.150,-.003),(.073,.157,-.003),(.073,.180,-.003),(.073,.186,-.003)],[.058,.068,.068,.056],n=8,m=18);c.both(p,o.get('bc',tr),'shL','shR')
def tube(c,pts,r,col,bone,n=20,m=12,e=1,**k):c.add(loft(pts,r,n=n,m=m,e=e,up=(0,0,1)),col,bone,**k)
# ---- 頭 ----
def head(c,skin=SKIN,ears=True):
    n,m=40,56;th=np.linspace(-PI/2,PI/2,n);ph=np.arange(m)/m*2*PI;d=np.stack([np.cos(th)[:,None]*np.sin(ph),np.sin(th)[:,None]*np.ones(m),np.cos(th)[:,None]*np.cos(ph)],-1);v=H(d).reshape(-1,3)+HC;f=grid(d,True,True);q=dict(v=v,f=f,n=vnorm(v,f),t=v[:,1])
    c.add(q,skin,'head',mat=0,sph=.55)
    if ears:
        g=ell(HC+[.268,-.045,-.012],(.030,.050,.038),14,16);c.both(g,skin,'head','head',mat=0)
        g=ell(HC+[.284,-.045,-.004],(.018,.032,.022),10,12);c.both(g,'#f3b9a4','head','head',mat=0,line=0)
def cap(c,col,k=1.075,lo=((0,42),(35,34),(62,4),(85,-14),(120,-34),(180,-46)),ridge=.006,rn=22,mat=1,sph=.45,bone='head',line=1,thick=.03):
    """頭に そった かみの 土台。lo=(方位,下のはし)"""
    m=96;az=np.arange(m)/m*360;a=np.abs((az+180)%360-180);L=np.interp(a,[q[0] for q in lo],[q[1] for q in lo]);n=22;t=np.linspace(0,1,n)[:,None];el=90+(L-90)*t;kk=k+ridge*np.cos(np.radians(az*rn))*np.sin(t*PI*.5)*3;d=D(np.broadcast_to(az,(n,m)),el);v=H(d)*kk[...,None]
    inn=H(d[-1:])*(k-thick-.03);v=np.concatenate([v,inn]);f=grid(v,True);v=v.reshape(-1,3)+HC;c.add(dict(v=v,f=f,n=vnorm(v,f),t=v[:,1]),col,bone,mat=mat,sph=sph,line=line)
def clump(c,a0,e0,a1,e1,w,col,th=None,l0=.03,lm=.13,l1=.06,bend=0.,bone='head',n=16,tip=.0,drop=0.,sph=.4,line=1.,e=.8,prof=(.55,1.0,.98,.80,.45,.0)):
    """かみの束：頭の面に そって 根元(a0,e0)から 先(a1,e1)へ。bend=横に しなる"""
    t=np.linspace(0,1,n);az=a0+(a1-a0)*t+bend*np.sin(t*PI);el=e0+(e1-e0)*t;l=np.interp(t,[0,.45,1],[l0,lm,l1]);l=smo([l0,(l0+lm)/2+.02,lm,(lm+l1)/2+.01,l1],n);d=D(az,el);p=H(d)*(1+l)[:,None];p[:,1]-=drop*t**2;W_=smo(prof,n).clip(.0)*w;W_[-1]=tip*w+.0005;th=th or w*.42;Tn=smo([.6,1,1,.85,.5,.0],n).clip(0)*th;Tn[-1]=.0005
    q=loft(p+HC,W_,Tn,up=nz(d),n=n,m=12,e=e,flat=.45);c.add(q,col,bone,mat=1,sph=sph,line=line)
def strand(c,pts,w,col,bone,th=None,prof=(.5,1,1,.75,.0),n=18,up=(0,0,1),line=1.,mat=1,e=.85):
    W_=smo(prof,n).clip(0)*w;W_[-1]=.0006;c.add(loft(pts,W_,W_*(th or .55),up=up,n=n,m=12,e=e),col,bone,mat=mat,line=line,sph=0)
def hood(c,col,trim,k=1.20,op=66,tilt=8,inner='#5a4350',rim=.024,back=1.0,neck=True):
    """ずきん：前が まるく 開いた 殻"""
    m=64;n=26;ph=np.arange(m)/m*2*PI;R=rot('x',np.radians(-tilt))
    def at(th,ph,k):
        x=np.sin(th)*np.sin(ph);y=np.sin(th)*np.cos(ph);z=np.cos(th);d=np.stack([x,y,z],-1)@R.T;return H(d)*np.asarray(k)[...,None]+np.stack([x*0,np.where(y<0,-.012*np.sin(th),0),np.where(z<0,z*.02*back,0)],-1)
    o=np.radians(op)*(1+.05*np.cos(ph)-.02*np.cos(2*ph));t=np.linspace(0,1,n)[:,None];th=o+(PI-.02-o)*t;v=at(th,np.broadcast_to(ph,(n,m)),k*(1+.02*np.sin(t*PI)));q=dict(v=v.reshape(-1,3)+HC,f=grid(v,True,True),t=np.zeros(n*m));q['n']=vnorm(q['v'],q['f']);c.add(q,col,'head',sph=.25)
    th=o+(PI*.62-o)*t;v=at(th,np.broadcast_to(ph,(n,m)),k-.05);f=grid(v,True,False);q=dict(v=v.reshape(-1,3)+HC,f=f,t=np.zeros(n*m));q['n']=vnorm(q['v'],q['f']);c.add(q,inner,'head',line=0)
    r=at(o,ph,k-.015)+HC;r=np.concatenate([r,r[:1]]);T=nz(np.gradient(r,axis=0));a=np.arange(10)/10*2*PI;U=nz(r-HC);S_=np.cross(U,T);P=r[:,None]+rim*(S_[:,None]*np.cos(a)[None,:,None]+U[:,None]*np.sin(a)[None,:,None]*.8);f=grid(P,True);v=P.reshape(-1,3);g=vnorm(v,f)
    if (g*(v-np.repeat(r,10,0))).sum()<0:f=f[:,::-1];g=-g
    c.add(dict(v=v,f=f,n=g,t=np.zeros(len(v))),trim,'head')
def scarf(c,col,col2=None,tail=1):
    c.add(loft([(0,.487,0),(0,.497,0),(0,.528,0),(0,.548,0),(0,.556,0)],[.105,.132,.140,.124,.095],[.090,.116,.122,.108,.080],n=12,m=28),col,'chest')
    if tail:strand(c,[(.05,.51,-.10),(.075,.47,-.16),(.085,.39,-.20),(.095,.30,-.21)],.044,col2 or col,[('chest',lambda v,t:1-sm(0,.35,t)),('t1',lambda v,t:sm(0,.35,t)*(1-sm(.5,.9,t))),('t2',lambda v,t:sm(.5,.9,t))],th=.35,prof=(.7,1,1.05,1.1,1.0),mat=2)
def bangs(c,col,L,**k):
    for a in L:clump(c,*a[:5],col,**{**k,**(a[5] if len(a)>5 else {})})
# ---- 8人 ----
CH=[]
def char(f):CH.append(f);return f
@char
def ponta(c):# たぬき印の 食いしんぼう。茶色の ぼさぼさ髪＋葉っぱの ぼうし
    body(c,dict(jk='#e0793a',tr='#fff1d6',pn='#5b4a3e',gl='#fff6e6',bt='#7a4a2e',bc='#ffc94a',gc='#ffc94a',be='#4a3328'));head(c);col='#7a4a30'
    cap(c,col,1.09)
    bangs(c,col,[(-8,66,-34,8,.070,dict(bend=-6)),(4,68,-10,1,.074,dict(bend=-5)),(12,68,16,4,.070,dict(bend=5)),(24,64,42,8,.066,dict(bend=6)),(-24,62,-58,2,.062),(38,58,64,0,.060)])
    bangs(c,col,[(-62,40,-78,-34,.056,dict(l1=.10)),(62,40,78,-34,.056,dict(l1=.10)),(-90,30,-100,-38,.066,dict(l1=.13)),(90,30,100,-38,.066,dict(l1=.13)),(-125,30,-130,-48,.085,dict(l1=.16)),(125,30,130,-48,.085,dict(l1=.16)),(-160,30,-165,-54,.090,dict(l1=.17)),(160,30,165,-54,.09,dict(l1=.17)),(180,30,180,-50,.09,dict(l1=.2))])
    # ぼうし（丸い 耳あてつき）
    cap(c,'#a9683a',1.17,((0,50),(40,47),(80,40),(180,30)),0,mat=2,sph=.2);L=HC+H(D(0,48),1.13);
    R=[HC+H(D(a,b),1.165) for a,b in zip(np.linspace(-180,180,49),np.interp(np.abs(np.linspace(-180,180,49)),[0,40,80,180],[49,46,39,29]))];tube(c,R,[.026]*49,'#fff1d6','head',n=49,m=10)
    for s,b in((1,'a1'),(-1,'b1')):
        d=D(s*42,58);p=HC+H(d,1.18);c.add(ell(p+d*.045,(.066,.066,.036),16,20,rot('z',-s*.5)),'#7c4726',b);c.add(ell(p+d*.050+[0,0,.022],(.040,.040,.022),12,16,rot('z',-s*.5)),'#f0c79a',b,line=.4)
    # 葉っぱ
    p0=HC+H(D(0,70),1.18);p0=HC+H(D(0,82),1.16);strand(c,[p0+[0,.0,-.02],p0+[.02,.09,-.01],p0+[.05,.17,.03],p0+[.10,.22,.075]],.085,'#69b244','head',th=.12,prof=(.10,.9,1.0,.62,0),up=(-.15,.35,.9),mat=2);tube(c,[p0+[0,.0,-.008],p0+[.02,.09,.002],p0+[.045,.155,.040]],[.010,.008,.005],'#3f7a2c','head',n=8,m=8,line=.4)
    # しっぽ（まだら）
    T=[(0,.29,-.10),(0,.27,-.18),(.0,.31,-.27),(0,.40,-.32)];tw=[('t1',lambda v,t:1-sm(.3,.7,t)),('t2',lambda v,t:sm(.3,.7,t))];p=loft(T,[.035,.075,.088,.004],n=26,m=16);tt=p['t'];cc=np.where(((tt*4.6).astype(int)%2==1)[:,None],hexc('#5a3822'),hexc('#b07443'));c.add(p,cc,tw)
@char
def mimi(c):# うさぎずきん。ももいろの髪
    body(c,dict(jk='#fff3f4',tr='#ff8fae',pn='#8c5a78',gl='#ffffff',bt='#ff8fae',bc='#ffffff',gc='#ff8fae',be='#ff8fae',ac='#ffe07a',sl='#7c4a66'));head(c,ears=False);col='#ff9db8'
    cap(c,col,1.09,((0,46),(60,20),(90,-10),(180,-30)));bangs(c,col,[(-4,60,-22,6,.066,dict(bend=-5)),(6,60,4,2,.066),(16,60,30,6,.064,dict(bend=5)),(-24,56,-46,0,.058),(34,56,54,0,.058)],lm=.10)
    for s in(1,-1):
        strand(c,[HC+[s*.236,.02,.10],HC+[s*.272,-.08,.12],HC+[s*.262,-.20,.13],HC+[s*.215,-.30,.135]],.044,col,'head');strand(c,[HC+[s*.225,.0,.06],HC+[s*.27,-.12,.08],HC+[s*.285,-.24,.085],HC+[s*.27,-.35,.07]],.040,'#ff86a6','head')
    hood(c,'#fffafa','#ffc2d2',1.17,58,9,'#e79ab4')
    for s,b in((1,'a'),(-1,'b')):
        d=HC+H(D(s*26,72),1.17);E=[d,d+[s*.030,.10,-.01],d+[s*.055,.21,-.02],d+[s*.06,.31,-.045]];ew=[(b+'1',lambda v,t:1-sm(.35,.7,t)),(b+'2',lambda v,t:sm(.35,.7,t))];c.add(loft(E,[.045,.062,.064,.004],[.028,.032,.030,.003],n=22,m=16),'#fffafa',ew);E2=[np.array(q)+[0,0,.018] for q in E];E2[0]=E2[0]+[0,.03,0];c.add(loft(E2,[.018,.036,.036,.002],[.012,.018,.017,.002],n=18,m=12),'#ffb3c6',ew,line=0)
    c.add(ell((0,.285,-.145),(.052,.050,.045),14,18),'#ffffff','t1')
    for s in(1,-1):# 胸の リボン
        strand(c,[(0,.478,.105),(s*.045,.500,.118),(s*.085,.485,.112),(s*.02,.476,.108)],.022,'#ff6f95','chest',th=.5,prof=(.4,1,1.1,.5),mat=2,line=.8)
    c.add(ell((0,.479,.112),(.018,.018,.014),10,12),'#ff4f7d','chest')
@char
def kero(c):# かえるの かっぱ。のんびり
    body(c,dict(jk='#4fb65a',tr='#e9f7b0',pn='#3c5a78',gl='#fff6d8',bt='#ffcf3a',bc='#fff0a0',gc='#e9f7b0',be='#2f7a45',ac='#ffcf3a',sl='#a8721a'));head(c,ears=False);col='#2f3a4d'
    cap(c,col,1.09,((0,46),(60,20),(90,-10),(180,-30)));bangs(c,col,[(-34,58,-40,-2,.054),(-20,60,-22,-3,.056),(-6,62,-7,-4,.056),(8,62,8,-4,.056),(22,60,23,-3,.056),(35,58,41,-2,.054),(48,50,58,-14,.052),(-48,50,-58,-14,.052)],lm=.085,l1=.045,prof=(.6,1,1.02,1.0,.92,.55),tip=.42)
    hood(c,'#57c262','#e9f7b0',1.18,59,8,'#2f7a45')
    for s,b in((1,'a1'),(-1,'b1')):
        d=D(s*33,58);p=HC+H(d,1.22)+[0,.028,.0];c.add(ell(p,(.080,.080,.074),20,24),'#57c262',b);c.add(ell(p+[s*.006,.014,.034],(.056,.056,.048),16,20),'#ffffff',b,line=.5);c.add(ell(p+[s*.002,.014,.070],(.026,.034,.018),12,16),'#2a2436',b,line=0,mat=3,spec=.9)
    p=[HC+H(D(a,40-abs(a)*.10),1.225) for a in(-20,-10,0,10,20)];tube(c,[np.array(q) for q in p],[.004,.006,.006,.006,.004],'#2f7a45','head',n=14,m=8,line=0)
@char
def pen(c):# ペンギンの 飛行ずきん。クール
    body(c,dict(jk='#2f3a66',tr='#f7f7ff',pn='#2a3050',gl='#ffa62e',bt='#ffa62e',bc='#f7f7ff',gc='#2f3a66',be='#ffa62e',ac='#f7f7ff',bu='#ffa62e',sl='#a85e12'))
    c.add(ell((0,.385,.060),(.082,.092,.055),16,20),'#f7f7ff','chest',line=.6);head(c,ears=False);col='#b9d3f0'
    cap(c,col,1.09,((0,46),(60,20),(90,-10),(180,-30)));bangs(c,col,[(30,60,-30,3,.072,dict(bend=-10)),(34,58,-4,0,.074,dict(bend=-6)),(36,56,20,1,.066),(40,50,48,-6,.056),(-20,58,-54,2,.054)],lm=.10);
    for s in(1,-1):strand(c,[HC+[s*.240,.0,.08],HC+[s*.27,-.09,.10],HC+[s*.245,-.19,.12],HC+[s*.20,-.25,.13]],.040,col,'head')
    hood(c,'#2f3a66','#f7f7ff',1.17,58,9,'#1d2444')
    # くちばしの つば
    A=[];
    for t in np.linspace(-1,1,17):
        a=t*30;b=HC+H(D(a,33-6*abs(t)),1.17);A.append((b,b+np.array([0,-.004,.13*(1-t*t)**.6]) ))
    P=np.array([[x,(x+y)/2+[0,.018,0],y,(x+y)/2-[0,.012,0]] for x,y in A]);f=grid(P,True);v=P.reshape(-1,3);g=vnorm(v,f)
    if g[1,1]<0:f=f[:,::-1];g=-g
    q=loft([HC+H(D(0,40),1.15),HC+H(D(0,35),1.15)+[0,.004,.05],HC+H(D(0,33),1.15)+[0,-.008,.115],HC+H(D(0,33),1.15)+[0,-.022,.160]],[.105,.098,.066,.012],[.026,.026,.020,.008],up=(0,1,.2),n=16,m=20,e=.9);c.add(q,'#ffa62e','head')
    for s in(1,-1):# ゴーグル
        p=HC+H(D(s*24,60),1.22);R=rot('x',-.95)@rot('y',s*.45);c.add(ell(p,(.062,.062,.030),16,22,R),'#8a93b8','head',mat=3,spec=.6);c.add(ell(p+nz(p-HC)*.014,(.046,.046,.026),14,20,R),'#8fe0ff','head',mat=3,spec=1.,line=.5)
    scarf(c,'#ff5d4d')
@char
def mogu(c):# もぐらの 掘り屋。ヘルメット
    body(c,dict(jk='#8a6fc0',tr='#ffd24a',pn='#4a4664',gl='#ffd24a',bt='#6b4a35',bc='#ffd24a',gc='#6b4a35',be='#6b4a35',ac='#ff8fa3',sl='#33262a'));head(c);col='#6d5a9c'
    cap(c,col,1.08);bangs(c,col,[(0,58,-14,2,.082,dict(bend=-4)),(-14,58,-44,3,.074,dict(bend=-6)),(16,58,18,3,.078,dict(bend=4)),(28,56,48,4,.070,dict(bend=6))],lm=.12)
    for s in(1,-1):
        for k,(a,e,w) in enumerate(((64,-40,.07),(84,-46,.08),(110,-48,.09),(140,-52,.095),(168,-54,.095))):clump(c,s*a*.95,32,s*a,e,w,col,l1=.24-.02*k,lm=.20)
        strand(c,[HC+[s*.24,-.05,.09],HC+[s*.285,-.14,.10],HC+[s*.29,-.23,.09],HC+[s*.24,-.30,.10]],.05,col,'head')
    cap(c,'#ffd24a',1.21,((0,40),(60,34),(120,26),(180,22)),0,mat=3,sph=.2)
    az=np.linspace(-180,180,57);el=np.interp(np.abs(az),[0,60,120,180],[40,34,26,22]);R=[HC+H(D(a,b),1.23) for a,b in zip(az,el)];c.add(loft(np.array(R),[.042]*57,[.014]*57,up=np.array([[0,1,.0]]*57),n=57,m=12),'#f2b52a','head',mat=3)
    tube(c,[HC+H(D(180,30),1.225),HC+H(D(180,60),1.225),HC+H(D(0,88),1.235),HC+H(D(0,60),1.225),HC+H(D(0,46),1.23)],[.022]*5,'#f2b52a','head',n=26,m=10,mat=3)
    p=HC+H(D(0,55),1.25);c.add(loft([p,p+[0,.01,.045]],[.052,.058],n=6,m=22,up=(0,1,0)),'#5a5368','head',mat=3,spec=.5);c.add(ell(p+[0,.010,.046],(.048,.048,.020),12,20),'#fff8cf','head',mat=5,line=.6)
    for s in(1,-1):# ゴーグル（首）
        c.add(ell((s*.058,.512,.098),(.048,.040,.026),14,18,rot('y',s*.35)),'#5a5368','chest',mat=3,spec=.5);c.add(ell((s*.062,.512,.112),(.034,.028,.018),12,16,rot('y',s*.35)),'#a8ecff','chest',mat=3,spec=1,line=.4)
@char
def kon(c):# きつね面の いたずら者。オレンジの ポニーテール
    body(c,dict(jk='#fffaf0',tr='#e2483b',pn='#2c3a5a',gl='#ffffff',bt='#2c3a5a',bc='#e2483b',gc='#e2483b',be='#e2483b',ac='#ffd23a',sl='#1b2238'));head(c);col='#ff9a3c'
    cap(c,col,1.085);bangs(c,col,[(6,68,-26,6,.066,dict(bend=-8)),(8,70,-4,-3,.058,dict(bend=-4)),(12,68,20,4,.066,dict(bend=6)),(26,64,46,6,.064,dict(bend=6)),(-16,64,-52,4,.060,dict(bend=-4))],lm=.14)
    for s in(1,-1):strand(c,[HC+[s*.225,.05,.13],HC+[s*.268,-.06,.14],HC+[s*.262,-.18,.14],HC+[s*.225,-.28,.13]],.040,col,'head');clump(c,s*80,30,s*88,-30,.062,col,l1=.10);clump(c,s*115,30,s*120,-34,.08,col,l1=.10);clump(c,s*155,30,s*158,-40,.09,col,l1=.10)
    p=HC+H(D(180,40),1.10);tw=[('a1',lambda v,t:1-sm(.3,.7,t)),('a2',lambda v,t:sm(.3,.7,t))]
    for k,(x,w) in enumerate(((-.05,.075),(.0,.10),(.05,.075))):strand(c,[p+[x*.2,0,.0],p+[x*.8,.06,-.10],p+[x*1.6,-.05,-.19],p+[x*2.0,-.22,-.20],p+[x*1.4,-.36,-.13]],w,col,tw,prof=(.35,1,1.15,.9,.0),up=(0,1,-.3),n=22,th=.7)
    c.add(ell(p+[0,.012,-.03],(.052,.052,.030),12,16),'#e2483b','head')
    # きつね面（頭の横）
    q=HC+H(D(58,44),1.20);R=rot('y',np.radians(56))@rot('x',-.55)
    def fm(v):
        w=(v-q)@R;a=sE(w,np.array([0,0,0.]),(.098,.092,.040));b=sC(w,(0,-.035,.02),(0,-.052,.062),.030,.014);e=1e9
        for s in(1,-1):e=np.minimum(e,sC(w,(s*.056,.055,.0),(s*.076,.128,-.004),.030,.008))
        return smin(smin(a,b,.025),e,.012)
    c.add(sdf(fm,q-.19,q+.19,.0085,.4),'#fffdf6','head')
    for s in(1,-1):
        for a,b,r,k in(((s*.030,-.004,.040),(s*.064,.018,.036),(.006,.011,.004),'#e2483b'),((s*.060,.066,.024),(s*.070,.110,.014),(.012,.010,.003),'#e2483b'),((s*.035,-.046,.040),(s*.066,-.034,.032),(.003,.005,.002),'#e2483b')):c.add(loft([q+R@np.array(a),q+R@((np.array(a)+b)/2+[0,.0,.006]),q+R@np.array(b)],r,n=8,m=8),k,'head',line=0)
    c.add(ell(q+R@np.array([0,-.049,.074]),(.010,.008,.008),8,10),'#2c2333','head',line=0)
@char
def hino(c):# 花火師の 熱血。赤黒の つんつん髪＋はちまき
    body(c,dict(jk='#d8322f',tr='#22283f',pn='#f4efe2',gl='#fff4dc',bt='#22283f',bc='#f4efe2',gc='#d8322f',be='#22283f',ac='#ffd23a',sl='#0f1220'));head(c);col='#33283a'
    cap(c,col,1.08,((0,48),(35,40),(62,8),(85,-10),(120,-26),(180,-38)));hot='#ff5a3a'
    for a,e,b,f,w,k in((-6,62,-20,40,.060,0),(10,62,28,42,.060,0)):clump(c,a,e,b,f-30,w,col,lm=.14,l1=.10)
    clump(c,2,64,3,8,.058,hot,lm=.16,l1=.12);clump(c,-26,58,-48,14,.056,col,lm=.14,l1=.12);clump(c,32,58,54,14,.056,col,lm=.14,l1=.12)
    def spike(a,e,L,w,c2,up=.5):
        d=D(a,e);p=HC+H(d,1.0);u=nz(d+np.array([0,up,-.25]));strand(c,[p-d*.03,p+(d*.7+u*.3)*L*.45,p+u*L],w,c2,'head',prof=(.95,.92,.6,0),up=nz(np.cross(u,[1,0,.01])),n=14,th=.8)
    for a,e,L,w,k in((0,78,.26,.075,1),(-40,66,.24,.075,0),(40,66,.24,.075,0),(-80,52,.22,.075,0),(80,52,.22,.075,0),(-120,50,.25,.085,0),(120,50,.25,.085,0),(180,62,.27,.09,1),(-155,32,.24,.085,0),(155,32,.24,.085,0),(-100,16,.18,.07,0),(100,16,.18,.07,0),(180,12,.22,.085,0),(-20,84,.24,.07,0),(24,84,.24,.07,0)):spike(a,e,L,w,hot if k else col)
    az=np.linspace(-180,180,57);R=np.array([HC+H(D(a,26-6*np.sin(np.radians(abs(a)/2))),1.185) for a in az]);c.add(loft(R,[.012]*57,[.032]*57,up=np.array([[0,1,0.]]*57),n=57,m=10,e=.6),'#f7f3ea','head')
    p=HC+H(D(180,20),1.15)
    for s,b in((1,'a1'),(-1,'b1')):strand(c,[p,p+[s*.05,.0,-.06],p+[s*.10,-.08,-.10],p+[s*.12,-.18,-.10]],.030,'#f7f3ea',b,th=.25,prof=(.6,1,1.05,1.1,.9),mat=2)
    c.add(ell(HC+H(D(0,26),1.22),(.030,.030,.010),10,16),'#d8322f','head',line=0)
    for s in(1,-1):c.add(loft([(s*.045,.500,.090),(s*.036,.42,.112),(s*.030,.34,.124)],[.018]*3,[.007]*3,n=10,m=8,up=(0,0,1)),'#22283f','chest',line=.5)
@char
def gao(c):# 恐竜ずきんの ちびっこ。水色
    body(c,dict(jk='#27b7b0',tr='#ffe37a',pn='#2b6f86',gl='#ffe9b0',bt='#1f8f94',bc='#ffe37a',gc='#27b7b0',be='#ff8a3c',ac='#fff6da',sl='#145a66'));head(c,ears=False);col='#f3d06a'
    cap(c,col,1.09,((0,46),(60,20),(90,-10),(180,-30)));bangs(c,col,[(-10,58,-34,8,.074,dict(bend=-6)),(2,60,-8,4,.078),(16,58,20,5,.074),(28,56,48,6,.066)],lm=.13)
    hood(c,'#2fc4bc','#ffffff',1.19,60,8,'#156f74',rim=.016);
    for k in range(9):# きば
        a=(k-4)*.24;ph=a;R=rot('x',np.radians(-8));o=np.radians(60);d=np.array([np.sin(o)*np.sin(ph),np.sin(o)*np.cos(ph),np.cos(o)])@R.T;p=HC+H(d,1.20);strand(c,[p+[0,.012,0],p+[0,-.014,.010],p+[0,-.048,.010]],.024,'#ffffff','head',prof=(1,.85,0),th=.6,n=8,mat=2,line=.7)
    for k,(a,L) in enumerate(((78,.10),(50,.13),(22,.13),(-6,.11))):# 背びれ
        d=D(180,a) if a<=90 else D(0,180-a);p=HC+H(d,1.22);q=loft([p-d*.03,p+d*L*.5+[0,.01,0],p+d*L+[0,.02,-.01]],[.020,.016,.002],[.066,.044,.004],up=nz(np.cross(d,[1,0,0])),n=12,m=12);c.add(q,'#ff8a3c','head')
    p=HC+H(D(0,82),1.22);q=loft([p-[0,.03,0],p+[0,.06,0],p+[0,.11,-.015]],[.020,.016,.002],[.062,.044,.004],up=(0,0,1),n=12,m=12);c.add(q,'#ff8a3c','head')
    for s,b in((1,'a1'),(-1,'b1')):p=HC+H(D(s*46,48),1.225);c.add(ell(p,(.034,.040,.026),12,16),'#ffffff',b,line=.7);c.add(ell(p+nz(p-HC)*.016+[0,0,.008],(.016,.024,.014),10,12),'#2a2436',b,line=0,mat=3,spec=1)
    T=[(0,.29,-.09),(0,.24,-.17),(.0,.17,-.27),(0,.15,-.38)];tw=[('t1',lambda v,t:1-sm(.3,.7,t)),('t2',lambda v,t:sm(.3,.7,t))];c.add(loft(T,[.085,.066,.044,.006],n=22,m=16),'#2fc4bc',tw)
    for k,t in enumerate((.25,.5,.72)):
        P=bez(T,40);p=P[int(t*39)];L=.07-.02*k;c.add(loft([p+[0,.03,0],p+[0,.05+L*.6,-.01],p+[0,.05+L,-.02]],[.014,.012,.002],[.038-.008*k,.026,.003],up=(0,0,1),n=8,m=10),'#ff8a3c','t1' if t<.5 else 't2',line=.8)
def face():# 顔の 絵を 貼る 面（みんな 同じ）
    n,m=30,40;az=np.linspace(-76,76,m);el=np.linspace(-72,46,n);d=D(np.broadcast_to(az,(n,m)),np.broadcast_to(el[:,None],(n,m)));v=H(d,1.004);uv=np.stack([v[...,0]/.54+.5,(v[...,1]+.25)/.54],-1);f=grid(v,False,True);v=v.reshape(-1,3);g=nz(vnorm(v,f)*.45+nz(v)*.55);return dict(p=(v+HC,'f'),n=(g*32767,'h'),u=(uv.reshape(-1,2),'f'),f=(f.ravel(),'H'))
if __name__=='__main__':
    P=Pack();P.add('face',**face());N=0
    for f in CH:c=Ch();f(c);o=c.out(.72);P.add(f.__name__,**o);l=c.out(.26);P.add(f.__name__+'_l',**l);print(f.__name__,len(o['f'][0])//3,len(l['f'][0])//3)
    P.write(sys.argv[1],dict(bones=list(B),pos=BP,par=PA,names=[f.__name__ for f in CH]))
