# ただいま町（章を またいで そだつ 町）。tag＝その章から 建つ（それまでは 空き地。web/machi.js が 隠す）
from dark import *
def win(l,x,y,w,h,c='#ffd890',rp='dwood'): l.rect(x-2,y-2,w+4,h+4,rp,2.4); l.rect(x,y,w,h,'gold',6.4,-.8); l.rect(x+w//2,y,1,h,rp,3); l.rect(x,y+h//2,w,1,rp,3); l.rect(x-3,y+h+2,w+6,3,rp,5); l.glow(x,y,w,h,c,.8)
def door(l,x,by,w=22,h=40,rp='dred'): l.ell(x+w/2,by-h,w/2+3,w/2+1,'dwood',2.6); l.rect(x-3,by-h,w+6,h,'dwood',2.6); l.ell(x+w/2,by-h,w/2,w/2-2,rp,4.6); l.rect(x,by-h,w,h,rp,4.4,-.8); l.rect(x+w//2,by-h-6,1,h+6,rp,2.6); l.rect(x+w-6,by-h/2,3,3,'gold',7)
def body(l,x,by,w,h,rp,seed): l.plank(x,by-h,w,h,rp,12,4.2,False,.6,seed); l.rect(x,by-h,4,h,'dwood',3.4); l.rect(x+w-4,by-h,4,h,'dwood',2.4); l.rect(x-3,by-6,w+6,6,'dstone',4.4); l.rect(x-3,by-6,w+6,1,'dstone',6.6)
def tri(l,x,y,w,h,rp,seed): # とがり屋根
    l.poly([(x-10,y),(x+w+10,y),(x+w*.62,y-h),(x+w*.38,y-h)],rp,4.4,.5,-1.2)
    for k in range(1,int(h/8)): q=k*8/h; a=x-10+(w*.38+10)*q; e=x+w+10-(w*.38+10)*q; l.line(a,y-k*8,e,y-k*8,rp,2.6); [l.line(a+i*12+(k%2)*6,y-k*8,a+i*12+(k%2)*6,y-k*8+7,rp,3) for i in range(int((e-a)/12))]
    l.line(x-10,y,x+w+10,y,rp,6.6,2)
def sign(l,x,y,w,t): l.rect(x-2,y-2,w+4,24,'dgold',4); l.rect(x,y,w,20,'ebony',2.6); l.text(x+4,y+1,t,'gold',7,16)
def house(l,x,by,w,h,rp,rf,seed): body(l,x,by,w,h,rp,seed); tri(l,x,by-h,w,h*.7,rf,seed); door(l,x+10,by,20,34,('dred','dteal','violet')[seed%3]); win(l,x+w-34,by-38,22,18); l.rect(x+w*.7,by-h*1.62,10,h*.5,'dstone',4); l.rect(x+w*.7-2,by-h*1.62,14,4,'dstone',6)
def drum(l,x,by): # けいこ場＝大だいこ
    w,h=134,74; l.rect(x,by-h,w,h,'dred',4.4,-.5,.3); l.rect(x,by-h,12,h,'dred',5.8); l.rect(x+w-14,by-h,14,h,'dred',2.8); [l.line(x+i*19,by-h+10,x+i*19+9,by-12,'ivory',5.6,2) or l.line(x+i*19+9,by-12,x+i*19+19,by-h+10,'ivory',4.6,2) for i in range(7)]
    l.ell(x+w/2,by-h,w/2+5,17,'dgold',4.4); l.ell(x+w/2,by-h-3,w/2+1,14,'ivory',6); l.ell(x+w/2,by-h-3,w/2-16,9,'ivory',5.2); l.rect(x-4,by-10,w+8,10,'dgold',4.6,-.8); door(l,x+56,by,24,42,'ebony'); l.line(x+14,by-h-34,x+66,by-h-10,'wood',6,4); l.ell(x+14,by-h-35,8,7,'ivory',6.4,1); l.line(x+118,by-h-38,x+70,by-h-10,'wood',5,4); l.ell(x+118,by-h-39,8,7,'ivory',6.4,1); sign(l,x+40,by-h+8,58,'けいこ')
def metro(l,x,by): # 工房＝大きな メトロノーム
    w,h=116,148; l.poly([(x,by),(x+w,by),(x+w*.72,by-h),(x+w*.28,by-h)],'wood',4.4,.5,-.8); l.poly([(x,by),(x+12,by),(x+w*.28+8,by-h),(x+w*.28,by-h)],'wood',6); l.poly([(x+w-12,by),(x+w,by),(x+w*.72,by-h),(x+w*.72-8,by-h)],'wood',2.8); l.poly([(x+30,by-56),(x+w-30,by-56),(x+w*.64,by-h+16),(x+w*.36,by-h+16)],'ebony',2.8); [l.rect(x+w/2-9,by-66-i*9,18,1,'gold',6) for i in range(7)]
    l.line(x+w/2,by-56,x+w/2+16,by-h-8,'metal',6.6,3); l.poly([(x+w/2+4,by-98),(x+w/2+15,by-100),(x+w/2+18,by-88),(x+w/2+5,by-86)],'dgold',6); l.rect(x+w*.26,by-h-4,w*.48,8,'dgold',5); l.rect(x-5,by-9,w+10,9,'dwood',3); door(l,x+48,by-8,22,34,'dteal'); win(l,x+18,by-36,16,14,'#ff9a50'); win(l,x+w-34,by-36,16,14,'#ff9a50')
def cafe(l,x,by): # きっさ＝ひっくり返した カップ
    w=130; l.poly([(x+6,by),(x+w-6,by),(x+w-20,by-88),(x+20,by-88)],'ivory',5.4,0,-.8); l.poly([(x+6,by),(x+18,by),(x+32,by-88),(x+20,by-88)],'ivory',6.8); l.poly([(x+w-18,by),(x+w-6,by),(x+w-20,by-88),(x+w-32,by-88)],'ivory',3.6); l.ell(x+w/2,by-88,w/2-18,8,'ivory',6.8); l.ell(x+w-2,by-46,15,20,'ivory',5); l.ell(x+w-3,by-46,8,12,'ebony',2); [l.ell(x+22+i*17,by-20,4,4,'dteal',5) for i in range(6)]; l.rect(x-2,by-7,w+4,7,'dteal',4.4); door(l,x+30,by-4,22,40,'dteal'); win(l,x+72,by-46,28,20); 
    for i in range(7): l.poly([(x+18+i*14,by-62),(x+32+i*14,by-62),(x+33+i*14,by-52),(x+17+i*14,by-52)],('dred','ivory')[i%2],5.6)
    sign(l,x+36,by-84,58,'きっさ')
def horn(l,x,by): # 音の 館＝ちくおんき
    w=140; body(l,x,by,w,64,'dwood',7); l.rect(x-6,by-72,w+12,10,'dgold',4.8,-.8); l.ell(x+48,by-74,40,9,'ebony',3); l.ell(x+48,by-75,12,3,'dred',6); door(l,x+16,by,24,40,'violet'); win(l,x+60,by-42,24,18,'#c0a0ff'); win(l,x+98,by-42,24,18,'#c0a0ff')
    l.line(x+104,by-74,x+112,by-104,'dgold',5,6); l.poly([(x+106,by-100),(x+118,by-106),(x+152,by-168),(x+72,by-160)],'dgold',4.8,0,1); l.ell(x+112,by-164,42,17,'dgold',6.4); l.ell(x+112,by-165,35,13,'dgold',2.4); l.ell(x+112,by-163,12,5,'ebony',2); sign(l,x+44,by-62,66,'音の館')
def stage(l): # 広場の 合奏台
    l.ell(750,322,112,34,'dstone',3); l.ell(750,314,112,34,'wood',4.6); l.ell(750,314,104,30,'wood',5.6); l.ell(750,314,60,17,'dred',4.6); l.ell(750,314,54,15,'dred',5.4)
def gp(l): # 小さな グランドピアノ
    for q in(724,776): l.rect(q,296,5,18,'ebony',4)
    l.poly([(716,272),(784,272),(790,284),(784,298),(716,298)],'ebony',3.6); l.poly([(720,270),(782,270),(796,232),(752,226)],'ebony',4.8); l.poly([(726,268),(776,268),(788,236),(754,231)],'ebony',2.6); l.rect(716,286,70,7,'ivory',6.4); [l.rect(718+i*5,286,3,4,'ebony',2) for i in range(13) if i%7 not in(2,6)]; l.rect(716,293,70,5,'ebony',5.6)
def machi():
    W,H=1500,480; r=Room('machi',W,H); b=r.b; m=floor(b,[(0,214),(110,190),(1390,190),(1500,214),(1500,330),(1390,410),(110,410),(0,330)],'dstone',19,21,26,4.2)
    b.poly([(0,262),(1500,262),(1500,306),(0,306)],'dgold',2.6,.5); [b.rect(x,262+(x//17%2)*3,15,41,'dstone',5+((x//17)%3)*.5,0,.3) for x in range(0,1500,17)]
    for i,a in enumerate(((210,380,120,24),(520,384,140,22),(1010,384,150,22),(1310,380,110,24))): gpatch(b,*a,seed=40+i,fl=('dteal','violet'))
    r.obj(212,lambda l:stall(l,196,214,126,'dred','ivory',('gold','teal','pink','blue'),4),sh=(260,218,72,7),wall=(188,184,142,30))
    r.obj(210,lambda l:house(l,362,212,84,62,'dteal','violet',4),sh=(404,216,54,7),wall=(356,182,96,30))
    r.obj(210,lambda l:drum(l,486,212),sh=(554,216,80,8),wall=(480,182,146,30))
    r.obj(211,lambda l:house(l,652,212,80,56,'dred','dblue',8),sh=(692,216,52,7),wall=(646,182,92,30),tag=3)
    r.obj(210,lambda l:metro(l,772,212),sh=(830,216,72,8),wall=(766,182,128,30),tag=3)
    r.obj(210,lambda l:cafe(l,932,212),sh=(996,216,78,8),wall=(926,182,144,30),tag=4)
    r.obj(211,lambda l:house(l,1106,212,84,64,'violet','dred',9),sh=(1148,216,54,7),wall=(1100,182,96,30),tag=4)
    r.obj(210,lambda l:horn(l,1232,212),sh=(1302,216,82,8),wall=(1226,182,154,30),tag=5)
    r.obj(250,stage,sh=(750,326,120,34)); r.obj(312,gp,wall=(712,284,82,26))
    for x,s,k in((60,1.1,3),(1440,1.2,5)): r.obj(398,lambda l,x=x,s=s,k=k:notetree(l,x,408,s,k,'violet' if k==3 else 'dteal'),sh=(x+8,410,46,9),wall=(x-14,390,28,18))
    for i,x in enumerate((150,470,640,900,1090,1390)): r.obj(214 if i%2 else 392,lambda l,x=x,i=i:(l.rect(x-2,(214 if i%2 else 392)-74,4,74,'dgold',3.4),l.rect(x-7,(214 if i%2 else 392)-4,14,4,'dgold',4.6),lantern(l,x,(214 if i%2 else 392)-80,('dred','dgold','dteal')[i%3],('#ff8a60','#ffd070','#60e0c0')[i%3])),wall=(x-6,(206 if i%2 else 384),12,8)); r.light(x,(134 if i%2 else 312),110,('#ff9a70','#ffd080','#80f0d8')[i%3],.8)
    ln=Lay(W,H); pts=[(20,70),(340,56),(700,74),(1060,52),(1480,70)]
    for a,c in zip(pts,pts[1:]):
        wires(ln,*a,*c,16,2.4)
        for i in range(1,9): u=i/9; ln.poly([(a[0]+(c[0]-a[0])*u-6,a[1]+(c[1]-a[1])*u+64*u*(1-u)),(a[0]+(c[0]-a[0])*u+6,a[1]+(c[1]-a[1])*u+64*u*(1-u)),(a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u+64*u*(1-u)+13)],('dred','dgold','dteal','violet')[i%4],5.6)
    r.o.append((470,ln,(0,0,W,120),5)); r.light(750,280,170,'#ffe8b0',.8); walls(r,m); return r
ALL=dict(machi=machi)
