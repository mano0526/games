# 登場する 14ひきと 案内役・店主。part＝{n 名前, f 形, pal [もとの色,色1..4], reg [色1..4の はんい（プラスが内側）], face 顔を描くか}
from sdf import *
HX='#%s'
B=dict(body=0,chest=1,head=2,earL=3,earR=4,aL=5,hL=6,aR=7,hR=8,lL=9,fL=10,lR=11,fR=12,t1=13,t2=14)
def base(o):
    """体の共通部分。o で 太さなどを変える。返り値＝[(骨,形)]"""
    hw,hh,hd=o.get('head',(.355,.305,.315));bw,bh,bd=o.get('body',(.195,.195,.17));hy=o.get('hy',.675)
    ck=o.get('cheek',.0)
    def head(P):
        d=ell(P,(0,hy,0),(hw,hh,hd));d=smin(d,ell(mir(P),(.135+ck*.6,hy-.085,.10),(.165+ck*.5,.155,.165)),.055)
        return d
    def body(P):return uni(.06,ell(P,(0,.255,0),(bw,bh,bd)),ell(P,(0,.19,0.0),(bw*1.04,bh*.72,bd*1.03)))
    ar=o.get('arm',.05);hr=o.get('hand',.066);lr=o.get('leg',.066)
    def aU(s):return lambda P:cap(P,(s*.145,.375,0),(s*.225,.305,.0),ar*1.05,ar)
    def aD(s):return lambda P:uni(.02,cap(P,(s*.225,.305,0),(s*.285,.232,.012),ar,ar*.95),ell(rot(P,(s*.302,.205,.016),'z',s*36),(s*.302,.205,.016),(hr*.94,hr*1.06,hr*.92)),cap(P,(s*.27,.205,.055),(s*.262,.185,.082),hr*.40,hr*.36))
    def lU(s):return lambda P:cap(P,(s*.088,.17,0),(s*.095,.085,.0),lr*1.1,lr)
    fl=o.get('foot',(.078,.05,.115))
    def lD(s):return lambda P:smax(uni(.03,cap(P,(s*.095,.085,0),(s*.097,.055,.005),lr,lr*.95),ell(P,(s*.10,.045,.038),fl)),-(P[...,1]-.004),.02)
    g=[(B['body'],body),(B['head'],head)]
    if not o.get('noarm'):g+=[(B['aL'],aU(-1)),(B['hL'],aD(-1)),(B['aR'],aU(1)),(B['hR'],aD(1))]
    g+=[(B['lL'],lU(-1)),(B['fL'],lD(-1)),(B['lR'],lU(1)),(B['fR'],lD(1))]
    return g
def join(g,k=.028):
    def f(P):
        ds=[h(P) for _,h in g];r=ds[0]
        for d in ds[1:]:r=smin(r,d,k)
        return r
    return f
def pair(bL,bR,fn):  # 左右対称の部品。fn は 右側（x>0）の形
    def L(P):
        Q=P.copy();Q[...,0]*=-1;return fn(Q)
    return [(bL,L),(bR,fn)]
belly=lambda y=.25,w=.135,h=.16:(lambda P:-np.maximum(ell(P,(0,y,.17),(w,h,.16)),-(P[...,2]-.02)))
neck=lambda P:np.maximum(np.abs(P[...,1]-.405)-.03,-9)
def shell(bodyf,t,clip):return lambda P:smax(bodyf(P)-t-.011,clip(P),.008)
def scarf(P,tail=1,y=.402):
    d=etor(P,(0,y,.004),.148,.135,.047,.86)
    if tail:d=smin(d,smax(cap(P,(.085,y-.02,.135),(.125,y-.16,.165),.034,.044),box(rot(P,(.108,y-.1,.155),'z',14),(.108,y-.1,.155),(.055,.09,.022),.018),.012),.015)
    return d
def bow(P,c,s=1.):
    Q=mir(P-V(*c));d=ell(rot(Q,(.05*s,0,0),'z',14),(.052*s,0,0),(.052*s,.036*s,.024*s));return np.minimum(d,ell(Q,(0,0,.008*s),(.02*s,.022*s,.022*s)))
def legs_clip(P):return P[...,1]-.0

