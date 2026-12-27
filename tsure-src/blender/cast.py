# 6人の 服と 髪。 python cast.py 出力先 [名前…]
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0]);from chara import *
def SP(c):
    hc=A(c.hd['c']);s=c.hd['s']
    def f(az,el,k=1.12):a,e=math.radians(az),math.radians(el);return hc+A([.122*math.sin(a)*math.cos(e),.128*math.sin(e)+.018*max(0,math.sin(e)),.132*math.cos(a)*math.cos(e)-.006])*k*s
    return f
CUT=lambda y=1.505,z=.10,n=(0,-.66,.75),low=1.33:(lambda p:np.maximum(plane(n,float(A([0,y,z])@(A(n)/np.linalg.norm(n))))(p),low-p[...,1]))
def bangs(c,L,col=2,k=1.15,th=.017):
    f=SP(c);r=rad(c.hd['c'])
    for az,sh,end,w,*q in L:
        t=q[0] if q else 78;c.lock([f(az*.55,t,1.10),f(az*.9,(t+end)*.62,k+.05),f(az+sh*.5,end+(t-end)*.28,k+.05),f(az+sh,end,k-.015+(q[1] if len(q)>1 else 0))],w,th,col,['head'],r)
def back(c,L,col=2,th=.020,k=1.15,bones=('head',)):
    f=SP(c);r=rad(c.hd['c'])
    for az,sh,end,w,fl in L:# end＝さいごの 高さ（el）、fl＝外へ はねる 量
        c.lock([f(az,72,1.10),f(az,30,k+.07),f(az+sh*.5,(end-10)*.5,k+.07),f(az+sh,end,k+fl)],w,th,col,list(bones),r)
def tail(c,b,P,w,th,col=2,n=5,spread=.35,seed=1,out=(0,.2,-1),r0=0):# 束ねた 毛：同じ道を 少しずつ ずれて
    g=np.random.default_rng(seed);P=[A(p,float) for p in P]
    for i in range(n):
        a=i/n*6.283+.4;o=A([math.cos(a),0,math.sin(a)*.8])*w*spread*(1 if i else 0);q=[P[0]+o*.35]+[p+o*(1+.25*g.random()) for p in P[1:-1]]+[P[-1]+o*1.1+A([0,g.random()*.03,0])];c.lock(q,w*(1-.12*g.random()),th,col,list(b),o if i and abs(o).sum()>0 else out,lambda t:(.45+.75*math.sin(min(1,t*1.15)*2.2))*(1-t**5)**.6,12)
def band(c,p,ax,R,r,col,bones,n=360):
    p=A(p,float);ax=A(ax,float);ax/=np.linalg.norm(ax)
    def f(q):q=q-p;h=q@ax;l=L2(q-h[...,None]*ax);return np.sqrt((l-R)**2+(h*.6)**2)-r
    c.sdf(f,p-R-r-.02,p+R+r+.02,col,list(bones),.005,n,name='band')
SCJ=dict(s1=(.045,1.215,-.075),s2=(.075,1.13,-.135),s3=(.095,1.03,-.175))
CAST={}
def ch(f):CAST[f.__name__]=f;return f
@ch
def haru():# 元気：横で むすんだ 髪、赤い 上着・えり巻き
    o=dict(hem=.815,yoke=1,stripe=1,collar='none',sr=(.062,.053,.048),J=dict(SCJ,h1=(-.105,1.515,-.075),h2=(-.185,1.48,-.105),h3=(-.225,1.38,-.115)));c=Char('haru',o);body(c);base_out(c,o)
    c.sdf(legs(c,o,(.088,.064,.055),.165),(-.24,.14,-.18),(.24,.90,.18),5,['hips','spine','ulL','llL','ulR','llR','ftL','ftR'],.0070,2600,sharp=6,name='pants');scarf(c,o);cap(c,CUT())
    bangs(c,[(-52,-6,-20,.021),(-36,-7,2,.024),(-17,-8,3,.026),(3,-9,4,.026),(22,9,3,.025),(38,8,-2,.024),(55,6,-22,.021)]);bangs(c,[(-68,-4,-46,.021),(68,4,-46,.021)],k=1.16)
    back(c,[(a,3 if a<180 else -3,-38,.030,.03) for a in(86,108,130,152,174,196,218,240,262)]+[(97,0,-30,.028,.05),(142,0,-42,.028,.02),(185,0,-42,.028,.02),(230,0,-42,.028,.02),(263,0,-30,.028,.05)])
    J=c.J;tail(c,('head','h1','h2','h3'),[J['h1'],J['h1']+A([-.055,.035,-.01]),J['h2']+A([-.03,.02,0]),J['h3'],J['h3']+A([.01,-.10,.01])],.030,.022,2,6,.62,3,(-1,.2,-.3));band(c,J['h1']+A([-.014,.006,-.002]),(-1,.35,-.15),.020,.011,12,['head'])
    f=SP(c);c.lock([f(8,80,1.08),f(4,82,1.24),f(24,74,1.34),f(44,58,1.33)],.013,.009,2,['head'],rad(c.hd['c']));return c
