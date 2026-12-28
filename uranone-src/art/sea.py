# 第3章：港と、闇の 世界「帰らずの 船」（霧の 海に うかぶ 大きな 船の 中）
from town import *
import town,indoor
from dark import walls
from paper import stele,scrib
for n,*c in [('osea','#0a1430','#142a56','#24508a','#4a8ab8','#a0d4dc'),('foam','#3a5a80','#7fa8c0','#c0dce0','#f0fbf4'),('hull','#120e20','#2a2444','#4c4472','#8078a4','#c8c0dc'),('rust','#2a0e14','#5c2420','#a04a2c','#d8864a','#f4c88a'),('deck','#1a1430','#3a2c4a','#6e5060','#a88070','#e0bc94'),('brass','#2a1810','#6a4420','#b88434','#ecc45c','#fff0b0'),('fogc','#2a3050','#4c5a80','#7c90b0','#b4c8d4','#eaf4f0'),('steam','#301018','#702030','#c04038','#f08048','#ffd890')]: ramp(n,*c)
def deck(b,P,seed=1,edge=34,lv=4.,rp='deck',pw=11,kind='plank'):   # 船の 床。ふち＝鉄の 船べりと 窓
    m=b._m(0,0,b.w-1,b.h-1,lambda d:d.polygon(P,fill=1))[:b.h,:b.w]; H,W=b.h,b.w; Y,X=np.mgrid[0:H,0:W]
    for k in range(edge,0,-1):
        s=np.zeros_like(m); s[k:]=m[:-k]; s&=~m; l=3.4-k*.055+noise(W,H,14,seed+k//4,2)*.4; l=np.where((X%64==0),l-1.2,l); l=np.where((X%64==1),l+.8,l)
        b.put(0,0,s,'hull',l+(1.8 if k in(3,4) else 0))
        if k in range(14,23): q=s&(((X%64-32)/6.)**2+((k-18)/4.5)**2<1); b.put(0,0,q,'gold',np.full(m.shape,6. if k<20 else 4.4))
    n=noise(W,H,60,seed)*.5+noise(W,H,7,seed+3,2)*.25
    if kind=='plank': r=Y//pw; of=(r*37+seed*13)%90; ii=(X+of)//90; id_=rnd(seed).random((r.max()+1,ii.max()+1))[r,ii]; l=lv+(id_-.5)*1.3+n+noise2(W,H,40,3,seed)*.5; l=np.where(Y%pw==0,lv-1.8,l); l=np.where(Y%pw==1,l+.6,l); l=np.where((X+of)%90==0,lv-1.8,l); l=np.where(((X+of)%90==4)&(Y%pw==pw//2),lv-2.2,l)
    elif kind=='iron': a,c=X//46,Y//30; id_=rnd(seed).random((c.max()+1,a.max()+1))[c,a]; l=lv+(id_-.5)*.8+n; l=np.where((X%46==0)|(Y%30==0),lv-2,l); l=np.where((X%46==1)|(Y%30==1),l+.9,l); l=np.where(((X%46==5)|(X%46==41))&((Y%30==5)|(Y%30==25)),lv+2,l); l=np.where(((X+Y)%12<2)&((X//6+Y//6)%2==0),l+.5,l)
    else: a,c=X//24,Y//15; l=lv+((a+c)%2)*1.5-.6+n; l=np.where((X%24==0)|(Y%15==0),l-.5,l)
    b.put(0,0,m,rp,l); up=np.zeros_like(m); up[1:]=m[:-1]; b.put(0,0,m&~up,'brass',6); dn=np.zeros_like(m); dn[:-1]=m[1:]; b.put(0,0,m&~dn,'brass',5.4); return m
def rail(l,x0,x1,y,h=26,sp=26):   # 船の 手すり
    for x in range(int(x0),int(x1)+1,sp): l.rect(x,y-h,3,h,'hull',5.4); l.rect(x,y-h,1,h,'hull',7); l.ell(x+1,y-h,2.6,2.6,'brass',6)
    for q in(0,h*.45): l.rect(x0,y-h+q,x1-x0+3,3,'hull',5.8); l.rect(x0,y-h+q,x1-x0+3,1,'hull',7)
def cabin(l,x,by,w,h,rp='hull',lv=4.2,doors=(),wins=(),lit=1,sign=None):   # 鉄の 壁と 丸窓
    l.rect(x,by-h,w,h,rp,lv,-.6,.35,int(x)); [l.rect(x+k,by-h,1,h,rp,lv-1.2) or l.rect(x+k+1,by-h,1,h,rp,lv+.8) for k in range(48,w-10,48)]; [l.rect(x+k,by-h+6,2,2,rp,lv+2) for k in range(6,w-4,12)]; l.rect(x-4,by-h-6,w+8,7,'brass',4.4); l.rect(x-4,by-h-6,w+8,1,'brass',6.6); l.rect(x,by-h+1,w,4,rp,lv-2); l.rect(x,by-7,w,7,rp,lv-1.4)
    for q in doors: door(l,x+q,by,lit)
    for q in wins: port(l,x+q,by-h*.55,9,lit)
    if sign: l.rect(x+w/2-len(sign)*8-6,by-h+9,len(sign)*16+12,18,'ink',1.6); l.rect(x+w/2-len(sign)*8-6,by-h+9,len(sign)*16+12,1,'brass',6); l.text(int(x+w/2-len(sign)*8),int(by-h+10),sign,'gold',6.4)
def port(l,x,y,r=9,lit=1): l.ell(x,y,r+3,r+3,'brass',4); l.ell(x-1,y-1,r+2,r+2,'brass',6); l.ell(x,y,r,r,'osea',2 if not lit else 5); lit and l.ell(x,y,r-1,r-1,'gold',5.6); l.line(x-r*.6,y-r*.4,x-r*.1,y-r*.8,'white',7,2); lit and l.glow(int(x-r),int(y-r),int(r*2),int(r*2),'#ffcf82')
def door(l,x,by,lit=1,rp='rust'): l.rect(x-2,by-54,34,54,'hull',2); l.ell(x+15,by-50,15,10,rp,4.4); l.rect(x,by-50,30,50,rp,4,-.6); l.rect(x,by-50,2,50,rp,6); l.rect(x+27,by-50,3,50,rp,2.4); port(l,x+15,by-38,5,lit); l.ell(x+15,by-17,6,6,'brass',3); l.ell(x+15,by-17,4,4,rp,3); l.line(x+9,by-17,x+21,by-17,'brass',6,2); l.line(x+15,by-23,x+15,by-11,'brass',6,2)
def lantern(l,x,by,h=70,c='#ffd890'): l.rect(x-2,by-h,4,h,'hull',4.4); l.rect(x-2,by-h,1,h,'hull',7); l.rect(x-7,by-3,14,4,'hull',3); l.line(x,by-h,x+12,by-h-4,'hull',5,3); l.rect(x+7,by-h-2,11,15,'brass',4); l.rect(x+9,by-h+1,7,10,'gold',7); l.rect(x+6,by-h-4,13,3,'brass',6); l.glow(int(x+8),int(by-h),9,12,c)
def crate(l,x,by,w=36,h=30,rp='wood',seed=0): l.rect(x,by-h-9,w,9,rp,5.8); l.rect(x,by-h,w,h,rp,4.2,-.6,.4,seed); [l.rect(x+q,by-h,w and 3,h,rp,3) for q in(0,w-3)]; l.rect(x,by-h,w,3,rp,5.4); l.rect(x,by-3,w,3,rp,3); l.line(x+3,by-h+3,x+w-4,by-4,rp,5.4,3); l.rect(x,by-h-9,w,1,rp,7)
def barrel(l,x,by,s=1,rp='wood'):
    for i in range(int(34*s)): w=(11+3*np.sin(i/(34*s)*3.14))*s; l.rect(x-w,by-i,w*2,1,rp,4.2); l.rect(x-w,by-i,3,1,rp,5.8); l.rect(x+w-4,by-i,4,1,rp,2.6)
    for q in(6,26): l.rect(x-13*s,by-q*s,26*s,3,'metal',4.4); l.rect(x-13*s,by-q*s,26*s,1,'metal',6)
    l.ell(x,by-34*s,11*s,4*s,rp,5.8); l.ell(x,by-34*s,8*s,2.6*s,rp,3)
def boat(l,x,by,w=130,c='white'):   # 救命ボート
    l.poly([(x,by-30),(x+w,by-30),(x+w-18,by),(x+18,by)],c,4.4,0,-1.4); l.poly([(x,by-30),(x+w,by-30),(x+w-4,by-24),(x+4,by-24)],'red',5); l.ell(x+w/2,by-30,w/2,7,'deck',3); l.ell(x+w/2,by-31,w/2-5,5,'deck',1.6); [l.rect(x+w*q,by-35,8,7,'deck',5) for q in(.25,.5,.72)]; l.rect(x+12,by-3,8,8,'wood',3); l.rect(x+w-22,by-3,8,8,'wood',3)
def buoy(l,x,y,r=13): l.ell(x,y,r,r,'white',5); [l.poly([(x,y),(x+r*np.cos(a-.35),y+r*np.sin(a-.35)),(x+r*np.cos(a+.35),y+r*np.sin(a+.35))],'red',4.6) for a in(0,1.57,3.14,4.71)]; l.ell(x,y,r*.5,r*.5,'hull',3)
def pipe(l,P,c='rust',w=9,lv=4.4):
    for a,q in zip(P,P[1:]): l.line(*a,*q,c,lv-1.4,w); l.line(a[0]-(1 if a[0]==q[0] else 0),a[1]-(1 if a[1]==q[1] else 0),q[0]-(1 if a[0]==q[0] else 0),q[1]-(1 if a[1]==q[1] else 0),c,lv,w-3); l.line(a[0]-(w*.25 if a[0]==q[0] else 0),a[1]-(w*.25 if a[1]==q[1] else 0),q[0]-(w*.25 if a[0]==q[0] else 0),q[1]-(w*.25 if a[1]==q[1] else 0),c,lv+2,1)
    for p in P: l.ell(*p,w*.75,w*.75,'brass',4.6); l.ell(p[0]-1,p[1]-1,w*.45,w*.45,'brass',6)
def gauge(l,x,y,r=11,a=.6): l.ell(x,y,r+3,r+3,'brass',5); l.ell(x,y,r,r,'pap',6); [l.rect(x+np.cos(q)*r*.75-.5,y+np.sin(q)*r*.75-.5,2,2,'ink',2) for q in np.arange(2.4,7.1,.6)]; l.line(x,y,x+np.cos(a)*r*.7,y+np.sin(a)*r*.7,'red',5,2)
def radio(l,x,by,c='mdn'):   # トランシーバーの 台
    l.rect(x-24,by-16,48,16,'wood',4,-.4); l.rect(x-24,by-16,48,2,'wood',6); l.rect(x-17,by-60,34,46,c,4.2,-.6); l.rect(x-17,by-60,2,46,c,6.4); l.rect(x+14,by-60,3,46,c,2.6); l.rect(x+9,by-92,3,32,'metal',5); l.ell(x+10,by-93,3,3,'red',6); [l.rect(x-11,by-54+i*4,22,2,'ink',1.6) for i in range(5)]; l.rect(x-11,by-30,14,9,'gold',6); l.ell(x+10,by-25,5,5,'brass',5.4); l.glow(int(x-11),int(by-30),14,9,'#ffe08a')
def table(l,x,by,w=90,c='red'): l.rect(x+6,by-18,5,18,'wood',3); l.rect(x+w-11,by-18,5,18,'wood',3); l.rect(x,by-30,w,14,'white',5.6); l.rect(x,by-30,w,1,'white',7); [l.rect(x+i,by-30+(j*7),7,7,c,4.6) for j in range(2) for i in range((j%2)*7,w-6,14)]; l.rect(x,by-16,w,4,c,3)
# ------------------------------------------------ 町：夜明けの 港
SHIP=0
def minato():
    W,H=1040,480; r=Room('minato',W,H); b=r.b; sunset(b,W,120,31); X_,Y_=None,None
    # 海
    Y,X=np.mgrid[0:H,0:W]; m=(Y>=118)&(Y<300); l=2.4+(Y-118)/182*2+np.sin(X*.05+Y*.4)*.5+noise2(W,H,60,4,3)*1.4; b.put(0,0,m,'osea',l); q=m&(noise2(W,H,40,3,9)>.62); b.put(0,0,q,'foam',np.full(m.shape,4.4)); b.rect(0,116,W,3,'foam',5)
    if not SHIP:   # 夕やけが 海に うつる（まん中ほど つよい）
        w=np.exp(-((X-430)/250.)**2); v=(Y-118)/182.; g=noise2(W,H,34,3,17)+.55*np.sin(Y*1.15+np.sin(X*.03)*2)
        q=m&(g>.95-w*.95+v*.35); b.put(0,0,q,'sky',5.6-v*2.2); q=m&(g>1.25-w*.85+v*.4); b.put(0,0,q,'gold',6.2-v*1.6)
    b.poly([(0,118),(0,92),(90,80),(170,96),(240,118)],'rgreen',2.4,.4); b.rect(120,62,13,34,'white',5.4); b.rect(120,62,3,34,'white',7); b.rect(118,56,17,7,'red',4.6); b.poly([(117,56),(126,46),(136,56)],'red',5); b.rect(120,76,13,7,'red',4.4)
    # とまっている 大きな 船（影）
    if SHIP:
        b.poly([(330,250),(300,150),(760,150),(724,250)],'hull',3,.5,-1.); b.rect(300,148,460,4,'hull',6); b.rect(318,196,424,5,'rust',4); [port(b,350+i*46,222,6,0) for i in range(9)]; b.rect(410,96,220,54,'white',3.6,-.6); b.rect(410,96,220,2,'white',6); [port(b,434+i*34,122,7,0) for i in range(6)]; b.rect(470,66,100,32,'white',3.4,-.4); b.rect(476,74,88,12,'ink',2); [b.rect(497+i*22,74,2,12,'white',4) for i in range(3)]
        for x in(586,): b.rect(x,34,34,64,'rust',3.8,-.6); b.rect(x,34,34,2,'rust',6); b.rect(x,46,34,9,'gold',4)
        b.rect(518,20,3,48,'metal',4); b.line(520,22,330,148,'metal',3); b.line(520,22,740,148,'metal',3); b.text(560,168,'ひばり丸','white',5.4,16)
    # 岸壁
    b.rect(0,250,W,50,'stone',3,-.6,.5,3); [b.rect(x,250,1,46,'stone',1.8) for x in range(0,W,44)]; b.cobble(0,290,W,H-290,'curb',14,4.4,.7,23); b.rect(0,286,W,6,'curb',6.2); b.rect(0,292,W,2,'curb',3)
    [b.rect(x,296,24,5,'gold',5 if (x//24)%2 else 2) for x in range(0,W,24)]; 
    if SHIP: b.poly([(500,286),(556,286),(566,240),(520,240)],'wood',4.6); [b.line(504+i*3,284-i*7,556+i*1.6,284-i*7,'wood',3) for i in range(6)]; b.line(498,284,518,232,'metal',5,2); b.line(558,284,568,232,'metal',5,2)
    # 無線小屋
    def hut(l): l.rect(770,196,170,114,'cream',4,-.8,.5,5); [l.rect(770,196+j,170,1,'cream',3) for j in range(8,110,9)]; l.poly([(758,200),(855,160),(952,200)],'blue',4.2,.6); l.poly([(758,200),(855,160),(855,164),(762,204)],'blue',6); door_(l,790,310); window(l,860,226,56,40,'white',1,None,1,5); l.rect(826,203,64,22,'ink',2); l.text(834,206,'無線局','gold',6.4,16); l.rect(900,84,4,84,'metal',4.4); [l.line(884+i*0,96+i*20,920,96+i*20,'metal',5,2) for i in range(3)]; l.ell(902,82,4,4,'red',6); l.glow(898,78,8,8,'#ff6a5a')
    def door_(l,x,by): l.rect(x-3,by-60,34,60,'white',4); l.rect(x,by-56,28,56,'blue',3.6,-.5); l.rect(x,by-56,2,56,'blue',5.6); l.rect(x+7,by-48,14,16,'glass',5.4); l.glow(x+7,by-48,14,16,'#ffcf82'); l.rect(x+21,by-26,3,4,'gold',7)
    r.obj(312,hut,sh=(860,314,110,10),wall=(766,276,178,36)); r.light(805,250,90,'#ffcf82',.7)
    for i,(x,y,w,h) in enumerate(((90,340,40,32),(126,344,34,26),(104,318,34,28))): r.obj(y+2,lambda l,x=x,y=y,w=w,h=h,i=i:crate(l,x,y,w,h,'wood',i),sh=(x+w/2+5,y+2,w*.6,5),wall=(x-2,y-14,w+4,15))
    r.obj(332,lambda l:(barrel(l,220,330),barrel(l,250,332,1,'dred')),sh=(238,332,34,5),wall=(206,316,60,16)); r.obj(330,lambda l:(l.ell(430,318,13,8,'metal',3.4),l.rect(422,300,16,18,'metal',4.4),l.ell(430,300,12,5,'metal',6),l.ell(446,330,22,7,'cream',4.4),l.ell(446,330,14,4,'curb',3.4)),sh=(438,330,26,5),wall=(414,306,56,24)); r.obj(330,lambda l:(l.ell(630,318,13,8,'metal',3.4),l.rect(622,300,16,18,'metal',4.4),l.ell(630,300,12,5,'metal',6)),sh=(634,326,18,4),wall=(614,306,32,18))
    r.obj(420,lambda l:(l.plank(300,394,84,8,'wood',4,4.8),l.rect(300,378,84,6,'wood',5.4),[l.rect(q,384,4,34,'metal',3) for q in(306,374)]),sh=(344,422,44,5),wall=(298,406,88,14)); r.obj(318,lambda l:lamp_post(l,700,318),sh=(704,319,10,3),wall=(694,310,12,9)); r.light(700,250,110,'#ffd890',.6)
    r.obj(410,lambda l:(l.rect(660,372,54,34,'wood',4),l.rect(664,376,46,26,'pap',5.4),[l.rect(668,380+j*6,36-(j%2)*8,2,'ink',2.4) for j in range(4)],l.rect(684,404,5,10,'wood',3)),sh=(690,412,28,4),wall=(658,400,58,12))
    r.w_(0,0,W,300); r.w_(0,H-8,W,8); r.w_(-10,0,12,H); r.w_(W-6,0,16,340); r.w_(W-6,450,16,40); return r
# ------------------------------------------------ 帰らずの 船
def s1():   # 甲板
    W,H=1420,490; r=Room('s1',W,H); b=r.b; m=deck(b,[(0,190),(120,176),(1300,176),(1420,190),(1420,360),(1300,392),(120,392),(0,360)],3,40)
    r.obj(196,lambda l:cabin(l,330,196,330,96,'hull',4.4,(150,),(50,100,220,270),1,'客室'),wall=(326,150,338,46)); r.obj(196,lambda l:cabin(l,860,196,250,84,'hull',4.2,(),(40,90,160,210),1),wall=(856,150,258,46))
    for x0,x1 in((8,316),(676,846),(1124,1412)): r.obj(184,lambda l,x0=x0,x1=x1:rail(l,x0,x1,188)); 
    r.obj(394,lambda l:rail(l,20,1400,394,22,30))
    def mast(l): l.rect(756,20,12,200,'wood',4); l.rect(756,20,3,200,'wood',6); l.rect(766,20,2,200,'wood',2.4); l.rect(690,60,146,7,'wood',4.6); [l.line(762,24,q,186,'metal',3) for q in(640,880)]; l.poly([(696,68),(752,68),(750,136),(706,128)],'pap',4.2,.4); l.poly([(772,68),(830,68),(820,124),(772,136)],'pap',3.6,.4); l.ell(762,218,14,6,'brass',4.6)
    r.obj(222,mast,sh=(770,222,24,6),wall=(746,206,32,18)); r.obj(268,lambda l:boat(l,120,262),sh=(188,266,70,9),wall=(118,240,134,26)); r.obj(372,lambda l:boat(l,980,366,140,'cream'),sh=(1050,370,74,9),wall=(978,344,144,26))
    for i,(x,y) in enumerate(((560,344),(596,350),(572,322),(1240,236))): r.obj(y+1,lambda l,x=x,y=y,i=i:crate(l,x,y,36,28,'wood',i),sh=(x+22,y+2,22,5),wall=(x-2,y-13,40,14))
    r.obj(352,lambda l:(barrel(l,470,350),barrel(l,444,346,.9,'rust')),sh=(460,352,34,5),wall=(430,334,54,18)); r.obj(200,lambda l:(buoy(l,700,150),buoy(l,1150,150)))
    for x,y in((290,214),(690,214),(1130,214),(700,372)): r.obj(y,lambda l,x=x,y=y:lantern(l,x,y),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x+12,y-64,120,'#ffd890',.95)
    r.obj(212,lambda l:stele(l,1200,204,64,44,'mdn'),sh=(1206,206,40,6),wall=(1166,188,68,18)); walls(r,m,10); return r
def s2():   # 電信通路
    W,H=1220,440; r=Room('s2',W,H); b=r.b; m=deck(b,[(0,186),(1220,186),(1220,360),(0,360)],7,36,3.8,'hull',11,'iron'); b.rect(0,262,1220,30,'red',3.4,0,.3); b.rect(0,262,1220,2,'gold',5); b.rect(0,290,1220,2,'gold',4)
    r.obj(190,lambda l:(cabin(l,0,190,1220,110,'hull',4,(),(90,190,470,710,950,1130),1),pipe(l,[(0,96),(330,96),(330,112),(1220,112)]),pipe(l,[(0,104),(1220,104)],'brass',5)),wall=(0,150,1220,42))
    for x,s in((290,'一'),(570,'二'),(830,'三')): r.obj(192,lambda l,x=x,s=s:(door(l,x,192),l.rect(x+6,120,18,16,'ink',2),l.text(x+7,120,s,'gold',6.4,16)))
    for x,c in((250,'mdn'),(530,'dred'),(790,'violet')): r.obj(222,lambda l,x=x,c=c:radio(l,x,218,c),sh=(x+4,220,30,6),wall=(x-26,204,52,16)); r.light(x,176,70,'#ffe08a',.7)
    for x in(60,420,690,1010): r.obj(214,lambda l,x=x:lantern(l,x,212,60),sh=(x+4,213,12,4),wall=(x-8,203,16,10)); r.light(x+12,154,110,'#ffd890',.9)
    def gate(l): l.rect(1090,106,16,262,'hull',3.4); [l.rect(1090,110+i*18,16,9,'gold',5) for i in range(14)]
    r.obj(350,lambda l:crate(l,150,350,40,30,'wood',4),sh=(174,352,24,5),wall=(148,336,44,15)); r.obj(350,lambda l:barrel(l,660,350),sh=(664,352,18,4),wall=(646,336,28,15)); walls(r,m,10); return r
def s3():   # 食堂（集まり所）
    W,H=1200,500; r=Room('s3',W,H); b=r.b; m=deck(b,[(0,196),(1200,196),(1200,360),(1040,430),(160,430),(0,360)],11,34,4.4,'cream',11,'tile')
    r.obj(200,lambda l:(cabin(l,0,200,1200,120,'dwood',4.2,(),(70,190,540,600,660,1010,1130),1),l.rect(0,150,1200,3,'brass',6)),wall=(0,160,1200,42))
    def kit(l): l.rect(286,120,210,82,'dark',2); [l.rect(296+i*28,132+(i%2)*6,16,16+(i%3)*4,'metal',4+i%3) for i in range(7)]; l.rect(280,196,222,34,'wood',4.4,-.6); l.rect(276,188,230,10,'wood',6); l.rect(276,188,230,1,'wood',7); l.ell(340,186,22,7,'metal',5.6); l.rect(318,170,44,16,'metal',4.4); l.ell(340,170,22,6,'metal',6); l.ell(340,170,18,4,'red',4.6); l.rect(420,176,30,12,'white',5.6); l.rect(330,104,122,18,'ink',2); l.text(343,105,'ふなぞこ食堂','gold',6.4,16)
    r.obj(232,kit,sh=(396,234,120,8),wall=(274,200,234,34)); r.light(390,170,150,'#ffc070',.9)
    for i,(x,y,c) in enumerate(((610,290,'red'),(760,270,'blue'),(620,390,'blue'),(300,350,'red'))): r.obj(y,lambda l,x=x,y=y,c=c:(table(l,x,y,92,c),l.ell(x+26,y-32,8,3,'white',6.4),l.ell(x+60,y-31,9,3.4,'pap',6),l.rect(x+44,y-43,4,10,'gold',6),l.glow(int(x+43),int(y-46),6,6,'#ffd890')),sh=(x+50,y+2,54,7),wall=(x-2,y-20,96,21)); r.light(x+46,y-44,80,'#ffd890',.7)
    def bed(l,x): l.rect(x,150,74,56,'wood',3.6); [l.rect(x+3,158+k*24,68,16,'blue',4.4) or l.rect(x+3,158+k*24,18,16,'white',6) for k in(0,1)]; l.rect(x,150,4,58,'wood',5.6); l.rect(x+70,150,4,58,'wood',3)
    r.obj(212,lambda l:(bed(l,880),bed(l,960)),sh=(960,214,84,7),wall=(876,190,162,23)); r.obj(214,lambda l:(l.rect(1070,140,60,66,'dwood',4),l.rect(1070,140,60,2,'dwood',6),l.rect(1076,146,48,20,'pap',5.6),l.rect(1070,178,60,6,'white',6),[l.rect(1074+i*6,178,3,4,'ink',1.4) for i in range(9)]),sh=(1102,208,34,5),wall=(1066,192,68,18))
    def shop_(l,x,by): l.rect(x-10,by-24,120,24,'rust',4.2,-.5); l.rect(x-14,by-32,128,9,'rust',6); [l.rect(x+i*22,by-46,14,14,('teal','gold','pink','violet','blue')[i],4.6) for i in range(5)]; l.rect(x-10,by-96,120,14,'red',4.6); [l.rect(x-10+i*24,by-96,12,20,'white',5.6) for i in range(5)]; l.rect(x-10,by-82,3,60,'wood',4); l.rect(x+107,by-82,3,60,'wood',4)
    r.obj(360,lambda l:(barrel(l,1050,356),barrel(l,1078,360,1,'rust')),sh=(1068,361,34,5),wall=(1036,344,58,17)); r.obj(214,lambda l:shop_(l,130,214),sh=(180,216,56,6),wall=(116,196,128,19))
    walls(r,m,10); return r
SF=(430,690,950,1210)
def s4():   # 機関室
    W,H=1520,470; r=Room('s4',W,H); b=r.b; m=deck(b,[(0,200),(1520,200),(1520,360),(0,360)],17,30,3.4,'rust',11,'iron'); [b.rect(x-46,202,92,156,'hull',4.6,0,.3) or b.rect(x-46,202,92,2,'brass',6) or b.rect(x-46,356,92,2,'brass',5) or [b.rect(x-44+i*12,204,6,152,'hull',3.4) for i in range(8)] for x in SF]
    def eng(l):
        cabin(l,0,200,1520,130,'rust',3,(),(),0)
        for x in range(120,1500,260): l.rect(x-70,92,140,104,'hull',3.6,-.6); l.rect(x-70,92,140,2,'hull',6); l.ell(x,140,38,38,'steam',2); l.ell(x,140,33,33,'steam',5.4); l.ell(x,146,22,20,'gold',6.6); [l.rect(x-34+i*11,104,3,72,'hull',2) for i in range(7)]; l.glow(x-30,112,60,60,'#ff8a4a'); [l.ell(x+q,102,3,3,'brass',6) for q in(-60,60)]; gauge(l,x-54,130,9,3.+x*.01); gauge(l,x+54,130,9,5.+x*.01)
        pipe(l,[(0,80),(400,80),(400,64),(1100,64),(1100,84),(1520,84)],'rust',11); pipe(l,[(0,180),(1520,180)],'brass',6)
    r.obj(202,eng,wall=(0,160,1520,42)); [r.light(x,146,120,'#ff8a4a',.9) for x in range(120,1500,260)]; [r.light(x,250,80,'#cfe0ff',.5) for x in SF]
    r.obj(364,lambda l:rail(l,10,1500,366,20,30)); r.obj(214,lambda l:stele(l,240,216,64,44,'dred'),sh=(246,218,40,6),wall=(206,200,68,18)); walls(r,m,10); return r
def s5():   # 見はり台
    W,H=940,480; r=Room('s5',W,H); b=r.b; m=deck(b,[(0,220),(130,220),(230,180),(720,180),(820,220),(940,220),(940,350),(820,350),(700,410),(240,410),(130,350),(0,350)],23,44); b.ell(470,300,150,60,'deck',2.6); b.ell(470,300,146,57,'deck',5); b.ell(470,300,118,44,'brass',4.4); b.ell(470,300,115,42,'deck',4.4)
    r.obj(190,lambda l:rail(l,232,718,190)); r.obj(414,lambda l:rail(l,244,696,414,22,28))
    for x,y in((150,240),(790,240),(270,398),(680,398)): r.obj(y,lambda l,x=x,y=y:lantern(l,x,y,64),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x+12,y-58,110,'#ffd890',.8)
    r.obj(202,lambda l:(crate(l,300,204,36,28,'wood',1),barrel(l,640,204)),sh=(330,205,30,5),wall=(298,190,40,14)); r.w_(626,190,28,14); walls(r,m,10); return r
def s6():   # 客室の 廊下
    W,H=1240,450; r=Room('s6',W,H); b=r.b; m=deck(b,[(0,190),(1240,190),(1240,360),(0,360)],29,36,4.4,'dwood',11); b.rect(0,250,1240,70,'dred',3.8,0,.4,3); b.rect(0,250,1240,3,'gold',5.4); b.rect(0,317,1240,3,'gold',4.4); [b.poly([(x,285),(x+12,278),(x+24,285),(x+12,292)],'gold',4.4) for x in range(20,1240,60)]
    r.obj(194,lambda l:(cabin(l,0,194,1240,112,'dwood',4.2,(200,330,460,590,950),(280,410,540,1060,1160),1),l.rect(0,140,1240,2,'brass',5.6)),wall=(0,152,1240,44))
    for i,x in enumerate((200,330,460,590)): r.obj(196,lambda l,x=x,i=i:(l.rect(x+7,126,16,12,'pap',5.6),l.text(x+9,125,'壱弐参四'[i],'ink',2,12)))
    r.obj(196,lambda l:(l.rect(922,96,88,22,'ink',2),l.rect(922,96,88,1,'brass',6),l.text(929,98,'放送室','gold',6.4,16),l.ell(1000,107,6,6,'red',5),l.glow(995,102,11,11,'#ff6a5a')))
    r.obj(212,lambda l:(l.rect(736,120,130,86,'wood',4),l.rect(742,126,118,74,'pap',5.6),l.rect(742,126,118,14,'dred',4),l.text(761,126,'乗船名簿','pap',6.4,12),[l.rect(750,146+j*9,60+(j*17)%40,3,'ink',2.4) for j in range(6)]),sh=(804,208,68,6),wall=(732,194,138,16))
    for x in(130,530,700,900,1130): r.obj(212,lambda l,x=x:lantern(l,x,212,62),sh=(x+4,213,12,4),wall=(x-8,203,16,10)); r.light(x+12,152,115,'#ffd0a0',.9)
    walls(r,m,10); return r
def s7():   # ブリッジ（操舵室の 屋根の ない 甲板）
    W,H=920,500; r=Room('s7',W,H); b=r.b; m=deck(b,[(0,236),(150,236),(230,190),(690,190),(770,236),(790,340),(690,430),(230,430),(150,360),(0,360)],37,46,4.2); b.ell(460,320,170,70,'brass',4); b.ell(460,320,166,67,'deck',4.6)
    for i in range(16): a=i*np.pi/8; b.poly([(460+np.cos(a)*150,320+np.sin(a)*60),(460+np.cos(a+.1)*40,320+np.sin(a+.1)*16),(460+np.cos(a-.1)*40,320+np.sin(a-.1)*16)],'brass' if i%4==0 else 'hull',5.4 if i%4==0 else 4)
    b.ell(460,320,34,14,'brass',5.6); b.ell(460,320,30,12,'hull',3)
    r.obj(200,lambda l:rail(l,232,690,200)); r.obj(434,lambda l:rail(l,236,684,434,22,28))
    for x,y in((190,262),(724,262),(260,414),(652,414)): r.obj(y,lambda l,x=x,y=y:lantern(l,x,y,70),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x+12,y-64,120,'#ffd890',.9)
    walls(r,m,10); return r
ALL=dict(minato=minato,s1=s1,s2=s2,s3=s3,s4=s4,s5=s5,s6=s6,s7=s7)
