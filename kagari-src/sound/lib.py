# 篝ノ塔の 音の道具。録音は VSCO 2 Community Edition（CC0）
import numpy as np,os,re,glob,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
VS=os.environ.get('VS','/home/user/sgossner/vsco-2-ce');SR=44100
NN=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def nn(s):a=re.match(r'([A-G])([#b]?)(-?\d)',s);return NN[a[1]]+(a[2]=='#')-(a[2]=='b')+12*int(a[3])+12
CA={}
def rd(f):
    if f not in CA:
        x,s=sf.read(f,dtype='float32',always_2d=True)
        if x.shape[1]==1:x=np.repeat(x,2,1)
        x=x[:,:2]
        if s!=SR:i=np.arange(int(len(x)*SR/s))*s/SR;j=np.minimum(i.astype(int),len(x)-2);q=(i-j)[:,None].astype(np.float32);x=x[j]*(1-q)+x[j+1]*q
        a=np.abs(x).max(1);t=int(np.argmax(a>a.max()*.02));x=x[max(0,t-150):];CA[f]=x/(a.max()+1e-6)
    return CA[f]
def fl(x,t,lo,hi=None,o=2):return sosfilt(butter(o,lo if hi is None else [lo,hi],t,fs=SR,output='sos'),x,axis=0)
def pitchof(f):
    x=rd(f)[:,0][4000:48000];F=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<18));q=np.fft.rfftfreq(1<<18,1/SR);H=np.zeros(76)
    for i in range(76):h=[(k+1)*440*2**((i+20-69)/12) for k in range(6)];H[i]=sum(np.log(1e-4+F[(q>v*.985)&(q<v*1.015)].max()) for v in h if v<20000)
    return int(H.argmax()+20)
def bank(pat,rx,off=0):
    B={}
    for f in sorted(glob.glob(VS+pat)):
        a=re.search(rx,f)
        if a:B.setdefault(nn(a[1]+a[2])+off,{}).setdefault(a[3] if a.lastindex>2 else '1',[]).append(f)
    return B
R1=r'_([A-G]#?)(\d)_v?(\w+?)[_.]'
SPEC=dict(pi=('/Keys/Upright Nr1/*.wav',r'UR1_([A-G]#?)(\d)_(pp|mf|f)_'),vn=('/Strings/Violin Section/susVib/*.wav',R1),va=('/Strings/Viola Section/susvib/*.wav',R1),vc=('/Strings/Cello Section/susvib/*.wav',R1),cb=('/Strings/Solo Contrabass/SusVib/*.wav',R1),
 vns=('/Strings/Violin Section/Spic/*.wav',R1),vas=('/Strings/Viola Section/spic/*.wav',R1),vcs=('/Strings/Cello Section/spic/*.wav',R1),cbs=('/Strings/Solo Contrabass/Spic/*.wav',R1),
 vnp=('/Strings/Violin Section/Pizz/*.wav',R1),vcp=('/Strings/Cello Section/pizzT/*.wav',R1),cbp=('/Strings/Solo Contrabass/Pizz/*.wav',R1),vnt=('/Strings/Violin Section/Trem/*.wav',R1),vct=('/Strings/Cello Section/trem/*.wav',R1),
 sv=('/Strings/Solo Violin/Arco Vib/*.wav',R1),hp=('/Strings/Harp/*.wav',R1),hn=('/Brass/F Horn/sus/*.wav',R1),tb=('/Brass/Tenor Trombone/sus/*.wav',R1),gl=('/Percussion/Glock/*.wav',r'_([A-G]#?)(\d)()\.'),fl=('/Woodwinds/Flute/susvib/*.wav',R1),ob=('/Woodwinds/Oboe/Vib/*.wav',R1),og=('/Keys/Organ/*/*.wav',R1),bn=('/Woodwinds/Bassoon/*us*/*.wav',R1),cl=('/Woodwinds/Clarinet/susLong/*.wav',R1))
BK={}
def B(n):
    if n not in BK:
        b=bank(*SPEC[n]);
        if not b:raise SystemExit('音が ない '+n)
        ks=list(b);D=[pitchof(b[k][sorted(b[k])[0]][0])-k for k in ks[:7]];d=round(float(np.median(D))/12)*12
        print(' ',n,len(b),'こ ずれ',D,'→',d);BK[n]={k+d:v for k,v in b.items()}
    return BK[n]
