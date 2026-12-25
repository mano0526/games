# 曲づくり：本物の楽器の録音（VSCO 2 CE＝CC0）を 並べて、電子音と 重ねる。python3 music.py 曲名… / env VS=録音の置き場 DST=出力
import numpy as np,os,sys,re,glob,subprocess,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
VS=os.environ['VS'];DST=os.environ['DST'];SR=44100;rng=np.random.default_rng(5)
NN={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def m(s):a=re.match(r'([A-G]#?b?)(-?\d)',s);n=a[1];return (NN[n[0]]-1 if n.endswith('b') and len(n)==2 else NN[n])+12*int(a[2])+12
INS={'vs':('Strings/Violin Section/Spic',1),'vl':('Strings/Violin Section/susVib',1),'vt':('Strings/Violin Section/Trem',1),'as':('Strings/Viola Section/spic',1),'al':('Strings/Viola Section/susvib',1),'cs':('Strings/Cello Section/spic',1),'cl':('Strings/Cello Section/susvib',1),'ct':('Strings/Cello Section/trem',1),'hl':('Brass/F Horn/sus',1),'hs':('Brass/F Horn/stac',1),'tl':('Brass/Trumpet/sus',1),'ts':('Brass/Trumpet/stac',1),'bl':('Brass/Tenor Trombone/sus',1),'bs':('Brass/Tenor Trombone/stac',1),'ul':('Brass/Tuba/sus',1),'us':('Brass/Tuba/stac',1),'fl':('Woodwinds/Flute/susvib',1),'tm':('Percussion/Timpani',1)}
PAN={'v':-.45,'a':.15,'c':.45,'h':-.25,'t':.25,'b':.40,'u':.2,'f':-.1}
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
        y=np.interp(np.arange(n)*r,np.arange(len(x)),x).astype(np.float32);f=min(n,int((.30 if i[1] in 'lt' else .12)*SR));y[-f:]*=np.linspace(1,0,f)**1.5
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
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f'{DST}/{name}.mp3'],input=y.astype(np.float32).tobytes(),check=True);print(name,s.N/SR,np.abs(y).max(),flush=True)
from numba import njit
@njit
def LP(x,a):
    o=np.empty_like(x);p=q=r=0.
    for i in range(len(x)):p+=a[i]*(x[i]-p);q+=a[i]*(p-q);r+=a[i]*(q-r);o[i]=r
    return o
_h=butter(3,7000,'high',fs=SR,output='sos')
def HP(x):return sosfilt(_h,x)
CH={'Dm':(38,(62,65,69)),'Bb':(34,(62,65,70)),'F':(41,(60,65,69)),'C':(36,(60,64,67)),'Gm':(43,(62,67,70)),'A':(33,(61,64,69)),'Am':(33,(60,64,69)),'Em':(40,(59,64,67)),'G':(43,(59,62,67)),'E':(40,(59,64,68)),'D':(38,(62,66,69)),'Eb':(39,(63,67,70)),'Bm':(35,(62,66,71)),'Cm':(36,(60,63,67)),'Ab':(32,(60,63,68)),'Fm':(41,(60,65,68))}
def mel(M,i,notes,b0,g,tr=0,vel=.85,wet=.4,dbl=None):
    b=b0
    for p,d in notes:
        if p:
            M.note(i,m(p)+tr,b,d*.97,g,vel,wet)
            if dbl:M.note(dbl[0],m(p)+tr+dbl[1],b,d*.97,g*dbl[2],vel,wet)
        b+=d
# 主題（茜の旋律）：低く ためて、五度 とびあがる
TH=[('D4',1.5),('F4',.5),('A4',2), ('Bb4',1.5),('A4',.5),('G4',1),('F4',1), ('E4',1.5),('F4',.5),('G4',1),('A4',1), ('F4',3),(None,1), ('D4',1.5),('F4',.5),('A4',2), ('C5',1.5),('Bb4',.5),('A4',1),('G4',1), ('A4',1.5),('G4',.5),('F4',1),('E4',1), ('D4',4)]
P1=['Dm','Bb','F','C','Dm','Bb','Gm','A']
def perc(M,b,big=1,el=1):
    M.hit('BDrumNewhit_v5_rr1_Sum.wav',b,.7*big,0,.4)
    if el:
        for k in(0,.75,2,2.5):M.kick(b+k,.62)
        for k in(1,3):M.snare(b+k,.34)
        for k in range(8):M.hat(b+k*.5,.11 if k%2 else .06,k==7)
