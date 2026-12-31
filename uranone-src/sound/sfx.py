# 効果音と 環境の音。どれも 計算か VSCO 2 CE の 録音から。使い方：python3 sfx.py 出力先 → fx.mp3・fx.json・amb_*.mp3
import warnings; warnings.filterwarnings('ignore')
from ins import *
import json,sys
o=sys.argv[1]; L=[]; N=lambda n,s=1:np.random.default_rng(s).standard_normal(n)
def mix(*a):   # (音, 秒, 大きさ)
    n=max(int(t*SR)+len(x) for x,t,g in a); y=np.zeros((n,2))
    for x,t,g in a: x=st(np.asarray(x,float)); i=int(t*SR); y[i:i+len(x)]+=x*g
    return y
def wet(x,k='room',g=.2): r=rev(x,k); r[:len(x)]=r[:len(x)]*g+x; r[len(x):]*=g; return r
def add(name,x,pk=.8,trim=None):
    x=st(np.asarray(x,float)); x=hi(x,40)
    if trim: x=x[:int(trim*SR)].copy(); k=min(len(x),int(trim*.4*SR)); x[-k:]*=np.linspace(1,0,k)[:,None]**1.5
    e=np.abs(x).max(1); k=np.nonzero(e>e.max()*.002)[0]; x=x[:k[-1]+1].copy(); f=min(len(x),300); x[-f:]*=np.linspace(1,0,f)[:,None]; L.append((name,x/np.abs(x).max()*pk))
