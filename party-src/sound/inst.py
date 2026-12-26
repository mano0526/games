# 本物の 楽器の 録音（VSCO 2 CE、CC0。VS＝置き場）を 高さを 測って 鳴らす。music.py と make.py が 使う
import os,re,glob,subprocess,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
SR=44100; VS=os.environ.get('VS','/home/user/sgossner/vsco-2-ce'); NM=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
def wav(p):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float).reshape(-1,2)
    e=np.abs(x).max(1); k=int(np.argmax(e>.04*e.max())); x=x[max(0,k-int(.004*SR)):].copy(); n=int(.002*SR); x[:n]*=np.linspace(0,1,n)[:,None]; return x
def f0(x,lo,hi):   # 高さ：名前の オクターブは 楽器ごとに ちがうので、自分で 測る
    m=x.mean(1)[int(.08*SR):int(.08*SR)+16384]; m=m-m.mean(); F=np.fft.rfft(m*np.hanning(len(m)),65536); r=np.fft.irfft(np.abs(F)**2)[:4096]; a,b=int(SR/hi),min(4000,int(SR/lo)); s=r[a:b]; M=s.max(); i=a+next(i for i in range(1,len(s)-1) if s[i]>.86*M and s[i]>=s[i-1] and s[i]>=s[i+1]); p,q,u=r[i-1],r[i],r[i+1]; return SR/(i+.5*(p-u)/(p-2*q+u+1e-12))
class Inst:
    def __init__(s,d,pat='',lo=30,hi=900,ofs=0):   # pat＝強さ（v1 など）
        s.L={}
        for p in sorted(glob.glob(f'{VS}/{d}/*.wav')):
            b=os.path.basename(p)
            if pat and not re.search(pat,b): continue
            m=re.search(r'_([A-G]#?)(\d)[_.]',b)
            if m: s.L.setdefault(NM.index(m[1])+12*int(m[2]),[]).append(p)
        for k in s.L:   # 強さの ちがう 録音が まざると 音色が 1つおきに 変わるので、まん中くらいの 1段に そろえる
            v=lambda p:int((re.search(r'_v(\d)',p) or [0,1])[1]); a=sorted({v(p) for p in s.L[k]}); t=a[min(len(a)-1,1)]; s.L[k]=[p for p in s.L[k] if v(p)==t]
        s.c={}; s.n={}; s.lo,s.hi=lo,hi
        k=sorted(s.L)[len(s.L)//2]; f=f0(s.get(k,0),lo,hi); s.o=round(12*np.log2(f/440)+69)-k   # 名前の 番号 → 本当の 高さ（MIDI）
        s.o=12*round(s.o/12); s.t={}
    def get(s,k,i): p=s.L[k][i%len(s.L[k])]; s.c[p]=s.c.get(p) if p in s.c else wav(p); return s.c[p]
    def cents(s,k,i):   # 録音ごとの 音の ずれ（半音の 1/100）。0.6半音を こえる時は 測りちがいと みて 直さない
        p=s.L[k][i%len(s.L[k])]
        if p not in s.t: e=440*2**((k+s.o-69)/12); c=1200*np.log2(f0(s.get(k,i),e*.8,e*1.25)/e); s.t[p]=c if abs(c)<60 else 0
        return s.t[p]
    def note(s,midi,sec=None,rel=.25,g=1.):
        k=min(s.L,key=lambda q:abs(q+s.o-midi)); i=s.n[k]=s.n.get(k,-1)+1; x=s.get(k,i); r=2**((midi-k-s.o-s.cents(k,i)/100)/12); t=np.arange(0,len(x)-1,r); y=np.stack([np.interp(t,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
        if sec: n=min(len(y),int((sec+rel)*SR)); y=y[:n].copy(); m=min(n,int(rel*SR)); y[-m:]*=np.linspace(1,0,m)[:,None]**1.5
        return y*g/max(1e-6,np.abs(x).max())
def one(p,L=None,r=1.):
    x=wav(f'{VS}/{p}'); x=x/np.abs(x).max()
    if r!=1: t=np.arange(0,len(x)-1,r); x=np.stack([np.interp(t,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    if L and len(x)>L*SR: x=x[:int(L*SR)].copy(); m=int(L*.4*SR); x[-m:]*=np.linspace(1,0,m)[:,None]**1.5
    return x
def hall(L=2.6,dk=2.4,seed=3):   # 広い 倉庫の ひびき（左右 べつべつ・高い所から 消える）
    R=np.random.default_rng(seed); n=int(L*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for a,b,d in((60,500,dk*.85),(500,2000,dk*1.25),(2000,6000,dk*2.6)): o+=np.stack([sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),R.standard_normal(n)) for _ in(0,1)],1)*np.exp(-t*d)[:,None]
    o[:int(.018*SR)]=0; return o/np.sqrt((o**2).sum(0).mean())
def wet(x,ir,g): y=np.stack([fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1); y[:len(x)]=y[:len(x)]*g+x; y[len(x):]*=g; return y
def pan(x,p):   # 左右の 位置：広がりを 少し せまくしてから 置く
    m=x.mean(1,keepdims=True); x=m+(x-m)*.7; a=(p+1)*np.pi/4; return x*np.array([np.cos(a),np.sin(a)])*1.414
