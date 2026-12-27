# 効果音 → bomber/s/fx.mp3 + fx.json   python3 sfx.py 出力先（全部 計算で 作る）
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../../fall-src/sound')
from lib import *
S={}
def add(k,x,rms):
    x=st(np.asarray(x,float));a=np.abs(x).max(1);e=len(a)-np.argmax(a[::-1]>a.max()*.004);x=x[:e];f=min(400,len(x)//4);x[-f:]*=np.linspace(1,0,f)[:,None];w=int(.05*SR);p=max(np.sqrt((x[i:i+w]**2).mean()) for i in range(0,max(1,len(x)-w+1),w//2));S[k]=np.tanh(x*10**(rms/20)/p)
def mix(*a):# (はじまり秒, 音)
    n=max(int(t*SR)+len(x) for t,x in a);y=np.zeros((n,2))
    for t,x in a:i=int(t*SR);y[i:i+len(x)]+=st(x)
    return y
def tick(f,d,g=1,nz=.3,b=1):t=T(d*7);return g*(np.sin(2*np.pi*f*t)*np.exp(-t/d)+b*.35*np.sin(2*np.pi*f*2.7*t)*np.exp(-t/d*2.2)+nz*filt(noise(len(t)),[1800,9000],'band')*np.exp(-t/.006))
def thump(f0,f1,d,g=1):t=T(d*5);f=f1+(f0-f1)*np.exp(-t/.022);return g*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)
def wh(d,a,b,g=1):t=T(d);n=noise(len(t));o=np.zeros(len(t));K=8;s=len(t)//K+1
def wh(d,a,b,g=1,q=.5):# しゅっ（音の高さが 動く 風）
    n=int(d*SR);x=noise(n+2048);H=512;o=np.zeros(n+4096);W=np.hanning(1024)
    for i in range(0,n,H):
        f=a*(b/a)**(i/n);X=np.fft.rfft(x[i:i+1024]*W if len(x[i:i+1024])==1024 else np.zeros(1024));F=np.fft.rfftfreq(1024,1/SR);X*=np.exp(-((np.log2(np.maximum(F,1)/f))/q)**2);o[i:i+1024]+=np.fft.irfft(X)
    return g*o[:n]*np.sin(np.linspace(0,np.pi,n))**.7*2.5
def chord(ns,d,g=1,dl=0,br=1):return mix(*[(i*dl,g*bell(hz(m),T(d*4),d,br)) for i,m in enumerate(ns)])
def lead(m,d,g=1):t=T(d+.12);v=1+.006*np.sin(2*np.pi*5.6*t)*np.minimum(1,t/.15);x=(pulse(hz(m)*v,t,.3)+.7*saw(hz(m)*v*1.004,t))*env(len(t),.006,.5,.55,.1);return g*filt(x,5200)
def glass(n,d=.5,g=1):r=np.random.default_rng(n);return mix(*[(abs(r.normal())*d*.4,g*r.uniform(.2,1)*tick(r.uniform(2400,7200),r.uniform(.01,.05),1,.25)) for _ in range(n)])
def tune(s,b,g=.5,h=()):# 音:拍
    o=[];p=0
    for x in s.split():
        m,l=x.split(':');l=float(l)
        if m!='r':
            m=int(m);o+=[(p*b,lead(m,l*b*.9,g)),(p*b,chord((m,m+12),.25+l*b*.3,g*.5))];o+=[(p*b,lead(m+k,l*b*.9,g*.5)) for k in h]
        p+=l
    return o

def ns_(n,lo,hi,d,g=1):return g*filt(noise(n),[lo,hi],'band')*np.exp(-np.arange(n)/SR/d)
def boom(k):# どかん：腹に ひびく 低音＋はじける 頭＋くずれる 尾
    r=np.random.default_rng(k);d=.30+.03*k
    return verb(mix((0,thump(210-10*k,34+2*k,d*.62,2.0)),(0,thump(420,90,.05,1.0)),(0,ns_(2600,900,12000,.010,1.6)),(0,ns_(60000,60,900,.17+.02*k,1.5)),(.012,ns_(60000,500,4200,.11,.75)),(.05,ns_(70000,150,1400,.32,.42)),*[(.10+abs(r.normal())*.22,thump(r.uniform(140,320),r.uniform(60,110),.02,r.uniform(.15,.4))) for _ in range(9)]),.9,.16)