PB=['hips','spine','ulL','llL','ulR','llR','ftL','ftR']
@ch
def sou():# 冷静：切れ長の目、こん色の とがった髪、青緑の 登山着、うしろに フード
    o=dict(hem=.785,yoke=0,stripe=0,pocket=1,colt=1,sr=(.063,.053,.048),bw=1.03,sw=.134);c=Char('sou',o);body(c);base_out(c,o)
    c.sdf(legs(c,o,(.088,.064,.055),.150),(-.24,.13,-.18),(.24,.90,.18),5,PB,.0070,2600,name='pants');cap(c,CUT(1.50))
    hdw=Int(Sub(ell((0,1.175,-.105),(.115,.085,.070)),ell((0,1.225,-.080),(.088,.070,.050)),.01),plane((0,1,.35),1.245),.01);c.sdf(hdw,(-.16,1.06,-.21),(.16,1.30,.02),3,['chest','neck'],.0062,1500,sharp=3,name='hood')
    # 胸の ななめ帯
    bd=Int(off(torso(c,o),.0215),lambda p:np.abs((p@A([.62,.78,0]))-.83)-.016,.004);bd=Int(bd,plane((0,-1,0),-.90),.004);c.sdf(bd,(-.22,.86,-.2),(.22,1.2,.2),4,['chest','spine','shL','shR'],.0055,700,sharp=4,name='sash')
    bangs(c,[(-58,-8,-24,.021),(-42,-10,-6,.024),(-25,-12,-2,.025),(-7,-14,4,.026),(12,-16,-4,.028),(30,-12,2,.025),(47,-6,-8,.022),(62,2,-26,.020)],k=1.17);bangs(c,[(-74,0,-34,.020),(74,0,-34,.020)])
    back(c,[(a,(2 if a<180 else -2),-30-8*(i%2),.030,.10+.07*(i%2)) for i,a in enumerate(range(90,271,18))]);f=SP(c)
    for i,(az,e0,e1,w) in enumerate(((120,60,34,.028),(155,66,30,.030),(190,64,34,.030),(228,62,30,.028),(172,40,6,.030),(138,36,8,.028),(210,36,8,.028),(248,40,12,.026),(100,44,14,.026),(20,80,52,.024),(-30,82,56,.024))):c.lock([f(az,min(88,e0+24),1.08),f(az,e0+8,1.24),f(az,e0-6,1.34),f(az+(5 if i%2 else -6),e1,1.46 if i<9 else 1.30)],w,.019,2,['head'],rad(c.hd['c']))
    return c
