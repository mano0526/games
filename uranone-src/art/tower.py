# 第4章：坂の いちばん 上の 鐘楼と、闇の 世界「四時五十九分の 塔」（夕やけの まま とまった 空に うかぶ 時計の 中）
from town import *
import town
from dark import walls
from paper import stele
from sea import crate,barrel,table,pipe
for n,*c in [('slate','#0c1420','#1c2c3c','#38505c','#6a8888','#b4ccc0'),('verd','#0c2024','#1c4440','#3c7c6c','#7cb89c','#d0ecc8'),('cog','#22120c','#54301c','#9c6428','#dca048','#ffeaa8'),('dusk','#3a1838','#8a3450','#d8684c','#f8a854','#fff0b0'),('clockf','#4a3c40','#9c8878','#dcc8a8','#f8ecd0','#fffdf0')]: ramp(n,*c)
TAU=np.pi*2
def gear(l,x,y,r,n=12,rp='cog',lv=4,a=0,sq=1.,hub=1):   # 歯車（sq＝ねかせた 時の つぶれ）
    P=[]; 
    for i in range(n*4):
        q=a+i/(n*4)*TAU; R=r if i%4 in(0,1) else r*.82; P.append((x+np.cos(q)*R,y+np.sin(q)*R*sq))
    l.poly(P,rp,lv); l.ell(x,y,r*.7,r*.7*sq,rp,lv+1.2); l.ell(x,y,r*.6,r*.6*sq,rp,lv-.8)
    if hub:
        for i in range(5): q=a+i/5*TAU; l.line(x,y,x+np.cos(q)*r*.64,y+np.sin(q)*r*.64*sq,rp,lv+.6,int(max(2,r*.13)))
        l.ell(x,y,r*.22,r*.22*sq,rp,lv+2); l.ell(x,y,r*.1,r*.1*sq,rp,lv-2)
def face(l,x,y,r,hh=4,mm=59,num=0,rim='cog',lit=0):   # 文字盤
    l.ell(x,y,r+max(2,r*.14),r+max(2,r*.14),rim,3.4); l.ell(x-1,y-1,r+max(1,r*.08),r+max(1,r*.08),rim,6); l.ell(x,y,r,r,'clockf',5.6 if not lit else 6.6)
    for i in range(12): q=i/12*TAU; w=2 if i%3==0 and r>14 else 1; l.rect(x+np.sin(q)*r*.8-w/2,y-np.cos(q)*r*.8-w/2,w+1,w+1,'ink',2)
    qh=(hh+mm/60)/12*TAU; qm=mm/60*TAU; l.line(x,y,x+np.sin(qh)*r*.5,y-np.cos(qh)*r*.5,'ink',1.4,int(max(2,r*.1))); l.line(x,y,x+np.sin(qm)*r*.76,y-np.cos(qm)*r*.76,'ink',1.4,int(max(1,r*.06))); l.ell(x,y,max(1,r*.09),max(1,r*.09),'red',4.6)
    if lit: l.glow(int(x-r),int(y-r),int(r*2),int(r*2),'#ffd8a0')
