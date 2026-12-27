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
# ---- 敵：gpt/f_名_4.png（左上 ふつう・右上 攻撃・左下 痛い・右下 なかよし。原寸）→ r/foe2.png・json。名_x_s＝歩く 画面用に ちぢめた物
TL={};AX={'hebi_n':74,'hebi_atk':92,'hebi_hurt':70,'hebi_nice':78,'kurofuta_nice':128,'kurofuta_n':98,'kurofuta_atk':104,'kurofuta_hurt':112,'hazure_nice':25,'hazure_n':25,'hazure_atk':32,'hazure_hurt':28};SM={'hazure':.62,'hokori':.64,'kyufu':.62,'gabyo':.62,'hebi':.66,'harigane':.62,'ban':.66}
F={}
for fn in sorted(os.listdir(G)):
    if not(fn.startswith('f_') and fn.endswith('_4.png')):continue
    k=fn[2:-6];a=np.asarray(Image.open(G+'/'+fn).convert('RGB')).astype(int);h,w=a.shape[:2];m=np.abs(a-a[0,0]).sum(2)>60;lb,nn=label(m,np.ones((3,3)));qd=np.full(nn+1,-1)  # つながった かたまりごとに 4つへ 分ける（やりや 舌が となりへ はみ出しても 切れない）
    for j in range(1,nn+1):
        ys,xs=np.where(lb==j);qd[j]=(ys.mean()>h/2)*2+(xs.mean()>w/2)
    for i,q in enumerate(('n','atk','hurt','nice')):
        A_=a;M=qd[lb]==i;ys,xs=np.where(M);s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1]
        p=np.dstack([A_[s],M[s]*255]).astype('uint8');F[k+'_'+q]=p
        if k=='hebi' and q!='nice':  # しっぽの 音符が 光る 色（赤・青・黄。battle の f.st.col と 同じ ならび）
            x0,x1,y0,y1={'n':(90,140,8,37),'atk':(112,140,0,26),'hurt':(94,120,32,59)}[q];d=np.zeros(p.shape[:2],bool);d[y0:y1,x0:x1]=(p[y0:y1,x0:x1,:3].astype(int).sum(2)<170)&(p[y0:y1,x0:x1,3]>0)
            for j,cc in enumerate(((255,72,92),(70,150,255),(255,214,50))):
                g=np.zeros_like(p);g[d]=(*cc,255);TL[f'{k}_{q}_t{j}']=g
        if k in SM:
            z=SM[k];H,W_=round(p.shape[0]*z),round(p.shape[1]*z);o=np.zeros((H,W_,4),'uint8')
            for y in range(H):
                for x in range(W_):
                    c=p[int(y/z):int(np.ceil((y+1)/z)),int(x/z):int(np.ceil((x+1)/z))].reshape(-1,4)
                    if (c[:,3]>0).mean()<.5:continue
                    u,n=np.unique(c[c[:,3]>0],axis=0,return_counts=True);n=n*np.where(u[:,:3].sum(1)<120,1.35,1);o[y,x]=u[n.argmax()]
            F[k+'_'+q+'_s']=o
W=640;x=y=r=0;A=np.zeros((4096,W,4),'uint8');J={}
NOED={'kurofuta','harigane','ban'}  # もう 明るい ふちが ある 敵
F.update(TL)
for k,f in F.items():
    e=0
    if k in TL:f=np.pad(f,((1,1),(1,1),(0,0)))
    elif k.split('_')[0] not in NOED:  # 黒い 足や ふちが 黒い 背景に とけないよう、外がわに 明るい 紫を 1ドット
        e=1;p=np.zeros((f.shape[0]+2,f.shape[1]+2,4),'uint8');p[1:-1,1:-1]=f;s=p[...,3]>0;n=np.zeros_like(s);n[1:]|=s[:-1];n[:-1]|=s[1:];n[:,1:]|=s[:,:-1];n[:,:-1]|=s[:,1:];p[n&~s]=(118,92,200,255);f=p
    h,w=f.shape[:2]
    if x+w>W:x=0;y+=r+1;r=0
    A[y:y+h,x:x+w]=f;J[k]=[x,y,w,h,round(AX[k]+e) if k in AX else round(AX[k[:-2]]*SM[k.split('_')[0]]) if k[:-2] in AX else round(float(np.where(f[...,3]>0)[1].mean()))];x+=w+1;r=max(r,h)  # AX に ない 敵は 体の 重さの まん中
A=A[:y+r];Image.fromarray(A).save(G+'/../../uranone/r/foe2.png',optimize=True);json.dump(J,open(G+'/../../uranone/r/foe2.json','w'));print(J)
