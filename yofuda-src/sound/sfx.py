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
B=b'';J={}
for k,L in O.items():
    for x in L:
        sf.write('/tmp/x.wav',x,SR);r=subprocess.run(['ffmpeg','-v','error','-i','/tmp/x.wav','-b:a','96k','-f','mp3','-'],capture_output=True).stdout;y=subprocess.run(['ffmpeg','-v','error','-f','mp3','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=r,capture_output=True).stdout;J.setdefault(k,[]).append([len(B),len(r),round(float(np.sqrt((x**2).mean())),4)]);B+=r
os.remove('/tmp/x.wav');open(D+'/fx.bin','wb').write(B);json.dump(J,open(D+'/fx.json','w'));print({k:len(v) for k,v in J.items()},len(B)>>10,'KB')
