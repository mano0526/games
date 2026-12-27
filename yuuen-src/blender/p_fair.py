# 遊びの 屋台（射的・輪投げ・つりあげ機・力くらべ・季節の 屋台）と 手に持つ物・かぶり物
from pw import *
from p_ground import split
from p_town import goods
from p_carou import surf,seg,ell,su,sU,smx,V
from chars import ln
from p_kart import rb
pt=lambda c,w=.2,r=-.15,**k:Mt('paint',PAL.get(c,c),wear=w,rough=r,**k)
q_=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
lamp=Mt('plaster','#ffdf9e',emi=1)
def booth(W,x,z,ry,w,d,c1,c2,sg,back='#7a4a34',shelf=(),cy=.94,h=2.95):
    T=np.array([x,0,z],float);R=rotY(ry);g=M();wd=Mt('oldwood','#a88460');tr=pt(c1,.35);n=int(w/.42)
    g.box((0,.06,-d/2),(w,.12,d),Mt('planks','#b79a74'),.01);W2=lambda p:R@np.asarray(p,float)+T
    for sx in (-1,1):
        for zz in (0,-d): g.box((sx*(w/2-.07),h/2,zz-(.07 if zz==0 else -.07)),(.14,h,.14),tr,.015)
        for i in range(int(d/.2)): g.box((sx*(w/2-.03),h/2,-.14-i*.2-.1),(.03,h-.1,.19),Mt('planks',back),.004)
    for i in range(int(w/.24)): g.box((-w/2+.12+i*w/int(w/.24),h/2,-d+.03),(w/int(w/.24)-.01,h-.1,.03),Mt('planks',back),.004)
    g.box((0,h/2,-d+.005),(w-.02,h-.1,.012),Mt('planks',back),.002)
    # 台
    g.box((0,cy/2,-.02),(w-.2,cy-.06,.10),pt(c2,.3),.01);g.box((0,cy,-.16),(w-.1,.06,.52),wd,.012)
    for i in range(int(w/.9)): g.box((-w/2+.55+i*(w-1.1)/max(1,int(w/.9)-1),cy*.48,.045),(.62,cy*.62,.02),tr,.012);g.ball((-w/2+.55+i*(w-1.1)/max(1,int(w/.9)-1),cy*.48,.06),(.09,.09,.02),pt('gold',.2,metal=.8),12,6)
    # 屋根・幕
    with g.at((0,h+.02,.02)): awning(g,w+.24,1.05,.42,c1,c2,n if n%2 else n+1)
    quad(g,[(-w/2-.05,h+.10,0),(w/2+.05,h+.10,0),(w/2+.05,h-.02,-d-.08),(-w/2-.05,h-.02,-d-.08)],(0,1,-.03),Mt('canvas',PAL.get(c1,c1)));quad(g,[(-w/2,h-.02,0),(w/2,h-.02,0),(w/2,h-.06,-d),(-w/2,h-.06,-d)],(0,-1,0),Mt('canvas',PAL.get(c2,c2)))
    # 看板：波形の 板の 上に
    sw=min(w-.3,2.9);xs=np.linspace(-sw/2-.35,sw/2+.35,25);pr=[(a,h+.18) for a in xs]+[(a,h+1.12+.24*np.cos(a/(sw/2+.35)*np.pi/2)) for a in xs[::-1]];g.extr(pr,-.03,.03,tr,.012);sign(g,sg,(0,h+.72,.045),.82,None,.55,.15);W.bulbs_on([W2((a,b,.05)) for a,b in pr[25:]],.17,(0,3),3,.04)
    W.bulbs_on([W2((-w/2,h-.03,.04)),W2((w/2,h-.03,.04))],.22,0,0,.032)
    for i,(y,zz) in enumerate(shelf): g.box((0,y-.02,zz),(w-.3,.04,.30),wd,.006);g.box((0,y-.07,zz+.13),(w-.3,.09,.02),pt(c1,.3),.004)
    split_=M();split_.add(g,T,R);split(W,split_)
    c=W2((0,0,-d/2));W.cbox(c[0],c[2],w/2,d/2,0,h,ry);
    for a in (-.3,.3): W.light(W2((a*w,2.5,-d*.45)),'#ffd9a0',52,7);W.light(W2((a*w,2.6,1.4)),'#ffc98a',22,8)
    return T,R,W2
