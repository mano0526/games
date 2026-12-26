import town
# 家と 学校の 中
from town import *
def shell(n,W,H,wy,wall,fl,skirt='dwood',pw=11,lv=4.2):   # wy＝かべの 下の y
    r=Room(n,W,H); b=r.b; b.rect(0,0,W,H,'dark',.6); b.rect(16,0,W-32,wy,wall,lv,-.5,.4,3); b.plank(16,wy,W-32,H-wy-14,fl,pw,4,True,.6,5,64); b.rect(16,wy-9,W-32,9,skirt,3.4); b.rect(16,wy-9,W-32,1,skirt,5.4); b.add(16,wy,W-32,12,np.linspace(-2,0,12)[:,None]); b.rect(16,0,W-32,5,skirt,2.6); b.add(16,5,W-32,10,np.linspace(-1.6,0,10)[:,None])
    b.rect(8,0,8,H-6,skirt,2.2); b.rect(W-16,0,8,H-6,skirt,1.8); b.rect(8,H-14,W-16,8,skirt,2.6); b.rect(8,H-14,W-16,1,skirt,4.6); r.w_(0,0,W,wy+3); r.w_(0,0,18,H); r.w_(W-18,0,18,H); r.w_(0,H-15,W,15); return r
def box(l,x,by,w,h,d,rp,lv=4,pl=0):   # 箱（上の 面の 奥行き d、前の 面の 高さ h）
    (l.plank(x,by-h-d,w,d,rp,6,lv+1,True,.4,int(x)) if pl else l.rect(x,by-h-d,w,d,rp,lv+1.2,.5,.3)); l.rect(x,by-h,w,h,rp,lv-.6,-.8,.3); l.rect(x,by-h,w,1,rp,lv+2.4); l.rect(x,by-h+1,w,1,rp,lv-1.8); l.rect(x,by-1,w,1,rp,lv-2.4); l.rect(x,by-h-d,1,h+d,rp,lv+1.4); l.rect(x+w-1,by-h-d,1,h+d,rp,lv-1.6)
def win(b,x,y,w,h,fr='dwood',cur=None,view=1):
    b.rect(x-4,y-4,w+8,h+8,fr,3.2); b.rect(x-4,y-4,w+8,1,fr,5.4); sky=Lay(w,h); sunset(sky,w,h,x+3); b.put(x,y,np.ones((h,w),bool),'blue' if town.NIGHT else 'sky',sky.l if town.NIGHT else np.minimum(7,sky.l+1.2)); b.put(x,y,sky.r==RAMP['blue'],'blue',sky.l+(0 if town.NIGHT else 1)); b.put(x,y,sky.r==RAMP['rgreen'],'rgreen',sky.l+.6); town.NIGHT and b.put(x,y,sky.r==RAMP['white'],'white',sky.l)
    b.glow(x,y,w,h,'#8fa8ff' if town.NIGHT else '#ffd09a',.16 if town.NIGHT else .9); 
    for i in range(1,max(2,round(w/30))): b.rect(x+i*w/max(2,round(w/30))-1,y,3,h,fr,4)
    b.rect(x,y+h/2-1,w,2,fr,3.6); b.rect(x-6,y+h+3,w+12,4,fr,5.2); b.rect(x-6,y+h+7,w+12,2,fr,2)
    if cur:
        for sx,f in((x-6,1),(x+w+5,-1)):
            for i in range(int(w*.24)+4): b.rect(sx+f*i,y-6,1,h+16-(i%5==0),cur,4.6-(i%4)*.9+(i%4==0)*.8)
        b.rect(x-10,y-9,w+20,3,'gold',4.6)
def sunpatch(b,x,y,w,h,sk=26,n=2,d=1.7):   # 床に おちる 夕日
    for i in range(n): x0=x+i*(w/n); b.shadow([(x0,y),(x0+w/n-5,y),(x0+w/n-5+sk,y+h),(x0+sk,y+h)],d)
