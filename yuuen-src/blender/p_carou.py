# メリーゴーラウンド：木馬は 形の式（SDF）から 彫る。台・屋根・まん中の 鏡は 組み立て
from pw import *
from p_ground import split
from chars import seg,ell,su,sU,smx,ln
from skimage.measure import marching_cubes
import fast_simplification as FS
CX,CZ=0.,50.;R0=8.3;PY=.42
V=lambda *a:np.array(a,float)
def surf(m,f,lo,hi,mt,res=.0135,keep=.2):
    ax=[np.arange(a,b,res) for a,b in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1);D=f(G).astype('f4')
    if D.min()>0: return
    P,F,_,_=marching_cubes(D,0);P=P*res+np.array(lo);F=F[:,::-1];P,F=FS.simplify(P.astype('f4'),F.astype('i4'),target_reduction=1-keep)
    e=.004;N=np.stack([f(P+V(*(e if i==j else 0 for j in range(3))))-f(P-V(*(e if i==j else 0 for j in range(3)))) for i in range(3)],-1);N=nrm(N);c=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);bad=(c*N[F].mean(1)).sum(1)<0;F[bad]=F[bad][:,::-1]
    k=np.abs(N).argmax(1);U=np.where((k==0)[:,None],P[:,[2,1]],np.where((k==1)[:,None],P[:,[0,2]],P[:,[0,1]]));m.raw(P,N,U*mt.u,F,mt)
def cone(p,a,b,r0,r1,sq): return seg(p,V(*a),V(*b),r0,r1,sq)
def hbody(p):
    q=np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);s=lambda a,b,r0,r1,sq=None:seg(p,V(*a),V(*b),r0,r1,sq);t=lambda a,b,r0,r1,sq=None:seg(q,V(*a),V(*b),r0,r1,sq)
    d=sU(.10,s((0,1.02,-.40),(0,1.0,.34),.205,.205,(.86,1,1)),ell(p,V(0,1.04,-.44),(.19,.21,.23)),ell(p,V(0,1.0,.42),(.165,.215,.20)))
    d=su(d,s((0,1.12,.42),(0,1.50,.70),.175,.098,(.62,1,1)),.10);hd=sU(.035,s((0,1.545,.715),(0,1.30,.985),.092,.054,(.78,1,1)),ell(p,V(0,1.475,.765),(.062,.085,.095)),ell(p,V(0,1.285,1.0),(.046,.050,.058)));d=su(d,hd,.05)
    d=su(d,t((.045,1.60,.70),(.062,1.705,.715),.030,.006,(1,1,.6)),.012)
    fl=sU(.03,t((.105,.92,.40),(.125,.80,.74),.098,.056),t((.125,.80,.74),(.125,.60,.60),.044,.032),t((.125,.60,.60),(.125,.575,.505),.034,.034));bl=sU(.03,t((.105,.94,-.44),(.13,.70,-.58),.140,.070),t((.13,.70,-.58),(.135,.60,-.88),.056,.040),t((.135,.60,-.88),(.135,.40,-.98),.038,.033))
    return su(su(d,fl,.05),bl,.06)
