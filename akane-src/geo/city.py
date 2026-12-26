# 街の建物：輪郭 → 向きつきの四角 → 1つ16バイト
import pickle,numpy as np,struct,cv2,gzip,os,json
from rasterio.warp import transform
S=os.environ['GEO'];O=os.environ['DST'];R=pickle.load(open(f'{S}/hako_b.pkl','rb'))
(cx,),(cy,)=transform("EPSG:4326","EPSG:32654",[140.70],[41.80])
def ring(b):
    o=1;t,=struct.unpack_from('<I',b,1)
    if t==6:b=b[9:];t=3
    if t!=3:return None
    n,=struct.unpack_from('<I',b,9);return np.frombuffer(b,'<f8',n*2,13).reshape(-1,2)
P=[];K=[]
for r in R:
    q=ring(r['geometry'])
    if q is not None and len(q)>3:P.append(q);K.append(r)
n=np.cumsum([0]+[len(p) for p in P]);A=np.concatenate(P);x,y=transform("EPSG:4326","EPSG:32654",A[:,0].tolist(),A[:,1].tolist());X=np.array(x)-cx;Y=np.array(y)-cy
rng=np.random.default_rng(1);out=[];cnt=[0]*4
dtc=lambda x,z:np.hypot(x-1500,z-3000)
for i,r in enumerate(K):
    q=np.stack([X[n[i]:n[i+1]],-Y[n[i]:n[i+1]]],1).astype(np.float32);(mx,mz),(w,d),a=cv2.minAreaRect(q)
    if w<2.5 or d<2.5 or abs(mx)>15800 or abs(mz)>15800:continue
    if w<d:w,d,a=d,w,a+90
    ar=w*d;fill=abs(cv2.contourArea(q))/ar;s=np.sqrt(max(fill,.4));w*=s**.6;d*=s**.6;c=r['class'];u=rng.random()
    if c=='greenhouse':t,h=3,3.2
    elif c=='storage_tank':t,h=2,9+4*u
    elif ar<220:t,h=0,(5.6+2.2*u if ar>45 else 2.8)
    elif ar<700:t,h=(0 if u<.35 else 1),7+u*u*16
    else:t,h=(1 if u<.45 else 2),8+u**2*(24 if u<.45 else 8)
    if c in('apartments','hotel'):t,h=1,15+u*20
    if r['num_floors']:h=r['num_floors']*3.1+1;t=1 if h>9 else t
    cnt[t]+=1;out.append((mx,mz,w,d,np.radians(a)%(2*np.pi),h,t,rng.random()))
o=np.array(out,np.float32);cell=((o[:,0]+16000)//1000).astype(int)+((o[:,1]+16000)//1000).astype(int)*32;o=o[np.argsort(cell,kind='stable')]
b=np.zeros((len(o),8),'<u2');b[:,0]=(o[:,0]+16384)*2;b[:,1]=(o[:,1]+16384)*2;b[:,2]=o[:,2]*50;b[:,3]=o[:,3]*50;b[:,4]=o[:,4]/(2*np.pi)*65535;b[:,5]=o[:,5]*100;b[:,6]=o[:,6];b[:,7]=o[:,7]*65535
z=gzip.compress(b.T.tobytes(),9);open(f'{O}/hako_b.bin','wb').write(z);print(len(o),cnt,len(z)/1e6)
