# 篝ノ塔の 効果音。録音（Kenney ほか CC0 ＝ npm game-sound-effects 0.2.6、VSCO 2 CE）と 計算の 重ね
#   SFX=public/sounds DST=出力 python3 sfx.py
import subprocess,json
from lib import *
import lib
X=os.environ['SFX'];DST=os.environ['DST'];rg=np.random.default_rng(11);O={}
def k(p,cut=None,lo=None,hi=None,r=1):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{X}/{p}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
    if not len(x):raise SystemExit('ない '+p)
    a=np.abs(x);x=x[max(0,int(np.argmax(a>a.max()*.05))-60):]
    if r!=1:i=np.arange(int((len(x)-2)/r))*r;x=x[i.astype(int)]
    if cut:x=x[:int(cut*SR)].copy();e=int(len(x)*.5);x[-e:]*=np.linspace(1,0,e)**1.5
    if hi:x=fl(x,'low',hi)
    if lo:x=fl(x,'high',lo)
    return x/(np.abs(x).max()+1e-9)
def v(p,cut=None,r=1,lo=None,hi=None):
    f=sorted(glob.glob(VS+'/'+p));x=rd(f[rg.integers(len(f))]).mean(1).astype(float)
    if r!=1:i=np.arange(int((len(x)-2)/r))*r;x=x[i.astype(int)]
    if cut:x=x[:int(cut*SR)].copy();e=int(len(x)*.6);x[-e:]*=np.linspace(1,0,e)**1.5
    if hi:x=fl(x,'low',hi)
    if lo:x=fl(x,'high',lo)
    return x/(np.abs(x).max()+1e-9)
def T(s):return np.arange(int(s*SR))/SR
def modes(F,A,D,s):t=T(s);return sum(a*np.sin(2*np.pi*f*t+rg.random())*np.exp(-t/d) for f,a,d in zip(F,A,D))
def noi(s,lo,hi,env):n=int(s*SR);return fl(rg.normal(size=n),'band',lo,hi)*env(np.linspace(0,1,n))
def sweep(s,f0,f1,env,w=.0):t=T(s);f=f0*(f1/f0)**(t/s);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(np.linspace(0,1,len(t)))
def whoosh(s,f0,f1,q=.6,pk=.4):  # 風切り：帯を 動かした 雑音
    n=int(s*SR);x=rg.normal(size=n);o=np.zeros(n);B_=16;h=n//B_
    for i in range(B_+1):
        c=f0*(f1/f0)**(i/B_);w=np.clip(1-np.abs(np.arange(n)-i*h)/h,0,1);o+=fl(x,'band',c*(1-q*.6),min(16000,c*(1+q)))*w/np.sqrt(c)*30
    e=np.linspace(0,1,n);return o*np.where(e<pk,(e/pk)**2,((1-e)/(1-pk))**1.6)
def nt(ins,n,d,g=1):
    M=Mix(d+.1,1);lib.rng=np.random.default_rng(3);M.n(ins,nn(n) if isinstance(n,str) else n,0,d,.7);x=M.L.mean(1).astype(float)[:int((d+.6)*SR)];return x/(np.abs(x).max()+1e-9)*g
def mix(*L):
    n=max(int(t*SR)+len(x) for x,g,t in L);y=np.zeros(n)
    for x,g,t in L:i=int(t*SR);y[i:i+len(x)]+=x*g
    return y