def tone(f,d,k=8,h=(1,.3,.1)): t=T(d); return sum(a*np.sin(2*np.pi*f*(i+1)*t) for i,a in enumerate(h))*np.exp(-t*k)*np.minimum(1,t/.002)
def sweep(f,g,d,k=6): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(g/f)**(t/d))/SR)*np.exp(-t*k)
P=lambda n,d=.4,v=.7:I.pno.note(m(n),d,v,.3); M=lambda n,v=.8:I.mbox.note(m(n),.4,v); GL=lambda n,v=.8:I.gl.note(m(n),.5,v,.4,True)
# 画面
add('move',mix((d_tick(1,2100),0,.5),(tone(1046,.07,50),0,.6)),.34)
add('ok',mix((M('E6'),0,.6),(M('B6'),.055,.8),(d_tick(1,1500),0,.5)),.5,.5)
add('back',mix((M('B5'),0,.7),(M('E5'),.055,.7)),.42,.4)
add('no',mix((s_sq(150,.07,1),0,.7),(s_sq(142,.1,1),.09,.7)),.4)
add('page',mix((bp(N(2600,3),1800,7000)*np.hanning(2600),0,1),(M('A5'),0,.25)),.28,.2)
add('open',mix((bp(N(5200,4),900,5000)*np.hanning(5200),0,.4),(M('C5'),0,.5),(M('G5'),.05,.5)),.42,.45)
# 声（人ごとの 文字の音）
def vo(f,k,b,w=.5): t=T(.062); g=np.cumsum(f*(1+.05*np.exp(-t*60)))/SR; y=(np.where(g%1<w,1.,-1.) if k else np.sin(2*np.pi*g)+.4*np.sin(4*np.pi*g)); y=bp(y,*b); return y*np.minimum(1,t/.004)*np.clip((.062-t)/.018,0,1)
for n,a in dict(v_naru=(392,0,(200,2500)),v_hibiki=(330,1,(400,3200),.4),v_shizu=(523,0,(400,5000)),v_mom=(311,0,(250,2600)),v_man=(165,1,(150,1500),.5),v_kid=(494,1,(500,3800),.3),v_old=(196,1,(300,1700),.35),v_dark=(262,1,(250,1400),.5),v_boss=(82,1,(60,900),.5),v_nar=(440,0,(300,1800)),v_uta=(587,0,(400,6000))).items(): add(n,vo(*a),.3)
# 足音
W=lambda i:one(f'VSCO 1 Percussion/varWood/wood_click_pp_{i}.wav',.16,.5)
for i in(1,2,3): add(f'st_wood{i}',mix((lo(W(i),1800),0,1),(lo(N(1500,i),500)*np.exp(-np.arange(1500)/300),0,.6)),.2)
for i in(1,2,3): add(f'st_road{i}',bp(N(2800,i+8),500,3400)*np.exp(-np.arange(2800)/520)*np.minimum(1,np.arange(2800)/60),.15)
for i in(1,2,3): add(f'st_grass{i}',bp(N(4200,i+20),1500,7500)*np.exp(-np.arange(4200)/1100)*np.minimum(1,np.arange(4200)/500),.13)
for i,n in enumerate(('C3','G3','C4')): add(f'st_key{i+1}',mix((lo(I.pno.note(m(n),.12,.2,.2),1600),0,1),(W(1),0,.3)),.15,.4)
# とびら・物
add('door',wet(mix((one('VSCO 1 Percussion/varWood/wood_click_f.wav',.25,.55),0,.9),(bp(N(16000,5),300,1500)*np.hanning(16000)*.35,.05,1),(sweep(420,560,.3,5)*.12,.08,1),(one('VSCO 1 Percussion/varWood/wood_click_f2.wav',.3,.42),.36,.8))),.6,.9)
def rattle(n,s): t=T(n); return bp(N(len(t),s),500,3600)*(np.abs(np.sin(2*np.pi*13*t))**6+.15)*np.minimum(1,t/.05)*np.clip((n-t)/.06,0,1)
add('slide',wet(mix((rattle(.5,6),0,.7),(one('VSCO 1 Percussion/varWood/wood_click_f.wav',.3,.4),.48,1.))),.55,.9)
add('bell',wet(mix((GL('E6'),0,.8),(GL('G6'),.11,.7),(GL('E6',.4),.25,.4)),'room',.2),.42,1.2)
add('lock',mix((one('VSCO 1 Percussion/varWood/wood_click3.wav',.15,.7),0,1),(tone(1800,.08,60),.05,.4),(one('VSCO 1 Percussion/varWood/wood_click3.wav',.15,.5),.12,1)),.5)
add('chest',wet(mix((one('VSCO 1 Percussion/varWood/wood_click_f2.wav',.3,.6),0,1),(sweep(300,900,.25,3)*.2,.05,1),(M('C5'),.16,.5),(M('E5'),.23,.5),(M('G5'),.3,.5),(M('C6'),.37,.7),(GL('C7'),.44,.4)),'hall',.2),.6,1.6)
add('switch',mix((d_kick(1,70,120,18,1),0,.7),(one('VSCO 1 Percussion/varWood/wood_click_ff_2.wav',.2,.7),0,.7)),.55)
add('stone',wet(mix((lo(N(30000,7),260)*np.hanning(30000)*3,0,1),(d_kick(1,38,60,8,.2),.55,1)),'hall',.25),.6,1.6)
add('save',wet(mix(*[(M(n),i*.09,.6) for i,n in enumerate(('E5','G5','C6','B5','G5','A5'))],(GL('C7'),.6,.35)),'hall',.35),.5,2.)
add('coin',mix((GL('B6'),0,.6),(GL('E7'),.07,.8)),.42,.7)
add('sleepz',wet(mix((M('A5'),0,.6),(M('F5'),.2,.5),(M('C5'),.4,.5)),'hall',.4),.4,1.4)
# 戦い
Hh=lambda s:bp(N(5200,s),300,5200)*np.exp(-np.arange(5200)/900)
add('swing',bp(N(7000,9),700,5200)*np.hanning(7000)**2,.34)
add('hit',mix((d_kick(1,70,240,14,1),0,1.),(Hh(1),0,.8),(d_snare(tone=140,dk=20),.004,.6)),.78,.35)
add('hit2',mix((d_kick(1,48,260,8,1),0,1.1),(Hh(2),0,1),(one('Percussion/BrakeDrum1_Hammer_v3_Sum.wav',.5,.6),0,.35),(boomx:=one('Percussion/BDrumNewhit_v6_rr1_Sum.wav',.9),0,.8)),.88,.9)
add('crit',wet(mix((d_kick(1,50,300,7,1),0,1),(Hh(3),0,1),(GL('A6'),.01,.5),(GL('E7'),.05,.5),(one('Percussion/cymbal-crash1_mf_rr1.wav',1.1),0,.35)),'plate',.15),.9,1.2)
add('miss',bp(N(6000,10),1200,8000)*np.hanning(6000),.24)
add('hurt',mix((s_sq(196,.05,1),0,.6),(sweep(520,90,.2,9),0,1),(Hh(4),0,.6)),.72,.3)
add('graze',mix((tone(2637,.09,38,(1,.2)),0,.8),(bp(N(1800,11),5000,12000)*np.exp(-np.arange(1800)/400),0,.3)),.3)
add('guard',wet(mix((one('Percussion/Triangle6-HitM_v1_Sum.wav',.5) if os.path.exists(f'{VS}/Percussion/Triangle6-HitM_v1_Sum.wav') else GL('E6'),0,.4),(tone(660,.25,14),0,.6),(tone(990,.25,16),0,.4)),'plate',.2),.45,.7)
add('down',wet(mix((sweep(400,60,.6,3),0,.8),(P('A2',.6,.9),.1,.9),(P('Eb3' if 0 else 'D#3',.6,.9),.1,.8)),'hall',.3),.7,1.6)
add('burst',wet(mix((Hh(5),0,.8),*[(P(n,.2,.8),.03*i,.6) for i,n in enumerate(('A5','E5','C5','A4','E4','C4','A3'))],(d_kick(1,50,150,9),0,.7)),'hall',.25),.7,1.5)
add('spare',wet(mix(*[(M(n),i*.06,.6) for i,n in enumerate(('A4','C#5','E5','A5','C#6','E6'))],(GL('A6'),.36,.5)),'hall',.35),.55,1.7)
add('act',mix((M('A5'),0,.6),(M('E6'),.07,.7),(I.fls.note(m('A5'),.1,.6),.0,.3)),.45,.5)
add('mood',wet(mix(*[(I.ep.note(m(n),.2,.7),i*.07,.6) for i,n in enumerate(('E5','G#5','B5'))]),'plate',.25),.45,.8)
add('cast',wet(mix((sweep(300,1500,.5,1.5)*np.hanning(int(.5*SR)),0,.4),*[(I.glass.note(m(n),.2,.6),i*.07,.5) for i,n in enumerate(('A4','E5','B5','C6'))]),'hall',.3),.5,1.4)
add('heal',wet(mix(*[(I.hp.note(m(n),.4,.7,.3,True),i*.055,.6) for i,n in enumerate(('A4','C5','E5','G5','B5','E6'))],(GL('B6'),.35,.4),(s_choir(440,.4,.6),.0,.2)),'hall',.35),.6,2.)
add('slow',wet(mix((sweep(900,120,.9,1.4),0,.5),*[(M('E6'),x,.5*(1-x*.6)) for x in(0,.1,.24,.44,.72)]),'hall',.3),.5,1.6)
add('charge',mix((sweep(200,1800,.45,-1.5)*np.linspace(0,1,int(.45*SR))**2,0,.4),(bp(N(int(.45*SR),12),2000,9000)*np.linspace(0,1,int(.45*SR))**3,0,.2)),.45)
add('flee',mix(*[(bp(N(2600,i),600,3000)*np.exp(-np.arange(2600)/500),i*.075,1-i*.14) for i in range(6)]),.35)
add('enc',wet(mix((P('A3',.3,.95),0,.9),(P('E4',.3,.95),0,.7),(P('A#4',.3,.95),.0,.7),(P('A3',.3,.95),.16,.9),(P('D#4',.3,.95),.16,.8),(d_kick(1,50,200,7),0,.8),(d_kick(1,50,200,7),.16,.8),(bp(N(26000,14),2000,9000)*np.linspace(0,1,26000)**3,.1,.4)),'hall',.2),.78,1.4)
add('warn',mix((I.glass.note(m('A5'),.1,.8),0,.6),(I.glass.note(m('A5'),.1,.8),.13,.6)),.36,.5)
add('shot',mix((tone(880,.06,45),0,.6),(bp(N(1500,16),2500,8000)*np.exp(-np.arange(1500)/250),0,.4)),.2)
add('lid',wet(mix((boomx,0,1),(one('VSCO 1 Percussion/varWood/wood_click_ff_2.wav',.4,.3),0,1),*[(P(n,1.2,.9),.01,.35) for n in('C2','C#2','F#2','G2','B2')]),'big',.35),.9,3.2)
add('snap',wet(mix((I.vlnp.note(88,.1,.9),0,.7),(sweep(2600,300,.25,10),0,.5),(tone(1700,.5,7,(1,.7,.5)),0,.3)),'hall',.3),.6,1.2)
add('rumble',lo(N(int(2.4*SR),17),90)*np.hanning(int(2.4*SR))*4,.7)
add('heart',mix((d_kick(1,42,50,14,.05),0,1),(d_kick(1,38,40,14,.05),.2,.7)),.7)
add('fall',wet(mix((sweep(900,70,1.8,.6)*np.hanning(int(1.8*SR))**.5,0,.35),(bp(N(int(2*SR),18),300,2200)*np.hanning(int(2*SR)),0,.5),*[(P(n,.2,.5),.15*i,.4) for i,n in enumerate(('C6','A5','F#5','D#5','C5','A4','F#4','D#4','C4','A3','F#3','C3'))]),'big',.35),.7,3.6)
add('shine',wet(mix(*[(I.glass.note(m(n),.3,.6),i*.08,.4) for i,n in enumerate(('C6','E6','G6','B6','D7'))]),'big',.5),.45,2.4)
add('cat',(lambda t:bp((lambda q:2*(q%1)-1)(np.cumsum(520+260*np.sin(np.pi*np.minimum(1,t/.42))**1.2)/SR),700,2600)*np.sin(np.pi*np.minimum(1,t/.45))**.8)(T(.45)),.34)
add('sneeze',mix((bp(N(9000,19),900,3000)*np.linspace(0,1,9000)**2,0,.4),(bp(N(7000,20),1500,8000)*np.exp(-np.arange(7000)/900),.24,1),(sweep(900,300,.15,9),.24,.6)),.45)
add('tick',d_tick(1,1900),.3); add('tock',d_tick(1,1400),.3)
for i,n in enumerate(('C4','D4','E4','F4','G4','A4','B4','C5','G3')): add(f'k{i+1}',wet(I.pno.note(m(n),.9,.65,.6),'hall',.22),.55,2.)
add('kbad',wet(mix(*[(P(n,.4,.8),0,.5) for n in('C3','C#3','F#3')]),'hall',.2),.55,1.2)
gap=np.zeros((int(.08*SR),2)); clk=np.zeros((int(.2*SR),2)); clk[int(.1*SR)]=.95; clk[int(.1*SR)+1]=-.95; y=[clk]; p=len(clk)-int(.1*SR); J={}
for n,x in L: J[n]=[round(p/SR,5),round(len(x)/SR,4)]; y+=[x,gap]; p+=len(x)+len(gap)
y=np.concatenate(y); sf.write(o+'/fx.wav',y,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',o+'/fx.wav','-c:a','libmp3lame','-q:a','3',o+'/fx.mp3'],check=True); os.remove(o+'/fx.wav'); json.dump(J,open(o+'/fx.json','w')); print(len(L),'音',round(len(y)/SR,1),'秒')
# 環境の音（くり返し）
def loop(name,x,lu):
    X=int(1.5*SR); n=len(x)-X; f=np.sqrt(np.linspace(0,1,X))[:,None]; y=x[:n].copy(); y[:X]=y[:X]*f+x[n:]*f[::-1]; y*=10**((lu-lufs(y))/20); Q=int(.5*SR); z=np.concatenate([y[-Q:],y,y[:Q]]); sf.write(f'{o}/{name}.wav',z,SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{o}/{name}.wav','-c:a','libmp3lame','-q:a','4',f'{o}/{name}_a.mp3'],check=True); os.remove(f'{o}/{name}.wav'); json.dump(dict(bpm=60,bpb=4,bars=1,len=n/SR,loop=1,stems=['a']),open(f'{o}/{name}.json','w'))
def wind(sec,a,b,s,dp=.6): n=int(sec*SR); q=np.interp(np.arange(n),np.linspace(0,n,int(sec*.7)),1-dp*np.random.default_rng(s).random(int(sec*.7))); return np.stack([bp(N(n,s),a,b),bp(N(n,s+1),a,b)],1)*q[:,None]
def higu(t0,s,n):   # ひぐらし
    t=T(3.2); f=3900+s*130; e=np.sin(np.pi*np.minimum(1,t/3.2))**.7; y=np.sin(2*np.pi*f*t+.6*np.sin(2*np.pi*17*t))*(.5+.5*np.sin(2*np.pi*(15-2.4*t)*t))**2*e; return y
B=int(24*SR); a=wind(24,200,900,31)*.5; R=np.random.default_rng(5)
for i,t0 in enumerate((1.5,6.2,8.,13.4,18.2)): z=pan(st(higu(0,i%3,0)),(-.7,.6,.1,-.3,.8)[i])*.05; k=int(t0*SR); a[k:k+len(z)]+=rev(z,'big')[:len(z)]*.5+z*.4
loop('amb_town',a,-38)
a=wind(24,60,260,41)*1.2+wind(24,500,1500,43,.9)*.12
for t0,n in((3,'C5'),(9.5,'G4'),(15,'D#5'),(20,'B4')): z=rev(st(I.glass.note(m(n),2,.5)),'big')*.5; k=int(t0*SR); q=min(len(z),B-k); a[k:k+q]+=z[:q]*.5
loop('amb_dark',a,-34); loop('amb_room',wind(14,80,400,51,.3),-46)