def flr(b,P,seed=1,edge=34,lv=4.,rp='slate',kind='tile'):   # 塔の 床。ふち＝歯車の かみあった 側面
    m=b._m(0,0,b.w-1,b.h-1,lambda d:d.polygon(P,fill=1))[:b.h,:b.w]; H,W=b.h,b.w; Y,X=np.mgrid[0:H,0:W]
    for k in range(edge,0,-1):
        s=np.zeros_like(m); s[k:]=m[:-k]; s&=~m; l=3.2-k*.05+noise(W,H,14,seed+k//4,2)*.4
        if 10<k<26: q=(X%28<16); l=np.where(q,l+1.5,l-1.2); b.put(0,0,s&q,'cog',l+.6); b.put(0,0,s&~q,'slate',l-.6)
        else: b.put(0,0,s,'slate',l+(1.6 if k in(3,4) else 0))
    n=noise(W,H,60,seed)*.5+noise(W,H,7,seed+3,2)*.25
    if kind=='tile': a,c=X//34,Y//20; id_=rnd(seed).random((c.max()+1,a.max()+2))[c,a]; l=lv+(id_-.5)*1.1+n; l=np.where((X%34==0)|(Y%20==0),lv-1.6,l); l=np.where((X%34==1)|(Y%20==1),l+.7,l); d=(np.abs(X%34-17)/6.+np.abs(Y%20-10)/4.<1); l=np.where(d&((a+c)%3==0),l+1.2,l)
    elif kind=='plank': r=Y//12; of=(r*41+seed*13)%96; ii=(X+of)//96; id_=rnd(seed).random((r.max()+1,ii.max()+1))[r,ii]; l=lv+(id_-.5)*1.2+n; l=np.where(Y%12==0,lv-1.7,l); l=np.where(Y%12==1,l+.6,l); l=np.where((X+of)%96==0,lv-1.7,l)
    else: a,c=X//40,Y//26; l=lv+((a+c)%2)*.9-.4+n; l=np.where((X%40==0)|(Y%26==0),lv-2,l); l=np.where(((X%40==5)|(X%40==35))&((Y%26==5)|(Y%26==21)),lv+2,l)
    b.put(0,0,m,rp,l); up=np.zeros_like(m); up[1:]=m[:-1]; b.put(0,0,m&~up,'cog',6); dn=np.zeros_like(m); dn[:-1]=m[1:]; b.put(0,0,m&~dn,'cog',5.4); return m
def back(b,seed=0,k=1.):   # 遠くの 歯車（空の かわりは ゲームが 描く。ここは うすい 影だけ）
    q=rnd(seed)
    for i in range(int(b.w/150)): gear(b,i*150+q.integers(0,90),int(q.integers(20,120)),int(q.integers(26,64)),int(q.integers(9,16)),'dusk',.7+q.random()*.5,q.random())
def wall_(l,x,by,w,h,rp='verd',lv=3.8,seed=1):   # 塔の 壁：石板と 真鍮の 帯
    l.rect(x,by-h,w,h,rp,lv,-.7,.35,seed); [l.rect(x+q,by-h,1,h,rp,lv-1.4) or l.rect(x+q+1,by-h,1,h,rp,lv+.7) for q in range(60,w-8,60)]; l.rect(x-3,by-h-6,w+6,8,'cog',4.2); l.rect(x-3,by-h-6,w+6,1,'cog',6.8); l.rect(x,by-h+2,w,4,rp,lv-2); l.rect(x,by-h*.36,w,4,'cog',3.6); l.rect(x,by-h*.36,w,1,'cog',5.6); l.rect(x,by-8,w,8,rp,lv-1.5)
def rail(l,x0,x1,y,h=24):   # 音符では なく 振り子の 形の 手すり
    for x in range(int(x0),int(x1)+1,28): l.rect(x,y-h,3,h,'cog',4.4); l.rect(x,y-h,1,h,'cog',6.4); l.ell(x+15,y-6,4,4,'cog',5); l.rect(x+14,y-h+3,2,h-9,'cog',4)
    l.rect(x0,y-h,x1-x0+3,3,'cog',5.2); l.rect(x0,y-h,x1-x0+3,1,'cog',7)
def lamp(l,x,by,h=66): l.rect(x-6,by-4,13,4,'cog',3); l.rect(x-1,by-h,3,h,'cog',4.2); l.rect(x-1,by-h,1,h,'cog',6.4); l.ell(x,by-h-5,8,9,'cog',3.4); l.ell(x,by-h-5,6,7,'gold',7); l.rect(x-4,by-h-15,9,3,'cog',6); l.glow(int(x-6),int(by-h-12),13,14,'#ffc878')
def door(l,x,by,rp='dusk',lit=0): l.rect(x-4,by-60,40,60,'cog',3.4); l.rect(x-4,by-60,40,2,'cog',6.4); l.rect(x,by-55,32,55,rp,3.8,-.6); l.rect(x,by-55,2,55,rp,5.8); l.rect(x+15,by-55,2,55,rp,2.2); [l.rect(x+q,by-48,10,20,rp,2.8) or l.rect(x+q,by-24,10,18,rp,2.8) for q in(3,19)]; l.ell(x+12,by-26,2,2,'gold',7); l.ell(x+20,by-26,2,2,'gold',7)
def cuckoo(l,x,by,c='wood',hh=4,mm=59):   # はと時計
    l.poly([(x-26,by-52),(x,by-76),(x+26,by-52)],'dred',4.4); l.poly([(x-26,by-52),(x,by-76),(x,by-72),(x-20,by-52)],'dred',6); l.rect(x-20,by-52,40,46,c,4.2,-.5); l.rect(x-20,by-52,2,46,c,6); face(l,x,by-28,12,hh,mm); l.rect(x-6,by-50,12,9,'ink',2); [l.rect(x+q,by-6,1,16+w,'cog',5) or l.ell(x+q,by+12+w,3,5,'cog',4.6) for q,w in((-9,0),(9,7))]
def sandg(l,x,by,h=54,c='gold'): l.rect(x-16,by-5,32,5,'wood',4.4); l.rect(x-16,by-h,32,5,'wood',5); [l.rect(x+q,by-h,3,h,'wood',4) for q in(-15,12)]; l.poly([(x-11,by-h+5),(x+11,by-h+5),(x+2,by-h/2),(x+11,by-5),(x-11,by-5),(x-2,by-h/2)],'glass',5); l.poly([(x-9,by-5),(x+9,by-5),(x,by-h*.32)],c,5.6); l.poly([(x-7,by-h+12),(x+7,by-h+12),(x,by-h/2)],c,5)
# ------------------------------------------------ 町：鐘楼の 前
def yagura():
    W,H=900,470; r=Room('yagura',W,H); b=r.b; sunset(b,W,190,57); G=250
    b.poly([(0,196),(180,178),(420,186),(700,172),(900,190),(900,260),(0,260)],'rgreen',3,.4); [b.foliage(x,196,44,22,'leaf',x,None,2.8) for x in range(20,900,64)]
    b.grass(0,G-20,W,H-G+20,'grass',3.8,5); b.cobble(330,G-8,240,H-G+8,'curb',13,4.5,.6,3); [b.rect(326,G+i*22,4,20,'stone',4.6) or b.rect(570,G+i*22,4,20,'stone',3.6) for i in range(11)]
    for i in range(5): b.rect(372-i*6,G-4+i*6,156+i*12,6,'curb',6-i*.5); b.rect(372-i*6,G+1+i*6,156+i*12,1,'curb',2.4)
    def tw(l):   # 石の 塔（てっぺんは 画面の 上へ）
        l.brick(378,0,144,G,'stone',16,8,4.2,.8,1.3,3,-.6); l.rect(378,0,4,G,'stone',6); l.rect(514,0,8,G,'stone',2.4); l.rect(366,150,168,9,'stone',5.4); l.rect(366,150,168,2,'stone',7); l.rect(366,158,168,3,'stone',2); l.rect(366,30,168,8,'stone',5.2); l.rect(366,37,168,3,'stone',2)
        face(l,450,96,42,4,59,1,'cog',1); l.ell(450,214,26,26,'stone',2.6); l.rect(424,214,52,36,'stone',2.6); l.ell(450,216,21,21,'dwood',4); l.rect(429,216,42,34,'dwood',4,-.6); l.rect(449,196,2,54,'dwood',2.4); [l.rect(429,222+q*14,42,3,'metal',3.6) for q in(0,1)]; l.ell(444,234,2,2,'gold',7); l.ell(456,234,2,2,'gold',7); l.rect(420,166,60,18,'ink',2); l.text(426,167,'灯坂鐘楼','gold',6.2,12)
    r.obj(G+2,tw,sh=(460,G+4,84,9),wall=(374,196,152,G-196+2)); r.light(450,96,130,'#ffd8a0',.8)
    def hut(l): l.rect(600,176,108,70,'cream',4,-.7,.5,5); l.roof(592,146,124,34,'rred',9,7,4.2,5,10); window(l,620,196,34,28,'dwood',1,'pink',1,4); l.rect(672,194,26,52,'teal',4,-.5); l.rect(672,194,2,52,'teal',6); l.ell(692,222,2,2,'gold',7); l.rect(604,232,60,12,'stone',4)
    r.obj(G,hut,sh=(660,G+2,62,7),wall=(598,214,112,G-214)); r.light(640,210,70,'#ffcf82',.6)
    r.obj(300,lambda l:tree(l,160,300,1.15,'ginkgo',4,66),sh=(166,302,40,8),wall=(148,286,26,14)); r.obj(290,lambda l:tree(l,810,290,1.05,'ginkgo',9,60),sh=(816,292,38,8),wall=(798,276,26,14)); r.obj(372,lambda l:shrub(l,250,372,66,20,'leaf',3),wall=(218,356,64,16)); r.obj(372,lambda l:shrub(l,652,372,72,20,'leaf',7),wall=(616,356,72,16))
    r.obj(330,lambda l:(l.plank(664,304,84,8,'wood',4,4.8),l.rect(664,288,84,6,'wood',5.4),[l.rect(q,294,4,34,'metal',3) for q in(670,738)]),sh=(708,332,44,5),wall=(662,316,88,14)); r.obj(330,lambda l:lamp_post(l,300,330),sh=(304,331,10,3),wall=(294,322,12,9)); r.light(300,262,110,'#ffd890',.6); r.obj(330,lambda l:lamp_post(l,596,330),sh=(600,331,10,3),wall=(590,322,12,9)); r.light(596,262,110,'#ffd890',.6)
    r.obj(300,lambda l:(l.rect(252,262,48,32,'stone',4),l.rect(256,266,40,24,'stone',5.4),[l.rect(260,270+j*6,32-(j%2)*8,2,'ink',2.4) for j in range(3)]),sh=(280,302,26,4),wall=(250,288,52,12))
    r.w_(0,0,W,G-18); r.w_(-10,0,12,H); r.w_(W-4,0,16,H); r.w_(0,H-6,320,12); r.w_(580,H-6,330,12); return r
# ------------------------------------------------ 四時五十九分の 塔
def t1():   # 歯車の 階
    W,H=1340,490; r=Room('t1',W,H); b=r.b; back(b,3); m=flr(b,[(0,196),(110,182),(1230,182),(1340,196),(1340,362),(1230,396),(110,396),(0,362)],3)
    for x,rr in((420,88),(800,88)): b.ell(x,298,rr+5,(rr+5)*.44,'ink',2); gear(b,x,298,rr,14,'cog',3.8,.1,.44); 
    r.obj(192,lambda l:(wall_(l,170,192,300,104,'verd',3.8,3),wall_(l,640,192,340,104,'verd',3.8,5),face(l,320,136,30,4,59,1),gear(l,220,120,22,9,'cog',4.4,.3),gear(l,420,128,26,10,'cog',4,.1),gear(l,700,124,24,10,'cog',4.2,.2),gear(l,742,150,18,8,'cog',5,.4),face(l,860,132,24,4,59),door(l,930,192)),wall=(166,150,308,44)); r.w_(636,150,348,44)
    r.obj(188,lambda l:(rail(l,10,160,190),rail(l,480,630,186),rail(l,990,1330,188))); r.obj(398,lambda l:rail(l,112,1228,398,20))
    for x,y in((140,222),(560,222),(1060,222),(620,382)): r.obj(y,lambda l,x=x,y=y:lamp(l,x,y),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x,y-70,120,'#ffc070',.95)
    r.obj(214,lambda l:stele(l,1130,214,64,46,'mdn'),sh=(1136,216,40,6),wall=(1096,198,68,18)); r.obj(372,lambda l:(crate(l,230,370,36,28,'wood',2),sandg(l,290,372)),sh=(262,374,44,5),wall=(226,356,84,16)); walls(r,m,10); return r
PX=(360,640,920)
def t2():   # ふりこの 回廊
    W,H=1260,460; r=Room('t2',W,H); b=r.b; back(b,9); m=flr(b,[(0,190),(1260,190),(1260,360),(0,360)],7,36,3.9,'verd','iron')
    for x in PX: b.rect(x-44,192,88,166,'slate',3,0,.3); b.rect(x-44,192,2,166,'cog',5); b.rect(x+42,192,2,166,'cog',4); [b.rect(x-40+i*10,274,6,3,'cog',4.6) for i in range(8)]
    r.obj(194,lambda l:(wall_(l,0,194,1260,116,'slate',3.6,7),[face(l,x,130,22,4,59) for x in(170,500,780,1090)],[l.rect(x-30,78,60,14,'cog',4.4) or l.ell(x,85,8,8,'cog',6) for x in PX]),wall=(0,150,1260,46))
    for x in(80,250,500,780,1060,1200): r.obj(216,lambda l,x=x:lamp(l,x,214,56),sh=(x+4,215,12,4),wall=(x-8,205,16,10)); r.light(x,150,105,'#ffc070',.9)
    r.obj(348,lambda l:crate(l,1100,348,40,30,'wood',4),sh=(1124,350,24,5),wall=(1098,334,44,15)); walls(r,m,10); return r
def t3():   # はとの 宿
    W,H=1120,490; r=Room('t3',W,H); b=r.b; m=flr(b,[(0,196),(1120,196),(1120,360),(980,424),(140,424),(0,360)],11,34,4.6,'wood','plank'); rg=[(560,318,190,62)]
    for x,y,a,c in rg: b.ell(x,y,a,c,'dred',4); b.ell(x,y,a-6,c-3,'gold',5); b.ell(x,y,a-10,c-5,'dred',4.6); b.ell(x,y,a*.5,c*.5,'dteal',5)
    r.obj(200,lambda l:(wall_(l,0,200,1120,122,'dwood',4,11),[cuckoo(l,x,by,c,4,59) for x,by,c in((90,150,'wood'),(250,164,'dteal'),(470,146,'violet'),(640,160,'wood'),(860,148,'dblue'),(1040,162,'wood'))],l.rect(520,96,86,22,'ink',2),l.rect(520,96,86,1,'cog',6),l.text(527,98,'はとの宿','gold',6.4,16)),wall=(0,160,1120,42))
    def cnt(l): l.rect(300,196,160,34,'wood',4.4,-.6); l.rect(296,188,168,10,'wood',6); l.rect(296,188,168,1,'wood',7); [l.rect(312+i*30,170+(i%2)*4,14,18-(i%2)*4,('teal','gold','pink','violet','blue')[i],4.8) for i in range(5)]
    r.obj(232,cnt,sh=(384,234,86,8),wall=(294,200,172,34)); r.light(380,170,140,'#ffc070',.9)
    for i,(x,y,c) in enumerate(((180,300,'blue'),(720,300,'red'),(330,398,'red'),(800,398,'blue'))): r.obj(y,lambda l,x=x,y=y,c=c:(table(l,x,y,92,c),l.ell(x+26,y-32,8,3,'white',6.4),l.ell(x+60,y-31,9,3.4,'pap',6),l.rect(x+44,y-43,4,10,'gold',6),l.glow(int(x+43),int(y-46),6,6,'#ffd890')),sh=(x+50,y+2,54,7),wall=(x-2,y-20,96,21)); r.light(x+46,y-44,80,'#ffd890',.7)
    def bed(l,x,c): l.rect(x,176,78,34,'wood',4); l.rect(x+3,180,72,24,c,4.6); l.rect(x+3,180,22,24,'white',6); l.rect(x,168,4,42,'wood',5.6); l.rect(x+74,168,4,42,'wood',3)
    r.obj(214,lambda l:(bed(l,880,'dteal'),bed(l,970,'dred')),sh=(970,216,92,7),wall=(876,190,176,25)); r.obj(216,lambda l:(sandg(l,680,216,66,'dteal'),),sh=(690,217,24,5),wall=(662,204,38,13)); walls(r,m,10); return r
def t4():   # くりかえしの 階段：三つの とびら
    W,H=880,470; r=Room('t4',W,H); b=r.b; back(b,21); m=flr(b,[(0,196),(880,196),(880,360),(700,404),(180,404),(0,360)],13,40,4,'slate','tile'); b.ell(440,300,196,58,'cog',4.6); b.ell(440,300,190,55,'slate',2.8); b.ell(440,300,150,42,'cog',4.6); b.ell(440,300,145,39,'slate',4.2); [b.poly([(440+np.cos(q)*170+np.sin(q)*9-0,300+np.sin(q)*49-6),(440+np.cos(q+.12)*170,300+np.sin(q+.12)*49),(440+np.cos(q)*170,300+np.sin(q)*49+6)],'gold',5.6) for q in [k/16*TAU for k in range(16)]]
    r.obj(200,lambda l:(wall_(l,0,200,880,130,'verd',3.6,13),[door(l,x-16,200,c) or l.ell(x,118,19,19,'cog',3.4) for x,c in((230,'dred'),(440,'dgold'),(650,'dteal'))]),wall=(0,158,880,44))
    for x in(120,335,545,760): r.obj(222,lambda l,x=x:lamp(l,x,220),sh=(x+4,221,12,4),wall=(x-8,211,16,10)); r.light(x,150,110,'#ffc070',.9)
    walls(r,m,10); return r
def t5():   # 長針と 短針の 間：床が 大きな 文字盤
    W,H=940,490; r=Room('t5',W,H); b=r.b; back(b,31); m=flr(b,[(0,236),(130,236),(220,188),(720,188),(810,236),(940,236),(940,350),(810,350),(700,420),(240,420),(130,350),(0,350)],23,44,3.8,'slate','iron'); b.ell(470,304,176,78,'cog',4.4); b.ell(470,304,170,75,'clockf',4.4)
    for i in range(12): q=i/12*TAU; b.ell(470+np.sin(q)*146,304-np.cos(q)*63,7 if i%3==0 else 4,3.4 if i%3==0 else 2,'ink',2)
    r.obj(196,lambda l:rail(l,224,716,196)); r.obj(424,lambda l:rail(l,246,694,424,22))
    for x,y in((150,254),(790,254),(268,408),(676,408)): r.obj(y,lambda l,x=x,y=y:lamp(l,x,y,60),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x,y-64,115,'#ffc070',.85)
    walls(r,m,10); return r
def t6():   # きおくの 文字盤（廊下）
    W,H=1280,450; r=Room('t6',W,H); b=r.b; m=flr(b,[(0,190),(1280,190),(1280,360),(0,360)],29,36,4.2,'dwood','plank'); b.rect(0,252,1280,66,'dteal',3.6,0,.4,3); b.rect(0,252,1280,3,'cog',5.4); b.rect(0,315,1280,3,'cog',4.4); [b.ell(x,284,6,4,'cog',5) for x in range(30,1280,60)]
    F=((220,4,50),(420,4,56),(620,4,58),(820,4,59))
    r.obj(194,lambda l:(wall_(l,0,194,1280,122,'dwood',4,29),[face(l,x,128,34,h,mi,1,'cog',1) for x,h,mi in F],door(l,1034,194,'violet'),l.rect(1000,102,104,22,'ink',2),l.rect(1000,102,104,1,'cog',6),l.text(1007,104,'第十三時室','gold',6.2,16)),wall=(0,152,1280,44)); [r.light(x,128,100,'#ffd8a0',.8) for x,_,_ in F]
    for x in(120,320,520,720,930,1190): r.obj(212,lambda l,x=x:lamp(l,x,212,54),sh=(x+4,213,12,4),wall=(x-8,203,16,10)); r.light(x,150,95,'#ffc070',.8)
    walls(r,m,10); return r
def t7():   # 鐘の 間
    W,H=960,520; r=Room('t7',W,H); b=r.b; back(b,41); m=flr(b,[(0,256),(150,256),(240,200),(720,200),(810,256),(840,350),(720,446),(240,446),(130,372),(0,372)],37,48,4.2,'slate','tile'); b.ell(480,330,186,80,'cog',4); b.ell(480,330,181,77,'verd',4.6); b.ell(480,330,150,63,'cog',4.6); b.ell(480,330,146,61,'verd',3.8)
    for i in range(12): q=i/12*TAU; b.line(480+np.cos(q)*154,330+np.sin(q)*65,480+np.cos(q)*176,330+np.sin(q)*74,'cog',6,3)
    r.obj(210,lambda l:rail(l,244,716,210)); r.obj(450,lambda l:rail(l,246,714,450,22))
    def beam(l,x): l.rect(x-9,0,18,238,'wood',3.8,-.5); l.rect(x-9,0,3,238,'wood',5.6); l.rect(x+6,0,3,238,'wood',2.4); l.rect(x-14,230,28,10,'stone',4)
    for x in(214,746): r.obj(240,lambda l,x=x:beam(l,x),sh=(x+6,241,18,5),wall=(x-14,228,28,13))
    for x,y in((180,290),(780,290),(280,436),(680,436)): r.obj(y,lambda l,x=x,y=y:lamp(l,x,y,62),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x,y-66,125,'#ffc070',.9)
    walls(r,m,10); return r
ALL=dict(yagura=yagura,t1=t1,t2=t2,t3=t3,t4=t4,t5=t5,t6=t6,t7=t7)
