# ドット絵の 背景を 描く 道具。材質＝8段の 色（暗→明）、面は「段の 値」で 持ち、光と 影を 足してから 色に する。
import numpy as np
from PIL import Image,ImageDraw
def hx(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
RAMP={}; RL=[]
def ramp(n,*cs):   # 3〜8色 → 8段
    c=np.array([hx(q) for q in cs]); t=np.linspace(0,len(c)-1,8); i=np.minimum(t.astype(int),len(c)-2); f=(t-i)[:,None]; RAMP[n]=len(RL); RL.append(c[i]*(1-f)+c[i+1]*f)
for n,*c in [
 ('wood','#2a1a22','#5a3428','#8f5836','#c88a50','#f0c080'),('dwood','#1c1220','#3a2230','#5f3a38','#8f5f48','#c0906a'),('floor','#3a2230','#7a4636','#b0703f','#dc9f5c','#ffd592'),
 ('plaster','#5a4658','#a08078','#dcbf9e','#f6e2bd','#fff6dc'),('white','#4a4a68','#8f90ac','#cfd0de','#f2efec','#ffffff'),('cream','#6a5250','#b48f74','#e8c998','#fbe6b8','#fff8dc'),
 ('blue','#1c2444','#2f4a78','#4f7fb0','#82b4d8','#c8e8f4'),('teal','#12303c','#1f5a5c','#3a8c80','#74c0a4','#c4ecc8'),('red','#3a1424','#7a2432','#b8403e','#e07a58','#ffb888'),('pink','#5a2a44','#a8506a','#e08a94','#fbbcb4','#ffe6dc'),
 ('rred','#321628','#6a2a38','#a8483e','#d87850','#f8b478'),('rblue','#161e3c','#2a3e68','#466c98','#7aa4c0','#b8dce0'),('rgreen','#142a2c','#285048','#4a7c5c','#86b078','#c8dc9c'),
 ('road','#3a3448','#6a5e6c','#988884','#c4b09c','#e8d8bc'),('stone','#322c44','#5e5668','#8e8488','#bcb0a6','#e6dcc8'),('curb','#4a4456','#857c86','#b8aca6','#e0d4c0','#fbf2dc'),
 ('grass','#1c3430','#34603c','#5c8c3c','#98b848','#dcdc70'),('leaf','#18302c','#2c5a38','#4f8a40','#90b84c','#e0dc74'),('ginkgo','#5a3420','#a8682a','#e0a030','#fad050','#fff4a0'),('sakura','#5a2c50','#a85c80','#e094a4','#fbc4c0','#fff0e8'),
 ('metal','#1c2034','#3c4460','#6a7690','#a4b0c0','#e8f0f4'),('gold','#4a2a18','#8f5a22','#d09a34','#f4cc60','#fff4b4'),('dark','#07060e','#0e0c1a','#181528','#242038','#343050'),('glass','#28304c','#4a6484','#88a4a8','#e8c490','#fff0c0'),
 ('sea','#1c3a64','#2c6890','#4fa0b4','#94d0c4','#fff0c4'),('sky','#6a5a94','#b07a9c','#f0a088','#ffcc84','#fff0b8'),('cloth','#3c2440','#7a3a58','#b85a68','#e88c7c','#ffc8a0'),('ink','#0c0a18','#16122a','#241e40','#3a3260','#5a5088'),
 # 闇の世界
 ('dstone','#0a0818','#1a1634','#302a58','#50488a','#8078b8'),('ivory','#3c3458','#7a6e94','#b8aec4','#e4dce0','#fffaf0'),('ebony','#04030a','#0a0816','#141026','#242040','#4a4478'),('paper','#4a4060','#8a7c94','#c4b4b4','#ecdcc8','#fffae8'),
 ('dgrass','#0c1430','#142850','#1c4870','#2c7c94','#6cd0c4'),('violet','#180c30','#34185c','#5c3090','#905cc4','#d0a0f0'),('dred','#1c0818','#4a1230','#8a2444','#cc4c5c','#ff9c84'),('dgold','#2a1420','#5c3428','#a06830','#dca448','#fff0a0'),('dteal','#061c28','#0c3c48','#187070','#40b0a0','#b0f4dc'),('dblue','#080c28','#121c50','#20388c','#4068c8','#90b8ff'),('void','#04030c','#070616','#0c0a22','#141030','#1c1640')]: ramp(n,*c)
NZ=.1; VAR=.42; TONE='light'   # 平らな 塗り：むらを おさえ、段を そろえる
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def rnd(s): return np.random.default_rng(abs(int(s))+(1000 if s<0 else 0))
def noise(w,h,sc,seed=0,oc=3):
    R=rnd(seed); o=np.zeros((h,w)); a=1; t=0
    for k in range(oc):
        s=max(1.01,sc/2**k); sx,sy=(s if np.isscalar(s) else s),s; gw,gh=int(w/sx)+3,int(h/sy)+3; g=R.random((gh,gw)); X=np.arange(w)/sx; Y=np.arange(h)/sy; ix=X.astype(int); iy=Y.astype(int); fx=X-ix; fy=(Y-iy)[:,None]; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy)
        o+=a*((g[iy][:,ix]*(1-fx)+g[iy][:,ix+1]*fx)*(1-fy)+(g[iy+1][:,ix]*(1-fx)+g[iy+1][:,ix+1]*fx)*fy); t+=a; a*=.5
    return (o/t*2-1)*NZ