def make(id):
    """-> dict(groups, parts)"""
    P_=[];ex=[]
    def add(n,f,pal,reg=(),face=0,bone=None):P_.append(dict(n=n,f=f,pal=pal,reg=list(reg),face=face,bone=bone))
    if id=='frog':
        g=base(dict(head=(.365,.275,.31),hy=.655,cheek=.03,hand=.07))
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(mir(P),(.165,.885,.075),(.115,.115,.105)),.05))(g[1][1]))
        bf=join(g);add('skin',bf,['#6cc552','#eaf6b8','#4fa63d'],[lambda P:np.maximum(belly()(P),-ell(P,(0,.55,.28),(.27,.075,.2))),lambda P:np.maximum(-(ell(P,(-.09,.955,-.05),(.05,.04,.06))),np.maximum(-ell(P,(.2,.75,-.24),(.07,.06,.08)),-ell(P,(-.13,.68,-.29),(.08,.06,.07))))],1)
        add('scarf',lambda P:scarf(P),['#ff8b2d','#ffd36b'],[lambda P:.012-np.abs(((P[...,1]*1.0+P[...,0]*.25)*1.0+.02)%.062-.031)],bone=1)
    elif id=='rabbit':
        ear=lambda P:ell(rot(rot(P,(.13,.92,-.02),'z',12),(.13,.92,-.02),'x',-8),(.13,1.10,-.02),(.072,.235,.045))
        g=base(dict(head=(.345,.30,.305),cheek=.02,foot=(.078,.052,.13)))+pair(3,4,ear);bf=join(g)
        tl=lambda P:sph(P,(0,.2,-.2),.075);g+=[(13,tl)];bf=join(g)
        inn=lambda P:-np.maximum(ell(rot(rot(mir(P),(.13,.92,-.02),'z',12),(.13,.92,-.02),'x',-8),(.13,1.10,.03),(.04,.18,.05)),-(P[...,2]+.012))
        add('skin',bf,['#ffb3cf','#fff3f6','#ff86b0'],[lambda P:np.maximum(np.maximum(belly()(P),-tl(P)+.01),-ell(P,(0,.585,.30),(.13,.075,.12))),inn],1)
        add('bow',lambda P:bow(rot(P,(.19,.93,.09),'z',-18),(.19,.93,.11),1.55),['#e8395f','#ff8ba6'],[lambda P:-ell(P,(.19,.93,.15),(.03,.03,.04))],bone=2)
        add('dress',shell(join(g[:1],.02),.016,lambda P:np.maximum(P[...,1]-.36,-(P[...,1]-(.135)))),['#ffffff','#ff9fbd'],[lambda P:.03-np.abs(P[...,1]-.165)],bone=0)
    elif id=='bear':
        ear=lambda P:ell(P,(.245,.895,-.01),(.092,.09,.055))
        g=base(dict(head=(.365,.31,.315),cheek=.02,arm=.056,hand=.074,leg=.072,body=(.21,.2,.185)))+pair(3,4,ear)
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(P,(0,.575,.275),(.125,.09,.09)),.03))(g[1][1]))
        bf=join(g);inn=lambda P:-np.maximum(ell(mir(P),(.245,.895,.045),(.055,.053,.04)),-(P[...,2]-.012))
        add('skin',bf,['#c98246','#f8dcb0'],[lambda P:np.maximum(inn(P),-ell(P,(0,.575,.33),(.127,.092,.1)))],1)
        b0=join([g[0]]+g[6:10],.03)
        def ov(P):
            leg=P[...,1]-.27;bib=np.maximum(np.maximum(P[...,1]-.375,np.abs(P[...,0])-.095),-P[...,2]);cl=np.minimum(leg,bib);cl=np.maximum(cl,-(P[...,1]-.085));return cl
        st=lambda P:np.maximum(join([g[0]],.02)(P)-.031,np.maximum(np.abs(np.abs(P[...,0])-.082)-.02,-(P[...,1]-.26)))
        add('overall',lambda P:np.minimum(shell(b0,.016,ov)(P),st(P)),['#3f74c4','#ffd458','#2c5698'],[lambda P:-sph(mir(P),(.08,.355,.165),.024),lambda P:-np.maximum(box(P,(0,.29,.2),(.052,.034,.06),.01),-box(P,(0,.29,.2),(.044,.026,.08),.01))],bone=None)
    elif id=='penguin':
        fl=lambda P:ell(rot(P,(.2,.34,0),'z',34),(.2,.24,0),(.045,.13,.075))
        g=base(dict(noarm=1,head=(.35,.305,.31),foot=(.088,.042,.125),body=(.215,.205,.19)))
        g=[g[0],g[1]]+[(6,lambda P:fl(P*V(-1,1,1))),(8,fl)]+g[2:]
        g+=[(13,lambda P:ell(rot(P,(0,.13,-.19),'x',-35),(0,.13,-.2),(.06,.03,.075)))]
        bf=join(g)
        add('skin',bf,['#3f78d8','#ffffff','#f9a52c'],[lambda P:np.maximum(np.maximum(belly(.25,.155,.18)(P),-np.maximum(np.minimum(ell(mir(P),(.125,.68,.27),(.15,.165,.16)),ell(P,(0,.58,.27),(.20,.12,.16))),-(P[...,2]-.05)))-.0,-9),lambda P:-(P[...,1]-.088-.0*P[...,2])],1)
        add('beak',lambda P:ell(P,(0,.615,.315),(.068,.034,.075)),['#ffab33','#e0801a'],[lambda P:.004-np.abs(P[...,1]-.609+.2*np.abs(P[...,0]))],bone=2)
        add('scarf',lambda P:scarf(P),['#e5423f','#ffffff'],[lambda P:.014-np.abs((P[...,1]+.02)%.075-.037)+(P[...,1]>.35)*-1.],bone=1)
    elif id=='cat':
        ear=lambda P:smax(cap(P,(.215,.87,0),(.262,1.045,-.01),.10,.022),-(P[...,1]-.82),.02)
        g=base(dict(head=(.355,.295,.305),cheek=.02))+pair(3,4,ear)
        g+=[(13,lambda P:cap(P,(0,.17,-.16),(.09,.2,-.27),.034,.034)),(14,lambda P:uni(.02,cap(P,(.09,.2,-.27),(.16,.33,-.29),.034,.036)))]
        bf=join(g);inn=lambda P:-np.maximum(cap(mir(P),(.222,.89,.075),(.258,.985,.04),.05,.018),-(P[...,2]-.022))
        def stripe(P):
            a=.016-np.abs(np.abs(P[...,0])-.0)*1.;h=np.maximum(P[...,1],0)
            top=np.maximum.reduce([.018-np.abs(P[...,0]-k*.082)-np.maximum(0,.885-abs(k)*.02-P[...,1])*.9 for k in(-1,0,1)]);
            tl=np.where((P[...,2]<-.17)&(P[...,1]<.40),.017-np.abs((P[...,1]+P[...,0]*.6)%.085-.042),-1);return np.maximum(top,tl)
        add('skin',bf,['#ffc93f','#fff6d8','#e88f1c','#ff9fb4'],[lambda P:np.maximum(belly()(P),-ell(P,(0,.575,.3),(.135,.082,.12))),stripe,inn],1)
        add('scarf',lambda P:np.minimum(scarf(P,0),smax(cap(P,(0,.37,.135),(0,.30,.185),.07,.012),ell(P,(0,.33,.15),(.11,.09,.045)),.01)),['#19b5a5','#ffffff'],[lambda P:-np.minimum.reduce([sph(P,(x,y,.185),.022) for x,y in((-.03,.345),(.032,.352),(0,.305))])],bone=1)
    elif id=='sheep':
        import math
        rs=np.random.RandomState(3);pts=[]
        for i in range(26):
            y=1-2*(i+.5)/26;a=i*2.39996;r=math.sqrt(1-y*y);v=np.array([math.cos(a)*r,y,math.sin(a)*r])
            if v[2]>.35 and v[1]<.55:continue
            if v[1]<-.62:continue
            pts.append((v[0]*.30,.70+v[1]*.255,v[2]*.255-.03))
        wool=lambda P:uni(.022,*[sph(P,c,.105) for c in pts],ell(P,(0,.70,-.04),(.31,.26,.24)))
        bp=[]
        for i in range(22):
            y=1-2*(i+.5)/22;a=i*2.39996;r=math.sqrt(1-y*y);bp.append((math.cos(a)*r*.155,.255+y*.135,math.sin(a)*r*.14))
        bw=lambda P:uni(.018,*[sph(P,c,.068) for c in bp],ell(P,(0,.25,0),(.18,.17,.16)))
        ear=lambda P:ell(rot(P,(.29,.69,.05),'z',-62),(.345,.655,.05),(.05,.105,.032))
        g=base(dict(head=(.29,.27,.29),cheek=-.02));body=g;g=base(dict(head=(.29,.27,.29),cheek=-.02))+pair(3,4,ear);bf=join(g)
        add('skin',bf,['#b79be8','#ffc6d8','#6d53ad'],[lambda P:-np.maximum(ell(rot(mir(P),(.29,.69,.05),'z',-62),(.35,.655,.075),(.026,.07,.03)),-9),lambda P:.075-P[...,1]],1)
        add('wool',wool,['#fffaf0','#efe2f5'],[lambda P:.0*P[...,0]-1],bone=2);add('wool2',bw,['#fffaf0'],[],bone=0)
        horn=lambda P:tor(rot(rot(mir(P),(.24,.85,.03),'y',20),(.24,.85,.03),'z',90),(.24,.85,.03),.05,.024)
        add('horn',horn,['#f1b65a','#d18f34'],[lambda P:.006-np.abs((P[...,1]*1.+P[...,2])%.028-.014)],bone=2)
        add('bell',lambda P:np.minimum(sph(P,(0,.375,.20),.042),etor(P,(0,.40,.0),.165,.155,.02,1.)),['#ffd23d','#e5423f','#a86a12'],[lambda P:(sph(P,(0,.375,.20),.05)),lambda P:-np.maximum(np.abs(P[...,1]-.362)-.005,-(P[...,2]-.2))],bone=1)
    elif id=='fox':
        ear=lambda P:smax(cap(P,(.20,.86,0),(.262,1.09,-.015),.108,.018),-(P[...,1]-.82),.02)
        g=base(dict(head=(.35,.285,.30),cheek=.05))+pair(3,4,ear)
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(P,(0,.575,.29),(.075,.055,.075)),.045))(g[1][1]))
        t1=lambda P:cap(P,(0,.18,-.15),(.05,.21,-.30),.05,.09);t2=lambda P:uni(.03,ell(rot(P,(.1,.33,-.38),'x',-32),(.1,.33,-.38),(.105,.165,.105)),cap(P,(.1,.42,-.40),(.11,.53,-.40),.07,.015))
        g+=[(13,t1),(14,t2)];bf=join(g)
        inn=lambda P:-np.maximum(cap(mir(P),(.208,.89,.08),(.255,1.0,.05),.05,.016),-(P[...,2]-.028))
        wh=lambda P:np.maximum.reduce([belly()(P),np.minimum(-ell(mir(P),(.155,.545,.17),(.20,.125,.22)),P[...,2]-.03),np.where((P[...,2]<-.27)&(P[...,1]<.56),(P[...,1]-.405-.018*np.cos(P[...,0]*90)),-1)])
        dk=lambda P:np.maximum.reduce([np.where(np.abs(P[...,0])>.15,P[...,1]-1.01,-1),.075-P[...,1],np.abs(P[...,0])*.8-P[...,1]*.6-.108-np.maximum(0,P[...,1]-.33)*9])
        add('skin',bf,['#f4703a','#fff8ec','#5a2f2a','#ffd9c0'],[wh,dk,inn],1)
        add('vest',shell(join([g[0]],.02),.018,lambda P:np.maximum.reduce([P[...,1]-.375,-(P[...,1]-.17),.05+.18*(.375-P[...,1])-np.where(P[...,2]>0,np.abs(P[...,0]),9)])),['#2f7f6d','#ffd36b'],[lambda P:.014-np.abs(P[...,1]-.187)],bone=0)
        add('scarf',lambda P:scarf(P,0),['#ffd36b'],[],bone=1)
    elif id=='mouse':
        ear=lambda P:ell(rot(P,(.29,.95,-.02),'y',-10),(.30,.955,-.02),(.155,.155,.036))
        g=base(dict(head=(.325,.285,.30),cheek=.03,body=(.18,.185,.16)))+pair(3,4,ear)
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(P,(0,.58,.28),(.07,.05,.07)),.04))(g[1][1]))
        g+=[(13,lambda P:cap(P,(0,.14,-.15),(-.10,.12,-.28),.018,.016)),(14,lambda P:cap(P,(-.10,.12,-.28),(-.20,.24,-.33),.016,.012))]
        bf=join(g,.024);inn=lambda P:-np.maximum(ell(mir(P),(.30,.955,.03),(.108,.108,.04)),-(P[...,2]+.0))
        add('skin',bf,['#aab6d6','#f6f8ff','#ffb8c9'],[lambda P:np.maximum(belly()(P),-ell(P,(0,.565,.29),(.11,.072,.12))),lambda P:np.maximum(inn(P),np.where((P[...,2]<-.17)&(P[...,1]<.36),.17-0*P[...,0],-1))],1)
        add('dress',shell(join([g[0]],.02),.02,lambda P:np.maximum(P[...,1]-.365,-(P[...,1]-(.12)))),['#ffd84a','#ffffff','#f2a51f'],[lambda P:np.maximum(.012-np.abs(P[...,1]-.15),-1),lambda P:-np.minimum.reduce([sph(P,c,.026) for c in((.09,.25,.15),(-.07,.22,.17),(.0,.3,.17),(-.15,.28,.06),(.16,.19,.06),(.02,.2,.19))])],bone=0)
        add('bow',lambda P:bow(rot(P,(-.13,.945,.1),'z',18),(-.13,.945,.12),1.3),['#e8395f','#ff8ba6'],[lambda P:-ell(P,(-.13,.945,.155),(.026,.026,.03))],bone=2)
    elif id=='panda':
        ear=lambda P:ell(P,(.25,.895,-.01),(.09,.088,.055))
        g=base(dict(head=(.365,.31,.315),cheek=.03,arm=.056,hand=.074,leg=.072,body=(.21,.2,.185)))+pair(3,4,ear)
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(P,(0,.575,.28),(.10,.07,.07)),.03))(g[1][1]));bf=join(g)
        dk=lambda P:np.maximum.reduce([-(ear(mir(P))-.004)*1.,np.where((np.abs(P[...,0])>.14)&(P[...,1]<.44),np.abs(P[...,0])-.165,-1),.135-P[...,1],-np.maximum(ell(rot(mir(P),(.142,.66,.28),'z',28),(.142,.655,.27),(.092,.118,.12)),-(P[...,2]-.08))])
        add('skin',bf,['#ffffff','#40424f'],[dk],1)
        add('vest',shell(join([g[0]],.02),.018,lambda P:np.maximum.reduce([P[...,1]-.38,-(P[...,1]-.155)])),['#d8433b','#ffd458'],[lambda P:np.maximum.reduce([.012-np.abs(P[...,1]-.172),np.where(P[...,2]>0,.011-np.abs(P[...,0]),-1),np.where(P[...,2]>0,-np.minimum.reduce([ell(P,(0,y,.2),(.04,.013,.06)) for y in(.33,.28,.23)]),-1)])],bone=0)
    elif id=='seal':
        g=base(dict(head=(.365,.30,.32),cheek=.04,foot=(.095,.036,.125),hand=.07,body=(.21,.205,.19)))
        g+=[(13,lambda P:ell(P,(0,.1,-.2),(.07,.04,.09)))]
        g[1]=(2,(lambda h:lambda P:uni(.022,h(P),ell(mir(P),(.052,.585,.30),(.066,.05,.055))))(g[1][1]));bf=join(g)
        add('skin',bf,['#86cdec','#f3fbff','#5aa9d0'],[lambda P:np.maximum(belly()(P),-ell(mir(P),(.052,.58,.33),(.075,.058,.07))),lambda P:-np.minimum.reduce([sph(P,c,r) for c,r in(((.19,.87,-.14),.05),((-.1,.94,-.1),.04),((-.24,.78,-.16),.045),((.05,.8,-.29),.05),((-.13,.33,-.16),.04))])],1)
        add('collar',lambda P:np.minimum(shell(join([g[0]],.02),.022,lambda P:np.maximum.reduce([P[...,1]-.40,-(P[...,1]-(.31-.07*(P[...,2]<0))),-9+0*P[...,0]]))(P),smax(cap(P,(0,.345,.155),(0,.265,.2),.05,.03),ell(P,(0,.3,.18),(.07,.06,.03)),.01)),['#2f5fb8','#ffffff','#e5423f'],[lambda P:.007-np.abs(np.abs(P[...,1]-(.31-.07*(P[...,2]<0)))-.022),lambda P:-np.maximum(ell(P,(0,.3,.18),(.075,.055,.05)),-(P[...,2]-.158))],bone=1)
        hat=lambda P:np.minimum(ell(P,(.05,.985,-.02),(.145,.05,.14)),etor(P,(.05,.955,-.02),.115,.11,.024,1.2))
        add('hat',lambda P:hat(rot(P,(.05,.96,0),'z',14)),['#ffffff','#2f5fb8'],[lambda P:.02-np.abs(rot(P,(.05,.96,0),'z',14)[...,1]-.948)],bone=2)
    elif id=='hedge':
        import math;sp=[]
        for i in range(120):
            y=1-2*(i+.5)/120;a=i*2.39996;r=math.sqrt(1-y*y);v=np.array([math.cos(a)*r,y,math.sin(a)*r])
            if v[2]>.12+.25*max(0,v[1]-.55)*0 and v[1]<.86:continue
            if v[2]>.25 or v[1]<-.55:continue
            c=np.array([v[0]*.29,.69+v[1]*.25,v[2]*.25-.03]);t=c+np.array([v[0]*.13,v[1]*.10+.02,v[2]*.13-.06]);sp.append((c,t))
        spk=lambda P:uni(.012,ell(P,(0,.69,-.055),(.335,.285,.265)),*[cap(P,a,b,.052,.008) for a,b in sp])
        ear=lambda P:ell(P,(.265,.85,.09),(.062,.062,.04))
        g=base(dict(head=(.32,.275,.29),cheek=.02))+pair(3,4,ear)
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(P,(0,.585,.285),(.062,.048,.075)),.045))(g[1][1]));bf=join(g)
        add('skin',bf,['#f7dcb6','#ffc0b0'],[lambda P:-np.maximum(ell(mir(P),(.265,.85,.125),(.036,.036,.03)),-9)],1)
        add('spike',spk,['#7a5a4c','#a9806a'],[lambda P:(np.linalg.norm((P-V(0,.69,-.05))/V(1.12,1.,1.),axis=-1)-.355)],bone=2)
        b0=join([g[0]],.02);add('jacket',shell(b0,.018,lambda P:np.maximum.reduce([P[...,1]-.385,-(P[...,1]-.15)])),['#e5423f','#ffffff','#b22c30'],[lambda P:np.where(P[...,2]>0,.012-np.abs(P[...,0]),-1),lambda P:.012-np.abs(P[...,1]-.168)],bone=0)
        add('scarf',lambda P:scarf(P,0),['#ffffff'],[],bone=1)
        gg=lambda P:np.minimum(tor(rot(mir(P),(.10,.905,.235),'x',62),(.10,.905,.235),.062,.02),ell(rot(mir(P),(.10,.905,.235),'x',62),(.10,.9,.235),(.06,.015,.06)))
        add('goggle',gg,['#3a3f55','#8fe3ff'],[lambda P:-ell(rot(mir(P),(.10,.905,.235),'x',62),(.10,.915,.235),(.05,.05,.05))],bone=2)
    elif id=='dragon':
        horn=lambda P:cap(P,(.17,.92,-.03),(.235,1.08,-.09),.05,.012)
        g=base(dict(head=(.35,.30,.305),cheek=.04,hand=.07,leg=.072))
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(P,(0,.585,.27),(.15,.082,.095)),.05))(g[1][1]))
        g+=[(13,lambda P:cap(P,(0,.17,-.13),(0,.10,-.30),.10,.06)),(14,lambda P:cap(P,(0,.10,-.30),(.03,.15,-.45),.06,.018))];bf=join(g)
        add('skin',bf,['#2fb8a8','#fff0bf','#1c8f86'],[lambda P:np.maximum(belly(.25,.135,.17)(P),-ell(P,(0,.55,.30),(.15,.065,.14))),lambda P:-np.minimum.reduce([sph(P,c,r) for c,r in(((.24,.74,-.15),.045),((.17,.67,-.25),.035),((-.23,.7,-.18),.045),((-.15,.79,-.2),.03),((.27,.65,-.08),.025))])],1)
        add('horn',lambda P:horn(mir(P)),['#ffe9a8','#e9b64e'],[lambda P:.008-np.abs(P[...,1]%.045-.022)],bone=2)
        fin=lambda P:uni(.015,*[smax(cap(P,a,b,.05,.008),np.abs(P[...,0])-.022,.012) for a,b in(((0,.93,-.06),(0,1.06,-.13)),((0,.85,-.2),(0,.95,-.30)),((0,.72,-.27),(0,.78,-.38)),((0,.33,-.14),(0,.38,-.24)),((0,.2,-.2),(0,.25,-.31)))])
        add('fin',fin,['#ff8b4a'],[],bone=None)
        wing=lambda P:(lambda Q:smax(np.minimum.reduce([ell(Q,(.0,.03,0),(.11,.07,.3)),ell(Q,(.05,-.02,0),(.09,.05,.3)),ell(Q,(-.02,-.03,0),(.07,.05,.3))]),np.abs(Q[...,2])-.012,.008))(rot(rot(mir(P),(.17,.37,-.17),'y',-40),(.17,.37,-.17),'z',28)-V(.24,.40,-.17))
        add('wing',wing,['#ffb36b','#ff8b4a'],[lambda P:.01-np.abs((np.abs(P[...,0])*1.4+P[...,1]*.4)%.07-.035)],bone=1)
    elif id=='otter':
        ear=lambda P:ell(P,(.285,.835,.0),(.055,.055,.04))
        g=base(dict(head=(.355,.29,.305),cheek=.05))+pair(3,4,ear)
        g[1]=(2,(lambda h:lambda P:uni(.022,h(P),ell(mir(P),(.055,.585,.285),(.075,.052,.06))))(g[1][1]))
        g+=[(13,lambda P:cap(P,(0,.15,-.13),(0,.09,-.30),.075,.06)),(14,lambda P:ell(P,(0,.075,-.40),(.065,.035,.13)))];bf=join(g)
        add('skin',bf,['#9a6a4a','#ffe9cf'],[lambda P:np.maximum(belly()(P),np.minimum(-ell(P,(0,.60,.19),(.30,.20,.24)),P[...,2]-.0))],1)
        import math
        sh=lambda P:(lambda Q:np.maximum(ell(Q,(0,0,0),(.082,.074,.03)),-(Q[...,1]+.052)))(P-V(0,.29,.205))
        add('shell',sh,['#ffd1dc','#ff93ad'],[lambda P:.008-np.abs((np.arctan2(P[...,0],P[...,1]-.225)*1.0)%.32-.16)*.12],bone=0)
        add('scarf',lambda P:scarf(P,0),['#3fa7e0','#ffffff'],[lambda P:.01-np.abs(P[...,1]-.402)],bone=1)
    elif id=='owl':
        fl=lambda P:ell(rot(P,(.2,.34,0),'z',30),(.205,.24,-.01),(.05,.135,.085))
        tuft=lambda P:cap(P,(.20,.89,.03),(.285,1.03,.02),.07,.012)
        g=base(dict(noarm=1,head=(.365,.31,.315),foot=(.08,.04,.105),body=(.215,.205,.19)))
        g=[g[0],g[1]]+[(6,lambda P:fl(P*V(-1,1,1))),(8,fl)]+g[2:]+pair(3,4,tuft)+[(13,lambda P:ell(rot(P,(0,.14,-.19),'x',-40),(0,.14,-.22),(.075,.025,.09)))];bf=join(g)
        disc=lambda P:-np.maximum(np.minimum(ell(mir(P),(.135,.675,.26),(.158,.17,.17)),ell(P,(0,.585,.26),(.14,.10,.16))),-(P[...,2]-.05))
        add('skin',bf,['#8f72c8','#fff4e2','#f5a63a','#6c50a4'],[lambda P:np.maximum(disc(P),belly(.25,.15,.18)(P)),lambda P:.082-P[...,1],lambda P:np.where((P[...,2]>.05)&(P[...,1]<.44),-np.minimum.reduce([ell(P,(x,y,.19),(.017,.012,.1)) for x,y in((0,.32),(-.05,.29),(.05,.29),(0,.26),(-.09,.25),(.09,.25),(-.05,.22),(.05,.22),(0,.19))]),-1)],1)
        add('beak',lambda P:smax(cap(P,(0,.635,.31),(0,.595,.355),.036,.014),-9+0*P[...,0],.01),['#ffb43a'],[],bone=2)
        hat=lambda P:np.minimum(box(rot(P,(0,1.0,-.02),'y',45),(0,1.025,-.02),(.165,.012,.165),.008),ell(P,(0,.965,-.02),(.15,.06,.14)))
        ts=lambda P:np.minimum(cap(P,(0,1.04,-.02),(.17,1.035,.06),.008),cap(P,(.17,1.035,.06),(.19,.95,.08),.011,.02))
        add('cap',lambda P:hat(rot(P,(0,.97,0),'z',-10)),['#37406e'],[],bone=2);add('tassel',lambda P:ts(rot(P,(0,.97,0),'z',-10)),['#ffd458'],[],bone=2)
    elif id=='toto':   # 案内役の カモメ（水兵の 帽子と えり）
        fl=lambda P:ell(rot(P,(.2,.34,0),'z',32),(.205,.235,-.02),(.046,.14,.085))
        g=base(dict(noarm=1,head=(.345,.305,.31),foot=(.088,.034,.12),body=(.215,.205,.19),leg=.04,cheek=.02))
        g=[g[0],g[1]]+[(6,lambda P:fl(P*V(-1,1,1))),(8,fl)]+g[2:]+[(13,lambda P:uni(.02,*[cap(P,(x*.4,.15,-.16),(x,.17,-.31),.05,.018) for x in(-.07,0,.07)]))];bf=join(g)
        wing=lambda P:np.maximum(-fl(mir(P))+.004,-(P[...,1]-.0)*0-9)
        add('skin',bf,['#ffffff','#f79a2b','#a9b7cc','#4a5470'],[lambda P:np.where(np.abs(P[...,2]+.0)<.2,.088-P[...,1],-1),lambda P:np.maximum(-np.maximum(fl(mir(P))-.012,.19-np.abs(P[...,0])),-np.maximum(ell(P,(0,.30,-.17),(.17,.12,.10)),P[...,2]+.10)),lambda P:-np.minimum(np.maximum(fl(mir(P))-.012,P[...,1]-.155),ell(P,(0,.17,-.33),(.12,.05,.05)))],1)
        add('beak',lambda P:uni(.02,ell(P,(0,.612,.33),(.062,.036,.10)),sph(P,(0,.598,.415),.026)),['#ffb12e','#e8542a','#c9761a'],[lambda P:-ell(P,(0,.585,.425),(.035,.020,.035)),lambda P:.004-np.abs(P[...,1]-.602+.16*np.abs(P[...,0]))],bone=2)
        add('collar',lambda P:np.minimum(shell(join([g[0]],.02),.022,lambda P:np.maximum.reduce([P[...,1]-.40,-(P[...,1]-(.30-.07*(P[...,2]<0))),-9+0*P[...,0]]))(P),smax(cap(P,(0,.345,.165),(0,.255,.215),.055,.03),ell(P,(0,.295,.19),(.075,.065,.032)),.01)),['#2c5fc4','#ffffff','#e5423f'],[lambda P:.007-np.abs(np.abs(P[...,1]-(.30-.07*(P[...,2]<0)))-.022),lambda P:-np.maximum(ell(P,(0,.295,.19),(.08,.06,.055)),-(P[...,2]-.165))],bone=1)
        hat=lambda P:np.minimum(uni(.03,ell(P,(0,1.03,-.02),(.215,.055,.205)),ell(P,(0,.985,-.02),(.17,.06,.165))),etor(P,(0,.955,-.02),.165,.16,.03,1.35))
        rh=lambda P:rot(P,(0,.96,0),'z',-9)
        add('hat',lambda P:hat(rh(P)),['#ffffff','#2c5fc4','#ffce3a'],[lambda P:.030-np.abs(rh(P)[...,1]-.957),lambda P:-np.maximum(ell(rh(P),(0,.972,.18),(.038,.040,.05)),-(P[...,2]-.05))],bone=2)
        rib=lambda P:np.minimum(cap(P,(.10,.945,-.19),(.17,.80,-.30),.016,.026),cap(P,(.12,.945,-.18),(.24,.83,-.27),.016,.026))
        add('tassel',lambda P:rib(rh(P)),['#2c5fc4'],[],bone=2)
    elif id=='koro':   # ころころ屋の 店主：タヌキ（ずきん・前かけ・頭の 葉っぱ）
        ear=lambda P:ell(P,(.25,.90,-.01),(.080,.085,.052))
        g=base(dict(head=(.37,.295,.31),cheek=.05,body=(.225,.21,.20),arm=.056,hand=.072,leg=.072))+pair(3,4,ear)
        g[1]=(2,(lambda h:lambda P:smin(h(P),ell(P,(0,.585,.285),(.105,.070,.085)),.03))(g[1][1]))
        g+=[(13,lambda P:cap(P,(0,.17,-.15),(.05,.17,-.30),.085,.125)),(14,lambda P:cap(P,(.05,.17,-.30),(.10,.27,-.41),.125,.055))];bf=join(g)
        inn=lambda P:-np.maximum(ell(mir(P),(.25,.90,.045),(.046,.048,.04)),-(P[...,2]-.012))
        mask=lambda P:-np.maximum(ell(rot(mir(P),(.165,.655,.2),'z',28),(.17,.655,.24),(.135,.105,.16)),-(P[...,2]-.05))
        tl=lambda P:np.where((P[...,2]<-.17)&(P[...,1]<.44),np.maximum(.028-np.abs(P[...,2]+.25),np.where(P[...,2]<-.41,1.,-1.)*.05),-1)
        paw=lambda P:np.maximum(.075-P[...,1],np.where(np.abs(P[...,0])>.262,.262-P[...,1],-1))
        add('skin',bf,['#b98556','#ffe9c8','#6b4632','#ff9f9f'],[lambda P:np.maximum(belly()(P),np.maximum(-ell(P,(0,.575,.30),(.150,.085,.13)),-ell(mir(P),(.135,.80,.24),(.07,.035,.09)))),lambda P:np.maximum(np.maximum(np.minimum(mask(P),ell(P,(0,.575,.30),(.150,.085,.13))),tl(P)),paw(P)),inn],1)
        b0=join([g[0]],.02)
        ap=lambda P:np.maximum.reduce([P[...,1]-(.375-.9*np.maximum(np.abs(P[...,0])-.08,0)),-(P[...,1]-.105),-(P[...,2]-.0)])
        import math
        def star(P):
            x=P[...,0];y=P[...,1]-.235;a=np.arctan2(x,y);r=np.hypot(x,y);m=np.abs(((a+math.pi/5)%(2*math.pi/5))-math.pi/5);ax=np.cos(m)*r;ay=np.sin(m)*r;n=np.array([.030*math.sin(math.pi/5),-(.030*math.cos(math.pi/5)-.066)]);n/=np.linalg.norm(n);return -((ax-.066)*n[0]+ay*n[1])
        add('apron',shell(b0,.017,ap),['#2f9d8c','#ffd347','#ffffff'],[star,lambda P:.010-np.abs(P[...,1]-.128)],bone=0)
        add('strap',shell(b0,.012,lambda P:np.maximum(np.abs(P[...,1]-.20)-.018,P[...,2]-.01)),['#ffffff'],[],bone=0)
        hd=g[1][1];band=lambda P:smax(smax(hd(P)-.022,np.abs(P[...,1]-(.865+.16*P[...,2]))-.036,.008),-(hd(P)+.01),.004)
        kn=lambda P:np.minimum(sph(P,(.0,.80,-.33),.036),np.minimum(cap(P,(0,.80,-.33),(.10,.74,-.40),.018,.040),cap(P,(0,.80,-.33),(-.06,.71,-.40),.018,.040)))
        add('cap',lambda P:np.minimum(band(P),kn(P)),['#e8483c','#ffffff'],[lambda P:-np.minimum.reduce([sph(P,(math.sin(a)*.36,.865+.16*math.cos(a)*.31,math.cos(a)*.31),.024) for a in np.linspace(-2.2,2.2,13)])],bone=2)
        lf=lambda P:np.minimum(smax(ell(rot(P,(0,.99,.05),'x',-28),(0,1.075,.05),(.062,.105,.05)),np.abs(rot(P,(0,.99,.05),'x',-28)[...,2]-.05)-.010,.008),cap(P,(0,.955,.05),(0,1.0,.05),.010))
        add('leaf',lambda P:lf(rot(P,(0,.96,.05),'z',-16)),['#6cc23a','#3f8f2a'],[lambda P:.005-np.abs(rot(P,(0,.96,.05),'z',-16)[...,0])],bone=2)
    return dict(groups=g,parts=P_)
CAST=['frog','rabbit','bear','penguin','cat','sheep','fox','mouse','panda','seal','hedge','dragon','otter','owl','toto','koro']