def horse(coat,mane,sad,blk,gold='#e2b04a',eye='#1a1414'):
    m=M();pt=lambda c,r=-.28,w=.16,me=0.:Mt('paint',c,wear=w,rough=r,metal=me);go=pt(gold,-.1,.2,.9)
    surf(m,hbody,(-.32,.34,-1.12),(.32,1.76,1.1),pt(coat),keep=.13)
    q=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1);mk=pt(mane,-.15)
    def hoof(p): a=q(p);return np.minimum(seg(a,V(.125,.580,.500),V(.125,.572,.450),.037,.052),seg(a,V(.135,.415,-.975),V(.135,.355,-1.005),.036,.052))
    surf(m,hoof,(-.22,.25,-1.1),(.22,.70,.66),pt('#3a2c26',-.2),keep=.12)
    # たてがみ：首の うしろから 巻いて なびく 束
    def man(p):
        o=[]
        for i,t in enumerate(np.linspace(0,1,8)):
            b=V(0,1.62,.68)*(1-t)+V(0,1.22,.33)*t;w=(-1)**i*.05;a1=b+V(w*.6,.05,-.05);a2=b+V(w*1.5,-.02,-.15-.03*np.sin(i*2));a3=b+V(w*1.9,-.13,-.15);a4=b+V(w*1.7,-.20,-.09);o+=[sU(.02,seg(p,b,a1,.040,.042),seg(p,a1,a2,.042,.036),seg(p,a2,a3,.036,.026),seg(p,a3,a4,.026,.008))]
        o+=[sU(.02,seg(p,V(0,1.64,.72),V(.02,1.60,.84),.035,.028),seg(p,V(.02,1.60,.84),V(.03,1.50,.885),.028,.008))];return sU(.016,*o)
    surf(m,man,(-.2,.9,.05),(.2,1.78,.95),mk,keep=.14)
    def tail(p):
        o=[]
        for i,(x,k) in enumerate(((0,1.),(.05,.92),(-.05,.86))):
            c=[V(0,1.10,-.62),V(x*.6,1.17,-.75),V(x,1.05,-.91*k-.05),V(x*1.6,.82,-.97*k-.03),V(x*1.8,.64,-.90*k),V(x*1.5,.55,-1.0*k)];r=[.045,.062,.066,.054,.036,.008];o.append(sU(.02,*[seg(p,c[j],c[j+1],r[j],r[j+1]) for j in range(5)]))
        return sU(.018,*o)
    surf(m,tail,(-.22,.45,-1.18),(.22,1.3,-.5),mk,keep=.13)
    z=lambda p:np.abs(p[...,2]);b0=lambda p:hbody(p)
    sc=lambda p:.735+.030*np.abs(np.sin(p[...,2]*20))
    surf(m,lambda p:np.maximum(np.maximum(np.abs(b0(p)-.008)-.007,z(p)-.33),sc(p)-p[...,1]),(-.30,.68,-.36),(.30,1.32,.36),pt(blk,-.05),keep=.13)
    surf(m,lambda p:np.maximum(np.maximum(np.abs(b0(p)-.014)-.008,np.abs(p[...,1]-sc(p)-.013)-.012),z(p)-.335),(-.30,.68,-.36),(.30,.84,.36),go,.010,keep=.15)
    surf(m,lambda p:np.maximum(np.abs(b0(p)-.014)-.009,np.minimum(np.abs(p[...,2]-.32),np.abs(p[...,2]+.32))-.013),(-.30,.70,-.38),(.30,1.32,.38),go,.010,keep=.12)
    def saddle(p):
        s=np.maximum(np.maximum(b0(p)-.034,z(p)-.215),.93-p[...,1]);k=sU(.03,s,seg(q(p),V(0,1.235,-.225),V(.085,1.205,-.215),.040,.028),seg(p,V(0,1.24,.20),V(0,1.295,.215),.036,.030));return k
    surf(m,saddle,(-.28,.88,-.30),(.28,1.38,.30),Mt('leather',sad,rough=-.12),.0115,keep=.13)
    surf(m,lambda p:np.maximum(np.maximum(np.abs(b0(p)-.010)-.010,np.abs(p[...,1]-1.02+(p[...,2]-.45)*.45)-.022),.30-p[...,2]),(-.26,.70,.28),(.26,1.25,.70),pt(sad,-.1),.0105,keep=.13)
    # くつわ
    def bri(p): a=np.abs((p[...,1]-1.375)*.62-(p[...,2]-.90)*.78)-.011;b=np.abs((p[...,1]-1.53)*.75-(p[...,2]-.735)*.66)-.011;return np.maximum(np.maximum(np.abs(b0(p)-.005)-.007,np.minimum(a,b)),1.25-p[...,1])
    surf(m,bri,(-.13,1.2,.55),(.13,1.68,1.08),pt(sad,-.1),.0085,keep=.13)
    for s in (1,-1):
        m.ball((s*.068,1.495,.815),.0185,pt(eye,-.5,0),10,7);m.ball((s*.081,1.502,.822),.005,pt('#ffffff',-.5,0),6,4)
        for p in ((s*.145,1.02,.56),(s*.200,.98,.46),(s*.092,1.445,.735)): m.ball(p,.026,go,10,7)
        m.tube(spline([(s*.055,1.33,.95),(s*.16,1.30,.66),(s*.13,1.30,.36),(0,1.33,.21)],6),.007,pt(sad),5) # たづな
        m.rod((s*.215,.99,.02),(s*.225,.70,.05),.008,pt(sad),5);m.box((s*.225,.665,.05),(.07,.018,.10),go,.006) # あぶみ
    # 花かざり
    for i in range(7): a=i/7*6.28;m.ball((np.sin(a)*.030,1.075+np.cos(a)*.030,.605),.021,pt(blk if i%2 else sad,-.1),7,5)
    m.ball((0,1.075,.622),.022,go,8,6)
    # 心棒：ねじれた 真ちゅう
    m.rod((0,-.22,.085),(0,3.6,.085),.021,go,10)
    for k in (0,np.pi): a=np.linspace(0,26,110);m.tube(np.stack([.021*np.cos(a+k),1.34+np.linspace(0,2.1,110),.085+.021*np.sin(a+k)],1),.0075,go,5)
    return m
