# 曲の ようすを 数える（耳の かわり）：python3 iro.py 置き場 曲…　山・大きさ・低い/中/高い 音の わりあい・1拍の 中の うつ 場所・似ている曲
import sys,json,numpy as np,subprocess
from lib import lo,hi,bp,lufs,SR
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar','44100','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
D=sys.argv[1]; F={}
J=json.load(open('../web/songs.json'))
import os
for k in sys.argv[2:]:
    j=json.load(open(f'{D}/{k}.json')) if os.path.exists(f'{D}/{k}.json') else J[k]
    X=[rd(f'{D}/{k}_{q}.mp3') for q in j['stems']]; n=min(map(len,X)); x=sum(q[:n] for q in X); P=int(.5*SR); x=x[P:P+int(j['len']*SR)]
    E=[np.sqrt((bp(x,a,b)**2).mean()) for a,b in((30,140),(140,500),(500,2000),(2000,6000),(6000,15000))]; E=np.array(E)/sum(E)
    m=np.abs(hi(x,1500)).max(1); h=256; e=m[:len(m)//h*h].reshape(-1,h).mean(1); on=np.maximum(0,np.diff(np.log(e+1e-3))); t=np.arange(len(on))*h/SR*j['bpm']/60*1.0; g=np.bincount((t%1*12).round().astype(int)%12,on,12); g/=g.sum()
    seg=np.array([lufs(x[int(i*len(x)/8):int((i+1)*len(x)/8)]) for i in range(8)]); F[k]=np.r_[E*2,g*3,(seg-seg.mean())/12]
    print(f"{k:9}{j['bpm']}/{j['bpb']} 大きさ{lufs(x):6.1f} 山{np.abs(x).max():.2f} 音の高さ"+' '.join(f'{v*100:3.0f}' for v in E)+' 流れ'+' '.join(f'{v:4.0f}' for v in seg)+' 拍の中'+''.join('▁▂▃▄▅▆▇█'[int(min(7,v/g.max()*7.9))] for v in g),flush=True)
K=list(F)
for a in K:
    q=sorted((float(np.abs(F[a]-F[b]).sum()),b) for b in K if b!=a)[:2]; print(a,'似：',' '.join(f'{b} {v:.2f}' for v,b in q))