def plush(kind,c1,c2):
    m=M();a=Mt('linen',PAL.get(c1,c1),rough=.1);b=Mt('linen',PAL.get(c2,c2),rough=.1);k=pt('#15131a',0,-.5);r=.0065
    if kind=='bear':
        f=lambda p:sU(.018,ell(p,V(0,.095,0),(.072,.085,.062)),ell(p,V(0,.215,.004),(.070,.062,.058)),seg(q_(p),V(.055,.135,.02),V(.105,.105,.045),.026,.024),seg(q_(p),V(.040,.045,.02),V(.066,.028,.085),.031,.032),ell(q_(p),V(.052,.268,-.002),(.026,.026,.014)))
        surf(m,f,(-.15,-.01,-.08),(.15,.31,.13),a,r,.3);surf(m,lambda p:ell(p,V(0,.198,.050),(.030,.023,.022)),(-.05,.16,.02),(.05,.23,.09),b,.004,.3);m.ball((0,.207,.073),(.010,.007,.006),k,8,6)
        for s in (1,-1): m.ball((s*.026,.226,.055),.0072,k,8,6);m.ball((s*.066,.028,.116),(.019,.019,.004),b,10,6)
    if kind=='whale':
        f=lambda p:su(sU(.02,ell(p,V(0,.085,.02),(.085,.080,.115)),seg(p,V(0,.09,-.06),V(0,.13,-.155),.045,.016)),sU(.012,seg(q_(p),V(0,.13,-.155),V(.055,.16,-.19),.017,.008),seg(q_(p),V(.07,.06,.03),V(.125,.035,.0),.020,.010,(1,.6,1))),.02);surf(m,f,(-.15,-.01,-.22),(.15,.2,.16),a,r,.3)
        surf(m,lambda p:np.maximum(ell(p,V(0,.083,.021),(.087,.081,.117)),p[...,1]-.062),(-.1,-.01,-.12),(.1,.08,.16),b,.006,.3)
        for s in (1,-1): m.ball((s*.062,.098,.095),.0075,k,8,6)
    if kind=='jelly':
        surf(m,lambda p:np.maximum(ell(p,V(0,.15,0),(.088,.085,.088)),.128-p[...,1]),(-.1,.1,-.1),(.1,.25,.1),a,r,.3)
        for i in range(8): t=i*.785;m.tube(spline([(np.cos(t)*.055,.135,np.sin(t)*.055),(np.cos(t+.25)*.066,.08,np.sin(t+.25)*.066),(np.cos(t)*.058,.03,np.sin(t)*.058),(np.cos(t+.3)*.072,.006,np.sin(t+.3)*.072)],4),.010,b,6)
        for s in (1,-1): m.ball((s*.028,.165,.079),.0075,k,8,6)
    if kind=='star':
        a5=np.arange(10)*np.pi/5;P=[(np.sin(t)*(.115 if i%2==0 else .060),.115+np.cos(t)*(.115 if i%2==0 else .060)) for i,t in enumerate(a5)]
        from shapely.geometry import Polygon as Pg
        from shapely import distance,points,contains_xy
        S_=Pg(P).buffer(-.018).buffer(.014);surf(m,lambda p:(lambda d,sd:np.sqrt((d+.03)**2+(p[...,2]*1.15)**2)-.045)(np.where(contains_xy(S_,p[...,0],p[...,1]),-np.minimum(distance(points(p[...,0],p[...,1]),S_.boundary),.03),distance(points(p[...,0],p[...,1]),S_)).astype(float),0),(-.14,-.02,-.06),(.14,.25,.06),a,.0065,.3)
        for s in (1,-1): m.ball((s*.024,.12,.046),.0075,k,8,6)
        m.tube([(.012*np.cos(t),.103+.010*np.sin(t),.047) for t in np.linspace(np.pi,2*np.pi,8)],.0025,k,5)
    if kind=='box': m.box((0,.05,0),(.075,.10,.034),a,.004);m.box((0,.052,.0175),(.058,.050,.001),b,.0005);m.ball((0,.055,.018),(.015,.015,.002),pt('gold',0,metal=.6),12,6)
    if kind=='koke':
        m.lathe([(0,0),(.032,0),(.034,.01),(.027,.06),(.031,.105),(.018,.122),(.0,.122)][::-1],pt(c1,.05),18);m.ball((0,.150,0),(.036,.034,.035),pt('#f6dcc0',.02),16,11);m.lathe([(.0355,.152),(.034,.168),(.022,.182),(0,.186)],k,16)
        for s in (1,-1): m.ball((s*.013,.150,.033),(.004,.0025,.002),k,6,4)
        m.lathe([(.0295,.05),(.0305,.058),(.029,.066)],pt(c2,.05),18)
    if kind=='robo':
        m.box((0,.085,0),(.075,.085,.055),pt(c1,.3,-.2,metal=.5),.008);m.box((0,.158,0),(.055,.050,.048),pt(c1,.3,-.2,metal=.5),.008);m.rod((0,.183,0),(0,.21,0),.003,pt('iron',0,metal=.8),5);m.ball((0,.212,0),.007,pt('coral',0),8,6)
        for s in (1,-1): m.box((s*.022,.022,.002),(.026,.044,.046),pt(c2,.3,-.2),.005);m.rod((s*.040,.108,0),(s*.060,.060,.012),.010,pt(c2,.3,-.2),8);m.ball((s*.013,.163,.025),.008,Mt('plaster','#ffe08a',emi=3),8,6)
        m.box((0,.09,.028),(.045,.035,.003),pt('cream',.1),.002);[m.ball((x*.013,.09,.031),.0045,pt(['coral','must','teal'][x+1],0),6,4) for x in (-1,0,1)]
    return m