def rug(b,x,y,w,h,rp,rp2):
    b.rect(x,y,w,h,rp,4,0,.8); b.rect(x,y,w,1,rp,5.4); b.rect(x+4,y+4,w-8,h-8,rp2,4.6,0,.5); b.rect(x+7,y+7,w-14,h-14,rp,4.2,0,.8); [b.poly([(x+w*(i+.5)/n-7,y+h/2),(x+w*(i+.5)/n,y+h/2-h*.2),(x+w*(i+.5)/n+7,y+h/2),(x+w*(i+.5)/n,y+h/2+h*.2)],rp2,5) or b.ell(x+w*(i+.5)/n,y+h/2,2,2,'gold',6) for n in [int(w/30)] for i in range(n)]; [b.rect(x+i,y+h,1,2,rp2,5) for i in range(0,w,3)]; b.rect(x,y+h+2,w,2,'ink',1.4) if 0 else None
def frame(b,x,y,w,h,rp='gold',inn='paper'): b.rect(x-2,y-2,w+4,h+4,rp,3.4); b.rect(x-2,y-2,w+4,1,rp,6); b.rect(x,y,w,h,inn,5); b.add(x-1,y+h+2,w+4,3,-1.2)
def books(l,x,y,w,n=0,seed=0):
    R=rnd(seed+int(x)); xx=x
    while xx<x+w-2: ww=int(R.integers(3,6)); hh=int(R.integers(9,14)); c=('red','blue','teal','gold','cream','pink','rgreen')[R.integers(0,7)]; l.rect(xx,y-hh,ww,hh,c,4); l.rect(xx,y-hh,1,hh,c,5.6); l.rect(xx,y-hh+3,ww,1,'cream',5); xx+=ww
def naru_room():
    r=shell('naru',640,360,122,'blue','floor',lv=5); b=r.b
    for i in range(16,624,22): b.rect(i,5,1,108,'blue',4.2)
    win(b,250,28,110,58,'white','cream'); sunpatch(b,250,132,120,70,44,2,1.3); frame(b,60,34,34,26,'wood'); b.poly([(64,56),(74,42),(82,50),(90,56)],'teal',4); b.ell(84,42,3,3,'gold',6); frame(b,112,42,22,30,'dwood','red'); b.ell(123,57,7,7,'gold',5); b.rect(500,30,64,40,'dwood',3.6); b.rect(503,33,58,34,'wood',5); [b.rect(507+i*14,38+(i%2)*6,11,14,('paper','pink','teal','gold')[i],5.4) for i in range(4)]
    rug(b,220,206,190,72,'teal','cream')
    # ベッド
    def bed(l): box(l,40,226,96,22,62,'wood',3.6); l.rect(36,120,104,28,'wood',4); l.rect(36,120,104,2,'wood',6); l.rect(44,146,88,58,'white',5.4,0,.5); l.rect(50,148,40,18,'white',6.6); l.rect(50,165,40,1,'white',3.4); l.rect(42,170,92,42,'blue',4,-1,.6); l.rect(42,170,92,6,'white',6); l.rect(42,176,92,1,'blue',2); [l.line(48+i*18,180,44+i*18,210,'blue',5) for i in range(5)]
    r.obj(226,bed,sh=(92,228,60,6),wall=(36,146,104,80))
    # 机（窓の 下）
    def desk(l): box(l,250,162,110,28,18,'wood',4,1); l.rect(254,140,30,20,'dwood',2); l.rect(256,142,26,8,'wood',4.4); l.rect(256,151,26,8,'wood',4.2); [l.rect(268,q,4,2,'gold',6) for q in(145,154)]; l.rect(290,136,64,26,'dark',1.6); books(l,300,128,40,0,3); l.rect(262,112,3,16,'metal',4); l.poly([(254,104),(272,104),(276,113),(250,113)],'red',4.4); l.rect(256,126,14,3,'metal',3); l.rect(276,124,16,8,'paper',5.6); l.rect(278,126,10,1,'ink',3)
    r.obj(162,desk,sh=(306,164,62,5),wall=(250,120,110,42)); r.light(262,118,70,'#ffd28a',.8)
    r.obj(182,lambda l:(l.rect(306,150,22,6,'red',4.6),l.rect(306,150,22,1,'red',6),[l.rect(x,156,2,24,'metal',3) for x in(307,325)],l.rect(308,166,18,2,'metal',2)),wall=(304,170,26,12))
    # 布を かけた 電子ピアノ
    def pia(l): box(l,420,170,120,34,20,'dwood',3); l.poly([(414,114),(546,114),(550,150),(536,156),(520,151),(500,158),(476,152),(452,159),(432,152),(412,157)],'cloth',4.2,.7,-1); [l.line(420+i*18,118,424+i*18,150,'cloth',2.6) for i in range(8)]; l.rect(414,114,132,2,'cloth',6); l.rect(470,104,26,11,'paper',5); l.rect(472,107,18,1,'ink',4); l.rect(472,110,14,1,'ink',4)
    r.obj(170,pia,sh=(480,172,68,5),wall=(414,120,134,50))
    def shelf(l): box(l,558,190,56,78,14,'wood',3.8); [ (l.rect(562,116+i*24,48,20,'dark',2),books(l,563,136+i*24,46,0,i)) for i in range(3)]
    r.obj(190,shelf,sh=(588,192,32,5),wall=(556,120,62,70)); r.obj(330,lambda l:(box(l,30,330,40,22,12,'gold',4),l.ell(46,300,9,8,'red',4,1),l.ell(60,303,6,6,'teal',4,1)),wall=(28,302,44,28)); r.obj(320,lambda l:pot(l,600,320,1.6,None,9),wall=(588,304,24,16))
    b.rect(290,340,60,6,'rgreen',4); return r
