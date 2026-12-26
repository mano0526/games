# 絵を まとめる： python pack.py 描いた物(pc) 枠(fr) 背景(bg) 出力先(fall/a)
import sys,os,json,numpy as np
from PIL import Image
PC,FR,BG,OUT=sys.argv[1:5];os.makedirs(OUT,exist_ok=True)
C=192;P=8;S=C+P*2;COLS=14
names=[f'p{k}_{m}' for k in range(1,6) for m in range(16)]+['oj_0']+[f'b{k}_{v}' for k in range(1,9) for v in range(4)]+[f'sh_{i}' for i in range(8)]
R=(len(names)+COLS-1)//COLS;A=np.zeros((R*S,COLS*S,4),np.float32);miss=[]
def dil(a): # 透けた所の 色を まわりから のばす（縮めた時の 黒いふち どめ）
    rgb=a[...,:3]*(a[...,3:]>8);w=(a[...,3:]>8).astype(np.float32)
    for _ in range(24):
        n=np.zeros_like(rgb);c=np.zeros_like(w)
        for d,ax in((1,0),(-1,0),(1,1),(-1,1)):n+=np.roll(rgb*(w>0),d,ax);c+=np.roll((w>0).astype(np.float32),d,ax)
        m=(w==0)&(c>0);rgb=np.where(m,n/np.maximum(c,1),rgb);w=np.where(m,1,w)
    return np.concatenate([rgb,a[...,3:]],-1)
for i,n in enumerate(names):
    f=f'{PC}/{n}.png'
    if not os.path.exists(f):miss.append(n);continue
    a=dil(np.asarray(Image.open(f).convert('RGBA'),np.float32));a=np.pad(a,((P,P),(P,P),(0,0)),mode='edge');y,x=i//COLS*S,i%COLS*S;A[y:y+S,x:x+S]=a
Image.fromarray(A.clip(0,255).astype(np.uint8)).save(f'{OUT}/atlas.webp',quality=92,method=6,exact=True)
for n in('f0','f1','f2','f3','mid'):
    f=f'{FR}/{n}.png'
    if os.path.exists(f):Image.fromarray(dil(np.asarray(Image.open(f).convert('RGBA'),np.float32)).clip(0,255).astype(np.uint8)).save(f'{OUT}/{n}.webp',quality=90,method=6,exact=True)
if os.path.isdir(BG):
    for f in sorted(os.listdir(BG)):
        if f.endswith('.png'):im=Image.open(f'{BG}/{f}').convert('RGB');im.save(f'{OUT}/{f[:-4]}.webp',quality=86,method=6);im.resize((640,360),3).save(f'{OUT}/{f[:-4]}_s.webp',quality=80)
print('atlas',A.shape,'ない:',miss,[(f,os.path.getsize(f'{OUT}/{f}')//1024) for f in sorted(os.listdir(OUT))])
