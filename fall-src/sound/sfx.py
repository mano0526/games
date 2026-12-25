# 効果音 → fall/s/fx.mp3 + fx.json   python3 sfx.py 出力先
from lib import *
import sys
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
add('move',tick(1250,.012,1,.5),-26);add('rot',mix((0,tick(1500,.02,1,.4)),(.022,tick(2050,.022,.8,.2))),-25);add('spin',mix(*[(i*.03,tick(1400*1.19**i,.03,1,.3)) for i in range(4)]),-26)
add('soft',tick(700,.008,1,.6),-31);add('touch',mix((0,thump(240,150,.03)),(0,tick(900,.008,.3))),-26);add('no',mix((0,thump(190,130,.03)),(.06,thump(170,110,.035))),-27);add('hold',mix((0,wh(.12,900,3200,.6)),(.05,tick(1180,.03)),(.09,tick(1770,.04))),-26)
add('lock',mix((0,thump(330,120,.045)),(0,tick(620,.02,.6,.9)),(0,tick(2300,.008,.25))),-23)
add('hard',mix((0,thump(420,70,.09,1.2)),(0,.8*filt(noise(5000),[300,3500],'band')*np.exp(-np.arange(5000)/SR/.03)),(0,tick(900,.02,.5,1)),(.02,tick(1900,.03,.2,0))),-18)
t=T(.2);add('land',np.sin(2*np.pi*np.cumsum(260+240*np.exp(-t/.02)+60*np.sin(2*np.pi*22*t)*np.exp(-t/.05))/SR)*np.exp(-t/.045),-26)
def glass(n,d=.5,g=1):r=np.random.default_rng(n);return mix(*[(abs(r.normal())*d*.4,g*r.uniform(.2,1)*tick(r.uniform(2400,7200),r.uniform(.01,.05),1,.25)) for _ in range(n)])
for i,(ns,db) in enumerate([((72,76),-22),((72,76,79),-20.5),((72,76,79,84),-19),((67,72,76,79,84,88,91,96),-15.5)]):
    a=[(0,wh(.22+.05*i,700,5200,.7)),(.02,chord(ns,.22+.05*i,.6,.035)),(.03,glass(9+7*i,.3+.05*i,.35)),(0,thump(300,80,.06+.02*i,.7+.15*i))]
    if i==3:a+=[(0,thump(160,42,.24,1.6)),(.05,.5*filt(noise(30000),[2000,12000],'band')*np.exp(-np.arange(30000)/SR/.18)),(.3,chord((84,88,91,96),.6,.4,.02))]
    add(f'clear{i+1}',verb(mix(*a),.8,.18),db)
add('combo',mix((0,lead(76,.06,.6)),(0,chord((76,88),.12,.7))),-23)
# 連鎖：1つ のびるごとに 音階を 上がる。重さと きらめきも ふえる
CH=[60,64,67,72,76,79,84,88]
for i in range(8):
    r=CH[i];a=[(0,mix(*[(k*.012,.7*np.sin(2*np.pi*np.cumsum(hz(r+12)*(1+.8*np.exp(-T(.16)/.018)))/SR)*np.exp(-T(.16)/.05)) for k in range(2)])),(.02,chord((r,r+7,r+12)+((r+16,) if i>2 else ()),.22+.05*i,.55,.022)),(.0,glass(6+4*i,.25+.04*i,.28)),(0,thump(260+20*i,75-3*i,.06+.018*i,.6+.14*i))]
    if i>=3:a+=[(.0,.35*filt(noise(26000),[1500,11000],'band')*np.exp(-np.arange(26000)/SR/(.08+.02*i))),(.05,lead(r+12,.16,.16+.03*i))]
    if i>=5:a+=[(0,thump(150,38,.26,1.2)),(.12,chord((r+12,r+16,r+19,r+24),.6,.35,.03))]
    add(f'chain{i+1}',verb(mix(*a),.9,.2),-21.5+i*.75)
