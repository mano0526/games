# 日常の 町（灯坂町）の 部屋。夕方の 光は 左から。
from paint import *
import sys
def lamp_post(l,x,by,h=92):
    l.rect(x-2,by-h,4,h,'metal',2.4); l.rect(x-2,by-h,1,h,'metal',4.6); l.rect(x-4,by-7,8,7,'metal',2); l.rect(x-1,by-h-1,16,3,'metal',2.6); l.rect(x+9,by-h+2,10,5,'metal',3); l.rect(x+10,by-h+7,8,3,'gold',7); l.glow(x+9,by-h+2,10,8,'#ffd890')
def pole(l,x,by,h=168,sp=0):   # 電柱（sp＝町の スピーカー）
    l.rect(x-4,by-h,8,h,'stone',3); l.rect(x-4,by-h,2,h,'stone',5.4); l.rect(x+2,by-h,2,h,'stone',1.6)
    for i in range(int(h/16)): l.rect(x-5,by-12-i*16,3,1,'metal',2)
    l.rect(x-5,by-34,10,14,'gold',5); [l.poly([(x-5+i*5,by-20),(x-2+i*5,by-20),(x+1+i*5,by-34),(x-2+i*5,by-34)],'dark',2) for i in range(2)]
    l.rect(x-18,by-h+12,36,3,'dwood',3); l.rect(x-14,by-h+26,28,3,'dwood',2.6)
    for a in(-16,-8,7,14): l.rect(x+a,by-h+8,3,4,'white',6)
    if sp:
        for f,yy in((-1,52),(1,46)):
            cx=x+f*7; l.poly([(cx,by-h+yy),(cx+f*17,by-h+yy-10),(cx+f*17,by-h+yy+14),(cx,by-h+yy+6)],'metal',4.8 if f<0 else 3); l.ell(cx+f*17,by-h+yy+2,4,12,'metal',2.4 if f<0 else 1.8); l.ell(cx+f*17,by-h+yy+2,2,7,'dark',2)
def wires(l,x0,y0,x1,y1,sag=16,lv=1.2):
    n=40; P=[(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n+sag*4*(i/n)*(1-i/n)) for i in range(n+1)]
    for a,b in zip(P,P[1:]): l.line(a[0],a[1],b[0],b[1],'ink',lv)
