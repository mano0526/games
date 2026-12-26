# 着物と 帯の 柄（自分で えがいた 小紋）： python3 kimono.py yofuda/t の場所 元の着物の絵
import sys,math,numpy as np,cv2;from PIL import Image,ImageDraw
D,src=sys.argv[1:3];R=np.random.default_rng(9);N=1024;S=3
a=np.asarray(Image.open(src).convert('RGB').resize((N,N))).astype(np.float32)/255;org=(a[...,2]<.25)[...,None] # 橙＝型紙の 外
# 地：深い 紫。小さな 梅を ちらす（大きさは 布の 上で 約2.4cm）
im=Image.new('L',(N*S,N*S),0);d=ImageDraw.Draw(im);pts=[]
for _ in range(9000):
    p=R.random(2)*N
    if all((p[0]-q[0])**2+(p[1]-q[1])**2>27**2 for q in pts[-400:]) and all((p[0]-q[0])**2+(p[1]-q[1])**2>27**2 for q in pts):pts.append(p)
for x,y in pts:
    r=R.uniform(4.2,6.4);t=R.random()*6.3;x*=S;y*=S;f=R.random()
    if f<.62:
        for k in range(5):q=t+k*2*math.pi/5;cx,cy=x+math.cos(q)*r*S*.62,y+math.sin(q)*r*S*.62;e=r*S*.44;d.ellipse([cx-e,cy-e,cx+e,cy+e],fill=210)
        e=r*S*.20;d.ellipse([x-e,y-e,x+e,y+e],fill=40)
    else:
        for k in range(3):q=t+k*2.1;cx,cy=x+math.cos(q)*r*S*.8,y+math.sin(q)*r*S*.8;e=1.5*S;d.ellipse([cx-e,cy-e,cx+e,cy+e],fill=170)
m=np.asarray(im.resize((N,N),Image.LANCZOS)).astype(np.float32)[...,None]/255
l=a.mean(2,keepdims=True);l=l/np.median(l[~org[...,0]]);k_=cv2.dilate(org.astype(np.uint8)[...,0],np.ones((7,7)))[...,None]>0;l=np.where(k_,1,l);n=cv2.GaussianBlur(R.random((N,N)).astype(np.float32),(0,0),20);n=((n-n.mean())/n.std())[...,None]
b=np.array([.185,.085,.205])*np.clip(l,.6,1.3)*(1+.06*n);o=b*(1-m*.8)+np.array([.62,.50,.44])*m*.8
Image.fromarray((np.clip(o,0,1)*255).astype('u1')).save(D+'/k_outfit_shino.webp',quality=90,method=6)
# 帯：金茶の 織り。青海波と 細い 横すじ（くり返し できる）
N=512;im=Image.new('L',(N*S,N*S),0);d=ImageDraw.Draw(im);r=N*S/12
for j in range(52,-2,-1):
    for i in range(-1,14):
        x=i*r+(j%2)*r/2;y=j*r/4
        for k in range(4):e=r/2*(1-k*.25);d.ellipse([x-e,y-e,x+e,y+e],fill=0 if k%2 else 255)
        e=r/2;d.arc([x-e,y-e,x+e,y+e],0,360,fill=90,width=4)
m=np.asarray(im.resize((N,N),Image.LANCZOS)).astype(np.float32)[...,None]/255;y=np.arange(N)[:,None,None];w=.93+.07*np.sin(y*np.pi/1.5);ed=((np.abs(y/N-.5)>.42)).astype(np.float32);ln=((np.abs(np.abs(y/N-.5)-.40)<.008)).astype(np.float32)
o=(np.array([.27,.17,.075])*(1-m)+np.array([.47,.33,.15])*m)*w;o=o*(1-ed)+np.array([.20,.045,.06])*ed;o=o*(1-ln)+np.array([.62,.47,.22])*ln;o*=1+.10*(R.random((N,N,1))-.5)
Image.fromarray((np.clip(o,0,1)*255).astype('u1')).save(D+'/k_obi.webp',quality=90,method=6)
h=cv2.GaussianBlur((m[...,0]+.3*np.sin(np.arange(N)*np.pi/1.5)[:,None]).astype(np.float32),(0,0),.9);gx=cv2.Sobel(h,cv2.CV_32F,1,0)*.5;gy=cv2.Sobel(h,cv2.CV_32F,0,1)*.5;v=np.stack([-gx,gy,np.ones_like(h)],-1);v/=np.linalg.norm(v,axis=2,keepdims=True);Image.fromarray(((v*.5+.5)*255).astype('u1')).save(D+'/k_obi_n.webp',quality=88,method=6)
# 組みひも
N=64;x,y=np.meshgrid(np.arange(N),np.arange(N));g=.5+.5*np.sin((x+np.abs((y%32)-16)*2)*2*np.pi/16);o=np.array([.62,.55,.42])*(.55+.45*g[...,None]);Image.fromarray((np.clip(o,0,1)*255).astype('u1')).save(D+'/k_obis.webp',quality=90)