def osti(M,b,c,pat,g=.34,ins='vs',up=0):
    r,t=CH[c];s=[t[0],t[0],t[1],t[0],t[2],t[0],t[1],t[0]]
    for k in range(16):
        if pat[k%len(pat)]=='x':M.note(ins,s[k%8]+up,b+k*.25,.25,g*(1.25 if k%4==0 else .85),.9 if k%4==0 else .55,.22)
def low(M,b,c,g=.5,pat=(0,.75,1.5,2,2.75,3.5)):
    r=CH[c][0]
    for k in pat:M.note('cs',r+12,b+k,.4,g,.9,.2);M.saw(r,b+k,.42,.30,420,3.5)
def stab(M,b,c,g=.4,ins=('hs','bs')):
    for p in CH[c][1]:M.note(ins[0],p,b,.4,g*.8,.95);M.note(ins[1],p-12,b,.4,g*.7,.95)
def pad(M,b,c,d=4,g=.22,hi=1):
    r,t=CH[c];M.note('cl',r+12 if r<38 else r,b,d,g*1.2,.5,.5)
    for p in t:M.note('al',p,b,d,g*.8,.5,.5)
    if hi:M.note('vl',t[2]+12,b,d,g*.8,.45,.6)
def roll(M,b,g=.4):M.hit('susCymb1-cresc-Short*',b,g,.2,.4)
def title():
    M=Mix(80,24)
    for i in range(24):c=(['Dm','Bb','F','C','Gm','Dm','Bb','A']*3)[i];pad(M,i*4,c,4,.24+.05*(i>=8),i>=8);[M.saw(CH[c][1][k%3]+12*(k//3%2),i*4+k*.5,.5,.055,1400,2,.06,(-1)**k*.6,.7) for k in range(8)]
    TT=[(a,b*1.) for a,b in TH];mel(M,'hl',TT,0,.42,0,.6,.6);mel(M,'vl',TT,32,.30,12,.8,.6,('hl',-12,1.1));mel(M,'tl',TT,64,.17,0,.6,.6,('vl',12,1.5))
    for i in range(16,24):M.hit('BDrumNewhit_v4_rr1_Sum.wav',i*4,.5,0,.6);M.note('tm',38 if i%2 else 45,i*4,2,.35,.6,.5)
    roll(M,60,.5);M.hit('cymbal-crash1_mf_rr1.wav',64,.35,.2,.5);M.out('title',vol=.85)
def s1():
    M=Mix(140,40)
    for i in range(40):
        c=P1[i%8];b=i*4;S=i//8
        osti(M,b,c,'xxxxxxxx' if S not in(3,) else 'x.xxx.xx',.30);low(M,b,c,.42)
        if S!=3:perc(M,b,.8+.2*(S>0),S!=0 or i>=4)
        else:M.hit('BDrumNewhit_v6_rr1_Sum.wav',b,.8);[M.hat(b+k*.5,.08) for k in range(8)]
        if S in(1,2,4):[M.note('as',p,b+k,.25,.2,.7) for p in CH[c][1] for k in(.5,1.5,2.5,3.5)]
        if S in(0,3) and i%2==1:stab(M,b+2.5,c,.34);stab(M,b+3.25,c,.38)
        if S in(2,4):pad(M,b,c,4,.20);[M.saw(CH[c][1][k%3]+12,b+k*.25,.22,.05,2200,2,.08,(-1)**k*.7,.35) for k in range(16)]
    mel(M,'hl',TH,32,.52,0,.95,.4,('bl',-12,.6));mel(M,'tl',TH,64,.36,0,.9,.4,('hl',0,1.));mel(M,'vl',TH,128,.42,12,.95,.4,('tl',0,.75))
    BR=[('D4',.75),('D4',.75),('F4',.5),('E4',1),('D4',1),('C4',.75),('C4',.75),('E4',.5),('D4',2)]*2;mel(M,'bs',BR,96,.5,0,.95,.3,('hs',0,.9));mel(M,'bs',BR,112,.5,0,.95,.3,('ts',12,.7))
    for k in(32,64,128):M.hit('cymbal-crash1_ff_rr1.wav',k,.34,.2,.4)
    for k in(28,60,124,156):roll(M,k,.45);[M.hit('Snare2-HitSN*',k+2+j*.25,.12+.04*j,0,.3) for j in range(8)]
    M.out('s1')
def s2():
    M=Mix(126,32);Pg=['Am','F','C','G','Am','F','Dm','E']
    ML=[('A4',1),('C5',.5),('E5',1.5),('D5',1),('C5',2),('A4',1),('B4',1),('C5',1.5),('D5',.5),('E5',1),('G5',1),('D5',3),('B4',1),('A4',1),('C5',.5),('E5',1.5),('F5',1),('E5',1.5),('D5',.5),('C5',1),('A4',1),('D5',1.5),('C5',.5),('A4',1),('F4',1),('E4',2),('G#4',2)]
    for i in range(32):
        c=Pg[i%8];b=i*4;S=i//8;pad(M,b,c,4,.26,S!=1);[M.saw(CH[c][1][(0,1,2,1)[k%4]]+12,b+k*.25,.24,.085,1700,2.5,.07,np.sin(k)*.7,.5) for k in range(16)]
        low(M,b,c,.36,(0,1.5,2,3.5) if S!=2 else (0,.75,1.5,2,2.75,3.5))
        if S>0:perc(M,b,.6,1)
        if S==2:osti(M,b,c,'xxxxxxxx',.26)
    mel(M,'fl',ML,32,.34,0,.8,.6);mel(M,'vl',ML,64,.46,0,.9,.5,('hl',-12,.9));mel(M,'hl',ML,96,.40,-12,.8,.5,('vl',12,.8));[roll(M,k,.4) for k in(28,60,92,124)];M.hit('cymbal-crash1_mf_rr1.wav',64,.35);M.out('s2')
def s3():
    M=Mix(148,32);Pg=['Em','Em','F','Em','Em','G','F','E']
    RI=[('E3',.5),('E3',.5),('G3',.5),('E3',.5),('F3',1),('E3',1),('E3',.5),('E3',.5),('B3',.5),('A3',.5),('G3',.5),('F3',.5),('E3',1)]
    for i in range(32):
        c=Pg[i%8];b=i*4;S=i//8;low(M,b,c,.5,(0,.5,.75,1.5,2,2.5,2.75,3.5));perc(M,b,1,1)
        for j,k in enumerate((0,.5,.75,1.25,1.5,2,2.75,3,3.5)):M.hit(['LogDrumLo_MedM_v3_rr1_Sum.wav','LogDrumHi_MedM_v3_rr1_Sum.wav'][j%2],b+k,.30,-.4+.8*(j%2),.3)
        if S in(1,3):osti(M,b,c,'x.xxx.xxx.xxxxxx',.32,'vs')
        if i%4==3:stab(M,b+2,c,.4);stab(M,b+3,c,.44);M.hit('Anvil_Hit1_v3_Sum.wav',b+3,.22,.3,.4)
        if S>=2:pad(M,b,c,4,.2)
    for k in range(0,32,2):mel(M,'bs',RI,k*4,.42,0,.95,.25,('hs',0,.7) if k>=8 else ('us',-12,.8))
    ML=[('E4',3),('F4',1),('G4',2),('F4',1),('E4',1),('B4',3),('A4',1),('G4',2),('F4',2),('E4',3),('G4',1),('B4',2),('D5',2),('C5',2),('B4',1),('A4',1),('G#4',4)];mel(M,'tl',ML,64,.34,0,.9,.4,('hl',-12,1.2));mel(M,'vl',ML,96,.42,12,.95,.4,('tl',0,.8));[roll(M,k,.45) for k in(28,60,92,124)];M.hit('cymbal-crash1_ff_rr1.wav',64,.34);M.hit('cymbal-crash1_ff_rr1.wav',96,.34);M.out('s3')
def s4():
    M=Mix(152,32);Pg=['Dm','Dm','Eb','Dm','Dm','Dm','Bb','A']
    for i in range(32):
        c=Pg[i%8];b=i*4;S=i//8;r=CH[c][0]
        for k in range(16):M.saw(r+(12 if k%8 in(3,6) else 0),b+k*.25,.24,.26*(1.2 if k%4==0 else .8),500+500*(S%2)+260*np.sin(i*.6),3,.08)
        M.kick(b,.7);M.kick(b+2,.6);M.snare(b+1,.2);M.snare(b+3,.26);[M.hat(b+k*.25,.08 if k%4==2 else .045) for k in range(16)]
        if S>=1:osti(M,b,c,'x..x..x.x..x..x.',.36,'vs',12 if S==3 else 0);M.note('ct',r+12,b,4,.24,.6,.4)
        if i%2:M.note('tm',38,b+3,.5,.4,.8,.4);M.note('tm',45,b+3.5,.5,.4,.8,.4)
        if S in(1,3) and i%4==3:stab(M,b+3,c,.4)
    mel(M,'hl',TH,64,.46,0,.9,.45,('bl',-12,.7));mel(M,'vt',[(a,b) for a,b in TH],96,.30,12,.8,.5,('hl',0,1.3));[roll(M,k,.45) for k in(28,60,92,124)];M.out('s4')
def s5():
    M=Mix(144,48);A=['Dm','Dm','Bb','A','Dm','F','Gm','A'];Bp=['Fm','Ab','Eb','C','Fm','Ab','Gm','C']
    for i in range(48):
        S=i//8;c=(Bp if S==4 else A)[i%8];b=i*4;low(M,b,c,.5);perc(M,b,1.1,S!=3)
        if S!=3:osti(M,b,c,'xxxxxxxx',.32);osti(M,b,c,'x.x.x.x.',.22,'as')
        if S in(0,3):stab(M,b,c,.46);stab(M,b+1.5,c,.36);M.note('ul',CH[c][0],b,3.5,.5,.9)
        else:pad(M,b,c,4,.24);M.note('bl',CH[c][0]+12,b,3.8,.3,.8)
        if i%2:M.note('tm',38 if c!='A' else 45,b+2.5,.5,.5,.9,.4);M.note('tm',45,b+3,.5,.5,.9,.4);M.note('tm',38,b+3.5,.5,.5,.9,.4)
        if S>=2 and S!=3:[M.saw(CH[c][1][k%3]+12,b+k*.25,.22,.055,2600,2,.08,(-1)**k*.7,.35) for k in range(16)]
    LO=[('D3',3),('C3',1),('D3',2),('F3',2),('Bb2',3),('A2',1),('A2',4)]*2;mel(M,'bl',LO,0,.5,0,.95,.35,('ul',-12,.9))
    mel(M,'hl',TH,32,.52,0,.95,.4,('bl',-12,.7));mel(M,'tl',TH,64,.38,0,.95,.4,('hl',0,1.1));mel(M,'bs',[('D4',.5),(None,.5),('D4',.5),('F4',.5),('E4',1),('A3',1)]*8,96,.5,0,.95,.3,('ts',0,.7));mel(M,'vl',TH,128,.44,15,.95,.45,('hl',3-15,1.2));mel(M,'tl',TH,160,.40,0,1,.4,('vl',12,1.2));mel(M,'hl',TH,160,.4,0,1)
    M.hit('gongHit_fff.wav',0,.4,0,.5);[M.hit('cymbal-crash1_ff_rr1.wav',k,.34,.2,.4) for k in(32,64,128,160)];[roll(M,k,.5) for k in(28,60,92,124,156,188)];M.out('s5')
def win():
    M=Mix(112,5)
    for b,c,d in((0,'Bb',2),(2,'C',2),(4,'D',8)):pad(M,b,c,d,.4);[M.note('tl',p,b,d,.18,.9) for p in CH[c][1]];M.note('ul',CH[c][0],b,d,.5,.9);M.note('tm',CH[c][0]+(12 if CH[c][0]<36 else 0),b,1,.6,.9)
    mel(M,'hl',[('D4',.5),('F4',.5),('Bb4',1),('G4',.5),('C5',1.5),('D5',6)],0,.5,0,.95,.5,('tl',0,.6));M.hit('cymbal-crash1_ff_rr1.wav',4,.4);roll(M,2,.4);M.out('win',False,.9)
def lose():
    M=Mix(72,4);mel(M,'cl',[('D3',2),('C3',1),('Bb2',1),('A2',4)],0,.5,0,.6,.7);pad(M,0,'Gm',4,.3,0);pad(M,4,'Dm',6,.3,0);M.hit('gongHit_mf.wav',0,.25);M.out('lose',False,.8)
for n in sys.argv[1:] or ['title','s1','s2','s3','s4','s5','win','lose']:globals()[n]()
