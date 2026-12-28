# 闇の 世界「黒鍵の庭」。奈落の 上に 浮いた 床。床の ない所は 透明（奥の 絵は ゲームで 動かす）
from town import *
def floor(b,P,rp='dstone',cs=20,seed=1,edge=26,lv=3.4,kind='cobble'):   # P＝多角形。ふちに 崖
    m=b._m(0,0,b.w-1,b.h-1,lambda d:d.polygon(P,fill=1))[:b.h,:b.w]; H,W=b.h,b.w
    for k in range(edge,0,-1): s=np.zeros_like(m); s[k:]=m[:-k]; s&=~m; n=noise(W,H,9,seed,2)*7; q=s&(k<edge-5+n); b.put(0,0,q,'dstone',np.full(m.shape,2.8-k*.1)+noise2(W,H,5,30,seed)*1.2)
    if kind=='cobble': b.cobble(0,0,W,H,rp,cs,lv,.6,seed,.66,m,1.7)
    elif kind=='tile':
        Y,X=np.mgrid[0:H,0:W]; a,c=X//cs,Y//int(cs*.6); id_=rnd(seed).random((c.max()+1,a.max()+1))[c,a]; l=lv+(id_-.5)*1.4+((a+c)%2)*.9+noise(W,H,30,seed)*.7; l=np.where((X%cs==0)|(Y%int(cs*.6)==0),lv-1.5,l); l=np.where((X%cs==1)|(Y%int(cs*.6)==1),l+.6,l); b.put(0,0,m,rp,l)
    else: b.grass(0,0,W,H,rp,lv,seed,m,.05)
    up=np.zeros_like(m); up[1:]=m[:-1]; t=m&~up; b.put(0,0,t,rp,lv+2.4); dn=np.zeros_like(m); dn[:-1]=m[1:]; e=m&~dn; b.put(0,0,e,rp,lv+2.2); lf=m&~np.pad(m,((0,0),(1,0)))[:,:-1]; b.put(0,0,lf,rp,lv+1.8); return m