add('tspin',verb(mix((0,wh(.3,500,6000,.9)),(.05,chord((69,76,81,88),.4,.6,.03)),(.05,lead(81,.12,.25))),.8,.2),-19)
add('allclear',verb(mix(*[(i*.055,chord((72+[0,4,7,12,16,19,24,28][i],),.6,.6)) for i in range(8)],(.44,chord((84,88,91,96),1.0,.5)),(0,glass(40,1.0,.3)),(.44,thump(150,45,.25,.9))),1.2,.25),-16)
def siren(a,b,n,d,g):return mix(*[(i*d*2,mix((0,lead(a,d*.8,g)),(d,lead(b,d*.8,g)))) for i in range(n)])
add('warn',mix((0,lead(74,.07,.7)),(.11,lead(74,.07,.7)),(0,thump(200,90,.05,.5))),-22);add('warn2',mix((0,siren(79,74,2,.12,.8)),(0,thump(140,60,.2,.9)),(.24,thump(140,60,.2,.9))),-17.5)
add('garb',mix((0,thump(260,60,.12,1.2)),(.0,.6*filt(noise(9000),[150,1800],'band')*np.exp(-np.arange(9000)/SR/.05)),(.05,thump(200,70,.08,.7))),-19)
add('garb2',mix((0,thump(200,36,.32,1.6)),(0,.9*filt(noise(30000),[80,1500],'band')*np.exp(-np.arange(30000)/SR/.15)),(.07,thump(190,60,.1,.9)),(.14,thump(170,55,.1,.7)),(.02,glass(12,.4,.15))),-15)
add('offset',mix((0,chord((86,93),.15,.8,.02)),(0,wh(.14,3000,7000,.3)),(0,tick(2600,.03,.6,.6))),-22)
for i in range(3):
    add(f'atk{i+1}',mix((0,wh(.34+.05*i,500-100*i,4200+900*i,1)),(0,lead(60+0*i,.08,.2*i)),(0,.4*np.sin(2*np.pi*np.cumsum(np.linspace(300,900+300*i,15000))/SR)*np.sin(np.linspace(0,np.pi,15000)))),-23+2*i)
    add(f'hit{i+1}',verb(mix((0,thump(300-40*i,70-12*i,.09+.07*i,1.2)),(0,.7*filt(noise(20000),[300,5000-900*i],'band')*np.exp(-np.arange(20000)/SR/(.04+.04*i))),(0,tick(1300-200*i,.03,.6,1)),(.01,glass(5+6*i,.3,.2))),.6,.15),-19+2.2*i)
add('swap',verb(mix((0,wh(.45,400,5200,1)),(.2,wh(.45,5200,600,.8)),(.12,chord((67,72,76,79,84),.4,.5,.05)),(.42,thump(260,70,.12,1))),.9,.2),-17)
add('crash',mix((0,thump(180,34,.4,1.5)),(0,.9*filt(noise(34000),[100,2500],'band')*np.exp(-np.arange(34000)/SR/.2)),(.05,siren(62,58,1,.16,.5))),-15.5)
add('ko',verb(mix((0,thump(190,30,.55,1.7)),(0,.9*filt(noise(50000),[120,5000],'band')*np.exp(-np.arange(50000)/SR/.25)),(.04,glass(36,.9,.35)),(.1,mix(*[(i*.09,lead(64-i*3,.09,.3)) for i in range(5)]))),1.2,.22),-14)
add('getitem',mix(*[(i*.05,chord((76+[0,3,7,12][i],),.2,.7)) for i in range(4)]),-21);add('useitem',mix((0,wh(.25,900,6000,.7)),(.04,chord((74,81,86),.3,.6,.03))),-19);add('itemhit',mix((0,mix(*[(i*.05,lead(72-i*2,.05,.6)) for i in range(5)])),(0,thump(200,70,.1,.8))),-18.5);add('guard',verb(mix((0,chord((79,84,91),.5,.7)),(0,tick(3100,.08,.8,.5)),(0,thump(300,120,.08,.7))),.8,.2),-17.5)
add('count',mix((0,lead(72,.10,.7)),(0,chord((72,84),.18,.5)),(0,thump(220,90,.05,.5))),-19);add('go',verb(mix((0,mix(*[(0,lead(m,.42,.4)) for m in(72,76,79,84)])),(0,chord((84,88,91),.6,.5)),(0,thump(200,50,.2,1)),(0,wh(.4,800,7000,.5))),.8,.18),-15)
add('tick',mix((0,tick(1760,.03,1,.3)),(0,chord((81,),.08,.4))),-23);add('fever',verb(mix(*[(i*.06,lead(72+[0,4,7,12,16,19][i],.09,.5)) for i in range(6)],(.36,mix(*[(0,lead(m,.35,.35)) for m in(79,84,88,91)])),(.36,thump(200,50,.2,1))),.8,.2),-15.5)
def tune(s,b,g=.5,h=()):# 音:拍
    o=[];p=0
    for x in s.split():
        m,l=x.split(':');l=float(l)
        if m!='r':
            m=int(m);o+=[(p*b,lead(m,l*b*.9,g)),(p*b,chord((m,m+12),.25+l*b*.3,g*.5))];o+=[(p*b,lead(m+k,l*b*.9,g*.5)) for k in h]
        p+=l
    return o
