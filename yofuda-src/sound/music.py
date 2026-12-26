# 夜札の 曲：弱音器つきトランペット・ピアノ・弦バス・ブラシの 静かなジャズと、勝ち負けの 短い曲。旋律も 進行も ここで 作る。録音は VSCO 2 CE（CC0）
# env VS=録音の置き場 DST=出力   python3 music.py 曲名…
import numpy as np,os,sys,re,glob,subprocess,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
VS=os.environ['VS'];DST=os.environ['DST'];SR=44100;os.makedirs(DST,exist_ok=True)
NN=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def nn(s):a=re.match(r'([A-G])([#b]?)(-?\d)',s);return NN[a[1]]+(a[2]=='#')-(a[2]=='b')+12*int(a[3])+12
CA={}
def rd(f):
    if f not in CA:
        x,s=sf.read(f,dtype='float32',always_2d=True);a=np.abs(x).max(1);t=int(np.argmax(a>a.max()*.02));x=x[max(0,t-150):];CA[f]=x/(a.max()+1e-6)
    return CA[f]
PI={};BA={}
for f in glob.glob(VS+'/Keys/Upright Nr1/*.wav'):a=re.search(r'UR1_([A-G]#?)(\d)_(pp|mf|f)_',f);a and PI.setdefault(nn(a[1]+a[2]),{}).setdefault(a[3],[]).append(f)
for f in glob.glob(VS+'/Strings/Solo Contrabass/Pizz/*.wav'):a=re.search(r'Pizz_([A-G]#?)(\d)_v(\d)',f);BA.setdefault(nn(a[1]+a[2]),{}).setdefault('pp' if a[3]=='1' else 'f',[]).append(f)
def pitchof(f):   # 名前の 高さが 本当か はかる
    x=rd(f)[:,0][3000:40000];F=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<18));q=np.fft.rfftfreq(1<<18,1/SR);H=np.zeros(60)
    for i in range(60):h=[(k+1)*440*2**((i+20-69)/12) for k in range(6)];H[i]=sum(np.log(1e-4+F[(q>v*.985)&(q<v*1.015)].max()) for v in h)
    return int(H.argmax()+20)
class Mix:
    def __init__(s,bpm,beats):s.b=60/bpm;s.N=int(beats*s.b*SR);s.L=np.zeros((s.N+SR*7,2),np.float32);s.W=np.zeros_like(s.L)
    def put(s,x,t,g,pan,wet):i=max(0,int(t*SR));n=min(len(x),len(s.L)-i);q=x[:n]*g*np.array([1-max(0,pan),1+min(0,pan)],np.float32);s.L[i:i+n]+=q;s.W[i:i+n]+=q*wet
    def ply(s,bank,p,t,d,vel,g,pan,wet,oct=0,rel=.25):
        k=min(bank,key=lambda a:abs(a-p));V=bank[k];w='f' if vel>.82 and 'f' in V else 'mf' if vel>.50 and 'mf' in V else 'pp' if 'pp' in V else list(V)[0];x=rd(V[w][rng.integers(len(V[w]))]);r=2**((p-k)/12);n=int(min((len(x)-2)/r,(d+rel)*SR));i=np.arange(n)*r;j=i.astype(int);f=(i-j)[:,None];y=x[j]*(1-f)+x[j+1]*f;e=min(n,int(rel*SR));y=y.astype(np.float32);y[-e:]*=(np.linspace(1,0,e)**1.6)[:,None].astype(np.float32);s.put(y,t,g*(.35+.65*vel),pan,wet)
def sw(b,a=.64):q=np.floor(b);f=b-q;return q+(f/.5*a if f<=.5 else a+(f-.5)/.5*(1-a))
# 和音の 中身（根音からの 半音）: 左手は 根音を ぬいた 4声
Q={'m9':([3,7,10,14],[0,2,3,5,7,9,10]),'9':([4,10,14,21],[0,2,4,5,7,9,10]),'M9':([4,7,11,14],[0,2,4,6,7,9,11]),'13b9':([4,10,13,21],[0,1,3,4,6,7,9,10]),'m7b5':([3,6,10,15],[0,1,3,5,6,8,10]),'69':([4,9,14,19],[0,2,4,7,9]),'m69':([3,9,14,19],[0,2,3,5,7,9])}
def voic(root,q,lo=52):
    v=sorted(((root+i-lo)%12)+lo for i in Q[q][0]);
    return v
