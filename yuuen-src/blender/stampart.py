# スタンプ帳の 判こ 9つ（3×3）。 python stampart.py 出力.webp
import sys,numpy as np,cv2
N=300;K=4;R=np.random.default_rng(2);out=np.zeros((N*3,N*3,4),'u1')
C=[(63,79,217),(106,70,200),(60,120,214),(150,110,40),(110,60,80),(48,110,200),(60,64,205),(130,60,130),(70,60,200)]
def P(a,L,v=255): cv2.fillPoly(a,[np.round(np.array(L,float)*K*16).astype(int)],v,cv2.LINE_AA,4)
def L_(a,L,w,v=255): cv2.polylines(a,[np.round(np.array(L,float)*K*16).astype(int)],False,v,int(w*K),cv2.LINE_AA,4)
def O(a,x,y,r,v=255,w=-1): cv2.circle(a,(int(x*K*16),int(y*K*16)),int(r*K*16),v,w if w<0 else int(w*K),cv2.LINE_AA,4)
arc=lambda x,y,r,a,b,n=30,ry=None:[(x+np.cos(t)*r,y+np.sin(t)*(ry or r)) for t in np.linspace(a,b,n)]
def wheel(a):
    O(a,150,135,72,255,9);O(a,150,135,55,255,4);[L_(a,[(150,135),(150+np.cos(t)*72,135+np.sin(t)*72)],4) for t in np.arange(8)*np.pi/4];[O(a,150+np.cos(t)*72,135+np.sin(t)*72,11) for t in np.arange(8)*np.pi/4+.39];L_(a,[(108,235),(150,135),(192,235)],9);O(a,150,135,12)
def coaster(a):
    pts=[(x,190-70*np.sin((x-50)/200*np.pi*1.5)*np.exp(-(x-50)/260)) for x in range(50,252,4)];L_(a,pts,9);[L_(a,[p,(p[0],228)],4) for p in pts[2::6]]
    for i in(4,9,14): x,y=pts[i];x2,y2=pts[i+4];d=np.array([x2-x,y2-y]);d/=np.linalg.norm(d);n=np.array([d[1],-d[0]]);b=np.array([x,y])+n*8;P(a,[b,b+d*18,b+d*18+n*15,b+n*15]);O(a,*(b+d*9+n*24),8)
def carou(a):
    P(a,[(60,120),(150,62),(240,120)]);[P(a,arc(75+i*30,120,15,0,np.pi)) for i in range(6)];L_(a,[(150,62),(150,46)],5);O(a,150,44,7);L_(a,[(150,132),(150,236)],5);P(a,[(95,176),(104,150),(122,140),(130,150),(128,160),(140,166),(182,164),(200,178),(206,206),(198,206),(192,186),(188,222),(178,222),(174,196),(134,196),(122,222),(112,222),(120,186),(112,166),(102,180)])
def kart(a):
    P(a,[(62,186),(84,168),(120,164),(140,150),(186,150),(196,166),(238,172),(240,196),(62,198)]);[O(a,x,200,22) or O(a,x,200,9,0) for x in(98,206)];O(a,156,122,24);P(a,[(150,116),(180,114),(180,128),(152,128)],0);[L_(a,[(x,y),(x+l,y)],5) for x,y,l in((50,120,50),(38,140,62),(56,100,34))]
def ghost(a):
    P(a,arc(150,132,58,np.pi,2*np.pi)+[(208,220),(190,204),(170,224),(150,206),(130,224),(110,204),(92,220)]);O(a,130,134,9,0);O(a,170,134,9,0);P(a,arc(150,160,14,0,2*np.pi,ry=9),0);P(a,[(148,164),(158,164),(156,190),(150,190)],255);L_(a,[(92,160),(70,150)],16);L_(a,[(208,160),(230,150)],16)
def shoot(a): [O(a,150,150,r,v) for r,v in((82,255),(66,0),(50,255),(34,0),(18,255))];L_(a,[(150,150),(232,68)],8);P(a,[(224,60),(244,40),(250,66),(230,76)])
def eat(a):
    P(a,[(110,150),(190,150),(150,246)]);[L_(a,[(120+i*16,152),(146+i*6,226)],3,0) for i in range(4)];L_(a,[(108,147),(192,147)],5,0);O(a,150,112,42);O(a,126,132,20);O(a,176,132,20);O(a,150,62,13);O(a,150,62,16,0,3);L_(a,arc(150,112,26,3.6,4.6),6,0)
def para(a):
    P(a,arc(138,150,72,np.pi,2*np.pi,ry=58)+arc(138,150,72,0,np.pi,ry=40));P(a,[(196,140),(226,118),(222,92),(240,106),(262,96),(254,122),(236,134),(210,170)]);O(a,96,144,7,0);L_(a,arc(96,150,26,.5,1.6),5,0);[L_(a,[(120+i*18,176),(114+i*18,186)],4,0) for i in range(4)];L_(a,[(128,90),(122,64)],6);L_(a,[(128,90),(140,62)],6);[O(a,x,y,6) for x,y in((60,80),(200,64),(230,190),(70,206))]
def fire(a):
    for n,r0,r1,w in((16,20,46,6),(16,56,86,7)): [L_(a,[(150+np.cos(t)*r0,140+np.sin(t)*r0),(150+np.cos(t)*r1,140+np.sin(t)*r1)],w) for t in np.arange(n)*2*np.pi/n+(.2 if n and r0>30 else 0)]
    O(a,150,140,9);[O(a,150+np.cos(t)*97,140+np.sin(t)*97,5) for t in np.arange(16)*np.pi/8]
for i,f in enumerate((wheel,coaster,carou,kart,ghost,shoot,eat,para,fire)):
    a=np.zeros((N*K,N*K),'u1');f(a);b=cv2.resize(a,None,fx=.74,fy=.74,interpolation=3);o=(N*K-b.shape[0])//2;a[:]=0;a[o:o+b.shape[0],o:o+b.shape[1]]=b;O(a,150,150,138,255,9);O(a,150,150,125,255,3)
    a=cv2.resize(a,(N,N),interpolation=3).astype('f4')/255;n=cv2.GaussianBlur(R.standard_normal((N,N)),(0,0),1.3);n/=n.std();m=cv2.GaussianBlur(R.standard_normal((N,N)),(0,0),26);m/=m.std();a*=np.clip(1.0-.55*np.clip(n-1.0+m*.4,0,1.5),.1,1)*(.9+.08*m);r,c=divmod(i,3);t=out[r*N:(r+1)*N,c*N:(c+1)*N];t[...,:3]=C[i];t[...,3]=np.clip(a,0,1)*255
cv2.imwrite(sys.argv[1],out,[cv2.IMWRITE_WEBP_QUALITY,88])
