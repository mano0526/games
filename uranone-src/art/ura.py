# 裏ボスの 専用の 部屋：章ごとに「奥へ 続く 道」oku1〜5（下から 上へ 歩く）と「その 相手だけの 部屋」secret・ura2〜5
from dark import *
from paper import sheet,blot,scrib,tome,stack,spine,shelfwall,lampd,pencil,well,stele,ribbon,CV
from sea import deck,cabin,port,pipe,gauge,radio,barrel,crate,lantern as slan,rail as srail
from tower import gear,face,flr,wall_,cuckoo,sandg,TAU
from tower import lamp as tlamp
from hall import flr5,drape,swag,seat,row,sconce,wall5,dbl
from dark import walls
OW,OH=640,1180
DG=['01110 10001 10011 10101 11001 10001 01110','00100 01100 00100 00100 00100 00100 01110','01110 10001 00001 00110 01000 10000 11111','11110 00001 00001 01110 00001 00001 11110','00010 00110 01010 10010 11111 00010 00010','11111 10000 11110 00001 00001 10001 01110','01110 10000 10000 11110 10001 10001 01110','11111 00001 00010 00100 01000 01000 01000','01110 10001 10001 01110 10001 10001 01110','01110 10001 10001 01111 00001 00001 01110']
def num(b,cx,cy,t,rp,lv,z=3):   # 数字（字の書体には 数字が 無いので 点で 打つ）
    x=cx-(len(t)*6-1)*z/2
    for ch in t:
        for j,row_ in enumerate(DG[int(ch)].split()): [b.rect(x+i*z,cy-3.5*z+j*z,z,z,rp,lv) for i in range(5) if row_[i]=='1']
        x+=6*z
# ---------------------------------------------------------------- 第1章：保管庫への 谷
def tag_(l,x,y,s=0,c='ivory'):   # つり下がった 名札（なまえは 書いて ない）
    l.line(x,y-12-s%9,x,y,'dgold',4); l.poly([(x-4,y+3),(x,y-1),(x+4,y+3),(x+4,y+15),(x-4,y+15)],c,5.6); l.rect(x-1,y+2,2,2,'ink',1); l.rect(x-3,y+8,6,1,c,3)
def case(l,x,by,w=96,h=150,seed=0,face_=0):   # 忘れものの 棚
    l.rect(x,by-h,w,h,'dwood',2.6,-.6); l.rect(x,by-h,w,3,'dwood',5.4); l.rect(x,by-h,3,h,'dwood',4.8); l.rect(x+w-4,by-h,4,h,'dwood',1.8); R=rnd(seed+int(x)); n=int(h/36)
    for j in range(n):
        y=by-h+8+j*35; l.rect(x+5,y,w-10,29,'ink',1.8); l.rect(x+5,y+29,w-10,3,'wood',4.6); k=int(R.integers(0,4)); xx=x+8
        while xx<x+w-16:
            c=('red','gold','teal','blue','pink','violet')[int(R.integers(0,6))]; q=int(R.integers(0,5)); yy=y+29
            if q==0: l.ell(xx+7,yy-7,6,6,c,4.6,1)
            elif q==1: l.rect(xx,yy-12,14,12,c,4.2,-.8); l.rect(xx,yy-12,14,2,c,6.4); l.rect(xx+6,yy-12,2,12,'gold',5)
            elif q==2: [l.rect(xx+i*4,yy-int(R.integers(12,22)),4,22,c if i%2 else 'ivory',4.4+i%2) for i in range(3)]; l.rect(xx,yy,14,3,'wood',4.6)
            elif q==3: l.line(xx+3,yy-1,xx+10,yy-22,'metal',5,2); l.poly([(xx+1,yy-3),(xx+8,yy-3),(xx+13,yy-20),(xx+8,yy-21)],c,4.6)
            else: l.ell(xx+4,yy-4,4,4,c,4); l.ell(xx+10,yy-4,4,4,c,4.8); l.ell(xx+7,yy-12,4.5,4.5,c,5.4)
            xx+=18
