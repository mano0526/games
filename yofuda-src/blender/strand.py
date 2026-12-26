# 毛の束の 絵（8列。0〜4 ふつう・5 まばら・6 うぶ毛・7 眉）→ yofuda/t/k_strand.webp。 python3 strand.py yofudaの場所
import sys,numpy as np,cv2;from PIL import Image
R=np.random.default_rng(4);K=2;W,H=1024*K,512*K;A=np.zeros((H,W),np.float32);L=np.zeros((H,W),np.float32)+.8;c=W//8
for j in range(8):
    n,wd=[(34,1.5)]*5+[(9,1.3)],0
    n,wd={5:(9,1.25),6:(9,1.0),7:(5,3.4)}.get(j,(36,1.5));a=np.zeros((H,W),np.float32)
    for k in range(n):
        x0=(j+R.uniform(.10,.90))*c;x1=x0+R.normal(0,.10)*c;x2=x1+((j+.5)*c-x1)*R.uniform(.0,.55)+R.normal(0,.09)*c;y0=R.uniform(0,.05)*H if j<6 else R.uniform(0,.10)*H;y1=(R.uniform(.62,1.) if j<6 else R.uniform(.5,.98))*H;t=np.linspace(0,1,40);x=(1-t)**2*x0+2*t*(1-t)*x1+t*t*x2;x=np.clip(x,j*c+5,(j+1)*c-6);y=y0+(y1-y0)*t;g=R.uniform(.50,1.)
        for i in range(39):
            q=t[i];w=wd*K*(1-q**2.2*.85)*(min(1,q*8+.5) if j<6 else min(1,q*5+.6));p=(int(x[i]*8),int(y[i]*8)),(int(x[i+1]*8),int(y[i+1]*8));cv2.line(A,*p,float(1),max(1,int(round(w))),cv2.LINE_AA,3);cv2.line(L,*p,float(g),max(1,int(round(w+1))),cv2.LINE_AA,3)
A=cv2.resize(np.clip(A,0,1),(W//K,H//K),interpolation=cv2.INTER_AREA);L=cv2.resize(L,(W//K,H//K),interpolation=cv2.INTER_AREA);a=A[...,None];x=cv2.GaussianBlur(L*A,(0,0),3)/np.maximum(cv2.GaussianBlur(A,(0,0),3),1e-3);L=np.where(A>.4,L,np.where(A>.0,x,.8))
im=np.dstack([L]*3+[A]);Image.fromarray((im*255).clip(0,255).astype('u1'),'RGBA').save(sys.argv[1]+'/t/k_strand.webp',quality=90,method=5,exact=True);print([round(float(A[:,i*128:(i+1)*128].mean()),2) for i in range(8)])
