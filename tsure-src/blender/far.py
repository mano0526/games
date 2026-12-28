# 遠くの 山：本物の 標高（カラコルム・コンコルディア。Terrain Tiles＝AWS の 公開データ）→ まわりを ぐるりと 囲む 形と 絵
import os,json,cv2,numpy as np
S=os.environ['S'];O=S+'/out';os.makedirs(O,exist_ok=True);H=np.load(S+'/dem/karak.npy');MP=31.0135
H=cv2.medianBlur(H,5);bad=cv2.GaussianBlur(H,(0,0),4);H=np.where(np.abs(H-bad)>420,bad,H)
c=(956*1.0,1150*1.0) # コンコルディア（氷河の 出会う所）
rng=np.random.default_rng(2)
U=4;x0,y0=int(c[0]-560),int(c[1]-560);T=H[y0:y0+1120,x0:x0+1120];n=1120*U;T=cv2.resize(T,(n,n),interpolation=cv2.INTER_CUBIC)
def ns(sz):q=rng.random((sz+3,sz+3)).astype('f4');return cv2.resize(q,(n,n),interpolation=cv2.INTER_CUBIC)
sl=cv2.GaussianBlur(np.hypot(cv2.Sobel(T,5,1,0),cv2.Sobel(T,5,0,1))/8/(MP/U),(0,0),5);k=np.clip((sl-.35)/.5,0,1)
# 岩の ひだ：急な 斜面ほど 深い
gx=cv2.GaussianBlur(cv2.Sobel(T,5,1,0),(0,0),14);gy=cv2.GaussianBlur(cv2.Sobel(T,5,0,1),(0,0),14);D=0
for sz,a in((110,150),(230,85),(480,46),(1000,24),(2000,12)):q=1-np.abs(ns(sz)*2-1);D=D+(q*q-.4)*a
T=T+D*k+(ns(700)-.5)*6
u=MP/U;gx=cv2.Sobel(T,5,1,0)/8/u;gy=cv2.Sobel(T,5,0,1)/8/u;sl=np.hypot(gx,gy)
NA,NR=4096,768;R0,R1=1300,17000;ra=R0*(R1/R0)**(np.arange(NR)/(NR-1));an=np.arange(NA)/NA*2*np.pi
def smp(M,r,a):
    A,RR=np.meshgrid(a,r);px=((c[0]-x0)*U+RR*np.sin(A)/u).astype('f4');py=((c[1]-y0)*U-RR*np.cos(A)/u).astype('f4');return cv2.remap(M.astype('f4'),px,py,cv2.INTER_LINEAR)
h=smp(T,ra,an);nx=smp(gx,ra,an);ny=smp(-gy,ra,an) # x＝東、北＝+
occ=np.clip(.5+(smp(T,ra,an)-smp(cv2.GaussianBlur(T,(0,0),26),ra,an))/260,0,1)
l=np.sqrt(nx*nx+ny*ny+1);N=np.stack([occ,-ny/l*.5+.5,-nx/l*.5+.5],2) # b,g,r → r 東西, g 南北, b くぼみ
cv2.imwrite(O+'/far_n.webp',(np.clip(N,0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,88])
MA,MR=1024,144;rm=R0*(R1/R0)**(np.arange(MR)/(MR-1));am=np.arange(MA)/MA*2*np.pi;hm=smp(cv2.GaussianBlur(T,(0,0),1.6),rm,am);q=np.clip((hm-3500),0,6000)
(q*10).astype('<u2').tofile(O+'/far.bin');json.dump(dict(na=MA,nr=MR,r0=R0,r1=R1,base=3500),open(O+'/far.json','w'));print(os.path.getsize(O+'/far_n.webp')//1024,'KB',hm.min(),hm.max())
v=np.clip(.55+(nx*.6+ny*.5)*-.6,0,1);cv2.imwrite(S+'/far.jpg',(cv2.resize(v[::-1],(1600,500))*255).astype('u1'))
