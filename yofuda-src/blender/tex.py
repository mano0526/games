# 絵を 用意する： W= OUT= python3 tex.py   写真の 材質 → 1024 webp、フェルト・丼の 染付・紙の 目
import numpy as np,os,sys;from PIL import Image,ImageDraw,ImageFilter;import cv2
W,O=os.environ['W'],os.environ['OUT']+'/t';os.makedirs(O,exist_ok=True);rng=np.random.default_rng(5)
for f in sorted(os.listdir(W+'/ph/t')):
    n,k=f[:-6],f[-5]
    if k=='h':continue
    Image.open(f'{W}/ph/t/{f}').convert('RGB').resize((1024,1024),Image.LANCZOS).save(f'{O}/{n}_{k}.webp',quality={'d':84,'n':90,'r':78}[k],method=5)
if not os.path.exists(O+'/leather_red_02_d.webp'):Image.open(O+'/leather_red_02_r.webp').save(O+'/leather_red_02_d.webp')
def nrm(h,s):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*s;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*s;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return Image.fromarray(((n*.5+.5)*255).astype(np.uint8))
# フェルト：短い 毛を 1本ずつ（向きも 長さも ばらばら）。となりと つながる
N=1024;S=2;h=np.zeros((N*S,N*S),np.float32);c=np.zeros_like(h)
for lay in range(5):
    q=np.zeros_like(h);
    for _ in range(9000):
        x,y=rng.random(2)*N*S;a=rng.random()*6.28;l=rng.uniform(14,60)*S/2;b=rng.normal()*.9;p=[]
        for i in range(7):p.append((x,y));x+=np.cos(a)*l/6;y+=np.sin(a)*l/6;a+=b/6
        p=np.array(p);v=rng.uniform(.35,1)
        for dx in(-N*S,0,N*S):
            for dy in(-N*S,0,N*S):
                w=p+[dx,dy]
                if w.max(0).min()<-9 or w.min(0).max()>N*S+9:continue
                cv2.polylines(q,[np.int32(w*8)],False,float(v),1 if rng.random()<.7 else 2,cv2.LINE_AA,3)
    h=np.maximum(h*.80,q*(.45+.12*lay));c+=q
h=cv2.resize(cv2.GaussianBlur(h,(0,0),.9,borderType=cv2.BORDER_WRAP) if 0 else cv2.GaussianBlur(np.pad(h,16,'wrap'),(0,0),.9)[16:-16,16:-16],(N,N),interpolation=cv2.INTER_AREA);h=(h-h.mean())/h.std()
nrm(h,.30).save(O+'/felt_n.webp',quality=92);g=np.clip(.5+h*.115,0,1);Image.fromarray((g*255).astype(np.uint8)).convert('RGB').save(O+'/felt_d.webp',quality=88)
# 紙（布目の 型おし）
y,x=np.mgrid[0:512,0:512];w=np.sin(x*2*np.pi/8)*.5+np.sin(y*2*np.pi/8)*.5+rng.normal(size=(512,512))*.35;nrm(cv2.GaussianBlur(np.pad(w.astype(np.float32),8,'wrap'),(0,0),.8)[8:-8,8:-8],.5).save(O+'/paper_n.webp',quality=90)
# 丼：染付。横＝ひとまわり、縦＝高さ（0 内の底 → .5 ふち → 1 外の 高台）。筆の 太さと 濃さを ゆらす
WX,HY=2048,1024;im=np.ones((HY,WX,3),np.float32)*np.array([.90,.905,.885],np.float32);ink=np.zeros((HY,WX),np.float32)
def stroke(P,w,d=1.):
    P=np.array(P,float);n=len(P)
    for i in range(n-1):
        t=i/(n-1);ww=max(1,w*(.72+.34*np.sin(t*9+P[0][0])+.10*rng.normal()));q=np.zeros((HY,WX),np.uint8) if 0 else None
        a,b=P[i],P[i+1];cv2.line(ink,(int(a[0])%WX if abs(a[0]-b[0])<9e9 else 0,int(a[1])),(int(a[0])%WX+int(b[0]-a[0]),int(b[1])),float(d*(.62+.30*rng.random())),int(ww),cv2.LINE_AA)
X=lambda n:np.linspace(0,WX,n)
for yy,w,d in((.045,5,.8),(.445,12,.95),(.470,4,.7),(.535,9,.95),(.560,3,.6),(.93,8,.9)):stroke([(x,HY*yy+np.sin(x/WX*6.28*3+yy*40)*2.4) for x in X(90)],w,d)
# 外がわ：波（青海波を 手がきで）
for r in range(5):
    n=18;s=WX/n
    for i in range(n+1):
        cx=(i+(r%2)*.5)*s+rng.normal()*3;cy=HY*(.665+.062*r)
        for k,rr in enumerate((.50,.35,.19)):stroke([(cx+np.cos(a)*s*rr*1.0,cy-np.sin(a)*s*rr*.62) for a in np.linspace(.06,3.08,13)],5.5-k*1.2,.92-.12*k)
# 内がわ：つる草を 6つ
for i in range(6):
    x0=WX*(i+.5)/6+rng.normal()*14;P=[(x0+t*WX*.13*np.sign(np.sin(i*3.1+1)),HY*(.355+.040*np.sin(t*6.0+i))) for t in np.linspace(-.5,.5,22)];stroke(P,5,.8)
    for j in range(2,20,3):
        a=P[j];s=1 if j%2 else -1
        for t in np.linspace(0,1,7):cv2.circle(ink,(int(a[0]+t*20),int(a[1]+s*(8+t*20))),int(1+6*np.sin(t*3.14)),float(.55+.3*rng.random()),-1,cv2.LINE_AA)
ink=np.minimum(1,cv2.GaussianBlur(ink,(0,0),1.3)+cv2.GaussianBlur(ink,(0,0),7)*.16);no=cv2.resize(rng.random((64,128)).astype(np.float32),(WX,HY),interpolation=cv2.INTER_CUBIC);ink*=.80+.28*no;cb=np.array([.055,.115,.33],np.float32);im=im*(1-ink[...,None])+cb*ink[...,None]
sp=rng.random((HY,WX));im[cv2.dilate((sp>.99996).astype(np.uint8),np.ones((3,3)))>0]*=.62;im*=(.97+.05*no)[...,None]
Image.fromarray((im.clip(0,1)*255).astype(np.uint8)).save(O+'/bowl_d.webp',quality=90);print('絵',sum(os.path.getsize(O+'/'+f) for f in os.listdir(O))>>20,'MB')
