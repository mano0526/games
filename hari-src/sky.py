# 外の景色：Poly Haven の360度写真（CC0）を 太陽の向きに合わせて回し、明るさを そろえて 書き出す
#   使い方：HDRI=写真の置き場 python sky.py 出力先(hari)   写真は {名前}_4k.hdr か {名前}.hdr
import sys,os,json,math
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
from PIL import Image
D=sys.argv[1]; H=os.environ['HDRI']
# sun＝太陽のある向き（ゲームの座標 x,z）。None の時は u＝写真の中の この位置を at＝戸口(0)・窓(.75) の方へ。ground＝地面の明るさの目標、M＝いちばん明るい値
P=dict(asa=dict(f='dry_orchard_meadow',sun=(.62,.42),ground=.19,M=2.3,wb=(1.04,1,.93)),
       yuu=dict(f='evening_field',sun=(.925,-.33),ground=.062,M=.62,wb=(1.22,.98,.74)),
       yoru=dict(f='moonlit_golf',sun=(.60,.42),ground=.0042,M=.05,wb=(.62,.82,1.25)),
       ame=dict(f='belfast_open_field',sun=None,u=.24,at=.93,ground=.085,M=.62,wb=(.95,1,1.04)))
mp=f'{D}/meta.json'; meta=json.load(open(mp))
for m,p in P.items():
    f=next(q for q in(f"{H}/{p['f']}_4k.hdr",f"{H}/{p['f']}.hdr") if os.path.exists(q)); a=np.maximum(cv2.imread(f,-1)[...,::-1],0).astype(np.float32); h,w=a.shape[:2]; L=a@np.array([.21,.71,.08],np.float32)
    if p['sun']:
        s=cv2.resize(L,(512,256),interpolation=cv2.INTER_AREA); us=(np.unravel_index(cv2.GaussianBlur(s,(0,0),2).argmax(),s.shape)[1]+.5)/512; ud=math.atan2(p['sun'][0],-p['sun'][1])/(2*math.pi)+.5
    else: us,ud=p['u'],p['at']
    a=np.roll(a,int(round((ud-us)*w)),1); g=float(np.median(L[int(h*.54):int(h*.75)])); a=a*(p['ground']/g)*np.array(p['wb'],np.float32); M=p['M']; k=.45*M
    l=a.max(-1,keepdims=True); t=np.where(l>k,k+(M-k)*(1-np.exp(-(l-k)/(M-k))),l); a=a*(t/np.maximum(l,1e-9)); c=np.clip(a/M,0,1); c=np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
    im=Image.fromarray((c*255+.5).astype(np.uint8)); im.save(f'{D}/sky_{m}_4k.webp',quality=80,method=6); im.resize((2048,1024),3).save(f'{D}/sky_{m}.webp',quality=80,method=6); meta['sky'][m]=M; print(m,round(us,3),round(ud,3),os.path.getsize(f'{D}/sky_{m}_4k.webp')>>10,'KB')
json.dump(meta,open(mp,'w'))