@ch
def yuzu():# のんびり：長い 三つあみ2本、からし色の ポンチョ
    o=dict(hem=.83,trim=0,pocket=0,collar='none',sr=(.055,.048,.043),bw=.96,sw=.120,cuff=1,J=dict(h1=(.118,1.31,-.030),h2=(.150,1.17,.040),h3=(.150,1.04,.075),g1=(-.118,1.31,-.030),g2=(-.150,1.17,.040),g3=(-.150,1.04,.075),s1=(0,1.0,.0),s2=(0,.94,0),s3=(0,.88,0)));c=Char('yuzu',o);body(c);base_out(c,o)
    c.sdf(legs(c,o,(.084,.061,.054),.30,.001),(-.24,.26,-.18),(.24,.90,.18),5,PB,.0070,2200,name='pants')
    for m,sx in(('L',1),('R',-1)):# 長い くつ下
        x1,x2=c.J['llL'][0],c.J['ftL'][0];sf=Int(cone((x1,.36,.0),(x2,.15,-.02),.056,.048),plane((0,1,0),.325),.005);c.sdf(lambda p,sx=sx:sf(p*A([sx,1,1])),(-.2,.10,-.14),(.2,.36,.14),15,['ll'+m,'ft'+m],.006,700,name='sock')
    # ポンチョ：肩から ひろがる
    ct=lambda y:np.clip((1.19-y)/.36,0,1.2)
    def pon(p):
        t=ct(p[...,1]);a=np.arctan2(p[...,0],p[...,2]);r=.072+.150*t**.62+.018*t*np.cos(a*6+.4)+.010*t*np.cos(a*11);rx=1.12+.38*np.clip(t,0,1);q=np.sqrt((p[...,0]/rx)**2+(p[...,2]/.92)**2);return np.abs(q-r)*.75-.0055
    hemy=lambda p:p[...,1]-(.930+.030*np.cos(np.arctan2(p[...,0],p[...,2])*2)+.010*np.cos(np.arctan2(p[...,0],p[...,2])*6+.4))
    pc=Int(Int(pon,lambda p:-hemy(p),.005),plane((0,1,0),1.205),.006);PBN=['chest','spine','shL','shR','uaL','uaR'];c.sdf(pc,(-.42,.85,-.30),(.42,1.23,.30),3,PBN,.0072,3600,sharp=3.2,name='poncho')
    tr=Int(Int(lambda p:pon(p)-.0075,lambda p:-hemy(p),.003),lambda p:np.abs(hemy(p)-.040)-.011,.002);c.sdf(tr,(-.42,.85,-.30),(.42,1.1,.30),4,PBN,.0058,2200,sharp=3.2,name='ptrim')
    co=noise(U(.02,cone((-.055,1.212,.022),(.055,1.212,.022),.033,.033),cone((.055,1.212,.022),(.045,1.225,-.050),.033,.031),cone((.045,1.225,-.050),(-.045,1.225,-.050),.031,.031),cone((-.045,1.225,-.050),(-.055,1.212,.022),.031,.033)),.002,40,4);c.sdf(co,(-.13,1.14,-.12),(.13,1.29,.10),10,['chest','neck'],.0052,1300,sharp=3,name='neckwarm')
    cap(c,CUT(1.51));bangs(c,[(-50,-4,-14,.024),(-33,-3,-1,.027),(-16,-2,1,.028),(1,0,0,.028),(18,2,1,.028),(35,3,-1,.027),(52,4,-14,.024)]);bangs(c,[(-68,-4,-52,.022),(68,4,-52,.022)],k=1.17);back(c,[(a,(16 if a<180 else -16)*(1 if abs(a-180)>20 else 0),-34,.032,.0) for a in range(90,271,20)])
    for k,sx in(('h',1),('g',-1)):# 三つあみ：玉を つらねる
        P=[c.J[k+'1'],c.J[k+'2'],c.J[k+'3'],c.J[k+'3']+A([0,-.10,.01])];T=np.linspace(0,1,40);B=A([sum(math.comb(3,i)*(1-t)**(3-i)*t**i*P[i] for i in range(4)) for t in T]);N=15
        for i in range(N):
            j=int(i/N*36);p,q=B[j],B[min(39,j+5)];sd=A([1,0,0])*(1 if i%2 else -1);r=.0205-.0006*i;a0=p+sd*.0145+A([0,0,.004]);a1=(p+q)/2-sd*.002+A([0,0,.010 if i%2 else .006]);a2=q-sd*.010;c.sdf(U(.006,cone(a0,a1,r*.92,r),cone(a1,a2,r,r*.55)),np.minimum(a0,a2)-.05,np.maximum(a0,a2)+.05,2,['head',k+'1',k+'2',k+'3'],.0052,320,name='braid')
        e=B[36];band(c,e+A([0,.004,0]),(0,1,0),.015,.008,12,[k+'3',k+'2']);c.lock([e,e+A([sx*.012,-.03,.0]),e+A([sx*.010,-.06,.004]),e+A([sx*-.004,-.095,.004])],.022,.016,2,[k+'3'],(sx,0,.4))
    return c
