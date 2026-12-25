# 晴れた 昼の 光と 空の絵： python noon.py 元.hdr 絵の出力フォルダー（kloofendal_48d_partly_cloudy_puresky、Poly Haven、CC0）
import math,numpy as np,os
AZ,EL=math.radians(-62),math.radians(48.2); SKYS=.35; SUNE=9.4; SUNC=(1.,.93,.82); sd=np.array([math.cos(AZ)*math.cos(EL),math.sin(AZ)*math.cos(EL),math.sin(EL)])
if __name__=='__main__':
    import cv2,sys; S=os.environ['TS']; h=cv2.imread(sys.argv[1],-1)[:,:,:3]; H,W=h.shape[:2]; u=(math.atan2(math.sin(AZ),-math.cos(AZ))/2/math.pi+.5); h=np.roll(h,int(round((u-.5947)*W)),1)
    s=np.clip(h[:H//2][::-1]/15.75,0,1)**(1/3)
    for w,n in((8192,'sky_y'),(4096,'sky2_y')): cv2.imwrite(f'{sys.argv[2]}/{n}.avif',(cv2.resize(s,(w,w//4),interpolation=cv2.INTER_CUBIC if w>W else cv2.INTER_AREA).clip(0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_AVIF_QUALITY,80])
    b=np.clip(cv2.resize(h,(4096,2048),interpolation=cv2.INTER_AREA),0,15.75); b[1030:]=b[1000:1020].mean((0,1))*.35; cv2.imwrite(f'{S}/hdr/sky_y.hdr',b.astype(np.float32))