def oku1():
    r=Room('oku1',OW,OH); b=r.b; m=floor(b,[(250,150),(390,150),(396,360),(470,430),(470,560),(400,640),(400,760),(440,860),(420,1170),(220,1170),(200,860),(240,760),(240,640),(170,560),(170,430),(244,360)],'dteal',20,41,26,2.8,'tile')
    for y in range(190,1160,54): b.rect(302,y,36,34,'dgold',3.2); b.rect(304,y+2,32,30,'dteal',4.2)
    for i,(x,y,h) in enumerate(((92,330,190),(454,330,190),(20,540,180),(538,540,180),(94,760,150),(446,760,150),(62,980,130),(486,980,130),(40,1120,100),(500,1120,100))): r.obj(y,lambda l,x=x,y=y,h=h,i=i:case(l,x,y,92,h,i*7+1)); r.w_(x-2,y-24,96,28)
    for i,(x,y) in enumerate(((236,250),(404,250),(188,500),(452,500),(256,700),(384,700),(226,920),(414,920),(236,1090),(404,1090))):
        y>400 and r.obj(y,lambda l,x=x,y=y:crystal(l,x,y,.8),wall=(x-14,y-10,28,12)); y>400 and r.light(x,y-20,86,'#58e6d2',.8)
    def tags(l): [ (l.line(x,40+i%3*8,x,y-14,'dgold',3),tag_(l,x,y,i)) for i,(x,y) in enumerate(((230,120),(262,96),(292,126),(350,118),(380,92),(412,124))) ]
    r.obj(152,tags); r.light(320,170,120,'#a0ffe8',.7); walls(r,m); return r
def secret():   # 忘れもの 保管庫：天井まで 棚。まん中に 受付の 机と、名前の 帳面
    W,H=800,500; r=Room('secret',W,H); b=r.b; m=floor(b,[(60,212),(740,212),(770,246),(770,410),(720,462),(80,462),(30,410),(30,246)],'dteal',22,28,28,2.5,'tile')
    b.rect(60,0,680,214,'dteal',1.4,-1,.6)
    b.ell(400,346,150,66,'dgold',3.4); b.ell(400,346,145,63,'dteal',2.8); b.ell(400,346,112,48,'dgold',4.2); b.ell(400,346,109,46,'dteal',2.2)
    for i in range(12): a=i/12*6.283; x,y=400+np.cos(a)*128,346+np.sin(a)*55; b.rect(x-5,y-3,10,6,'ivory',4.8); b.rect(x-3,y-1,6,1,'ink',2)
    r.obj(212,lambda l:[case(l,62+i*98,214,94,206,i*11+3) for i in range(7) if i!=3],wall=(0,0,W,216))
    def gate(l): l.rect(352,18,98,196,'ink',1.2); l.rect(350,12,102,7,'dgold',5); [tag_(l,362+i*13,int(48+abs(i-3)*-7+(i*37)%50),i) for i in range(7)]; [tag_(l,368+i*13,int(118+(i*53)%40),i+3) for i in range(6)]
    r.obj(211,gate)
    def desk(l): l.rect(320,222,160,26,'dwood',4.6,-.4); l.rect(320,222,160,2,'dwood',6.8); l.rect(320,246,160,24,'dwood',2.8,-.6); l.rect(320,246,160,2,'dgold',5); [l.rect(334+i*50,252,32,13,'dwood',3.8) for i in range(3)]; l.poly([(372,224),(399,228),(399,243),(368,239)],'ivory',6.2); l.poly([(401,228),(428,224),(432,239),(401,243)],'ivory',5.4); [l.line(376,228+k*4,394,231+k*4,'lead',3) for k in range(3)]; candle(l,338,226,34,'#a8fff0'); candle(l,462,226,34,'#a8fff0'); l.rect(442,214,10,12,'dgold',5); l.ell(447,212,7,5,'dgold',6)
    r.obj(270,desk,sh=(400,272,84,6),wall=(318,232,164,40)); r.light(338,190,90,'#a0ffe8',.9); r.light(462,190,90,'#a0ffe8',.9)
    for x in(94,706): r.obj(262,lambda l,x=x:crystal(l,x,268,1.5),wall=(x-22,252,44,18)); r.light(x,236,130,'#58e6d2',.95)
    for x in(110,690): r.obj(430,lambda l,x=x:(tome(l,x-20,414,40,12,'dred'),tome(l,x-16,403,34,11,'gold'),l.ell(x,396,8,7,'pink',4.8,1)),sh=(x,428,26,5),wall=(x-22,414,44,14))
    r.light(400,340,170,'#a0ffe8',.55); walls(r,m); return r
