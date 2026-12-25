# 機体の塗装：位置・法線・部品番号の絵から、色／粗さ・金属・かげ／法線 を作る（全部 計算で えがく）
import numpy as np,cv2,sys,os,json
from scipy.ndimage import gaussian_filter as G, map_coordinates as MC
from PIL import Image,ImageDraw,ImageFont
OUT=os.environ['AK_OUT']
def load(n):
    z=np.load(f'{OUT}/{n}_bk.npz');return {k:z[k].astype(np.float32) if k!='a' else z[k] for k in z.files}
rng=np.random.default_rng(7)
def noise3(P,f,seed=0,oct=4,ax=(1,1,1)):
    # 立体の むら（位置で決まるので 継ぎ目が出ない）
    r=np.random.default_rng(seed);o=np.zeros(P.shape[:-1],np.float32);a=1;tot=0
    for i in range(oct):
        T=r.random((32,32,32)).astype(np.float32);q=P*np.array(ax,np.float32)*f
        q=[(q[...,k]+7.3*k)%32 for k in range(3)];o+=a*MC(T,q,order=1,mode='grid-wrap');tot+=a;a*=.55;f*=2.07
    return o/tot
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
class Pan:
    """平面を 大小の板に 切り分けて、継ぎ目までの距離・板の番号・鋲の位置を 返す"""
    def __init__(s,x0,x1,y0,y1,lo,hi,seed,skip=.0):
        r=np.random.default_rng(seed);s.R=[]
        def go(a,b,c,d,k):
            w,h=b-a,d-c
            if (w<hi and h<hi and (r.random()<.35 or k>9)) or max(w,h)<lo*2:s.R.append((a,b,c,d));return
            t=r.uniform(.32,.68)
            if w>h*r.uniform(.7,1.6):m=a+w*t;go(a,m,c,d,k+1);go(m,b,c,d,k+1)
            else:m=c+h*t;go(a,b,c,m,k+1);go(a,b,m,d,k+1)
        go(x0,x1,y0,y1,0)
    def __call__(s,u,v):
        d=np.full(u.shape,9.,np.float32);i=np.zeros(u.shape,np.float32);t=np.zeros(u.shape,np.float32)
        r=np.random.default_rng(3)
        for k,(a,b,c,e) in enumerate(s.R):
            m=(u>=a)&(u<b)&(v>=c)&(v<e)
            if not m.any():continue
            uu,vv=u[m],v[m];q=np.stack([uu-a,b-uu,vv-c,e-vv]);j=q.argmin(0);d[m]=q.min(0);i[m]=r.random();t[m]=np.where(j<2,vv-c,uu-a)
        return d,i,t
def height2n(h,A,k):
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8;gx[~A]=0;gy[~A]=0
    n=np.stack([-gx*k,gy*k,np.ones_like(h)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)
FJ='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
class Dec:
    """文字や印を 機体へ 貼る。平面 (原点o, 右u, 上v, 大きさ)"""
    def __init__(s,D):s.D=D
    def __call__(s,img,o,u,v,w,h,face,depth=1.2):
        P=s.D['pos'];o,u,v,face=[np.array(a,np.float32) for a in(o,u,v,face)]
        q=P-o;a=(q@u)/w+.5;b=.5-(q@v)/h;m=(a>0)&(a<1)&(b>0)&(b<1)&(s.D['nrm']@face>.35)&(np.abs(q@face)<depth)&s.D['a']
        r=np.zeros(P.shape[:2]+(4,),np.float32);H,W=img.shape[:2]
        if m.any():
            for c in range(4):r[m,c]=MC(img[...,c],[b[m]*H-.5,a[m]*W-.5],order=1,mode='nearest')
        return r
def art(kind,txt='',col=(255,255,255)):
    W,H=1024,1024;im=Image.new('RGBA',(W,H),col+(0,));d=ImageDraw.Draw(im);c=col+(255,)
    if kind=='text':
        f=ImageFont.truetype(FJ,300);b=d.textbbox((0,0),txt,font=f);im=Image.new('RGBA',(b[2]-b[0]+20,b[3]-b[1]+20),col+(0,));ImageDraw.Draw(im).text((10-b[0],10-b[1]),txt,font=f,fill=c)
    if kind=='crow': # 翼をひろげた 三本足の鳥（自作の印）
        def m(p,s=1):return [(512+s*x,y) for x,y in p]
        wing=[(20,330),(120,210),(260,120),(430,70),(490,60),(440,130),(500,150),(420,205),(470,240),(370,280),(400,320),(290,350),(300,395),(190,410),(120,440),(40,520)]
        for s in(1,-1):d.polygon(m(wing,s),fill=c)
        d.polygon([(470,250),(554,250),(580,420),(552,600),(512,690),(472,600),(444,420)],fill=c);d.ellipse((462,170,562,280),fill=c);d.polygon([(545,205),(625,232),(548,250)],fill=c)
        d.polygon([(480,600),(544,600),(600,800),(512,760),(424,800)],fill=c)
        for x in(-70,0,70):
            d.line([(512+x*.4,640),(512+x,880)],fill=c,width=20)
            for k in(-34,0,34):d.line([(512+x,872),(512+x+k,935)],fill=c,width=14)
    if kind=='round': # 国籍の印（架空：二重の輪と 波）
        d.ellipse((12,12,1012,1012),fill=c);d.ellipse((112,112,912,912),fill=(0,0,0,0));d.ellipse((190,190,834,834),fill=c)
        for k in(0,1):d.line([(200+i*8,440+k*150+46*np.sin(i/12.5)) for i in range(79)],fill=(0,0,0,0),width=54)
    if kind=='claw':
        for i in range(3):d.polygon([(60+i*300,1000),(330+i*300,20),(200+i*300,1000)],fill=c)
    if kind=='tri':d.polygon([(512,40),(1000,960),(24,960)],outline=c,width=70)
    if kind=='arrow':d.polygon([(0,350),(620,350),(620,120),(1020,512),(620,904),(620,674),(0,674)],fill=c)
    if kind=='haz':
        for i in range(-10,12):d.polygon([(i*160,1024),(i*160+80,1024),(i*160+1104,0),(i*160+1024,0)],fill=c)
    return np.asarray(im).astype(np.float32)/255
def save(n,C,R,M,AO,N,A,q=90,res=None):
    C=np.clip(C,0,1);C=np.where(C<=.0031308,C*12.92,1.055*np.clip(C,1e-6,1)**(1/2.4)-.055)
    def dil(I):  # 継ぎ目の外へ 色を のばす
        I=(np.clip(I,0,1)*255).astype(np.uint8);m=(~A).astype(np.uint8);out=I.copy();k=np.ones((3,3),np.uint8);a=A.copy()
        for _ in range(8):
            g=cv2.dilate(np.where(a[...,None],out,0),k);na=cv2.dilate(a.astype(np.uint8),k)>0;out=np.where((na&~a)[...,None],g,out);a=na
        return out
    for t,I,qq in(('c',C,q),('o',np.stack([AO,R,M],-1),q-6),('n',N*.5+.5,q+2)):
        im=Image.fromarray(dil(I))
        if res:im=im.resize((res,res),Image.LANCZOS)
        im.save(f'{OUT}/{n}_{t}.webp',quality=qq,method=5)