def noise2(w,h,sx,sy,seed=0):   # たて よこ ちがう 目の むら
    n=noise(max(2,int(w/sx*8)+2),max(2,int(h/sy*8)+2),8,seed,2); iy=np.minimum((np.arange(h)/sy*8).astype(int),n.shape[0]-1); ix=np.minimum((np.arange(w)/sx*8).astype(int),n.shape[1]-1); return n[iy][:,ix]
def tone(L):   # 町＝くすんだ 色、闇の世界＝あざやかで 暗い 色
    g=(L*[.3,.59,.11]).sum(-1,keepdims=True); k=.8 if TONE=='light' else 1.42; o=g+(L-g)*k
    if TONE=='light': o=o*[.97,.96,1.0]
    else: o=255*np.clip(o/255,0,1)**1.12
    return np.clip(o,0,255)
class Lay:
    def __init__(s,w,h): s.w,s.h=w,h; s.r=np.full((h,w),-1,np.int16); s.l=np.zeros((h,w),np.float32); s.g=np.zeros((h,w,3),np.float32); s.R=rnd(1)
    def _c(s,x,y,w,h):
        x,y,w,h=int(round(x)),int(round(y)),int(round(w)),int(round(h)); x0,y0,x1,y1=max(0,x),max(0,y),min(s.w,x+w),min(s.h,y+h); return (slice(y0,y1),slice(x0,x1)),(slice(y0-y,y1-y),slice(x0-x,x1-x)),(x1>x0 and y1>y0)
    def put(s,x,y,m,rp,lv):
        A,B,ok=s._c(x,y,m.shape[1],m.shape[0])
        if not ok: return
        k=m[B]; s.r[A][k]=RAMP[rp] if isinstance(rp,str) else rp; lv=np.broadcast_to(np.asarray(lv,np.float32),m.shape)[B]; s.l[A][k]=lv[k]
    def rect(s,x,y,w,h,rp,lv=4,g=0,nz=0,seed=0):   # g＝上から下への 段の 変化
        w,h=int(w),int(h)
        if w<=0 or h<=0: return
        l=np.full((h,w),lv,np.float32)+np.linspace(-g/2,g/2,h)[:,None]
        if nz: l=l+noise(w,h,14,seed+int(x)*7+int(y),3)*nz
        s.put(x,y,np.ones((h,w),bool),rp,l)
    def _m(s,x0,y0,x1,y1,f):
        w,h=int(x1-x0)+2,int(y1-y0)+2; im=Image.new('1',(max(1,w),max(1,h))); f(ImageDraw.Draw(im)); return np.array(im)
    def poly(s,P,rp,lv=4,nz=0,g=0):
        x0=int(min(p[0] for p in P)); y0=int(min(p[1] for p in P)); m=s._m(x0,y0,max(p[0] for p in P)+1,max(p[1] for p in P)+1,lambda d:d.polygon([(p[0]-x0,p[1]-y0) for p in P],fill=1)); h,w=m.shape; l=np.full(m.shape,lv,np.float32)+np.linspace(-g/2,g/2,h)[:,None]
        if nz: l=l+noise(w,h,12,x0+y0,3)*nz
        s.put(x0,y0,m,rp,l); return x0,y0,m
    def ell(s,cx,cy,rx,ry,rp,lv=4,ball=0):   # ball＝丸みの 影
        x0,y0=int(np.floor(cx-rx)),int(np.floor(cy-ry)); w,h=int(2*rx)+3,int(2*ry)+3; Y,X=np.mgrid[0:h,0:w]; u=(X+x0+.5-cx)/max(.5,rx); v=(Y+y0+.5-cy)/max(.5,ry); m=u*u+v*v<=1; s.put(x0,y0,m,rp,lv+ball*(-u*.55-v*.85)*1.3); return m
    def line(s,x0,y0,x1,y1,rp,lv=1,w=1):
        a,b=int(min(x0,x1))-w,int(min(y0,y1))-w; m=s._m(a,b,max(x0,x1)+w+1,max(y0,y1)+w+1,lambda d:d.line([(x0-a,y0-b),(x1-a,y1-b)],fill=1,width=w)); s.put(a,b,m,rp,lv)
    def add(s,x,y,w,h,d):   # すでに ある 面を 明るく・暗く（dは 数か 絵）
        A,B,ok=s._c(x,y,w,h)
        if ok: s.l[A]+=np.broadcast_to(np.asarray(d,np.float32),(int(round(h)),int(round(w))))[B]
    def shadow(s,P,d=-1.6,soft=0):
        x0=int(min(p[0] for p in P)); y0=int(min(p[1] for p in P)); m=s._m(x0,y0,max(p[0] for p in P)+1,max(p[1] for p in P)+1,lambda q:q.polygon([(p[0]-x0,p[1]-y0) for p in P],fill=1)); s.add(x0,y0,m.shape[1],m.shape[0],m*d)
    def eshadow(s,cx,cy,rx,ry,d=-1.8):
        x0,y0=int(cx-rx),int(cy-ry); w,h=int(2*rx)+2,int(2*ry)+2; Y,X=np.mgrid[0:h,0:w]; q=((X+x0-cx)/rx)**2+((Y+y0-cy)/ry)**2; s.add(x0,y0,w,h,np.clip(1.25-q,0,1)**.7*d*(q<1))
    def px(s,x,y,rp,lv): 
        if 0<=x<s.w and 0<=y<s.h: s.r[int(y),int(x)]=RAMP[rp]; s.l[int(y),int(x)]=lv
    def glow(s,x,y,w,h,c,k=1.):   # 光る 所（夜に 光る。色）
        A,B,ok=s._c(x,y,w,h)
        if ok: m=s.r[A]>=0; s.g[A][m]=hx(c)*k
    # ---- 手ざわり
    def brick(s,x,y,w,h,rp,bw=12,bh=6,lv=4,var=.9,mort=1.4,seed=0,g=0):
        Y,X=np.mgrid[0:int(h),0:int(w)]; row=Y//bh; X2=X+(row%2)*(bw//2)+((row*37+seed)%5); col=X2//bw; R=rnd(seed+int(x)+int(y)*3).random((row.max()+1,col.max()+1)); id_=R[row,col]; l=lv+(id_-.5)*2*var*VAR; fx=X2%bw; fy=Y%bh; l=l+np.where(fy==0,.7,0)+np.where(fx==1,.4,0)-np.where(fy==bh-2,.35,0); l=np.where((fy==bh-1)|(fx==0),lv-mort+(id_-.5)*.4,l)+noise(int(w),int(h),22,seed+5)*.6+np.linspace(-g/2,g/2,int(h))[:,None]; s.put(x,y,np.ones(l.shape,bool),rp,l)
    def plank(s,x,y,w,h,rp,pw=9,lv=4,hor=True,var=.7,seed=0,seam=46,g=0):
        w,h=int(w),int(h); Y,X=np.mgrid[0:h,0:w]; A,B=(Y,X) if hor else (X,Y); k=A//pw; R=rnd(seed+int(x)+int(y)*5); o=R.integers(0,seam,k.max()+1)[k]; e=(B+o)//seam; id_=R.random((k.max()+1,e.max()+1))[k,e]; gr=noise2(w,h,26,2.4,seed+3) if hor else noise2(w,h,2.4,26,seed+3); l=lv+(id_-.5)*2*var*VAR+gr*.75; f=A%pw; l=l+np.where(f==0,.6,0); l=np.where(f==pw-1,lv-1.9,l); l=np.where((B+o)%seam==0,lv-1.5,l); l=l+np.linspace(-g/2,g/2,h)[:,None]; s.put(x,y,np.ones(l.shape,bool),rp,l)
        nail=((B+o)%seam==3)&(f==pw//2); s.put(x,y,nail,rp,lv-1.6)
    def cobble(s,x,y,w,h,rp,cs=11,lv=4,var=.8,seed=0,sq=.68,mask=None,gap=1.5):
        w,h=int(w),int(h); Y,X=np.mgrid[0:h,0:w].astype(float); cy=cs*sq; gi=(Y//cy).astype(int); gj=(X//cs).astype(int); R=rnd(seed+11); H,W=gi.max()+3,gj.max()+3; jx=R.random((H,W)); jy=R.random((H,W)); lv_=R.random((H,W)); b1=np.full((h,w),1e9); b2=b1.copy(); id_=np.zeros((h,w)); dx1=np.zeros((h,w)); dy1=np.zeros((h,w))
        for a in(-1,0,1):
            for b in(-1,0,1):
                i=np.clip(gi+a+1,0,H-1); j=np.clip(gj+b+1,0,W-1); px=(gj+b+.2+.6*jx[i,j])*cs; py=(gi+a+.2+.6*jy[i,j])*cy; dx=(X-px); dy=(Y-py)/sq; d=np.hypot(dx,dy); c=d<b1; b2=np.where(c,b1,np.minimum(b2,d)); id_=np.where(c,lv_[i,j],id_); dx1=np.where(c,dx,dx1); dy1=np.where(c,dy,dy1); b1=np.where(c,d,b1)
        l=lv+(id_-.5)*2*var*VAR-(dx1*.6+dy1)*.16+noise(w,h,30,seed)*.5; l=np.where(b2-b1<gap,lv-1.7+(id_-.5)*.5,l); s.put(x,y,np.ones((h,w),bool) if mask is None else mask,rp,l)
    def grass(s,x,y,w,h,rp='grass',lv=3.6,seed=0,mask=None,den=.05,fl=()):
        w,h=int(w),int(h); l=lv+noise(w,h,34,seed,3)*1.3+noise(w,h,4,seed+1,2)*.45; m=np.ones((h,w),bool) if mask is None else mask; s.put(x,y,m,rp,l); R=rnd(seed+2); n=int(w*h*den)
        for a,b,c,q in zip(R.integers(0,w,n),R.integers(2,h,n),R.random(n),R.integers(-1,2,n)):
            if not m[b,a]: continue
            z=l[b,a]+(1.5 if c<.6 else -1.2); s.px(x+a,y+b,rp,z-.8); s.px(x+a,y+b-1,rp,z); 
            if c<.35 and b>2: s.px(x+a+q,y+b-2,rp,z+.6)
        for f in fl:
            for a,b in zip(R.integers(0,w,int(w*h*.0022)),R.integers(3,h,int(w*h*.0022))):
                if m[b,a]: s.px(x+a,y+b,f,6.4); s.px(x+a-1,y+b,f,5); s.px(x+a+1,y+b,f,5); s.px(x+a,y+b-1,f,5.6); s.px(x+a,y+b+1,'grass',1.6)
    def roof(s,x,y,w,h,rp,tw=8,th=6,lv=4,seed=0,sk=0,g=-1.2):   # sk＝上が せまい（左右 それぞれ）
        w,h=int(w),int(h); Y,X=np.mgrid[0:h,0:w]; row=Y//th; X2=X+(row%2)*(tw//2)+seed%7; col=X2//tw; id_=rnd(seed+int(x)).random((row.max()+1,col.max()+1))[row,col]; fx=(X2%tw)/tw-.5; fy=(Y%th)/th; bul=fy-(.98-abs(fx)*.9); l=lv+(id_-.5)*1.3+(.5-fy)*1.0-fx*.8; l=np.where(bul>0,lv-2.1,l); l=np.where(abs(bul+.14)<.1,lv+1.2+(id_-.5),l)+np.linspace(-g/2,g/2,h)[:,None]+noise(w,h,40,seed)*.6; ins=(sk*(1-Y/h)); m=(X>=ins)&(X<w-ins); s.put(x,y,m,rp,l)
    def foliage(s,cx,cy,rx,ry,rp='leaf',seed=0,n=None,lv=3.4,br=(4,8),lit=(-.5,-.85)):
        R=rnd(seed); n=n or int(rx*ry/7); a=R.random(n)*6.283; q=np.sqrt(R.random(n)); P=sorted(zip(np.cos(a)*q,np.sin(a)*q,R.random(n)),key=lambda p:-p[1]*.6-p[0]*.2+p[2]*.5,reverse=False); P=sorted(P,key=lambda p:p[0]*lit[0]*.7+p[1]*lit[1]+p[2]*.35)
        for u,v,t in P:
            r=br[0]+(br[1]-br[0])*R.random()*(1-.35*(u*u+v*v)); bx,by=cx+u*(rx-r*.7),cy+v*(ry-r*.7); k=int(r)+2; Y,X=np.mgrid[-k:k+1,-k:k+1]; ang=np.arctan2(Y,X); rr=r*(1+.2*np.sin(ang*5+t*20)+.12*np.sin(ang*9+t*50)); d=np.hypot(X,Y*1.12); m=d<rr; sh=(X*lit[0]+Y*lit[1])/r; l=lv+(u*lit[0]+v*lit[1])*2.0+sh*1.5+(t-.5)*.5; l=np.where(d>rr-1.1,l-1.0,l); s.put(int(bx)-k,int(by)-k,m,rp,l)
        for _ in range(int(n*1.1)):
            a=R.random()*6.283; q=np.sqrt(R.random())*.94; x,y=int(cx+np.cos(a)*q*rx),int(cy+np.sin(a)*q*ry)
            if 0<=x<s.w-1 and 0<=y<s.h and s.r[y,x]==RAMP[rp]: s.l[y,x]+=1.3; s.l[y,x+1]+=.7
    def text(s,x,y,t,rp,lv,size=16,font=None):
        from PIL import ImageFont
        f=ImageFont.truetype(font or FONT,size); b=f.getbbox(t); im=Image.new('1',(b[2]+2,b[3]+2)); ImageDraw.Draw(im).text((0,0),t,fill=1,font=f); s.put(x,y,np.array(im),rp,lv); return b[2]
    def outline(s,k=.8):
        a=s.r>=0; p=np.pad(a,1); nb=p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]; o=nb&~a; s.r[o]=RAMP['ink']; s.l[o]=k
    def rgba(s,dith=.42):
        L=tone(np.array(RL)); dith=0; D=np.tile(BAY,(s.h//4+1,s.w//4+1))[:s.h,:s.w]; i=np.clip(np.round(np.round(s.l/1.5)*1.5+.01),0,7).astype(int); r=np.maximum(s.r,0); c=L[r,i]; o=np.zeros((s.h,s.w,4),np.uint8); o[...,:3]=np.clip(c,0,255); o[...,3]=(s.r>=0)*255; return o
import os; FONT=os.path.join(os.path.dirname(__file__),'DotGothic16.ttf')
class Room:
    def __init__(s,name,w,h): s.n=name; s.w,s.h=w,h; s.b=Lay(w,h); s.o=[]; s.wall=[]; s.li=[]
    def obj(s,by,f,out=True,sh=None,wall=None,tag=None):   # by＝足もとの y（前後の ならび）
        l=Lay(s.w,s.h); f(l)
        if out: l.outline()
        ys,xs=np.nonzero(l.r>=0); s.o.append((by,l,(int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1),tag))
        if sh: s.b.eshadow(*sh)
        if wall: s.wall.append([int(v) for v in wall])
    def w_(s,*r): s.wall.append([int(v) for v in r])
    def light(s,x,y,r,c,i=1.,f=0): s.li.append([int(x),int(y),int(r),c,i,f])
    def night(s,out,x='_n'):   # 夜の 床と 光だけ（物は 昼と 同じ）
        Image.fromarray(s.b.rgba()).save(f'{out}/{s.n}{x}.png',optimize=True); G=s.b.g.copy()
        for by,l,bb,t in s.o: m=l.r>=0; G[m]=0; G+=l.g*m[...,None]
        Image.fromarray(np.clip(G,0,255).astype(np.uint8)).save(f'{out}/{s.n}{x}_g.png',optimize=True)
    def save(s,out,**ex):
        import json,os
        os.makedirs(out,exist_ok=True); Image.fromarray(s.b.rgba()).save(f'{out}/{s.n}.png',optimize=True); J=dict(w=s.w,h=s.h,wall=s.wall,light=s.li,obj=[],**ex)
        G=s.b.g.copy(); 
        W=1024; x=y=rh=0; pos=[]
        for by,l,(x0,y0,x1,y1),tag in s.o:
            w,h=x1-x0,y1-y0; WW=max(W,w)
            if x+w>WW: x=0; y+=rh+1; rh=0
            pos.append((x,y)); x+=w+1; rh=max(rh,h); W=WW
        if s.o:
            A=np.zeros((y+rh+1,W,4),np.uint8)
            for (by,l,(x0,y0,x1,y1),tag),(ax,ay) in zip(s.o,pos):
                A[ay:ay+y1-y0,ax:ax+x1-x0]=l.rgba()[y0:y1,x0:x1]; J['obj'].append([int(x0),int(y0),int(x1-x0),int(y1-y0),ax,ay,int(by)]+([tag] if tag else [])); m=l.r>=0; G[m]=0; G+=l.g*m[...,None]
            Image.fromarray(A).save(f'{out}/{s.n}_o.png',optimize=True)
        if G.any(): J['glow']=1; Image.fromarray(np.clip(G,0,255).astype(np.uint8)).save(f'{out}/{s.n}_g.png',optimize=True)
        json.dump(J,open(f'{out}/{s.n}.json','w'),default=float); return J
    def view(s,path,k=2,x=0,y=0,w=None,h=None):
        im=Image.fromarray(s.b.rgba()).convert('RGBA')
        for by,l,bb,t in sorted(s.o,key=lambda q:q[0]): im.alpha_composite(Image.fromarray(l.rgba()))
        im=im.crop((x,y,x+(w or s.w),y+(h or s.h))); bg=Image.new('RGBA',im.size,(12,10,30,255)); bg.alpha_composite(im); bg.resize((im.width*k,im.height*k),0).convert('RGB').save(path)
