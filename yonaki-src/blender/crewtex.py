# 印刷所の みなさんの 服の色：無地の 上着＋ズボン（MakeHuman の 絵＝CC0 から）。 MH=… python3 crewtex.py（people.py の 前に）
import numpy as np,os;from PIL import Image
T=os.environ['MH'].rstrip('/')+'/textures/outfit_'
def mk(src,out,top,bot,rects,cuff):
    o=np.asarray(Image.open(T+src+'.jpg').convert('RGB').resize((1024,1024),1),np.float32)/255;s=np.asarray(Image.open(T+src+'_solid.jpg').convert('L').resize((1024,1024),1),np.float32)/255;H,W=s.shape;m=np.zeros((H,W),bool)
    for x0,y0,x1,y1 in rects:m[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]=1
    # 上着：もとの 線（えり・そで）は 少し こい色で のこす。胸の しるしは 消す
    l=o@np.array([.3,.55,.15],np.float32);hue=o[...,0]-o[...,2];tr=(hue>.15)&m;a=np.array(top,np.float32)[None,None]*np.ones((H,W,1),np.float32);a[tr]=np.array(cuff)
    k=(s/np.median(s[m]))[...,None];k=np.where((m)[...,None],1+(k-1)*.3,k);b=np.array(bot,np.float32)*np.clip(k,.6,1.25)**2.2
    im=np.where(m[...,None],a,b);Image.fromarray((np.clip(im,0,1)*255).astype('u1')).save(T+out+'.jpg',quality=95)
R=[(0,0,1,.425),(.71,.56,1,1)]
mk('female_casualsuit01','misaki',(.80,.60,.27),(.30,.36,.47),R,(.80,.60,.27))
mk('male_casualsuit02','jinnai',(.25,.27,.29),(.46,.41,.33),[(0,0,1,.395),(.785,0,1,1)],(.25,.27,.29))
# 町の人（2026-12-26）
mk('female_casualsuit01','tomoe',(.42,.55,.40),(.24,.27,.33),R,(.42,.55,.40))
mk('female_casualsuit01','nagi',(.72,.74,.76),(.13,.14,.17),R,(.72,.74,.76))
R2=[(0,0,1,.395),(.785,0,1,1)]
mk('male_casualsuit02','tokuda',(.74,.72,.66),(.17,.18,.21),R2,(.74,.72,.66))