IRs=IR(1.1,6.5,250,6000)[:,0]
def add(n,x,lv=.5,rv=0,fade=.03,pk=.92):
    """lv＝聞こえる 大きさ（いちばん 大きい 60ミリ秒の 平均）"""
    x=np.asarray(x,float)
    if rv:y=fftconvolve(x,IRs);y[:len(x)]=y[:len(x)]*rv+x;y[len(x):]*=rv;x=y
    e=np.convolve(x*x,np.ones(2646)/2646,'same');x=x*lv*.42/np.sqrt(e.max()+1e-12);m=np.abs(x).max()
    if m>pk:x=np.tanh(x/pk*1.1)*pk/np.tanh(max(1.1,m/pk*1.1))
    a=np.abs(x);L=np.nonzero(a>.0008)[0][-1]+1;x=x[:L];q=min(len(x)//2,int(fade*SR));x[-q:]*=np.linspace(1,0,q);x[:20]*=np.linspace(0,1,20);O.setdefault(n,[]).append(x.astype(np.float32))
ex=lambda d:(lambda e:np.exp(-e*d));C='casino-audio/';I='impact-sounds/';R='rpg-audio/';G='opengameart/'
thud=lambda f=70,d=.12,s=.45:sweep(s,f*2.2,f*.7,ex(s/d))
wood=lambda f,d:mix((modes([f,f*2.71,f*5.2],[1,.45,.2],[d,d*.5,d*.25],.25),1,0),(noi(.012,1500,6000,ex(4)),.3,0))
bell=lambda f,s=1.6:modes([f,f*2,f*2.76,f*5.4],[1,.35,.4,.14],[.7,.4,.25,.1],s)
# 画面
add('tick',wood(1250,.010),.10);add('hover',mix((k(C+'card-slide-3',.09,lo=900),1,0)),.09)
add('click',mix((wood(480,.030),1,0),(k(C+'card-place-1',.08),.6,0)),.30);add('back',mix((wood(420,.03),.8,0),(wood(300,.04),1,.05)),.28);add('nope',mix((wood(190,.05),1,0),(wood(178,.06),1,.09)),.36)
# 札
for i in range(1,6):add('draw',k(f'{C}card-slide-{i}',lo=250),.24);add('hover',k(f'{C}card-slide-{i+2}',.07,lo=1100),.08)
for i in range(1,4):add('pick',mix((k(f'{C}card-shove-{i}',.14,lo=300),1,0)),.26);add('card',mix((k(f'{C}card-place-{i}'),1,0),(whoosh(.22,500,1900),.5,0)),.34);add('cardhit',mix((k(f'{C}card-place-{i}'),1,0),(noi(.1,800,5000,ex(6)),.4,0)),.4)
add('shuffle',k(C+'card-shuffle',.9),.34);add('getc',mix((k(C+'card-fan-1'),.8,0),(nt('hp','D5',1),.7,.05),(nt('hp','A5',1.2),.7,.13),(nt('gl','D6',1.4),.35,.21)),.44,.25);add('getr',mix((nt('hp','D4',1),.7,0),(nt('hp','F4',1),.7,.07),(nt('hp','A4',1),.7,.14),(nt('hp','D5',1.6),.8,.21),(nt('gl','A5',1.6),.5,.28),(nt('vn','D5',1),.35,.1)),.5,.3)
# ふる・当たる
for i,(a,b_) in enumerate([(500,2600),(620,3000),(450,2300)]):add('swing',whoosh(.26,a,b_,.5,.55),.30);add('swinge',whoosh(.30,b_*.7,a*.8,.6,.5),.30)
for i in range(2):add('swingb',mix((whoosh(.46,240,1300,.6,.65),1,0),(sweep(.4,70,45,lambda e:np.sin(np.pi*e)),.3,0)),.42)
for i in range(1,4):
    kn=k(f'{R}knifeSlice{["","2",""][i-1]}');me=k(f'{I}impactMetal_light_00{i}',.22,lo=1500);pu=k(f'{I}impactPunch_medium_00{i}')
    add('cut',mix((kn,1,0),(me,.30,0),(pu,.75,.004)),.56);add('hit',mix((pu,1,0),(noi(.07,900,6000,ex(5)),.35,0)),.54);add('hits',mix((pu,.8,0),(kn,.35,0)),.36)
    pb=k(f'{I}impactPunch_heavy_00{i}');add('cutb',mix((kn,1,0),(k(f'{R}knifeSlice2',r=.8),.7,.02),(pb,1,.004),(thud(62,.16),.9,.004),(k(f'{I}impactMetal_heavy_00{i}',.4,lo=900),.35,0)),.78,.18);add('hitb',mix((pb,1,0),(thud(58,.18),1,0),(k(f'{I}impactGeneric_light_00{i}'),.4,0),(noi(.22,300,3000,ex(5)),.35,0)),.80,.16)
    add('blunt',mix((k(f'{I}impactWood_heavy_00{i}'),.8,0),(pu,.8,0),(thud(74,.1),.6,0)),.58);add('blood',mix((k(f'{I}impactSoft_medium_00{i}'),1,0),(k(G+'squish-1',.2),.4,.01)),.42)
    add('guard',mix((k(f'{I}impactMetal_medium_00{i}',.4),.8,0),(k(f'{I}impactPlate_heavy_00{i}',.3),.6,0),(pu,.4,0)),.52);add('block',mix((k(f'{I}impactPlate_heavy_00{i}',.45,r=.85),.8,0),(whoosh(.24,300,1500,.6,.7),.45,0),(modes([523,784,1318],[1,.6,.3],[.14,.1,.07],.6),.35,.05)),.40,.2)
add('break',mix((k(I+'impactGlass_heavy_001'),1,0),(k(I+'impactMetal_heavy_002',.5),.7,0),(thud(66,.15),.7,0)),.72,.2)
# 状態
for i in(1,2):add('poison',mix((k(G+'bubbles-1',.55,r=.7+.15*i),1,0),(k(I+'impactSoft_medium_002'),.4,0),(sweep(.4,190,120,lambda e:np.sin(np.pi*e)),.25,0)),.40)
add('heal',mix((nt('hp','A4',.8),.6,0),(nt('hp','D5',.8),.6,.08),(nt('hp','F#5',1.2),.6,.16),(nt('gl','A5',1.4),.4,.2)),.40,.35)
add('heat',mix((noi(.55,200,2600,lambda e:np.sin(np.pi*e**.6)**1.5),1,0),(sweep(.5,110,240,lambda e:np.sin(np.pi*e)),.3,0)),.38)
add('debuff',mix((nt('vct','D3',.5),.8,0),(nt('vct','C#3',.7),.8,.12),(sweep(.6,300,120,lambda e:np.sin(np.pi*e)*np.exp(-2*e)),.4,0)),.40,.2);add('buff',mix((nt('hn','D4',.35),.7,0),(nt('hn','A4',.6),.7,.11),(whoosh(.5,300,2200,.6,.6),.4,0)),.42,.25)
add('energy',mix((bell(740,.8),.6,0),(bell(1108,.9),.6,.07),(whoosh(.3,500,2600,.5,.7),.4,0)),.36,.2)
fire=lambda s,lo=160,hi=3400:mix((noi(s,lo,hi,lambda e:np.minimum(1,e*9)*np.exp(-e*3.4)),1,0),*[(noi(.012,1800,8000,ex(5)),.8*rg.random()+.3,rg.random()*s*.8) for _ in range(int(s*22))])
add('ember',mix((fire(.5,300,4000),1,0),(bell(880,.7),.35,.04)),.34,.15);add('ash',mix((noi(.6,300,2200,lambda e:np.sin(np.pi*e)**1.4),1,0),(k(G+'paper-1',.3),.3,0)),.24)
add('kube',mix((k(I+'impactPlank_medium_001'),.6,0),(fire(1.1),1,.03),(sweep(.6,60,130,lambda e:np.sin(np.pi*e**.5)),.7,.02),(nt('hn','D4',.6),.4,.06),(bell(587,1.2),.35,.1)),.62,.2);add('kbs',fire(.45,500,5000),.26);add('burn',mix((fire(.7),1,0),(k(G+'hiss-1',.4),.35,0)),.44)
add('power',mix((nt('vc','D3',.9),.7,0),(nt('va','A3',.9),.6,.05),(nt('vn','F4',1),.6,.1),(v('Percussion/susCymb1-cresc-Short*',1.2),.35,0),(nt('gl','D6',1.2),.35,.4)),.50,.3);add('cast',mix((whoosh(.4,350,1800,.6,.6),1,0),(bell(660,.7),.3,.1)),.32,.2)
add('echant',mix((nt('fl','A5',.3),.6,0),(nt('fl','D6',.5),.6,.09)),.34,.4);add('again',mix((k(C+'card-fan-2'),.7,0),(nt('hp','A5',.6),.5,.06),(nt('hp','A5',.6),.5,.18)),.38,.2);add('ren',mix((k(C+'card-slide-1',.12),.6,0),(nt('hp','E5',.5),.6,0),(nt('hp','B5',.7),.6,.06)),.36,.2)
add('relic',mix((bell(1174,1),.6,0),(bell(1760,1.1),.4,.06)),.32,.3)
# もの・場所
for i in(1,2):add('coin',mix((k(R+'handleCoins'+('2' if i==2 else ''),.45),1,0)),.36)
add('buy',mix((k(R+'handleCoins2',.5),1,0),(wood(300,.05),.6,.02)),.44);add('potion',mix((k(I+'impactGlass_light_001',.2),.6,0),(k(G+'pour-1',.5),.8,.08),(bell(990,.7),.2,.2)),.40,.1);add('glass',k(I+'impactGlass_medium_002'),.44)
add('curse',mix((nt('vct','D2',1),.8,0),(nt('vct','G#2',1),.8,.03),(v('Percussion/gongscrape_mf*',1.2),.5,0),(sweep(.9,160,70,lambda e:np.sin(np.pi*e)),.4,0)),.52,.3)
hm=lambda i:mix((k(f'{I}impactMetal_medium_00{i}',.5),.8,0),(modes([1240,2310,3720],[1,.7,.4],[.22,.14,.08],.9),.4,0));add('up',mix((hm(0),1,0),(hm(1),1,.17),(nt('hp','D5',.9),.6,.34),(nt('hp','A5',1.1),.6,.40),(nt('gl','D6',1.3),.4,.46)),.56,.25);add('forge',mix((hm(2),1,0),(hm(3),.9,.2),(hm(4),1,.4)),.52,.2)
add('chest',mix((k(R+'metalLatch'),.8,0),(k(R+'creak1',.7),.8,.1),(k(R+'doorOpen_1',.5),.6,.25),(nt('hp','D5',1),.4,.5),(nt('gl','A5',1.4),.4,.58)),.50,.25);add('map',mix((k(G+'paper-1',.5),1,0),(k(R+'bookFlip1',.4),.7,.05)),.32)
for i in range(3):add('step',mix((k(f'{I}footstep_concrete_00{i}'),1,0)),.30,.3)
add('start',mix((v('Percussion/BDrumNewhit_v5*',.9),1,0),(v('Percussion/susCymb1-hit_mp*',1.2),.3,0),(nt('vcs','D3',.2),.6,0),(nt('vcs','A3',.2),.6,.14),(nt('vcs','D4',.3),.8,.28)),.60,.25)
add('gong',mix((v('Percussion/gongHit_mf*',2.6),1,0),(v('Percussion/BDrumNewhit_v4*',.8),.6,0)),.56);add('endt',mix((wood(260,.06),1,0),(v('Percussion/BDrumNewhit_v2*',.5),.6,0)),.40,.2);add('myturn',mix((v('Percussion/BDrumNewhit_v3*',.6),.8,0),(nt('hp','D4',.7),.6,0),(nt('hp','A4',.9),.6,.09)),.42,.2);add('foeturn',mix((v('Percussion/BDrumNewhit_v3*',.6),1,0),(nt('vcs','D2',.3),.8,0),(nt('vcs','C#2',.4),.7,.16)),.44,.2)
gr=lambda f,s=1.2:fl(np.tanh(3*(sweep(s,f*1.4,f*.7,lambda e:np.sin(np.pi*e**.6))*(1+.6*np.sin(2*np.pi*27*T(s)))+.35*noi(s,120,900,lambda e:np.sin(np.pi*e**.6)))),'low',1500)
add('roar',mix((gr(88),1,0),(gr(133),.6,.02),(k(G+'roar-1',1.4,hi=2600),.6,0)),.66,.3);add('wake',mix((k(G+'roar-1',.8,r=.8,hi=1800),.7,.1),(k(I+'impactMining_001'),.8,0),(thud(60,.2),.6,0)),.56,.25)
add('chain',mix((k(G+'chain-1',.8),1,0),(k(I+'impactMetal_heavy_001',.4),.4,.05)),.48,.15);add('summon',mix((v('Percussion/gongscrape_pp*',1),.6,0),(whoosh(.7,200,1400,.6,.7),.8,0),(nt('vct','D3',.8),.5,.1),(v('Percussion/BDrumNewhit_v4*',.7),.8,.5)),.50,.25)
add('die',mix((whoosh(.6,1500,250,.6,.2),.8,0),(k(I+'impactSoft_heavy_001'),.8,0),(noi(.7,200,1800,lambda e:np.exp(-e*4)),.5,.05)),.52,.25)
add('dieb',mix((v('Percussion/BDrumNewhit_v7*',1.2),1,0),(v('Percussion/gongHit_f.wav',3),.7,0),(gr(70,1.5),.6,.05),(noi(1.4,60,900,ex(4)),.7,.1),(k(I+'impactMining_002'),.6,.12),(k(I+'impactMining_003'),.6,.3)),.86,.3)
add('fall',mix((k(I+'impactSoft_heavy_002'),1,0),(nt('vc','D3',.8),.5,.05),(nt('vc','C#3',1.2),.5,.35)),.52,.3);add('revive',mix((fire(.9),.7,0),(nt('hn','D4',.5),.6,.1),(nt('hn','F#4',.5),.6,.22),(nt('hn','A4',.9),.7,.34),(nt('gl','D6',1.4),.4,.4)),.58,.3);add('taunt',mix((v('Percussion/BDrumNewhit_v4*',.7),1,0),(k(I+'impactPlate_heavy_003',.4),.6,0)),.5,.2)
def fan(L,big):
    p=[(nt(i,n,d),g,t) for i,n,t,d,g in L]
    for t in((0,.36,.72) if not big else (0,.32,.64,.96,1.6)):p.append((v('Percussion/BDrumNewhit_v5*',.7),.55,t))
    p.append((v('Percussion/cymbal-crash1_mp*',2),.30,L[-1][2]));return mix(*p)
add('win',fan([('hn','A3',0,.16,.5),('hn','D4',0,.16,.5),('hn','D4',.18,.14,.5),('hn','F#4',.36,.3,.6),('tb','D3',.36,.3,.5),('hn','A4',.72,1.1,.7),('hn','F#4',.72,1.1,.6),('hn','D4',.72,1.1,.6),('tb','D3',.72,1.1,.6),('hp','D5',.72,1,.5),('hp','A5',.78,1,.5),('gl','D6',.84,1.4,.35)],0),.66,.3)
add('winb',fan([('hn','D4',0,.22,.6),('tb','A3',0,.22,.6),('hn','F4',.32,.22,.6),('tb','Bb3',.32,.22,.6),('hn','G4',.64,.22,.6),('tb','C4',.64,.22,.6),('hn','A4',.96,.5,.7),('tb','D3',.96,.5,.7),('hn','D5',1.6,2,.8),('hn','A4',1.6,2,.7),('hn','F#4',1.6,2,.7),('tb','D3',1.6,2,.8),('tb','A3',1.6,2,.6),('vn','D5',1.6,2,.6),('gl','D6',1.7,2,.4),('hp','D5',1.6,1,.5),('hp','F#5',1.68,1,.5),('hp','A5',1.76,1.6,.5)],1),.80,.3)
add('unlock',mix(*[(nt('hp',n,1.2),.6,i*.08) for i,n in enumerate(['D4','A4','D5','F#5','A5','D6'])],(nt('gl','D6',1.6),.5,.5),(k(R+'metalLatch'),.4,0)),.50,.35)
add('mic',mix((bell(880,.4),1,0),(bell(1320,.4),.8,.08)),.25);add('join',mix((nt('hp','A4',.6),1,0),(nt('hp','E5',.8),1,.1)),.36,.3)
# まとめる：先頭に 合図 1つぶ
P=[np.zeros(int(.1*SR),np.float32)];P[0][-1]=1;t=.1;ix={'_t':t-1/SR};gap=np.zeros(int(.06*SR),np.float32);P.append(np.zeros(int(.15*SR),np.float32));t+=.15
for n,L in O.items():
    e=[]
    for x in L:e.append([round(t,4),round(len(x)/SR+.01,4),1]);P+=[x,gap];t+=len(x)/SR+.06
    ix[n]=e if len(e)>1 else e[0]
y=np.concatenate(P);ix['_m']={os.path.basename(f)[2:-5]:json.load(open(f)) for f in glob.glob(DST+'/m_*.json')}
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','128k',DST+'/fx.mp3'],input=y.astype(np.float32).tobytes());json.dump(ix,open(DST+'/fx.json','w'),separators=(',',':'));print(len(O),'種',round(t,1),'秒',os.path.getsize(DST+'/fx.mp3')//1024,'KB',{n:round(float(np.abs(L[0]).max()),2) for n,L in O.items()})
