# 曲づくりの 道具（茜ノ翼の 物が 元）：本物の楽器の録音（VSCO 2 CE＝CC0）を 並べて、電子音と 重ねる。python3 music.py 曲名… / env VS=録音の置き場 DST=出力
import numpy as np,os,sys,re,glob,subprocess,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
VS=os.environ.get('VS','/home/user/sgossner/vsco-2-ce');DST=os.environ.get('DST','/home/user/games/kart/s');SR=44100;rng=np.random.default_rng(5)
NN={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def m(s):a=re.match(r'([A-G]#?b?)(-?\d)',s);n=a[1];return (NN[n[0]]-1 if n.endswith('b') and len(n)==2 else NN[n])+12*int(a[2])+12
INS={'vs':('Strings/Violin Section/Spic',1),'vl':('Strings/Violin Section/susVib',1),'vt':('Strings/Violin Section/Trem',1),'as':('Strings/Viola Section/spic',1),'al':('Strings/Viola Section/susvib',1),'cs':('Strings/Cello Section/spic',1),'cl':('Strings/Cello Section/susvib',1),'ct':('Strings/Cello Section/trem',1),'hl':('Brass/F Horn/sus',1),'hs':('Brass/F Horn/stac',1),'tl':('Brass/Trumpet/sus',1),'ts':('Brass/Trumpet/stac',1),'bl':('Brass/Tenor Trombone/sus',1),'bs':('Brass/Tenor Trombone/stac',1),'ul':('Brass/Tuba/sus',1),'us':('Brass/Tuba/stac',1),'fl':('Woodwinds/Flute/susvib',1),'tm':('Percussion/Timpani',1),'gk':('Percussion/Glock',1),'xy':('Percussion/Xylo',1),'mb':('Percussion/Marimba',1),'hp':('Strings/Harp',1),'pz':('Strings/Violin Section/Pizz',1),'cz':('Strings/Cello Section/pizzT',1),'kz':('Strings/Solo Contrabass/Pizz',1),'fs':('Woodwinds/Flute/stac',1),'ol':('Woodwinds/Oboe/Vib',1),'os':('Woodwinds/Oboe/Stacc',1),'cn':('Woodwinds/Clarinet/susLong',1),'nc':('Woodwinds/Clarinet/stac',1),'gs':('Woodwinds/Bassoon/stac',1),'pl':('Woodwinds/Piccolo/Sus',1)}
PAN={'g':.35,'x':.30,'m':-.30,'p':-.2,'k':.2,'o':-.1,'n':.1,'v':-.45,'a':.15,'c':.45,'h':-.25,'t':.25,'b':.40,'u':.2,'f':-.1}
RG={'gk','xy','mb','hp','pi','pz','cz','kz'}
OF={'gk','xy','mb','hp','pz','cz','kz','fs','ol','os','cn','nc','gs','pl','fl','hl','hs','tl','ts','bl','bs','ul','us','vs','vl','cs','cl','as','al'}
B={};CA={};TP={}
def bank(i):
    if i in B:return B[i]
    b={}
    for f in glob.glob(f'{VS}/{INS[i][0]}/*.wav'):
        a=re.findall(r'[_ -]([A-G]#?)(-?\d)(?=[_. ])',os.path.basename(f));v=re.search(r'_v(\d)',f)
        if a:b.setdefault(NN[a[-1][0]]+12*int(a[-1][1])+12,{}).setdefault(int(v[1]) if v else 1,[]).append(f)
    if i=='tm': # 名前に 音の高さが ないので はかる
        for f in glob.glob(f'{VS}/{INS[i][0]}/*Hit*.wav'):
            k=os.path.basename(f)[:8];v=int(re.search(r'_v(\d)',f)[1])
            if k not in TP:x=rd(glob.glob(f'{VS}/{INS[i][0]}/{k}*v3*.wav')[0])[4000:48100];F=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<18));q=np.fft.rfftfreq(1<<18,1/SR);F[(q<60)|(q>240)]=0;TP[k]=int(round(69+12*np.log2(q[F.argmax()]/440)));print(k,TP[k])
            b.setdefault(TP[k],{}).setdefault(v,[]).append(f)
    if i in OF:
        # 名前の オクターブは 楽器ごとに ちがうので 高さを 測って 合わせる
        q=sorted(b)[len(b)//2];x=rd(sorted(b[q].items())[-1][1][0])[int(.05*SR):int(.05*SR)+32768];F=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<18));fq=np.fft.rfftfreq(1<<18,1/SR);F[fq<50]=0
        if i in('gk','xy','mb'):f=fq[F.argmax()]
        else:
            H=F.copy()
            for h in(2,3):D=F[::h];H[:len(D)]*=D+1e-9
            H[(fq<50)|(fq>2200)]=0;f=fq[H.argmax()]
        o=min(12,12*round((69+12*np.log2(f/440)-q)/12));print(i,'名前',q,'本当',round(69+12*np.log2(f/440),1),'ずらす',o,flush=True)
        b={k+o:v for k,v in b.items()}
    B[i]=b
    if not b:print('なし',i)
    return b
def rd(f):
    if f not in CA:
        x,s=sf.read(f,dtype='float32',always_2d=True);x=x.mean(1) if x.shape[1]>1 else x[:,0];a=np.abs(x);t=np.argmax(a>a.max()*.02);x=x[max(0,t-200):]
        CA[f]=x/(np.abs(x).max()+1e-6)
    return CA[f]
class Mix:
    def __init__(s,bpm,bars,bpb=4):s.b=60/bpm;s.bars=bars;s.N=int(bars*bpb*s.b*SR);s.L=np.zeros((s.N+SR*8,2),np.float32);s.S=np.zeros_like(s.L);s.k=[]
    def add(s,x,t,g,pan=0,wet=.3):
        i=int(t*SR);n=min(len(x),len(s.L)-i)
        if n<=0:return
        l,r=np.cos((pan+1)*np.pi/4)*g,np.sin((pan+1)*np.pi/4)*g;q=np.stack([x[:n]*l,x[:n]*r],1);s.L[i:i+n]+=q;s.S[i:i+n]+=q*wet
    def note(s,i,p,beat,dur,g=.5,vel=.8,wet=.35,hum=.008):
        if isinstance(p,str):p=m(p)
        b=bank(i);k=min(b,key=lambda a:abs(a-p)+(0 if a>=p-3 else 2));V=b[k];vs=sorted(V);v=vs[min(len(vs)-1,int(vel*len(vs)*.999))];x=rd(V[v][rng.integers(len(V[v]))]);r=2**((p-k)/12)*(1+rng.normal()*.0012);n=int(min(len(x)/r-2,(dur*s.b+(.35 if i[1] in 'lt' else .5))*SR))
        y=np.interp(np.arange(n)*r,np.arange(len(x)),x).astype(np.float32);f=min(n,int((.30 if i[1] in 'lt' else .5 if i in RG else .12)*SR));y[-f:]*=np.linspace(1,0,f)**1.5
        if i[1] in 'lt':a=min(n,int(.05*SR));y[:a]*=np.linspace(0,1,a)
        s.add(y,max(0,beat*s.b+rng.normal()*hum),g*(.55+.45*vel),PAN.get(i[0],0)*.8,wet)
    def hit(s,f,beat,g=.5,pan=0,wet=.3,cut=None,rate=1):
        x=rd(glob.glob(f'{VS}/Percussion/{f}')[0])
        if rate!=1:x=np.interp(np.arange(int(len(x)/rate)),np.arange(len(x))/rate,x).astype(np.float32)
        if cut:x=x[:int(cut*SR)].copy();x[-2000:]*=np.linspace(1,0,min(2000,len(x)))
        s.add(x,max(0,beat*s.b),g,pan,wet)
    # 電子音
    def kick(s,beat,g=.8):t=np.arange(int(.32*SR))/SR;x=np.sin(2*np.pi*(46*t+34*(1-np.exp(-t*34))/34*3.4))*np.exp(-t*9)+.25*np.exp(-t*220)*rng.normal(size=len(t));s.add(np.tanh(x*1.8).astype(np.float32),beat*s.b,g*.7,0,.02);s.k.append(beat*s.b)
    def snare(s,beat,g=.5):t=np.arange(int(.28*SR))/SR;n=sosfilt(butter(2,[900,9000],'band',fs=SR,output='sos'),rng.normal(size=len(t)))*np.exp(-t*17);s.add((n*.7+np.sin(2*np.pi*190*t)*np.exp(-t*26)*.6).astype(np.float32),beat*s.b,g,0,.25)
    def hat(s,beat,g=.2,op=0):t=np.arange(int((.22 if op else .05)*SR))/SR;s.add((HP(rng.normal(size=len(t)))*np.exp(-t*(14 if op else 75))).astype(np.float32),beat*s.b,g,.25,.05)
    def saw(s,p,beat,dur,g=.2,cut=900,env=0,det=.10,pan=0,wet=.15,oct_=0):
        if isinstance(p,str):p=m(p)
        n=int(dur*s.b*SR);t=np.arange(n)/SR;x=0
        for d in(-det,0,det):f=440*2**((p+d+oct_*12-69)/12);ph=(t*f+rng.random())%1;x=x+(2*ph-1)
        x=x/3;blk=256;o=np.zeros(n);z=[0,0]
        c=cut*(1+env*np.exp(-t*9));a=1-np.exp(-2*np.pi*np.minimum(c,9000)/SR);from_=x;y1=y2=0.
        o=LP(x,a);at=min(n,60);o[:at]*=np.linspace(0,1,at);r=min(n,400);o[-r:]*=np.linspace(1,0,r);s.add(o.astype(np.float32),beat*s.b,g,pan,wet)
    def out(s,name,loop=True,vol=1.,duck=.35):
        # ホールの ひびき
        n=int(2.6*SR);t=np.arange(n)/SR;ir=np.stack([sosfilt(butter(1,5200,fs=SR,output='sos'),rng.normal(size=n))*np.exp(-t*2.5)*(1-np.exp(-t*90)) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(s.S[:,c],ir[:,c])[:len(s.L)] for c in(0,1)],1);x=s.L+w*.85
        if s.k and duck:
            e=np.ones(len(x))
            for k in s.k:i=int(k*SR);q=int(.20*SR);e[i:i+q]=np.minimum(e[i:i+q],1-duck*(1-np.linspace(0,1,q))[:len(e[i:i+q])])
            x*=e[:,None]
        if loop:
            y=x[:s.N].copy();T=x[s.N:];y[:len(T)]+=T[:s.N]
        else:y=x[:s.N+int(2.5*SR)];y[-SR:]*=np.linspace(1,0,SR)[:,None]
        y=y-sosfilt(butter(1,28,fs=SR,output='sos'),y,axis=0);r=np.sqrt((y**2).mean());y=y/r*.17;y=np.tanh(y*1.15)/1.05*vol
        if loop:p=int(.3*SR);y=np.concatenate([y[-p:],y,y[:p]])
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f'{DST}/m_{name}.mp3'],input=y.astype(np.float32).tobytes(),check=True);print('曲',name,s.N/SR,np.abs(y).max(),flush=True)
from numba import njit
@njit
def LP(x,a):
    o=np.empty_like(x);p=q=r=0.
    for i in range(len(x)):p+=a[i]*(x[i]-p);q+=a[i]*(p-q);r+=a[i]*(q-r);o[i]=r
    return o
_h=butter(3,7000,'high',fs=SR,output='sos')
def HP(x):return sosfilt(_h,x)
CH={'Dm':(38,(62,65,69)),'Bb':(34,(62,65,70)),'F':(41,(60,65,69)),'C':(36,(60,64,67)),'Gm':(43,(62,67,70)),'A':(33,(61,64,69)),'Am':(33,(60,64,69)),'Em':(40,(59,64,67)),'G':(43,(59,62,67)),'E':(40,(59,64,68)),'D':(38,(62,66,69)),'Eb':(39,(63,67,70)),'Bm':(35,(62,66,71)),'Cm':(36,(60,63,67)),'Ab':(32,(60,63,68)),'Fm':(41,(60,65,68))}
