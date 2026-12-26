"""観客のTシャツ：同じマークと線を消し、上着だけを 1人ずつ別の色に染める（ジーンズは元の色）。 python3 shirts.py 元の textures 出力フォルダ"""
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as ni
I,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
# 人の番号: (絵, 上着の色, 上着の範囲)
top=lambda t,x0,y0:(lambda x,y:(y<t)|((x>x0)&(y>y0)))
JOB={0:('male_casualsuit04',(.42,.40,.36),top(.42,.73,.59)),2:('female_casualsuit01',(.50,.12,.10),top(.43,.725,.565)),
     3:('male_casualsuit02',(.13,.15,.17),top(.42,.73,.56)),5:('female_casualsuit02',(.62,.47,.16),top(.40,.735,.55))}
for i,(n,col,reg) in JOB.items():
    a=np.asarray(Image.open(f'{I}/outfit_{n}.jpg').convert('RGB')).astype(float)/255;h,w,_=a.shape;y,x=np.mgrid[:h,:w];m=reg(x/w,y/h)
    base=np.median(a[m&(a[...,2]>a[...,0]*1.7)],0);bad=ni.binary_dilation(m&~((a[...,2]>a[...,0]*1.7)&(a[...,2]>.3)),iterations=max(3,w//400));L=a.mean(2)/base.mean();L=np.where(bad,1,L)
    g=ni.gaussian_filter(np.random.default_rng(i).normal(size=(h,w)),[1,4]);L=np.clip(L+g*.12*bad,.5,1.5)
    a[m]=(np.array(col)*L[...,None])[m];Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(f'{O}/p{i}.jpg',quality=93);print(i,a.shape)
