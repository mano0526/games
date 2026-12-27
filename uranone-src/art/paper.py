# 第2章：広場・図書館・闇の 世界「余白の海」（インクの 海に うかぶ 紙の 島）
from town import *
import town,indoor
from indoor import shell,box,win,frame,sunpatch,rug
from dark import walls,fly
for n,*c in [('pap','#241c3e','#5a4a78','#a08fae','#dccbc4','#fff4de'),('pline','#2e2048','#6a4a78','#b0809a','#dca8a4','#f6d8c4'),('pblue','#1c2050','#3c4a90','#6f86c4','#a6bce0','#dceaf6'),('lead','#0c0a20','#2a2850','#56588c','#8f94c4','#d4dcf4'),('eras','#3a2a5a','#8a6a9c','#dcb0c4','#f8dcdc','#ffffff'),('mdn','#0a1a26','#123c48','#1f6a6e','#54a89c','#c0ecd0')]: ramp(n,*c)
CV=('red','blue','teal','gold','pink','rgreen','violet','dred')
def sheet(b,P,seed=1,edge=24,kind='grid',lv=4.7,cover='dred'):   # 紙の 島。ふち＝ページの 重なりと 表紙
    m=b._m(0,0,b.w-1,b.h-1,lambda d:d.polygon(P,fill=1))[:b.h,:b.w]; H,W=b.h,b.w
    for k in range(edge,0,-1):
        s=np.zeros_like(m); s[k:]=m[:-k]; s&=~m
        if k>edge-5: b.put(0,0,s,cover,2.6 if k<edge else 1.4)
        else: b.put(0,0,s,'pap',(3.6 if k%2 else 2.3)-k*.05+noise(W,H,18,seed+k,2)*.5)
    n=noise(W,H,60,seed)*.55+noise(W,H,7,seed+3,2)*.22; b.put(0,0,m,'pap',lv+n); Y,X=np.mgrid[0:H,0:W]
    if kind=='grid':   # 原稿用紙
        g=((X%22==0)|(X%22==17)|(Y%22==0))&m; b.put(0,0,g,'pline',lv-.7+n)
    elif kind=='line': g=(Y%16==0)&m; b.put(0,0,g,'pblue',lv-.4+n); g=(abs(X-90)<1)&m; b.put(0,0,g,'pline',lv-.4)
    elif kind=='tile':
        cs=26; a,c=X//cs,Y//16; id_=rnd(seed).random((c.max()+1,a.max()+1))[c,a]; l=lv-.6+(id_-.5)*1.3+((a+c)%2)*.7+n; l=np.where((X%cs==0)|(Y%16==0),lv-2,l); b.put(0,0,m,'lead',l)
    up=np.zeros_like(m); up[1:]=m[:-1]; b.put(0,0,m&~up,'pap',6.8); dn=np.zeros_like(m); dn[:-1]=m[1:]; b.put(0,0,m&~dn,'pap',6.6); lf=m&~np.pad(m,((0,0),(1,0)))[:,:-1]; b.put(0,0,lf,'pap',6.4); return m
def scrib(b,x,y,w,n,seed=0,rp='lead',lv=2.6):   # 床の 字（けされた ところは 黒い 帯）
    R=rnd(seed)
    for i in range(n):
        xx=x
        while xx<x+w-6:
            k=int(R.integers(5,9)); q=R.random()
            if q<.12: b.rect(xx,y+i*22-1,k*3,11,'ink',.8); xx+=k*3+3; continue
            for _ in range(4): b.line(xx+R.integers(0,k),y+i*22+R.integers(0,9),xx+R.integers(0,k),y+i*22+R.integers(0,9),rp,lv)
            xx+=k+4
def blot(b,x,y,r,seed=0):   # インクの しみ
    P=[]; R=rnd(seed); [P.append((x+np.cos(a)*r*(.7+R.random()*.6),y+np.sin(a)*r*.5*(.7+R.random()*.6))) for a in np.arange(18)*np.pi/9]; b.poly(P,'lead',.7); b.ell(x-r*.25,y-r*.18,r*.22,r*.08,'lead',4.6); [b.ell(x+R.integers(-r*1.6,r*1.6),y+R.integers(-r,r)*.7,2+R.random()*3,1.6,'lead',.8) for _ in range(6)]
def tome(l,x,y,w,h,c,lv=4,open_=0):   # よこに 寝た 本（正面＝小口）
    l.rect(x,y,w,h,c,lv-.4); l.rect(x,y,w,2,c,lv+2); l.rect(x,y+h-2,w,2,c,lv-1.8); l.rect(x+3,y+3,w-6,h-6,'pap',4.6); [l.rect(x+3,y+3+j,w-6,1,'pap',3.4) for j in range(1,h-6,3)]; l.rect(x,y,4,h,c,lv+.6); l.rect(x,y,1,h,c,lv+2.4)
def stack(l,x,by,n=5,w=60,seed=0):   # 本の 山
    R=rnd(seed+int(x)); y=by
    for i in range(n): h=int(R.integers(9,15)); ww=int(w-i*3+R.integers(-6,7)); y-=h; tome(l,int(x-ww/2+R.integers(-4,5)),y,ww,h,CV[R.integers(0,8)],4)
    return y