add('win',verb(mix(*tune('72:.5 76:.5 79:.5 84:1 79:.5 84:2',.15,.5,(-5,)),(.0,thump(200,60,.1,.8)),(.45,thump(200,50,.2,1))),.9,.2),-15.5)
r=rng;fan=tune('67:.67 67:.67 67:.66 72:1.5 67:.5 72:.67 74:.67 76:.66 79:2 r:.5 76:.5 77:.5 79:.5 81:1 79:1 84:3.5',.19,.42)
fan+=[(t*.19,lead(m,l*.19*.92,.24)) for t,ms,l in[(2,(64,60),1.4),(4,(64,67),1.9),(6,(72,64),2),(9.5,(69,72),1),(10.5,(71,74),1),(11.5,(76,79,72,60),3.4)] for m in ms]+[(t*.19,thump(190,55,.16,1)) for t in(0,2,4,6,9.5,10.5,11.5)]+[(11.5*.19,glass(46,1.2,.25)),(11.5*.19,.4*filt(noise(60000),[3000,14000],'band')*np.exp(-np.arange(60000)/SR/.5))]
add('fanfare',verb(mix(*fan),1.3,.22),-14)
add('lose',verb(mix(*tune('72:.7 71:.7 69:.7 67:.7 64:2.4',.2,.4,(-8,))),1.2,.25),-18);add('draw',verb(mix(*tune('72:1 72:1 74:1 72:2',.17,.45,(-4,))),.9,.2),-18)
add('ui',mix((0,tick(1500,.018,1,.2)),(0,chord((88,),.05,.4))),-24);add('ok',mix((0,chord((79,),.10,.8)),(.055,chord((86,),.2,.8)),(0,tick(1200,.012,.5))),-20.5);add('back',mix((0,chord((81,),.08,.7)),(.055,chord((74,),.14,.7))),-22.5);add('join',mix(*[(i*.06,chord((72+[0,4,9][i],),.2,.7)) for i in range(3)],(0,thump(300,120,.05,.5))),-20)
add('rankup',verb(mix(*[(i*.07,lead(67+[0,5,9,12,17,21,24][i],.1,.45)) for i in range(7)],(.5,mix(*[(0,lead(m,.8,.3)) for m in(72,77,81,84,89)])),(.5,glass(50,1.3,.3)),(.5,thump(180,45,.3,1.1))),1.3,.25),-14.5)
O=sys.argv[1];X=[np.zeros((2000,2))];M={};p=2000
for k,x in S.items():M[k]=[round(p/SR,4),round(len(x)/SR+.01,4)];X+=[x,np.zeros((3000,2))];p+=len(x)+3000
x=np.concatenate(X);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','128k',O+'/fx.mp3'],input=x.astype(np.float32).tobytes(),check=True)
f=O+'/fx.json';old=json.load(open(f)) if os.path.exists(f) else {};M.update({k:v for k,v in old.items() if k[0]=='~'});json.dump(M,open(f,'w'),separators=(',',':'));print(len(S),'こ',round(len(x)/SR),'秒',os.path.getsize(O+'/fx.mp3')//1024,'KB')
