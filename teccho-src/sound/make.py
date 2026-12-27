# 音を 作る：本物の録音（CC0。npm の game-sound-effects 0.2.6）を 芯に、低音・機関部・遠鳴りを 重ねて 1本の mp3 に まとめる
# 使い方：SFX=…/package/public/sounds python make.py 出力先(teccho)   → s/fx.mp3・s/amb.mp3・src の sfx.js
import os,sys,subprocess,json,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import butter,sosfilt,resample_poly
SR=44100; SRC=os.environ['SFX']; OUT=sys.argv[1]; R=np.random.default_rng(7)
def rd(n):
    p=subprocess.run(['ffmpeg','-v','error','-i',f'{SRC}/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(p,'<f4').astype(float); x=sosfilt(butter(2,40/(SR/2),'high',output='sos'),x); m=min(len(x)//3,int(.012*SR)); x[-m:]*=np.linspace(1,0,m)**2; return x
def flt(x,f,ty,o=2): return sosfilt(butter(o,np.clip(np.asarray(f)/(SR/2),1e-4,.98),ty,output='sos'),x)
lo=lambda x,f,o=2:flt(x,f,'low',o); hi=lambda x,f,o=2:flt(x,f,'high',o); bp=lambda x,a,b,o=2:flt(x,[a,b],'band',o)
def rate(x,r):  # r<1 で 低く 長く
    if r>1: x=lo(x,SR/2/r*.92,6)
    return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def cut(x,a,b,fi=.0008,fo=.02):
    y=x[max(0,int(a*SR)):int(b*SR)].copy(); n=int(fi*SR); m=min(len(y)//2,int(fo*SR)); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m)**2; return y
nz=lambda n:R.standard_normal(n)
def add(d,x,t=0,g=1):
    i=int(t*SR); n=min(len(x),len(d)-i)
    if n>0:d[i:i+n]+=x[:n]*g
def norm(x,p=1.): return x*p/max(1e-9,np.abs(x).max())
def ons(x,th=.25,gap=.12):   # 立ち上がりを さがす
    e=np.abs(x); n=int(.004*SR); m=e[:len(e)//n*n].reshape(-1,n).max(1); o=[]; last=-9
    for i,v in enumerate(m):
        if v>th*e.max() and i*n/SR-last>gap:
            j=max(0,(i-1)*n); k=j+int(np.argmax(e[j:j+3*n]>.08*e.max())); o.append(k/SR); last=k/SR
    return o
C={}   # 名前 → [波形…]
def put(n,x,peak=.9): C.setdefault(n,[]).append(norm(np.asarray(x,float),peak))
# ---- 銃声の 録音を 1発ずつに
shots={}
for i in(1,2,3,4):
    x=rd(f'opengameart/gunshot-{i}'); o=ons(x); shots[i]=[cut(x,a-.0006,min((o[k+1] if k+1<len(o) else len(x)/SR)-.01,a+1.2)) for k,a in enumerate(o)]
    shots[i]=[norm(s) for s in shots[i] if len(s)>.25*SR]
print({k:[round(len(s)/SR,2) for s in v] for k,v in shots.items()})
rl3=rd('opengameart/reload-3'); rl4=rd('opengameart/reload-4'); rl2=rd('opengameart/reload-2'); rl1=rd('opengameart/reload-1')
o3=ons(rl3,.4,.03); o4=ons(rl4,.5,.08); clk=[cut(rl3,o3[0]-.001,o3[0]+.05),cut(rl3,o3[-1]-.001,o3[-1]+.08)]
def swp(L,f0,f1,k,d,a=.002):
    t=np.arange(int(L*SR))/SR; f=f1+(f0-f1)*np.exp(-t*k); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*d)*np.minimum(1,t/a)
def detone(x,lim=9,lo_=1000):   # 高く 鳴りつづける 細い山（「チーン」）を まわりの 高さまで けずる
    from scipy.signal import stft,istft
    from scipy.ndimage import median_filter
    n=len(x); f,t,Z=stft(np.pad(x,(0,2048)),SR,nperseg=1024,noverlap=768); P=20*np.log10(np.abs(Z)+1e-7); M=median_filter(P,size=(41,1)); G_=np.where(f[:,None]>lo_,np.clip(M+lim-P,-60,0),0); _,y=istft(Z*10**(G_/20),SR,nperseg=1024,noverlap=768); return y[:n]
BND=[(30,120),(120,400),(400,1500),(1500,4000),(4000,8000),(8000,16000)]
def shape(x,T,mx=14):   # 音域ごとの 量を 銃の 個性の 表 T（dB）に よせる
    N=1<<17; F=np.fft.rfft(x,N); f=np.fft.rfftfreq(N,1/SR); P=np.abs(F)**2; tot=P[f>30].sum(); T=np.array(T,float); T-=10*np.log10((10**(T/10)).sum())
    g=[np.clip(t-10*np.log10(P[(f>=a)&(f<b)].sum()/tot+1e-12),-mx,mx) for (a,b),t in zip(BND,T)]; c=[np.log(np.sqrt(a*b)) for a,b in BND]
    return np.fft.irfft(F*10**(np.interp(np.log(np.maximum(f,20)),c,g)/20),N)[:len(x)]
ev=lambda n,d:np.exp(-np.arange(n)/SR*d)
def gun(k,i,o):
    # 1発＝はじける音＋本体（録音2つ）＋太さ＋腹に くる 低音＋ガス＋機関部。音域の 量は 銃ごとの 表 T に そろえる
    L=o['L']; n=int(L*SR); t=np.arange(n)/SR; d=np.zeros(n); r=o['r']*R.uniform(.975,1.025); A,B_=shots[o['src'][0]],shots[o['src'][1]]; x=A[i%len(A)]; y=B_[(i+1)%len(B_)]
    q=rate(x,r); add(d,q*ev(len(q),o['dk']),0,1.); q=rate(y,r*o['r2']); add(d,q*ev(len(q),o['dk']*.8),.0025,.75)
    q=hi(rate(x,r*1.05),1800); add(d,q*ev(len(q),75),0,o['cr'])
    q=norm(np.tanh(3*lo(rate(y,r*.55),700))); add(d,q*ev(len(q),o['bk']),.002,o['bd'])
    q=np.tanh(2.2*swp(L,o['s0'],o['s1'],24,o['sd'])); add(d,q,.001,o['sb'])   # 低音は 少し つぶして 倍音を 足す（小さい スピーカーでも 太く）
    add(d,lo(hi(nz(n)*np.exp(-t*o['nd'])*np.minimum(1,t*2000),160),o['nf']),0,o['ng'])
    d=norm(d)
    for w,at,g,rr in o['me']: m={'c':clk[i%2],'b':bigk,'m':midk}[w]; add(d,lo(hi(rate(norm(m),rr*R.uniform(.95,1.05)),250),5200),at*R.uniform(.94,1.06),g)
    d=np.tanh(norm(shape(d,o['T']))*o['dr']); d=lo(shape(d,o['T'],6),11000,1); d=d-lo(d,30); return detone(d,13)*np.minimum(1,(n-np.arange(n))/(.12*SR))
_o2=ons(rl2,.45,.05); bigk=cut(rl2,_o2[-1]-.001,_o2[-1]+.12,.0005,.07); midk=cut(rl2,_o2[1 if len(_o2)>2 else 0]-.001,_o2[1 if len(_o2)>2 else 0]+.09,.0005,.05)
G={ # T＝[30-120, 120-400, 400-1500, 1500-4000, 4000-8000, 8000-16000] の 量（dB）。me＝機関部（音・秒・大きさ・高さ）
    'ar':dict(src=(2,3),r2=.92,n=6,L=.52,r=.86,cr=.8,bd=.9,bk=15,s0=165,s1=58,sd=17,sb=.8,nd=26,nf=5200,ng=.22,dr=2.6,dk=8,me=[('m',.030,.20,.95),('b',.062,.13,1.2)],T=[-6,-5,-5,-10,-16,-25]),
    'mg':dict(src=(2,4),r2=.70,n=6,L=.64,r=.68,cr=.55,bd=1.2,bk=11,s0=125,s1=44,sd=12,sb=1.1,nd=20,nf=3800,ng=.30,dr=3.2,dk=6.5,me=[('b',.034,.30,.70),('c',.060,.22,.55),('m',.078,.20,.60)],T=[-3.6,-4,-7.5,-14,-20,-29]),
    'pi':dict(src=(4,1),r2=1.1,n=5,L=.40,r=1.0,cr=.9,bd=.6,bk=24,s0=230,s1=95,sd=28,sb=.55,nd=42,nf=6500,ng=.18,dr=2.2,dk=13,me=[('c',.026,.26,.9),('m',.050,.15,1.2)],T=[-12,-4,-4.2,-9,-15,-24]),
    'dm':dict(src=(3,2),r2=1.0,n=4,L=.90,r=.88,cr=1.3,bd=.95,bk=11,s0=170,s1=50,sd=11,sb=.9,nd=17,nf=6000,ng=.28,dr=2.8,dk=5,me=[('b',.045,.16,1.0),('c',.085,.12,.8)],T=[-5.5,-6,-5.8,-7.8,-13,-22]),
    'sg':dict(src=(3,4),r2=.70,n=4,L=1.0,r=.60,cr=.5,bd=1.4,bk=8,s0=115,s1=40,sd=8.5,sb=1.4,nd=11,nf=3200,ng=.60,dr=3.6,dk=4.6,me=[],T=[-3,-3.6,-7,-13.5,-20,-29]),
    'sn':dict(src=(3,2),r2=.62,n=4,L=1.5,r=.70,cr=1.7,bd=1.35,bk=6.5,s0=150,s1=36,sd=6,sb=1.4,nd=8,nf=4600,ng=.45,dr=3.6,dk=3.2,me=[],T=[-3.2,-4.6,-6.4,-9.8,-15,-24])}
for k,o in G.items():
    for i in range(o['n']): put(k,gun(k,i,o),.97)
# K-9（はじめから 減音器つき）：低く つまった「ドスッ」と せわしない 機関部
def quiet(L,sh,r,T,me,lp,s0,puff,dr=2.2):
    n=int(L*SR); t=np.arange(n)/SR; d=np.zeros(n); q=rate(sh,r); add(d,lo(q*ev(len(q),20),lp),0,1.); add(d,np.tanh(2*swp(L,s0,s0*.45,30,24)),0,.75); add(d,lo(hi(nz(n)*np.exp(-t*30)*np.minimum(1,t*700),350),2600),0,puff); d=norm(d)
    for m,at,g,rr in me: add(d,lo(rate(norm(m),rr*R.uniform(.95,1.05)),4200),at,g)
    d=np.tanh(norm(shape(d,T,10))*dr); return detone(d,12)*np.minimum(1,(n-np.arange(n))/(.1*SR))
for i in range(5): put('sm',quiet(.34,shots[1][i%len(shots[1])],.92,[-8,-3.4,-5.4,-12,-19,-29],[(clk[i%2],.012,.34,.8),(bigk,.036,.30,1.25),(midk,.055,.20,1.0)],1700,150,.24),.95)
# 減音器を 付けた 銃：機関部は ひかえめ、低い 圧だけ
for i in range(4): put('smq',quiet(.42,shots[(1,2)[i%2]][i%3],.78,[-5,-3.4,-6.5,-13,-20,-30],[(midk,.028,.22,.85),(clk[1],.050,.14,.7)],1300,120,.34),.95)
# 余韻：撃った場所に のこる ひびき。銃ごとに 長さと 重さを かえる（撃つたびに 入れかわり、撃ち終わりに のこる）
TL={'ar':(1.3,2,.80,1500,4.2,.5),'sm':(.6,1,.80,900,9,.2),'mg':(1.7,2,.56,1000,3.2,.9),'pi':(.9,4,.85,1700,6,.25),'dm':(2.1,3,.74,1900,2.6,.6),'sg':(1.7,3,.50,900,3.2,1.1),'sn':(3.2,3,.55,1500,1.6,1.2)}
th=norm(rd('opengameart/thunder-1'))
for k,(L,src,r,lp,dc,hv) in TL.items():
    for i in range(2):
        n=int(L*SR); t=np.arange(n)/SR; d=np.zeros(n); sh=shots[src][i%3]
        for j in range(11): a=.045+.021*j*j*R.uniform(.8,1.2)*L**.7; add(d,lo(rate(sh,r*R.uniform(.88,1.1)),max(320,lp*np.exp(-a*1.5))),a,.8*np.exp(-a*dc*.7)*R.uniform(.55,1.2))
        w=nz(n); add(d,(norm(lo(w,lp*.6))*.5+norm(lo(w,240))*hv)*np.exp(-t*dc)*np.minimum(1,t*16),0,.42)
        q=rate(th[int((.4+.5*i)*SR):],.8); m=min(n,len(q)); add(d,lo(q[:m],700)*np.exp(-t[:m]*dc*.75)*np.minimum(1,t[:m]*8),0,.55*hv)
        d=d-.5*lo(d,70); put('t_'+k,detone(np.tanh(norm(d)*1.6),11,700)*np.minimum(1,(n-np.arange(n))/(L*.45*SR))**1.5,.9)
# のぞいて 撃つ時に 足す：銃床から 体に つたわる「ドッ」
for i in range(3): n=int(.26*SR); d=np.zeros(n); add(d,np.tanh(2.6*swp(.26,150,62,30,19)),0,1.); add(d,norm(lo(rate(shots[2][i],.5),420))*ev(int(len(shots[2][i])/.5)-0,20)[:len(rate(shots[2][i],.5))],0,.7); put('chest',np.tanh(1.5*norm(d))*np.minimum(1,(n-np.arange(n))/(.08*SR)),.95)
# 遠くの銃声：高い所が 消え、低い うなりと 山びこが 残る
for i in range(4):
    sh=shots[(2,3,2,4)[i]][i%3]; n=int(2.2*SR); d=np.zeros(n); s=lo(rate(sh,.66),1500)
    add(d,s,0,1.); add(d,lo(rate(sh,.5),480),.004,1.3)
    for k in range(9): a=.05+.16*k*R.uniform(.7,1.3); add(d,lo(rate(sh,.6*R.uniform(.9,1.1)),max(260,900-k*80)),a,.42*np.exp(-a*2.1)*R.uniform(.6,1.2))
    t=np.arange(n)/SR; add(d,lo(nz(n),320)*np.exp(-t*2.6)*np.minimum(1,t*30),0,.5); put('far',np.tanh(d*1.3)*np.minimum(1,(n-np.arange(n))/(.7*SR)),.9)
# 音より速い弾が 横を 通る「ピシッ」
for i in range(5):
    s=hi(shots[(4,1,2,3,4)[i]][i%3],2600)[:int(.10*SR)]; n=int(.30*SR); d=np.zeros(n); add(d,norm(s)*np.exp(-np.arange(len(s))/SR*110),0,1.); t=np.arange(n)/SR; f=R.uniform(2600,4200)
    w=nz(n); y=np.zeros(n)
    for j,(a,b) in enumerate(((f,f*.7),(f*.7,f*.45),(f*.45,f*.28))): y+=bp(w,b,a)*np.exp(-((t-.02-j*.035)/.028)**2)
    add(d,norm(y),0,.42); put('whiz',d*np.minimum(1,(n-np.arange(n))/(.05*SR)))
# ---- 装填・機関部
u=[rd(f'opengameart/{k}') for k in('unlock-1','unlock-3','unlock-4','lever-1','lever-2')]
def seg(x,L,k=0,pre=.004,th=.35): o=ons(x,th,.05); a=o[min(k,len(o)-1)]; return cut(x,a-pre,a+L,.0005,L*.35)
c1=seg(rl2,.16,0); o2=ons(rl2,.45,.05); big=cut(rl2,o2[-1]-.003,o2[-1]+.22,.0005,.1); mid=cut(rl2,o2[1 if len(o2)>2 else 0]-.003,o2[1 if len(o2)>2 else 0]+.14,.0005,.06)
def layer(L,*p):
    d=np.zeros(int(L*SR))
    for x,t,g,r in p: add(d,rate(x,r),t,g)
    return d
cloth=lambda L,g=1:norm(bp(nz(int(L*SR)),500,3800)*np.sin(np.pi*np.linspace(0,1,int(L*SR)))**1.5*(1+.6*lo(nz(int(L*SR)),18)*20),g)
for r in(1.,.94,1.06):
    put('magout',layer(.42,(norm(clk[0]),.0,.55,.8*r),(norm(mid),.03,.6,.9*r),(cloth(.22,.16),.08,1,1)),.8)
    put('magin',layer(.42,(cloth(.10,.12),0,1,1),(norm(mid),.045,.45,.75*r),(norm(big),.10,1.,.82*r),(norm(clk[1]),.105,.5,.6*r),(swp(.1,170,90,30,45),.10,.35,1)),.95)
    h1=cut(rl1,.10,.25,.004,.05); h2=cut(rl1,.29,.46,.004,.06); put('bolt',layer(.46,(norm(clk[0]),0,.5,.9*r),(norm(h1),.01,.38,r),(norm(big),.17,1.,1.05*r),(norm(clk[1]),.172,.7,.8*r)),.9)
    a=cut(rl4,max(0,o4[0]-.02),o4[0]+.12,.002,.05); b=cut(rl4,o4[-1]-.03,o4[-1]+.2,.002,.1); put('pump',layer(.56,(norm(a),0,.85,.8*r),(norm(b),.20,1.,.84*r),(swp(.12,140,80,20,36),.225,.4,1)),.95)
    put('shell',layer(.28,(norm(clk[0]),0,.35,.7*r),(norm(mid),.03,.7,1.1*r),(norm(clk[1]),.075,1.,.95*r)),.8)
    put('sw',layer(.40,(cloth(.26,.5),0,1,1),(norm(clk[0]),.16,.7,.7*r),(norm(mid),.17,.4,1.2*r)),.7)
put('dry',layer(.10,(norm(clk[0]),0,1,1.25)),.8); put('cook',layer(.06,(norm(clk[0]),0,1,1.1)),.8)
put('pin',layer(.36,(norm(clk[0]),0,.6,1.5),(norm(rd('opengameart/chain-4')[:int(.2*SR)]),.03,.4,1.4),(norm(clk[1]),.13,1.,1.2)),.8)
# 薬莢：真ちゅうの「チーン」（7200Hz の 細い音）は 撃つたびに 耳に つくので 作らない。散弾の から だけ
pl=rd('opengameart/plastic-1'); 
for r in(.8,.95): put('caseg',layer(.30,(norm(seg(pl,.12)),0,1,r),(norm(seg(pl,.12)),.10,.35,r*1.2)),.8)
# ---- 足音：かかと → つま先、装具の すれる音
def step(f,r,lowg,rg,L=.30):
    s=rate(norm(f),r); n=int(L*SR); d=np.zeros(n); s=norm(s-.75*lo(s,260)+1.6*hi(s,900,1)); add(d,s,0,1.); z=nz(int(.05*SR))*np.exp(-np.arange(int(.05*SR))/SR*70); add(d,norm(bp(z,900,5200)),.0,.20); q=rate(norm(f),r*1.25); add(d,norm(q-.8*lo(q,300)+1.8*hi(q,1000,1)),.052*R.uniform(.85,1.2),.40); add(d,swp(.10,115,66,28,42),.001,lowg*.45); add(d,cloth(.16,1.),.03,rg); g=hi(clk[int(R.integers(2))],2500); add(d,norm(g),R.uniform(.03,.09),.03+.03*R.random()); return d*np.minimum(1,(n-np.arange(n))/(.08*SR))
K=lambda n:[rd(f'impact-sounds/{n}_{i:03d}') for i in range(5)]
for x in K('footstep_concrete'): put('step',step(x,.86,.75,.05),.85); put('step',step(x,.78*R.uniform(.96,1.04),.9,.05),.85)
for x in K('footstep_wood'): put('stepw',step(x,.8,.7,.05,.34),.85)
for i,x in enumerate(K('footstep_concrete')):   # 金網・鉄板：薄い板の 鳴り
    m=rd(f'impact-sounds/impactMetal_light_{i:03d}'); d=step(x,.9,.35,.05,.42); add(d,norm(rate(m,.62))*np.exp(-np.arange(int(len(m)/.62)-1)[:len(rate(m,.62))]/SR*9),0,.75); add(d,norm(hi(rate(m,1.1),1500)),.055,.18); put('stepm',lo(detone(d,6,900),5200),.85)
for x in K('footstep_snow'): put('stepg',step(x,.92,.55,.05,.34),.85)   # 砂利・砂：つぶの こすれ
for x in K('footstep_grass')[:4]: put('jump',norm(x)+0*x if 0 else layer(.26,(cloth(.22,.7),0,1,1),(norm(x),.01,.4,.8)),.7)
for x in K('footstep_concrete')[:3]: put('land',layer(.42,(norm(x),0,1.,.62),(norm(x),.02,.6,.8),(swp(.2,120,48,20,18),0,1.1,1),(cloth(.25,.4),.03,1,1)),.95)
# ---- 着弾
for i in range(5):
    m=rd(f'impact-sounds/impactMetal_medium_{i:03d}'); h=rd(f'impact-sounds/impactMetal_light_{i:03d}'); d=np.zeros(int(.55*SR)); t=np.arange(len(d))/SR; add(d,norm(rate(m,1.25)),0,.8); add(d,norm(rate(h,1.5)),.001,.55); add(d,hi(nz(int(.02*SR))*np.exp(-np.arange(int(.02*SR))/SR*240),2500),0,.35)
    d=lo(detone(d,9),5200)+.5*lo(rate(np.pad(norm(m),(0,len(d))),.6)[:len(d)],500)   # 鳴りつづける 高い音と「ピューン」は なし。ガンッと 短く
    put('imetal',d*ev(len(d),9)*np.minimum(1,(len(d)-np.arange(len(d)))/(.2*SR)))
    w=rd(f'impact-sounds/impactWood_medium_{i:03d}'); put('iwood',layer(.30,(norm(w),0,1,1.05),(hi(nz(900),1800)*np.exp(-np.arange(900)/90),0,.18,1)))
    c=K('footstep_concrete')[i]; n=int(.42*SR); t=np.arange(n)/SR; d=np.zeros(n); add(d,hi(nz(n)*np.exp(-t*170),900),0,.5); add(d,norm(rate(c,1.5)),0,.8); q=np.zeros(n)
    for a in R.uniform(.03,.34,16): k=int(a*SR); m2=min(260,n-k); q[k:k+m2]+=nz(m2)*np.exp(-np.arange(m2)/R.uniform(15,50))*R.uniform(.1,.7)*np.exp(-a*5)   # こぼれる 粒
    add(d,bp(q,1500,7000),0,.28); put('istone',d)
sq=[rd(f'opengameart/squish-{i}') for i in(1,2)]
for i,r in enumerate((1.,.88,1.1)):
    p=rd(f'impact-sounds/impactSoft_medium_{i:03d}'); put('iflesh',layer(.26,(norm(p),0,1,r),(norm(seg(sq[i%2],.12)),.006,.3,1.2),(hi(nz(500),2000)*np.exp(-np.arange(500)/60),0,.2,1)))
    put('smack',layer(.40,(norm(rd(f'impact-sounds/impactPunch_heavy_{i:03d}')),0,1,.92*r),(norm(clk[1]),.004,.22,.6),(swp(.2,130,50,24,20),0,.7,1)))
def dull(x,f=4200,k=.7):   # 金物が 当たる音：細い 高い響きを けずり、低い「ゴッ」を 足す
    y=lo(detone(detone(x,5,900),5,900),f); b=lo(rate(x,.45),700)[:len(y)]; y[:len(b)]+=k*norm(b)*np.max(np.abs(y))*ev(len(b),14); return y
for i in range(4): put('clink',dull(layer(.40,(norm(rd(f'impact-sounds/impactMetal_light_{i:03d}')),0,1,.82),(norm(rd(f'impact-sounds/impactTin_medium_{i:03d}')),.002,.4,1.))),.8)
for i in range(3): put('glass',layer(1.0,(norm(rd(f'impact-sounds/impactGlass_heavy_{i:03d}')),0,1,.95),(norm(rd(f'impact-sounds/impactGlass_medium_{i:03d}')),.07,.5,1.2),(norm(rd(f'impact-sounds/impactGlass_light_{i:03d}')),.19,.35,1.35),(norm(rd(f'impact-sounds/impactGlass_light_{i+1:03d}')),.33,.2,1.6)))
for i in range(3): put('smash',layer(.8,(norm(rd(f'impact-sounds/impactPlank_medium_{i:03d}')),0,1,.8),(norm(rd(f'impact-sounds/impactWood_heavy_{i:03d}')),.02,.8,.85),(norm(rd(f'impact-sounds/impactWood_light_{i:03d}')),.16,.4,1.1),(norm(rd(f'impact-sounds/impactWood_light_{i+1:03d}')),.28,.25,.95)))
for i in range(2): put('gundrop',dull(layer(.75,(norm(rd(f'impact-sounds/impactMetal_medium_{i:03d}')),0,.7,.6),(norm(rd(f'impact-sounds/impactPlate_heavy_{i:03d}')),.004,.5,.8),(norm(clk[1]),.12,.8,.7),(norm(rd(f'impact-sounds/impactMetal_light_{i:03d}')),.20,.35,.7)),4600))
# ---- 爆発：衝撃 → 火の玉 → がれき → 遠鳴り
def blast(L,r,deb,s0,seed):
    n=int(L*SR); t=np.arange(n)/SR; d=np.zeros(n); sh=shots[3][seed%2]; add(d,rate(sh,r),0,1.); add(d,norm(rate(rd(f'sci-fi-sounds/explosionCrunch_{seed%5:03d}'),r*1.2)),.004,.75); add(d,swp(L,s0,30,9,4.2),0,.75); add(d,norm(lo(nz(n),1400))*np.exp(-t*9)*np.minimum(1,t*700),0,.8); add(d,norm(lo(nz(n),240))*np.exp(-t*3.2)*np.minimum(1,t*12),0,.30)
    q=np.zeros(n)
    for a in .10+R.exponential(.42,deb):
        if a<L-.1: k=int(a*SR); x=norm(rate(K_c[int(R.integers(5))],R.uniform(1.2,2.4))); m=min(len(x),n-k); q[k:k+m]+=x[:m]*R.uniform(.05,.4)*np.exp(-a*1.1)
    add(d,hi(q,700),0,.5); d=d-.45*lo(d,120)+.6*hi(d,900,1); return np.tanh(norm(d)*2.2)*np.minimum(1,(n-np.arange(n))/(.6*SR))
K_c=K('footstep_concrete')
for i in range(3): put('frag',blast(2.4,.55*(1+.06*i),34,120,i),.98)
for i in range(2): put('boom',blast(3.2,.40*(1+.06*i),44,82,i+1),.98)
put('bang',layer(1.2,(blast(1.2,1.0,4,180,2),0,1,1)),.98)
# ---- 判定・画面
# 当たった 知らせは 高さでなく「回数」で 分ける：体＝トッ、頭＝トトッ、撃破＝ドンッ
kn=[norm(rd(f'impact-sounds/impactWood_medium_{i:03d}')) for i in range(3)]; pu=norm(rd('impact-sounds/impactPunch_heavy_001'))
soft=lambda x,f=3600:lo(detone(x,8,700),f)
put('hitm',soft(layer(.10,(norm(clk[0]),0,.55,.8),(kn[0],0,.8,1.5))),.9)
put('hith',soft(layer(.20,(norm(clk[0]),0,.6,.9),(kn[0],0,.8,1.7),(norm(clk[1]),.055,.8,.8),(kn[1],.055,1.,1.35)),4200),.9)
put('kill',soft(layer(.45,(pu,0,1.,.8),(kn[2],.0,.6,1.0),(norm(clk[1]),.07,.45,.6),(swp(.4,130,52,16,12),0,1.1,1)),3200),.95)
put('ui',layer(.08,(norm(clk[0]),0,1,.8)),.7); put('ui2',layer(.18,(norm(clk[0]),0,.6,.7),(norm(clk[1]),.05,1,.85)),.8)

# ---- 戦場の 仕掛け：駅の 警報・警笛・電車の 通過、採石場の サイレン
def harm(f,n,ks): t=np.cumsum(f)/SR*2*np.pi if np.ndim(f) else np.arange(n)/SR*2*np.pi*f; return sum(g*np.sin(t*k+k) for k,g in ks)
def tbell():      # 「ブーッ、ブーッ」：低い ブザーを 3回（高い ベルは 使わない）
    n=int(2.7*SR); d=np.zeros(n)
    for k in range(3): m=int(.52*SR); t=np.arange(m)/SR; x=np.tanh(1.8*(harm(392,m,[(1,1),(2,.5),(3,.35),(5,.12)])+.8*harm(330,m,[(1,1),(2,.4),(3,.3)])))*np.minimum(1,t*90)*np.minimum(1,(m-np.arange(m))/(.05*SR)); add(d,x,.86*k)
    return lo(d,2100)
def thorn(): n=int(1.5*SR); t=np.arange(n)/SR; return lo(np.tanh(1.5*sum(harm(f*(1-.02*np.exp(-t*18)),n,[(1,1),(2,.7),(3,.5),(4,.25)]) for f in(277,349,415))/2),2600)*np.minimum(1,t*28)*np.minimum(1,(n-np.arange(n))/(.35*SR))
def train():      # 近づく 風 → 車輪の うなりと 継ぎ目の 2つ打ち → 遠ざかる
    n=int(5.6*SR); t=np.arange(n)/SR; en=np.interp(t,[0,.9,1.5,4.3,5.6],[0,.35,1,.9,0]); rb=norm(lo(nz(n),170,3))*1.2+norm(bp(nz(n),170,700))*.55+norm(bp(nz(n),700,3200))*.24*(1+.35*lo(nz(n),9)*30); d=rb*en; ir=[norm(rd(f'impact-sounds/impactMetal_heavy_{i:03d}')) for i in range(5)]
    for k in range(9):
        a=1.05+k*.40
        for o in(0,.085): x=lo(rate(ir[k%5],.55*R.uniform(.96,1.04)),1700); add(d,x*np.exp(-np.arange(len(x))/SR*11),a+o,.85*np.interp(a,[1,1.6,4.2,4.8],[.4,1,.9,.4]))
    return detone(np.tanh(norm(d)*1.9),10)*np.minimum(1,(n-np.arange(n))/(.8*SR))
def siren(): n=int(6.2*SR); t=np.arange(n)/SR; f=np.interp(t,[0,1.6,2.3,3.4,4.1,6.2],[150,430,430,300,430,170]); return lo(np.tanh(1.6*harm(f,n,[(1,1),(2,.6),(3,.4),(4,.2)])),1900)*np.minimum(1,t*2.2)*np.minimum(1,(n-np.arange(n))/(1.1*SR))
put('tbell',tbell(),.8); put('thorn',thorn(),.85); put('train',train(),.95); put('siren',siren(),.8)
# ---- 第35版：計算で 作っていた 音を 本物の 録音に（楽器＝VSCO 2 CE・CC0、VS＝置き場）
from inst import Inst,one,hall,wet
mono=lambda x:x.mean(1); og=lambda n:rd('opengameart/'+n); fs_=lambda n:rd('freesound/'+n)
def fade(x,a=.004,b=.1): n=int(a*SR); m=min(len(x)//2,int(b*SR)); x=x.copy(); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m)**1.5; return x
for i in range(3):   # 撃たれた：体に 当たる 低い 衝撃と 布・装具
    h=norm(rd(f'impact-sounds/impactPunch_heavy_{i:03d}')); q=norm(rd(f'impact-sounds/impactSoft_heavy_{i:03d}')); put('hurt',lo(layer(.34,(h,0,1.,.72),(q,.004,.9,.8),(swp(.3,105,46,18,13),0,.9,1),(cloth(.18,.25),.02,1,1)),2600),.95)
wh=og('whoosh-3')
for i in range(5): a=int(i*len(wh)/4.55); put('swing',lo(fade(norm(rate(wh[a:a+int(.62*SR)],1.75)),.05,.14),3800),.8)   # 振りぬく 風
for i in range(3):   # 滑りこみ：靴と 布が 床を こする
    d=np.zeros(int(.8*SR)); t=np.arange(len(d))/SR; g=norm(rd(f'impact-sounds/footstep_concrete_{i:03d}')); w=nz(len(d)); gr=np.abs(lo(nz(len(d)),70)); gr/=gr.max(); add(d,norm(bp(w,350,2600)*(.25+gr))*np.minimum(1,t*28)*np.exp(-t*3.4),0,.7); add(d,g,0,.8); add(d,norm(rate(g,.8)),.05,.5); add(d,norm(rd(f'rpg-audio/cloth{i+1}'))[:int(.6*SR)],.02,.6); add(d,swp(.2,95,50,20,16),0,.5); put('slide',lo(fade(d,.002,.2),4200),.85)
b3=og('breath-3')   # 芝居がかった 声の 録音は 使わない
for x in(b3[:int(1.15*SR)],b3[int(1.35*SR):int(2.4*SR)]): put('breath',lo(fade(norm(x),.03,.3),4200),.7)
# 耳鳴り：高い 1つの音は 使わない。こもった 圧の「ゴー」と 息の ような 音だけ
n=int(3.2*SR); t=np.arange(n)/SR; put('ring',fade(norm(bp(nz(n),1500,2300,1))*np.exp(-t*1.5)*.5+norm(lo(nz(n),260))*np.exp(-t*1.1)*.9,.03,.8),.8)
x=og('hiss-1'); put('smk',fade(np.concatenate([norm(rate(shots[1][0],.5))[:int(.05*SR)]*.6,norm(lo(x,5200))[:int(1.6*SR)]]),.001,.7),.85)
sp3=og('splash-3')
for x in(og('splash-2')[:int(.5*SR)],sp3[int(.55*SR):int(1.1*SR)],sp3[int(1.25*SR):int(1.85*SR)],og('splash-1')[:int(.45*SR)]): put('wade',lo(fade(norm(x),.004,.25),4200),.85)
w_=norm(og('water_flow-3')); w_=np.resize(w_,int(7*SR)); t=np.arange(len(w_))/SR; put('gush',lo(w_*np.minimum(1,t*1.4)*np.minimum(1,(7-t)/2.6)+norm(lo(nz(len(w_)),300))*.3*np.minimum(1,t)*np.minimum(1,(7-t)/2.6),4200),.85)
def mort_():   # 迫撃砲を 撃ち出す音 3つ：遠くの「ドッ」と 山びこ
    d=np.zeros(int(2.4*SR)); s=lo(rate(shots[3][0],.42),900); [add(d,norm(s)*(1-.08*k),.42*k) or add(d,lo(norm(s),380)*.4,.42*k+.19) for k in range(3)]; return fade(np.tanh(norm(d)*1.6),.001,.6)
put('mort',mort_(),.95)
def whis_():   # 落ちてくる：風を 切る 音が 太く 近づく（笛の ような 高い音は 使わない）
    n=int(1.15*SR); t=np.linspace(0,1,n); w=nz(n); y=np.zeros(n); E=[(1500,2200),(1000,1500),(600,1000),(260,600)]
    for j,(a,b) in enumerate(E): y+=norm(bp(w,a,b))*np.exp(-((t-.3-.2*j)/.22)**2)*(.5+.25*j)
    return fade(y*t**1.6*(1+.3*np.sin(t*t*60)),.02,.03)
put('whis',whis_(),.9)
# 知らせの 音：弦・ホルン・太鼓。曲と 同じ ニ短調の 音だけ
IR=hall(1.8,3.4); HN=Inst('Brass/F Horn/sus','_v[23]_',50,800); TBs=Inst('Brass/Tenor Trombone/sus','_v[23]_',50,600); TUs=Inst('Brass/Tuba/sus','_v[23]_',30,300); VCp=Inst('Strings/Cello Section/spic','_v2_',60,700); CBp=Inst('Strings/Solo Contrabass/Spic','_v3_',30,300)
GI='VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav'; dr=one(GI,2.2,.578); bdr=one('VSCO 1 Percussion/drums/bass/bdrum_ff_1.wav',2.6)
def mix(L,*p):
    d=np.zeros((int(L*SR),2))
    for x,t,g in p: i=int(t*SR); m=min(len(x),len(d)-i); d[i:i+m]+=x[:m]*g
    return fade(mono(wet(d,IR,.35))[:len(d)],.002,L*.3)
put('horn',mix(4.4,(TUs.note(38,2.8,.9),0,.7),(TBs.note(45,2.7,.9),.02,.5),(TBs.note(50,2.7,.9),.03,.5),(HN.note(57,2.6,1.),.05,.35),(dr,0,.9),(bdr,0,.6)),.95)   # はじまりと おわり：低い 金管と 大太鼓
put('cap',mix(1.5,(VCp.note(50,.3),0,.7),(HN.note(50,.16,.12),0,.35),(VCp.note(57,.4),.14,.8),(HN.note(57,.5,.4),.14,.5),(dr,.14,.35)),.9)   # 取った：レ→ラ
put('lost',mix(1.6,(VCp.note(53,.3),0,.7),(CBp.note(41,.3),0,.5),(VCp.note(46,.5),.17,.8),(CBp.note(34,.6),.17,.7),(HN.note(46,.5,.45),.17,.3)),.9)   # 取られた：ファ→低い シ♭
for r in(1.,1.08): put('tag',dull(layer(.5,(norm(rd('opengameart/chain-4')[:int(.35*SR)]),0,.8,.9*r),(norm(clk[1]),.0,.7,.9*r),(norm(rd('impact-sounds/impactMetal_light_002')),.05,.3,.9*r)),5200,.4),.8)
put('keyp',layer(.14,(norm(clk[0]),0,1.,1.1),(norm(clk[1]),.028,.6,1.25)),.8)
def bell_():   # 鐘ヶ坂の 鐘：どらと 青銅の 低い ひびき
    g=mono(one('VSCO 1 Percussion/varMetal/Gong/gong_hit_mf.wav',5.5,.62)); d=np.zeros(int(5.5*SR)); add(d,norm(lo(g,1500)),0,.7); add(d,norm(mono(one('VSCO 1 Percussion/drums/bass/bdrum_f_1.wav',2.6))),0,.4); return fade(d,.002,2.)
put('bell',bell_(),.9)
put('heart',lo(fade(norm(rate(og('heartbeat-1'),.95)),.01,.1),300),.9)
# ---- まとめる：先頭に「合図の 1つぶ」。mp3 の ずれを ここで 測る
# ---- 第42版の 銃：三連銃 br・二連銃 db・回転式 rv（前の音の 乱数を ずらさないように ここで 作る）
G2={'br':dict(src=(3,2),r2=.98,n=6,L=.50,r=.93,cr=.95,bd=.85,bk=17,s0=180,s1=62,sd=19,sb=.75,nd=28,nf=5000,ng=.20,dr=2.6,dk=9,me=[('b',.026,.18,1.15),('m',.052,.16,.8)],T=[-7,-4.6,-4.8,-9.4,-15.5,-25]),
    'db':dict(src=(4,3),r2=.62,n=4,L=1.15,r=.54,cr=.6,bd=1.55,bk=7,s0=105,s1=36,sd=7.5,sb=1.6,nd=9.5,nf=2900,ng=.70,dr=3.8,dk=4,me=[],T=[-2.4,-3.4,-7.4,-14.5,-21,-30]),
    'rv':dict(src=(4,2),r2=.80,n=5,L=.80,r=.74,cr=1.25,bd=1.15,bk=12,s0=180,s1=52,sd=14,sb=1.05,nd=19,nf=5200,ng=.34,dr=3.0,dk=6.5,me=[],T=[-5,-4,-5.4,-9.4,-15,-25])}
for k,o in G2.items():
    for i in range(o['n']): put(k,gun(k,i,o),.97)
for k,(L,src,r,lp,dc,hv) in {'br':(1.3,3,.82,1550,4.4,.45),'db':(1.9,3,.47,850,2.9,1.2),'rv':(1.6,4,.66,1600,3.4,.7)}.items():
    for i in range(2):
        n=int(L*SR); t=np.arange(n)/SR; d=np.zeros(n); sh=shots[src][i%3]
        for j in range(11): a=.045+.021*j*j*R.uniform(.8,1.2)*L**.7; add(d,lo(rate(sh,r*R.uniform(.88,1.1)),max(320,lp*np.exp(-a*1.5))),a,.8*np.exp(-a*dc*.7)*R.uniform(.55,1.2))
        w=nz(n); add(d,(norm(lo(w,lp*.6))*.5+norm(lo(w,240))*hv)*np.exp(-t*dc)*np.minimum(1,t*16),0,.42)
        d=d-.5*lo(d,70); put('t_'+k,detone(np.tanh(norm(d)*1.6),11,700)*np.minimum(1,(n-np.arange(n))/(L*.45*SR))**1.5,.9)
def lou(x): y=hi(x,90,1); y=y+.6*hi(y,1600,1); w=int(.05*SR); c=np.cumsum(np.r_[0,np.pad(y,(0,w))**2]); return np.sqrt((c[w:]-c[:-w]).max()/w)
def even(C):   # 同じ音の ちがう 録り方どうしを 同じ 大きさに（近い・遠いが 聞き分けられるように）
    for L in C.values():
        v=np.array([lou(x) for x in L]); t=np.exp(np.log(v).mean()); L[:]=[x*t/q for x,q in zip(L,v)]; p=max(np.abs(x).max() for x in L)
        if p>.98: L[:]=[x*.98/p for x in L]
even(C)
def pack(C,name,br,sr=SR):
    X=[np.zeros(int(.10*SR))]; X[0][int(.05*SR)]=.98; X[0][int(.05*SR)+1]=-.98; t=.10; J={}
    for n,L in C.items():
        for x in L: J.setdefault(n,[]).append([round(t,5),round(len(x)/SR,5)]); g=np.zeros(int(.03*SR)+1); X+=[x,g]; t+=(len(x)+len(g))/SR
    X=np.concatenate(X); p=f'{OUT}/s/{name}.mp3'; os.makedirs(f'{OUT}/s',exist_ok=True); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar',str(sr),'-c:a','libmp3lame','-b:a',br,'-map_metadata','-1',p],input=X.astype('<f4').tobytes(),check=True); print(name,round(t,1),'秒',os.path.getsize(p)//1024,'KB'); return J
J=pack(C,'fx','160k')
# ---- まわりの音（輪に できるよう はしを 重ねる）
A={}
def loop(x,f=.8): n=int(f*SR); y=x[:-n].copy(); w=np.linspace(0,1,n); y[:n]=x[:n]*np.sqrt(w)+x[-n:]*np.sqrt(1-w); return y
def bed(fs,L,g=None):
    d=np.zeros(int(L*SR)); t=0; i=0
    while t<L-.5:
        x=norm(rd(fs[i%len(fs)])); n=len(x); f=int(min(.9*SR,n*.3)); x[:f]*=np.sin(np.linspace(0,np.pi/2,f)); x[-f:]*=np.cos(np.linspace(0,np.pi/2,f)); add(d,x,t); t+=(n-f)/SR; i+=1
    return d
A['sea']=[norm(loop(lo(bed([f'opengameart/ocean_wave-{i}' for i in(1,4,3,2)],17),5200)),.7)]
A['wind']=[norm(loop(rd('opengameart/wind-4')[:int(15*SR)]),.7)]
A['hum']=[norm(loop(lo(rd('freesound/generator-1'),900)),.6)]
A['town']=[norm(loop(lo(rd('freesound/traffic-2')[:int(13*SR)],700)),.5)]
A['gull']=[norm(cut(hi(rd(f'opengameart/seagull-{i}'),700),0,3.8,.01,.1),.8) for i in(1,2,3,4,5)]
A['creak']=[norm(lo(detone(rate(cut(rd(f'freesound/gate-{i}'),0,3.2,.02,.4),.6),8,700),2600),.7) for i in(1,2,4)]
A['clang']=[norm(rate(rd(f'opengameart/clang-{i}'),.55),.7) for i in(1,2,3)]
A['drip']=[]
for i in(1,2,3):
    x=rd(f'freesound/drip-{i}')
    for a in ons(x,.4,.3)[:2]: A['drip'].append(norm(cut(x,a-.004,a+.5,.001,.2),.8))
A['chain']=[norm(rd('opengameart/chain-1'),.6),norm(rd('opengameart/chain-3'),.6)]
B=pack(A,'amb','80k',32000)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/sfx.js'),'w').write('// sound/make.py が 書き出す（手で 直さない）：[始まり秒,長さ秒]\nexport const SFX='+json.dumps(J,separators=(',',':'))+';\nexport const AMB='+json.dumps(B,separators=(',',':'))+';\n')
np.savez('/tmp/claude-0/s/475162083764/scratchpad/snd/c.npz',**{f'{k}_{i}':x for k,L in C.items() for i,x in enumerate(L)})