def spine(l,x,by,w,h,c,seed=0):   # 立った 大きな 本（背）
    l.rect(x,by-h,w,h,c,4,-.8,.4,seed); l.rect(x,by-h,3,h,c,6); l.rect(x+w-5,by-h,5,h,c,2.4); l.rect(x,by-h,w,2,c,6.6)
    for q in(.1,.16,.8,.86): l.rect(x+2,by-h+h*q,w-4,2,'gold',5.4)
    if w>18: l.rect(x+5,by-h+h*.3,w-10,h*.34,'pap',5.4); R=rnd(seed); [l.rect(x+w/2-3,by-h+h*.33+j*8,6,5,'lead',2 if R.random()<.6 else 1) for j in range(int(h*.28/8))]
def shelfwall(l,x0,x1,by,h=96,seed=0):   # 本の 絶壁
    R=rnd(seed); x=x0
    while x<x1: w=int(R.integers(14,34)); spine(l,x,by,min(w,x1-x+4),int(h*(.72+R.random()*.4)),CV[R.integers(0,8)],int(R.integers(0,99))); x+=w
def lampd(l,x,by,f=1,h=96,c='#ffd890'):   # 机の 灯り（街灯の かわり）
    l.ell(x,by-3,15,6,'mdn',3); l.ell(x,by-5,13,5,'mdn',5); l.line(x,by-6,x-f*9,by-h*.52,'gold',4,3); l.line(x-f*9,by-h*.52,x+f*12,by-h,'gold',4.4,3); l.ell(x-f*9,by-h*.52,4,4,'gold',6)
    l.poly([(x+f*4,by-h-8),(x+f*22,by-h-10),(x+f*44,by-h+22),(x+f*8,by-h+26)],'mdn',4.2,0,.8); l.line(x+f*6,by-h-6,x+f*24,by-h-8,'mdn',6.6); l.poly([(x+f*44,by-h+21),(x+f*8,by-h+25),(x+f*12,by-h+29),(x+f*40,by-h+26)],'gold',7); l.glow(int(min(x+f*8,x+f*44)),by-h+20,36,10,c)
def pencil(l,x,by,h=80,c='gold',w=9):   # 立った えんぴつ
    l.rect(x,by-h,w,h,c,4.2); l.rect(x,by-h,2,h,c,6.2); l.rect(x+w-3,by-h,3,h,c,2.4); l.rect(x,by-8,w,8,'eras',5); l.rect(x,by-11,w,3,'metal',5); l.poly([(x,by-h),(x+w,by-h),(x+w/2,by-h-16)],'cream',5); l.poly([(x+w*.3,by-h-10),(x+w*.7,by-h-10),(x+w/2,by-h-17)],'lead',1.4)
def eraser(l,x,by,w=34,h=20): l.rect(x,by-h-7,w,7,'eras',6.4); l.rect(x,by-h,w,h,'eras',5); l.rect(x+w*.42,by-h-7,w*.58,h+7,'blue',4); l.rect(x+w*.42,by-h-7,w*.58,7,'blue',5.6); l.rect(x+w*.42,by-h*.55,w*.58,4,'white',6); l.rect(x,by-1,w,1,'eras',2)
def ptree(l,x,by,s=1,seed=0,rp='sakura'):   # 紙の 木：巻いた 紙の 幹に、ちぎった ページの 葉
    for i in range(int(66*s)): w=5.5*s*(1.4-i/(110*s)); o=np.sin(i*.07)*4*s; l.rect(x-w+o,by-i,w*2,1,'pap',3.6+(i%9<2)*-1.2); l.rect(x-w+o,by-i,2,1,'pap',6)
    for dx,dy in((-32,92),(28,100),(-12,112),(40,80)): l.line(x+2*s,by-54*s,x+dx*s,by-dy*s,'pap',4,3)
    R=rnd(seed)
    for dx,dy,rr in((-32,94,22),(30,100,23),(-4,116,25),(46,82,15),(-10,90,22)):
        for _ in range(int(30*s)):
            a,q=R.random()*6.28,R.random()**.5; X,Y=x+dx*s+np.cos(a)*q*rr*s,by-dy*s+np.sin(a)*q*rr*.8*s; z=4+R.random()*5; t=R.random()*3; lit=5.8-(Y-(by-dy*s))/(rr*s)*1.5-(X-(x+dx*s))/(rr*s)*.6; P=[(X+np.cos(t+k*1.57)*z,Y+np.sin(t+k*1.57)*z*.7) for k in range(4)]; l.poly(P,rp if R.random()<.35 else 'pap',lit+R.random()-.5); l.line(*P[0],*P[1],'pap',2.6)