def living():
    r=shell('home',720,380,128,'cream','floor',lv=5.2); b=r.b; b.plank(16,84,688,36,'wood',9,4,False,.5,3,99); b.rect(16,82,688,3,'wood',5.6); b.add(16,85,688,3,-1.4)
    win(b,300,26,130,50,'wood','teal'); sunpatch(b,300,138,140,90,54,2,1.3)
    # 台所
    def kit(l):
        box(l,36,176,200,40,22,'white',4.4); [ (l.rect(42+i*48,142,42,30,'teal',4.4),l.rect(42+i*48,142,42,1,'teal',6),l.rect(78+i*48,152,2,8,'metal',6)) for i in range(4)]; l.rect(50,118,44,14,'metal',4); l.rect(54,120,36,9,'metal',2.4); l.rect(70,106,3,14,'metal',5.6); l.rect(70,106,12,3,'metal',5.6); l.rect(150,118,54,14,'dark',3); [l.ell(164+i*26,125,8,4,'metal',2.6) for i in range(2)]; l.ell(164,116,13,6,'red',4); l.rect(151,106,26,11,'red',4,0); l.rect(151,106,3,11,'red',6); l.ell(164,106,13,4,'red',5.6); l.ell(164,103,3,2,'gold',6); l.rect(104,120,24,8,'wood',6); l.ell(112,119,5,3,'red',5); l.ell(121,121,4,3,'leaf',5)
    r.obj(176,kit,sh=(136,178,104,5),wall=(34,128,204,48)); b.rect(40,20,190,36,'white',5); [ (b.rect(44+i*46,24,42,28,'teal',4.6),b.rect(44+i*46,24,42,1,'teal',6.2),b.rect(80+i*46,34,2,8,'metal',6)) for i in range(4)]; b.rect(40,56,190,3,'white',2.6); b.add(40,59,190,8,-1.2)
    def fridge(l): box(l,246,178,42,86,12,'white',4.8); l.rect(246,118,42,1,'white',2); l.rect(280,98,3,14,'metal',4); l.rect(280,126,3,20,'metal',4); [l.rect(*q,5) for q in((254,100,8,9,'gold'),(266,104,9,7,'pink'),(256,130,12,14,'paper'))]
    r.obj(178,fridge,sh=(268,180,26,5),wall=(244,130,48,48))
    # 食卓と いす 4つ
    def ch(x,y,back): return lambda l:(l.rect(x,y-20,24,8,'wood',5.2),l.rect(x,y-12,24,3,'wood',3),[l.rect(x+q,y-12,3,12,'wood',3) for q in(0,21)],*( [l.rect(x,y-42,24,24,'wood',4.2),l.rect(x,y-42,24,2,'wood',6.2),l.rect(x+5,y-36,3,16,'wood',2.4),l.rect(x+16,y-36,3,16,'wood',2.4)] if back else [l.rect(x,y-34,24,22,'wood',4.6),l.rect(x,y-34,24,2,'wood',6.4)]))
    for i,(x,y,k) in enumerate(((352,226,1),(420,226,1),(352,292,0),(420,292,0))): r.obj(y,ch(x,y,k),sh=(x+12,y+1,17,4),wall=(x-1,y-12,26,12))
    def tab(l): box(l,330,274,136,26,40,'wood',4.6,1); l.rect(336,254,124,20,'dark',1.4); [l.rect(q,250,6,24,'wood',3.4) for q in(334,456)]; l.rect(372,208,52,40,'cloth',5,0,.5); l.ell(398,214,8,4,'white',6); l.rect(393,204,10,10,'teal',4.6); [l.ell(*q,'sakura',6) for q in((394,200,3,3),(400,198,3,3),(403,202,3,3))]
    r.obj(274,tab,sh=(398,276,76,7),wall=(328,222,140,52))
    # 背くらべの 柱
    b.rect(520,5,22,123,'dwood',3.8); b.rect(520,5,3,123,'dwood',5.6); b.rect(539,5,3,123,'dwood',2); [b.rect(526,118-i*11,9,1,'paper',6) for i in range(5)]; [b.rect(536,113-i*12,4,1,'dwood',6.4) for i in range(6)]
    def tv(l): box(l,560,170,96,24,16,'dwood',3.4); l.rect(572,84,72,46,'dark',2.2); l.rect(576,88,64,37,'blue',2.4,2); l.rect(572,84,72,1,'metal',5); l.rect(596,130,24,4,'dark',3); [l.line(582+i*18,90,576+i*18,124,'blue',4) for i in range(3)]; l.rect(566,150,40,14,'dark',1.4); l.rect(612,150,38,14,'wood',4)
    r.obj(170,tv,sh=(608,172,54,5),wall=(558,128,100,42)); rug(b,556,214,120,84,'red','cream')
    def sofa(l): box(l,556,344,124,20,18,'rgreen',4.4); l.rect(550,296,10,48,'rgreen',4); l.rect(676,296,10,48,'rgreen',3); l.rect(560,306,56,18,'rgreen',5.4,0,.4); l.rect(618,306,56,18,'rgreen',5.2,0,.4); l.rect(566,300,22,16,'gold',4.8); l.rect(566,300,22,1,'gold',6.4)
    r.obj(344,sofa,sh=(618,346,70,5),wall=(550,318,136,26)); frame(b,610,24,40,30,'wood'); b.ell(622,40,5,6,'sakura',5); b.ell(638,38,5,7,'cloth',4); b.rect(460,30,32,36,'paper',6); b.rect(460,30,32,8,'red',4.4); [b.rect(463+(i%6)*5,42+i//6*5,3,2,'ink',4) for i in range(24)]; b.rect(680,40,22,88,'wood',2.4)
    b.rect(330,360,70,6,'rgreen',4); door(b,36,68,0,0) if 0 else None
    # 階段（ナルの 部屋へ）
    for i in range(7): b.rect(660,124-i*13,44,13,'wood',5.2-i*.35); b.rect(660,135-i*13,44,2,'wood',2)
    r.wall[0]=[0,0,662,131]; r.w_(704,0,16,131); r.w_(662,0,42,112); r.light(398,160,130,'#ffcf8a',.6); return r
def hall():
    r=shell('hall',1240,330,150,'plaster','dwood',lv=4.2); b=r.b; b.plank(16,104,1208,38,'dwood',10,3.6,False,.6,4,99); b.rect(16,101,1208,4,'dwood',5); b.add(16,105,1208,4,-1.4)
    for i in range(6): x=60+i*180; win(b,x,24,96,68,'dwood'); sunpatch(b,x+6,158,96,130,84,3,2.0)
    for i in range(5): x=176+i*180; b.rect(x+10,22,24,30,'paper',5); [b.rect(x+13,27+j*5,18-j%3*4,1,'ink',4) for j in range(4)]
    b.rect(1080,40,74,110,'dwood',2); [ (b.rect(1084+i*34,44,32,104,'wood',3.4,0,.4),b.rect(1087+i*34,50,26,40,'glass',2.6),b.rect(1100+i*34,50,1,40,'dwood',3)) for i in range(2)]; b.rect(1114,100,2,9,'gold',6); b.rect(1120,100,2,9,'gold',6); b.rect(1092,24,50,14,'white',5.6); b.text(1097,24,'音楽室','ink',1.4,13)
    for i in range(2): x=1166; 
    def lock(x,n): return lambda l:[(l.rect(x+i*22,110,22,52,('teal','teal','blue')[i%3],3.8,-.6,.5),l.rect(x+i*22,110,1,52,'metal',5),l.rect(x+i*22+4,116,14,1,'dark',2),l.rect(x+i*22+4,119,14,1,'dark',2),l.rect(x+i*22+17,134,2,6,'metal',6)) for i in range(n)]
    r.obj(162,lock(334,4),sh=(378,164,48,4),wall=(332,146,92,17)); r.obj(162,lock(880,5),sh=(935,164,58,4),wall=(878,146,114,17))
    r.obj(170,lambda l:(box(l,700,170,46,30,10,'wood',3.6),l.rect(716,112,14,20,'gold',5),l.ell(723,114,9,8,'gold',5,1),l.rect(704,148,38,3,'wood',5.6)),sh=(724,172,28,4),wall=(698,150,50,20)); r.obj(292,lambda l:(l.rect(520,240,4,52,'wood',4),l.poly([(512,280),(532,280),(536,294),(508,294)],'gold',4)),wall=(508,284,28,8)); r.obj(296,lambda l:(l.poly([(544,270),(566,270),(563,294),(547,294)],'metal',4),l.ell(555,270,11,4,'blue',4)),wall=(544,280,22,14))
    # 古い 学校：はがれた 板、ほこり
    R=rnd(5)
    for i in range(9): b.rect(R.integers(30,1200),R.integers(170,300),R.integers(10,26),6,'dark',2.4,0,.6)
    b.rect(16,200,10,80,'rgreen',3); r.wall[0]=[0,0,1090,153]; r.w_(1150,0,90,153); r.w_(1090,0,60,142); return r
def music():
    r=shell('music',680,400,134,'plaster','dwood',lv=4.0); b=r.b; b.plank(16,96,648,30,'dwood',10,3.4,False,.6,8,99); b.rect(16,93,648,4,'dwood',5)
    b.rect(210,22,220,66,'dwood',3); b.rect(215,27,210,56,'rgreen',2.6,0,.9); 
    for k in(0,1):
        for i in range(5): b.rect(226,34+k*24+i*4,188,1,'white',4.4)
    for i,p in enumerate((3,5,0,-1,1,2,4)): b.ell(246+i*24,52-p*2+4,3,2.4,'white',6); b.rect(248+i*24,42-p*2+3,1,12,'white',6)
    b.rect(214,84,212,4,'wood',5); [b.rect(300+i*12,82,7,2,('white','pink','gold')[i%3],6) for i in range(3)]
    for i in range(4): x=(34,84,134,446)[i]; frame(b,x,30,34,42,'gold','dwood'); b.ell(x+17,48,8,10,'cream',4.6); b.ell(x+17,41,11,7,('white','dwood','gold','metal')[i],5); b.rect(x+13,48,2,2,'ink',1); b.rect(x+19,48,2,2,'ink',1); b.rect(x+15,53,4,1,'red',3); b.rect(x+6,60,22,12,('red','blue','rgreen','dark')[i],4)
    win(b,506,20,120,62,'dwood','red'); b.shadow([(500,142),(624,142),(420,360),(270,360)],1.9); b.shadow([(520,142),(548,142),(340,360),(306,360)],-.5)
    def gp(l):   # とざされた グランドピアノ
        l.poly([(196,300),(196,214),(214,192),(300,176),(356,186),(392,214),(424,236),(424,268),(392,284),(300,296)],'ebony',3.2,.4,-1); l.poly([(196,270),(196,204),(214,182),(300,166),(356,176),(392,204),(424,226),(424,246),(392,262),(300,270)],'ebony',4.6,.5,-1.6); l.line(204,206,218,188,'ebony',7,2); l.line(218,188,300,172,'ebony',7,2); l.line(300,172,352,181,'ebony',6.4); l.line(352,181,420,230,'ebony',5.6); l.poly([(232,212),(262,188),(290,184),(240,250)],'ebony',6); l.rect(190,262,150,14,'ebony',4,0); l.rect(190,262,150,1,'ebony',7); l.rect(196,276,138,9,'dark',1.2); l.rect(188,285,154,8,'ebony',3); [l.rect(q,290,9,34,'ebony',3.6) for q in(200,322)]; l.rect(400,266,9,40,'ebony',3); [l.rect(q-1,322,11,4,'gold',5) for q in(200,322)]; l.rect(399,304,11,4,'gold',5); l.rect(240,272,50,4,'gold',5)
    r.obj(318,gp,sh=(306,316,130,16,-2.4),wall=(188,236,238,84)); r.obj(362,lambda l:(box(l,236,362,60,16,12,'ebony',4),l.rect(236,334,60,3,'red',4.6)),sh=(266,363,34,4),wall=(234,342,64,20))
    def chairs(x,y): return lambda l:(l.rect(x,y-40,26,18,'wood',4.4),l.rect(x,y-40,26,2,'wood',6.2),l.rect(x,y-20,26,6,'wood',5),[l.rect(x+q,y-16,3,16,'metal',3) for q in(0,23)])
    for i in range(6): x,y=(490+(i%3)*50,220+(i//3)*64); r.obj(y,chairs(x,y),sh=(x+13,y+1,17,3),wall=(x-2,y-10,30,10))
    def stand(x,y): return lambda l:(l.rect(x+9,y-46,2,44,'metal',4),l.poly([(x-2,y-60),(x+22,y-60),(x+20,y-44),(x,y-44)],'dark',3.6),l.rect(x+2,y-58,16,12,'paper',6),[l.rect(x+4,y-55+j*3,12,1,'ink',4) for j in range(3)],l.line(x+2,y,x+10,y-10,'metal',3),l.line(x+18,y,x+10,y-10,'metal',3))
    r.obj(226,stand(60,226),sh=(70,227,14,3),wall=(56,214,28,12)); r.obj(270,stand(116,270),sh=(126,271,14,3),wall=(112,258,28,12)); r.obj(176,lambda l:(l.ell(60,150,24,24,'red',4,.8),l.ell(60,150,17,17,'cream',5),l.rect(44,172,32,4,'metal',3)),sh=(60,177,26,4),wall=(36,150,50,26))
    b.rect(16,300,10,70,'rgreen',3); return r
def gate():   # 旧校舎の 前
    W,H=1000,500; r=Room('gate',W,H); b=r.b; sunset(b,W,190,9); G=286
    b.foliage(60,190,130,60,'leaf',4,240,2.6,(6,11)); b.foliage(930,186,130,64,'leaf',5,250,2.6,(6,11)); b.rect(0,214,W,80,'rgreen',2,0,1)
    b.grass(0,G-4,W,H-G+4,'grass',3.5,9,den=.045,fl=('gold',))
    x=210; w=580; b.roof(x-20,62,w+40,58,'rblue',11,8,3.2,3,24); b.rect(x-20,119,w+40,3,'rblue',1); b.plank(x,122,w,G-122,'dwood',9,3.8,True,.9,2,70); eave(b,x,122,w,14); b.rect(x,196,w,5,'dwood',5); b.rect(x,201,w,2,'dwood',1.4); b.brick(x,G-14,w,14,'stone',14,7,4)
    for j,y in((0,136),(1,214)):
        for i in range(8):
            xx=x+22+i*70
            if 3<=i<=4 and j==1: continue
            window(b,xx,y,44,42,'white',1 if(i+j)%5==2 and not town.NIGHT else 0,None,0,i+j*8); 
            if (i*7+j*3)%6==1: b.line(xx+4,y+4,xx+40,y+36,'wood',4,4); b.line(xx+40,y+6,xx+6,y+34,'wood',3.4,4)
    # 時計と 玄関
    b.poly([(x+236,122),(x+290,74),(x+344,122)],'dwood',4.2,.7); b.roof(x+228,66,124,12,'rblue',9,6,3.4,8,40); b.ell(x+290,104,17,17,'gold',4); b.ell(x+290,104,14,14,'white',6); b.line(x+290,104,x+290,112,'ink',1,2); b.line(x+290,104,x+290,94,'ink',1); [b.rect(int(x+290+np.sin(a)*12),int(104-np.cos(a)*12),1,2,'ink',1) for a in np.arange(12)*np.pi/6]
    b.roof(x+216,186,148,18,'rblue',10,6,3.8,6,10); b.rect(x+226,204,128,G-204,'dwood',2); eave(b,x+226,204,128,10)
    for i in range(2): b.plank(x+240+i*52,212,48,G-212,'wood',8,3.4,False,.6,i); b.rect(x+246+i*52,220,36,28,'glass',2.4); b.rect(x+263+i*52,220,2,28,'wood',3)
    b.rect(x+284,250,3,10,'gold',6); b.rect(x+293,250,3,10,'gold',6); b.rect(x+222,204,7,G-204,'dwood',4.6); b.rect(x+351,204,7,G-204,'dwood',3.4); b.rect(x+246,190,88,12,'wood',5); b.text(x+260,189,'旧音楽棟','ink',1.4,13)
    for i in range(3): b.rect(x+222-i*8,G+i*6,136+i*16,6,'stone',5.6-i*.3); b.rect(x+222-i*8,G+i*6+5,136+i*16,1,'stone',2)
    # 道
    Y,X=np.mgrid[0:H-G-18,0:W]; cx=500+np.sin(Y/60)*18; m=abs(X-cx)<(62+Y*.12+noise(W,H-G-18,18,3)*8); b.cobble(0,G+18,W,H-G-18,'road',13,4.8,.6,5,.66,m); b.shadow([(230,G),(790,G),(860,G+34),(300,G+34)],-1.1)
    R=rnd(4)
    for i in range(700): cx_,cy_=(170,350) if i%2 else (850,372); q=R.normal(0,1,2); xx,yy=int(cx_+q[0]*58),int(cy_+20+q[1]*26); (G+8<yy<H-3 and 0<xx<W-2 and (b.px(xx,yy,'ginkgo',5.8-R.random()*2.6),b.px(xx+1,yy,'ginkgo',4.4)))
    r.obj(362,lambda l:tree(l,170,362,1.7,'ginkgo',31,62),sh=(210,364,86,14,-1.4),wall=(156,346,30,16)); r.obj(384,lambda l:tree(l,850,384,1.8,'ginkgo',32,62),sh=(892,386,90,14,-1.4),wall=(836,368,30,16))
    r.obj(330,lambda l:pole(l,690,330,170,1),sh=(712,331,28,5,-1.2),wall=(684,320,12,10)); r.obj(318,lambda l:(l.rect(330,280,60,6,'stone',5),l.rect(336,286,48,30,'stone',3.4,0,.6),l.ell(360,268,14,16,'metal',4,1),l.rect(356,254,8,6,'metal',5)),sh=(362,319,36,5),wall=(328,300,64,18))
    for x0,x1 in((0,392),(612,W)): 
        r.obj(H-8,lambda l,x0=x0,x1=x1:(l.brick(x0,H-46,x1-x0,40,'stone',18,9,4.2,.9,1.6,x0),l.rect(x0-2,H-52,x1-x0+4,7,'stone',5.8),l.rect(x0,H-45,x1-x0,1,'stone',1.6)),wall=(x0,H-30,x1-x0,30))
    for x0 in(384,602): r.obj(H-6,lambda l,x0=x0:(l.rect(x0,H-84,18,80,'stone',4.4,-1,.7),l.rect(x0,H-84,2,80,'stone',6),l.rect(x0-2,H-90,22,7,'stone',6),l.ell(x0+9,H-96,7,7,'gold',5,1)),wall=(x0,H-30,18,30))
    r.wall=[[0,0,466,G+4],[534,0,466,G+4],[466,0,68,G-6]]+r.wall; r.w_(-10,0,12,H); r.w_(W-2,0,12,H); return r
