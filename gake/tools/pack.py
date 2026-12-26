# 描いた絵・焼いたモデルを ゲーム用に まとめる
import os,shutil,sys
from PIL import Image
import numpy as np
# 透ける絵は、色に 透明度を（光の量で）かけておく。縁で まわりの色が まざって 白や黒の ふちどりが出るのを防ぐ（gfx.js 側で 割りもどす）
def premul(im):
    if im.mode!='RGBA': return im
    a=np.asarray(im).astype(np.float32)/255; c=a[...,:3]; l=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)*a[...,3:]
    a[...,:3]=np.where(l<=.0031308,l*12.92,1.055*np.maximum(l,1e-9)**(1/2.4)-.055); return Image.fromarray((a*255+.5).astype(np.uint8),'RGBA')
S=os.environ.get('GAKE_OUT','/tmp/gake'); D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); os.makedirs(D,exist_ok=True)
def img(names,out,q):
    for n in names:
        p=os.path.join(S,n)
        if os.path.exists(p):
            im=premul(Image.open(p)); im.save(os.path.join(D,out),quality=q,method=6,exact=True); s=im.resize((im.width//2,im.height//2),Image.LANCZOS); s.save(os.path.join(D,out.replace('.webp','_s.webp')),quality=q,method=6,exact=True); print(n,im.size,os.path.getsize(os.path.join(D,out))//1024,'KB'); return
img(['far_hi.png','far_mid.png','far_lo.png'],'far.webp',90); img(['stage_hi.png','stage_mid.png','stage_lo.png'],'stage.webp',90)
img(['far2_hi.png','far2_mid.png','far2_lo.png'],'far2.webp',90); img(['stage2_hi.png','stage2_mid.png','stage2_lo.png'],'stage2.webp',90)
img(['far3_hi.png','far3_mid.png','far3_lo.png'],'far3.webp',90); img(['stage3_hi.png','stage3_mid.png','stage3_lo.png'],'stage3.webp',90)
img(['far5_hi.png','far5_mid.png','far5_lo.png'],'far5.webp',90); img(['stage5_hi.png','stage5_mid.png','stage5_lo.png'],'stage5.webp',90)
img(['far6_hi.png','far6_mid.png','far6_lo.png'],'far6.webp',90); img(['stage6_hi.png','stage6_mid.png','stage6_lo.png'],'stage6.webp',90)
img(['far4_hi.png','far4_mid.png','far4_lo.png'],'far4.webp',90); img(['stage4_hi.png','stage4_mid.png','stage4_lo.png'],'stage4.webp',90)
for f in('stage6.glb','env6.hdr','stage5.glb','env5.hdr','stage4.glb','env4.hdr','stage.glb','env.hdr','stage2.glb','env2.hdr','stage3.glb','env3.hdr'):
    if os.path.exists(S+'/'+f): shutil.copy(S+'/'+f,D)
for k in('kurogane','shigure','hibana','nagi','misaki','amane','iwao','tsuzumi','touma','lift','bell','flap','tray'):
    d=os.path.join(S,k)
    if os.path.exists(d+'/m.glb'): shutil.copytree(d,os.path.join(D,k),dirs_exist_ok=True); print(k,sum(os.path.getsize(os.path.join(d,f)) for f in os.listdir(d))//1024,'KB')