@ch
def gen():# 力持ち：大きな 体、短い 髪に はち巻き、そでなし
    o=dict(hem=.79,slv=0,yoke=0,stripe=0,pocket=1,bw=1.24,sw=.166,sr=(.066,.057,.048),hg=1.30,nw=1.30,colt=0,hrn=1.10,collar='stand',send=.86,J=dict(s1=(.03,1.47,-.150),s2=(.05,1.40,-.20),s3=(.065,1.32,-.215)));c=Char('gen',o);body(c);base_out(c,o)
    ah=both(cone((.150,1.150,-.008),(.172,1.128,-.008),.078,.074));vs=Int(ah,plane(c.d,float((c.J['uaL']+c.d*.035)@c.d)),.006);
    for m,sx in(('L',1),('R',-1)):c.sdf(lambda p,sx=sx:Int(cone((.150,1.150,-.008),(.172,1.128,-.008),.078,.074),plane(c.d,float((c.J['uaL']+c.d*.035)@c.d)),.006)(p*A([sx,1,1])),(-.29,1.02,-.12),(.29,1.26,.12),3,['ua'+m,'sh'+m,'chest'],.006,700,name='vestarm')
    c.sdf(legs(c,o,(.100,.076,.064),.165,.003),(-.27,.14,-.19),(.27,.90,.19),5,PB,.0074,2600,name='pants');cap(c,CUT(1.512,.10),.012)
    f=SP(c);g=np.random.default_rng(4)
    for i,(az,el) in enumerate([(a,e) for e,n in((78,5),(56,9),(34,12)) for a in np.arange(n)*360/n+(e*1.7)]):
        a2=(az+180)%360-180
        if el<50 and abs(a2)<58:continue
        c.lock([f(az,el,1.06),f(az,el+4,1.18),f(az+4*(-1)**i,el+10,1.27),f(az+8*(-1)**i,el+16,1.36+.05*g.random())],.030,.024,2,['head'],rad(c.hd['c']))
    bangs(c,[(-44,2,28,.026),(-24,0,24,.028),(-3,0,27,.028),(18,0,24,.028),(40,-2,28,.026)],th=.020)
    back(c,[(a,0,-22,.032,.05) for a in range(80,281,20)])
    hc=A(c.hd['c']);hb=Int(Int(off(c.face,.021),plane((0,1,-.16),hc[1]+.074+.0),.004),plane((0,-1,.16),-(hc[1]+.042)),.004);c.sdf(hb,(-.17,1.40,-.19),(.17,1.53,.17),12,['head'],.005,1300,name='hachimaki')
    s1,s2,s3=c.J['s1'],c.J['s2'],c.J['s3'];pr=lambda t:.55+.45*t if t<.95 else .5;kn=hc+A([.0,.052,-.155]);c.sdf(ell(kn,(.024,.018,.016)),kn-.05,kn+.05,12,['head'],.005,260,name='knot')
    for sx in(1,-1):c.lock([kn,s1+A([sx*.025,0,0]),s2+A([sx*.045,0,0]),s3+A([sx*.055+(0 if sx>0 else .02),.02*sx,0])],.017,.006,12,['head','s1','s2','s3'],(0,.3,-1),pr,9)
    return c
@ch
def ritsu():# 物知り：まるい めがね、銀色の 肩までの 髪、むらさきの 長い 上着
    o=dict(hem=.62,flare=.050,yoke=0,stripe=0,pocket=0,colt=1,trim=1,sr=(.057,.050,.050),bw=.97,sw=.124,harn=0);c=Char('ritsu',o);body(c);base_out(c,o)
    c.sdf(legs(c,o,(.082,.060,.053),.150),(-.24,.13,-.18),(.24,.90,.18),5,PB,.0070,2200,name='pants');cap(c,CUT(1.507))
    bangs(c,[(-56,-4,-16,.023),(-40,-4,-2,.026),(-24,-3,1,.027),(-8,-4,3,.026),(9,14,2,.027),(27,14,-2,.026),(45,8,-12,.024)]);bangs(c,[(-70,-3,-56,.024),(70,3,-56,.024)],k=1.16)
    back(c,[(a,2 if a<180 else -2,-50,.032,.06) for a in range(84,277,16)]+[(a,0,-56,.030,.10) for a in range(100,261,20)])
    hc=A(c.hd['c'])
    for sx in(1,-1):
        p=hc+A([sx*.0415,-.036,.127]);ax=A([sx*.24,.02,1.]);ax/=np.linalg.norm(ax)
        def f(q,p=p,ax=ax):w=q-p;h=w@ax;l=L2(w-h[...,None]*ax);return np.sqrt((l-.0345)**2+(h)**2)-.0030
        c.sdf(f,p-.05,p+.05,13,['head'],.0026,1100,name='glasses');e=hc+A([sx*.126,-.014,-.004]);b=p+A([sx*.034,.008,-.008]);c.sdf(cone(b,e,.0026,.0026),np.minimum(b,e)-.008,np.maximum(b,e)+.008,13,['head'],.0026,260,name='temple')
    a,b=hc+A([-.008,-.030,.1335]),hc+A([.008,-.030,.1335]);c.sdf(cone(a,b,.0026,.0026),a-.008,b+.008,13,['head'],.0024,120,name='bridge')
    # かた掛けかばん
    st=Int(off(torso(c,o),.0275),lambda p:np.abs((p@A([-.60,.80,0]))-.845)-.011,.003);st=Int(st,plane((0,-1,0),-.80),.004);c.sdf(st,(-.22,.78,-.2),(.22,1.22,.2),9,['chest','spine','hips','shL','shR'],.005,800,sharp=4,name='strap')
    bg=box((.185,.735,.0),(.034,.062,.070),.018);c.sdf(bg,(.12,.64,-.1),(.25,.83,.1),9,['hips'],.0055,600,name='bag');bf=box((.189,.762,.0),(.035,.036,.074),.014);c.sdf(bf,(.12,.70,-.1),(.26,.83,.1),6,['hips'],.0055,500,name='flap');return c