def walls(r,m,st=10):   # 床の ない所を 当たりに（横に つないだ 四角）
    H,W=m.shape
    for y in range(0,H,st):
        x=0
        while x<W:
            if not m[min(H-1,y+st//2),min(W-1,x+st//2)]:
                x0=x
                while x<W and not m[min(H-1,y+st//2),min(W-1,x+st//2)]: x+=st
                r.w_(x0,y,x-x0,st)
            else: x+=st
def gpatch(b,cx,cy,rx,ry,rp='dgrass',seed=0,fl=()):
    x0,y0=int(cx-rx),int(cy-ry); w,h=int(rx*2),int(ry*2); Y,X=np.mgrid[0:h,0:w]; n=noise(w,h,20,seed,3); m=((X-rx)/rx)**2+((Y-ry)/ry)**2<.85+n*.35; ok=np.zeros((h,w),bool); A,B,k=b._c(x0,y0,w,h); ok[B]=b.r[A]>=0; b.grass(x0,y0,w,h,rp,3.6,seed,m&ok,.06,fl)
def nflower(l,x,by,h=26,c='dteal',seed=0,col='#5fe0c8',big=1):   # 音符の 花（光る）
    k=(seed%3-1)*3; l.line(x,by,x+k,by-h,'dgrass',4,2); l.poly([(x,by-3),(x-9*big,by-10*big),(x-3,by-2)],'dgrass',5); l.poly([(x,by-5),(x+9*big,by-13*big),(x+3,by-3)],'dgrass',3.6); l.ell(x+k-3*big,by-h,5*big,4*big,c,5.4,1); l.glow(x+k-9*big,by-h-5*big,13*big,10*big,col,.9); l.rect(x+k+1,by-h-12*big,2,13*big,c,5); l.poly([(x+k+2,by-h-12*big),(x+k+9*big,by-h-6*big),(x+k+8*big,by-h-2*big),(x+k+2,by-h-7*big)],c,6); l.glow(x+k+1,by-h-12*big,9*big,11*big,col,.8)
def keys(l,x,by,n,h,w=11,tilt=0,rp='ivory'):   # 立った 鍵盤の かべ
    for i in range(n):
        q=tilt*abs(i-n/2)+rnd(int(x)+i).integers(0,5); l.rect(x+i*w,by-h+q,w-1,h-q,rp,4.8-(i/n)*1.2,-1.6,.4); l.rect(x+i*w,by-h+q,w-1,2,rp,6.6); l.rect(x+i*w,by-h+q,1,h-q,rp,6); l.rect(x+i*w+w-1,by-h+q,1,h-q,'ink',1)
    for i in range(n-1):
        if i%7 in(0,1,3,4,5): q=tilt*abs(i-n/2); l.rect(x+i*w+w*.65,by-h+q+3,w*.65,h*.58,'ebony',2.4,-.8); l.rect(x+i*w+w*.65,by-h+q+3,1,h*.58,'ebony',5.6); l.rect(x+i*w+w*.65,by-h+q+3+h*.58-3,w*.65,3,'ebony',4.4)
def pillar(l,x,by,h=110,w=22,rp='ebony',cap='dgold'):
    l.rect(x-w/2,by-h,w,h,rp,3.2,-1,.4); l.rect(x-w/2,by-h,3,h,rp,6); l.rect(x+w/2-5,by-h,5,h,rp,1.6); [l.rect(x-w/2+5+i*5,by-h+8,1,h-16,rp,5) for i in range(int(w/7))]
    for y,e in((by-h,6),(by-8,6)): l.rect(x-w/2-e/2,y-2,w+e,9,cap,4.4,-.8); l.rect(x-w/2-e/2,y-2,w+e,1,cap,6.6)
def candle(l,x,by,h=30,c='#ffc070'):
    l.rect(x-1,by-h+8,3,h-8,'dgold',4); l.rect(x-6,by-2,13,3,'dgold',4.6); l.rect(x-5,by-h+7,11,2,'dgold',5.6); l.rect(x-2,by-h-3,5,10,'ivory',6); l.ell(x+.5,by-h-7,2.6,4.6,'gold',7); l.glow(x-3,by-h-13,8,11,c)
def crystal(l,x,by,s=1,rp='dteal',col='#58e6d2'):
    for dx,h,w in((-8,22,6),(0,38,9),(9,27,7)): l.poly([((x+dx*s)-w/2*s,by),((x+dx*s)-w/2*s,by-h*.7*s),(x+dx*s,by-h*s),((x+dx*s)+w/2*s,by-h*.7*s),((x+dx*s)+w/2*s,by)],rp,4.6); l.poly([(x+dx*s,by-h*s),((x+dx*s)+w/2*s,by-h*.7*s),((x+dx*s)+w/2*s,by),(x+dx*s,by)],rp,2.8); l.line((x+dx*s)-w/2*s,by-h*.7*s,x+dx*s,by-h*s,rp,7); l.glow(x+dx*s-w/2*s,by-h*s,w*s+1,h*s,col,.55)
def notetree(l,x,by,s=1,seed=0,rp='violet',col='#b070ff'):   # とげとげの 黒い木に 紫の 葉
    for i in range(int(70*s)): w=5*s*(1.5-i/(90*s)); l.rect(x-w+np.sin(i*.09)*5*s,by-i,w*2,1,'ebony',3.4); l.rect(x-w+np.sin(i*.09)*5*s,by-i,1.5,1,'ebony',6.2)
    for dx,dy in((-34,96),(30,104),(-14,118),(44,84)): l.line(x+2*s,by-58*s,x+dx*s,by-dy*s,'ebony',4,3)
    for dx,dy,rr in((-34,98,21),(32,104,22),(-4,120,25),(48,86,14),(-10,94,20)): l.foliage(x+dx*s,by-dy*s,rr*s,rr*.8*s,rp,seed+int(dx),int(34*s),3.4,(4,7))
    R=rnd(seed)
    for _ in range(int(14*s)): a,q=R.random()*6.28,R.random()**.5; X_,Y_=int(x+np.cos(a)*q*52*s),int(by-104*s+np.sin(a)*q*30*s); (0<=X_<l.w and 0<=Y_<l.h and l.r[Y_,X_]==RAMP[rp]) and (l.ell(X_,Y_,2.4,2,'gold',6.4),l.rect(X_+2,Y_-6,1,6,'gold',6),l.glow(X_-3,Y_-7,7,10,'#ffd070',.9))
def fly(r,x,y,rr,c,i=.8,f=1): r.light(x,y,rr,c,i,f)
def d1():   # 落ちた ところ
    W,H=1100,460; r=Room('d1',W,H); b=r.b; m=floor(b,[(60,210),(180,150),(360,140),(470,176),(640,180),(760,150),(1100,160),(1100,330),(800,330),(660,300),(500,306),(380,360),(200,370),(80,320)],cs=19,seed=3)
    for a in((150,300,70,26,1),(330,170,90,24,2),(420,310,60,20,3),(720,180,90,22,4),(930,310,120,24,5),(1040,180,70,20,6)): gpatch(b,*a[:4],seed=a[4],fl=('dteal','violet'))
    b.ell(240,250,74,34,'dgold',2.2); b.ell(240,250,70,31,'dstone',3); b.ell(240,250,58,25,'dgold',2.6); b.ell(240,250,55,23,'dstone',3.6); [b.poly([(240+np.cos(a)*64,250+np.sin(a)*28),(240+np.cos(a+.1)*56,250+np.sin(a+.1)*24),(240+np.cos(a-.1)*56,250+np.sin(a-.1)*24)],'dgold',5) for a in np.arange(12)*np.pi/6]
    r.obj(172,lambda l:keys(l,60,206,13,96,12,3),wall=(56,120,170,50)); r.obj(166,lambda l:keys(l,520,190,10,70,11,4),wall=(516,140,116,46)); r.obj(158,lambda l:notetree(l,420,172,1.1,4),sh=(430,174,46,9),wall=(406,150,28,20)); r.obj(176,lambda l:notetree(l,860,184,1.25,8),sh=(870,186,50,10),wall=(844,160,32,22)); r.obj(330,lambda l:crystal(l,470,300,1.1),wall=(452,284,40,16)); r.obj(330,lambda l:crystal(l,700,302,.9,'violet','#b080ff'),wall=(684,288,34,14))
    r.obj(172,lambda l:pillar(l,300,178,120),sh=(306,180,24,6),wall=(286,160,28,18)); r.obj(176,lambda l:pillar(l,980,184,130),sh=(986,186,24,6),wall=(966,166,28,18)); r.obj(178,lambda l:pillar(l,1060,184,130),sh=(1066,186,24,6),wall=(1046,166,28,18)); r.o[-1]
    r.obj(177,lambda l:(l.rect(966,52,108,12,'dgold',4,-.8),l.rect(966,52,108,1,'dgold',6.6),l.rect(972,64,96,6,'ebony',3)))
    R=rnd(3)
    for i in range(26):
        x,y=R.integers(80,1080),R.integers(160,360)
        if m[y,x] and abs(x-240)>80: r.obj(y,lambda l,x=x,y=y,i=i:nflower(l,x,y,int(16+i%4*5),('dteal','violet','dgold')[i%3],i,('#5fe0c8','#b890ff','#ffd080')[i%3],.7)); i%3==0 and r.light(x,y-24,34,('#5fe0c8','#b890ff','#ffd080')[i%3],.6)
    r.light(240,240,130,'#bfe8ff',.9); fly(r,470,285,70,'#58e6d2'); fly(r,700,290,60,'#b080ff'); walls(r,m); return r
KEYX=560; KEYW=38
def d2():   # 鍵盤の 庭：旋律を ふむ
    W,H=1300,480; r=Room('d2',W,H); b=r.b; m=floor(b,[(0,190),(200,170),(420,140),(980,140),(1080,176),(1300,186),(1300,330),(1060,336),(960,390),(440,390),(300,340),(0,330)],cs=20,seed=6)
    for a in((110,200,90,22,1),(330,330,100,26,2),(440,170,80,20,3),(1000,350,80,24,4),(1180,200,90,22,5)): gpatch(b,*a[:4],seed=a[4]+10,fl=('dteal','dgold'))
    b.rect(KEYX-10,214,KEYW*8+20,112,'dgold',2.6,0,.6); b.rect(KEYX-10,214,KEYW*8+20,2,'dgold',5.6); b.rect(KEYX-4,220,KEYW*8+8,100,'ebony',1.6)
    for i in range(8): b.rect(KEYX+i*KEYW,222,KEYW-2,94,'ivory',5,-1.2,.4); b.rect(KEYX+i*KEYW,222,KEYW-2,2,'ivory',6.8); b.rect(KEYX+i*KEYW,222,1,94,'ivory',6.6); b.rect(KEYX+i*KEYW,310,KEYW-2,6,'ivory',2.6)
    for i in(0,1,3,4,5): b.rect(KEYX+i*KEYW+KEYW-11,222,20,50,'ebony',3); b.rect(KEYX+i*KEYW+KEYW-11,222,20,1,'ebony',6); b.rect(KEYX+i*KEYW+KEYW-11,268,20,4,'ebony',5); b.rect(KEYX+i*KEYW+KEYW-11,272,20,3,'ivory',2.4)
    r.obj(168,lambda l:keys(l,470,182,14,104,12,2),wall=(466,130,176,50)); r.obj(168,lambda l:keys(l,790,182,14,104,12,2),wall=(786,130,176,50))
    def tab(l): l.rect(676,82,80,86,'dstone',4,-1,.7); l.rect(676,82,80,2,'dstone',6.6); l.rect(676,82,2,86,'dstone',6); l.rect(752,82,4,86,'dstone',2); [l.rect(684,100+i*6,64,1,'dgold',5) for i in range(5)]; l.rect(670,164,92,10,'dstone',4.6); l.rect(670,164,92,1,'dstone',6.6)
    r.obj(172,tab,sh=(716,176,54,7),wall=(668,140,96,34))
    r.obj(172,lambda l:notetree(l,250,186,1.2,14,'dteal','#58e6d2'),sh=(260,188,50,9),wall=(236,166,30,20)); r.obj(388,lambda l:notetree(l,420,392,1.15,15),sh=(430,390,50,9),wall=(404,374,32,18)); r.obj(186,lambda l:crystal(l,1130,200,1.2,'dgold','#ffc860'),wall=(1112,184,40,16)); r.obj(340,lambda l:crystal(l,140,320,1,'violet','#b080ff'),wall=(124,304,34,16))
    R=rnd(13)
    for i in range(24):
        x,y=R.integers(20,1280),R.integers(176,384)
        if m[y,x] and not(KEYX-30<x<KEYX+KEYW*8+30): r.obj(y,lambda l,x=x,y=y,i=i:nflower(l,x,y,int(16+i%4*5),('dteal','violet','dgold')[i%3],i,('#5fe0c8','#b890ff','#ffd080')[i%3],.7)); i%3==0 and r.light(x,y-24,34,('#5fe0c8','#b890ff','#ffd080')[i%3],.6)
    r.light(716,120,80,'#ffd890',.6); fly(r,1130,185,70,'#ffc860'); fly(r,140,305,60,'#b080ff'); walls(r,m); return r
def d3():   # 五線の 橋
    W,H=1500,440; r=Room('d3',W,H); b=r.b; m=floor(b,[(0,190),(230,170),(260,180),(260,330),(220,340),(0,320)],cs=20,seed=8); m2=floor(b,[(1230,170),(1500,186),(1500,326),(1230,340)],cs=20,seed=9); m3=floor(b,[(690,150),(800,146),(820,170),(820,340),(700,346),(680,320)],cs=18,seed=10)
    Y,X=np.mgrid[0:H,0:W]; br=np.zeros((H,W),bool)
    for a,c in((250,700),(810,1240)):
        for k in range(5): y=190+k*32; b.rect(a,y-2,c-a,9,'dgold',2,-.6); b.rect(a,y-3,c-a,4,'dgold',5.6); b.glow(a,y-3,c-a,4,'#ffcf70',.75)
        for k in range(4):
            y=190+k*32
            for q in range(a,c,24): b.rect(q+2,y+4,20,24,'ivory',2.6-(k%2)*.5+(q//24%2)*.6,0,.4); b.rect(q+2,y+4,20,1,'ivory',4.6)
        br[180:330,a:c]=1
    al=m|m2|m3|br
    r.obj(160,lambda l:pillar(l,240,186,120),wall=(226,166,28,16)); r.obj(178,lambda l:pillar(l,1248,186,120),wall=(1234,166,28,16)); r.obj(170,lambda l:(pillar(l,756,176,96,26),crystal(l,756,82,.8,'dgold','#ffc860')),sh=(760,178,24,6),wall=(740,156,32,20)); fly(r,756,64,90,'#ffc860'); r.obj(180,lambda l:notetree(l,90,196,1.1,24),wall=(76,176,28,18)); r.obj(184,lambda l:notetree(l,1400,200,1.2,25,'dteal','#58e6d2'),wall=(1386,180,28,18))
    for a in((100,300,90,22,1),(740,320,50,18,2),(1380,300,90,22,3)): gpatch(b,*a[:4],seed=a[4]+30,fl=('dteal','violet'))
    walls(r,al); return r
def stall(l,x,by,w,a,c,goods,seed=0):   # 市の 屋台
    for q in(x,x+w-4): l.rect(q,by-86,4,86,'dwood',3.4); l.rect(q,by-86,1,86,'dwood',5.4)
    l.rect(x+4,by-78,w-8,50,'ink',2); l.rect(x-4,by-28,w+8,28,'dwood',3.4,-.8,.5); l.rect(x-6,by-32,w+12,6,'wood',4.6); l.rect(x-6,by-32,w+12,1,'wood',6.2); R=rnd(seed)
    for i in range(int(w/13)): xx=x+4+i*13; k=goods[R.integers(0,len(goods))]; hh=int(R.integers(8,15)); l.rect(xx,by-32-hh,10,hh,k,4.4,-.6); l.rect(xx,by-32-hh,10,1,k,6.4); l.rect(xx+2,by-32-hh+3,5,2,'gold',6)
    for i in range(int(w/16)): l.rect(x+6+i*16,by-74,2,int(6+i%3*5),'dgold',4); l.ell(x+7+i*16,by-64+i%3*5,4,4.6,goods[i%len(goods)],5,1)
    for i in range(w+16): cc=a if (i//9)%2==0 else c; k=int(3*abs(np.sin((i%9)/9*np.pi))); l.rect(x-8+i,by-102+abs(i-w/2-8)*.05,1,20+k,cc,4.6-(i%9)*.12,1.6)
    l.rect(x-8,by-103,w+16,2,'dgold',5); l.glow(x+4,by-78,w-8,46,'#ffb060',.28)
def lantern(l,x,y,c='red',col='#ff9a58'): l.rect(x-3,y-9,6,2,'dgold',4); l.ell(x,y,6.4,7.6,c,5,1); l.rect(x-3,y+7,6,2,'dgold',4); l.rect(x-6,y-1,13,1,c,3); l.glow(x-7,y-8,14,16,col,.95)
def market():   # 忘れもの市
    W,H=1120,480; r=Room('market',W,H); b=r.b; m=floor(b,[(0,196),(120,176),(1000,176),(1120,196),(1120,340),(1000,420),(160,420),(0,340)],'dstone',22,12,26,3.6,'tile'); b.ell(560,320,92,40,'dgold',3); b.ell(560,320,88,37,'dstone',4); b.ell(560,320,60,25,'dgold',3.4); b.ell(560,320,57,23,'violet',2.6)
    r.obj(196,lambda l:stall(l,150,200,118,'dred','ivory',('red','blue','teal','pink'),1),sh=(212,204,66,7),wall=(142,170,136,30)); r.obj(196,lambda l:stall(l,340,200,130,'dteal','ivory',('gold','violet','teal'),2),sh=(406,204,70,7),wall=(332,170,146,30)); r.obj(196,lambda l:stall(l,860,200,120,'violet','ivory',('pink','gold','blue'),3),sh=(922,204,66,7),wall=(852,170,136,30))
    def umb(l): # かさの 山
        for i,c in enumerate(('red','blue','gold','teal','pink','violet')): x=640+i*22; l.line(x,186,x+6-i*3,112,'metal',4,2); l.poly([(x-4,176),(x+5,176),(x+8-i*3,122),(x+3-i*3,116),(x-2-i*3,122)],c,4.6-(i%2)*.8); l.line(x+2-i,172,x+3-i*3,122,c,6)
        box_(l,626,206,150,28)
    def box_(l,x,by,w,h): l.plank(x,by-h,w,h,'dwood',8,3.8,True,.7,4); l.rect(x,by-h,w,2,'wood',5.6); l.rect(x,by-h,3,h,'wood',4.6); l.rect(x+w-3,by-h,3,h,'dwood',2)
    r.obj(202,umb,sh=(700,208,80,7),wall=(624,178,154,30))
    # くつの 噴水＝まん中の 忘れものの 塔
    def tower(l): R=rnd(9); [ (lambda x,y,c,w,h:(l.rect(x,y-h,w,h,c,4.2,-1),l.rect(x,y-h,w,1,c,6.4),l.rect(x,y-h,1,h,c,5.6),l.rect(x+3,y-h+3,w-6,2,c,2.6)))(560-(7-j)*9+i*17+int(R.integers(-2,3)),322-j*15,('red','dwood','blue','gold','teal','cloth')[int(R.integers(0,6))],16,15) for j in range(6) for i in range(7-j)]; l.ell(560,222,12,12,'gold',5,1); l.ell(560,222,8,8,'white',6); l.line(560,222,560,216,'ink',1); l.line(560,222,564,224,'ink',1); l.glow(549,211,23,23,'#fff0c0',.8)
    r.obj(322,tower,sh=(560,322,74,14),wall=(498,298,124,26)); r.light(560,222,110,'#fff0c0',.8)
    for x0 in(300,800): r.obj(214,lambda l,x0=x0:(l.rect(x0-2,66,4,150,'dwood',3.4),l.rect(x0-2,66,1,150,'dwood',5.6),l.rect(x0-7,210,14,6,'dstone',4)),wall=(x0-7,202,14,14))
    ln=Lay(W,H); pts=[(60,60),(300,70),(560,56),(800,70),(1060,60)]
    for a,c in zip(pts,pts[1:]):
        wires(ln,*a,*c,20,2.4)
        for i in range(1,6): u=i/6; x,y=a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u+80*u*(1-u); k=(i+int(a[0]))%3; lantern(ln,int(x),int(y)+9,('dred','dgold','dteal')[k],('#ff7a60','#ffc060','#60e0c0')[k]); i%2 and r.light(int(x),int(y)+60,100,('#ff8a60','#ffc470','#70e0c4')[k],.5)
    r.o.append((470,ln,(0,0,W,190),None)); r.obj(396,lambda l:notetree(l,220,410,1.1,31,'violet'),sh=(230,412,46,9),wall=(206,392,28,18)); r.obj(400,lambda l:(l.plank(860,384,60,8,'dwood',5,4.6),[l.rect(q,392,4,12,'metal',3) for q in(864,912)]),sh=(890,405,36,4),wall=(858,386,64,16))
    for x in(212,405,920): r.light(x,150,90,'#ffb468',.8)
    walls(r,m); return r
def valley():   # メトロノームの 谷
    W,H=1560,480; r=Room('valley',W,H); b=r.b; m=floor(b,[(0,190),(200,170),(1360,170),(1560,190),(1560,330),(1360,350),(200,350),(0,330)],'dstone',24,15,30,3.2,'tile')
    for i in range(4):   # ふりこの 通る 溝
        x=360+i*250; b.rect(x-34,172,68,176,'ebony',2.2,0,.4); b.rect(x-34,172,2,176,'dgold',5); b.rect(x+32,172,2,176,'dgold',4); [b.rect(x-28,184+k*20,56,2,'dgold',3) for k in range(9)]; b.ell(x,260,20,12,'dgold',3.4); b.ell(x,260,16,9,'ebony',2.6)
    def met(x,s): 
        def f(l): l.poly([(x-46*s,176),(x-20*s,176-120*s),(x+20*s,176-120*s),(x+46*s,176)],'dwood',3.6,.6,-1); l.poly([(x-46*s,176),(x-20*s,176-120*s),(x-15*s,176-120*s),(x-38*s,176)],'dwood',5.4); l.poly([(x-27*s,166),(x-12*s,176-108*s),(x+12*s,176-108*s),(x+27*s,166)],'ivory',4.4,.3,-1); [l.rect(x-(8+k*2)*s,176-(100-k*12)*s,(16+k*4)*s,1,'ink',3) for k in range(7)]; l.rect(x-50*s,168,100*s,10,'dgold',4,-.6); l.rect(x-50*s,168,100*s,1,'dgold',6.6); l.poly([(x-20*s,176-120*s),(x,176-140*s),(x+20*s,176-120*s)],'dgold',4.4)
        return f
    for i in range(4): x=360+i*250; r.obj(168,met(x,.95),wall=(x-48,150,96,26)); r.light(x,110,80,'#ffd890',.35)
    for i,x in enumerate((130,480,740,980,1240,1460)): r.obj(190,lambda l,x=x,i=i:notetree(l,x,186,.95+.1*(i%3),40+i,('violet','dteal')[i%2]),sh=(x+8,188,40,8),wall=(x-12,166,26,20))
    for a in((120,310,80,20,1),(480,320,70,18,2),(735,200,60,18,3),(990,320,70,18,4),(1240,210,60,18,5),(1450,310,80,20,6)): gpatch(b,*a[:4],seed=a[4]+50,fl=('dteal','dgold'))
    walls(r,m); return r
def tuner():   # 調律師の 部屋
    W,H=760,440; r=Room('tuner',W,H); b=r.b; m=floor(b,[(60,170),(700,170),(740,200),(740,360),(690,400),(70,400),(20,360),(20,200)],'dblue',24,18,26,2.8,'tile'); b.rect(60,20,640,152,'dblue',2,-1,.5); [b.rect(60+i*32,20,2,152,'dblue',3) for i in range(20)]; b.rect(60,160,640,12,'dgold',3.4); b.rect(60,160,640,1,'dgold',6); b.rect(60,20,640,6,'dgold',4)
    R=rnd(7)
    for i in range(22): x0,x1=R.integers(60,700),R.integers(60,700); b.line(x0,26,x1,158,'metal',4.6-R.random()*2)
    for i in range(9): x=100+i*68; b.rect(x-14,60,28,68,'dwood',2.6); b.rect(x-14,60,28,1,'dwood',5); [b.rect(x-9+k*6,68,2,int(20+R.integers(0,30)),'dgold',5) for k in range(4)]
    b.ell(380,290,120,52,'dgold',3); b.ell(380,290,115,49,'dblue',2.4); [b.line(380,290,380+np.cos(a)*114,290+np.sin(a)*48,'metal',3.6) for a in np.arange(16)*np.pi/8]; [b.ell(380,290,q,q*.43,'dblue',2.4) if 0 else None for q in(80,)]
    for q in(34,64,92): [b.line(380+np.cos(a)*q,290+np.sin(a)*q*.43,380+np.cos(a+np.pi/8)*q,290+np.sin(a+np.pi/8)*q*.43,'metal',4.4) for a in np.arange(16)*np.pi/8]
    for x in(90,670): r.obj(190,lambda l,x=x:(candle(l,x,196,60),candle(l,x-14,198,42),candle(l,x+14,198,42)),wall=(x-22,182,44,16)); r.light(x,130,110,'#ffb868',.9,1)
    r.obj(380,lambda l:(l.plank(70,340,90,14,'dwood',6,4.4),l.rect(70,354,90,24,'dwood',3,-.6),[l.rect(78+i*12,330,3,12,'metal',5) for i in range(6)]),wall=(68,344,94,36)); walls(r,m); r.wall[:0]=[[0,0,W,176]]; return r
def ante():   # 玉座の 手前
    W,H=900,440; r=Room('ante',W,H); b=r.b; m=floor(b,[(0,190),(100,170),(800,170),(900,190),(900,330),(800,370),(100,370),(0,330)],'violet',26,21,30,2.4,'tile'); b.rect(0,228,W,70,'dred',3.4,0,.7); b.rect(0,228,W,3,'dgold',5); b.rect(0,295,W,3,'dgold',4.4); [b.poly([(i,263),(i+10,254),(i+20,263),(i+10,272)],'dgold',4.4) for i in range(10,W,44)]
    for i,x in enumerate((110,270,430,590,750)): r.obj(184,lambda l,x=x:pillar(l,x,190,170,30),sh=(x+6,192,30,7),wall=(x-20,170,40,20)); r.obj(376,lambda l,x=x:pillar(l,x,376,60,30),wall=(x-20,356,40,20))
    for x in(190,350,510,670): r.obj(190,lambda l,x=x:candle(l,x,196,50),wall=(x-8,186,16,10)); r.light(x,140,100,'#ff9060',.9,1)
    r.obj(180,lambda l:[(l.poly([(x-34,40),(x+34,40),(x+30,140),(x,160),(x-30,140)],'dred',3.4,.6,-1),l.rect(x-36,36,72,5,'dgold',5),l.ell(x-6,96,11,8,'dgold',5),l.rect(x+3,62,4,36,'dgold',5),l.poly([(x+4,62),(x+20,74),(x+18,86),(x+4,74)],'dgold',5.4)) for x in(190,350,510,670)]); walls(r,m); return r
def throne():   # 玉座：ピアノの まえ
    W,H=820,460; r=Room('throne',W,H); b=r.b; m=floor(b,[(0,240),(90,190),(730,190),(790,240),(790,350),(710,420),(110,420),(0,330)],'ebony',30,24,30,3.4,'tile'); b.rect(0,262,520,56,'dred',3.4,0,.7); b.rect(0,262,520,2,'dgold',5); b.rect(0,316,520,2,'dgold',4.4)
    r.obj(196,lambda l:keys(l,150,206,42,150,12,-2.2),wall=(140,170,520,34)); r.obj(200,lambda l:(pillar(l,110,216,190,34),pillar(l,700,216,190,34)),wall=(90,194,40,24)); r.w_(680,194,40,24)
    for x in(170,250,560,640): r.obj(236,lambda l,x=x:candle(l,x,238,54),wall=(x-8,228,16,10)); r.light(x,180,110,'#ff7a58',.9,1)
    walls(r,m); return r
def secret():   # 忘れものの 保管庫
    W,H=720,420; r=Room('secret',W,H); b=r.b; m=floor(b,[(40,180),(680,180),(700,210),(700,350),(660,390),(60,390),(20,350),(20,210)],'dteal',22,28,26,2.6,'tile'); b.rect(40,16,640,168,'dteal',1.6,-1,.6)
    for i in range(6): x=60+i*102; b.rect(x,36,94,140,'dwood',2.8); b.rect(x,36,94,2,'dwood',5); [ (b.rect(x+4,42+j*34,86,28,'ink',1.6),b.rect(x+4,69+j*34,86,3,'wood',4.4),books(b,x+6,69+j*34,(40 if (i+j)%2 else 80),0,i*7+j) if (i+j)%3 else [b.ell(x+16+k*20,62+j*34,7,7,('red','gold','teal','blue')[k],4.4,1) for k in range(4)]) for j in range(4)]
    b.ell(360,290,86,38,'dgold',3.4); b.ell(360,290,82,35,'dteal',3); b.ell(360,290,50,21,'dgold',4); b.ell(360,290,47,19,'dteal',2.4)
    for x in(80,640): r.obj(210,lambda l,x=x:crystal(l,x,216,1.3),wall=(x-20,200,40,16)); r.light(x,190,120,'#58e6d2',.9)
    r.light(360,250,150,'#a0ffe8',.5); walls(r,m); r.wall[:0]=[[0,0,W,190]]; return r
from indoor import books
ALL=dict(d1=d1,d2=d2,d3=d3,market=market,valley=valley,tuner=tuner,ante=ante,throne=throne)   # secret は ura.py
