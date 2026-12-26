# 空の絵：Poly Haven の the_sky_is_on_fire_8k.hdr（CC0）→ sky.avif / sky2.avif
# 使い方: python sky.py 入力.hdr 出力フォルダー   太陽の向きに合わせて横へ回し、上半分だけを 明るさ15.75までの 1/3乗で保存
import sys,os
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
s=cv2.imread(sys.argv[1],-1)[:,:,:3]; H,W=s.shape[:2]
s=np.roll(s,int(round((.357-.6643)*W)),1)[:H//2][::-1]
s=np.clip(s/15.75,0,1)**(1/3)
for w,n in((8192,'sky'),(4096,'sky2')): cv2.imwrite(f'{sys.argv[2]}/{n}.avif',(cv2.resize(s,(w,w//4),interpolation=cv2.INTER_AREA)*255+.5).astype(np.uint8),[cv2.IMWRITE_AVIF_QUALITY,80])
