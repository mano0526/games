# 描いた絵・焼いたモデルを ゲーム用に まとめる
import os,shutil,sys
from PIL import Image
import numpy as np
# 透ける絵は、色に 透明度を（光の量で）かけておく。縁で まわりの色が まざって 白や黒の ふちどりが出るのを防ぐ（gfx.js 側で 割りもどす）
def premul(im):
    if im.mode!='RGBA': return im
    a=np.asarray(im).astype(np.float32)/255; c=a[...,:3]; l=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)*a[...,3:]
    a[...,:3]=np.where(l<=.0031308,l*12.92,1.055*np.maximum(l,1e-9)**(1/2.4)-.055); return Image.fromarray((a*255+.5).astype(np.uint8),'RGBA')
# 溶けた鉄の色：明るい所が 桃色に 白けるので、明るい赤だけ 橙〜黄へ 寄せる
def molten(im):
    a=np.asarray(im).astype(np.float32)/255; r,g,b=a[...,0],a[...,1],a[...,2]; ss=lambda x,p,q:(lambda t:t*t*(3-2*t))(np.clip((x-p)/(q-p),0,1))
    m=ss(r,.60,.92)*ss((r-b)/np.maximum(r,.02),.10,.30)*ss(r-g,.03,.12); a=a.copy(); a[...,1]=g*(1-m)+m*np.clip(g*.97,0,1); a[...,2]=b*(1-m)+m*b*np.clip(b*.62,.12,1); return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),im.mode)
# 大炉の 岩の側面：赤茶が 木の板に 見えるので、上は 黒い 溶岩色、下ほど 湖の 照り返しの 橙へ
def lavarock(im):
    a=np.asarray(im).astype(np.float32)/255; H=im.height; y=np.arange(H)[:,None]/H; ss=lambda x,p,q:(lambda t:t*t*(3-2*t))(np.clip((x-p)/(q-p),0,1)); r,g,b=a[...,0],a[...,1],a[...,2]
    l=.35*r+.5*g+.15*b; k=ss(y,.488,.500)*(1-ss(r,.62,.80)); d=ss(y,.56,.95); a=a.copy()
    for i,(u,v) in enumerate(((.98,1.62),(1.0,.90),(1.08,.50))): a[...,i]=a[...,i]*(1-k)+k*l*(u+(v-u)*d)*(1.06-.12*d)
    return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),im.mode)
S=os.environ.get('GAKE_OUT','/tmp/gake'); D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); os.makedirs(D,exist_ok=True)
def img(names,out,q):
    for n in names:
        p=os.path.join(S,n)
        if os.path.exists(p):
            im=Image.open(p); im=molten(im) if '6_' in n else im; im=premul(lavarock(im) if 'stage6' in n else im); im.save(os.path.join(D,out),quality=q,method=6,exact=True); s=im.resize((im.width//2,im.height//2),Image.LANCZOS); s.save(os.path.join(D,out.replace('.webp','_s.webp')),quality=q,method=6,exact=True); print(n,im.size,os.path.getsize(os.path.join(D,out))//1024,'KB'); return
img(['far_hi.png','far_mid.png','far_lo.png'],'far.webp',90); img(['stage_hi.png','stage_mid.png','stage_lo.png'],'stage.webp',90)
img(['far2_hi.png','far2_mid.png','far2_lo.png'],'far2.webp',90); img(['stage2_hi.png','stage2_mid.png','stage2_lo.png'],'stage2.webp',90)
img(['far3_hi.png','far3_mid.png','far3_lo.png'],'far3.webp',90); img(['stage3_hi.png','stage3_mid.png','stage3_lo.png'],'stage3.webp',90)
img(['far5_hi.png','far5_mid.png','far5_lo.png'],'far5.webp',90); img(['stage5_hi.png','stage5_mid.png','stage5_lo.png'],'stage5.webp',90)
img(['far7_hi.png','far7_mid.png','far7_lo.png'],'far7.webp',90); img(['stage7_hi.png','stage7_mid.png','stage7_lo.png'],'stage7.webp',90)
img(['far6_hi.png','far6_mid.png','far6_lo.png'],'far6.webp',90); img(['stage6_hi.png','stage6_mid.png','stage6_lo.png'],'stage6.webp',90)
img(['far4_hi.png','far4_mid.png','far4_lo.png'],'far4.webp',90); img(['stage4_hi.png','stage4_mid.png','stage4_lo.png'],'stage4.webp',90)
for f in('stage7.glb','env7.hdr','stage6.glb','env6.hdr','stage5.glb','env5.hdr','stage4.glb','env4.hdr','stage.glb','env.hdr','stage2.glb','env2.hdr','stage3.glb','env3.hdr'):
    if os.path.exists(S+'/'+f): shutil.copy(S+'/'+f,D)
for k in('kurogane','shigure','hibana','nagi','misaki','amane','iwao','tsuzumi','touma','yosuga','lift','bell','flap','tray'):
    d=os.path.join(S,k)
    if os.path.exists(d+'/m.glb'): shutil.copytree(d,os.path.join(D,k),dirs_exist_ok=True); print(k,sum(os.path.getsize(os.path.join(d,f)) for f in os.listdir(d))//1024,'KB')
