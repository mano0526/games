# 音を 作る：本物の録音（CC0。npm の game-sound-effects 0.2.6）を 芯に、低音・機関部・遠鳴りを 重ねて 1本の mp3 に まとめる
# 使い方：SFX=…/package/public/sounds python make.py 出力先(teccho)   → s/fx.mp3・s/amb.mp3・src の sfx.js
import os,sys,subprocess,json,numpy as np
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
def gun(sh,o):
    L=o['L']; n=int(L*SR); t=np.arange(n)/SR; d=np.zeros(n); r=o['r']*R.uniform(.97,1.03); s=rate(sh,r)
    e=np.exp(-np.arange(len(s))/SR*o.get('dk',7)); s=s*e
    add(d,hi(s,2200)*np.exp(-np.arange(len(s))/SR*60),0,o['cr'])              # はじける音
    add(d,s,0,1.0)                                                              # 本体
    b=lo(rate(sh,r*.62),900); add(d,norm(b)*np.exp(-np.arange(len(b))/SR*16),.0015,o['bd'])  # 太さ
    add(d,swp(L,o['s0'],o['s1'],26,o['sd']),.001,o['sb'])                       # 腹に くる 低音
    w=nz(n)*np.exp(-t*o['nd'])*np.minimum(1,t*2500); add(d,lo(hi(w,180),o['nf']),0,o['ng'])   # ガスの 噴き出し
    m=clk[int(R.integers(2))]; add(d,hi(rate(m,o.get('mr',.9)*R.uniform(.94,1.06)),700),o.get('mt',.034)+R.uniform(-.003,.003),o['mc'])   # 機関部
    d=norm(d)*1.25; d=d-.62*lo(d,150)+.55*bp(d,500,2600,1)+o.get('air',.5)*hi(d,3000,1); d=np.tanh(norm(d)*o['dr']); d=d-lo(d,32); d*=np.minimum(1,(n-np.arange(n))/(.12*SR)); return d
G={ 'ar':dict(src=2,n=6,L=.50,r=.86,cr=.9,bd=.85,s0=150,s1=52,sd=20,sb=.75,nd=30,nf=6500,ng=.20,mc=.22,dr=1.9,dk=8),
    'sm':dict(src=1,n=4,L=.34,r=1.10,cr=.8,bd=.6,s0=190,s1=80,sd=32,sb=.5,nd=48,nf=8000,ng=.16,mc=.30,dr=1.7,dk=14,mt=.026),
    'mg':dict(src=2,n=6,L=.62,r=.70,cr=.8,bd=1.05,s0=130,s1=42,sd=15,sb=.95,nd=24,nf=5200,ng=.24,mc=.34,dr=2.2,dk=7,mt=.04,mr=.7),
    'pi':dict(src=4,n=5,L=.42,r=1.02,cr=1.,bd=.65,s0=210,s1=74,sd=26,sb=.6,nd=40,nf=9000,ng=.16,mc=.26,dr=1.7,dk=10,mt=.03),
    'dm':dict(src=3,n=3,L=.95,r=.88,cr=1.3,bd=.95,s0=150,s1=44,sd=13,sb=.9,nd=20,nf=7000,ng=.26,mc=.20,dr=2.1,dk=5),
    'sg':dict(src=3,n=3,L=1.0,r=.62,cr=.7,bd=1.25,s0=125,s1=38,sd=11,sb=1.25,nd=16,nf=4200,ng=.38,mc=.06,dr=2.4,dk=5.5),
    'sn':dict(src=3,n=3,L=1.5,r=.72,cr=1.5,bd=1.15,s0=140,s1=34,sd=8,sb=1.2,nd=11,nf=6000,ng=.34,mc=.05,dr=2.4,dk=3.6)}
for k,o in G.items():
    S=shots[o['src']]
    for i in range(o['n']): put(k,gun(S[i%len(S)],o),.97)
# 減音器：高い所を けずり、息の ぬける音と 機関部を 前に
for i in range(4):
    s=rate(shots[1][i%len(shots[1])],.95); n=int(.36*SR); d=np.zeros(n); t=np.arange(n)/SR; add(d,lo(s*np.exp(-np.arange(len(s))/SR*22),1500),0,.9); add(d,lo(hi(nz(n)*np.exp(-t*34)*np.minimum(1,t*900),500),3800),0,.24); add(d,clk[i%2],.012,.5); add(d,rate(clk[1],.8),.045,.32); add(d,swp(.36,120,60,30,30),0,.35); put('smq',np.tanh(d*1.4)*np.minimum(1,(n-np.arange(n))/(.1*SR)),.9)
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
# 薬莢
for f in(1,2,3):
    x=hi(rd(f'freesound/casing-{f}'),1200); o=ons(x,.3,.15)
    for a in o[:2]: put('case',cut(x,a-.001,a+.32,.0003,.12),.8)