PZ=[('box','coral','cream'),('koke','coral','must'),('robo','teal','must'),('bear','#c99a62','cream'),('whale','#5f9fc8','#f2f0e6'),('jelly','#f0a0c8','#fbe0ee'),('star','#f2cf5a','cream'),('bear','pink','white')]
def food():
    F={};F['pop']=m=M();r=pt('coral',.02,.1);w=Mt('linen','#fff3cf')
    for i in range(16): a0,a1=i*np.pi/8,(i+1)*np.pi/8;m.grid(np.array([[(np.cos(a)*R,y,np.sin(a)*R) for a in (a0,a1)] for R,y in ((.030,-.07),(.044,.055))]),r if i%2 else pt('white',.02,.1),flip=False);m.grid(np.array([[(np.cos(a)*R*.97,y,np.sin(a)*R*.97) for a in (a0,a1)] for R,y in ((.030,-.07),(.044,.055))]),pt('white',.02,.1),flip=True)
    R=np.random.default_rng(3);[m.ball((np.cos(t)*u,.045+.030*(1-(u/.045)**2)+R.uniform(0,.010),np.sin(t)*u),R.uniform(.009,.014),Mt('linen',['#fff6d8','#ffe9a8','#fffaf0'][i%3]),6,5) for i,(t,u) in enumerate(zip(R.uniform(0,6.28,46),.042*np.sqrt(R.random(46))))]
    def cone(m,c='#d9a05a',h=.12,r_=.034): m.lathe([(0,-h+.03),(.006,-h+.03),(r_,.025),(r_+.002,.034),(r_-.004,.034)],Mt('ply',c),16)
    F['ice']=m=M();cone(m);m.ball((0,.050,0),(.038,.034,.038),Mt('linen','#fff4ea'),14,10);m.ball((0,.095,0),(.031,.028,.031),Mt('linen','#f3b6c0'),14,10);m.ball((0,.125,.004),.008,pt('coral',0,-.5),8,6)
    F['kuma']=m=M();m.lathe([(0,-.05),(.026,-.05),(.046,.02),(.048,.022),(.044,.022)],pt('sky',.02,-.3),18);m.ball((0,.040,0),(.047,.046,.047),Mt('linen','#fbfdff'),16,11);[m.ball((s*.028,.082,0),.012,Mt('linen','#fbfdff'),8,6) or m.ball((s*.014,.052,.044),.0045,pt('#201818',0,-.5),6,5) for s in (1,-1)];m.ball((0,.040,.046),(.008,.006,.005),pt('#201818',0,-.5),6,5);m.ball((.03,.03,.03),.008,pt('coral',0,-.5),6,5);m.ball((-.03,.03,.03),.008,pt('must',0,-.5),6,5)
    F['crepe']=m=M();t=np.linspace(0,2*np.pi,25);m.grid(np.stack([np.stack([np.cos(t)*R_*(1+.05*np.sin(t*5)),np.full(25,y)+.012*np.cos(t),np.sin(t)*R_],1) for y,R_ in ((-.10,.006),(-.03,.028),(.04,.045))]),Mt('ply','#e8bd74'),flip=True,cu=True);m.grid(np.stack([np.stack([np.cos(t)*R_,np.full(25,y),np.sin(t)*R_],1) for y,R_ in ((-.06,.022),(.018,.041))]),pt('white',.02,.1),flip=True,cu=True)
    for i in range(6): a=i*1.047;m.ball((np.cos(a)*.024,.046,np.sin(a)*.024),.017,Mt('linen','#fffaf2'),8,6)
    m.ball((0,.058,0),.018,Mt('linen','#fffaf2'),8,6);[m.ball((x,.062,z),(.012,.015,.012),pt('coral',0,-.3),8,6) for x,z in ((.022,.012),(-.018,.018),(.002,-.024))]
    F['ame']=m=M();m.rod((0,-.11,0),(0,.05,0),.004,Mt('oak','#e6cfa0'),6);m.lathe([(0,.030),(.012,.028),(.034,.05),(.037,.072),(.026,.096),(.010,.098),(0,.092)],pt('#c81e28',.0,-.65),20)
    F['dog']=m=M();surf(m,lambda p:np.minimum(ell(q_(p),V(.017,.0,0),(.021,.024,.085)),9),(-.05,-.03,-.1),(.05,.03,.1),Mt('linen','#d99a54',rough=-.1),.005,.3);m.rod((0,.014,-.088),(0,.014,.088),.0145,pt('#a83c24',.0,-.3),12);m.ball((0,.014,.088),.0145,pt('#a83c24',.0,-.3),10,7);m.ball((0,.014,-.088),.0145,pt('#a83c24',.0,-.3),10,7);z=np.linspace(-.075,.075,40);m.tube(np.stack([np.sin(z*150)*.007,np.full(40,.0295),z],1),.0035,pt('must',0,-.4),6)
    F['potato']=m=M();m.extr([(-.034,-.05),(.034,-.05),(.042,.03),(.02,.038),(-.02,.038),(-.042,.03)],-.012,.012,pt('coral',.02,.05),.003);[m.box((R.uniform(-.03,.03),.045+R.uniform(0,.03),R.uniform(-.008,.008)),(.008,.07,.008),Mt('linen','#f2c652'),.0015,rotZ(R.uniform(-.25,.25))) for _ in range(14)]
    F['soda']=m=M();m.lathe([(0,-.06),(.028,-.06),(.030,-.05),(.036,.05),(.036,.052),(.033,.052),(.030,.035)],pt('#4fd3a8',.0,-.6),18);m.ball((0,.052,0),(.026,.022,.026),Mt('linen','#fff8e8'),12,8);m.ball((.010,.075,.006),.008,pt('coral',0,-.6),8,6);m.rod((-.012,.03,0),(-.030,.12,0),.0035,pt('white',0),6)
    F['cotton']=m=M();m.rod((0,-.12,0),(0,.05,0),.004,Mt('oak','#f0e2c0'),6);surf(m,lambda p:sU(.03,ell(p,V(0,.13,0),(.075,.085,.075)),ell(p,V(.04,.10,.02),(.05,.05,.05)),ell(p,V(-.04,.15,-.02),(.05,.055,.05)),ell(p,V(0,.20,.01),(.045,.04,.045)))+.004*np.sin(p[...,0]*90)*np.sin(p[...,1]*80)*np.sin(p[...,2]*85),(-.13,0,-.13),(.13,.28,.13),Mt('linen','#ffc4dc',rough=.3),.009,.3)
    # 夜の 光る物・風船
    F['glow']=m=M();m.rod((0,-.05,0),(0,.05,0),.011,pt('white',.02),10);m.rod((0,.05,0),(0,.26,0),.0095,Mt('plaster','#6fe8ff',emi=6),10);m.ball((0,.26,0),.0095,Mt('plaster','#6fe8ff',emi=6),8,6)
    F['balloon']=m=M();surf(m,lambda p:sU(.04,ell(p,V(0,1.22,0),(.150,.165,.150)),seg(p,V(0,1.10,0),V(0,1.03,0),.06,.010)),(-.2,.98,-.2),(.2,1.42,.2),pt('coral',.0,-.6),.014,.35);m.lathe([(0,1.03),(.016,1.008),(.0,1.02)][::-1],pt('coral',0,-.4),8);m.tube(spline([(0,0,0),(.01,.35,.01),(-.008,.7,0),(0,1.02,0)],8),.0016,pt('white',0),4)
    # かぶり物（頭の 骨の まん中が 原点。上が +y、前が +z）
    band=lambda m,c:m.tube([(np.cos(t)*.108,.055+np.sin(t)*.105,-.005) for t in np.linspace(-.25,np.pi+.25,26)],.006,c,6)
    F['h_cat']=m=M();band(m,pt('#2a2630',.02));[surf(m,lambda p,s=s:np.maximum(seg(p,V(s*.070,.140,-.005),V(s*.098,.222,-.005),.040,.004,(1,1,.45)),-9),(-.16,.09,-.05),(.16,.24,.05),Mt('linen','#332d3a'),.005,.3) or surf(m,lambda p,s=s:seg(p,V(s*.072,.142,.008),V(s*.095,.200,.006),.025,.004,(1,1,.4)),(-.14,.1,-.02),(.14,.22,.04),Mt('linen','#f0a8b8'),.0045,.3) for s in (1,-1)]
    F['h_bear']=m=M();band(m,pt('#8a5a38',.02));[m.ball((s*.088,.160,-.005),(.046,.046,.020),Mt('linen','#c08a56'),16,11) or m.ball((s*.088,.160,.010),(.028,.028,.012),Mt('linen','#f0d8b4'),14,9) for s in (1,-1)]
    F['h_flower']=m=M();cs=['#f6e7ee','#f2a4b8','#f4cf62','#b8a4e0','#ffffff']
    for i in range(13):
        t=i*2*np.pi/13;c=V(np.cos(t)*.118,.098+.012*np.cos(t*3)-.02*np.sin(t),np.sin(t)*.122-.004);R_=basis(V(np.cos(t),.55,np.sin(t)));
        for k in range(5): a=k*1.2566;m.ball(c+R_@V(np.cos(a)*.015,np.sin(a)*.015,.004),(.0125,.0125,.0055),Mt('linen',cs[i%5]),8,6,R_)
        m.ball(c+R_@V(0,0,.008),.007,pt('must',0),6,5);t2=t+.24;m.ball(V(np.cos(t2)*.118,.090,np.sin(t2)*.122-.004),(.022,.006,.012),Mt('linen','#6a9a58'),8,5,rotY(-t2))
    F['h_party']=m=M();m.lathe([(0,.30),(.004,.298),(.082,.100),(.084,.098)][::-1],pt('teal',.03,.1),22,(0,0,-.01));[m.ball((np.cos(i*2.4)*(.080-.0093*i*.9),.112+i*.020,np.sin(i*2.4)*(.080-.0093*i*.9)-.01),.0085,pt(['must','coral','white'][i%3],0),6,5) for i in range(8)];m.ball((0,.305,-.01),.022,Mt('linen','#ffe08a'),10,8)
    F['h_whale']=m=M();surf(m,lambda p:np.maximum(sU(.02,ell(p,V(0,.075,.0),(.132,.105,.140)),seg(p,V(0,.09,-.10),V(0,.16,-.20),.05,.018),seg(q_(p),V(0,.16,-.20),V(.07,.195,-.235),.020,.010)),.045-p[...,1]-.12*np.clip(-p[...,2],0,.2)),(-.17,.0,-.27),(.17,.24,.17),Mt('linen','#5f9fc8'),.009,.3);[m.ball((s*.098,.095,.090),.011,pt('#15131a',0,-.5),8,6) for s in (1,-1)];m.lathe([(.133,.050),(.139,.058),(.133,.068)],Mt('linen','#f2f0e6'),30)
    F['h_crown']=m=M();gd=pt('gold',.05,metal=.8);m.lathe([(.098,.0),(.104,.004),(.104,.030),(.098,.034),(.094,.030),(.094,.004)],gd,36);[m.ball((np.sin(a)*.104,.017,np.cos(a)*.104),.008,Mt('paint',['#c9402f','#2f8f8a','#e8b04a'][i%3],rough=-.5),8,6) for i,a in enumerate(np.linspace(0,2*np.pi,12,endpoint=False))]
    for i in range(6): a=i*np.pi/3;q=np.array([np.sin(a),0,np.cos(a)]);t=np.array([np.cos(a),0,-np.sin(a)]);m.tube(spline([q*.100-t*.05+[0,.03,0],q*.106-t*.018+[0,.06,0],q*.112+[0,.105,0],q*.106+t*.018+[0,.06,0],q*.100+t*.05+[0,.03,0]],5),.006,gd,7);m.ball(q*.113+[0,.112,0],.013,gd,10,8)
    m.lathe([(0,.088),(.05,.080),(.088,.050),(.094,.02)],Mt('linen','#a8283a'),24)
    # 集合の 旗と ねこ（色は あとから）
    m=M();m.lathe([(0,.03),(.16,.03),(.19,.0)],Mt('stone','#c8c0b0'),20);m.rod((0,0,0),(0,2.55,0),.022,pt('cream',.1),10);m.ball((0,2.60,0),.055,Mt('plaster','#ffe6a0',emi=6),12,9)
    n=14;u=np.linspace(0,1,n);PP=np.stack([np.stack([u*.95,2.45-t*.62*(1-u*.0)-.10*u*u+(.0 if 1 else 0),.07*np.sin(u*6.2+t*.6)*u**.5],1) for t in np.linspace(0,1,7)]);PP[:,:,0]-=np.where(u>.82,(1-np.abs(np.linspace(-1,1,7))[:,None])*.16*(u-.82)/.18,0);m.grid(PP,Mt('canvas','#ffffff'));m.grid(PP+[0,0,-.004],Mt('canvas','#ffffff'),flip=True);F['hata']=m
    m=M();fu=Mt('linen','#ffffff',rough=.1);bd=lambda p:sU(.035,ell(p,V(0,.115,-.02),(.085,.115,.105)),ell(p,V(0,.20,.035),(.060,.095,.060)),*[seg(p,V(s*.036,.16,.075),V(s*.034,.018,.095),.022,.017) for s in(1,-1)],*[ell(p,V(s*.070,.05,.0),(.035,.05,.065)) for s in(1,-1)],seg(p,V(.05,.03,-.10),V(.15,.025,-.03),.020,.016),seg(p,V(.15,.025,-.03),V(.125,.025,.06),.016,.012))
    surf(m,bd,(-.16,-.005,-.17),(.2,.34,.16),fu,.0075,.4);F['neko0']=m
    m=M();hd=lambda p:sU(.016,ell(p,V(0,.055,.0),(.072,.060,.060)),ell(p,V(0,.036,.045),(.030,.021,.022)),*[seg(p,V(s*.042,.095,-.002),V(s*.056,.145,-.006),.022,.004,(1,1,.7)) for s in(1,-1)]);surf(m,hd,(-.1,-.02,-.08),(.1,.17,.09),fu,.0058,.4)
    for s in(1,-1): m.ball((s*.030,.062,.0525),(.0135,.0140,.006),Mt('paint','#e8c840',rough=-.5),12,9);m.ball((s*.030,.062,.0575),(.0045,.0105,.0035),Mt('paint','#0a0a0c',rough=-.5),8,7);[m.rod((s*.018,.034+k*.006,.062),(s*.085,.034+k*.012,.050),.0007,Mt('paint','#e8e4da'),4) for k in(-1,0,1)]
    m.ball((0,.045,.0665),(.0065,.0048,.004),Mt('paint','#c86a70',rough=-.2),8,6);F['neko1']=m
    F['h_star']=m=M();band(m,pt('gold',.05,metal=.8));
    for s,c in ((1,'#ffe680'),(-1,'#8fe8ff')): m.tube(spline([(s*.03,.158,-.005),(s*.045,.21,0),(s*.075,.255,.01)],5),.0025,pt('gold',0,metal=.9),5);P=[(np.sin(i*np.pi/5)*(.030 if i%2==0 else .014),np.cos(i*np.pi/5)*(.030 if i%2==0 else .014)) for i in range(10)];m.extr(P[::-1],-.006,.006,Mt('plaster',c,emi=6),.002,(s*.080,.275,.012))
    return F
