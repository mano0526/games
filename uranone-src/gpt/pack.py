# gpt/ の 元の絵 → uranone/r/hero.png・hero.json（3人×5姿。ax＝足の まん中）。python3 gpt/pack.py 作業場所
import sys,json,subprocess,os,numpy as np
from PIL import Image
from scipy.ndimage import label
G=os.path.dirname(os.path.abspath(__file__));T=sys.argv[1];K=('wind','hit','guard','hurt');F={}
run=lambda *q:subprocess.run([sys.executable,'-I',*q],check=True,stdout=subprocess.DEVNULL)
run(G+'/toru.py',G+'/naru_idle.png',T+'/naru_s.png','100','16','10.6','12.6');run(G+'/toru.py',G+'/hibiki_idle.png',T+'/hibiki_s.png','100','16');run(G+'/toru.py',G+'/shizu_idle.png',T+'/shizu_s.png','100','16')
run(G+'/sheet.py',G+'/naru_4.png',T+'/naru_s.png',T+'/naru','5.1')
for k in('naru','hibiki','shizu'):
    F[k+'_idle']=np.asarray(Image.open(f'{T}/{k}_s.png').convert('RGBA')).copy()
    if k=='naru':
        for q in K:F[k+'_'+q]=np.asarray(Image.open(f'{T}/naru_{q}.png').convert('RGBA')).copy()
        continue
    a=np.asarray(Image.open(f'{G}/{k}_4.png').convert('RGB')).astype(int);m=np.abs(a-a[0,0]).sum(2)>60;h,w=m.shape
    for i,q in enumerate(K):
        y0,x0=(i//2)*h//2,(i%2)*w//2;M=m[y0:y0+h//2,x0:x0+w//2];ys,xs=np.where(M);s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1]
        F[k+'_'+q]=np.dstack([a[y0:y0+h//2,x0:x0+w//2][s],M[s]*255]).astype('uint8')
# 1つだけの 点（にじみの 残り）を まわりの 色に：白っぽい点が 灰色の 音叉に まじる 所
for q in K:
    f=F['naru_'+q];g=f.copy();H,W=f.shape[:2]
    gray=lambda p:p[3] and abs(int(p[0])-int(p[2]))<12 and p[0]>140
    for y in range(1,H-1):
        for x in range(1,W-1):
            p=f[y,x]
            if p[3] and p[0]>240 and p[2]>200:
                n=[f[y+b,x+c] for b,c in((0,1),(1,0),(0,-1),(-1,0),(1,1),(-1,1),(1,-1),(-1,-1))];z=[t for t in n if gray(t)]
                if len(z)>=3:g[y,x]=z[0]
    F['naru_'+q]=g
W=512;x=y=r=0;A=np.zeros((512,W,4),'uint8');J={}
for k,f in F.items():
    # ふちを 全部 濃い紺で とじる
    h,w=f.shape[:2];p=np.zeros((h+2,w+2,4),'uint8');p[1:-1,1:-1]=f;h+=2;w+=2
    if x+w>W:x=0;y+=r+1;r=0
    A[y:y+h,x:x+w]=p;ft=np.where(p[-6:-1,:,3].max(0)>0)[0];J[k]=[x,y,w,h,int((ft.min()+ft.max())/2)];x+=w+1;r=max(r,h)
A=A[:y+r];Image.fromarray(A).save(G+'/../../uranone/r/hero.png',optimize=True);json.dump(J,open(G+'/../../uranone/r/hero.json','w'));print(J,A.shape)
