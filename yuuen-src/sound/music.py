# 曲：同じ ふし（しおあかりの うた）を 時間と 場所で 着がえさせる。 env VS=楽器 python3 music.py 曲名 出力先
import sys,re,subprocess,numpy as np
from inst import *
from scipy.signal import butter,sosfilt,lfilter
rng=np.random.default_rng(5);PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def mi(s): m=re.match(r'([A-G])([#b]?)(\d)',s);return PC[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
CH={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'dim':(0,3,6),'6':(0,4,7,9),'sus':(0,5,7),'aug':(0,4,8)}
def ch(s):
    m=re.match(r'([A-G][#b]?)([^/]*)(?:/(.*))?$',s);r=PC[m[1][0]]+(1 if '#' in m[1] else -1 if 'b' in m[1] else 0);b=r if not m[3] else PC[m[3][0]]+(1 if '#' in m[3] else -1 if 'b' in m[3] else 0);return r%12,[(r+i)%12 for i in CH[m[2]]],b%12
def near(pcs,c): # c の近くに 積む
    return sorted(min(range(c-6,c+7),key=lambda n:(n%12!=p,abs(n-c))) for p in pcs)
class Song:
    def __init__(s,bpm,beats): s.sp=60/bpm;s.L=beats*s.sp;s.n=int(s.L*SR);s.b={};s.beats=beats
    def add(s,bus,x,beat,g=1.,p=0.,hum=.006):
        b=s.b.setdefault(bus,np.zeros((s.n+SR*7,2)));t=max(0,int((beat*s.sp+rng.normal(0,hum))*SR));x=pan(x,p)*g;x=x[:len(b)-t];b[t:t+len(x)]+=x
    def out(s,name,D,rv,ir,gain=-16.,hp=35):
        m=np.zeros((s.n+SR*7,2))
        for k,x in s.b.items():
            g,w=rv.get(k,(1,.2));y=x*g;m+=y
            if w: r=np.stack([fftconvolve(y[:,c],ir[:,c])[:len(m)] for c in(0,1)],1);m+=r*w*.02
        o=m[:s.n].copy();t=m[s.n:];o[:len(t)]+=t[:s.n] # 余韻を 頭へ つなぐ
        o=np.concatenate([o,o,o]);o=sosfilt(butter(2,hp/(SR/2),'high',output='sos'),o,axis=0)[s.n:2*s.n]
        r=np.sqrt((o**2).mean());o=np.tanh(o*(10**(gain/20)/r)*1.0)/1.0;pk=np.abs(o).max();o*=min(1,.97/pk);h=int(.12*SR);w=np.concatenate([o[-h:],o,o[:int(.4*SR)]])
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f'{D}/m_{name}.mp3'],input=w.astype(np.float32).tobytes(),check=True);print(name,'秒',round(s.L,4),'音量',round(20*np.log10(np.sqrt((o**2).mean())),1),flush=True)
def seq(s,start=0): # "A4:1 D5:.5 r:1"
    t=start;o=[]
    for q in s.split():
        a,d=q.split(':');d=float(d)
        if a!='r': o.append((t,mi(a),d))
        t+=d
    return o,t
# ---- 計算の 音
def env(n,a,d,s,r,L): t=np.arange(n)/SR;e=np.minimum(1,t/a);e=np.where(t>a,s+(1-s)*np.exp(-(t-a)/d),e);return e*np.where(t>L,np.exp(-(t-L)/r),1)
def st(x): return np.stack([x,x],1)
def box(m,v=1.): # オルゴール
    f=440*2**((m-69)/12);n=int(2.6*SR);t=np.arange(n)/SR;x=np.zeros(n)
    for k,a,d in ((1,1,1.1),(2.0,.12,.7),(3.01,.10,.5),(5.42,.22,.16),(8.9,.10,.07)): x+=a*np.sin(2*np.pi*f*k*t+k)*np.exp(-t/d*(f/700)**.4)
    c=rng.standard_normal(n)*np.exp(-t/.003)*.10;return st((x+c)*np.minimum(1,t/.0012)*.5*v)
