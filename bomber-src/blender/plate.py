# 描いた EXR → ゲーム用の絵。 python plate.py 入力の頭 出力の頭 [はば,はば…]
#  _f 全部の光 _s 太陽の直接の光が 全体の 何割か（そのままの値） _b 物の色 _d 床からの 高さ（-.4〜2.72 を 0〜255、可逆。奥行きは 視線から 計算できる）。明るさは v=(x/2.5)^(1/2.4)
import sys,json,cv2,numpy as np
from exr import rd
from PIL import Image
I,O=sys.argv[1:3];WS=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else [2560]
c=json.load(open(I+'.json'));A=rd(I+'_full.exr');B=rd(I+'_sun.exr');F=A['Combined'];Sn=B['Combined'];al=A.get('DiffCol',A.get('Diffuse Color'));z=[A[k] for k in A if k in('Depth','Z')][0][...,0];em=A.get('Emission',0*F)
Sn=np.maximum(Sn-em,0);Sn=np.minimum(Sn,F*1.02);h,w=z.shape
# 奥行き → 世界の位置 → 盤からの はなれ
P=np.array(c['pos']);T=np.array(c['tgt']);f=T-P;f/=np.linalg.norm(f);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f);t=np.tan(np.radians(c['fov'])/2);y,x=np.mgrid[0:h,0:w];nx=(x+.5)/w*2-1;ny=1-(y+.5)/h*2;dv=f+nx[...,None]*t*w/h*r+ny[...,None]*t*u # Cycles の Depth は カメラの 面からの きょり（ななめの きょりでは ない）。だから dv は 長さ1に しない
W=P+dv*z[...,None];o=np.hypot(np.maximum(np.abs(W[...,0])-7.7,0),np.maximum(np.abs(W[...,2])-6.7,0));vz=(W-P)@f
# まわりは ゆるく ぼかす（盤が 主役に なる。模型を のぞいた時の 見え方）
bl=np.clip((o-.5)/5.5,0,1);bl=cv2.GaussianBlur(bl.astype(np.float32),(0,0),w/300);sg=w/2560*5.0
def dof(x):
    L=[x]+[cv2.GaussianBlur(x,(0,0),sg*k) for k in(.3,.62,1.)];p=bl*3;o_=np.zeros_like(x)
    for k in range(4):o_+=L[k]*np.clip(1-np.abs(p-k),0,1)[...,None]
    return o_
F,Sn,al=[dof(np.asarray(q,np.float32)) for q in(F,Sn,np.minimum(al,1))]
enc=lambda x:np.clip((np.maximum(x,0)/2.5)**(1/2.4)*255+np.random.default_rng(1).random(x.shape)-.5+.5,0,255).astype(np.uint8)
rt=cv2.GaussianBlur(np.clip(Sn/np.maximum(F,2e-3),0,1),(0,0),w/2560*.8) # 太陽の光は「全体の 何割か」で 持つ（引き算だと 圧縮の 粗が 影の中に 出る）
q=np.clip((W[...,1]+.4)/3.12*255+.5,0,255).astype(np.uint8)
for k in WS:
    H=int(round(k*h/w));rs=lambda x:cv2.resize(x,(k,H),interpolation=cv2.INTER_AREA) if k<w else x
    n='' if k==WS[0] else f'_{k}'
    Image.fromarray(enc(rs(F))).save(f'{O}_f{n}.webp',quality=90,method=6);Image.fromarray(np.clip(rs(rt)*255+.5,0,255).astype(np.uint8)).save(f'{O}_s{n}.webp',quality=88,method=6);H2=H//2;Image.fromarray(enc(cv2.resize(al,(k//2,H2),interpolation=cv2.INTER_AREA))).save(f'{O}_b{n}.webp',quality=84,method=6)
    d=cv2.resize(q,(min(k,2048),int(round(min(k,2048)*h/w))),interpolation=cv2.INTER_NEAREST);Image.fromarray(d).convert('RGB').save(f'{O}_d{n}.webp',lossless=True,quality=100,method=6)
    import os;print(k,H,[os.path.getsize(f'{O}_{s}{n}.webp')//1024 for s in 'fsbd'])
# 床に 当たる 光の量（動く物の 明るさを そろえる）
fl=(np.abs(W[...,1])<.05)&(o<=0)&(al.min(-1)>.03);S_=Sn/np.maximum(al,1e-3);A_=(F-Sn)/np.maximum(al,1e-3);lit=fl&(S_[...,1]>np.percentile(S_[fl][:,1],70))
c.update(sunE=[round(float(v),3) for v in np.median(S_[lit],0)],ambE=[round(float(v),3) for v in np.median(A_[lit],0)],w=WS[0],sizes=WS,h=int(round(WS[0]*h/w)));json.dump(c,open(O+'.json','w'))
