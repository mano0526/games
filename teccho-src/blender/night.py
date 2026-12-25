# 月夜の 光の設定と 空の絵： python night.py 8kの.hdr 出力フォルダー（kloppenheim_07_puresky、Poly Haven、CC0）
import cv2,numpy as np,json,math,os,sys
S=os.environ['TS']; AZ,EL=math.radians(300),math.radians(38); h=cv2.imread(sys.argv[1],-1)[:,:,:3]; H,W=h.shape[:2]
u=(math.atan2(math.sin(AZ),-math.cos(AZ))/2/math.pi+.5); h=np.roll(h,int(round((u-.5957)*W)),1)
h=h*np.array([1.12,1.0,.86],np.float32)            # BGR 夜らしく 少し青へ
s=np.clip(h[:H//2][::-1]/15.75,0,1)**(1/3)
for w,n in((8192,'sky_n'),(4096,'sky2_n')): cv2.imwrite(f'{sys.argv[2]}/{n}.avif',(cv2.resize(s,(w,w//4),interpolation=cv2.INTER_AREA)*255+.5).astype(np.uint8),[cv2.IMWRITE_AVIF_QUALITY,80])
b=cv2.resize(h,(4096,2048),interpolation=cv2.INTER_AREA); b[1030:]=b[1000:1020].mean((0,1))*.35; cv2.imwrite(f'{S}/hdrn/sky_n.hdr',b)
C=(.60,.78,1.); E=.75; json.dump(dict(sun=[math.cos(AZ)*math.cos(EL),math.sin(AZ)*math.cos(EL),math.sin(EL)],c=C,e=E,sky=.17),open(f'{S}/tod_n.json','w'))
