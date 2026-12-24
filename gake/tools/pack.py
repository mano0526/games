# 描いた絵・焼いたモデルを ゲーム用に まとめる
import os,shutil,sys
from PIL import Image
S=os.environ.get('GAKE_OUT','/tmp/gake'); D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets'); os.makedirs(D,exist_ok=True)
def img(names,out,q):
    for n in names:
        p=os.path.join(S,n)
        if os.path.exists(p):
            im=Image.open(p); im.save(os.path.join(D,out),quality=q,method=6,exact=False); print(n,im.size,os.path.getsize(os.path.join(D,out))//1024,'KB'); return
img(['far_hi.png','far_mid.png','far_lo.png'],'far.webp',90); img(['stage_hi.png','stage_mid.png','stage_lo.png'],'stage.webp',90)
for f in('stage.glb','env.hdr'):
    if os.path.exists(S+'/'+f): shutil.copy(S+'/'+f,D)
for k in('kurogane','shigure','hibana','nagi','lift'):
    d=os.path.join(S,k)
    if os.path.exists(d+'/m.glb'): shutil.copytree(d,os.path.join(D,k),dirs_exist_ok=True); print(k,sum(os.path.getsize(os.path.join(d,f)) for f in os.listdir(d))//1024,'KB')