def bookhouse(l,x,by,w,h,roof='red',seed=0,sign=None,lit=1):   # 本の 家：ふせた 本が 屋根
    l.rect(x,by-h,w,h,'pap',4.2,-.8,.4,seed); [l.rect(x,by-h+j,w,1,'pap',3.2) for j in range(4,h,5)]; l.rect(x,by-h,3,h,'pap',6); l.rect(x+w-7,by-h,7,h,'pap',2.6); l.add(x,by-h,w,14,np.linspace(-2.4,0,14)[:,None])
    ox=16; ty=by-h-w*.42; l.poly([(x-ox,by-h+6),(x+w/2,ty),(x+w/2,ty+9),(x-ox+4,by-h+14)],'pap',5.6); l.poly([(x+w+ox,by-h+6),(x+w/2,ty),(x+w/2,ty+9),(x+w+ox-4,by-h+14)],'pap',3.8)
    l.poly([(x-ox-3,by-h+3),(x+w/2,ty-9),(x+w/2,ty),(x-ox,by-h+10)],roof,5.6); l.poly([(x+w+ox+3,by-h+3),(x+w/2,ty-9),(x+w/2,ty),(x+w+ox,by-h+10)],roof,3); l.poly([(x+4,by-h),(x+w/2,ty+9),(x+w-4,by-h)],'pap',3.4); [l.line(x+w*.18+i*5,by-h-2,x+w/2,ty+14,'pap',2.4) for i in range(0,int(w*.64/5),2)]; l.rect(x+w/2-4,ty-12,8,8,roof,6)
    dx=x+w*.36; l.rect(dx-3,by-44,30,44,roof,2.6); l.rect(dx,by-41,24,41,'wood',3.6); l.rect(dx,by-41,2,41,'wood',5.6); l.rect(dx+17,by-22,3,3,'gold',7); l.rect(dx+5,by-36,13,12,'glass',5); lit and l.glow(dx+5,by-36,13,12,'#ffcf82')
    for q in(.08,.72): X=x+w*q; l.rect(X-2,by-42,int(w*.2)+4,24,roof,3); l.rect(X,by-40,int(w*.2),20,'glass',5.6 if lit else 2.4); l.rect(X+w*.1-1,by-40,2,20,roof,3); lit and l.glow(X,by-40,int(w*.2),20,'#ffcf82')
    if sign: l.rect(x+w*.2,by-h+8,w*.6,16,'ink',2); l.rect(x+w*.2,by-h+8,w*.6,1,'gold',5); l.text(int(x+w/2-len(sign)*8),int(by-h+8),sign,'gold',6.6)
def ribbon(l,x,y0,y1,c='red',w=8,seed=0):
    for y in range(int(y0),int(y1)): o=np.sin(y*.06+seed)*4; l.rect(x+o,y,w,1,c,4.4+np.cos(y*.06+seed)*1.4)
    l.poly([(x+np.sin(y1*.06+seed)*4,y1),(x+w+np.sin(y1*.06+seed)*4,y1),(x+w+np.sin(y1*.06+seed)*4,y1+9),(x+w/2+np.sin(y1*.06+seed)*4,y1+3),(x+np.sin(y1*.06+seed)*4,y1+9)],c,4)
def well(l,x,by,c='lead'):   # インク壺
    l.ell(x,by-6,22,9,c,2); l.rect(x-22,by-26,44,20,c,2.6); l.rect(x-22,by-26,4,20,c,5.6); l.ell(x,by-26,22,8,c,4.4); l.rect(x-11,by-38,22,12,c,3.4); l.ell(x,by-38,13,5,c,6); l.ell(x,by-38,9,3.4,'ink',1); l.rect(x-14,by-20,24,10,'pap',5.6)
def stele(l,x,by,w=58,h=44,rp='lead'):   # 木の わくに つるした 一まいの 紙
    H=h+22
    for q in(x-w/2-6,x+w/2): l.rect(q,by-H,7,H,'wood',4.2,-.8); l.rect(q,by-H,2,H,'wood',6); l.rect(q-3,by-4,13,5,'wood',3); l.ell(q+3.5,by-H-3,4.5,4.5,'gold',6,1)
    l.rect(x-w/2-10,by-H+4,w+20,6,'wood',5); l.rect(x-w/2-10,by-H+4,w+20,1,'wood',6.6); l.rect(x-w/2-10,by-H+9,w+20,1,'wood',2.4); [l.rect(q,by-H+9,2,6,'red',5) for q in(x-w/2+10,x+w/2-12)]
    l.rect(x-w/2+3,by-H+14,w-6,h-4,'pap',6); l.rect(x-w/2+3,by-H+14,w-6,2,rp,4); l.rect(x-w/2+3,by-H+h+8,w-6,2,rp,3); l.rect(x+w/2-6,by-H+14,3,h-4,'pap',4)
