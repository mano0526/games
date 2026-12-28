# 効果音：札・チップ・サイコロは 本物の 録音（Kenney Casino Audio、CC0。npm の game-sound-effects 0.2.6 の public/sounds）、丼の 余韻・鈴などは 計算で 足す
# SFX=public/sounds の場所 DST=出力先   python3 sfx.py   → fx.bin（mp3の 束）と fx.json（名前→[[始まり,長さ,頭の むだ秒]…]）
import numpy as np,os,json,subprocess,soundfile as sf,glob
from scipy.signal import butter,sosfilt
X=os.environ['SFX'];D=os.environ['DST'];SR=44100;rng=np.random.default_rng(7);O={}
def rd(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{X}/{p}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout;x=np.frombuffer(r,np.float32).copy();a=np.abs(x);i=int(np.argmax(a>a.max()*.04));x=x[max(0,i-60):];j=len(x)-int(np.argmax(a[::-1]>a.max()*.004));return x/np.abs(x).max()
def pit(x,r):n=int(len(x)/r);i=np.arange(n)*r;j=np.minimum(i.astype(int),len(x)-2);f=i-j;return x[j]*(1-f)+x[j+1]*f
def fl(x,t,lo,hi=None):return sosfilt(butter(2,lo if hi is None else [lo,hi],t,fs=SR,output='sos'),x)
def mix(*L):
    n=max(int(t*SR)+len(x) for x,g,t in L);y=np.zeros(n)
    for x,g,t in L:i=int(t*SR);y[i:i+len(x)]+=x*g
    return y
def modes(F,A,T,n,ph=1):t=np.arange(int(n*SR))/SR;return sum(a*np.sin(2*np.pi*f*t+rng.random()*ph)*np.exp(-t/d) for f,a,d in zip(F,A,T))
def add(k,x,pk=.8,fade=.02):
    x=np.asarray(x,float);x=x/np.abs(x).max()*pk;e=int(fade*SR);x[-e:]*=np.linspace(1,0,e);x[:24]*=np.linspace(0,1,24);O.setdefault(k,[]).append(x.astype(np.float32))
C='casino-audio/'
for i in range(1,9):add('card',fl(rd(f'{C}card-slide-{i}'),'high',160),.62)
for i in range(1,5):add('land',mix((rd(f'{C}card-place-{i}'),1,0)),.62);add('flip',mix((rd(f'{C}card-place-{i}'),.9,.035),(rd(f'{C}card-slide-{i}')[:int(.12*SR)],.5,0)),.66);add('slide',rd(f'{C}card-shove-{i}'),.6)
add('sweep',rd(C+'cards-pack-take-out-1'),.6);add('shuffle',rd(C+'card-shuffle'),.72);add('fan',rd(C+'card-fan-1'),.6);add('fan',rd(C+'card-fan-2'),.6)
add('tap',mix((fl(rd(C+'card-place-2'),'low',2600),1,0),(modes([170,340],[1,.4],[.03,.02],.12),.5,0)),.6)
for i in range(1,4):add('chip1',rd(f'{C}chip-lay-{i}'),.7)
for i in range(1,7):add('chip',rd(f'{C}chips-stack-{i}'),.74);add('riffle',rd(f'{C}chips-handle-{i}'),.6)
for i in range(1,5):add('chipL',mix((rd(f'{C}chips-collide-{i}'),1,0),(rd(f'{C}chips-stack-{i}'),.8,.05),(rd(f'{C}chips-handle-{i}'),.5,.12)),.82)
for i in range(1,4):add('grab',rd(f'{C}dice-grab-{(i-1)%2+1}'),.6);add('throw',fl(rd(f'{C}dice-grab-{(i-1)%2+1}')[:int(.18*SR)],'high',900),.4)
# 手の 中で ふる音：録音を 1つぶずつ 切り出す
sh=[rd(f'{C}dice-shake-{i}') for i in(1,2,3)]
for s in sh:
    e=np.convolve(np.abs(s),np.ones(200)/200,'same');k=0
    while k<6:
        i=int(np.argmax(e))
        if e[i]<.03:break
        g=s[max(0,i-500):i+2600].copy()
        if len(g)>1500:add('shake',g*np.exp(-np.arange(len(g))/SR*16),.55)
        e[max(0,i-3500):i+3500]=0;k+=1
# 陶器の 丼：皿の 録音の 当たりだけ ＋ 丼の 鳴り（口の 広い 器は 低めで 短く、ふちは 高く 長く）
for i in range(5):
    p=rd(f'impact-sounds/impactPlate_light_00{i}');d=.97+.02*i;b=modes([1830*d,1848*d,3420*d,5310*d,7480*d,9900],[1,.6,.62,.40,.22,.10],[.115,.09,.060,.036,.022,.012],.5);tk=fl(rng.normal(size=int(.012*SR))*np.exp(-np.arange(int(.012*SR))/SR*420),'high',2600)
    add('bowl',mix((fl(p[:int(.32*SR)],'high',700)*np.exp(-np.arange(min(len(p),int(.32*SR)))/SR*9),.55,0),(b,.55,0),(tk,.7,0)),.75)
    r=modes([2310*d,2331*d,4380*d,6720*d,9150*d],[1,.8,.7,.42,.2],[.42,.36,.20,.10,.05],1.3);add('rim',mix((fl(p[:int(.2*SR)],'high',1200),.4,0),(r,.62,0),(tk,.6,0)),.75,.1)
    dc=modes([3100*d,4700*d,7900*d],[1,.8,.5],[.010,.007,.004],.07);add('dice',mix((dc,1,0),(tk,.55,0)),.6)
for i in range(3):add('felt',fl(mix((rd(f'{C}dice-throw-{i+1}')[:int(.12*SR)],1,0)),'low',2400),.6)
# 決める音・えらぶ音：木の 札を 置く ような 短い音（電子音に しない）
def wood(f,d,g=1):return mix((modes([f,f*2.71,f*5.2],[1,.45,.2],[d,d*.5,d*.25],.25),g,0),(fl(rng.normal(size=500)*np.exp(-np.arange(500)/90),'band',1500,6000),.35,0))
add('ok',mix((wood(520,.040),1,0),(wood(780,.05),.8,.045)),.55);add('move',wood(640,.018),.34);add('back',mix((wood(560,.03),.8,0),(wood(400,.045),1,.045)),.5);add('no',mix((wood(210,.05),1,0),(wood(196,.06),1,.09)),.55)
bell=lambda f,g=1:modes([f,f*2.0,f*2.76,f*5.4],[1,.35,.42,.16],[1.1,.6,.35,.12],2.4)*g
add('turn',mix((bell(880),1,0),(bell(1318.5),.7,.10)),.5,.4);add('coin',mix(*[(bell(f)[:int(.8*SR)],.8,i*.055) for i,f in enumerate((1174.7,1568,2093))]),.5,.2);add('tick',wood(1300,.012),.4)
add('oh',mix((modes([98,147],[1,.5],[.5,.3],1.6),1,0),(bell(392),.4,.02),(bell(415.3),.35,.02)),.6,.4)
add('drum',mix(*[(modes([92,138],[1,.4],[.10,.06],.3),.35+.65*(i/14)**1.5,sum(.12*(1-k/20) for k in range(i))) for i in range(15)]),.6,.1)
for i in range(1,4):add('light',rd(f'{C}lighter-{i}') if os.path.exists(f'{X}/{C}lighter-{i}.mp3') else wood(900,.02),.4)
for i in range(5):add('glass',mix((rd(f'impact-sounds/impactGlass_light_00{i}'),1,0)),.4)
# 店の 空気：ひくい 換気の音と 遠い 氷・話し声らしい ゆらぎ（12秒で くり返す）
n=12*SR;w=rng.normal(size=n*2);a=fl(w,'low',220)*1.0;v=fl(rng.normal(size=n*2),'band',260,900);e=np.convolve(rng.random(n*2//2205+2),np.ones(3)/3,'same')**3;v*=np.interp(np.arange(n*2),np.arange(len(e))*2205,e)*.55;y=a+v;f=SR;y0=y[:n+f];z=y0[:n].copy();z[:f]=z[:f]*np.sqrt(np.linspace(0,1,f))+y0[n:n+f]*np.sqrt(np.linspace(1,0,f));add('room',z,.5,.0005)
# 麻雀の 牌：ポーカーチップと サイコロの 録音の 当たりだけ ＋ 樹脂の 牌の 短い 鳴り ＋ 卓の 低い 音
rng=np.random.default_rng(41)
def pai(d=1,low=.5,hi=1):
    c=rd(f'{C}chip-lay-{1+rng.integers(3)}')[:int(.05*SR)];c=c*np.exp(-np.arange(len(c))/SR*70);r=modes([2150*d,3380*d,5240*d,7900*d],[1,.75,.42,.2],[.011,.008,.005,.003],.08);b=modes([196,342],[1,.5],[.028,.016],.14);n=fl(rng.normal(size=260)*np.exp(-np.arange(260)/60),'high',1800);return mix((c,.8,0),(r,.55*hi,0),(b,low,0),(n,.35,0))
for i in range(6):add('tile',pai(.94+.03*i,.18,.8),.5);add('mjcut',mix((pai(.90+.03*i,.75),1,0),(pai(1.05+.02*i,.2),.35,.021+.004*(i%3))),.72)
for i in range(3):add('mjriichi',mix((pai(.86+.03*i,1.3),1,0),(pai(1.1,.3),.5,.030),(pai(1.22,.2),.25,.052)),.85);add('tiles',mix(*[(pai(.86+.3*rng.random(),.15),.35+.5*rng.random(),.014*k+.008*rng.random()) for k in range(13)]),.6)
add('mjwin',mix((pai(.8,1.8),1,0),*[(pai(.9+.3*rng.random(),.3),.6*rng.random()+.2,.012+.013*k) for k in range(12)]),.88);add('mjwall',mix(*[(pai(.8+.35*rng.random(),.4),(.3+.6*rng.random())*np.sin((k+1)/60*np.pi)**.6,.008*k+.006*rng.random()) for k in range(58)],(modes([84,131],[1,.4],[.16,.1],.6),.8,.40)),.72,.05)
# ---- 競馬・ダーツ・スロット・色札（2026-12-28）。録音は VSCO 2 CE（CC0、VS=置き場）と 同じ CC0 の 束。前の音の 乱数を ずらさない ように 後ろに 足す
rng=np.random.default_rng(77);V=os.environ['VS'];G='opengameart/';I='impact-sounds/'
def rv(p):
    x,s=sf.read(f'{V}/{p}.wav',dtype='float32',always_2d=True);x=x.mean(1);x=pit(x,s/SR);a=np.abs(x);x=x[max(0,int(np.argmax(a>a.max()*.05))-40):];return x/np.abs(x).max()
def cut(x,n,d=None):x=x[:int(n*SR)].copy();x*=np.exp(-np.arange(len(x))/SR*(d or 3/n));return x
def nz(n,d,*b):return fl(rng.normal(size=int(n*SR))*np.exp(-np.arange(int(n*SR))/SR*d),*b)
# ひづめ：木の馬場を 打つ 小さな 木の 音。3つで 1歩（パカラッ）
def hoof(f,g=1):return mix((modes([f,f*1.93,f*3.2],[1,.5,.22],[.024,.013,.006],.16),g,0),(cut(fl(rv('Percussion/LogDrumHi_MedM_v1_rr1_Sum'),'high',300),.05),.35*g,0),(nz(.03,240,'band',1400,5200),.5*g,0))
for i in range(6):f=560*2**(i/9);add('hoof',mix((hoof(f*1.06),.55,0),(hoof(f*.94),.75,.078+.004*(i%3)),(hoof(f*.80),1,.150+.006*(i%2))),.62)
# ぜんまいの つめ・ゲート
rt=rv('Percussion/Ratchet1-Slow_v1_rr1_Sum');e=np.abs(rt[:3*SR]);ks=[];q=e.copy()
while len(ks)<8:
    i=int(np.argmax(q));ks.append(i);q[max(0,i-4000):i+4000]=0
for i in ks:add('gear',fl(cut(rt[max(0,i-60):i+2600],.05),'band',900,6500),.4)
sp=rd(G+'spring-3');add('gate',mix((cut(rd(G+'lever-1'),.2,14),1,0),(cut(rd(I+'impactWood_medium_001'),.25,12),.9,.012),(cut(sp,.3,9),.4,.02),(cut(rd(I+'impactMetal_light_002'),.3,14),.35,.03)),.8)
# 出走の ラッパ（自作の 節。ト長の 3つ割り）
def tp(n,L,g):
    x=TP[n];m=min(len(x),int(L*SR));y=x[:m].copy();e=min(m,int(.05*SR));y[-e:]*=np.linspace(1,0,e);return y*g
TP={}
for n in('G4','C5','D5','E5','G5'):
    M={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};mid=lambda s:M[s[0]]+('#' in s)+12*int(s[-1])
    L=[(abs(mid(a[1])-mid(n)),mid(n)-mid(a[1]),f) for f in glob.glob(V+'/Brass/Trumpet/sus/*.wav') for a in[__import__('re').search(r'_([A-G]#?\d)_',f)] if a]
    d,k,f=min(L,key=lambda q:(q[0],q[2]));TP[n]=pit(rv(f[len(V)+1:-4]),2**(k/12))
N=[('G4',0,.13),('C5',.14,.13),('E5',.28,.13),('G5',.42,.36),('E5',.80,.13),('G5',.94,.13),('C5',1.08,.13),('D5',1.22,.16),('G5',1.42,.85)]
add('horn',fl(mix(*[(tp(n,L,1),.8,t) for n,t,L in N],*[(tp('C5' if n in('E5','G5') else 'G4',L,1),.35,t) for n,t,L in N]),'high',220),.72,.12)
# 鐘：あと半周（早い 4つ）・ゴール（1つ 長く）
kb=lambda f:mix((modes([f,f*1.506,f*2.01,f*2.74,f*4.07],[1,.7,.55,.35,.2],[.62,.40,.28,.15,.07],1.6),1,0),(cut(fl(rv('Percussion/BrakeDrum1_Hammer_v1_Sum'),'high',1500),.12),.4,0))
add('kbell',mix(*[(cut(kb(1046),1.0,3),.6+.13*i,.19*i) for i in range(4)]),.62,.2);add('goal',mix((kb(1318),1,0),(cut(kb(659),1.4,2),.5,.01)),.68,.3)
add('snap',mix((cut(rd(G+'camera-2')[int(.2*SR):],.18,10),1,0),(wood(1500,.01),.4,0)),.5)
# 手を たたく 数人（部屋は 2〜6人なので、大観衆に しない）
cl_=[rd(G+f'clap-{i}') for i in(1,2)]
for q in range(3):
    L=[]
    for w in range(4):
        t=.04*rng.random();dt=.17+.05*rng.random();r=.82+.36*rng.random();a=.4+.5*rng.random()
        while t<1.7:L.append((fl(pit(cl_[w%2],r*(.97+.06*rng.random())),'band',500,7000),a*(1-.75*(t/1.7)**2),t));t+=dt*(.93+.14*rng.random())
    add('claps',mix(*L),.6,.25)
# ダーツ：風を 切る・麻の 盤に 刺さる・針金・床に 落ちる・抜く・黒板
for i in range(4):
    n=int((.15+.02*i)*SR);t=np.arange(n)/n;w=rng.normal(size=n);y=sum(fl(w,'band',f*(1+.12*i),f*(1.6+.12*i))*g for f,g in((900,.6),(1800,1),(3400,.5)));add('dthrow',y*np.sin(np.pi*t**.55)**2.2,.42,.03)
for i in range(6):
    s_=cut(fl(rd(I+f'impactSoft_medium_00{i%5}'),'low',1500),.12,26);p=cut(rd(I+f'impactPlank_medium_00{i%5}'),.10,30);d=.93+.03*i
    add('dhit',mix((s_,1,0),(p,.42,.001),(modes([210*d,430*d],[1,.8],[.022,.016],.16),.42,0),(cut(fl(p,'band',500,2600),.08,34),.9,0),(nz(.03,190,'band',1600,6500),1.0,0)),.78)
for i in range(4):
    d=.94+.05*i;add('dwire',mix((modes([3120*d,4870*d,7350*d,10100*d],[1,.8,.5,.25],[.075,.050,.028,.014],.34),1,0),(cut(rd(I+f'impactMetal_light_00{i}'),.05,60),.6,0)),.42)
for i in range(3):
    m=rd(I+f'impactMetal_light_00{i+1}');w=rd(I+f'impactWood_light_00{i}');L=[];t=0;g=1
    for k in range(5):L+=[(cut(pit(w,1.1+.1*k),.10,30),.6*g,t),(cut(fl(pit(m,1.25+.13*k+.05*i),'high',1400),.14,24),.55*g,t+.002)];t+=.17*.68**k+.02*rng.random();g*=.55
    add('dfloor',mix(*L),.6)
for i in range(3):
    n=int(.055*SR);y=fl(rng.normal(size=n)*np.linspace(.2,1,n)**2,'band',900,3600);add('dpull',mix((y,.5,0),(modes([420+60*i,760],[1,.4],[.016,.01],.08),.8,.050),(nz(.015,300,'high',2500),.5,.050)),.45)
for i in range(4):
    L=[];t=0
    for k in range(2+i%2):n=int((.055+.04*rng.random())*SR);y=fl(rng.normal(size=n)*(.55+.45*np.sin(np.arange(n)/SR*2*np.pi*(150+60*rng.random()))),'band',1700,6200);y*=np.sin(np.pi*np.arange(n)/n)**.6;L+=[(y,.6,t),(wood(1150+100*k,.008),.5,t)];t+=n/SR+.035+.03*rng.random()
    add('chalk',mix(*L),.34)
# スロット：硬貨を 入れる・レバー・胴が まわる（1こま）・止まる・払い出し・鐘
sm=[fl(rd(f'{C}chip-lay-{i}'),'high',1500) for i in(1,2,3)]
def coin(f):return mix((modes([f,f*1.52,f*2.31,f*3.4],[1,.8,.5,.3],[.09,.07,.04,.02],.4),.7,0),(cut(sm[rng.integers(3)],.05,60),.7,0))
for i in range(4):add('sin',mix((coin(3300+170*i),.5,0),(cut(rd(I+f'impactMetal_light_00{i}'),.10,30),.5,.055),(coin(2700+120*i),.55,.115),(wood(430,.02),.6,.19)),.5)
ck=rv('Percussion/Ratchet1-Crank_v1_rr1_Sum');add('slever',mix((cut(rd(G+'lever-2'),.18,12),.9,0),*[(cut(fl(rt[max(0,j-40):j+1500],'band',900,7000),.03,80),.35+.05*k,.05+.032*k) for k,j in enumerate(ks[:7])],(cut(rd(G+'lever-1'),.2,14),1,.30),(cut(rd(I+'impactWood_heavy_001'),.25,14),.8,.30),(cut(sp,.28,11),.3,.32)),.8)
for i in range(4):add('sreel',mix((wood(700+90*i,.007),.8,0),(nz(.012,420,'band',1500,5200),.6,0)),.3)
for i in range(3):add('sstop',mix((cut(rd(I+f'impactWood_medium_00{i}'),.16,24),.9,0),(cut(rd(I+f'impactMetal_medium_00{i}'),.12,34),.45,.002),(modes([150,330],[1,.8],[.030,.020],.2),.42,0),(cut(rd(G+'lever-1'),.08,40),.8,.004),(cut(fl(rd(I+f'impactWood_medium_00{i+1}'),'band',500,3200),.09,34),.8,0)),.75)
for i in range(6):add('spay',mix((coin(2500+230*i),.7,0),(cut(rd(I+f'impactTin_medium_00{i%5}'),.14,26),.55,.004),(modes([610+30*i,1130],[1,.6],[.035,.02],.15),.35,.004)),.55)
gk={n:rv(f'Percussion/Glock/glock_medium_{n}') for n in('C5','G5','C6','G6')};gl=lambda s,L=.9:cut(pit(gk['C6'],2**(s/12)),L,3.2/L)
add('swin',mix(*[(gl(s-5),.8,.085*i) for i,s in enumerate((0,4,7,12))]),.5,.2);add('sbig',mix(*[(gl(s-5,1.3),.75,.105*i) for i,s in enumerate((0,4,7,12,7,12,16,19,16,19,24))],*[(cut(kb(784),1.0,3.4),.22,.21*i) for i in range(6)]),.68,.3)
add('sreach',mix(*[(cut(pit(rv('Percussion/Xylo/Xylo_Medium_C5_ff_01_far'),2**((k%2*3-5)/12)),.14,18),.35+.05*k,.075*k) for k in range(12)],(cut(rv('Percussion/susCymb1-cresc-Short_v1'),1.2,.1),.12,0)),.5,.2)
add('sbell',mix(*[(cut(modes([2050,3090,4350,6200],[1,.7,.5,.3],[.12,.09,.05,.03],.4),.3,9),.8,.052*k) for k in range(22)]),.5,.2)
# 色札：拍子木（あと一枚）・とばす・逆まわり・まとめ引き・黒札
hy=rv('Percussion/Claves1_Hit_v3_rr1_Sum');add('hyoshi',mix((cut(pit(hy,.62),.35,14),1,0),(cut(pit(hy,.60),.45,11),.95,.17)),.75)
add('iskip',mix((fl(rd(C+'card-fan-1')[:int(.12*SR)],'high',900),.5,0),(cut(rd(G+'slap-1'),.12,24),.7,.05),(wood(300,.03),.6,.055)),.62)
wh=lambda up,n=.30:(lambda t,w:sum(fl(w,'band',f,f*1.5)*np.exp(-((t-(c if up else 1-c))/.20)**2) for f,c in((500,.2),(900,.4),(1600,.6),(2600,.8))))(np.linspace(0,1,int(n*SR)),rng.normal(size=int(n*SR)))
add('irev',mix((wh(1),.55,0),(wh(0),.55,.22),(rd(C+'card-slide-3'),.4,.05),(rd(C+'card-slide-5'),.4,.26)),.5)
add('idraw',mix((modes([82,123],[1,.5],[.16,.09],.6),1,0),(cut(rd(I+'impactSoft_heavy_001'),.2,16),.6,0),(rd(C+'card-shove-2'),.45,.03)),.72)
bt=rv('Percussion/BellTree_Stroke1_v1_Sum');add('iwild',mix((cut(bt[int(.55*SR):],1.3,2.6),.6,0),(gl(-5,1),.4,.05),(gl(2,1),.35,.12)),.5,.3)
# パチンコ：打つ ばね・くぎ・入り口・羽根・月に 当たる・玉が 出る・つづく・大当たり。どれも 短く、くり返しても 耳に さわらない 大きさ
for i in range(3):add('pshot',mix((cut(rd(G+'lever-1'),.10,30),.7,0),(cut(fl(rd(I+f'impactMetal_medium_00{i}'),'low',3800),.10,40),.6,.004),(modes([190,410],[1,.5],[.022,.012],.12),.6,0)),.5)
for i in range(8):f=3000+260*i;add('ppin',mix((modes([f,f*1.47,f*2.12],[1,.45,.2],[.016,.010,.006],.08),.7,0),(nz(.012,420,'band',2200,7000),.35,0)),.4)
for i in range(3):add('pcup',mix((cut(rd(I+f'impactPlastic_medium_00{i}') if os.path.exists(f'{X}/{I}impactPlastic_medium_00{i}.mp3') else wood(700,.02),.14,24),.9,0),(modes([520+40*i,980],[1,.5],[.030,.018],.14),.6,.0),(coin(2300+120*i),.35,.03)),.55)
for i in range(2):add('pwing',mix((cut(rd(I+f'impactWood_medium_00{i}'),.10,34),.8,0),(cut(rd(G+'lever-2'),.10,26),.5,.0),(wood(900,.01),.4,.055)),.5)
for i in range(3):add('ptap',mix((wood(560+70*i,.03),.9,0),(modes([1500+90*i],[1],[.02],.08),.25,0)),.42)
for i in range(3):add('ppour',mix(*[(coin(2300+900*rng.random()),.35+.4*rng.random(),.028*k+.012*rng.random()) for k in range(9+i*2)],*[(cut(fl(rd(I+f'impactTin_medium_00{k%5}'),'low',4200),.06,50),.28,.05*k) for k in range(5)]),.5,.06)
add('pv',mix(*[(gl(s-5),.8,.07*i) for i,s in enumerate((0,7,12))],(cut(kb(1046),.7,4),.35,.10)),.5,.2)
add('pjack',mix(*[(tp(n,L,1),.7,t) for n,t,L in (('C5',0,.14),('C5',.15,.10),('C5',.26,.10),('E5',.38,.20),('G5',.60,.62))],*[(gl(s-5,1.2),.55,.62+.09*i) for i,s in enumerate((0,4,7,12,16,19,24))],(modes([82,123],[1,.5],[.20,.10],.7),.8,0),(modes([82,123],[1,.5],[.24,.12],.8),1,.60)),.72,.35)
B=b'';J={}
for k,L in O.items():
    for x in L:
        sf.write('/tmp/x.wav',x,SR);r=subprocess.run(['ffmpeg','-v','error','-i','/tmp/x.wav','-b:a','96k','-f','mp3','-'],capture_output=True).stdout;y=subprocess.run(['ffmpeg','-v','error','-f','mp3','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=r,capture_output=True).stdout;J.setdefault(k,[]).append([len(B),len(r),round(float(np.sqrt((x**2).mean())),4)]);B+=r
os.remove('/tmp/x.wav');open(D+'/fx.bin','wb').write(B);json.dump(J,open(D+'/fx.json','w'));print({k:len(v) for k,v in J.items()},len(B)>>10,'KB')