def make(W):
    for i,(k,a,b) in enumerate(PZ): W.proto(f'pz{i}',plush(k,a,b));W.fl(f'pz{i}',far=30)
    for k,m in food().items(): W.proto('i_'+k,m);W.fl('i_'+k,far=45,sh=1)
    # 射的：北がわ
    z0=-11.4;T,R,w2=booth(W,-33.5,z0,0,6.0,4.4,'coral','cream','shoot',back='#d9bd92',shelf=((1.05,-3.55),(1.55,-3.75),(2.05,-3.95)))
    g=M()
    m=M();wd=Mt('oak','#8a5a34',rough=-.15);st=pt('iron',.25,-.1,metal=.8);m.extr([(-.02,-.03),(.30,-.02),(.32,.02),(.02,.025),(-.24,-.03),(-.26,-.13),(-.20,-.13),(-.10,-.045)],-.018,.018,wd,.008,R=rotY(-np.pi/2));m.rod((0,.012,.16),(0,.012,.74),.013,st,10);m.rod((0,.012,.72),(0,.012,.76),.017,pt('gold',.1,metal=.9),10);m.box((0,.035,.12),(.022,.03,.10),st,.005);m.rod((0,.035,.70),(0,.052,.70),.003,st,5);m.tube([(0,-.012+np.cos(t)*.024-.02,.06+np.sin(t)*.030) for t in np.linspace(0,6.283,14,endpoint=False)],.003,st,5,loop=True);m.box((.016,.045,.05),(.05,.012,.012),st,.003);W.proto('gun',m)
    c=M();c.lathe([(0,0),(.0085,0),(.0075,.024),(0,.024)][::-1],Mt('oak','#d9b27c'),10,(0,0,-.012),rotX(np.pi/2));W.proto('cork',c)
    for x in (-2.1,2.1): g.add(m,T+[x,.99,-.16],rotY(np.pi)@rotZ(np.pi/2*.92))
    for i in range(6): g.lathe([(0,0),(.05,0),(.055,.05),(.05,.05)],pt('cream',.2),14,T+[-2.4+i*.96,.97,-.27])
    # 輪投げ：北がわ
    T,R,w2=booth(W,-44.5,z0,0,6.0,4.4,'teal','cream','ring',back='#bcd2c4',cy=.80,shelf=((1.75,-4.18),(2.25,-4.18)));P=[]
    with g.at(T):
        g.box((0,.42,-2.4),(4.6,.60,3.0),pt('must',.3),.03,rotX(.12));wh=pt('white',.25)
        for r in range(3):
            for i in range(5 if r%2==0 else 4):
                x=(i-(2 if r%2==0 else 1.5))*.92;z=-1.45-r*.95;y=.735+(-z-2.4)*.1206;v=[1,2,3][r] if not(r==2 and i==2) else 8;P.append([round(float(x+T[0]),3),round(y,3),round(float(z+T[2]),3),v]);cc=pt('gold',.05,-.3,metal=.9) if v==8 else [wh,pt('coral',.2),pt('teal',.2)][r];g.lathe([(.0,.24),(.012,.235),(.022,.215),(.016,.19),(.017,.02),(.05,.0)][::-1],cc,14,(x,y,z));g.lathe([(0,.004),(.13,.004),(.135,-.01)],[pt('cream',.2),pt('must',.2),pt('sky',.2),pt('gold',.1,metal=.8)][min(r,2) if v!=8 else 3],20,(x,y+.004,z),rotX(.12))
        Rn=np.random.default_rng(8);goods(g,g,-2.6,2.6,1.75,-4.15,Rn,'toy');goods(g,g,-2.6,2.6,2.25,-4.15,Rn,'toy')
    m=M();m.tube([(np.cos(t)*.085,0,np.sin(t)*.085) for t in np.linspace(0,2*np.pi,28,endpoint=False)],.010,Mt('linen','#e8c070'),7,loop=True)
    for i in range(6): a=i*np.pi/3;m.tube([(np.cos(t)*.085,0,np.sin(t)*.085) for t in np.linspace(a,a+.35,5)],.0112,pt('coral',.1),7)
    W.proto('wring',m);W.meta['ring']=P
    for i in range(5): g.add(m,T+[1.9+i*.012,.85+i*.021,-.16])
    # つりあげ機：南がわ 3台
    T,R,w2=booth(W,-34.5,11.6,np.pi,7.0,3.6,'plum','must','game',back='#4a3048',cy=.02,shelf=())if 0 else (np.array([-35.,0,12.2]),rotY(np.pi),None)
    w2=lambda p:R@np.asarray(p,float)+T;W.meta['claw']=[]
    for i in range(3):
        x=(i-1)*2.0;b=M();G=M();cc=['coral','teal','plum'][i];s=pt(cc,.22,-.25);b.box((0,.42,0),(1.24,.84,1.14),s,.05);b.box((0,.86,0),(1.28,.06,1.18),pt('cream',.15),.02);b.box((0,2.13,0),(1.28,.36,1.18),s,.05);sign(b,'game',(0,2.14,.60),.30,None,1.1);b.box((0,1.40,-.56),(1.18,1.10,.03),pt(['#ffd9c8','#cdeee6','#ecd2ee'][i],.02),.004)
        for sx in (-1,1):
            for sz in (-1,1): b.box((sx*.60,1.42,sz*.55),(.05,1.12,.05),pt('cream',.15),.01)
        b.box((0,.70,.66),(.86,.05,.24),s,.02);b.ball((-.20,.80,.68),.032,pt('coral' if cc!='coral' else 'must',0,-.5),12,8);b.rod((-.20,.72,.68),(-.20,.79,.68),.008,st,6);b.lathe([(0,.015),(.036,.015),(.040,0)],Mt('plaster','#ffcf5a',emi=3),16,(.18,.725,.68));b.box((-.34,.30,.575),(.40,.34,.02),pt('#1a1a20',.05),.02);b.box((-.34,.885,.32),(.42,.06,.42),pt('#1a1a20',.05),.004)
        for sx,x0_,x1_ in ((0,-.13,.60),): b.box((x0_,.98,.32),(.02,.18,.44),Mt('steel','#dfe6ea',metal=.5,rough=-.3),.004);b.box((-.355,.98,.10),(.45,.18,.02),Mt('steel','#dfe6ea',metal=.5,rough=-.3),.004)
        for P4,n_ in (([(-.58,.88,.56),(.58,.88,.56),(.58,1.96,.56),(-.58,1.96,.56)],(0,0,1)),([(.61,.88,.53),(.61,.88,-.53),(.61,1.96,-.53),(.61,1.96,.53)],(1,0,0)),([(-.61,.88,-.53),(-.61,.88,.53),(-.61,1.96,.53),(-.61,1.96,-.53)],(-1,0,0))): quad(G,P4,n_,Mt('marble'))
        for t in np.linspace(-.56,.56,9): b.ball((t,1.985,.585),.020,lamp,6,4);b.ball((t,2.285,.585),.020,lamp,6,4)
        p=w2((x,0,0));W.put(b,p,R);W.put(G,p,R,1);W.cbox(p[0],p[2],.63,.60,0,2.3);W.light(w2((x,1.85,.1)),'#fff0d8',9,2.6);W.light(w2((x,1.6,1.3)),['#ffb0a0','#a0ffe8','#f0b0ff'][i],10,4);W.meta['claw'].append([round(float(v),3) for v in p])
    c=M();c.rod((0,0,0),(0,.05,0),.05,pt('white',.1,metal=.4),14);c.ball((0,-.01,0),(.058,.03,.058),pt('white',.1,metal=.4),14,8);W.proto('claw0',c)
    c=M();c.tube(spline([(.035,-.02,0),(.115,-.055,0),(.125,-.12,0),(.055,-.185,0)],6),.008,Mt('steel','#e8ecee',metal=1.,rough=-.3),7);W.proto('claw1',c);c=M();c.rod((0,0,0),(0,1,0),.006,Mt('steel','#ccc',metal=1.,rough=-.2),6);W.proto('claw2',c)
    # 力くらべ
    T=np.array([-51.5,0,11.8]);h=6.2
    with g.at(T,rotY(np.pi)):
        g.box((0,h/2+.2,-.3),(.72,h,.16),pt('navy',.3),.03);g.box((0,h/2+.2,-.21),(.52,h-.2,.03),pt('cream',.25),.01);g.box((0,h/2+.2,-.185),(.07,h-.3,.03),st,.004);g.box((0,.12,-.2),(1.3,.24,.9),pt('coral',.35),.03)
        for i in range(13): g.box((.0,.75+i*.42,-.19),(.44 if i%3==0 else .26,.02,.012),pt('navy',.1),.002)
        g.lathe([(0,h+.62),(.05,h+.60),(.17,h+.52),(.24,h+.36),(.30,h+.30),(.27,h+.30)][::-1],pt('gold',.1,-.35,metal=.95),24,(0,0,-.3))
        g.lathe([(.0,.0),(.20,.0),(.21,.05),(.19,.09),(0,.10)][::-1],Mt('rubber','#3a3c40'),20,(0,.24,.12));sign(g,'gate',(0,h+1.15,-.24),.24,None,1.)
        for s in (-1,1):
            for y in np.linspace(.6,h,16): W.bulb(rotY(np.pi)@V(s*.40,y,-.2)+T,int(y*3)%4,2,y/h,.036)
    W.cbox(T[0],T[2]+.2,.65,.5,0,6);W.light(T+[0,3.5,-1.5],'#ffd090',40,8);W.meta['bell']=[T[0],0,T[2],h]
    c=M();c.box((0,0,0),(.20,.09,.05),pt('coral',.1,-.3),.015);W.proto('puck',c);c=M();c.rod((0,-.42,0),(0,.36,0),.017,wd,9);c.rod((0,.40,-.13),(0,.40,.13),.062,Mt('oak','#c08a50'),16);[c.rod((0,.40,z-.012),(0,.40,z+.012),.065,st,16) for z in (-.09,.09)];W.proto('mallet',c)
    split(W,g)
    # 季節の 屋台
    T,R,w2=booth(W,-44.6,11.4,np.pi,4.2,3.0,'must','white','n5' if 0 else 'shoot' if 0 else 'ring' if 0 else 'kisetsu',back='#8a6a44',shelf=((1.5,-2.75),(2.0,-2.75)));m=M();Rn=np.random.default_rng(5);goods(m,m,-1.8,1.8,1.5,-2.72,Rn,'jar');goods(m,m,-1.8,1.8,2.0,-2.72,Rn,'jar');W.put(m,T,R);W.meta['kise']=[-44.6,0,10.9]