pl=rd('opengameart/plastic-1'); 
for r in(.8,.95): put('caseg',layer(.30,(norm(seg(pl,.12)),0,1,r),(norm(seg(pl,.12)),.10,.35,r*1.2)),.8)
# ---- 足音：かかと → つま先、装具の すれる音
def step(f,r,lowg,rg,L=.30):
    s=rate(norm(f),r); n=int(L*SR); d=np.zeros(n); s=norm(s-.75*lo(s,260)+1.6*hi(s,900,1)); add(d,s,0,1.); z=nz(int(.05*SR))*np.exp(-np.arange(int(.05*SR))/SR*70); add(d,norm(bp(z,900,5200)),.0,.20); q=rate(norm(f),r*1.25); add(d,norm(q-.8*lo(q,300)+1.8*hi(q,1000,1)),.052*R.uniform(.85,1.2),.40); add(d,swp(.10,115,66,28,42),.001,lowg*.45); add(d,cloth(.16,1.),.03,rg); g=hi(clk[int(R.integers(2))],2500); add(d,norm(g),R.uniform(.03,.09),.03+.03*R.random()); return d*np.minimum(1,(n-np.arange(n))/(.08*SR))
K=lambda n:[rd(f'impact-sounds/{n}_{i:03d}') for i in range(5)]
for x in K('footstep_concrete'): put('step',step(x,.86,.75,.05),.85); put('step',step(x,.78*R.uniform(.96,1.04),.9,.05),.85)
for x in K('footstep_wood'): put('stepw',step(x,.8,.7,.05,.34),.85)
for i,x in enumerate(K('footstep_concrete')):   # 金網・鉄板：薄い板の 鳴り
    m=rd(f'impact-sounds/impactMetal_light_{i:03d}'); d=step(x,.9,.35,.05,.42); add(d,norm(rate(m,.62))*np.exp(-np.arange(int(len(m)/.62)-1)[:len(rate(m,.62))]/SR*9),0,.75); add(d,norm(hi(rate(m,1.1),1500)),.055,.18); put('stepm',d,.85)
for x in K('footstep_snow'): put('stepg',step(x,.92,.55,.05,.34),.85)   # 砂利・砂：つぶの こすれ
for x in K('footstep_grass')[:4]: put('jump',norm(x)+0*x if 0 else layer(.26,(cloth(.22,.7),0,1,1),(norm(x),.01,.4,.8)),.7)
for x in K('footstep_concrete')[:3]: put('land',layer(.42,(norm(x),0,1.,.62),(norm(x),.02,.6,.8),(swp(.2,120,48,20,18),0,1.1,1),(cloth(.25,.4),.03,1,1)),.95)
# ---- 着弾
for i in range(5):
    m=rd(f'impact-sounds/impactMetal_medium_{i:03d}'); h=rd(f'impact-sounds/impactMetal_light_{i:03d}'); d=np.zeros(int(.55*SR)); t=np.arange(len(d))/SR; add(d,norm(rate(m,1.25)),0,.8); add(d,norm(rate(h,1.5)),.001,.55); add(d,hi(nz(int(.02*SR))*np.exp(-np.arange(int(.02*SR))/SR*240),2500),0,.35)
    if i>2: f=np.linspace(1,.55,len(d))*R.uniform(3100,4300); add(d,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8)*np.minimum(1,t*60)*(1+.5*np.sin(t*190)),.012,.16)   # とび弾
    put('imetal',d*np.minimum(1,(len(d)-np.arange(len(d)))/(.2*SR)))
    w=rd(f'impact-sounds/impactWood_medium_{i:03d}'); put('iwood',layer(.30,(norm(w),0,1,1.05),(hi(nz(900),1800)*np.exp(-np.arange(900)/90),0,.18,1)))
    c=K('footstep_concrete')[i]; n=int(.42*SR); t=np.arange(n)/SR; d=np.zeros(n); add(d,hi(nz(n)*np.exp(-t*170),900),0,.5); add(d,norm(rate(c,1.5)),0,.8); q=np.zeros(n)
    for a in R.uniform(.03,.34,16): k=int(a*SR); m2=min(260,n-k); q[k:k+m2]+=nz(m2)*np.exp(-np.arange(m2)/R.uniform(15,50))*R.uniform(.1,.7)*np.exp(-a*5)   # こぼれる 粒
    add(d,bp(q,1500,7000),0,.28); put('istone',d)