def saw(m,L,cut=2400,det=.10,a=.006,r=.12,s=.6,d=.25,oc=0):
    n=int((L+r*5)*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    for i,dt in enumerate((-det,-.04,.05,det)):
        f=440*2**((m+dt-69)/12);ph=(f*t+rng.random())%1;w=2*ph-1;w-=np.where(ph<f/SR,(ph/(f/SR)*2-1-(ph/(f/SR))**2),0)
        o+=w[:,None]*np.array([1-.6*(i%2),.4+.6*(i%2)])
    e=env(n,a,d,s,r,L);o=sosfilt(butter(2,min(.95,cut/(SR/2)),output='sos'),o,axis=0);return o*e[:,None]*.16
def sub(m,L,g=1.): n=int((L+.12)*SR);t=np.arange(n)/SR;f=440*2**((m-69)/12);return st(np.tanh(1.5*np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*env(n,.004,.4,.7,.04,L)*.5*g)
def kick(): n=int(.38*SR);t=np.arange(n)/SR;return st(np.sin(2*np.pi*(48*t+ 34*(1-np.exp(-t/.028))*.55))*np.exp(-t/.12)+rng.standard_normal(n)*np.exp(-t/.0025)*.25)
def hat(o=0): n=int((.28 if o else .06)*SR);t=np.arange(n)/SR;return st(sosfilt(butter(3,7500/(SR/2),'high',output='sos'),rng.standard_normal(n))*np.exp(-t/(.07 if o else .014))*.4)
def clap(): n=int(.3*SR);t=np.arange(n)/SR;e=sum(np.where(t>q,np.exp(-(t-q)/.007),0) for q in(0,.011,.022))+np.where(t>.03,np.exp(-(t-.03)/.07),0)*.7;return np.stack([sosfilt(butter(2,[900/(SR/2),5200/(SR/2)],'band',output='sos'),rng.standard_normal(n))*e*.6 for _ in(0,1)],1)
def twk(m,L=.5): n=int(1.6*SR);t=np.arange(n)/SR;f=440*2**((m-69)/12);x=np.sin(2*np.pi*f*t+1.6*np.sin(2*np.pi*f*3.5*t)*np.exp(-t/.10))*np.exp(-t/L);return st(x*.4*np.minimum(1,t/.002))
# ---- ふし
A1="A4:1 D5:.5 E5:.5 F#5:1 A5:1 F#5:1.5 E5:.5 D5:2 G5:1 F#5:.5 E5:.5 D5:1 B4:1 C#5:1 D5:1 E5:2 A4:1 D5:.5 E5:.5 F#5:1 A5:1 C#6:1.5 B5:.5 A5:1 F#5:1 B5:1 A5:.5 G5:.5 F#5:.5 E5:.5 C#5:1 D5:3 r:1"
B1="B5:1.5 A5:.5 G5:1 B5:1 A5:1.5 G5:.5 E5:2 A5:1 F#5:.5 G5:.5 A5:1 C#6:1 B5:3 A5:1 G5:1 B5:1 E5:1 G5:1 F#5:.5 G5:.5 F#5:.5 E5:.5 C#5:2 D5:1 F#5:1 A5:1 D6:1 C#6:2 A5:1 r:1"
CA='D Bm G A D F#m G:2 A7:2 D'.split();CB='G A F#m Bm Em A7 D A7'.split()
def prog(L,bar=4):
    o=[];t=0
    for c in L:
        q=c.split(':');d=float(q[1]) if len(q)>1 else bar;o.append((t,d,*ch(q[0])));t+=d
    return o,t
def tri(m): # 4拍の ふしを 3拍に：長い音ほど けずる
    o,_=seq(m);r=[]
    for t,n,d in o:
        b=int(t//4);q=t%4;f=lambda x:[0,.75,1,1.5,2,2.25,2.5,2.75,3][int(round(x*2))];r.append((b*3+f(q),n,max(.4,f(min(4,q+d))-f(q))))
    return r
W='Woodwinds/';Z='Strings/';BR='Brass/'
def go(name,D):
    ir=hall(2.2,2.8);sh=lambda i:one(f'VSCO 1 Percussion/varWood/maraca{i}.wav',.25)
    if name=='day': # 昼：木管と ピチカートの 行進。2回目は 飾りが ふえる
        S=Song(116,128);fl=Inst(W+'Flute/stac',hi=2200);fv=Inst(W+'Flute/susvib',hi=2200);cl=Inst(W+'Clarinet/stac',hi=1600);vp=Inst(Z+'Violin Section/Pizz',hi=1600);cp=Inst(Z+'Cello Section/pizzT',hi=700);tb=Inst(BR+'Tuba/stac',lo=28,hi=400);gl=Inst('Percussion/Glock',lo=200,hi=4500);vs=Inst(Z+'Violin Section/susVib',hi=1600);hn=Inst(BR+'F Horn/sus',hi=900)
        tr=[one(f'Percussion/Triangle6-HitM_v1_rr{i}_Sum.wav',1.2) for i in(1,2)];sn=[one(f'Percussion/Snare2-taps_v3_rr{i}_Sum.wav',.3) for i in(1,2)];bd=one('Percussion/BDrumNewhit_v3_rr1_Sum.wav',.7)
        for r in(0,1):
            o0=r*64
            for part,(ml,pg) in enumerate(((A1,CA),(B1,CB))):
                o=o0+part*32;L,_=seq(ml,o)
                for t,n,d in L:
                    if part==0: S.add('mel',fl.note(n+12,d*S.sp*.7,.10) if d<=.5 else fv.note(n+12,d*S.sp*.92,.12),t,.62,-.15);S.add('mel',cl.note(n,d*S.sp*.75,.1),t,.36,.2)
                    else: S.add('mel',vs.note(n,d*S.sp*.95,.18),t,.50,-.25);S.add('mel',fv.note(n+12,d*S.sp*.92,.12),t,.34 if r else .0,.2)
                    if r and part==0: S.add('gl',gl.note(n+12,1.2),t,.24,.35)
                P,_=prog(pg)
                for t,d,rt,pc,bs in P:
                    for k in range(int(d)):
                        b=o+t+k;lo=near([bs],40 if k%2==0 else 40)[0];S.add('bs',tb.note(lo if k%4==0 else near([pc[2] if k%4==2 else bs],38)[0],.28,.12),b,.52 if k%2==0 else 0,.05);S.add('bs',cp.note(lo+12,.5,.2),b,.42 if k%2==0 else 0,.25)
                        if k%2: 
                            for i,n in enumerate(near(pc,64)): S.add('pz',vp.note(n,.5,.2),b,.26,-.35+.2*i)
                        for i,n in enumerate(near(pc,64)[:2]): S.add('pz',vp.note(n+(12 if r else 0),.3,.2),b+.5,.13,.35-.2*i)
                    if part or r:
                        for i,n in enumerate(near(pc,57)): S.add('pad',hn.note(n,d*S.sp*.9,.4),o+t,.13,-.2+.2*i)
                    if r: # 合いの手
                        ar=near(pc,79);[S.add('gl',gl.note(ar[i%len(ar)]+(12 if i>2 else 0),.8),o+t+2.5+i*.25,.13,.4) for i in range(5)]
                for b in range(32):
                    S.add('dr',sn[b%2],o+b+(0 if b%2 else 0),.20 if b%2 else .06,.1);S.add('dr',sh(1+b%5),o+b+.5,.16,-.4)
                    if b%4==0: S.add('dr',bd,o+b,.30)
                    if b%8==7:[S.add('dr',sn[i%2],o+b+.5+i*.125,.07+.03*i,.1) for i in range(4)]
                    if b%8==0: S.add('dr',tr[b//8%2],o+b,.10,.45)
        S.out('day',D,dict(mel=(1,.5),gl=(1,.7),bs=(1,.2),pz=(1,.4),pad=(1,.7),dr=(1,.35)),ir,-18.5)
    elif name=='eve': # 夕：ゆっくりの ワルツ。はじめは ハープと オーボエ、あとから 弦
        S=Song(92,96);ob=Inst(W+'Oboe/Vib',hi=1700);hp=Inst(Z+'Harp',lo=30,hi=2200);vs=Inst(Z+'Violin Section/susVib',hi=1600);va=Inst(Z+'Viola Section/susvib',hi=1000);ce=Inst(Z+'Cello Section/susvib',lo=50,hi=700);fv=Inst(W+'Flute/susvib',hi=2200)
        for r in(0,1):
            for part,(ml,pg) in enumerate(((A1,CA),(B1,CB))):
                o=(r*2+part)*24;L=tri(ml)
                for t,n,d in L:
                    q=(ob,0,.52) if r==0 and part==0 else (fv,12,.5) if r==0 else (vs,0 if part==0 else 0,.6)
                    S.add('mel',q[0].note(n+q[1],d*S.sp*.98,.25),o+t,q[2],-.1)
                    if r and part: S.add('mel',ob.note(n-12 if n>77 else n,d*S.sp*.95,.2),o+t,.2,.3)
                P,_=prog([c.replace(':2',':1.5') for c in pg],3)
                for t,d,rt,pc,bs in P:
                    b=near([bs],45)[0];ar=[b,*[n for n in near(pc,60)]];ar+= [ar[1]+12,ar[2]+12]
                    for i in range(int(round(d*2))): S.add('hp',hp.note(ar[[0,1,2,3,4,3][i%6]],1.6,.8),o+t+i*.5,.40 if i%6==0 else .24,.25-.1*(i%4))
                    S.add('st',ce.note(b,d*S.sp*.97,.35),o+t,.26 if r else .14,.3)
                    for i,n in enumerate(near(pc,62)): S.add('st',va.note(n,d*S.sp*.97,.35),o+t,.15 if r else .06,-.3+.25*i)
        S.out('eve',D,dict(mel=(1,.9),hp=(1,.7),st=(1,.9)),ir,-20)
    elif name=='night': # 夜：きらきらの 分散和音と あたたかい 弦。ふしは ときどき 顔を出す
        S=Song(84,128);hp=Inst(Z+'Harp',lo=30,hi=2200);vs=Inst(Z+'Violin Section/susVib',hi=1600);va=Inst(Z+'Viola Section/susvib',hi=1000);pg='Bm7 G D A Bm7 G Em7 F#7'.split()+'GM7 A F#m Bm Em7 A7 D F#7'.split()
        for r in(0,1):
            P,_=prog(pg);o=r*64
            for t,d,rt,pc,bs in P:
                ar=near(pc,74);ar=ar+[ar[0]+12,ar[1]+12]
                for i in range(int(d*4)): S.add('tw',twk(ar[[0,2,1,3,2,4,3,1][i%8]]+(12 if i%16 in(5,13) else 0),.35),o+t+i*.25,.12*(1 if i%4==0 else .6),.6*np.sin(i*1.3))
                S.add('bs',sub(near([bs],38)[0],d*S.sp*.8),o+t,.22);S.add('bs',sub(near([bs],38)[0],.5),o+t+2.5,.10)
                for i,n in enumerate(near(pc,60)): S.add('st',va.note(n,d*S.sp,.6),o+t,.17,-.4+.3*i);S.add('st',vs.note(n+12,d*S.sp,.6),o+t,.08 if r else .05,.4-.3*i)
                S.add('hp',hp.note(near([bs],50)[0],2.2,.8),o+t,.3)
            L,_=seq(A1 if r==0 else B1,o+(0 if r==0 else 32));
            for t,n,d in L: S.add('mel',box(n+12,.8),t+(32 if r==0 else 0),.30,.1);S.add('mel',hp.note(n,1.5,.6),t+(32 if r==0 else 0),.28,-.1)
            for b in range(64):
                if b%4==2: S.add('dr',hat(1),o+b,.05,.3)
                S.add('dr',sh(1+b%5),o+b+.5,.07,-.4)
                if b%4==0: S.add('dr',kick(),o+b,.12)
        S.out('night',D,dict(tw=(1,.9),st=(1,.9),mel=(1,1.),bs=(1,.1),hp=(1,.8),dr=(1,.4)),ir,-20.5)
    elif name=='carou': # メリーゴーラウンド：オルゴールと 手まわしオルガンの ワルツ
        S=Song(150,96);og=Inst('Keys/Organ/Loud','',lo=60,hi=2000) if 0 else None;cl=Inst(W+'Clarinet/stac',hi=1600);fl=Inst(W+'Flute/stac',hi=2200);tb=Inst(BR+'Tuba/stac',lo=28,hi=400);gl=Inst('Percussion/Glock',lo=200,hi=4500);tr=one('Percussion/Triangle6-HitM_v1_rr1_Sum.wav',.8);K=-2
        def pipe(m,L): n=int((L+.08)*SR);t=np.arange(n)/SR;f=440*2**((m-69)/12);v=.004*np.sin(2*np.pi*6*t);x=sum(a*np.sin(2*np.pi*f*k*(t+v/k/6)) for k,a in((1,1),(2,.55),(3,.30),(4,.22),(5,.08),(6,.10)));return st((x+rng.standard_normal(n)*.03)*np.minimum(1,t/.018)*np.where(t>L,np.exp(-(t-L)/.02),1)*.22)
        for r in(0,1):
            for part,(ml,pg) in enumerate(((A1,CA),(B1,CB))):
                o=(r*2+part)*24
                for t,n,d in tri(ml):
                    if r==0: S.add('mel',box(n+12+K),o+t,.42,.0);S.add('mel',pipe(n+K,d*S.sp*.85),o+t,.10 if part else .0,.1)
                    else: S.add('mel',pipe(n+12+K,d*S.sp*.85),o+t,.32,-.1);S.add('mel',pipe(n+K,d*S.sp*.85),o+t,.22,.15);S.add('mel',gl.note(n+12+K,.8),o+t,.12,.3)
                P,_=prog([c.replace(':2',':1.5') for c in pg],3)
                for t,d,rt,pc,bs in P:
                    for k in range(int(np.ceil(d))):
                        if k==0: S.add('bs',tb.note(near([bs],41)[0]+K,.26,.1),o+t,.5);S.add('bs',pipe(near([bs],41)[0]+K,.22),o+t,.20,.2)
                        else: [S.add('ac',pipe(n+K,.12),o+t+k,.13,-.3+.3*i) for i,n in enumerate(near(pc,64))]
                        if k and r==0:[S.add('ac',box(n+12+K,.6),o+t+k,.09,.4-.3*i) for i,n in enumerate(near(pc,64))]
                    if r and d==3:[S.add('ac',pipe(near(pc,84)[i%3]+K+(0 if i<3 else 12),.09),o+t+1.5+i*.25,.10,.4) for i in range(6)]
                    S.add('dr',tr,o+t,.10,.4)
        S.out('carou',D,dict(mel=(1,.45),ac=(1,.4),bs=(1,.2),dr=(1,.4)),ir,-18)
    elif name=='parade': # ひかりの行列：四つ打ちの 電子の 行進
        S=Song(126,128);vs=Inst(Z+'Violin Section/Spic',hi=1600);tp=Inst(BR+'Trumpet/stac',hi=1300);gl=Inst('Percussion/Glock',lo=200,hi=4500);K_=kick();C=clap();cy=one('Percussion/cymbal-crash1_mf_rr1.wav',2.5);HK="A5:.5 F#5:.5 D5:.5 F#5:.5 A5:.75 B5:.25 A5:1 G5:.5 E5:.5 C#5:.5 E5:.5 G5:.75 A5:.25 G5:1 F#5:.5 D5:.5 B4:.5 D5:.5 F#5:.75 G5:.25 F#5:1 E5:.5 F#5:.5 G5:.5 A5:.5 B5:1 C#6:1"
        HP='D D A A Bm Bm G A7'.split();HP='D A Bm G:2 A7:2'.split()
        def lay(o,ml,pg,full):
            L,_=seq(ml,o)
            for t,n,d in L:
                S.add('mel',saw(n,d*S.sp*.8,3800,.09),t,.62,-.05);S.add('mel',twk(n+12,.22),t,.30,.2)
                if full: S.add('mel',tp.note(n if n<82 else n-12,min(.3,d*S.sp*.8),.1),t,.30,.25);S.add('mel',gl.note(n+12,.6),t,.10,.4)
            P,e=prog(pg)
            for t,d,rt,pc,bs in P:
                for i in range(int(d*2)): S.add('bs',sub(near([bs],38)[0]+(12 if i%2 else 0),.16),o+t+i*.5,.44,0,0)
                ar=near(pc,69);ar=ar+[ar[0]+12]
                for i in range(int(d*4)): S.add('ar',saw(ar[[0,1,2,3,2,1,3,2][i%8]],.07,3000 if full else 1600,.06,r=.05),o+t+i*.25,.24,.5 if i%2 else -.5)
                for i,n in enumerate(near(pc,62)): S.add('pad',saw(n,d*S.sp*.95,1300,.14,a=.05,s=.9),o+t,.26,-.5+.5*i)
                if full:[S.add('st',vs.note(near(pc,76)[k%3],.12,.08),o+t+k*.5+.25,.14,.3) for k in range(int(d*2))]
            return e
        for sec,(ml,pg,full) in enumerate(((HK,HP,0),(HK,HP,1),(A1,CA,1),(HK,HP,1),(HK,HP,1),(B1,CB,1))[:6]): 
            o=[0,16,32,64,80,96][sec];e=lay(o,ml,pg,full);S.add('dr',cy,o,.20,-.2)
            for b in range(int(e)):
                S.add('dr',K_,o+b,.62,0,0);S.add('dr',hat(1),o+b+.5,.22,.25,0);S.add('dr',hat(),o+b+.25,.12,-.3,0);S.add('dr',hat(),o+b+.75,.12,-.3,0)
                if b%2 and sec: S.add('dr',C,o+b,.42,0,0)
        # 太鼓に ゆずる
        for k in('pad','ar','bs'):
            b=S.b[k];t=(np.arange(len(b))/SR/S.sp)%1;b*=(1-.55*np.exp(-t/.16))[:,None]
        S.out('parade',D,dict(mel=(1,.45),ar=(1,.35),pad=(1,.4),bs=(1,0),dr=(1,.12),st=(1,.4)),ir,-16.5)
    elif name=='race': # カート・射的：木琴と 管の はや足
        S=Song(168,96);xy=Inst('Percussion/Xylo',lo=150,hi=4500);tb=Inst(BR+'Tuba/stac',lo=28,hi=400);tp=Inst(BR+'Trumpet/stac',hi=1300);vp=Inst(Z+'Violin Section/Pizz',hi=1600);cl=Inst(W+'Clarinet/stac',hi=1600);sn=[one(f'Percussion/Snare2-taps_v4_rr{i}_Sum.wav',.2) for i in(1,2)];wb=[one(f'VSCO 1 Percussion/varWood/wood_click_f{i}.wav',.15) for i in('','2')]
        M="E5:.5 G5:.5 C6:.5 G5:.5 E5:.5 G5:.5 D#5:.5 E5:.5 A5:.5 F5:.5 D5:.5 F5:.5 A5:1 G#5:1 G5:.5 E5:.5 C5:.5 E5:.5 G5:.5 A5:.5 G5:.5 E5:.5 D5:.5 E5:.5 F5:.5 F#5:.5 G5:1 r:1"
        N="C6:.5 B5:.5 A5:.5 G5:.5 A5:1 E5:1 F5:.5 G5:.5 A5:.5 B5:.5 C6:1 A5:1 G5:.5 E5:.5 G5:.5 E5:.5 D5:.5 E5:.5 D5:.5 B4:.5 C5:1 E5:1 G5:1 r:1"
        X="A5:.5 A5:.5 r:.5 A5:.5 G5:.5 F5:.5 E5:1 G5:.5 G5:.5 r:.5 G5:.5 F5:.5 E5:.5 D5:1 E5:.5 F5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 C6:.5 D6:.5 E6:1 D6:1 B5:1 G5:1"
        for sec,(m,pg) in enumerate(((M,'C F C G7'),(N,'Am F G7 C'),(M,'C F C G7'),(N,'Am F G7 C'),(X,'F C D7 G7'),(M,'C F C G7'))):
            o=sec*16;L,_=seq(m,o)
            for t,n,d in L:
                S.add('mel',xy.note(n+12,.5,.2),t,.40,-.1);S.add('mel',(tp if sec in(2,3,4) else cl).note(n if n<84 else n-12,min(.22,d*S.sp*.8),.08),t,.34,.2)
            P,_=prog(pg.split())
            for t,d,rt,pc,bs in P:
                for k in range(4):
                    b=o+t+k
                    if k%2==0: S.add('bs',tb.note(near([bs if k==0 else pc[2]],41)[0],.18,.08),b,.55)
                    else:[S.add('pz',vp.note(n,.3,.15),b,.28,-.3+.25*i) for i,n in enumerate(near(pc,64))]
                    S.add('dr',sn[k%2],b,.10 if k%2==0 else .28,.1);S.add('dr',sn[1],b+.5,.10,.1);S.add('dr',wb[k%2],b+.5,.12,-.4)
        S.out('race',D,dict(mel=(1,.3),bs=(1,.15),pz=(1,.3),dr=(1,.2)),ir,-18)
    elif name=='ghost': # お化け屋敷：止まりかけの オルゴールと 低い弦
        S=Song(66,64);ce=Inst(Z+'Cello Section/susvib',lo=50,hi=700);vt=Inst(Z+'Violin Section/Trem',hi=1600);bw=[one(f'Percussion/susCymb1-bow-{i}.wav',5) for i in(1,2,3)];gg=one('Percussion/gongHit_p.wav',6);M,_=seq("A5:1 D6:.5 E6:.5 F6:1 A6:1 F6:1.5 E6:.5 D6:2 G6:1 F6:.5 E6:.5 D6:1 Bb5:1 C#6:1 D6:1 E6:2")
        for r in range(4):
            o=r*16
            for t,n,d in M:
                if (r==1 and t>9) or (r==3 and t<6): continue
                S.add('bx',box(n-(12 if r==2 else 0),.8),o+t+(.0 if r!=3 else (t-6)*.10),.24,.3*np.sin(t+r),.02)
            for i,(c,d) in enumerate((('Dm',8),('Gm',4),('C#dim',4))):
                _,pc,bs=ch(c);b=o+[0,8,12][i];S.add('lo',ce.note(near([bs],38)[0],d*S.sp,.9),b,.34);S.add('lo',ce.note(near([pc[1]],50)[0],d*S.sp,.9),b,.14,-.4)
                if r%2:[S.add('hi',vt.note(n+(1 if q==1 and i==2 else 0),d*S.sp,.8),b,.05,-.5+.5*q) for q,n in enumerate(near(pc,81))]
            S.add('fx',bw[r%3],o+5,.10,.6*(-1)**r)
            if r%2==0: S.add('fx',gg,o,.16)
        S.out('ghost',D,dict(bx=(1,1.3),lo=(1,.8),hi=(1,1.),fx=(1,1.)),hall(4,1.4),-21.5)
if __name__=="__main__":
  for n in sys.argv[1:-1]: go(n,sys.argv[-1])
