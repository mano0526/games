# ウラノネの 音の道具：録音の楽器（VSCO 2 CE＝CC0／Salamander Grand Piano＝CC-BY 3.0, Alexander Holm）と 合成の楽器・太鼓・響き・仕上げ
# VS＝VSCO の置き場、PN＝@audio-samples の置き場
import os,re,glob,numpy as np,soundfile as sf,subprocess
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
SR=44100; VS=os.environ.get('VS','/home/user/sgossner/vsco-2-ce'); PN=os.environ.get('PN','/tmp/claude-0/s/557907606372/scratchpad/npm/node_modules/@audio-samples')
NM={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11,'Db':1,'Eb':3,'Gb':6,'Ab':8,'Bb':10}
DRY=os.environ.get('DRY')
R0=np.random.default_rng(7)
def m(n): r=re.match(r'([A-G][#b]?)(-?\d)$',n); return NM[r[1]]+12*(int(r[2])+1)
def hz(k): return 440*2**((k-69)/12)
def sosf(x,f,t,o=2): return sosfilt(butter(o,np.array(f)/(SR/2),t,output='sos'),x,axis=0)
def lo(x,f,o=2): return sosf(x,f,'low',o)
def hi(x,f,o=2): return sosf(x,f,'high',o)
def bp(x,a,b,o=2): return sosf(x,[a,b],'band',o)
def st(x): return x if x.ndim==2 else np.stack([x,x],1)
def load(p):
    x,s=sf.read(p,always_2d=True); x=x[:,:2] if x.shape[1]>1 else np.repeat(x,2,1)
    if s!=SR: g=np.gcd(s,SR); x=resample_poly(x,SR//g,s//g,axis=0)
    e=np.abs(x).max(1); k=int(np.argmax(e>.03*e.max())); x=x[max(0,k-int(.003*SR)):].copy(); n=int(.002*SR); x[:n]*=np.linspace(0,1,n)[:,None]
    return x.astype(np.float32)
def f0(x,lo_=30,hi_=1200):
    a=x.mean(1)[int(.1*SR):int(.1*SR)+16384]; a=a-a.mean(); F=np.fft.rfft(a*np.hanning(len(a)),65536); r=np.fft.irfft(np.abs(F)**2)[:4096]
    i0,i1=int(SR/hi_),min(4000,int(SR/lo_)); s=r[i0:i1]; M=s.max(); i=i0+next((i for i in range(1,len(s)-1) if s[i]>.86*M and s[i]>=s[i-1] and s[i]>=s[i+1]),int(np.argmax(s))); p,q,u=r[i-1],r[i],r[i+1]; return SR/(i+.5*(p-u)/(p-2*q+u+1e-12))
_C={}
def get(p):
    if p not in _C: _C[p]=load(p)
    return _C[p]
def pitch(x,r):
    if abs(r-1)<1e-5: return x
    t=np.arange(0,len(x)-1,r); i=t.astype(int); f=(t-i)[:,None].astype(np.float32); return x[i]*(1-f)+x[i+1]*f
class Samp:   # 録音の楽器。pats＝弱い順の 強さの名前。oct＝名前の オクターブの ずれ（測って きめる）
    def __init__(s,d,pats=('',),base=None,gain=1.,atk=0.,o=None):
        s.d=d; s.g=gain; s.atk=atk; s.lay=[]; s.rr={}
        for pt in pats:
            L={}
            for p in sorted(glob.glob(f'{base or VS}/{d}/*')):
                b=os.path.basename(p)
                if not re.search(r'\.(wav|ogg)$',b) or (pt and not re.search(pt,b)): continue
                r=re.search(r'(?:^|_)([A-G]#?)(\d)(?=_|v|\.)',b)
                if r: L.setdefault(NM[r[1]]+12*(int(r[2])+1),[]).append(p)
            if L: s.lay.append(L)
        assert s.lay,d
        L=s.lay[-1]; ks=sorted(L); c=[]
        for k in ks[len(ks)//4:3*len(ks)//4+1][:5]:
            f=f0(get(L[k][0]),25,2000); c+=[12*round((12*np.log2(f/440)+69-k)/12)] if f>0 and np.isfinite(f) else []
        s.o=int(np.median(c)) if c else 12; s.cn={}; s.pk=[]
        if o is not None: s.o=o
        for L in s.lay: s.pk.append(np.median([np.abs(get(L[k][0])).max() for k in ks[::3] if k in L]))
    def cents(s,p,k):
        if p not in s.cn:
            e=hz(k+s.o); 
            try: c=1200*np.log2(f0(get(p),e*.75,e*1.33)/e)
            except Exception: c=0
            s.cn[p]=c if abs(c)<60 else 0
        return s.cn[p]
    def note(s,k,d,v,rel=.25,ring=False):
        n=len(s.lay); q=min(n-1,int(v*n*.999)); L=s.lay[q]; kk=min(L,key=lambda j:abs(j+s.o-k)); i=s.rr[(q,kk)]=s.rr.get((q,kk),-1)+1; p=L[kk][i%len(L[kk])]; x=get(p)
        y=pitch(x,2**((k-kk-s.o-s.cents(p,kk)/100)/12)); N=int((d+rel)*SR)
        if not ring:
            if len(y)<N and len(y)>SR:   # 足りない長さは 中ほどを なめらかに くり返す
                a,b=int(len(y)*.35),int(len(y)*.8); X=int(.25*SR); 
                if b-a>2*X:
                    seg=y[a:b].copy(); f=np.sqrt(np.linspace(0,1,X))[:,None]; o=y[:b].copy()
                    while len(o)<N: h=seg.copy(); h[:X]=h[:X]*f+o[-X:]*f[::-1]; o=np.concatenate([o[:-X],h])
                    y=o
            y=y[:N].copy(); r=min(len(y),int(rel*SR)); y[-r:]*=(np.linspace(1,0,r)**1.6)[:,None]
        else:
            y=y[:int(min(len(y),(d+3.5)*SR))].copy(); r=int(min(len(y),max(.3,(d+3.5)*.6)*SR)); y[-r:]*=(np.linspace(1,0,r)**2)[:,None]
        if s.atk: a=min(len(y),int(s.atk*SR)); y[:a]*=(np.linspace(0,1,a)**1.2)[:,None]
        return y/max(1e-4,s.pk[q])*s.g*(.25+.75*v)**1.35
def env(n,a,d,su,r,g):   # 秒の ADSR。g＝押している秒
    t=np.arange(n)/SR; e=np.where(t<a,t/max(a,1e-4),su+(1-su)*np.exp(-(t-a)/max(d,1e-3))); k=int(g*SR)
    if k<n: e[k:]=e[k]*np.exp(-(t[k:]-g)/max(r,1e-3))
    return e
def blsaw(f,t,ph=0.,n=40):   # 折り返しの 出ない のこぎり
    n=min(n,int(16000/f)); y=np.zeros_like(t)
    for h in range(1,n+1): y+=np.sin(2*np.pi*f*h*t+ph*h)/h*(1-h/(n+1))**.5
    return y*.6
def saw(f,t,ph=0.):   # 速い のこぎり（PolyBLEP）
    p=(f*t+ph)%1; dt=f/SR; y=2*p-1; a=p<dt; q=p[a]/dt; y[a]-=q+q-q*q-1; b=p>1-dt; q=(p[b]-1)/dt; y[b]-=q*q+q+q+1; return y
def pulse(f,t,w=.5,ph=0.): return (saw(f,t,ph)-saw(f,t,ph+w))*.5
class Syn:
    def __init__(s,fn,gain=1.): s.fn=fn; s.g=gain
    def note(s,k,d,v,rel=.2,ring=False): return st(s.fn(hz(k),d,v)).astype(np.float32)*s.g*(.3+.7*v)
def T(d): return np.arange(int(d*SR))/SR
def swlp(x,f0_,f1,tau,q=.0):   # 時間で 閉じる ローパス（帯を まぜて 近似）
    a=lo(x,f0_); b=lo(x,f1); t=np.arange(len(x))/SR; e=np.exp(-t/tau); e=e[:,None] if x.ndim==2 else e; return a*e+b*(1-e)
def s_pad(f,d,v,cut=1800,a=.35):
    t=T(d+1.2); L=sum(saw(f*2**(c/1200),t,p) for c,p in((-9,.1),(4,.37),(11,.71)))/3; Q=sum(saw(f*2**(c/1200),t,p) for c,p in((-12,.5),(-3,.9),(8,.22)))/3
    y=np.stack([L,Q],1); return lo(y,cut)*env(len(t),a,2.,.8,.35,d)[:,None]*.5
def s_glass(f,d,v):   # ガラスの 鐘（FM）
    t=T(d+1.8); y=np.sin(2*np.pi*f*t+1.6*np.exp(-t*4)*np.sin(2*np.pi*f*3.5*t))*np.exp(-t*2.2)+.25*np.sin(2*np.pi*f*2.005*t)*np.exp(-t*3.6); return y*env(len(t),.003,9,1,.5,d)*.6
def s_ep(f,d,v):   # 電気ピアノ（FM）
    t=T(d+.6); y=np.sin(2*np.pi*f*t+(.5+1.5*v)*np.exp(-t*3)*np.sin(2*np.pi*f*t)+.35*np.exp(-t*22)*np.sin(2*np.pi*f*14*t)); w=1+.12*np.sin(2*np.pi*4.6*t); return np.stack([y*w,y*(2-w)],1)*(np.exp(-t*1.1)*env(len(t),.002,9,1,.12,d))[:,None]*.55
def s_sq(f,d,v,w=.25):   # 電子の 笛（ドット絵の 時代の 音）
    t=T(d+.12); vib=1+.0045*np.sin(2*np.pi*5.6*t)*np.clip((t-.18)*4,0,1); p=np.cumsum(f*vib)/SR; q=p%1; y=np.where(q<w,1.,-1.); y=lo(y-y.mean(),min(9000,f*14)); return y*env(len(t),.004,.25,.62,.035,d)*.42
def s_lead(f,d,v):   # 太い 電子の 主旋律
    t=T(d+.25); g=1+.005*np.sin(2*np.pi*5.4*t)*np.clip((t-.2)*3,0,1); p=np.cumsum(f*g)/SR; sw=lambda q:2*(q%1)-1
    L=sw(p)+sw(p*1.004+.3)+.7*sw(p*.5+.1); Q=sw(p*.9965+.6)+sw(p*1.007+.8)+.7*sw(p*.5+.1); y=np.stack([L,Q],1); return swlp(y,7000,2600,.18)*env(len(t),.006,.4,.75,.07,d)[:,None]*.22
def s_pluck(f,d,v):
    t=T(.55); y=np.stack([saw(f*.998,t,.2)+pulse(f*1.002,t,.4,.4),saw(f*1.003,t,.7)+pulse(f*.999,t,.4,.1)],1); return swlp(y,5200*(.4+v*.6),500,.07)*(np.exp(-t*8))[:,None]*.5
def s_bass(f,d,v):   # 電子の 低音
    t=T(d+.1); y=saw(f,t)*.6+pulse(f,t,.5,.25)*.35; y=swlp(y,1500*(.5+v),260,.14); y=np.tanh(y*1.6)*.6+np.sin(2*np.pi*f*t)*.65; return y*env(len(t),.004,.6,.75,.03,d)*.62
def s_sub(f,d,v): t=T(d+.15); return np.tanh(1.3*np.sin(2*np.pi*f*t))*env(len(t),.008,2,.9,.05,d)*.62
def s_reese(f,d,v):
    t=T(d+.15); y=np.stack([saw(f*.994,t)+saw(f*1.007,t,.4),saw(f*1.004,t,.6)+saw(f*.991,t,.1)],1); return np.tanh(lo(y,900)*1.2)*env(len(t),.01,3,.9,.06,d)[:,None]*.45
def s_choir(f,d,v):   # 声のような 広がり（母音の 山）
    t=T(d+1.4); y=np.zeros((len(t),2))
    for c in(0,1):
        g=1+.004*np.sin(2*np.pi*(4.7+c*.5)*t+c); p=np.cumsum(f*g*(1+(c-.5)*.004))/SR; z=(2*(p%1)-1)+(2*((p*1.006+.3)%1)-1); y[:,c]=bp(z,500,900)*1.1+bp(z,1000,1350)*.6+bp(z,2500,3000)*.18+lo(z,350)*.35
    return y*env(len(t),.28,3,.9,.45,d)[:,None]*.5
def s_mbox(f,d,v): t=T(2.2); return (np.sin(2*np.pi*f*t)*np.exp(-t*3.2)+.5*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*9)+.22*np.sin(2*np.pi*f*6.2*t)*np.exp(-t*24))*np.minimum(1,t/.001)*.6
# 太鼓
def _n(n,sd=1): return np.random.default_rng(sd).standard_normal(n)
def d_kick(v=1,f=46,p=150,dk=7.,cl=.5): t=T(.55); ph=2*np.pi*np.cumsum(f+p*np.exp(-t*38))/SR; return np.tanh((np.sin(ph)*np.exp(-t*dk)*1.5+cl*hi(_n(len(t)),2500)*np.exp(-t*260)*.5))*.95
def d_snare(v=1,sd=2,tone=190,dk=15): t=T(.4); b=np.sin(2*np.pi*(tone*t+18*np.exp(-t*40)/40))*np.exp(-t*24)*.7; n=bp(_n(len(t),sd),900,9000)*np.exp(-t*dk)*.75; return np.tanh((b+n)*1.3)*.75
def d_clap(v=1): t=T(.35); e=sum(np.where(t>o,np.exp(-(t-o)*90),0) for o in(0,.011,.022))+np.where(t>.03,np.exp(-(t-.03)*16),0)*.7; return bp(_n(len(t),5),900,3800)*e*.6
def d_hat(v=1,op=0,sd=3): t=T(.36 if op else .09); m_=sum(np.sign(np.sin(2*np.pi*f*t+i)) for i,f in enumerate((3021,4310,5430,6290,8120)))*.12; return hi(_n(len(t),sd)*.7+m_,7200)*np.exp(-t*(9 if op else 55))*.42
def d_ride(v=1): t=T(.7); m_=sum(np.sin(2*np.pi*f*t+i) for i,f in enumerate((3120,4170,5310,6890,7720,9210))); return hi(m_*.12+_n(len(t),9)*.12,3500)*np.exp(-t*6)*.4
def d_tom(v=1,f=90): t=T(.5); return np.sin(2*np.pi*np.cumsum(f+f*.7*np.exp(-t*22))/SR)*np.exp(-t*8)*.9
def d_tick(v=1,f=1900): t=T(.05); return (np.sin(2*np.pi*f*t)*np.exp(-t*130)+.4*_n(len(t),4)*np.exp(-t*400))*.6
def one(p,L=None,r=1.):
    x=get(f'{VS}/{p}').astype(float); x=x/np.abs(x).max(); x=pitch(x,r)
    if L and len(x)>L*SR: x=x[:int(L*SR)].copy(); k=int(L*.5*SR); x[-k:]*=(np.linspace(1,0,k)**1.6)[:,None]
    return x
# 響き
def ir(L,dk,seed,pre=.015,hf=1.):
    R=np.random.default_rng(seed); n=int(L*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for a,b,d,g in((80,400,dk*.9,.8),(400,1800,dk,1),(1800,5000,dk*1.7/hf,.75),(5000,11000,dk*3.2/hf,.4)): o+=np.stack([bp(R.standard_normal(n),a,b) for _ in(0,1)],1)*np.exp(-t*d)[:,None]*g
    o*=np.minimum(1,t/.02)[:,None]; o=np.concatenate([np.zeros((int(pre*SR),2)),o]); return o/np.sqrt((o**2).sum(0).mean())
IR={'room':ir(.9,7,1,.008),'hall':ir(2.8,2.5,2,.022),'big':ir(4.6,1.35,3,.035,.8),'plate':ir(1.6,3.8,4,.004,1.6)}
def rev(x,k): return np.stack([fftconvolve(x[:,c],IR[k][:,c]) for c in(0,1)],1)
def pan(x,p,w=.8): a=x.mean(1,keepdims=True); x=a+(x-a)*w; q=(p+1)*np.pi/4; return x*np.array([np.cos(q),np.sin(q)])*1.414
def comp(x,th=.35,ra=3.,at=.008,re_=.14):
    e=np.abs(x).max(1); b=64; n=len(e)//b+1; e=np.pad(e,(0,n*b-len(e))).reshape(n,b).max(1); g=np.zeros(n); s=0; ka=np.exp(-b/SR/at); kr=np.exp(-b/SR/re_)
    for i in range(n): k=ka if e[i]>s else kr; s=s*k+e[i]*(1-k); g[i]=s
    G=np.where(g>th,(g/th)**(1/ra-1),1.); return x*np.interp(np.arange(len(x)),np.arange(n)*b+b/2,G)[:,None]
def delay(x,sec,fb=.4,n=4,lp=3500):
    y=np.zeros((len(x)+int(sec*SR*n)+1,2)); w=x
    for i in range(1,n+1): w=lo(w,lp)[:,::-1]*(fb if i>1 else 1); k=int(sec*SR*i); y[k:k+len(w)]+=w
    return y
def lufs(x):
    y=hi(x,60); y=y+hi(x,1700,1)*.55; b=int(.4*SR); h=b//4; p=np.array([(y[i:i+b]**2).mean(0).sum() for i in range(0,max(1,len(y)-b),h)]); l=-.691+10*np.log10(p+1e-12); g=p[l>-70]; 
    if not len(g): return -99
    r=-.691+10*np.log10(g.mean())-10; return -.691+10*np.log10(p[l>r].mean())
def limit(x,c=.93):
    b=32; n=len(x)//b+1; e=np.pad(np.abs(x).max(1),(0,n*b-len(x))).reshape(n,b).max(1); g=np.minimum(1,c/np.maximum(e,1e-9)); w=24
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    g=uniform_filter1d(minimum_filter1d(g,w*2+1),w); return np.clip(x*np.interp(np.arange(len(x)),np.arange(n)*b+b/2,g)[:,None],-c,c)
# 曲：小節を ならべる 台帳
class Song:
    def __init__(s,name,bpm,bars,bpb=4,loop=True,swing=0.,seed=1):
        s.name=name; s.bpm=bpm; s.bars=bars; s.bpb=bpb; s.loop=loop; s.sw=swing; s.sp=60/bpm; s.len=bars*bpb*s.sp; s.N=int(round(s.len*SR)); s.B={}; s.R=np.random.default_rng(seed); s.log=[]; s.air=.7; s.tail=0 if loop else 4.
    def t(s,b):   # 拍 → 秒（はねる 時は 裏の 8分を おくらせる）
        if s.sw: f=b%1; b=b-f+(f*(1+s.sw) if f<.5 else .5*(1+s.sw)+(f-.5)*(1-s.sw)) if f else b
        return b*s.sp
    def bus(s,k,stem='a',rv=None,rg=0.,g=1.,p=0.,w=.8,dl=None,dg=0.,fx=None):
        s.B[k]=dict(stem=stem,rv=rv,rg=rg,g=g,p=p,w=w,dl=dl,dg=dg,fx=fx,x=np.zeros((s.N+int(9*SR),2)))
    def put(s,k,x,sec,g=1.):
        if DRY: return
        B=s.B[k]['x']; x=st(np.asarray(x)); i=int(sec*SR)
        if i<0: x=x[-i:]; i=0
        n=min(len(x),len(B)-i)
        if n>0: B[i:i+n]+=x[:n]*g
    def n(s,k,ins,b,note,d,v=.7,rel=.25,ring=False,hum=.006,g=1.,trn=0):
        k0=m(note) if isinstance(note,str) else note; t=s.t(b)+(s.R.normal(0,hum) if hum else 0); v=float(np.clip(v+s.R.normal(0,.03),.05,1)); s.log.append((k,b,k0+trn,d,v))
        if DRY: return
        s.put(k,ins.note(k0+trn,max(.03,s.t(b+d)-s.t(b)),v,rel,ring),max(0,t),g)
    def mel(s,k,ins,b,seq,v=.7,leg=1.,rel=.25,trn=0,ring=False,swell=0.,hum=.005,g=1.):   # seq：'E4:1 G4:.5 -:1'
        q=[(a.split(':')[0],float(a.split(':')[1])) for a in seq.split()] if isinstance(seq,str) else seq; tot=sum(d for _,d in q); c=0
        for nt,d in q:
            if nt!='-': 
                u=v*(1+swell*np.sin(np.pi*min(1,(c+d/2)/tot))) if swell else v
                for z in(nt.split('+') if isinstance(nt,str) else [nt]): s.n(k,ins,b+c,z,d*leg,u*(1.06 if (b+c)%1==0 else 1),rel,ring,hum,g,trn)
            c+=d
        return c
    def dr(s,k,fn,pat,v=1.,step=.25,start=0,bars=1,**kw):   # 'x..x' x強い o弱い
        for q in range(bars):
            for i,c in enumerate(pat):
                if c in 'xoXg': u={'X':1.15,'x':1.,'o':.6,'g':.3}[c]*v*(1+s.R.normal(0,.05)); s.put(k,fn(),s.t(start+q*len(pat)*step+i*step)+(s.R.normal(0,.0015)),u)
    def side(s,x,hits,d=.18,dep=.6):   # 大太鼓に ゆずる
        g=np.ones(len(x)); n=int(d*SR); c=1-dep*(1-np.linspace(0,1,n))**1.5
        for h in hits:
            i=int(s.t(h)*SR); k=min(n,len(g)-i)
            if k>0: g[i:i+k]=np.minimum(g[i:i+k],c[:k])
        return x*g[:,None]
    def fold(s,x):   # くり返す曲は、はみ出した 響きを 頭へ もどす
        if not s.loop: return x[:s.N+int(s.tail*SR)]
        y=x[:s.N].copy(); i=s.N
        while i<len(x): z=x[i:i+s.N]; y[:len(z)]+=z; i+=s.N
        return y
    def render(s,out,lu=-17.,wavout=False,ceil=.93):
        if DRY: return s
        S={}
        for k,b in s.B.items():
            x=b['x']
            if not np.any(x): continue
            if b['fx']: x=b['fx'](x)
            x=pan(x,b['p'],b['w'])*b['g']; tot=[x]
            if b['dl']: tot.append(delay(x,b['dl']*s.sp)*b['dg'])
            if b['rv']: tot.append(rev(hi(x,120),b['rv'])*b['rg'])
            L=max(map(len,tot)); y=np.zeros((L,2)); 
            for z in tot: y[:len(z)]+=z
            y=y+hi(y,3000,1)*s.air; f=s.fold(y) if len(y)>=s.N else np.pad(y,((0,s.N-len(y)),(0,0))); q=S.setdefault(b['stem'],np.zeros((s.N+int(s.tail*SR),2))); q[:len(f)]+=f[:len(q)]
        full=sum(S.values()); full=hi(full,28); g=10**((lu-lufs(full))/20); info={}
        os.makedirs(out,exist_ok=True)
        for k,x in S.items():
            y=limit(comp(hi(x,28)*g,.55,2.2),ceil); P=int(.5*SR)
            if s.loop: y=np.concatenate([y[-P:],y,y[:P]])
            fn=f'{out}/{s.name}_{k}'; sf.write(fn+'.wav',y,SR,subtype='FLOAT'); subprocess.run(['ffmpeg','-v','error','-y','-i',fn+'.wav','-c:a','libmp3lame','-q:a','4',fn+'.mp3'],check=True)
            if not wavout: os.remove(fn+'.wav')
            info[k]=round(float(lufs(x*g)),1)
        pk=float(np.abs(full*g).max()); print(s.name,f'{s.len:.1f}s',info,f'peak {pk:.2f}',flush=True)
        return dict(bpm=s.bpm,bpb=s.bpb,bars=s.bars,len=s.N/SR,loop=int(s.loop),stems=sorted(S))
PC={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'M7':(0,4,7,11),'m7':(0,3,7,10),'9':(0,4,7,10,14),'add9':(0,4,7,14),'madd9':(0,3,7,14),'m9':(0,3,7,10,14),'M9':(0,4,7,11,14),'sus4':(0,5,7),'sus2':(0,2,7),'dim':(0,3,6),'dim7':(0,3,6,9),'aug':(0,4,8),'m7b5':(0,3,6,10),'6':(0,4,7,9),'m6':(0,3,7,9),'7b9':(0,4,7,10,13),'5':(0,7),'7sus':(0,5,7,10),'mM7':(0,3,7,11)}
def chord(c):   # 'Am7/G' → (根音の 高さ名, 低音, 構成音)
    b=None; c=c.split('~')[0]
    if '/' in c: c,b=c.split('/')
    r=re.match(r'([A-G][#b]?)(.*)$',c); root=NM[r[1]]; return root,NM[b] if b else root,[ (root+i)%12 for i in PC[r[2]]]
def voi(c,lo_,hi_,n=4,top=None):   # 近い所に ならべる 和音
    _,_,ps=chord(c); o=[k for k in range(lo_,hi_+1) if k%12 in ps]
    if len(o)<=n: return o
    return o[:n] if top is None else sorted(sorted(o,key=lambda k:abs(k-top))[:n])
def low(c,o=2): _,b,_=chord(c); return b+12*(o+1)
SC={'maj':(0,2,4,5,7,9,11),'min':(0,2,3,5,7,8,10),'har':(0,2,3,5,7,8,11),'dor':(0,2,3,5,7,9,10),'phr':(0,1,3,5,7,8,10),'mix':(0,2,4,5,7,9,10)}
def dg(key,mode,seq,mul=1.):   # 音階の 番号（1〜、7を こえると 上、0は 休み、マイナスは 下の オクターブ）
    k=m(key); o=[]
    for a,d in seq:
        if a==0: o.append(('-',d*mul)); continue
        acc=0
        if isinstance(a,str): acc=a.count('#')-a.count('b'); a=int(a.strip('#b'))
        i=a-1 if a>0 else a%7-0 ; q=(a-1)//7 if a>0 else -1
        if a<0: i=(-a)-1
        o.append((k+SC[mode][i%7]+12*q+acc,d*mul))
    return o
# 五時のうた（全部の 曲の もと）。A2 の さいごの 音 (1) は 町では 鳴らない
A1=[(3,1),(5,1),(8,2),(7,1),(5,1),(6,2),(4,1),(6,1),(5,1),(3,1),(2,4)]
A2=[(3,1),(5,1),(8,2),(7,1),(5,1),(6,2),(4,1),(3,1),(2,1),(-5,1)]
END=[(1,4)]; NOEND=[(0,4)]
B1=[(6,1.5),(7,.5),(8,1),(5,1),(4,1),(5,1),(3,2),(6,1.5),(7,.5),(8,1),(9,1),(10,1),(8,1),(9,2)]