for k in(1,2,3):add(f'boom{k}',boom(k),-12.5)
def stones(n,d,lo,hi,g=1,s=1):
    r=np.random.default_rng(n+s);return mix(*[(abs(r.normal())*d*.45,g*r.uniform(.2,1)*mix((0,tick(r.uniform(lo,hi),r.uniform(.006,.018),1,.9)),(0,thump(r.uniform(160,340),r.uniform(80,140),.014,.6)))) for _ in range(n)])
add('brk',mix((0,ns_(9000,400,6000,.03,.8)),(0,stones(20,.32,500,2400))),-20)
add('burn',mix((0,wh(.4,2600,500,.8)),(0,ns_(16000,2500,9000,.10,.5))),-25)
add('press',verb(mix((0,thump(170,38,.17,1.8)),(0,ns_(20000,120,2200,.06,1.0)),(0,tick(420,.02,.5,1)),(.03,stones(10,.2,400,1600,.5,4))),.6,.12),-15.5)
add('land',mix((0,thump(240,85,.05,1)),(0,tick(900,.02,.5,.8)),(.09,thump(230,95,.03,.5))),-22)
add('warp',verb(mix((0,wh(.5,400,5200,.7)),(0,mix(*[(i*.035,chord((72+[0,7,12,16,19,24,28,31][i],),.2,.45)) for i in range(8)])),(.1,.25*np.sin(2*np.pi*np.cumsum(np.linspace(300,1500,14000)*(1+.1*np.sin(np.arange(14000)/300)))/SR)*np.hanning(14000))),.9,.25),-19)
add('throw',mix((0,wh(.24,700,3400,1)),(0,.35*np.sin(2*np.pi*np.cumsum(np.linspace(380,980,8000))/SR)*np.hanning(8000))),-22)
add('lift',mix((0,.7*np.sin(2*np.pi*np.cumsum(np.linspace(220,640,5200))/SR)*np.hanning(5200)),(0,wh(.12,900,2600,.4)),(.08,tick(1100,.012,.4))),-23)
add('punch',mix((0,wh(.10,1400,3600,.8)),(.05,thump(330,80,.06,1.3)),(.05,ns_(3000,500,5000,.012,1)),(.06,tick(700,.02,.5,1))),-18.5)
add('kick',mix((0,thump(380,95,.055,1.3)),(0,ns_(2600,700,5200,.010,1)),(0,tick(1300,.012,.5)),(.03,wh(.18,900,2800,.35))),-19)
add('stop',mix((0,tick(620,.03,1,.8)),(0,thump(260,120,.03,.7))),-23)
add('place',mix((0,.9*np.sin(2*np.pi*np.cumsum(190+260*np.exp(-T(.16)/.016))/SR)*np.exp(-T(.16)/.045)),(0,tick(1500,.014,.5,.6)),(.035,tick(2200,.02,.25,.1))),-19.5)
add('no',mix((0,thump(190,130,.03)),(.06,thump(170,110,.035))),-27)
add('beep',mix((0,tick(1760,.03,1,.05)),(.07,tick(2349,.04,1,.05))),-22)
add('item',verb(mix(*[(i*.045,mix((0,chord((76+[0,4,7,12][i],),.18,.7)),(0,lead(76+[0,4,7,12][i],.05,.22)))) for i in range(4)],(.16,glass(8,.25,.18))),.6,.15),-18.5)
add('itemx',verb(mix(*[(i*.05,mix((0,chord((72+[0,4,7,12,16,19,24][i],),.25,.6)),(0,lead(72+[0,4,7,12,16,19,24][i],.07,.35)))) for i in range(7)],(.33,glass(30,.8,.3)),(.33,thump(190,50,.2,1))),.9,.2),-15.5)
add('skull',verb(mix((0,lead(63,.12,.5)),(.13,lead(60,.12,.5)),(.26,lead(54,.45,.55)),(.26,lead(55,.45,.35)),(.26,thump(120,50,.2,.8))),1,.25),-18)
add('dead',verb(mix((0,thump(260,45,.2,1.4)),(0,ns_(30000,300,5000,.12,.7)),(.03,mix(*[(i*.055,lead(79-i*3,.055,.42)) for i in range(7)])),(.0,glass(20,.5,.3))),.9,.2),-16)
add('ko',verb(mix((0,chord((79,84),.16,.6,.03)),(.06,chord((88,91),.3,.6,.03)),(0,thump(240,70,.07,.8))),.7,.18),-18)
add('revive',verb(mix(*[(i*.05,chord((67+[0,5,9,12,17,21][i],),.3,.6)) for i in range(6)],(0,wh(.4,500,5000,.5))),1,.25),-18)
add('count',mix((0,lead(72,.10,.7)),(0,chord((72,84),.18,.5)),(0,thump(220,90,.05,.7))),-18)
add('go',verb(mix((0,mix(*[(0,lead(m,.46,.4)) for m in(72,76,79,84)])),(0,chord((84,88,91),.6,.5)),(0,thump(200,42,.26,1.6)),(0,ns_(40000,200,5000,.13,.6)),(0,wh(.4,800,7000,.5))),.8,.18),-13.5)
add('rwin',verb(mix(*tune('72:.5 76:.5 79:.5 84:1 79:.5 84:2',.14,.5,(-5,)),(0,thump(200,60,.1,.8)),(.42,thump(200,50,.2,1)),(.42,glass(20,.6,.25))),.9,.2),-14.5)
add('draw',verb(mix(*tune('72:1 72:1 74:1 72:2',.17,.45,(-4,))),.9,.2),-18)
add('siren',verb(mix(*[(i*.34,mix((0,lead(76,.15,.6)),(.16,lead(71,.15,.6)),(0,thump(130,55,.16,.9)))) for i in range(3)]),.7,.15),-16)
add('tick',mix((0,tick(1760,.03,1,.3)),(0,chord((81,),.08,.4))),-22)
fan=tune('67:.5 67:.5 67:.5 72:1.5 r:.5 71:.5 72:.5 74:.5 76:1.5 r:.5 74:.5 76:.5 77:.5 79:1 76:.5 81:1 79:.5 84:4',.155,.42)
for t,ms,l in[(1.5,(64,60),1.8),(5,(64,67,60),1.8),(7,(67,71),1),(8.5,(72,67),1),(10,(72,69),1.4),(11.5,(79,76,72,60),4)]:fan+=[(t*.155,lead(m,l*.155*.92,.24)) for m in ms]+[(t*.155,thump(190,52,.17,1.1))]
fan+=[(11.5*.155,glass(50,1.3,.25)),(11.5*.155,.4*filt(noise(60000),[3000,14000],'band')*np.exp(-np.arange(60000)/SR/.5))]
add('fan',verb(mix(*fan),1.3,.22),-13)
add('lose',verb(mix(*tune('72:.7 71:.7 69:.7 67:.7 64:2.4',.2,.4,(-8,))),1.2,.25),-18)
add('rankup',verb(mix(*[(i*.07,lead(67+[0,5,9,12,17,21,24][i],.1,.45)) for i in range(7)],(.5,mix(*[(0,lead(m,.8,.3)) for m in(72,77,81,84,89)])),(.5,glass(50,1.3,.3)),(.5,thump(180,45,.3,1.1))),1.3,.25),-14)
add('ui',mix((0,tick(1320,.014,1,.3)),(0,chord((84,),.05,.35))),-24);add('ok',mix((0,chord((76,),.10,.8)),(.05,chord((83,),.2,.8)),(0,thump(300,120,.03,.6))),-20);add('back',mix((0,chord((81,),.08,.7)),(.055,chord((74,),.14,.7))),-22.5)
# かけ声：母音の ひびき（口の形）を 式で 作った 短い声。人ごとに 高さ・速さ・声の太さが ちがう
FM=dict(a=(850,1300,2800),i=(330,2500,3200),u=(380,1200,2500),e=(560,2100,2900),o=(540,900,2700))
def say(sy,f0,bend,sp,br,gr):
    o=[];p=0
    for i,(c,v,l) in enumerate(sy):
        d=l*sp;n=int(d*SR);t=np.arange(n)/SR;a,b=bend[min(i,len(bend)-1)];f=f0*(a+(b-a)*(t/d)**.8)*(1+.012*np.sin(2*np.pi*6.5*t)*np.clip(t/.15,0,1));
        if gr:f=f*(1+gr*np.sign(np.sin(2*np.pi*f0*.5*t))*.5)
        ph=np.cumsum(f)/SR;x=2*(ph%1)-1;x=filt(x,6000)+br*noise(n);k=1.12 if f0>260 else 1.
        y=sum(g*sosfilt(butter(2,[F*k*(1-w)/(SR/2),min(.95,F*k*(1+w)/(SR/2))],'band',output='sos'),x) for F,w,g in zip(FM[v],(.16,.09,.08),(1,.75,.35)));y=y*np.minimum(1,t/.012)*np.minimum(1,(d-t)/.05+.0)
        if c=='s':o.append((p,.5*filt(noise(int(.06*SR)),[4000,9000],'band')*np.hanning(int(.06*SR))));p+=.045
        if c in'tkp':o.append((p,.9*filt(noise(700),[1500,6000],'band')*np.exp(-np.arange(700)/160)));p+=.018
        if c in'yw':y[:int(.05*SR)]*=np.linspace(.2,1,int(.05*SR))
        o.append((p,y));p+=d*.93
    return mix(*o)