# ------------------------------------------------ 町：広場と 図書館
def plaza():
    W,H=1000,470; r=Room('plaza',W,H); b=r.b; sunset(b,W,170,21); G=262
    b.foliage(70,176,120,54,'leaf',7,220,2.7,(6,11)); b.foliage(930,180,120,54,'leaf',9,220,2.7,(6,11)); b.rect(0,168,W,40,'rgreen',2,0,1); b.brick(0,206,W,G-206,'stone',16,8,3.4,g=-.6); b.rect(0,204,W,4,'curb',6)
    b.cobble(0,G-4,W,H-G+4,'curb',13,4.3,.7,17); X=500
    for i in range(6): rr=212-i*3; b.ell(X,394,rr if i%2==0 else rr-26,(rr if i%2==0 else rr-26)*.3,'curb',(5.4,3.2)[i%2]) if i<2 else None
    Y_,X_=np.mgrid[0:H,0:W]; d=np.hypot((X_-X)/1.,(Y_-394)/.32); an=np.arctan2((Y_-394)/.32,X_-X); m=d<184; b.put(0,0,m,'stone',np.where((d//23+((an+3.15)*6/3.15).astype(int))%2==0,5.2,4.)+noise(W,H,9,4)*.6); [b.put(0,0,abs(d-q)<2,'curb',6.4) for q in(184,92)]
    # 図書館（洋館）
    x=270; w=460; b.brick(x,96,w,G-96,'cream',18,9,4.2,.5,.8,3); eave(b,x,96,w,14); b.roof(x-16,40,w+32,58,'rgreen',11,8,3.4,5,30); b.rect(x-18,96,w+36,5,'white',5.4); b.rect(x-18,101,w+36,3,'white',2.4)
    b.poly([(X-96,98),(X,38),(X+96,98)],'cream',4.8,.3); [b.line(X-98+q*0,99-q,X,37-q,'white',6-q) or b.line(X+98,99-q,X,37-q,'white',4-q*.6) for q in(0,1,2)]; b.ell(X,76,15,15,'white',3); b.ell(X,76,12,12,'dark',2.4); b.rect(X-8,74,16,1,'gold',5); b.ell(X-4,77,5,4,'pap',6); b.ell(X+4,77,5,4,'pap',5)
    for i in range(6):
        xx=(x+22,x+76,x+130,x+286,x+340,x+394)[i]
        window(b,xx,122,38,46,'white',0,None,0,i*7); window(b,xx,192,38,44,'white',0,None,0,i*5+2)
        for k in range(3): b.line(xx-3,196+k*14,xx+41,202+k*13,'wood',3.4+k*.5,4)
    for px in(X-78,X-44,X+38,X+72): b.rect(px,128,9,G-128,'white',5.2); b.rect(px,128,2,G-128,'white',6.8); b.rect(px+7,128,2,G-128,'white',3); b.rect(px-3,126,15,5,'white',6); b.rect(px-3,G-6,15,6,'white',4)
    b.rect(X-86,104,172,22,'white',5); b.rect(X-86,124,172,3,'white',2.6); b.text(X-52,107,'灯坂 図書館','ink',2.4,16); b.rect(X-34,150,68,G-150,'dark',2); eave(b,X-34,150,68,16)
    for k in(0,1): b.plank(X-31+k*32,156,30,G-156,'dwood',7,4,False,.6,k); [b.rect(X-26+k*32,q,20,28,'dwood',2.6) or b.rect(X-26+k*32,q,20,1,'dwood',1.4) for q in(164,204)]; b.rect(X-5+k*7,206,3,12,'gold',5.4)
    b.line(X-22,196,X+22,214,'metal',4,3); b.line(X-22,214,X+22,196,'metal',3.4,3); b.ell(X,206,6,7,'gold',4.8); b.rect(X-20,228,40,18,'pap',5.6); b.text(X-18,229,'閉館中','red',3.4,12)
    for i in range(3): b.rect(X-66-i*8,G+i*7,132+i*16,7,'curb',6-i*.3); b.rect(X-66-i*8,G+6+i*7,132+i*16,2,'curb',2.4)
    for q in(x-40,x+w+40): b.foliage(q,G-16,26,20,'leaf',int(q),50,3.8,(4,7)); 
    # 泉（水は 出ていない）
    def fount(l):
        l.ell(X,392,66,22,'stone',3); l.ell(X,386,66,22,'stone',5.4); l.ell(X,386,58,17,'stone',2.4); l.ell(X,388,56,15,'dark',2.2); [l.ell(X-30+i*13,386+(i*7)%9,5,2,'ginkgo',5+(i%3)) for i in range(6)]
        l.rect(X-7,340,14,44,'stone',4.4); l.rect(X-7,340,3,44,'stone',6.4); l.ell(X,340,24,8,'stone',3.4); l.ell(X,337,24,7,'stone',5.8); l.rect(X-3,318,6,18,'stone',4.6)
        l.poly([(X-13,322),(X,328),(X,314),(X-13,308)],'white',6.4); l.poly([(X+13,322),(X,328),(X,314),(X+13,308)],'white',4.8); l.line(X,314,X,328,'white',3)
    r.obj(398,fount,sh=(X+6,400,76,16),wall=(X-64,372,128,34))
    for x0,s in((120,1.3),(880,1.3),(212,1.0),(800,1.05)): y=(330,330,290,290)[(120,880,212,800).index(x0)]; r.obj(y,lambda l,x0=x0,s=s,y=y:tree(l,x0,y,s,'ginkgo',x0),sh=(x0+8,y+2,44,8),wall=(x0-10,y-10,20,12)); r.b.foliage(x0+6,y+8,30,6,'ginkgo',x0,24,4.6,(2,4))
    for x0 in(300,650): r.obj(344,lambda l,x0=x0:(l.plank(x0,318,58,7,'wood',4,4.6),l.rect(x0,328,58,7,'wood',5.4),[l.rect(q,326,4,18,'metal',3) for q in(x0+4,x0+50)]),sh=(x0+30,346,34,4),wall=(x0-2,332,62,13))
    for x0 in(420,580): r.obj(300,lambda l,x0=x0:lamp_post(l,x0,300),sh=(x0+4,301,10,3),wall=(x0-5,293,10,8))
    r.obj(300,lambda l:(l.rect(716,268,4,30,'wood',3),l.rect(760,268,4,30,'wood',3),l.rect(708,248,64,28,'wood',4),l.rect(711,251,58,22,'rgreen',3),l.rect(716,255,16,13,'pap',6),l.rect(738,254,14,15,'pap',5.4),l.rect(756,257,10,10,'pink',5.4)),sh=(742,300,34,3),wall=(712,290,56,10))
    r.obj(292,lambda l:(l.rect(330,262,26,28,'red',4,-.8),l.rect(330,262,26,2,'red',6),l.rect(334,268,18,4,'dark',1.4),l.rect(334,276,18,8,'white',5.6),l.rect(332,290,22,3,'metal',3)),sh=(344,292,16,3),wall=(328,282,30,11))   # 返却ポスト
    r.w_(0,0,W,G+2); r.w_(X-90,G,8,22); r.w_(0,H-12,W,12); r.w_(-10,0,12,H); r.w_(W-6,0,16,330); r.w_(W-6,430,16,60); return r
def lib():   # 図書館の 中。三年ぶん ほこり
    r=shell('lib',1040,430,140,'plaster','dwood',lv=3.8); b=r.b; b.plank(16,104,1008,30,'dwood',10,3.4,False,.6,8,99); b.rect(16,101,1008,4,'dwood',5)
    for x in(300,470,640): win(b,x,18,64,70,'dwood','rgreen'); b.shadow([(x,146),(x+62,146),(x-20,300),(x-104,300)],1.5)
    def case(x,by,w=112,h=92,sd=0,gap=0):
        def f(l):
            box(l,x,by,w,h,10,'dwood',4)
            for k in range(3):
                y=by-h+26+k*27; l.rect(x+5,y-20,w-10,22,'dark',1.4); indoor.books(l,x+7,y+1,w-16-(gap if k==1 else 0),0,sd+k); l.rect(x+3,y+2,w-6,3,'dwood',5)
        return f
    for i,x in enumerate((40,162,840-60)): r.obj(158,case(x,156,112,92,i*9),sh=(x+58,158,64,5),wall=(x-2,140,116,18))
    for i,(x,y) in enumerate(((150,270),(290,270),(150,352),(290,352))): r.obj(y,case(x,y,112,74,30+i*7,40 if i==2 else 0),sh=(x+58,y+2,64,7),wall=(x-2,y-22,116,24))
    r.obj(262,lambda l:(box(l,470,260,150,26,18,'wood',4.4,1),l.rect(484,222,30,14,'pap',6),l.rect(530,216,22,18,'red',4),l.rect(530,216,22,2,'red',6),l.rect(576,214,16,22,'metal',4),l.rect(579,217,10,8,'dark',2),l.rect(500,240,92,12,'pap',5),l.text(518,239,'貸出・返却','ink',2,12)),sh=(548,262,80,8),wall=(468,226,154,36))
    for i,x in enumerate((700,780)): r.obj(300+i*46,lambda l,x=x,y=300+i*46:(box(l,x,y,84,16,24,'wood',4.4,1),[l.ell(x+18+q*24,y-28,7,3,('pap','blue','red')[q],5.4) for q in range(3)]),sh=(x+44,302+i*46,50,6),wall=(x-2,276+i*46,88,28))
    r.obj(176,lambda l:(l.rect(910,84,96,88,'wood',3.4),l.rect(910,84,96,2,'wood',6),[l.rect(916,94+k*20,84,14,'pap',4.6+(k%2)*.8) for k in range(4)],[l.rect(920+j*13,97+k*20,9,1,'ink',2) for k in range(4) for j in range(6)],l.text(926,70+4,'新聞','gold',6,14) if 0 else None),sh=(960,176,54,5),wall=(906,150,104,26))
    r.obj(214,lambda l:(l.ell(760,196,17,17,'blue',4.2,1),l.ell(755,190,6,4,'rgreen',5),l.ell(766,200,7,5,'rgreen',4),l.line(746,184,774,208,'gold',5,2),l.rect(757,212,6,6,'gold',4),l.ell(760,220,12,4,'dwood',4)),sh=(762,222,18,4),wall=(746,206,28,14))
    b.rect(60,384,60,30,'red',2.6); b.rect(60,384,60,1,'red',5); R=rnd(5)
    for _ in range(26): x,y=R.integers(30,1010),R.integers(170,410); b.poly([(x,y),(x+7,y-2),(x+9,y+4),(x+2,y+6)],'pap',5+R.random())
    b.ell(950,196,34,9,'dark',2.6); r.w_(0,424,1040,8); return r
# ------------------------------------------------ 余白の海
def e1():
    W,H=1120,470; r=Room('e1',W,H); b=r.b; m=sheet(b,[(70,230),(180,168),(420,150),(560,178),(700,170),(860,150),(1120,166),(1120,336),(900,346),(760,316),(600,330),(420,380),(200,384),(90,330)],3)
    scrib(b,250,186,150,3,4); scrib(b,730,196,150,4,8); scrib(b,120,320,120,2,12); blot(b,520,290,26,3); blot(b,880,320,18,5); blot(b,170,240,16,7)
    b.poly([(300,238),(430,232),(432,320),(300,326)],'pap',6); b.poly([(432,232),(560,240),(560,326),(432,320)],'pap',5.2); b.line(431,232,432,320,'pap',2.4,2); [b.rect(312,250+k*11,104,1,'lead',3.4) for k in range(6)]; [b.rect(446,252+k*11,98,1,'lead',3.2) for k in range(6)]; b.rect(446,272,60,9,'ink',.8); b.rect(312,294,80,9,'ink',.8)
    r.obj(172,lambda l:shelfwall(l,90,240,204,104,3),wall=(84,120,162,84)); r.obj(166,lambda l:shelfwall(l,560,690,190,70,8),wall=(556,140,140,48)); r.obj(170,lambda l:ptree(l,470,176,1.1,4),sh=(480,178,44,9),wall=(458,156,26,20)); r.obj(176,lambda l:ptree(l,900,186,1.2,9,'rblue' if 0 else 'sakura'),sh=(912,188,48,10),wall=(886,164,30,22))
    r.obj(352,lambda l:stack(l,250,352,6,64,3),sh=(256,354,40,8),wall=(216,334,68,18)); r.obj(338,lambda l:stack(l,700,318,4,54,9),sh=(706,320,34,7),wall=(672,302,56,16)); r.obj(330,lambda l:eraser(l,840,336),sh=(858,338,22,5),wall=(838,322,38,15))
    for x,f in((620,1),(1040,-1)): r.obj(204,lambda l,x=x,f=f:lampd(l,x,204,f),sh=(x+4,205,18,5),wall=(x-14,194,28,11)); r.light(x+f*26,150,120,'#ffd890',.95)
    r.obj(212,lambda l:stele(l,780,186),sh=(784,188,36,6),wall=(748,170,64,16)); r.light(430,270,130,'#cfe0ff',.8); [r.light(x,y,60,c,.5) for x,y,c in((160,210,'#ff9ac0'),(470,110,'#ffc0d8'),(900,110,'#ffc0d8'))]; walls(r,m); return r
BRX=(520,664); GTX=1130
def e2():
    W,H=1420,500; r=Room('e2',W,H); b=r.b; m=sheet(b,[(0,190),(200,160),(420,150),(520,170),(520,360),(420,400),(180,396),(0,330)],11,24,'line'); m2=sheet(b,[(664,176),(800,140),(1000,132),(1200,160),(1420,186),(1420,336),(1260,350),(1080,400),(820,404),(664,350)],13,24,'grid',4.7,'blue'); m=m|m2
    scrib(b,110,196,150,5,21); scrib(b,860,190,130,3,25); scrib(b,1250,220,110,3,29); blot(b,300,350,20,9); blot(b,960,370,24,11)
    r.obj(196,lambda l:stele(l,440,204,64,48),sh=(446,206,40,6),wall=(406,186,68,18)); r.obj(196,lambda l:stele(l,1050,204,64,48,'mdn'),sh=(1056,206,40,6),wall=(1016,186,68,18)); r.obj(404,lambda l:stele(l,790,398,64,48,'violet'),sh=(796,400,40,6),wall=(756,380,68,18))
    r.obj(168,lambda l:shelfwall(l,240,370,194,88,14),wall=(236,140,140,54)); r.obj(166,lambda l:shelfwall(l,820,980,176,76,19),wall=(816,130,170,46)); r.obj(178,lambda l:ptree(l,110,188,1.1,6),sh=(120,190,44,9),wall=(98,168,26,20)); r.obj(190,lambda l:ptree(l,740,196,1.05,12),sh=(750,198,44,9),wall=(728,176,26,20)); r.obj(376,lambda l:stack(l,130,372,5,60,4),sh=(136,374,38,8),wall=(98,354,64,18)); r.obj(388,lambda l:well(l,360,384),sh=(366,386,28,7),wall=(336,366,48,18)); r.obj(350,lambda l:stack(l,1230,344,4,58,16),sh=(1236,346,36,7),wall=(1200,328,60,16))
    for x in(GTX-8,): r.obj(196,lambda l,x=x:(pencil(l,x,196,96,'red',11)),sh=(x+10,197,12,4),wall=(x-2,178,16,20)); r.obj(350,lambda l,x=x:(pencil(l,x,372,96,'red',11)),sh=(x+10,373,12,4),wall=(x-2,362,16,30))
    for x,y,f in((60,206,1),(600+90,214,1),(1330,214,-1)): r.obj(y,lambda l,x=x,y=y,f=f:lampd(l,x,y,f),sh=(x+4,y+1,18,5),wall=(x-14,y-10,28,11)); r.light(x+f*26,y-54,120,'#ffd890',.95)
    r.light(440,180,70,'#cfe0ff',.7); r.light(1050,180,70,'#b0ffe0',.7); r.light(790,376,70,'#d8b0ff',.7); walls(r,m); r.w_(GTX-4,140,18,56) ; return r
def e3():   # 紙の舟で わたる 海。小さな 島だけ
    W,H=3600,420; r=Room('e3',W,H); b=r.b; m=sheet(b,[(0,170),(150,160),(236,186),(250,250),(200,320),(0,330)],5,22,'line'); m2=sheet(b,[(3360,190),(3440,160),(3600,160),(3600,330),(3420,326),(3350,280)],6,22,'grid',4.7,'blue'); m=m|m2
    for i,(x,y) in enumerate(((620,70),(1150,60),(1720,74),(2300,62),(2860,70))): q=sheet(b,[(x-90,y),(x-30,y-22),(x+60,y-18),(x+100,y+6),(x+50,y+30),(x-50,y+28)],20+i,18,'line' if i%2 else 'grid',4.4,CV[i])
    r.obj(90,lambda l:ptree(l,610,80,.85,3)); r.obj(80,lambda l:shelfwall(l,1090,1210,76,64,5)); r.obj(90,lambda l:(stack(l,1690,84,4,50,2),lampd(l,1760,84,-1,70))); r.obj(80,lambda l:bookhouse(l,2260,74,70,34,'teal',4)); r.obj(90,lambda l:ptree(l,2870,80,.9,8))
    for x in(1740,2300): r.light(x,40,80,'#ffd890',.8)
    r.obj(190,lambda l:lampd(l,60,196,1),sh=(64,197,18,5),wall=(46,186,28,11)); r.light(86,142,120,'#ffd890',.95); r.obj(200,lambda l:lampd(l,3540,200,-1),sh=(3544,201,18,5),wall=(3526,190,28,11)); r.light(3514,146,120,'#ffd890',.95)
    r.obj(300,lambda l:stack(l,60,300,4,54,7),sh=(66,302,34,7),wall=(32,284,56,16)); walls(r,m); return r
def inn():
    W,H=1160,500; r=Room('inn',W,H); b=r.b; m=sheet(b,[(0,200),(140,176),(1020,176),(1160,196),(1160,350),(1040,400),(900,460),(260,460),(120,410),(0,346)],31,26,'grid',4.8,'gold')
    b.ell(580,330,150,50,'pline',3.4); b.ell(580,330,145,47,'pap',5.6); b.ell(580,330,118,37,'pline',4); b.ell(580,330,114,35,'pap',5.2); scrib(b,200,250,90,2,41); scrib(b,880,250,90,2,45); blot(b,420,420,18,9)
    r.obj(214,lambda l:bookhouse(l,120,214,150,80,'red',3,'しおり宿'),sh=(200,216,92,9),wall=(116,170,158,44)); r.obj(206,lambda l:bookhouse(l,330,206,110,66,'teal',7),sh=(390,208,68,8),wall=(326,166,118,40)); r.obj(206,lambda l:bookhouse(l,690,206,116,70,'violet',11),sh=(752,208,72,8),wall=(686,166,124,40)); r.obj(214,lambda l:bookhouse(l,880,214,140,76,'blue',15,'けしごむ堂'),sh=(956,216,86,9),wall=(876,170,148,44))
    def lh(l):   # 灯台：巻いた 紙と インク壺
        for i in range(120): w=24-i*.09; l.rect(580-w,206-i,w*2,1,'pap',4.4+(i%20<2)*-1.6); l.rect(580-w,206-i,5,1,'pap',6.2); l.rect(580+w-9,206-i,9,1,'pap',2.8)
        for k in(20,62): l.rect(560,206-k-14,40,12,'dred',4); l.rect(560,206-k-14,40,1,'dred',6)
        l.rect(552,80,56,7,'gold',5); l.rect(560,56,40,24,'glass',6.4); [l.rect(q,56,2,24,'gold',4) for q in(560,579,598)]; l.poly([(552,56),(580,34),(608,56)],'dred',4.6); l.ell(580,33,4,4,'gold',7); l.glow(560,56,40,24,'#fff0c0'); l.rect(570,172,20,34,'wood',3.4); l.rect(585,188,3,3,'gold',7)
    r.obj(210,lh,sh=(590,210,44,10),wall=(552,176,56,32)); r.light(580,68,190,'#fff0c0',1)
    ln=Lay(W,H); P=[(40,96),(196,84),(385,100),(552,70)]; Q=[(608,70),(748,96),(950,84),(1120,98)]
    for S_ in(P,Q):
        for a,c in zip(S_,S_[1:]):
            wires(ln,*a,*c,18,2.4)
            for i in range(1,5): u=i/5; x,y=a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u+72*u*(1-u); k=(i+int(a[0]))%4; cc=('red','gold','teal','pink')[k]; ln.rect(x-4,y+1,9,13,cc,5); ln.poly([(x-4,y+14),(x+5,y+14),(x+5,y+18),(x+.5,y+15),(x-4,y+18)],cc,4); ln.glow(x-4,y+1,9,13,('#ff7a6a','#ffc860','#6fe0c8','#ffa0c0')[k],.7)
    r.o.append((480,ln,(0,0,W,190),None))
    for x,y in((300,170),(830,170)): r.obj(236,lambda l,x=x:lampd(l,x,236,1 if x<500 else -1,90),sh=(x+4,237,18,5),wall=(x-14,226,28,11)); r.light(x+(26 if x<500 else -26),190,110,'#ffd890',.9)
    r.obj(430,lambda l:ptree(l,190,424,1.1,9),sh=(200,426,44,9),wall=(178,404,26,20)); r.obj(434,lambda l:ptree(l,960,430,1.1,17),sh=(970,432,44,9),wall=(948,410,26,20)); r.obj(402,lambda l:stack(l,800,402,3,50,5),sh=(804,404,32,6),wall=(772,388,56,14)); r.obj(396,lambda l:(l.plank(330,374,64,8,'wood',5,4.8),[l.rect(q,382,4,14,'wood',3) for q in(334,386)]),sh=(362,398,38,4),wall=(328,382,68,14))
    walls(r,m); return r
def e4():   # 検閲通り
    W,H=1500,460; r=Room('e4',W,H); b=r.b; m=sheet(b,[(0,196),(260,176),(1240,176),(1500,190),(1500,340),(1250,356),(260,356),(0,346)],51,26,'line',4.2,'violet')
    for x in range(240,1260,40): b.rect(x,176,1,180,'pblue',3)
    for i in range(16): scrib(b,250+i*62,190,50,7,60+i,'lead',2.2)
    r.obj(168,lambda l:shelfwall(l,250,1250,196,92,23),wall=(246,130,1010,64))
    for i,x in enumerate((420,680,940,1200)): r.obj(214,lambda l,x=x:lampd(l,x-22,214,1,104,'#fff0c0'),sh=(x-18,215,18,5),wall=(x-36,204,28,11)); b.ell(x+4,276,44,70,'pap',5.6); b.ell(x+4,276,40,64,'pap',6.1); r.light(x+4,250,110,'#fff0c0',1)
    r.obj(196,lambda l:stele(l,150,206),sh=(154,208,36,6),wall=(118,190,64,16)); r.obj(340,lambda l:stack(l,60,338,4,54,6),sh=(66,340,34,7),wall=(32,322,56,16)); r.obj(344,lambda l:stack(l,1430,336,5,56,8),sh=(1436,338,36,7),wall=(1402,320,56,16)); walls(r,m); return r
def e5():   # 延滞窓口
    W,H=900,440; r=Room('e5',W,H); b=r.b; m=sheet(b,[(0,196),(130,170),(770,170),(900,196),(900,330),(780,390),(120,390),(0,330)],61,26,'tile',4.6,'gold')
    r.obj(150,lambda l:(l.rect(170,40,560,130,'mdn',3,-.8),l.rect(170,40,560,3,'gold',6),l.rect(170,160,560,12,'wood',4),l.rect(170,160,560,2,'wood',6.4),[(l.rect(196+i*108,64,76,84,'dark',2),l.rect(196+i*108,64,76,2,'gold',5),[l.rect(200+i*108+j*9,66,2,80,'gold',4) for j in range(8)]) for i in range(5)],l.rect(350,6,200,34,'ink',2),l.rect(350,6,200,2,'gold',6),l.text(390,11,'延滞 総合窓口','gold',6.6,20),[l.glow(196+i*108,64,76,84,'#7ff0c8',.16) for i in range(5)]),wall=(164,120,572,54))
    for x in(100,800): r.obj(204,lambda l,x=x:lampd(l,x,204,1 if x<400 else -1,100),sh=(x+4,205,18,5),wall=(x-14,194,28,11)); r.light(x+(26 if x<400 else -26),148,130,'#ffd890',.95)
    for i in range(4): x=250+i*130; r.obj(366,lambda l,x=x:(l.rect(x,330,4,34,'gold',4.6),l.ell(x+2,329,5,4,'gold',7),l.rect(x-7,362,18,4,'gold',3)),sh=(x+4,366,12,3),wall=(x-6,358,16,9)); i<3 and r.obj(365,lambda l,x=x:[l.rect(x+4+j,336+np.sin(j/126*3.14)*12,1,5,'dred',4.6) for j in range(126)],wall=(x,356,130,8))
    for x in(60,840): r.obj(330,lambda l,x=x:stack(l,x,328,6,56,x),sh=(x+6,330,36,7),wall=(x-30,312,60,16))
    r.light(450,250,200,'#bfe8d8',.7); walls(r,m); return r
def e6():   # 書庫の 前
    W,H=960,460; r=Room('e6',W,H); b=r.b; m=sheet(b,[(0,206),(180,180),(760,180),(960,206),(960,330),(800,386),(160,386),(0,336)],71,26,'grid',4.2,'dred')
    for q in((200,300,50),(520,340,44),(700,260,60),(860,300,54),(430,230,30)): blot(b,*q,int(q[0]))
    r.obj(172,lambda l:shelfwall(l,150,820,200,128,33),wall=(146,140,680,60))
    r.obj(202,lambda l:(l.rect(430,96,110,108,'ink',2),l.rect(430,96,110,3,'dgold',5),[l.plank(436+k*52,102,48,102,'dwood',8,2.6,False,.5,k) for k in(0,1)],l.rect(478,150,14,16,'gold',4)),wall=(426,150,118,54)) if 0 else None
    for x in(120,880): r.obj(208,lambda l,x=x:lampd(l,x,214,1 if x<400 else -1,100,'#ffb0a0'),sh=(x+4,215,18,5),wall=(x-14,204,28,11)); r.light(x+(26 if x<400 else -26),158,120,'#ffb0a0',.9)
    r.obj(366,lambda l:stele(l,330,362,66,50),sh=(336,364,40,6),wall=(296,344,70,18)); r.obj(366,lambda l:stele(l,600,362,66,50),sh=(606,364,40,6),wall=(566,344,70,18)); r.light(330,340,70,'#ffe0c0',.8); r.light(600,340,70,'#ffe0c0',.8)
    walls(r,m); return r
def e7():   # 黒塗りの 間
    W,H=880,480; r=Room('e7',W,H); b=r.b; m=sheet(b,[(0,236),(120,196),(260,170),(640,170),(780,200),(850,280),(800,400),(560,440),(260,436),(100,390),(0,340)],81,28,'grid',3.6,'ink')
    R=rnd(7)
    for i in range(16): y=182+i*16; x=150+R.integers(0,60); w=int(R.integers(120,520)); b.rect(x,y,w,9,'ink',.7+R.random()*.5); b.rect(x+w+12,y,int(R.integers(20,90)),9,'ink',.8)
    b.ell(440,300,150,54,'pap',6.2); b.ell(440,300,142,50,'pap',5.8); [b.rect(350,272+k*10,180-(k%3)*26,1,'pblue',3.6) for k in range(6)]
    def back(l):
        for i in range(24): x=250+i*16; h=120+np.cos((i-11.5)/11.5*2.2)*-30; l.rect(x,190-h,15,h,'ink',1.6); l.rect(x,190-h,2,h,'lead',3); l.rect(x+3,190-h+16,9,h*.4,'pap',3.4); l.rect(x+4,190-h+20,7,h*.3,'ink',.8)
    r.obj(150,back,wall=(246,120,396,70))
    for x in(190,690): r.obj(230,lambda l,x=x:well(l,x,230),sh=(x+6,232,28,7),wall=(x-24,212,48,18)); 
    for x in(150,730): r.light(x,220,130,'#ff9a90',.7)
    r.light(440,280,190,'#cfd8ff',.8); walls(r,m); return r
ALL=dict(plaza=plaza,lib=lib,e1=e1,e2=e2,e3=e3,inn=inn,e4=e4,e5=e5,e6=e6,e7=e7)