S={ # (根音, 種類, 拍)  題：m0 夜の入口（題名・ゆっくり）／m1 緑の卓（対戦）／m2 くゆる（対戦、短調で はずむ）
 'm0':dict(bpm=66,ch=[('C','m9',4),('F','9',4),('Bb','M9',4),('Eb','M9',4),('A','m7b5',4),('D','13b9',4),('G','m69',4),('G','13b9',4),('C','m9',4),('F','13b9',4),('Bb','69',4),('Eb','M9',4),('A','m7b5',4),('D','13b9',4),('G','m9',4),('G','13b9',4)],rep=3,seed=5,den=.50,lead='hc',mo=[[(0,2.5,1),(2.5,.5,2),(3,1,3),(4,3,2),(7,.5,1),(7.5,.5,0)],[(0,1.5,2),(1.5,.5,3),(2,2,2),(4,3.5,1)]]),
 'm1':dict(bpm=104,ch=[('G','m9',4),('C','9',4),('F','M9',4),('Bb','M9',4),('E','m7b5',4),('A','13b9',4),('D','m9',4),('D','13b9',4),('G','m9',4),('C','13b9',4),('A','m9',4),('D','13b9',4),('G','m9',4),('C','9',4),('F','69',4),('D','13b9',4)],rep=6,seed=41,den=.66,lead='pt',mo=[[(.5,.5,1),(1,.5,2),(1.5,1.5,3),(3.5,.5,2),(4,2.5,1)],[(0,1,2),(1.5,.5,1),(2,.5,0),(2.5,1,1),(4.5,3,2)]]),
 'm2':dict(bpm=122,ch=[('D','m69',4),('D','m9',4),('Bb','9',4),('A','13b9',4),('D','m69',4),('G','9',4),('E','m7b5',4),('A','13b9',4),('G','m9',4),('C','9',4),('F','M9',4),('Bb','M9',4),('E','m7b5',4),('A','13b9',4),('D','m69',4),('A','13b9',4)],rep=7,seed=77,den=.74,lead='tp',mo=[[(0,.5,0),(.5,1,2),(1.5,.5,1),(2.5,1,3),(4,.5,2),(4.5,2,1)],[(.5,.5,3),(1,.5,2),(1.5,2,1),(4,1,0),(5.5,2,2)]])}
