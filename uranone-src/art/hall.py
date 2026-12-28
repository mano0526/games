# 第5章：いちばん 右の 鍵盤の 中＝だれも いない 大ホール「さいごの 客席」
from tower import *
from dark import walls
for n,*c in [('velv','#1a0818','#4a1030','#8c1c3c','#c83c4c','#f08a74'),('hall','#10122c','#24264e','#444a80','#7078b0','#b8c0e8'),('stage','#2a1410','#5c301c','#9c5c30','#d09450','#f8d090'),('ivory','#3c3850','#8480a0','#c4c0d4','#ece8f0','#ffffff')]: ramp(n,*c)
def flr5(b,P,rp='hall',lv=4.,seed=1,edge=30,kind='plank'):   # 床。ふち＝鍵盤の 側面
    m=b._m(0,0,b.w-1,b.h-1,lambda d:d.polygon(P,fill=1))[:b.h,:b.w]; H,W=b.h,b.w; Y,X=np.mgrid[0:H,0:W]
    for k in range(edge,0,-1):
        s=np.zeros_like(m); s[k:]=m[:-k]; s&=~m; bk=((X//12)%7==1)|((X//12)%7==3)|((X//12)%7==5); q=(X%12==0)
        if k>5: b.put(0,0,s&~bk,'ivory',np.where(q,1.5,5.2-k*.06)); b.put(0,0,s&bk,'hall',1.2 if k<edge*.7 else 1.8)
        else: b.put(0,0,s,'cog',5.6 if k<3 else 3.4)
    n=noise(W,H,60,seed)*.5+noise(W,H,7,seed+3,2)*.25
    if kind=='plank': r=Y//11; of=(r*47+seed*13)%112; ii=(X+of)//112; id_=rnd(seed).random((r.max()+1,ii.max()+1))[r,ii]; l=lv+(id_-.5)*1.1+n; l=np.where(Y%11==0,lv-1.6,l); l=np.where((X+of)%112==0,lv-1.6,l)
    elif kind=='key': a=X//46; l=np.full((H,W),lv+.8)+n*.6; l=np.where(X%46<2,lv-3,l); l=np.where(X%46==2,lv+2,l)
    else: a,c=X//30,Y//18; l=lv+((a+c)%2)*.8-.4+n; d=(np.abs(X%30-15)/5.+np.abs(Y%18-9)/3.<1); l=np.where(d,l+1.4,l)
    b.put(0,0,m,rp,l); up=np.zeros_like(m); up[1:]=m[:-1]; b.put(0,0,m&~up,'cog',6); return m
def drape(l,x,by,w,h,rp='velv',seed=1,gold=1):   # 幕：たての ひだ
    for i in range(0,int(w),4): f=np.sin(i*.42+seed)*1.1+np.sin(i*.17+seed*2)*.7; l.rect(x+i,by-h,min(4,w-i),h-(3 if int(i/4)%3==1 else 0),rp,3.7+f,-.5)
    if gold: l.rect(x,by-13,w,3,'cog',5.4); [l.rect(x+i,by-10,2,7,'cog',4.6+(i//4)%2) for i in range(0,int(w)-1,4)]; l.rect(x,by-h,w,6,'cog',4.4); l.rect(x,by-h,w,1,'cog',6.8)
def swag(l,x,y,w,n=3,rp='velv'):   # 上の 花づな
    u=w/n
    for i in range(n): P=[(x+i*u,y)]+[(x+i*u+u*t/8,y+22*np.sin(np.pi*t/8)+5) for t in range(9)]+[(x+(i+1)*u,y)]; l.poly(P,rp,4.4); [l.line(x+i*u+u*.12*k,y+2,x+i*u+u*(.5-.06*(4-k)),y+4+4.4*k,rp,2.8,1) for k in range(1,4)]
    l.rect(x-2,y-6,w+4,8,'cog',4.6); l.rect(x-2,y-6,w+4,1,'cog',7)
def seat(l,x,by,c='velv',open_=0): l.rect(x,by-30,24,24,c,4.4,-.5); l.rect(x+1,by-31,22,2,c,6.2); l.rect(x-3,by-16,4,16,'cog',4.2); l.rect(x+23,by-16,4,16,'cog',3.6); l.rect(x+2,by-(12 if open_ else 20),20,8 if open_ else 12,c,5.4 if open_ else 3.4); l.rect(x+9,by-27,6,5,'cog',5.6)
def row(r,by,xs,seed=1,c='velv'):
    q=rnd(seed); F=[int(v) for v in q.integers(0,5,len(xs))]; r.obj(by,lambda l:[seat(l,x,by,c,F[i]==0) for i,x in enumerate(xs)],sh=((xs[0]+xs[-1])/2+14,by+2,(xs[-1]-xs[0])/2+16,4),wall=(xs[0]-3,by-12,xs[-1]-xs[0]+31,13))
def sconce(l,x,y): l.rect(x-2,y,5,10,'cog',4.4); l.ell(x,y-3,6,7,'gold',6.6); l.rect(x-5,y+3,11,2,'cog',6); l.glow(int(x-6),int(y-10),13,14,'#ffd890')
def wall5(l,x,by,w,h,rp='hall',lv=3.2,seed=1):
    l.rect(x,by-h,w,h,rp,lv,-.6,.3,seed); [ (l.rect(x+q,by-h+12,44,h-38,rp,lv-.8),l.rect(x+q,by-h+12,44,1,rp,lv+1.4),l.rect(x+q,by-h+12,1,h-38,rp,lv+1)) for q in range(10,int(w)-50,58)]; l.rect(x-2,by-h-6,w+4,8,'cog',4.2); l.rect(x-2,by-h-6,w+4,1,'cog',6.8); l.rect(x,by-20,w,3,'cog',4.8); l.rect(x,by-16,w,16,rp,lv-1.2)
def dbl(l,x,by,rp='velv'): l.rect(x-5,by-66,62,66,'cog',3.6); l.rect(x-5,by-66,62,2,'cog',6.6); l.rect(x,by-60,52,60,rp,4,-.6); l.rect(x+25,by-60,2,60,rp,2); [l.rect(x+q,by-52,16,40,rp,3) for q in(5,31)]; [l.ell(x+q,by-28,2,3,'gold',7) for q in(21,31)]
# ------------------------------------------------
def u1():   # 白い 鍵盤の 道
    W,H=1300,480; r=Room('u1',W,H); b=r.b; m=flr5(b,[(0,214),(180,190),(1120,190),(1300,206),(1300,364),(1140,390),(160,390),(0,360)],'ivory',4.4,3,34,'key')
    K=(1,2,4,5,6)
    for i in range(29):
        if i%7 in K: x=i*46-12; b.rect(x,186,26,70,'hall',1.4,0,.3,i); b.rect(x+2,188,20,60,'hall',2.6); b.rect(x+2,188,2,60,'hall',4)
    b.rect(0,250,1300,2,'ivory',2.6); r.w_(0,150,1300,104)
    for x,s in((140,3),(520,5),(900,7)): r.obj(200,lambda l,x=x,s=s:(drape(l,x,200,120,150,'velv',s),swag(l,x-6,50,132,2)),wall=(x,180,120,20))
    for x,y in((330,276),(760,276),(1180,276),(560,378),(1010,378)): r.obj(y,lambda l,x=x,y=y:lamp(l,x,y,64),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x,y-68,125,'#ffd890',.9)
    r.obj(286,lambda l:stele(l,220,286,56,42,'mdn'),sh=(226,288,36,5),wall=(190,272,62,15)); row(r,376,[700,730,760,790],3); walls(r,m,10); return r
def u2():   # ひびきの 廊下（まっくら。床の 光る 所は ゲームが 描く）
    W,H=1240,470; r=Room('u2',W,H); b=r.b; m=flr5(b,[(0,196),(1240,196),(1240,372),(0,372)],'hall',3.4,7,34,'tile'); b.rect(250,196,700,176,'hall',1.6,0,.3,4); b.rect(248,196,3,176,'cog',5); b.rect(949,196,3,176,'cog',5)
    r.obj(200,lambda l:(wall5(l,0,200,1240,130,'hall',3.2,7),[sconce(l,x,130) for x in(70,190,1010,1150)],dbl(l,1070,200)),wall=(0,158,1240,44)); [r.light(x,130,110,'#ffd890',.8) for x in(70,190,1010,1150)]
    r.obj(214,lambda l:drape(l,214,200,30,130,'velv',2,0)); r.obj(214,lambda l:drape(l,956,200,30,130,'velv',5,0)); walls(r,m,10); return r
def u3():   # 楽屋
    W,H=1240,520; r=Room('u3',W,H); b=r.b; m=flr5(b,[(0,204),(1240,204),(1240,392),(1100,452),(140,452),(0,392)],'stage',4.6,11,32,'plank')
    b.ell(620,340,240,66,'velv',3.8); b.ell(620,340,232,62,'cog',5); b.ell(620,340,226,59,'velv',4.6); b.ell(620,340,110,28,'cog',4.6); b.ell(620,340,104,25,'velv',3.6)
    def mir(l,x): l.rect(x,112,84,62,'cog',4.4); l.rect(x+6,118,72,50,'glass',4.6,1); l.line(x+18,160,x+44,122,'glass',7,3); [ (l.ell(x+6+i*18,113,4,4,'gold',7),l.glow(int(x+2+i*18),109,9,9,'#ffe0a0')) for i in range(5)]; l.rect(x-6,184,96,8,'wood',5.6); l.rect(x-6,192,96,26,'wood',3.8,-.5); [l.rect(x+q,176+(q%3),6,9-(q%3),c,5) for q,c in((6,'pink'),(18,'teal'),(60,'gold'),(70,'red'))]
    r.obj(208,lambda l:wall5(l,0,208,1240,130,'velv',3,11),wall=(0,166,1240,44))
    for x in(190,310,860,980): r.obj(220,lambda l,x=x:mir(l,x),sh=(x+44,221,50,5),wall=(x-6,206,96,15)); r.light(x+42,130,120,'#ffe0a0',.9)
    r.obj(224,lambda l:(l.rect(530,186,180,36,'dwood',4.2,-.6),l.rect(524,178,192,10,'wood',6),l.rect(524,178,192,1,'wood',7),[l.rect(544+i*32,162+(i%2)*4,16,17-(i%2)*4,('teal','gold','pink','violet','blue')[i],5) for i in range(5)],l.rect(560,88,120,26,'ink',2),l.rect(560,88,120,1,'cog',6),l.text(584,92,'楽屋売店','gold',6.4,18)),sh=(620,226,96,7),wall=(522,196,196,28)); r.light(620,150,150,'#ffd890',.9)
    def rack(l,x): l.rect(x,176,3,58,'metal',5); l.rect(x+88,176,3,58,'metal',5); l.rect(x,176,90,3,'metal',6); [l.poly([(x+8+i*13,182),(x+16+i*13,182),(x+19+i*13,218+(i%3)*4),(x+5+i*13,218+(i%3)*4)],c,4.6) for i,c in enumerate(('dred','dteal','dgold','violet','dblue','pink'))]
    r.obj(236,lambda l:rack(l,60),sh=(106,238,50,5),wall=(56,222,98,15)); r.obj(236,lambda l:rack(l,1110),sh=(1156,238,50,5),wall=(1106,222,98,15))
    r.obj(432,lambda l:(crate(l,190,432,42,32,'wood',2),crate(l,236,432,34,26,'wood',5)),sh=(232,434,46,5),wall=(188,416,84,16)); r.obj(432,lambda l:(crate(l,980,432,40,30,'wood',7),barrel(l,1036,432) if 0 else crate(l,1024,432,34,24,'wood',4)),sh=(1022,434,44,5),wall=(978,416,82,16)); walls(r,m,10); return r
def u4():   # 舞台の そで（中ボス）
    W,H=1000,490; r=Room('u4',W,H); b=r.b; m=flr5(b,[(0,204),(1000,204),(1000,370),(860,424),(140,424),(0,370)],'stage',4.2,17,36,'plank'); b.rect(330,300,340,3,'white',5,0); b.ell(500,312,120,40,'cog',4.4); b.ell(500,312,115,37,'stage',3.6)
    r.obj(208,lambda l:(drape(l,0,208,190,190,'velv',3),drape(l,810,208,190,190,'velv',8),wall5(l,190,208,620,120,'hall',2.6,17),swag(l,186,24,628,6),[sconce(l,x,136) for x in(260,500,740)],l.rect(430,152,140,3,'cog',4)),wall=(0,166,1000,44)); [r.light(x,136,120,'#ffd890',.85) for x in(260,500,740)]
    for x,y in((200,268),(800,268)): r.obj(y,lambda l,x=x,y=y:lamp(l,x,y,64),sh=(x+4,y+1,12,4),wall=(x-8,y-9,16,10)); r.light(x,y-68,120,'#ffd890',.9)
    r.obj(404,lambda l:(l.rect(250,380,30,24,'metal',4),l.rect(262,344,4,38,'metal',5),l.poly([(244,346),(286,336),(286,350),(244,360)],'wood',5)),sh=(268,406,22,4),wall=(246,392,38,13)); r.obj(404,lambda l:(l.rect(712,380,30,24,'metal',4),l.rect(724,344,4,38,'metal',5),l.poly([(706,346),(748,336),(748,350),(706,360)],'wood',5)),sh=(730,406,22,4),wall=(708,392,38,13)); walls(r,m,10); return r
def u5():   # 客席：五つの 席
    W,H=1240,540; r=Room('u5',W,H); b=r.b; m=flr5(b,[(0,204),(1240,204),(1240,430),(1120,470),(120,470),(0,430)],'hall',3.6,23,34,'tile'); b.rect(0,300,1240,46,'velv',3.8,0,.3,2); b.rect(0,300,1240,2,'cog',5); b.rect(0,344,1240,2,'cog',4.4); b.rect(590,204,60,97,'velv',3.8,0,.3,2)
    r.obj(208,lambda l:(wall5(l,0,208,1240,130,'hall',3,23),[sconce(l,x,130) for x in(60,300,540,700,940,1180)],dbl(l,594,208,'velv'),l.rect(1050,142,74,60,'ink',2),l.rect(1050,142,74,2,'cog',6),l.text(1056,150,'アンコール','gold',6,13)),wall=(0,166,1240,44)); [r.light(x,130,110,'#ffd890',.85) for x in(60,300,540,700,940,1180)]
    row(r,256,[120+i*32 for i in range(4)],1); row(r,256,[370+i*32 for i in range(4)],2); row(r,256,[770+i*32 for i in range(4)],3); 
    for j,by in enumerate((400,446)): row(r,by,[150+i*32 for i in range(4)],4+j); row(r,by,[380+i*32 for i in range(5)],6+j); row(r,by,[700+i*32 for i in range(5)],8+j); row(r,by,[950+i*32 for i in range(4)],10+j)
    walls(r,m,10); return r
def u6():   # ステージ
    W,H=1000,540; r=Room('u6',W,H); b=r.b; m=flr5(b,[(90,236),(910,236),(960,300),(960,392),(500,470),(40,392),(40,300)],'stage',5,29,40,'plank'); b.ell(500,346,190,70,'gold',5.4); b.ell(500,346,184,66,'stage',5.6)
    r.obj(240,lambda l:(drape(l,60,240,250,240,'velv',2),drape(l,690,240,250,240,'velv',9),swag(l,56,16,888,7)),wall=(60,200,880,44))
    def pf(l,x,by): l.poly([(x,by-58),(x+116,by-58),(x+128,by-44),(x+128,by-34),(x,by-34)],'ink',3); l.rect(x,by-60,116,3,'ink',5.4); l.rect(x,by-34,128,8,'ink',2); l.rect(x+6,by-40,112,6,'ivory',6.4); [l.rect(x+6+i*7,by-40,1,6,'ivory',2) for i in range(16)]; [l.rect(x+10+i*7,by-40,3,4,'ink',1.4) for i in range(15) if i%7 in(0,1,3,4,5)]; [l.rect(x+q,by-26,6,26,'ink',2.6) for q in(6,60,114)]; l.poly([(x+4,by-60),(x+96,by-112),(x+116,by-60)],'ink',2.6); l.line(x+4,by-60,x+96,by-112,'ink',5.6,2)
    r.obj(312,lambda l:pf(l,436,312),sh=(502,314,70,8),wall=(430,288,140,25)); r.obj(330,lambda l:(l.rect(470,316,60,8,'velv',5),l.rect(474,324,4,8,'ink',3),l.rect(522,324,4,8,'ink',3)),sh=(500,333,32,4))
    for x in(150,850): r.obj(290,lambda l,x=x:lamp(l,x,290,80),sh=(x+4,291,12,4),wall=(x-8,281,16,10)); r.light(x,206,140,'#ffd890',.9)
    r.light(500,300,190,'#fff0c8',1.); walls(r,m,10); return r
ALL=dict(u1=u1,u2=u2,u3=u3,u4=u4,u5=u5,u6=u6)