# ---------------------------------------------------------------- 第2章：書きそんじの 道 → 執筆室
def ball(l,x,by,s=1,seed=0):   # まるめた 原稿
    R=rnd(seed+int(x)); P=[(x+np.cos(a)*7*s*(.8+R.random()*.4),by-6*s+np.sin(a)*6*s*(.8+R.random()*.4)) for a in np.arange(9)*.698]; l.poly(P,'pap',5.2); l.line(x-4*s,by-8*s,x+2*s,by-4*s,'pap',3.2); l.line(x-1*s,by-11*s,x+4*s,by-7*s,'pap',3.4); l.line(x-3*s,by-10*s,x-1*s,by-11*s,'white',7)
def pile(l,x,by,w=60,h=70,seed=0):   # 原稿用紙の 山
    R=rnd(seed+int(x)); y=by
    while y>by-h: q=int(R.integers(-5,6)); l.rect(x-w/2+q,y-4,w,4,'pap',5.4 if (y//4)%2 else 4.4); l.rect(x-w/2+q,y-1,w,1,'pap',2.8); y-=4
    l.poly([(x-w/2,y),(x+w/2-6,y-6),(x+w/2+3,y+2),(x-w/2+8,y+7)],'pap',6.4); [l.line(x-w/2+10+k*8,y+3-k*.6,x-w/2+16+k*8,y-2-k*.6,'pline',4) for k in range(max(1,int(w/9)-2))]
def oku2():
    r=Room('oku2',OW,OH); b=r.b; m=sheet(b,[(250,150),(390,150),(420,300),(500,400),(480,540),(330,640),(300,740),(400,840),(430,960),(410,1170),(230,1170),(220,980),(150,860),(130,700),(200,580),(290,480),(260,360),(230,260)],91,24,'grid',4,'ink')
    for i,q in enumerate(((330,220,30),(420,470,40),(230,700,44),(330,930,34),(300,1090,28))): blot(b,*q,i+5)
    for i,(x,y,w,h) in enumerate(((168,380,70,130),(510,320,76,150),(560,560,74,120),(90,560,80,140),(430,720,72,130),(76,860,70,110),(500,900,80,130),(150,1080,70,100),(500,1110,70,90))): r.obj(y,lambda l,x=x,y=y,w=w,h=h,i=i:pile(l,x,y,w,h,i)); r.w_(x-w/2,y-16,w,18)
    R=rnd(12)
    for i in range(30):
        x,y=int(R.integers(140,500)),int(R.integers(200,1150))
        if m[y,x] and not m[y,max(0,x-34):x+34].all(): r.obj(y,lambda l,x=x,y=y,i=i:ball(l,x,y,.9+(i%3)*.2,i))
    for x,y,f in((214,300,1),(470,640,-1),(120,930,1)): r.obj(y,lambda l,x=x,y=y,f=f:lampd(l,x,y,f,96,'#ffb0a0')); r.light(x+26*f,y-56,120,'#ffb0a0',.85); r.w_(x-12,y-9,24,10)
    walls(r,m); return r
def ura2():   # 執筆室
    W,H=800,500; r=Room('ura2',W,H); b=r.b; m=sheet(b,[(50,210),(750,210),(780,250),(770,400),(690,462),(110,462),(30,400),(20,250)],93,28,'grid',3.9,'ink'); b.rect(50,0,700,212,'ink',2,-.6,.3); [b.rect(50+i*35,0,1,212,'lead',2) for i in range(20)]; b.rect(50,200,700,12,'dwood',3.6); b.rect(50,200,700,1,'dgold',5.4)
    for i,q in enumerate(((190,390,46),(620,350,52),(420,430,30),(330,300,22))): blot(b,*q,i+31)
    def clock(l): # 十一時 五十九分（秒針だけ ゲームが 描く）
        l.ell(400,88,70,70,'dred',2.4); l.ell(398,86,67,67,'dred',5); l.ell(400,88,60,60,'pap',5.8); [l.rect(400+np.sin(i/12*TAU)*49-(2 if i%3==0 else 1),88-np.cos(i/12*TAU)*49-(2 if i%3==0 else 1),5 if i%3==0 else 3,5 if i%3==0 else 3,'ink',1.4) for i in range(12)]; l.line(400,88,400+np.sin(-.01)*28,88-28,'ink',1,6); q=59/60*TAU; l.line(400,88,400+np.sin(q)*46,88-np.cos(q)*46,'ink',1,4); l.rect(394,154,12,46,'dred',3.4)
    r.obj(208,clock)
    r.obj(209,lambda l:(shelfwall(l,64,300,206,150,61),shelfwall(l,504,738,206,150,62)),wall=(0,0,W,214))
    def desk(l):
        l.rect(290,232,220,24,'dwood',5,-.4); l.rect(290,232,220,2,'dwood',7); l.rect(290,254,220,30,'dwood',3,-.6); l.rect(290,254,220,2,'dgold',5); [l.rect(q,260,52,18,'dwood',4) or l.rect(q+22,267,8,3,'dgold',6) for q in(300,374,448)]
        for i in range(5): l.poly([(352+i*9,240-i),(388+i*9,236-i),(394+i*9,248-i),(357+i*9,252-i)],'pap',5+i*.4)
        [l.line(395+k*6,240,398+k*6,246,'pline',4) for k in range(5)]
        pile(l,312,238,38,54,3); pile(l,484,238,42,70,4); well(l,452,246,'lead') if 0 else (l.ell(446,240,9,4,'lead',3),l.rect(438,230,17,10,'lead',3),l.ell(446,230,8,3,'ink',.8),l.line(448,230,462,206,'gold',6,2))
    r.obj(284,desk,sh=(400,287,112,7),wall=(288,240,224,46)); r.obj(286,lambda l:lampd(l,340,250,1,78,'#ffd8a0')); r.light(368,196,130,'#ffd8a0',1.)
    for x,y,w,h in((96,300,66,130),(158,276,56,90),(706,300,70,140),(640,276,56,80),(84,420,60,80),(716,424,64,86)): r.obj(y,lambda l,x=x,y=y,w=w,h=h:pile(l,x,y,w,h,7)); r.w_(x-w/2,y-16,w,18)
    for i,(x,y) in enumerate(((236,330),(262,352),(560,320),(540,380),(300,430),(590,420),(210,300))): r.obj(y,lambda l,x=x,y=y,i=i:ball(l,x,y,1.1,i))
    r.light(400,90,120,'#ff9a90',.7); r.light(400,360,190,'#e8dcff',.6); walls(r,m); return r
# ---------------------------------------------------------------- 第3章：伝声管の 通路 → 放送室
def horn(l,x,by,f=1,h=110):   # 船の スピーカー
    l.rect(x-2,by-h,5,h,'hull',4); l.rect(x-2,by-h,1,h,'hull',6.6); l.rect(x-8,by-4,17,5,'hull',3); y=by-h+4; l.poly([(x,y-6),(x,y+6),(x+f*24,y+18),(x+f*24,y-18)],'brass',4.4,0,-1); l.ell(x+f*24,y,6,18,'brass',6); l.ell(x+f*25,y,4,14,'ink',1.4); l.rect(x-6,y-7,12,14,'hull',4.4)
def poster(l,x,y,seed=0):   # 迷子の はり紙
    l.rect(x,y,30,38,'pap',5.6); l.rect(x,y,30,8,'dred',4.4); l.ell(x+15,y+17,6,6,'pap',3.4); l.poly([(x+7,y+30),(x+15,y+22),(x+23,y+30)],'pap',3.4); l.rect(x+5,y+32,20,1,'ink',2); l.rect(x+7,y+35,16,1,'ink',2); l.rect(x+13,y-2,4,4,'gold',6)
def oku3():
    r=Room('oku3',OW,OH); b=r.b; m=deck(b,[(240,150),(400,150),(400,420),(460,440),(460,560),(400,580),(400,840),(460,860),(460,980),(400,1000),(400,1170),(240,1170),(240,1000),(180,980),(180,860),(240,840),(240,580),(180,560),(180,440),(240,420)],37,30,3.2,'rust',11,'iron'); b.rect(294,150,52,1020,'dred',3.6,0,.4,3); b.rect(294,150,2,1020,'gold',5); b.rect(344,150,2,1020,'gold',4.4)
    def pp(l):
        for x,c in((150,'rust'),(120,'brass'),(490,'rust'),(522,'brass')): pipe(l,[(x,60),(x,400),(x+(12 if x<320 else -12),420),(x+(12 if x<320 else -12),820),(x,840),(x,1160)],c,13 if c=='rust' else 8)
        [gauge(l,x,y,12,2.6+y*.01) for x,y in((150,300),(490,300),(162,700),(478,700),(150,1000),(490,1000))]
    r.obj(151,pp)
    for i,(x,y,f) in enumerate(((210,470,1),(430,470,-1),(210,890,1),(430,890,-1))): r.obj(y,lambda l,x=x,y=y,f=f:horn(l,x,y,f)); r.w_(x-9,y-8,18,10); r.light(x+f*20,y-100,90,'#ff8a70',.8)
    for x,y in((252,300),(388,300),(252,700),(388,700),(252,1080),(388,1080)): r.obj(y,lambda l,x=x,y=y:slan(l,x,y,50,'#ff9a80')); r.w_(x-6,y-6,12,8); r.light(x+10,y-46,90,'#ff9a80',.75)
    r.obj(153,lambda l:[poster(l,x,y) for x,y in((196,60),(410,60),(236,84),(372,84))]); walls(r,m); return r
def ura3():   # 放送室
    W,H=800,500; r=Room('ura3',W,H); b=r.b; m=deck(b,[(50,214),(750,214),(780,250),(780,410),(710,460),(90,460),(20,410),(20,250)],39,34,3.8,'dwood',11); b.ell(400,366,170,66,'dred',4.2); b.ell(400,366,165,63,'dred',3.2); b.ell(400,366,150,56,'gold',4.6); b.ell(400,366,147,54,'dred',3.4)
    def wall(l):
        cabin(l,40,214,720,206,'hull',3.2,(),(),0); l.rect(296,30,208,120,'brass',4.4); l.rect(296,30,208,2,'brass',7); l.rect(304,38,192,104,'osea',1.8,2); [l.rect(q,38,4,104,'brass',4) for q in(366,430)]; R=rnd(4); [l.rect(304+int(R.integers(2,186)),96+int(R.integers(0,42)),int(R.integers(6,20)),1,'osea',4.4) for _ in range(30)]; l.ell(452,62,11,11,'gold',6.6); l.ell(457,59,9,9,'osea',1.8)
        for s in(0,1):
            for j in range(2):
                for i in range(2): x=(76+i*88) if not s else (560+i*88); y=22+j*94; l.rect(x,y,80,86,'ink',2.6,-.4); l.rect(x,y,80,2,'hull',6); l.rect(x,y,2,86,'hull',5); l.ell(x+40,y+48,30,30,'hull',2.4); l.ell(x+40,y+48,27,27,'ink',3.6); l.ell(x+40,y+48,18,18,'hull',3.4); l.ell(x+40,y+48,8,8,'brass',5.4,1); l.ell(x+14,y+12,6,6,'hull',4); l.rect(x+48,y+9,22,6,'red',4.6)
        l.rect(352,6,96,20,'ink',1.4); l.rect(352,6,96,1,'red',6); l.text(368,8,'放送中','red',6.6,16); l.glow(352,6,96,20,'#ff5a4a',.8)
    r.obj(214,wall,wall=(0,0,W,216)); r.light(400,20,110,'#ff6a5a',.9)
    def desk(l):
        l.poly([(270,240),(530,240),(548,262),(252,262)],'hull',4.8); l.rect(252,262,296,26,'hull',2.8,-.6); l.rect(252,262,296,2,'brass',6)
        [l.rect(278+i*13,247,4,10,'ink',2) or l.rect(277+i*13,248+(i*5)%7,6,4,('red','gold','teal')[i%3],6) for i in range(7)]
        for x in(446,496): l.ell(x,250,19,8,'metal',4); l.ell(x,250,15,6,'ink',2.4); l.ell(x,250,4,2,'metal',6.6)
        l.rect(397,228,6,24,'metal',4); l.ell(400,222,11,13,'metal',5.4,1); [l.rect(391,216+k*4,18,1,'ink',2.6) for k in range(4)]; l.rect(388,250,24,4,'brass',5.4); [l.ell(q,275,5,5,'brass',5) for q in(270,290,510,530)]; l.rect(320,268,160,14,'pap',5.4); [l.rect(326+k*30,272,22,2,'ink',2.4) for k in range(5)]; [l.rect(330+k*30,277,14,1,'ink',3) for k in range(5)]
    r.obj(288,desk,sh=(400,291,150,7),wall=(250,246,300,44)); r.light(400,226,100,'#ff8a70',.8)
    r.obj(300,lambda l:[(l.rect(q,276,58,24,'wood',4.4),l.rect(q,276,58,2,'wood',6.4),[ (l.ell(q+8+k*14,273,5,3.6,('red','pink','blue','gold')[k],5),l.rect(q+4+k*14,269,3,5,('red','pink','blue','gold')[k],4)) for k in range(4)]) for q in(96,646)],wall=(94,284,62,16)); r.w_(644,284,62,16)
    r.obj(215,lambda l:[poster(l,x,y) for x,y in((262,40),(262,92),(508,40),(508,92))])
    for x in(70,730): r.obj(420,lambda l,x=x:slan(l,x,420,70,'#ffb890'),wall=(x-8,410,16,10)); r.light(x+12,360,130,'#ffb890',.9)
    r.light(400,360,180,'#cfe0ff',.6); walls(r,m,10); return r
# ---------------------------------------------------------------- 第4章：十二枚の 文字盤の 道 → 第十三時室
TILE=[(320+int(np.sin(i*.9)*64),1090-i*74) for i in range(12)]
def oku4():
    r=Room('oku4',OW,OH); b=r.b; back(b,71) if 0 else None
    P=[]; m=np.zeros((OH,OW),bool); Y,X=np.mgrid[0:OH,0:OW]
    pts=[(320,1160)]+TILE+[(320,200)]
    for (x,y) in TILE: m|=(((X-x)/88.)**2+((Y-y)/48.)**2<1)
    m|=(X>250)&(X<390)&(Y>1110)&(Y<1172); m|=(X>240)&(X<400)&(Y>150)&(Y<262)
    for k in range(26,0,-1): s=np.zeros_like(m); s[k:]=m[:-k]; s&=~m; b.put(0,0,s,'slate' if k>4 else 'cog',np.full(m.shape,3.2-k*.06 if k>4 else 4.8))
    b.put(0,0,m,'slate',3.4+noise(OW,OH,30,5)*1.2); 
    for i,(x,y) in enumerate(TILE[::1]):
        b.ell(x,y,84,45,'cog',4); b.ell(x-1,y-1,82,43,'cog',6); b.ell(x,y,78,41,'clockf',4.2)
        for k in range(12): q=k/12*TAU; b.rect(x+np.sin(q)*66-1,y-np.cos(q)*34-1,3,2,'ink',2)
        t=['1','2','3','4','5','6','7','8','9','10','11','12'][i]; num(b,x,y,t,'ink',2,4)
    b.rect(252,152,136,108,'violet',2.4,0,.4); b.rect(252,152,136,2,'cog',6); num(b,320,206,'13','dred',5.6,7)
    for i,(x,y,q,hh,mm) in enumerate(((110,300,46,4,59),(530,380,56,4,59),(90,560,60,4,59),(560,650,44,4,59),(100,800,52,4,59),(550,900,58,4,59),(110,1050,42,4,59),(540,1120,36,4,59),(500,200,34,4,59),(150,160,28,4,59))): r.obj(152+i*.1,lambda l,x=x,y=y,q=q,hh=hh,mm=mm:(l.rect(x-2,max(0,y-q-60),4,60,'cog',3.6),face(l,x,y,q,hh,mm))); r.light(x,y,q*2,'#ffb890',.7)
    walls(r,m); return r
def fusen(b,x,y,s,n,dens=9):   # 「あとで」の 付せん
    R=rnd(n)
    for _ in range(dens): X,Y=x+int(R.integers(0,s[0])),y+int(R.integers(0,s[1])); c=('gold','pink','teal','blue')[int(R.integers(0,4))]; b.rect(X,Y,13,12,c,5.4,-.8); b.rect(X,Y,13,2,c,6.8); b.rect(X+2,Y+5,8,1,'ink',2.6); b.rect(X+2,Y+8,6,1,'ink',2.6)
def ura4():   # 第十三時室：床が 十三まで ある 文字盤
    W,H=800,500; r=Room('ura4',W,H); b=r.b; m=flr(b,[(50,214),(750,214),(785,260),(785,410),(700,466),(100,466),(15,410),(15,260)],73,30,3,'dusk' if 0 else 'slate','tile')
    b.rect(50,0,700,216,'violet',1.8,-.6,.3); [b.rect(50+i*50,0,1,216,'violet',3.4) for i in range(15)]; b.rect(50,204,700,12,'cog',3.8); b.rect(50,204,700,1,'cog',6.4)
    fusen(b,60,10,(180,170),3,74); fusen(b,548,10,(180,170),4,74); fusen(b,244,150,(300,40),5,26)
    b.ell(400,350,262,96,'cog',3.6); b.ell(399,349,258,94,'cog',6); b.ell(400,350,250,90,'clockf',3.4)
    for i in range(1,14): q=i/13*TAU; t=str(i); x,y=400+np.sin(q)*212,(352 if i!=13 else 360)-np.cos(q)*72; num(b,x,y,t,'ink' if i!=13 else 'dred',2 if i!=13 else 5,3 if i!=13 else 5)
    b.ell(400,350,12,5,'dred',5)
    def bigc(l):
        l.ell(400,82,74,74,'cog',3.4); l.ell(398,80,71,71,'cog',6.2); l.ell(400,82,63,63,'clockf',5.6); [l.rect(400+np.sin(i/13*TAU)*52-2,82-np.cos(i/13*TAU)*52-2,4,4,'dred' if i==0 else 'ink',5 if i==0 else 2) for i in range(13)]; l.ell(400,82,4,4,'dred',5)
    r.obj(214,bigc,wall=(0,0,W,216)); r.light(400,82,130,'#d0a0ff',.9)
    for x,k in((100,0),(700,1)): r.obj(270,lambda l,x=x,k=k:(l.rect(x-22,120,44,150,'dwood',3.4,-.5),l.rect(x-22,120,44,2,'dwood',6),l.rect(x-22,120,2,150,'dwood',5.4),l.poly([(x-26,120),(x,100),(x+26,120)],'dwood',4.4),face(l,x,146,15,4,59),l.rect(x-13,168,26,84,'ink',1.8),l.line(x,170,x+(5 if k else -5),226,'cog',6,2),l.ell(x+(5 if k else -5),230,8,8,'cog',5.6,1)),sh=(x+4,271,28,6),wall=(x-24,252,48,20)); r.light(x,150,90,'#ffc890',.8)
    def tea(l,q=74,z=38): l.ell(622+q,300+z,40,15,'dwood',5); l.rect(618+q,300+z,8,30,'dwood',3); l.ell(622+q,331+z,17,5,'dwood',4); [ (l.ell(x+q,297+z,7,3,'white',6),l.rect(x-5+q,291+z,10,7,'white',5.6),l.ell(x+q,291+z,5,2,'red',4)) for x in(604,640)]; l.rect(615+q,282+z,14,13,'teal',5,-.8); l.line(629+q,288+z,635+q,283+z,'teal',5,2); l.ell(622+q,281+z,5,2,'teal',6.6)
    r.obj(372,tea,sh=(698,372,34,6),wall=(660,344,74,26))
    for x in(60,740): r.obj(424,lambda l,x=x:sandg(l,x,424,60,'violet'),sh=(x+2,425,18,4),wall=(x-18,410,36,14))
    r.light(400,340,200,'#e8c8ff',.6); walls(r,m,10); return r
# ---------------------------------------------------------------- 第5章：通路 → アンコールの 舞台
def oku5():
    r=Room('oku5',OW,OH); b=r.b; m=flr5(b,[(60,150),(580,150),(580,1170),(60,1170)],'hall',3,51,26,'tile'); b.rect(278,150,84,1020,'velv',3.8,0,.3,2); b.rect(278,150,2,1020,'cog',5.4); b.rect(360,150,2,1020,'cog',4.6)
    for j,by in enumerate(range(270,1130,86)): row(r,by,[84+i*32 for i in range(5)],20+j); row(r,by,[400+i*32 for i in range(5)],50+j)
    for y in range(230,1160,172): [ (r.obj(y,lambda l,x=x,y=y:(l.rect(x-4,y-14,8,14,'cog',4),l.ell(x,y-16,5,4,'gold',6.6),l.glow(x-5,y-20,10,9,'#ffd890'))),r.light(x,y-14,60,'#ffd890',.8)) for x in(270,370)]
    r.obj(151,lambda l:(drape(l,40,152,200,150,'velv',3),drape(l,400,152,200,150,'velv',8),swag(l,40,4,560,7),l.rect(240,20,160,132,'ink',1.4)),wall=(0,0,250,154)); r.w_(390,0,250,154); r.light(320,140,150,'#ffe8b0',.9); walls(r,m,10); return r
def boq(l,x,by,c='red',seed=0,dry=0):   # 花たば（枯れた物は 茶色）
    l.poly([(x-3,by),(x+4,by),(x+13,by-20),(x-12,by-20)],'pap',5.4 if not dry else 3.8); l.rect(x-4,by-8,9,3,'red' if not dry else 'dwood',5); [l.ell(x+dx,by-22+dy,5,4.6,c if not dry else 'dwood',4.6+k%2,1) for k,(dx,dy) in enumerate(((-9,0),(0,-3),(9,0),(-4,-7),(5,-7)))]
def ura5():   # アンコールの 舞台
    W,H=800,520; r=Room('ura5',W,H); b=r.b; m=flr5(b,[(50,216),(750,216),(790,270),(790,392),(400,470),(10,392),(10,270)],'stage',4.4,53,40,'plank'); b.ell(400,338,210,74,'gold',6); b.ell(400,338,205,71,'stage',6.2); b.ell(400,338,120,42,'gold',5.4); b.ell(400,338,117,40,'stage',6)
    r.obj(214,lambda l:(l.rect(40,0,720,216,'ink',1.2),drape(l,230,216,340,206,'velv',5),drape(l,20,216,150,216,'velv',2),drape(l,630,216,150,216,'velv',9),swag(l,16,8,768,7),l.rect(290,40,220,44,'ink',2),l.rect(290,40,220,2,'cog',6.8),l.rect(290,82,220,2,'cog',5),l.text(335,42,'アンコール','gold',6.8,26),l.glow(290,40,220,44,'#ffe08a',.6)),wall=(0,0,W,218)); r.light(400,62,140,'#ffe08a',.9)
    for i,(x,y,c) in enumerate(((120,300,'red'),(150,316,'pink'),(96,330,'gold'),(176,300,'white'),(136,344,'violet'),(660,300,'pink'),(690,318,'red'),(640,322,'gold'),(712,300,'violet'),(676,344,'white'))): r.obj(y,lambda l,x=x,y=y,c=c,i=i:boq(l,x,y,c,i,i%5!=1)); 
    r.w_(84,286,104,58); r.w_(626,286,98,58)
    for x in(70,730): r.obj(268,lambda l,x=x:tlamp(l,x,268,90),sh=(x+4,269,12,4),wall=(x-8,259,16,10)); r.light(x,174,130,'#ffd890',.9)
    r.obj(500,lambda l:[l.rect(60+i*62,488,40,10,'ink',2) or l.ell(80+i*62,488,20,7,'gold',6.4) or l.glow(62+i*62,482,36,8,'#fff0c0') for i in range(11) if i not in(5,)]) if 0 else None
    r.light(400,330,220,'#fff0c8',1.); walls(r,m,10); return r
ALL=dict(oku1=oku1,secret=secret,oku2=oku2,ura2=ura2,oku3=oku3,ura3=ura3,oku4=oku4,ura4=ura4,oku5=oku5,ura5=ura5)