def make(name):
    global rng
    c=S[name];rng=np.random.default_rng(c['seed']);ch=c['ch']*c['rep'];N=sum(x[2] for x in ch);M=Mix(c['bpm'],N);b=M.b;T=lambda x:sw(x)*b;J=lambda s=.010:rng.normal()*s;slow=c['bpm']<90
    # 主題の 節：2小節の 動機を 作り、進行に合わせて 音をえらぶ（同じ形が もどって来るので 覚えやすい）
    mo=c['mo'];LD=c['lead'];beat=0;last=72;pb=None
    for i,(r,q,l) in enumerate(ch):
        R=nn(r+'0')%12;chor=i//16;sec=(i%16)//8;nx=ch[(i+1)%len(ch)];v=voic(R+48,q,51 if (i%2) else 52)
        # 左手
        for (o,d,vel) in ([(0,2.6,.42),(2.5,1.2,.34)] if slow else [[(0,1.1,.46),(1.5,.5,.40)],[(.5,.4,.40),(2,1.4,.46)],[(1.5,2,.44)]][rng.integers(3)]):
            for k,p in enumerate(v):M.ply(PI,p,T(beat+o)+J()+k*.006,d*b,vel+rng.normal()*.04,.30,-.12,.32)
        # バス：根音 → 音階 → 次の根音へ 半音で
        lo=lambda p:((p-28)%12)+28;root=lo(R);nr=lo(nn(nx[0]+'0')%12);seq=[(0,root,1.9),(2,root+7 if root<34 else root-5,1.4),(3.5,nr+rng.choice([-1,1]),.45)] if slow and rng.random()<.62 else [(0,root,.95),(1,root+Q[q][0][0]%12 if rng.random()<.6 else root+2,.95),(2,root+7 if root<35 else root-5,.95),(3,nr+rng.choice([-1,1,2]),.92)]
        for o,p,d in seq:M.ply(BA,int(p)+BO,beat*b+o*b+J(.007) if o==int(o) else T(beat+o),d*b,.72+rng.random()*.25,.78,.10,.12,rel=.09)
        # 右手
        if (chor%4!=2 or slow):
            sc=[p for p in range(62,87) if (p-R)%12 in Q[q][1]];ct=[p for p in sc if (p-R)%12 in [x%12 for x in Q[q][0]]]
            if chor%2==0: # 主題
                for (o,d,h) in mo[(i//2)%2 if i%8<6 else 1]:
                    if (o>=4)!=(i%2==1):continue
                    L=ct if d>=1 else sc;tg=[69,72,76,79][h]+(2 if sec else 0);p=min(L,key=lambda a:abs(a-tg)+(.6 if a==last else 0));w=LD[(chor//2)%2]
                    if w=='p':M.ply(PI,p,T(beat+o%4)+J()+.012,d*b*1.02,.66+.12*(d>1)+rng.normal()*.05,.52,.16,.34)
                    else:M.ply(CL if w=='c' else TR,p-(12 if p>72 else 0),T(beat+o%4)+J()+.02,d*b*.98,.55+.12*(d>1)+rng.normal()*.05,.40 if w=='c' else .34,.20,.55,rel=.14)
                    last=p
                    if d>=2 and rng.random()<.5:M.ply(PI,min(ct,key=lambda a:abs(a-(p-4))+99*(a>=p)),T(beat+o%4)+J()+.012,d*b,.45,.34,.16,.34)
            else: # くずす
                o=0. if rng.random()<.6 else .5
                while o<4:
                    if rng.random()<c['den']:
                        L=ct if o%1==0 else sc;tg=last+rng.choice([-3,-2,-1,1,2,3,5,-5],p=[.12,.2,.17,.17,.15,.09,.06,.04]);tg=min(84,max(65,tg+(70-last)*.12));p=min(L,key=lambda a:abs(a-tg));d=.5 if rng.random()<.72 else 1
                        if rng.random()<.10:M.ply(PI,p-1,T(beat+o)-.055,.06,.4,.36,.16,.3)
                        M.ply(PI,p,T(beat+o)+J(),d*b*.98,(.72 if o%1 else .60)+rng.normal()*.07,.50,.16,.34);last=p;o+=d
                    else:o+=.5
        # ブラシ：こする音＋2・4拍の シンバル
        for k in range(4):
            t=(beat+k)*b;n=int(b*.95*SR);w=sosfilt(BS,rng.normal(size=n))*np.sin(np.linspace(0,np.pi,n))**1.4;M.put(np.repeat(w[:,None],2,1).astype(np.float32),t+J(.004),.030 if k%2 else .021,-.25+.1*k,.15)
            if k%2:M.put(rd(rng.choice(TP))[:int(.25*SR)],t+J(.004),.085,.1,.2)
            for o in ([0,.5] if k%2 and not slow else [0]):x=rd(rng.choice(CY));m=int(1.4*SR);y=(x[:m]*np.exp(-np.arange(min(m,len(x)))/SR*2.4)[:,None]).astype(np.float32);M.put(y,T(beat+k+o)+J(.005),.050+.014*(k%2),.35,.2)
        beat+=l
    n=int(1.5*SR);ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/SR*4.6)[:,None];ir=sosfilt(butter(1,[180,4200],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(M.W[:,k],ir[:,k])[:len(M.L)] for k in (0,1)],1);x=M.L+w*.55;x[:len(x)-M.N]+=x[M.N:];x=x[:M.N]
    # 店の 小さな スピーカーらしく すこし 丸く
    x=sosfilt(butter(1,9500,fs=SR,output='sos'),sosfilt(butter(2,48,'high',fs=SR,output='sos'),x,axis=0),axis=0);r=np.sqrt((x**2).mean());x=np.tanh(x*.115/r*1.05);print(name,round(M.N/SR,1),'秒 最大',round(np.abs(x).max(),2),'平均',round(20*np.log10(np.sqrt((x**2).mean())),1));sf.write('/tmp/'+name+'.wav',x,SR);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/'+name+'.wav','-b:a','112k',f'{DST}/{name}.mp3']);os.remove('/tmp/'+name+'.wav')
BS=butter(2,[900,5200],'band',fs=SR,output='sos');CY=glob.glob(VS+'/Percussion/susCymb1-hitstick_pp*')+glob.glob(VS+'/Percussion/susCymb1-hitstick_mp*');TP=glob.glob(VS+'/Percussion/Snare2-taps_v[12]*')
def bank(pat,rx,vm):
    B={}
    for f in glob.glob(VS+pat):
        a=re.search(rx,f)
        if a:B.setdefault(nn(a[1]+a[2]),{}).setdefault(vm(a[3] if a.lastindex>2 else ''),[]).append(f)
    return B
def fit(B,n,ref):   # 名前の 高さと 本当の 高さの ずれ（オクターブ・移調）を はかって 合わせる
    D=[]
    for k in list(B)[:7]:D.append(pitchof(B[k][list(B[k])[0]][0])-k)
    d=round(float(np.median(D))/12)*12;print(n,'ずれ',D,'→',d);return {k+d:v for k,v in B.items()}
rng=np.random.default_rng(0);PI=fit(PI,'ピアノ',0);BA=fit(BA,'弦バス',0);BO=0
TR=fit(bank('/Brass/Trumpet/harmonM-sus/*.wav',r'sus_([A-G]#?)(\d)_v(\d)',lambda v:'mf' if v=='1' else 'f'),'トランペット',0)
CL=fit(bank('/Woodwinds/Clarinet/susLong/*.wav',r'_([A-G]#?)(\d)_v(\d)',lambda v:'mf' if v=='1' else 'f'),'クラリネット',0)
ST=fit(bank('/Brass/Trumpet/stac/*.wav',r'_([A-G]#?)(\d)_v(\d)',lambda v:'mf' if v=='1' else 'f'),'短いトランペット',0)
TB=fit(bank('/Brass/Tenor Trombone/*/*.wav',r'_([A-G]#?)(\d)_v(\d)',lambda v:'mf' if v=='1' else 'f'),'トロンボーン',0)
HP=fit(bank('/Strings/Harp/*.wav',r'_([A-G]#?)(\d)_()',lambda v:'mf'),'ハープ',0)
GL=fit(bank('/Percussion/Glock/*.wav',r'_([A-G]#?)(\d)()\.',lambda v:'mf'),'鉄琴',0)
print('音の 数',len(TR),len(CL),len(ST),len(TB),len(HP),len(GL))
def jingle(n):
    global rng
    rng=np.random.default_rng(3);P=lambda *a:[nn(x) for x in a];M=Mix(120,{'win':4,'big':9,'lose':5,'rank':8,'start':3}[n]);b=.5
    br=lambda ps,t,d,v,g=.34:[M.ply(ST if d<.3 and p>58 and ST else TB if p<60 and TB else TR,p,t+k*.004,d,v,g,(-.25,.1,.3,-.05,.2)[k%5],.5,rel=.10) for k,p in enumerate(ps)]
    hit=lambda t,g:[M.put(rd(rng.choice(CY))[:int(2*SR)],t,g,.2,.4),M.put(rd(rng.choice(TP))[:int(.3*SR)],t,g*1.4,-.1,.3)]
    if n=='win':      # 小さな 勝ち：ピアノと 弱音器で 4つ
        for i,(p,d) in enumerate(zip(P('G4','B4','D5','G5'),(.17,.17,.17,.9))):M.ply(PI,p,i*.115,d,.75,.5,.1,.35);M.ply(TR,p-12 if p>76 else p,i*.115,d,.6,.26,.2,.5)
        for p in P('F3','B3','E4','A4'):M.ply(PI,p,.345,1.1,.6,.34,-.1,.35)
        M.ply(BA,nn('G1'),.345,.9,.9,.8,0,.1);hit(.345,.12)
    if n=='big':      # 大きな 勝ち：金管の 決め
        T3=[(P('G3','B3','D4','G4'),0,.14),(P('G3','B3','D4','G4'),.18,.10),(P('A3','C4','F4','A4'),.36,.14),(P('B3','D4','G4','B4'),.62,.40),(P('Eb3','G3','Bb3','Eb4','G4'),1.20,.34),(P('F3','A3','C4','F4','A4'),1.62,.34),(P('G3','B3','D4','G4','B4','D5'),2.06,1.5)]
        for ps,t,d in T3:br(ps,t,d,.95);hit(t,.13 if d<.3 else .22)
        for i,p in enumerate(P('G4','B4','D5','G5','B5','D6','G6')):M.ply(GL or PI,p,2.06+i*.055,.8,.8,.20,.3,.5);M.ply(HP or PI,p-12,1.85+i*.045,1.2,.8,.4,-.3,.5)
        for t,p in((0,'G1'),(.62,'G1'),(1.2,'Eb2'),(1.62,'F2'),(2.06,'G1')):M.ply(BA,nn(p),t,.5,.95,.9,0,.1)
    if n=='lose':     # 負け：下がる トランペットと ひくい ピアノ
        for i,(p,d) in enumerate(zip(P('D4','C#4','C4','B3'),(.30,.30,.30,1.2))):M.ply(TR,p,i*.34,d,.55,.36,.15,.6)
        for p in P('G2','F3','Bb3','Db4'):M.ply(PI,p,1.02,1.4,.5,.4,-.1,.4)
        M.ply(BA,nn('G1'),1.02,1.2,.8,.8,0,.1)
    if n=='rank':     # 段が 上がった
        for i,(q,t) in enumerate(((P('C4','E4','G4'),0),(P('D4','F#4','A4'),.30),(P('E4','G#4','B4'),.60),(P('F4','A4','C5','E5'),.95))):br(q,t,.22 if i<3 else 1.3,.9,.30);hit(t,.12)
        for i,p in enumerate(P('C5','E5','G5','B5','C6','E6')):M.ply(GL or PI,p,.95+i*.07,1,.8,.24,.3,.5)
        for t,p in((0,'C2'),(.3,'D2'),(.6,'E2'),(.95,'F1')):M.ply(BA,nn(p),t,.6,.95,.9,0,.1)
    if n=='start':    # 試合の はじめ：低音から 和音へ
        for i,p in enumerate(P('G1','D2')):M.ply(BA,p,i*.16,.3,.9,.9,0,.1)
        for p in P('F3','Bb3','D4','A4'):M.ply(PI,p,.36,1.0,.62,.42,0,.4)
        hit(.36,.12)
    n1=int(1.2*SR);ir=rng.normal(size=(n1,2))*np.exp(-np.arange(n1)/SR*5)[:,None];ir=sosfilt(butter(1,[180,5200],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(M.W[:,k],ir[:,k])[:len(M.L)] for k in(0,1)],1);x=(M.L+w*.6)[:M.N+SR];a=np.abs(x).max();x=x/a*.80;e=int(.6*SR);x[-e:]*=np.linspace(1,0,e)[:,None];sf.write(f'/tmp/j_{n}.wav',x,SR);subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/j_{n}.wav','-b:a','128k',f'{DST}/j_{n}.mp3']);os.remove(f'/tmp/j_{n}.wav');print('短い曲',n,round(len(x)/SR,1))
for n in sys.argv[1:] or [*S,'jingles']:
    if n=='jingles':[jingle(k) for k in('win','big','lose','rank','start')]
    else:make(n)