def make(W):
    H=[('#f3ece0','#e9d7ae','#b83a33','#2f7f86'),('#3a3436','#d9b25a','#2f5f8a','#c9483c'),('#9a5a38','#f0e2c6','#2f7a62','#e0a53a'),('#e6c0bf','#fbf3e8','#7a4a86','#f0d27a')]
    for i,h in enumerate(H): W.proto('horse'+'ABCD'[i],horse(*h));W.fl('horse'+'ABCD'[i],far=70)
    wh=Mt('paint',PAL['white'],wear=.18,rough=-.18);cr=Mt('paint',PAL['cream'],wear=.2,rough=-.15);rd=Mt('paint',PAL['coral'],wear=.22,rough=-.15);tl=Mt('paint',PAL['teal'],wear=.2,rough=-.15);go=Mt('steel',PAL['gold'],metal=1.,rough=-.15);gp=Mt('paint','#e0aa45',wear=.15,metal=.8,rough=-.05);lamp=Mt('plaster','#ffdf9e',emi=1);mr=Mt('steel','#eef2f4',metal=1.,rough=-.48)
    # 動かない：石の 段と 柵の かわりの 花の ふち
    g=M();g.lathe([(R0+.05,.0),(R0+1.0,.0),(R0+1.0,.13),(R0+.97,.16),(R0+.05,.16)][::-1],Mt('terrazzo','#d8cdb8'),72,(CX,0,CZ));g.lathe([(R0+.02,.0),(R0+.5,.0),(R0+.5,.29),(R0+.47,.32),(R0+.02,.32)][::-1],Mt('terrazzo','#c9bda6'),72,(CX,0,CZ));split(W,g)
    W.ccyl(CX,CZ,R0+1.0,0,.16,k=2);W.ccyl(CX,CZ,R0+.5,0,.32,k=2);W.ccyl(CX,CZ,R0,0,PY,k=2);W.ccyl(CX,CZ,2.7,0,4)
    # 輪の うで（外がわ、動かない）：南
    g=M();a=np.pi/2*0+.0;x,z=np.sin(a)*(R0+1.35),np.cos(a)*(R0+1.35);g.push((CX+x,0,CZ+z),rotY(a));g.lathe([(0,0),(.26,0),(.24,.08),(.10,.16),(.07,.4),(.055,1.6),(.075,1.7),(.055,1.8),(.05,2.75),(.09,2.85),(0,2.95)][::-1],tl,18);g.ball((0,2.98,0),.09,gp,14,9);g.beam((0,2.55,0),(0,2.62,-1.15),.10,.12,rd);g.tube(spline([(0,1.9,0),(0,2.3,-.25),(0,2.56,-.8)],6),.022,gp,6);g.box((0,2.52,-1.22),(.16,.26,.34),gp,.03);g.pop();split(W,g);W.ccyl(CX+x,CZ+z,.2,0,3)
    # まわる 台と 屋根
    m=M()
    for r0,r1,n in ((2.4,4.0,40),(4.0,5.9,56),(5.9,R0,72)): m.lathe([(r0,PY),(r1-.02,PY)][::-1],Mt('deck','#c8a578',rough=-.12),n)
    m.lathe([(R0-.06,.12),(R0,.14),(R0+.02,.30),(R0+.05,PY-.02),(R0+.03,PY+.01),(R0-.04,PY+.015)],rd,96)
    for i in range(48): a=i/48*2*np.pi;m.ball((np.cos(a)*(R0+.045),.27,np.sin(a)*(R0+.045)),.030,lamp,6,4)
    m.lathe([(R0+.035,.345),(R0+.05,.355),(R0+.035,.37)],go,96)
    # まん中：鏡と 絵の 十二角
    N=12;rc=2.35
    for i in range(N):
        a=(i+.5)/N*2*np.pi;m.push((np.sin(a)*rc,0,np.cos(a)*rc),rotY(a));w=2*rc*np.tan(np.pi/N)
        m.box((0,PY+.40,0),(w,.80,.06),cr,.01);m.box((0,PY+.40,.035),(w*.7,.5,.02),[tl,rd,Mt('paint',PAL['must'],wear=.2)][i%3],.02);m.box((0,PY+1.95,0),(w,2.2,.05),wh,.01);m.box((0,PY+1.92,.03),(w*.74,1.86,.012),mr,.004)
        fr=[(-w*.39,PY+.98),(w*.39,PY+.98),(w*.39,PY+2.62),(w*.22,PY+2.86),(0,PY+2.94),(-w*.22,PY+2.86),(-w*.39,PY+2.62)];m.tube(np.array([(x,y,.045) for x,y in fr]+[(fr[0][0],fr[0][1],.045)]),.022,gp,6)
        for y in np.linspace(PY+1.05,PY+2.6,6):
            for s in (-1,1): m.ball((s*w*.45,y,.05),.026,lamp,6,4)
        m.box((0,PY+3.35,.02),(w,.62,.08),cr,.02);m.ball((0,PY+3.35,.08),.13,gp,12,8);m.pop()
        a=i/N*2*np.pi;rr=rc/np.cos(np.pi/N);m.rod((np.sin(a)*rr,PY,np.cos(a)*rr),(np.sin(a)*rr,PY+3.7,np.cos(a)*rr),.05,gp,8)
    # 屋根：しま模様の 布、ふちは 波形の 板
    K=16;ye=4.55;yt=7.1;re=9.0
    for i in range(K):
        a0=i/K*2*np.pi;a1=(i+1)/K*2*np.pi
        for h in (0,1):
            b0=a0+(a1-a0)*h/2;b1=b0+(a1-a0)/2;u=np.linspace(0,1,9);r=.42+(re-.42)*u;y=yt-(yt-ye)*u**.72;P=np.stack([np.stack([np.sin(b)*r,y+.0,np.cos(b)*r],1) for b in np.linspace(b0,b1,4)]);m.grid(P,Mt('canvas',[PAL['coral'],'#f6ead0'][h],wear=.06),flip=True);m.grid(P-[0,.03,0],Mt('canvas','#f3dfb8'),flip=False)
        # 天井の 骨と 電球
        m.beam((np.sin(a0)*2.4,ye-.12,np.cos(a0)*2.4),(np.sin(a0)*(re-.1),ye-.12,np.cos(a0)*(re-.1)),.09,.16,wh)
        for t in np.linspace(2.9,re-.5,9): m.ball((np.sin(a0)*t,ye-.225,np.cos(a0)*t),.040,lamp,6,4)
        am=(a0+a1)/2;w=2*re*np.tan(np.pi/K);m.push((np.sin(am)*(re+.02),0,np.cos(am)*(re+.02)),rotY(am))
        x=np.linspace(-w/2,w/2,25);top=ye+.42+.26*np.cos(x/w*np.pi)**2;bot=ye-.28-.13*np.abs(np.sin((x/w+.5)*np.pi*3))
        for z,f in ((.03,False),(-.03,True)): m.grid(np.stack([np.stack([x,top,np.full(25,z)],1),np.stack([x,bot,np.full(25,z)],1)]),(rd if i%2 else cr) if z>0 else wh,flip=f)
        m.tube(np.stack([x,top+.01,np.full(25,0)],1),.035,gp,6);m.tube(np.stack([x,bot,np.full(25,.0)],1),.022,gp,5)
        if i%4==0: sign(m,'carou',(0,ye+.17,.06),.62,None,.9)
        else:
            m.lathe([(0,.05),(.30,.045),(.34,.02),(.34,0)],[tl,rd,Mt('paint',PAL['navy'],wear=.2)][i%3],24,(0,ye+.17,.03),rotX(np.pi/2));m.lathe([(.29,.055),(.33,.05),(.36,.02)],gp,24,(0,ye+.17,.03),rotX(np.pi/2));m.ball((0,ye+.17,.09),.11,mr,14,9)
            for k in range(10): b=k/10*2*np.pi;m.ball((np.cos(b)*.315,ye+.17+np.sin(b)*.315,.085),.024,lamp,6,4)
        for q in np.linspace(-.42,.42,8): m.ball((q*w,ye-.12,.05),.030,lamp,6,4)
        m.pop()
    m.lathe([(0,yt+1.35),(.03,yt+1.3),(.05,yt+.9),(.22,yt+.72),(.10,yt+.52),(.30,yt+.34),(.44,yt+.10),(.50,yt-.10),(.42,yt-.22)],gp,24);m.lathe([(2.4,ye-.02),(re-.05,ye-.02)],Mt('planks','#f4e4c4'),48)
    # ばしゃ（すわる 所）
    W.proto('caroT',m);W.fl('caroT',sh=2)
    c=M();rs=Mt('leather','#a83e3a',rough=-.05)
    for s in (1,-1):
        c.push((s*.72,0,0),rotY(np.pi/2));pr=[(-1.15,.30),(1.05,.30),(1.30,.55),(1.42,.95),(1.18,1.22),(.95,1.02),(.62,.86),(.1,.80),(-.45,.98),(-.85,1.30),(-1.25,1.36),(-1.40,1.05),(-1.30,.6)];p2=spline([(x,y,0) for x,y in pr],5,loop=True)[:,:2];c.extr(p2[::-1] if area(p2)<0 else p2,-.03,.03,Mt('paint',PAL['navy'],wear=.18,rough=-.2),.012);c.tube(np.array([(x,y,s*.035) for x,y in p2]),.022,gp,6,loop=True);c.lathe([(0,.04),(.16,.035),(.19,0)],gp,20,(-.55,.72,.03*s),rotX(np.pi/2*s));c.pop()
    for z,b in ((-.55,-.28),(.62,.28)): c.box((0,.44,z),(1.40,.12,.46),rs,.04);c.box((0,.78,z+b*.95),(1.40,.56,.09),rs,.04,rotX(-.16*np.sign(b)*-1));c.box((0,.27,z),(1.36,.26,.36),cr,.02)
    c.box((0,.12,0),(1.40,.06,2.1),Mt('deck','#b9966c'),.01);W.proto('caroC',c)
    S=[];
    for ring,(r,n,o) in enumerate(((7.25,12,0.),(5.75,10,.3),(4.3,8,.1))):
        for i in range(n):
            if ring<2 and i%(n//2)==0 and ring==1: S.append([r-.1,o+i/n*2*np.pi,-1,0]);continue
            S.append([r,o+i/n*2*np.pi,(i*3+ring)%4,((i*2+ring)%5)/5])
    W.meta['carou']=dict(c=[CX,PY,CZ],T=25.6,S=[[round(v,4) for v in s] for s in S],arm=0.,armr=R0+.2)
    for a in range(4): W.light((np.sin(a*1.57)*6,3.9,CZ+np.cos(a*1.57)*6),'#ffd08a',46,12)