def window(l,x,y,w,h,fr='white',lit=0,cur=None,box=0,seed=0):
    l.rect(x-2,y-2,w+4,h+4,fr,3.4); l.rect(x-2,y-2,w+4,1,fr,5.6); l.rect(x-2,y+h+1,w+4,2,fr,6); l.rect(x-2,y+h+3,w+4,1,fr,1.4)
    Y,X=np.mgrid[0:h,0:w]; q=(X*.6-Y*1.0+seed*9)%34; lv=2.4+(1-Y/h)*2.2+np.where(q<6,2.0,0)+np.where((q>9)&(q<11),1.2,0); l.put(x,y,np.ones((h,w),bool),'glass',lv)
    if cur:
        for sx,f in((x,1),(x+w-1,-1)):
            for i in range(int(w*.28)): l.rect(sx+f*i,y,1,h-(i//2),cur,4.6-(i%3)*1.0)
    l.rect(x+w//2-1,y,2,h,fr,4.6); l.rect(x,y+h//2,w,1,fr,4.2); l.rect(x,y,w,1,'dark',3)
    if lit: l.glow(x,y,w,h,'#ffcf82',.95)
    if box:
        l.rect(x-3,y+h+4,w+6,6,'wood',3.4); l.rect(x-3,y+h+4,w+6,1,'wood',5.4); l.foliage(x+w/2,y+h+2,w/2+2,5,'leaf',seed,12,3.8,(2,4)); R=rnd(seed)
        for i in range(w//4): l.rect(x+R.integers(0,w),y+h-3+R.integers(0,6),2,2,('sakura','red','gold')[i%3],6)
def door(l,x,y,w,h,rp='wood',glass=1,knob=1,lit=0):
    l.rect(x-3,y-3,w+6,h+3,rp,1.8); l.rect(x-3,y-3,w+6,1,rp,4.6); l.plank(x,y,w,h,rp,6,4,False,.5,x,99)
    if glass: l.rect(x+4,y+6,w-8,h*.4,rp,1.4); Y,X=np.mgrid[0:int(h*.4)-2,0:w-10]; l.put(x+5,y+7,np.ones(Y.shape,bool),'glass',3+((X-Y)%14<4)*2.4); l.rect(x+w//2-1,y+7,2,h*.4-2,rp,3); (lit and l.glow(x+5,y+7,w-10,h*.4-2,'#ffcf82'))
    if knob: l.rect(x+w-6,y+h*.58,2,4,'gold',6.4)
def awning(l,x,y,w,d,a='red',b='white',sw=8):
    for i in range(w):
        c=a if (i//sw)%2==0 else b; sh=((i%sw)/sw-.4)*-1.2; k=int(2*abs(np.sin((i%sw)/sw*np.pi))); l.rect(x+i,y,1,d+k,c,4.6+sh,1.2); l.rect(x+i,y+d+k-1,1,1,c,2.4)
    l.add(x,y+d+3,w,10,np.linspace(-2.4,-.4,10)[:,None]); l.rect(x,y,w,1,a,2)
def eave(l,x,y,w,d=9): l.add(x,y,w,d,np.linspace(-2.4,-.3,d)[:,None])
def pot(l,x,by,s=1,fl=None,seed=0):
    l.poly([(x-5*s,by-8*s),(x+5*s,by-8*s),(x+4*s,by),(x-4*s,by)],'red',3.6); l.rect(x-5*s,by-9*s,10*s,2,'red',5.4); l.foliage(x,by-14*s,7*s,8*s,'leaf',seed,int(14*s),3.8,(2.5,4.5))
    if fl: R=rnd(seed); [l.rect(int(x+R.integers(-6,6)*s),int(by-14*s+R.integers(-6,5)*s),2,2,fl,6) for _ in range(6)]
def tree(l,x,by,s=1,rp='ginkgo',seed=0,h=60):
    for i in range(int(h*s)): 
        w=4*s*(1+.5*(i/(h*s)<.12)); l.rect(x-w,by-i,w*2,1,'dwood',3.4); l.rect(x-w,by-i,max(1,w*.6),1,'dwood',5); l.rect(x+w*.4,by-i,max(1,w*.6),1,'dwood',2)
    l.line(x,by-h*.6*s,x-16*s,by-h*1.1*s,'dwood',3,3); l.line(x,by-h*.7*s,x+18*s,by-h*1.2*s,'dwood',2.4,3); l.foliage(x,by-(h+26)*s,38*s,34*s,rp,seed,int(130*s),3.5,(5,9))
def vend(l,x,by):
    l.rect(x,by-52,26,52,'red',4,-.8); l.rect(x,by-52,2,52,'red',5.6); l.rect(x+23,by-52,3,52,'red',2.2); l.rect(x+3,by-48,17,24,'white',6); R=rnd(x)
    for j in range(3):
        for i in range(4): l.rect(x+4+i*4,by-46+j*7,3,5,('teal','gold','blue','pink','red')[(i*2+j)%5],4.6); l.rect(x+4+i*4,by-46+j*7,1,5,'white',6)
        l.rect(x+3,by-41+j*7,17,1,'metal',3)
    l.rect(x+4,by-14,15,8,'dark',2); l.rect(x+20,by-34,2,8,'metal',5); l.rect(x,by-2,26,2,'dark',2); l.glow(x+3,by-48,17,24,'#fff2d8',.95)
def shrub(l,x,by,w,h=16,rp='leaf',seed=0): l.foliage(x,by-h/2,w/2,h/2+1,rp,seed,int(w*h/22),3.6,(3,6))
NIGHT=0
def sunset(l,w,h,seed=3):   # 夕焼けの 空と 遠い 山（NIGHT＝夜空）
    if NIGHT:
        Y,X=np.mgrid[0:h,0:w]; n2=noise2(w,h,150,16,seed+1); l.put(0,0,np.ones((h,w),bool),'blue',np.linspace(.5,2.7,h)[:,None]+np.where(n2>.3,.6,0)); q=rnd(seed)
        for i in range(max(3,w*h//900)): l.rect(int(q.integers(0,w)),int(q.integers(0,max(2,int(h*.6)))),1,1,'white',4+2.4*q.random())
        for k,(b,a,lv) in enumerate(((.62,16,1.0),(.8,11,.4))):
            q=noise(w,1,90-k*30,seed+5+k,4)[0]*a+h*b; m=Y>q[None]; l.put(0,0,m,'blue' if k==0 else 'rgreen',lv+noise(w,h,7,seed+9+k,2)*.35)
        return
    Y,X=np.mgrid[0:h,0:w]; n=noise(w,h,(60),seed,4)[:h,:w]; n2=noise2(w,h,150,16,seed+1); l.put(0,0,np.ones((h,w),bool),'sky',np.linspace(1.6,6.4,h)[:,None]+np.where(n2>.22,1.3,0)+np.where(n2>.42,.8,0)-np.where(n2<-.4,.8,0))
    for k,(b,a,lv) in enumerate(((.62,16,1.9),(.8,11,1.1))): 
        q=noise(w,1,90-k*30,seed+5+k,4)[0]*a+h*b; m=Y>q[None]; l.put(0,0,m,'blue' if k==0 else 'rgreen',(lv+1.6-(Y-q[None])*.03)+noise(w,h,7,seed+9+k,2)*.7)
# ---------------------------------------------------------------- 商店街
def street():
    W,H=1760,440; r=Room('street',W,H); b=r.b; sunset(b,W,150)
    G=236   # 建物の 足もと
    # 地面
    b.cobble(0,G-2,W,30,'curb',13,4.6,.6,3); b.rect(0,G+27,W,2,'curb',6.4); b.rect(0,G+29,W,4,'curb',2)
    b.rect(0,G+33,W,86,'road',4.2,0,.7,5); n=noise(W,86,5,8,2); b.add(0,G+33,W,86,np.where(n>.45,.8,np.where(n<-.5,-.8,0))); b.add(0,G+33,W,10,np.linspace(-1.2,0,10)[:,None])
    R=rnd(12)
    for i in range(18): x0,y0=R.integers(0,W),R.integers(G+40,G+112); P=[(x0,y0)]; [P.append((P[-1][0]+R.integers(4,12),P[-1][1]+R.integers(-4,5))) for _ in range(R.integers(2,6))]; [b.line(*p,*q,'road',2.4) for p,q in zip(P,P[1:])]
    for i in range(0,W,64): b.rect(i+R.integers(-1,2),G+74,34,3,'white',5.2,0,1.6,i)
    for x in(330,1180): b.ell(x,G+96,13,7,'metal',2.4); b.ell(x,G+95,11,5.6,'metal',3.6); [b.line(x-9+j*4,G+91,x-7+j*4,G+99,'metal',2.2) for j in range(5)]
    b.rect(0,G+119,W,4,'curb',6.2); b.rect(0,G+123,W,3,'curb',2.2); b.cobble(0,G+126,W,H-G-126,'curb',12,4.2,.7,9)
    # 横断歩道
    for i in range(6): b.rect(1500+i*16,G+36,9,80,'white',5.4,0,1.4,i)
    def base(x,w): b.add(x,G-4,w,4,-1.2); b.add(x-2,G,w+30,7,np.linspace(-2.2,-.4,7)[:,None])
    # 1 ナルの家
    x=30; w=196; b.roof(x-10,34,w+20,46,'rblue',9,7,4.2,1,16); b.rect(x-10,80,w+20,3,'rblue',1.6); b.rect(x,83,w,G-83,'cream',4.6,-.6,.5,1); eave(b,x,83,w,12)
    for q in(0,64,128,192): b.rect(x+q,83,4,G-83,'dwood',3); b.rect(x+q,83,1,G-83,'dwood',4.6)
    b.rect(x,150,w,5,'dwood',3); b.rect(x,150,w,1,'dwood',5); b.roof(x-4,146,w+8,13,'rblue',9,6,4,2,4); eave(b,x,160,w,8); b.brick(x,G-20,w,20,'stone',14,7,4,.8)
    window(b,x+18,98,34,34,'dwood',1,'pink',1,1); window(b,x+84,98,34,34,'dwood',0,'blue',1,2); window(b,x+146,98,30,34,'dwood',1,'cream',0,3); window(b,x+14,172,42,34,'dwood',1,'cream',1,4); window(b,x+142,172,40,32,'dwood',1,'pink',0,5)
    door(b,x+82,176,30,G-176,'teal',1,1,1); b.rect(x+76,G-4,42,4,'stone',5); b.rect(x+72,G,50,3,'stone',4); b.rect(x+70,166,54,5,'rblue',3.4); b.rect(x+70,166,54,1,'rblue',5.6); b.rect(x+116,184,5,7,'gold',6.6); b.glow(x+116,184,5,7,'#ffd890'); b.rect(x+63,190,12,9,'red',4.4); b.rect(x+63,190,12,1,'red',6); b.rect(x+65,193,7,1,'dark',2); base(x,w)
    b.rect(x+40,18,14,26,'red',3.4,0,.6); b.rect(x+38,16,18,4,'red',5)
    # 2 細い 家と 路地
    x=246; b.brick(x-20,120,26,G-120,'stone',14,7,2.2,.6,1.2,77); b.cobble(x-20,G-22,24,24,'stone',9,2.6); 
    w=108; b.roof(x-6,58,w+12,38,'rred',8,6,4.2,3,12); b.rect(x,96,w,G-96,'white',4.4,-.8,.6,4); eave(b,x,96,w,12); b.plank(x,G-50,w,50,'dwood',9,3.6,True,.7,4); window(b,x+14,112,30,30,'white',0,'teal',1,7); window(b,x+64,112,30,30,'white',1,'teal',0,8); door(b,x+12,178,28,G-178,'dwood',1,1); window(b,x+58,176,36,28,'dwood',1,None,0,9); b.rect(x+50,G-54,50,2,'dwood',5.4); base(x,w)
    b.brick(352,110,38,G-110,'stone',14,7,2.2,.6,1.2,81)
    # 3 パンのミナト
    x=386; w=214; b.roof(x-8,48,w+16,42,'rred',9,7,4.6,5,14); b.brick(x,90,w,G-90,'red',13,7,4.4,1,1.5,6); eave(b,x,90,w,12); window(b,x+20,106,36,32,'white',1,'cream',1,11); window(b,x+88,106,36,32,'white',1,'cream',1,12); window(b,x+156,106,36,32,'white',0,'cream',1,13)
    b.rect(x+10,150,w-20,20,'dwood',2.6); b.rect(x+10,150,w-20,1,'gold',6); b.rect(x+10,169,w-20,1,'gold',4); b.text(x+58,151,'パンのミナト','gold',6.6,16)
    b.rect(x+14,178,112,G-182,'wood',2.6); Y,X=np.mgrid[0:44,0:104]; b.put(x+18,182,np.ones((44,104),bool),'glass',4.6+((X*.7-Y)%40<7)*1.6); b.glow(x+18,182,104,44,'#ffd68c',.9)
    for j,yy in enumerate((203,222)):
        b.rect(x+18,yy,104,3,'wood',4.6)
        for i in range(9): q=rnd(i+j*10); xx=x+22+i*11; (b.ell(xx+4,yy-4,5,4,'gold',4.6,1) if (i+j)%3 else b.rect(xx,yy-8,8,8,'wood',5.2,1.4)); b.line(xx+2,yy-6,xx+5,yy-3,'gold',6.4)
    door(b,x+146,180,34,G-180,'wood',1,1,1); b.rect(x+184,196,18,22,'dwood',3); b.rect(x+186,198,14,18,'dark',3); [b.rect(x+188,201+i*4,9-i%2*3,1,'white',5) for i in range(4)]; awning(b,x+6,170,w-12,14,'red','white',9); base(x,w)
    # 4 路地（木箱・自転車）
    b.brick(600,110,40,G-110,'stone',14,7,2.2,.6,1.2,78); b.rect(1010,120,16,G-120,'stone',1.8,0,.6); b.brick(0,130,32,G-130,'stone',14,7,2.4,.7,1.3,79); b.cobble(600,G-26,40,28,'stone',9,2.8,.7,4)
    # 5 だがし すずや
    x=640; w=190; b.roof(x-12,66,w+24,40,'rblue',10,8,3.4,8,10); b.plank(x,106,w,G-106,'dwood',10,3.8,True,.8,6); eave(b,x,106,w,14); window(b,x+22,118,40,26,'dwood',1,None,0,14); window(b,x+120,118,40,26,'dwood',0,None,0,15)
    b.rect(x+58,146,76,22,'wood',4.8,0,.6); b.rect(x+58,146,76,1,'wood',6.4); b.rect(x+58,167,76,1,'wood',2); b.text(x+64,148,'すずや','ink',1.4,16); b.text(x+116,151,'菓','red',3.6,14); b.roof(x-6,170,w+12,12,'rblue',10,6,3.6,9,3)
    b.rect(x+8,184,w-16,G-184,'dark',2.4); b.glow(x+8,184,w-16,G-190,'#d88a4a',.5)
    for j,yy in enumerate((200,212,224)):
        b.rect(x+12,yy,70,2,'wood',4.4); R=rnd(j+40)
        for i in range(11): c=('pink','gold','teal','red','white','blue')[R.integers(0,6)]; hh=int(R.integers(5,9)); b.rect(x+14+i*6,yy-hh,5,hh,c,4.8); b.rect(x+14+i*6,yy-hh,1,hh,c,6.2)
    for i in range(5): b.rect(x+92+i*14,184,12,15-(i%2)*2,'blue',3.4,0,.6,i); b.rect(x+92+i*14,184,1,14,'blue',5); 
    b.text(x+100,183,'すずや','white',6.4,12); base(x,w)
    # 6 海の 見える 石段
    x=842; w=170; b.put(x,118,np.ones((G-118,w),bool),'blue' if NIGHT else 'sea',(np.linspace(2.4,.9,G-118) if NIGHT else np.linspace(5.6,2.6,G-118))[:,None]+np.where(noise2(w,G-118,22,2.2,33)>.1,1.3,-.2)); sx=x+58
    b.ell(sx,96 if NIGHT else 112,11 if NIGHT else 15,11 if NIGHT else 15,'white' if NIGHT else 'sky',7.4); NIGHT and b.glow(sx-11,85,22,22,'#cfe0ff',.8)
    for i in range(24): q=rnd(i+3); ww=int(4+q.integers(2,16)*(1+i*.05)); b.rect(sx-ww//2+int(q.integers(-3,4)),120+i*4,ww,1,*(('white',4.4) if NIGHT else ('sea',7)))
    for i,(xx,hh) in enumerate(((x+8,18),(x+26,12),(x+112,16),(x+132,24),(x+152,14))): b.rect(xx,196-hh,18,hh+8,'plaster',2.4,-.6); b.roof(xx-2,190-hh,22,9,'rred',5,4,2.6,i); b.rect(xx+6,196-hh+6,4,4,'gold',6); b.glow(xx+6,196-hh+6,4,4,'#ffd890')
    b.rect(x+92,132,2,34,'white',5); b.poly([(x+94,134),(x+94,158),(x+108,158)],'white',6); b.poly([(x+82,164),(x+112,164),(x+106,171),(x+88,171)],'red',3.6)
    b.brick(x,204,w,G-204,'stone',15,8,4,.9,1.6,20); 
    for i in range(8): b.rect(x+52+i*1,204+i*4,66-i*2,4,'stone',5.6-i*.12); b.rect(x+52+i*1,207+i*4,66-i*2,1,'stone',2.2)
    # 7 とこや
    x=1024; w=132; b.rect(x,84,w,G-84,'teal',4.4,-.8,.5,9); b.rect(x-4,78,w+8,8,'white',4.6); b.rect(x-4,78,w+8,1,'white',6.6); b.rect(x-4,85,w+8,2,'white',2.4); eave(b,x,87,w,9)
    for i in range(0,w,11): b.rect(x+i,87,1,G-87,'teal',3.2)
    b.rect(x+14,98,w-28,20,'white',5.6); b.rect(x+14,117,w-28,1,'white',3); b.text(x+36,99,'理容カモメ' [:5],'red',3,14); window(b,x+14,130,40,26,'white',1,'cream',1,21); window(b,x+76,130,40,26,'white',0,'cream',1,22); b.rect(x+14,172,56,48,'white',3); Y,X=np.mgrid[0:44,0:52]; b.put(x+16,174,np.ones((44,52),bool),'glass',3.6+((X-Y)%30<6)*2); b.glow(x+16,174,52,44,'#ffe2b0',.75); b.ell(x+42,204,10,6,'red',4); b.rect(x+36,190,12,14,'red',4.6); b.rect(x+40,210,4,8,'metal',4)
    door(b,x+82,178,28,G-178,'white',1,1,1); b.rect(x+116,176,9,34,'white',5); 
    for i in range(34): b.rect(x+117,176+i,7,1,('red','white','blue','white')[((i+0)//4)%4],4.8 if i%4 else 5.6); [b.rect(x+117+j,176+i,1,1,('red','white','blue','white')[((i+j)//4)%4],5) for j in range(7)]
    b.rect(x+115,173,11,4,'metal',5); b.rect(x+115,210,11,4,'metal',3); base(x,w)
    # 8 本屋と つた
    x=1176; w=168; b.roof(x-8,44,w+16,40,'rgreen',9,7,4.2,12,12); b.rect(x,84,w,G-84,'plaster',4.6,-.8,.6,12); eave(b,x,84,w,12); b.brick(x,G-26,w,26,'stone',13,7,4.2,.9,1.5,31); window(b,x+20,100,30,34,'dwood',1,'red',1,31); window(b,x+70,100,30,34,'dwood',1,'red',0,32); window(b,x+120,100,30,34,'dwood',0,'red',1,33); b.foliage(x+w-12,120,18,38,'leaf',5,60,3.2,(4,6)); b.foliage(x+w-4,180,12,50,'leaf',6,50,3.,(4,6))
    b.rect(x+14,150,120,18,'rgreen',2.6); b.rect(x+14,150,120,1,'gold',5); b.text(x+40,151,'古書 あかね','gold',6.4,14); b.rect(x+12,172,82,46,'dwood',2.6); b.rect(x+15,175,76,40,'dark',3); b.glow(x+15,175,76,40,'#e8a860',.6)
    for j in range(3):
        R=rnd(j+70); xx=x+17
        while xx<x+88: ww=int(R.integers(2,5)); hh=int(R.integers(8,12)); b.rect(xx,187+j*13-hh,ww,hh,('red','blue','rgreen','gold','cream','violet')[R.integers(0,6)],4.2); xx+=ww
        b.rect(x+15,187+j*13,76,2,'wood',4)
    door(b,x+106,176,30,G-176,'dwood',1,1,1); awning(b,x+8,168,92,10,'rgreen','cream',7); base(x,w)
    # 9 広場と 学校への 道
    x=1344; b.grass(x,150,W-x,G-150,'grass',3.4,3,den=.04,fl=('white','gold')); b.brick(x,198,150,G-198,'stone',16,8,4.4,.8,1.5,40); b.rect(x,194,150,5,'curb',6); b.rect(x,199,150,1,'curb',2)
    b.foliage(x+44,160,66,42,'leaf',21,150,3.1,(5,9)); b.foliage(x+128,168,50,34,'leaf',22,100,3.3,(5,8)); 
    for i in range(20): yy=236-i*4.4; b.cobble(1520+i*1.4,yy-5,120-i*2.8,6,'curb',10,5-.05*i,.5,i)
    b.foliage(1700,150,64,56,'leaf',23,190,3.1,(5,9)); b.brick(1660,206,100,G-206,'stone',16,8,4.2,.8,1.5,41); b.rect(1660,202,100,5,'curb',6)
    b.rect(1500,150,12,G-150,'stone',4,0,.8); b.rect(1498,146,16,6,'stone',5.6); b.rect(1650,150,12,G-150,'stone',4,0,.8); b.rect(1648,146,16,6,'stone',5.6); b.rect(1503,172,6,42,'white',5.6); [b.rect(1504,176+i*9,4,5,'ink',1.6) for i in range(4)]
    # 前後の ある物
    def O(by,f,sh=None,wall=None,**k): r.obj(by,f,True,sh,wall,**k)
    for px_,sp in((236,0),(618,0),(1008,0),(1352,1)): O(G+22,lambda l,px_=px_,sp=sp:pole(l,px_,G+22,176,sp),(px_+16,G+24,26,5,-1.3),(px_-5,G+14,10,8))
    w1=Lay(W,H)
    for a,c in((236,618),(618,1008),(1008,1352)): wires(w1,a+16,G+22-164,c+16,G+22-164,20); wires(w1,a-14,G+22-150,c-14,G+22-150,24); 
    wires(w1,-20,66,236,G+22-164,14); wires(w1,1352,G+22-164,1790,60,20); r.o.append((G+21,w1,(0,0,W,200),None))
    O(G+5,lambda l:vend(l,356,G+8),(376,G+9,20,4),(354,G-2,30,12)); O(G+6,lambda l:(pot(l,120,G+8,1,'red',3)),(122,G+8,9,3),(112,G,16,8)); O(G+6,lambda l:pot(l,46,G+8,1.2,'gold',4),(48,G+8,9,3),(38,G,18,8)); O(G+6,lambda l:pot(l,398,G+8,1,'sakura',5),(400,G+8,9,3),(390,G,16,8)); O(G+6,lambda l:pot(l,520,G+8,1,None,6),(522,G+8,9,3),(512,G,16,8)); O(G+6,lambda l:pot(l,1144,G+8,1,'sakura',7),(1146,G+8,9,3),(1136,G,16,8))
    def crate(l,x,by,seed=0): l.plank(x,by-18,24,18,'wood',6,4.2,True,.8,seed); l.rect(x,by-18,2,18,'wood',5.6); l.rect(x+22,by-18,2,18,'wood',2.4); [l.ell(x+4+i*5,by-19-(i%2),3.4,3,('red','gold','rgreen')[seed%3],5,1) for i in range(4)]
    O(G+8,lambda l:(crate(l,652,G+10,1),crate(l,678,G+10,2)),(684,G+11,30,4),(650,G,54,10)); O(G+8,lambda l:(l.rect(716,G-24,14,24,'red',4.4),l.rect(716,G-24,2,24,'red',6),l.rect(718,G-34,10,10,'glass',5),[l.ell(720+i%3*3,G-30+i//3*3,1.6,1.6,('pink','gold','blue')[i%3],5.6) for i in range(6)],l.rect(720,G-12,6,5,'dark',2)),(726,G+2,12,3),(714,G-6,18,10))
    def bench(l,x,by): l.plank(x,by-14,52,5,'wood',5,4.8,True,.5,2); l.plank(x,by-26,52,8,'wood',4,4.2,True,.5,3); [l.rect(x+q,by-26,3,26,'metal',2.4) for q in(3,46)]
    O(G+18,lambda l:bench(l,890,G+20),(918,G+21,30,4),(888,G+8,56,12)); O(G+16,lambda l:lamp_post(l,836,G+18),(846,G+19,16,4),(832,G+10,8,8)); O(G+16,lambda l:lamp_post(l,1168,G+18),(1178,G+19,16,4),(1164,G+10,8,8)); O(G+16,lambda l:lamp_post(l,366-90,G+18),(286,G+19,16,4),(272,G+10,8,8))
    for x_,s in((214,1),(566,2),(986,3),(1306,4),(1640,5)): O(H-34,lambda l,x_=x_,s=s:tree(l,x_,H-34,1.05,'ginkgo',s,58),(x_+30,H-32,44,9,-1.5),(x_-9,H-46,18,12))
    def noticeb(l): l.rect(1384,G-46,4,58,'dwood',3); l.rect(1444,G-46,4,58,'dwood',3); l.rect(1380,G-50,72,40,'wood',4); l.rect(1384,G-46,64,32,'rgreen',3.6,0,.5); l.roof(1376,G-58,80,9,'rred',7,5,4); [l.rect(*q,'white',6) for q in((1388,G-42,16,20),(1408,G-40,18,12),(1430,G-43,14,16))]; [l.rect(q[0]+2,q[1]+3+i*3,q[2],1,'ink',3) for q in((1388,G-42,11),(1408,G-40,13),(1430,G-43,9)) for i in range(3)]; l.rect(1408,G-24,18,7,'pink',5); [l.rect(x,y,2,2,'red',5) for x,y in((1395,G-43),(1416,G-41),(1436,G-44))]
    O(G+10,noticeb,(1424,G+13,46,5),(1380,G+2,72,10))
    # 手前の 生けがきと 柵
    for i,x_ in enumerate(range(0,W,150)):
        if not 700<x_<760: O(H+2,lambda l,x_=x_,i=i:(l.foliage(x_+46,H-3,64,15,'leaf',50+i,70,3.0,(4,7)),[l.rect(x_+rnd(i*9+j).integers(-10,100),H-14+rnd(i*9+j+5).integers(0,9),2,2,('sakura','white','gold')[i%3],6.4) for j in range(10)]))
    # 落ち葉
    R=rnd(88)
    for i in range(420):
        c=[214,566,986,1306,1640][R.integers(0,5)]+int(R.normal(16,46)); y=int(np.clip(R.normal(H-44,26),G+6,H-3)); 
        if 0<=c<W-1: b.px(c,y,'ginkgo',5.6-R.random()*2.4); b.px(c+1,y,'ginkgo',4.4)
    # 建物と 木の 長い 影（日は 左から）
    for x0,h_ in((226,70),(600,60),(1156,50)): b.shadow([(x0,G),(x0+h_,G+30),(x0+h_+30,G+30),(x0+40,G)],-.9)
    r.w_(0,0,1518,G+2); r.w_(1644,0,W-1644,G+2); r.w_(0,H-20,W,20); r.w_(-10,0,10,H); r.w_(W,0,10,H)
    for x_,y_ in((845,G-70),(1177,G-70),(285,G-70)): r.light(x_+0,y_+4,70,'#ffcf80',.7)
    for x_,y_,q in((372,G-24,60),(480,204,90),(735,212,80),(1068,200,70),(1230,196,70),(1465-1365+18,190,50)): r.light(x_,y_,q,'#ffbe6a',.55)
    return r
if __name__=='__main__':
    import rooms
