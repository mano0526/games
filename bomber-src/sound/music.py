# 曲：明るい 電子音と ピアノ（録音は Salamander Grand Piano、Alexander Holm、CC BY 3.0。npm の @audio-samples/piano-mp3-velocity8・14）。旋律も 進行も ここで 書いた 自作
# PN=録音の置き場 TMP=作業場所 python3 music.py 曲名 出力先
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../../fall-src/sound')
from lib import *
import sys,soundfile as sf
PN=os.environ['PN'];CA={};NM=[('A',0),('C',3),('D#',6),('F#',9)]
def piano(m,v,d):# 3半音ごとの 録音を いちばん 近い所から
    V=14 if v>.62 else 8;i=max(0,min(29,round((m-21)/3)));b=21+i*3;n=['A','C','D#','F#'][i%4]+str((b//12)-1);f=f'{PN}/audio-samples-piano-mp3-velocity{V}-1.0.5/package/audio/{n}v{V}.mp3'
    if f not in CA:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-t','4','-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float);a=np.abs(x).max(1);x=x[max(0,int(np.argmax(a>a.max()*.05))-40):];CA[f]=x/a.max()
    x=CA[f];r=2**((m-b)/12);n=min(int((len(x)-2)/r),int((d+.22)*SR));k=np.arange(n)*r;j=k.astype(int);y=x[j]+(x[j+1]-x[j])*(k-j)[:,None];q=int(.2*SR);y[-q:]*=np.linspace(1,0,min(q,n))[:,None];return y*(.35+.65*v)
MJ=[0,2,4,5,7,9,11];MN=[0,2,3,5,7,8,10]
def deg(k,sc,d):o,i=divmod(d-1,7);return k+sc[i]+12*o
# 旋律：1小節を | で 区切る。「度数.8分の数」 r=休み
S={
'menu':dict(bpm=122,k=62,sc=MJ,sw=.10,lead='soft',arp='pluck',A=['1','5','6','4','1','5','4','5'],B=['6','3','4','1','6','3','2','5'],
 a='3.1 5.1 r.1 5.1 8.2 7.1 5.1|6.1 7.1 r.1 5.1 5.4|8.1 7.1 r.1 6.1 5.2 3.1 5.1|6.6 r.2|3.1 5.1 r.1 5.1 8.2 9.1 10.1|9.1 7.1 r.1 5.1 9.4|8.1 6.1 r.1 8.1 10.2 8.2|9.3 7.1 5.4',
 b='10.3 9.1 8.2 6.2|7.3 5.1 3.4|6.1 8.1 r.1 8.1 10.2 9.1 8.1|5.6 r.2|10.3 9.1 8.2 10.2|12.3 10.1 7.4|9.1 8.1 6.1 8.1 9.2 11.2|9.4 r.4'),
'b1':dict(bpm=150,k=65,sc=MJ,sw=0,lead='pulse',arp='sq',A=['1','1','4','5','1','6','4','5'],B=['4','5','3','6','4','5','1','1'],
 a='5.1 r.1 5.1 8.1 r.1 8.1 9.1 10.1|r.1 9.1 8.1 5.1 r.1 5.3|6.1 r.1 6.1 8.1 r.1 8.1 10.1 8.1|9.2 7.1 5.1 r.4|5.1 r.1 5.1 8.1 r.1 8.1 9.1 10.1|r.1 12.1 10.1 8.1 r.1 10.3|8.1 r.1 6.1 8.1 r.1 9.1 r.1 10.1|9.1 9.1 r.1 9.1 11.2 9.2',
 b='13.2 12.1 11.1 10.1 8.1 r.1 6.1|11.2 9.1 7.1 9.4|10.2 9.1 7.1 5.1 7.1 r.1 9.1|8.4 6.4|13.2 12.1 11.1 10.1 11.1 r.1 13.1|14.2 12.1 11.1 9.4|10.1 10.1 r.1 8.1 9.1 r.1 7.1 r.1|8.4 r.4'),
'b2':dict(bpm=138,k=60,sc=MJ,sw=.14,lead='whistle',arp='pluck',A=['1','6','2','5','1','6','4','5'],B=['4','1','2','5','4','3','2','5'],
 a='5.1 6.1 5.1 3.1 5.2 8.2|r.1 8.1 9.1 8.1 6.4|6.1 8.1 9.1 11.1 10.1 9.1 8.1 6.1|7.2 9.1 5.1 r.4|5.1 6.1 5.1 3.1 5.2 8.2|r.1 10.1 9.1 8.1 13.4|12.1 10.1 8.1 6.1 8.2 10.2|9.2 9.1 11.1 9.4',
 b='13.1 r.1 13.1 11.1 r.1 11.1 13.2|12.1 r.1 12.1 10.1 8.4|9.1 r.1 9.1 11.1 r.1 11.1 9.2|7.2 9.2 12.4|13.1 r.1 13.1 15.1 r.1 13.1 11.2|12.1 10.1 9.1 7.1 10.4|9.1 9.1 11.1 13.1 r.1 11.1 9.2|12.4 9.4'),
'b3':dict(bpm=146,k=57,sc=MN,sw=0,lead='saw',arp='bell',A=['1','1','6','7','1','4','6','7'],B=['6','7','3','4','6','7','1','1'],
 a='8.3 12.3 11.2|10.1 9.1 r.1 10.1 8.4|r.1 10.1 12.1 13.1 r.1 12.1 10.2|11.6 9.2|8.3 12.3 15.2|14.1 13.1 r.1 12.1 11.4|r.1 10.1 12.1 13.1 r.1 15.1 13.2|14.4 11.4',
 b='13.2 12.1 13.1 15.2 13.2|14.2 13.1 14.1 16.2 14.2|12.3 14.1 17.2 14.2|15.6 r.2|13.2 12.1 13.1 15.2 17.2|18.2 16.1 14.1 11.4|12.1 12.1 r.1 12.1 15.2 12.2|15.4 r.4'),
'b4':dict(bpm=142,k=67,sc=MJ,sw=0,lead='bell',arp='music',A=['1','4','1','5','6','4','2','5'],B=['4','3','4','3','2','3','4','5'],
 a='1.2 5.2 3.1 5.1 8.2|6.2 8.2 6.1 8.1 4.2|5.2 8.2 10.1 9.1 8.2|7.4 5.4|10.2 8.1 6.1 8.4|10.2 8.1 6.1 11.4|9.1 8.1 6.1 4.1 6.2 9.2|7.2 8.1 9.1 5.4',
 b='8.3 10.1 13.2 10.2|9.3 7.1 5.4|8.3 10.1 13.2 15.2|14.3 12.1 10.4|9.1 11.1 13.1 11.1 9.2 6.2|10.1 12.1 14.1 12.1 10.2 7.2|8.2 10.2 11.2 13.2|12.4 9.4'),
'b5':dict(bpm=156,k=62,sc=MJ,sw=.06,lead='pulse',arp='pluck',A=['1','1','5','1','4','1','2','5'],B=['6','6','3','3','4','4','5','5'],
 a='8.1 8.1 r.1 6.1 5.2 3.2|5.1 6.1 r.1 5.1 8.4|9.1 9.1 r.1 8.1 9.2 10.2|12.3 10.1 8.4|13.1 13.1 r.1 12.1 10.2 8.2|10.1 9.1 r.1 8.1 5.4|6.1 6.1 r.1 8.1 9.2 6.2|9.1 r.1 9.1 r.1 12.4',
 b='13.1 r.1 10.1 r.1 13.1 12.1 10.2|13.1 r.1 10.1 r.1 8.4|12.1 r.1 10.1 r.1 12.1 10.1 9.2|10.1 r.1 7.1 r.1 5.4|8.1 9.1 10.1 12.1 13.2 10.2|15.3 13.1 13.4|12.1 12.1 r.1 12.1 14.2 12.2|16.4 12.4'),
'b6':dict(bpm=152,k=62,sc=MN,sw=0,lead='saw',arp='sq',A=['1','7','6','7','1','7','4','5'],B=['4','1','6','3','4','1','7','7'],
 a='8.1 8.1 r.1 8.1 r.1 10.1 8.2|7.1 7.1 r.1 7.1 r.1 9.1 7.2|6.1 6.1 r.1 8.1 r.1 10.1 12.2|11.2 9.1 7.1 11.4|12.1 12.1 r.1 12.1 r.1 14.1 12.2|11.1 11.1 r.1 11.1 r.1 13.1 11.2|11.2 10.1 9.1 8.2 11.2|12.4 9.4',
 b='11.2 12.1 11.1 15.4|12.2 10.1 8.1 12.4|13.2 12.1 13.1 15.2 17.2|14.6 r.2|11.2 12.1 11.1 18.4|17.2 15.1 12.1 15.4|14.1 r.1 11.1 r.1 14.1 r.1 16.1 r.1|14.4 r.4')}
def voice(k,m,d,v):
    n=int((d+.10)*SR);t=np.arange(n)/SR;f=hz(m);vb=1+.005*np.sin(2*np.pi*5.4*t)*np.clip((t-.12)/.2,0,1)
    if k=='pulse':x=(.7*pulse(f*vb,t,.25)+.45*pulse(f*vb*1.005,t,.5,12))*env(n,.006,.35,.55,.08);x=filt(x,4800)
    elif k=='soft':x=(np.sin(2*np.pi*np.cumsum(f*vb)/SR)+.35*np.sin(4*np.pi*np.cumsum(f*vb)/SR)+.18*pulse(f*vb,t,.5,9))*env(n,.012,.5,.6,.09)*.75
    elif k=='bell':x=(bell(f*2,t,.5)*.4+bell(f,t,.45)*.6+.12*pulse(f,t,.5,7)*env(n,.005,.3,.3,.08))
    elif k=='whistle':x=(np.sin(2*np.pi*np.cumsum(f*2*vb)/SR)*.55+.4*pulse(f*vb,t,.3,14)*.8+.03*filt(noise(n),[2000,6000],'band'))*env(n,.015,.4,.6,.08);x=filt(x,6000)
    else:x=sum(saw(f*vb*(1+q),t,0,16) for q in(-.006,0,.007))*.38*env(n,.008,.4,.6,.09);x=filt(x,4200)
    return x*v
def arpv(k,m,d,v):
    n=int((d+.12)*SR);t=np.arange(n)/SR;f=hz(m)
    if k=='pluck':x=filt(saw(f,t,0,14)*np.exp(-t/.09),3500)
    elif k=='sq':x=filt(pulse(f,t,.125,16)*env(n,.003,.10,.12,.05),4200)
    elif k=='bell':x=bell(f,t,.22,.6)*.8
    else:x=bell(f*2,t,.25,1.2)*.55
    return x*v
def make(name,out):
    c=S[name];b=60/c['bpm'];e=b/2;k0=c['k'];sc=c['sc'];form=['A','A2','B','A3'];bars=8*len(form);N=int(bars*4*b*SR);B={q:np.zeros((N+SR*4,2)) for q in('lead','pno','arp','bass','dr','pad')}
    r=np.random.default_rng(len(name)*7+c['bpm'])
    def put(q,t,x,pan=0,g=1):
        x=st(np.asarray(x));i=max(0,int(t*SR));B[q][i:i+len(x)]+=x*g*np.array([1-max(0,pan),1+min(0,pan)])
    sw=lambda s16:(s16*b/4)+(c['sw']*b/2 if s16%2 else 0)   # 16分の はね
    def crash(t,g):t2=np.arange(int(1.4*SR))/SR;put('dr',t,filt(r.normal(size=(len(t2),2)),[3500,14000],'band')*np.exp(-t2/.35)[:,None]*g)
    kt=np.arange(int(.32*SR))/SR;KICK=np.sin(2*np.pi*np.cumsum(48+130*np.exp(-kt/.022))/SR)*np.exp(-kt/.13)*1.0+np.exp(-kt/.003)*.2*r.normal(size=len(kt))
    s2=np.arange(int(.22*SR))/SR;SN=lambda:filt(r.normal(size=len(s2)),[900,9000],'band')*np.exp(-s2/.06)*.62+np.sin(2*np.pi*np.cumsum(180+90*np.exp(-s2/.012))/SR)*np.exp(-s2/.05)*.45
    HT=lambda d:filt(r.normal(size=int(.12*SR)),7500,'high')*np.exp(-np.arange(int(.12*SR))/SR/d)
    for fi,F in enumerate(form):
        ch=c['B'] if F=='B' else c['A'];ml=(c['b'] if F=='B' else c['a']).split('|')
        for i in range(8):
            t0=(fi*8+i)*4*b;d0=int(ch[i]);R=deg(k0,sc,d0);tri=[deg(k0,sc,d0+q) for q in(0,2,4)];sv=tri+[deg(k0,sc,d0+6)] if F=='B' and i%2==0 else tri
            # 旋律
            p=0
            for x in ml[i].split():
                a,l=x.split('.');l=int(l)
                if a!='r':
                    m=deg(k0,sc,int(a));tt=t0+sw(p*2);v=.9 if p%4==0 else .78;dd=l*e*.92
                    if F!='A2':put('lead',tt,voice(c['lead'],m,dd,v),.05)
                    if F in('A2','A3','B'):
                        put('pno',tt+r.normal()*.003,piano(m+12 if m<72 else m,.82 if F=='A2' else .6,dd*1.1),-.1,1.25 if F=='A2' else .6)
                        if F=='A2':put('pno',tt+r.normal()*.003,piano(m if m<72 else m-12,.6,dd*1.1),-.1,.6)
                    if F=='A3':# はもり：3度下
                        put('lead',tt,voice(c['lead'],deg(k0,sc,int(a)-2),dd,v*.42),-.3)
                p+=l
            # ピアノの 和音（はずむ うら拍）
            pat=[(0,2),(3,1),(6,2),(8,1),(11,2),(14,2)] if F!='B' else [(0,4),(4,2),(6,4),(10,2),(12,4)]
            for s,l in pat:
                for m in sv:
                    m2=(m-55)%12+55;put('pno',t0+sw(s)+r.normal()*.003,piano(m2,.5+.12*(s in(0,8)),l*b/4*.8),-.22,.34)
            # ベース：オクターブで はねる
            lo=(R-33)%12+33
            BP=[(0,2,0),(3,1,0),(4,1,12),(6,2,0),(8,1,0),(10,1,12),(11,1,0),(12,1,12),(14,2,7)] if F!='B' else [(0,3,0),(3,3,12),(6,2,0),(8,3,0),(11,3,12),(14,2,0)]
            for s,l,o_ in BP:
                if fi==0 and i<4 and s in(3,11):continue
                m=lo+o_;m=m+(0 if o_!=7 else 0)
                n=int(l*b/4*.88*SR);t=np.arange(n)/SR;put('bass',t0+sw(s),filt((.62*pulse(hz(m),t,.36,16)+.8*np.sin(2*np.pi*hz(m)*t))*env(n,.003,.13,.42,.02),(1000+700*(F=='A3'))))
            # きらきら 分散和音
            if F!='A' or i>=4:
                sq=[0,1,2,3,2,1,2,3] if F!='B' else [3,2,1,0,1,2,3,2]
                for s in range(16):
                    if F=='A2' and s%2:continue
                    n0=sq[s%8];q=tri[n0%3]+12*(1+n0//3);put('arp',t0+sw(s),arpv(c['arp'],q if q<96 else q-12,b/4,.55 if s%4==0 else .4),.35 if s%2 else -.35)
            # 和音の 敷き物
            n=int(4*b*SR);t=np.arange(n)/SR
            if F in('B','A3'):
                for j,m in enumerate(sv):
                    m2=(m-60)%12+60;x=sum(saw(hz(m2)*(1+q),t,0,8) for q in(-.004,.004));put('pad',t0,filt(x,1500)*env(n,.08,9,.8,.12),(-.5,.5,-.2,.2)[j],.16)
            # たいこ
            fill=i==7
            for s in range(16):
                q=t0+sw(s)
                if (s in(0,4,8,12) if F!='B' else s in(0,3,8,10)) and not(fill and s>=12):put('dr',q,KICK,0,.85)
                if s in(4,12) and not(fill and s>=12):put('dr',q,SN(),.05,.62)
                if fill and s>=12:put('dr',q,SN(),(s-13.5)*.2,.4+.09*(s-12))
                if s%2==0 or F in('A3','A2'):put('dr',q,HT(.018 if s%4!=2 else .055),.25,(.20 if s%4!=2 else .34)*(1 if F!='A' else .8))
                if F in('A2','B') and s in(3,6,11,14):put('dr',q,filt(tk(1100+300*(s%3)),5000),-.35,.22)
            if i==0:crash(t0,.24)
            if fill and fi<3:n=int(b*2*SR);x=filt(r.normal(size=n),[1200,9000],'band')*np.linspace(0,1,n)**2;put('dr',t0+2*b,x,0,.13)
    # たいこに 合わせて ほかの音を 少し 沈める（はずむ 感じ）
    dk=np.ones(N+SR*4)
    for i in range(bars*4):a=int(i*b*SR);n=int(.16*SR);dk[a:a+n]=np.minimum(dk[a:a+n],1-.38*np.exp(-np.arange(n)/SR/.05))
    G=dict(lead=.42,pno=.82,arp=.27,bass=.27,dr=.46,pad=.40);ML={'b4':dict(lead=.52,arp=.36),'b3':dict(arp=.34),'menu':dict(dr=.34,lead=.40)}.get(name,{});G.update(ML)
    y=np.zeros((N+SR*4,2))
    for q,x in B.items():
        if q in('pad','arp','bass','pno'):x=x*dk[:,None]
        if q in('lead','arp','pno','pad'):
            x=verb(x,1.4,{'lead':.16,'arp':.22,'pno':.12,'pad':.2}[q])[:len(x)]
        if q=='lead':# こだま
            w=int(.75*b*SR);z=x.copy();z[w:]+=x[:-w][:,::-1]*.22;x=z
        y+=x*G[q]
    y[:SR*4]+=y[N:N+SR*4];y=y[:N];y=filt(y,38,'high');rm=np.sqrt((y**2).mean());y=np.tanh(y*.15/rm);# 終わりの ひびきを 頭に 足す＝つなぎ目が 消える
    pad=int(.1*SR);z=np.concatenate([y[-pad:],y,y[:pad*2]]);f=f'{out}/m_{name}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',f],input=z.astype(np.float32).tobytes(),check=True)
    json.dump([round(pad/SR,5),round((pad+N)/SR,5)],open(f'{os.environ["TMP"]}/{name}.loop','w'));print(name,round(N/SR,1),'秒',os.path.getsize(f)//1024,'KB 最大',round(np.abs(y).max(),2),{q:round(20*np.log10(np.sqrt(((x*G[q])**2).mean())+1e-9)-20*np.log10(rm),1) for q,x in B.items()})
def tk(f):t=np.arange(int(.08*SR))/SR;return np.sin(2*np.pi*f*t)*np.exp(-t/.014)
if sys.argv[1]=='loops':
    f=sys.argv[2]+'/fx.json';j=json.load(open(f))
    for g in glob.glob(os.environ['TMP']+'/*.loop'):j['~'+os.path.basename(g)[:-5]]=json.load(open(g))
    json.dump(j,open(f,'w'),separators=(',',':'));print([k for k in j if k[0]=='~'])
else:
    for n in sys.argv[1].split(','):make(n,sys.argv[2])
