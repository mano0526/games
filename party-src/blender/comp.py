# EXR を 読む・重ねて 試し絵に する（python3 comp.py 頭 出力.png [横はば] [左,上,右,下 0〜1]）
import sys,numpy as np,OpenEXR
from PIL import Image
def rd(p):
    o={}
    for P in OpenEXR.File(p).parts:
        for n,c in P.channels.items():
            a=c.pixels;q=(P.name()+'.'+n)
            if 'Combined' in q:o['rgba']=a
            elif 'Depth' in q:o['z']=a if a.ndim==2 else a[...,0]
    return o
def tone(c):
    # 仕上げの 色（ゲームと 同じ式：やわらかい 肩＋少し こく）
    c=np.maximum(c,0);a=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return np.clip(a,0,1)
def srgb(c):return np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
def comp(h):
    b=rd(h+'_T.exr');img=b['rgba'][...,:3].copy();z=b['z'].copy()
    for l in('P0','P1','P2','P3'):
        try:p=rd(h+f'_{l}.exr')
        except Exception:continue
        a=p['rgba'][...,3:4]*((p['z']<z+.3)[...,None]);img=img*(1-a)+p['rgba'][...,:3]*a;z=np.where(p['rgba'][...,3]>.5,np.minimum(z,p['z']),z)
    return img,z,b['rgba'][...,3]
if __name__=='__main__':
    img,z,a=comp(sys.argv[1]);im=Image.fromarray((srgb(np.clip(img*float(__import__('os').environ.get('EXP','1')),0,1) if 0 else tone(img*.8))*255).astype('uint8'))
    if len(sys.argv)>4:b=[float(x) for x in sys.argv[4].split(',')];w,h=im.size;im=im.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)))
    if len(sys.argv)>3:w=int(sys.argv[3]);im=im.resize((w,int(im.size[1]*w/im.size[0])),Image.LANCZOS)
    im.save(sys.argv[2])