# (大きさ, 左右, 残響, 立ち上がり, 切れ)
INS=dict(pi=(.62,-.08,.40,0,.35),vn=(.30,-.38,.62,.18,.7),va=(.30,.10,.62,.20,.7),vc=(.38,.34,.55,.16,.7),cb=(.42,.42,.40,.10,.5),vns=(.34,-.38,.42,0,.10),vas=(.34,.08,.42,0,.10),vcs=(.44,.32,.38,0,.12),cbs=(.50,.40,.30,0,.15),vnp=(.34,-.36,.5,0,.3),vcp=(.44,.32,.45,0,.4),cbp=(.60,.40,.3,0,.4),vnt=(.24,-.38,.6,.25,.5),vct=(.28,.34,.55,.2,.5),sv=(.34,-.18,.60,.05,.35),hp=(.46,-.30,.55,0,.9),hn=(.34,.22,.70,.04,.35),tb=(.34,.30,.60,.03,.25),gl=(.20,.26,.75,0,1.4),fl=(.34,.12,.62,.05,.25),ob=(.28,-.1,.6,.04,.2),og=(.20,0,.75,.05,.4),bn=(.30,.2,.5,.03,.2),cl=(.30,.1,.55,.05,.2))
rng=np.random.default_rng(1)
def IR(sec=2.8,dk=2.6,lo=180,hi=5200):
    r=np.random.default_rng(5);n=int(sec*SR);x=r.normal(size=(n,2))*np.exp(-np.arange(n)/SR*dk)[:,None];x[:int(.012*SR)]*=.0;x=fl(x,'band',lo,hi,1);t=np.arange(n)/n;d=fl(x,'low',1700,None,1);x=x*(1-t[:,None])+d*t[:,None];return x/np.sqrt((x**2).sum(0))
class Mix:
    def __init__(s,sec,tail=6):s.N=int(sec*SR);s.L=np.zeros((s.N+tail*SR,2),np.float32);s.W=np.zeros_like(s.L)
    def put(s,x,t,g=1,pan=0,wet=.3):
        i=max(0,int(t*SR));n=min(len(x),len(s.L)-i)
        if n<=0:return
        q=x[:n]*g*np.array([1-max(0,pan),1+min(0,pan)],np.float32);s.L[i:i+n]+=q;s.W[i:i+n]+=q*wet
    def n(s,ins,p,t,d,v=.6,g=1,cres=None,pan=None,wet=None):
        """1つの 音。v 強さ 0〜1（録音の えらび と 大きさ）。cres=(はじめ,おわり) の 大きさ"""
        b=B(ins);G,P,Wt,at,rel=INS[ins];P=P if pan is None else pan;Wt=Wt if wet is None else wet
        k=min(b,key=lambda a:abs(a-p)+(.1 if a<p else 0));V=b[k];ks=sorted(V)
        if ins=='pi':w='f' if v>.82 and 'f' in V else 'mf' if v>.48 and 'mf' in V else 'pp' if 'pp' in V else ks[0]
        else:w=ks[min(len(ks)-1,int(v*len(ks)*.98))]
        x=rd(V[w][rng.integers(len(V[w]))]);r=2**((p-k)/12);n=int(min((len(x)-2)/r,(d+rel)*SR))
        if n<200:return
        i=np.arange(n)*r;j=i.astype(int);q=(i-j)[:,None].astype(np.float32);y=x[j]*(1-q)+x[j+1]*q;e=np.ones(n,np.float32)
        if at:a=min(n//2,int(at*SR));e[:a]*=np.sin(np.linspace(0,np.pi/2,a))**1.3
        R=min(n,int(rel*SR));e[-R:]*=np.cos(np.linspace(0,np.pi/2,R))**1.6
        if cres:e*=np.interp(np.arange(n),[0,n*.8,n],[cres[0],cres[1],cres[1]*.9])
        s.put(y*e[:,None],t,G*g*(.35+.75*v),P,Wt)
    def hit(s,f,t,g=.4,pan=0,wet=.5,cut=None,r=1):
        L=glob.glob(VS+'/Percussion/'+f) or [None]
        if L[0] is None:print('  打楽器なし',f);return
        x=rd(sorted(L)[rng.integers(len(L))])
        if r!=1:i=np.arange(int((len(x)-2)/r))*r;x=x[i.astype(int)]
        if cut:x=x[:int(cut*SR)].copy();e=int(.4*len(x));x[-e:]*=np.linspace(1,0,e)[:,None]
        s.put(x,t,g,pan,wet)
    def out(s,wet=.55,rms=.10,loop=True,hp=32,lp=13000,ir=None):
        ir=IR() if ir is None else ir;w=np.stack([fftconvolve(s.W[:,c],ir[:,c])[:len(s.L)] for c in(0,1)],1);x=s.L*.85+w*wet
        x=fl(fl(x,'high',hp),'low',lp,None,1)
        if loop:y=x[:s.N].copy();t=x[s.N:];y[:len(t)]+=t[:s.N];x=y
        e=np.sqrt((x**2).mean());x=x*rms/e;x=np.tanh(x*1.15)/1.15;return x.astype(np.float32)