V8=[(225,1.0,.05,0),(395,.92,.06,0),(250,1.35,.05,0),(285,.95,.04,0),(345,.88,.10,0),(262,1.15,.08,0),(205,.92,.06,.05),(300,1.05,.08,.22)]
WS=[[('y','o',.10),('s','a',.24)],[('y','a',.09),('t','a',.26)],[('k','e',.14),('r','o',.30)],[('h','u',.26)],[('y','a',.08),('t','a',.10),('a','a',.22)],[('k','o',.10),('n','n' if 0 else 'u',.24)],[('s','o',.10),('r','a',.30)],[('g','a',.14),('o','o',.34)]]
for i,(f,sp,br,gr) in enumerate(V8):
    add(f'vo_w{i}',say(WS[i],f,[(1.0,1.12),(1.25,1.45),(1.5,1.3)],sp,br,gr),-19.5);add(f'vo_s{i}',say([('y','o',.09),('','o' if i%2 else 'i',.16)],f,[(1.,1.15),(1.2,1.05)],sp,br,gr),-20.5);add(f'vo_d{i}',say([('','a',.12),('','a' if i%3 else 'e',.42)],f,[(1.5,1.7),(1.6,.72)],sp,br,gr),-19)
O=sys.argv[1];X=[np.zeros((2000,2))];M={};p=2000
for k,x in S.items():M[k]=[round(p/SR,4),round(len(x)/SR+.01,4)];X+=[x,np.zeros((3000,2))];p+=len(x)+3000
x=np.concatenate(X);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','128k',O+'/fx.mp3'],input=x.astype(np.float32).tobytes(),check=True)
f=O+'/fx.json';old=json.load(open(f)) if os.path.exists(f) else {};M.update({k:v for k,v in old.items() if k[0]=='~'});json.dump(M,open(f,'w'),separators=(',',':'));print(len(S),'こ',round(len(x)/SR),'秒',os.path.getsize(O+'/fx.mp3')//1024,'KB')