@ch
def nana():# いちばん 年下：くまの 耳の フード、おだんご、黄色い 上着
    o=dict(hem=.755,flare=.034,yoke=0,stripe=1,pocket=2,py=.865,collar='none',sr=(.062,.055,.050),bw=.95,sw=.118,hs=1.04,harn=0,sock=0);c=Char('nana',o);body(c);base_out(c,o)
    c.sdf(legs(c,o,(.082,.062,.056),.44,.001),(-.24,.40,-.18),(.24,.90,.18),5,PB,.0070,1800,name='pants')
    for m,sx in(('L',1),('R',-1)):
        k=c.J['llL'];sf=U(.02,cone((c.J['ulL'][0],.60,.0),(k[0],.42,.006),.062,.0535),cone((k[0],.42,.006),(c.J['ftL'][0],.15,-.019),.0535,.046));c.sdf(lambda p,sx=sx:sf(p*A([sx,1,1])),(-.2,.10,-.14),(.2,.67,.14),15,['ul'+m,'ll'+m,'ft'+m],.006,1100,name='tights')
    hc=A(c.hd['c']);s=c.hd['s'];
    # フード：頭を つつみ、前は 顔の まわりで あく
    sh=off(U(.05,c.face,ell(hc+A([0,.012,-.022]),(.136,.140,.140))),.021);inn=off(sh,-.011);hole=ell(hc+A([0,-.030,.135]),(.112,.142,.150));hd=Sub(Sub(sh,inn,.006),hole,.012);hd=Int(hd,plane((0,-1,-.25),-1.215),.01);c.sdf(hd,hc-A([.21,.24,.23]),hc+A([.21,.21,.20]),3,['head','neck'],.0068,3400,sharp=5,name='hood')
    rim=Int(Int(off(sh,.006),off(hole,.020),.004),lambda p:-hole(p)+.0,.004);rim=Int(rim,lambda p:-(off(inn,-.004)(p)),.004);rim=Int(rim,plane((0,-1,-.25),-1.215),.01);c.sdf(rim,hc-A([.21,.24,.23]),hc+A([.21,.21,.20]),4,['head','neck'],.006,1800,sharp=5,name='hrim')
    for sx in(1,-1):
        e=hc+A([sx*.098,.146,-.018]);c.sdf(ell(e,(.044,.044,.026)),e-.07,e+.07,3,['head'],.0058,600,name='ear');e2=e+A([0,-.003,.018]);c.sdf(ell(e2,(.026,.026,.014)),e2-.05,e2+.05,4,['head'],.005,300,name='earin')
    nk=noise(cone((0,1.175,-.012),(0,1.215,-.012),.088,.074),.002,40,2);c.sdf(nk,(-.13,1.07,-.13),(.13,1.30,.12),3,['chest','neck'],.0062,900,sharp=3,name='neckpart')
    cap(c,CUT(1.52,.10),.009);bangs(c,[(-46,-2,-10,.025),(-28,-3,2,.028),(-9,-3,5,.028),(10,3,5,.028),(29,3,2,.028),(47,2,-10,.025)],k=1.12,th=.014);bangs(c,[(-62,2,-40,.022),(62,-2,-40,.022)],k=1.11,th=.014);return c
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True)
    for n in sys.argv[2:] or CAST:c=CAST[n]();c.save(out)