sq=[rd(f'opengameart/squish-{i}') for i in(1,2)]
for i,r in enumerate((1.,.88,1.1)):
    p=rd(f'impact-sounds/impactSoft_medium_{i:03d}'); put('iflesh',layer(.26,(norm(p),0,1,r),(norm(seg(sq[i%2],.12)),.006,.3,1.2),(hi(nz(500),2000)*np.exp(-np.arange(500)/60),0,.2,1)))
    put('smack',layer(.40,(norm(rd(f'impact-sounds/impactPunch_heavy_{i:03d}')),0,1,.92*r),(norm(clk[1]),.004,.22,.6),(swp(.2,130,50,24,20),0,.7,1)))
for i in range(4): put('clink',layer(.40,(norm(rd(f'impact-sounds/impactMetal_light_{i:03d}')),0,1,.82),(norm(rd(f'impact-sounds/impactTin_medium_{i:03d}')),.002,.4,1.)),.8)
for i in range(3): put('glass',layer(1.0,(norm(rd(f'impact-sounds/impactGlass_heavy_{i:03d}')),0,1,.95),(norm(rd(f'impact-sounds/impactGlass_medium_{i:03d}')),.07,.5,1.2),(norm(rd(f'impact-sounds/impactGlass_light_{i:03d}')),.19,.35,1.35),(norm(rd(f'impact-sounds/impactGlass_light_{i+1:03d}')),.33,.2,1.6)))
for i in range(3): put('smash',layer(.8,(norm(rd(f'impact-sounds/impactPlank_medium_{i:03d}')),0,1,.8),(norm(rd(f'impact-sounds/impactWood_heavy_{i:03d}')),.02,.8,.85),(norm(rd(f'impact-sounds/impactWood_light_{i:03d}')),.16,.4,1.1),(norm(rd(f'impact-sounds/impactWood_light_{i+1:03d}')),.28,.25,.95)))
for i in range(2): put('gundrop',layer(.75,(norm(rd(f'impact-sounds/impactMetal_medium_{i:03d}')),0,.7,.6),(norm(rd(f'impact-sounds/impactPlate_heavy_{i:03d}')),.004,.5,.8),(norm(clk[1]),.12,.8,.7),(norm(rd(f'impact-sounds/impactMetal_light_{i:03d}')),.20,.35,.7)))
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
put('hitm',layer(.10,(norm(clk[0]),0,.8,1.5),(norm(rd('impact-sounds/impactSoft_medium_003')),0,.5,1.3)),.9)
put('hith',layer(.28,(norm(clk[1]),0,.8,1.4),(norm(hi(rd('impact-sounds/impactMetal_light_002'),1500)),.004,.55,1.7)),.9)
put('ui',layer(.08,(norm(clk[0]),0,1,.8)),.7); put('ui2',layer(.18,(norm(clk[0]),0,.6,.7),(norm(clk[1]),.05,1,.85)),.8)

# ---- まとめる：先頭に「合図の 1つぶ」。mp3 の ずれを ここで 測る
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
A['creak']=[norm(rate(cut(rd(f'freesound/gate-{i}'),0,3.2,.02,.4),.6),.7) for i in(1,2,4)]
A['clang']=[norm(rate(rd(f'opengameart/clang-{i}'),.55),.7) for i in(1,2,3)]
A['drip']=[]
for i in(1,2,3):
    x=rd(f'freesound/drip-{i}')
    for a in ons(x,.4,.3)[:2]: A['drip'].append(norm(cut(x,a-.004,a+.5,.001,.2),.8))
A['chain']=[norm(rd('opengameart/chain-1'),.6),norm(rd('opengameart/chain-3'),.6)]
B=pack(A,'amb','80k',32000)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../web/sfx.js'),'w').write('// sound/make.py が 書き出す（手で 直さない）：[始まり秒,長さ秒]\nexport const SFX='+json.dumps(J,separators=(',',':'))+';\nexport const AMB='+json.dumps(B,separators=(',',':'))+';\n')
np.savez('/tmp/claude-0/s/475162083764/scratchpad/snd/c.npz',**{f'{k}_{i}':x for k,L in C.items() for i,x in enumerate(L)})
