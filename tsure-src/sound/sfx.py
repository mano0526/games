# 効果音 → tsure/s/fx.bin（mp3 の束）＋ fx.json。env VS=VSCO 2 CE（CC0）GS=game-sound-effects の public/sounds（CC0） python3 sfx.py 出力先
import sys,json;from lib import *
GS=os.environ['GS'];O=sys.argv[1];seed(11)
def g(p,s=0,l=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{GS}/{p}.mp3' if os.path.exists(f'{GS}/{p}.mp3') else glob.glob(f'{GS}/{p}.*')[0],'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    x=np.frombuffer(r,np.float32).astype(float);x=x/(np.abs(x).max()+1e-9);i=int(np.argmax(np.abs(x)>.03));x=x[max(0,i-60)+int(s*SR):];x=x[:int(l*SR)].copy() if l else x.copy();m=min(len(x)//3,1500);x[-m:]*=np.linspace(1,0,m);return x
I='impact-sounds/';OG='opengameart/';RP='rpg-audio/'
S={}
def add(k,*L):S[k]=[nrm(np.asarray(x,float)) for x in L]
grit=lambda l,a,b,d,v=1:spit(l,a,b,d)*v
# 足音：0 岩 1 土・こけ 2 木 3 鉄 4 氷 5 雪 8 白い石
R5=range(5)
add('f0',*[mix((lp(g(f'{I}footstep_concrete_00{i}'),5200),1,0),(grit(.12,1800,6500,.03),.16,.01),(thump(150,80,.09,40),.35,0)) for i in R5])
add('f1',*[mix((g(f'{I}footstep_grass_00{i}'),1,0),(thump(120,70,.08,40),.3,0)) for i in R5])
add('f2',*[mix((g(f'{I}footstep_wood_00{i}'),1,0),(thump(190,110,.10,30),.45,0)) for i in R5])
add('f3',*[mix((lp(g(f'{I}impactPlate_light_00{i}'),3800),.8,0),(thump(180,100,.08),.3,0)) for i in R5])
add('f4',*[mix((hp(g(f'{I}footstep_concrete_00{i}'),900),.7,0),(cut(hp(g(f'{I}impactGlass_light_00{i}'),2500),.10),.20,.0)) for i in R5])
add('f5',*[g(f'{I}footstep_snow_00{i}') for i in R5])
add('f8',*[mix((g(f'{I}footstep_concrete_00{i}'),1,0),(cut(rt(g(f'{I}impactWood_light_00{i}'),1.4),.06),.25,0)) for i in R5])
# 着地
add('land',*[mix((lp(g(f'{I}impactSoft_medium_00{i}'),2600),1,0),(thump(120,55,.16,26),.7,0),(grit(.22,900,5200,.05),.22,.01),(g(f'{RP}cloth{i+1}'),.25,.02)) for i in range(3)])
add('landH',*[mix((lp(g(f'{I}impactSoft_heavy_00{i}'),2200),1,0),(thump(95,38,.30,16),1.0,0),(grit(.45,500,4200,.11),.42,.01),(g(f'{OG}chain-{i+2}'),.45,.05)) for i in range(3)])
add('jump',*[mix((hp(g(f'{RP}cloth{i}'),300),1,0),(grit(.10,900,4800,.03),.22,0)) for i in (1,2,3,4)])
# 鎖。録音を 高さちがいで。cha＝ちゃりっ／chT＝ぴんと 張る／chr＝たぐる
C=[g(f'{OG}chain-{i}') for i in (1,2,3,4)]
bits=[C[0][int(a*SR):int((a+.34)*SR)] for a in (.05,.42,.85,1.25)]
fade=lambda x:x*np.minimum(1,np.arange(len(x))/90)*np.minimum(1,(len(x)-np.arange(len(x)))/2600)
add('cha',*[lp(rt(fade(b),.82+.07*i),7000) for i,b in enumerate(bits)],lp(rt(C[1],.9),7000),lp(rt(C[3],.86),7000))
def tight(k):
    a=cut(rec('Percussion/Anvil_Hit1_v1_Sum.wav'),.5,.35);return mix((rt(C[2],.72*k),1,0),(lp(rt(a,.42*k),1900),.30,0),(cut(lp(rt(g(f'{I}impactMetal_heavy_000'),.6*k),2600),.35,.25),.55,0),(thump(110*k,60,.20,20),.7,0),(rt(C[1],.8*k),.6,.07))
add('chT',tight(1),tight(.92),tight(1.08))
add('chr',*[mix((lp(rt(C[1],k),6500),1,0),(cut(rt(g(f'{I}impactMetal_light_00{j}'),.6),.09,.06),.4,.03),(lp(rt(C[3],k*1.1),6500),.7,.10)) for j,k in enumerate((.95,1.03,.88,1.1))])
add('chd',mix((rt(C[0],.7),1,0),(rt(C[2],.6),.7,.5)))  # だらり
# つかまる・よじのぼる・手がすべる・輪に かかる
add('grab',*[mix((g(f'{I}impactSoft_medium_00{i}'),.8,0),(g(f'{RP}cloth{i+1}'),.5,.01),(cut(g(f'{I}footstep_concrete_00{i}'),.12),.4,.02)) for i in range(3)])
add('mant',*[mix((g(f'{RP}clothBelt{j}'),1,0),(grit(.35,700,3800,.12,.6),.4,.05)) for j in ('','2')])
add('slip',mix((bp(nz(.45*SR),900,3600)*env(T(.45),.05,.13),.7,0),(g(f'{RP}cloth2'),.6,.1)))
add('hook',mix((cut(rt(g(f'{I}impactBell_heavy_001'),.8),.5,.4),.5,0),(rt(C[2],.95),1,.0),(cut(lp(g(f'{I}impactMetal_medium_002'),3500),.25),.6,0)))
# しかけ
add('plate',mix((lp(g(f'{I}impactMining_001'),2600),.7,0),(thump(130,60,.3,16),.9,0),(cut(rt(rec('Percussion/Glock/glock_medium_G4.wav'),1),.9,.7),.18,.05)))
def grind(l):
    t=T(l);w=lp(nz(len(t)),14);w/=np.abs(w).max();x=bp(nz(len(t)),90,900)*(.55+.45*w)+lp(nz(len(t)),130)*2.2*(.6+.4*w);return nrm(x)*np.minimum(1,t/.12)*np.minimum(1,(l-t)/.35)
add('gate',mix((grind(1.25),.8,0),(rt(C[0],.62),.5,.05),(lp(g(f'{I}impactPlank_medium_002'),2400),.9,1.02),(thump(100,42,.4,14),1.0,1.02)))
add('crack',*[mix((g(f'{I}impactWood_medium_00{i}'),.8,0),(rt(g(f'{I}impactPlank_medium_00{i}'),1.25),.7,.06),(grit(.3,1200,5200,.07),.25,.02)) for i in (0,2,4)])
add('fallB',mix((rt(g(f'{I}impactPlank_medium_001'),.8),1,0),(rt(g(f'{I}impactWood_heavy_002'),.8),.8,.08),(rt(g(f'{I}impactPlank_medium_003'),.9),.6,.19),(grit(.7,300,3500,.2),.4,.02)))
add('thud',mix((lp(g(f'{I}impactMining_003'),1700),.8,0),(thump(80,34,.5,10),1.2,0),(grit(.6,260,2600,.15),.5,.01)))
# 鈴
def suzu(k):
    b=rec('Percussion/Sleighbells_Hit_v1_rr1_Mid.wav');a=rec('Percussion/Glock/glock_medium_C6.wav');return mix((cut(rt(a,k),1.4,1.1),.5,0),(cut(rt(a,k*1.4983),1.4,1.1),.32,.10),(cut(rt(a,k*2),1.3,1.),.22,.20),(cut(b,.5,.4),.28,0))
add('bell',suzu(1))
# 声かけ：手笛
def whis():
    t=T(.52);f=np.where(t<.17,880,1318.5)*(1+.012*np.sin(t*40));f=lp(np.r_[np.full(900,f[0]),f],60)[900:];x=np.sin(sw(f))+.12*np.sin(2*sw(f))+.10*bp(nz(len(t)),1200,3200);return x*np.minimum(1,t/.02)*np.minimum(1,(.52-t)/.12)*np.where(np.abs(t-.17)<.015,.35,1)
add('call',whis())
# 画面
gk=lambda n,k=1:cut(rt(rec(f'Percussion/Glock/glock_medium_{n}.wav'),k),.6,.5)
hp_=lambda n:cut(rec(f'Strings/Harp/KSHarp_{n}_mf.wav'),.8,.6)
add('ui',cut(lp(g(f'{I}impactWood_light_001'),4200),.09,.06),);add('ok',mix((hp_('D4'),.8,0),(hp_('A4'),.8,.06)));add('back',mix((hp_('A4'),.6,0),(hp_('D4'),.7,.06)))
add('tick',cut(g(f'{I}impactWood_light_002'),.06,.04))
add('step2',mix((g(f'{I}impactPunch_medium_001'),.6,0),(g(f'{RP}cloth1'),.6,0)))
# 風：くり返す 輪（calm／strong）
def wind(l,lo,hi,n,q):
    m=int(l*SR);x=np.zeros(m)
    for i in range(n):
        c=lo*(hi/lo)**((i+.5)/n);s=np.random.default_rng(100+i*7+int(lo)).normal(size=m*2);y=sosfilt(butter(1,[c*.8,c*1.25],'band',fs=SR,output='sos'),s)[m:];ph=R.uniform(0,6.28);t=np.arange(m)/SR;a=.5+.5*np.sin(2*np.pi*t*round(l*.11*(1+i*.23))/l+ph)*.8;x+=y/np.sqrt((y**2).mean())*a*(1/(1+i*q))
    k=SR//2;y=x[:m-k].copy();y[:k]=x[:k]*np.sqrt(np.linspace(0,1,k))+x[m-k:]*np.sqrt(np.linspace(1,0,k));return y
add('W0',lp(wind(14,130,1500,7,.45),2400));add('W1',wind(12,220,3600,8,.18))
add('gust',(lambda t:bp(nz(len(t)),240,2600,1)*np.sin(np.pi*t/1.8)**2*(.8+.2*np.sin(t*23)))(T(1.8)))
def bird(seed_):
    r=np.random.default_rng(seed_);q=[]
    for i in range(r.integers(2,5)):
        l=r.uniform(.16,.28);t=T(l);f=r.uniform(1500,1900)*(1+.35*np.sin(np.pi*t/l))*(1-.25*t/l);x=(np.sin(sw(f))+.4*np.sin(2*sw(f)))*np.sin(np.pi*t/l)**1.3*(1+.3*np.sin(t*260));q.append((x,r.uniform(.4,1),i*.36+r.uniform(0,.06)))
    return lp(mix(*q),4200)
add('bird',bird(1),bird(2),bird(3))
# まとめる：耳の 大きさを そろえてから 詰める
TR=dict(W0=-26,W1=-24,ui=-30,tick=-32)
b=b'';J={}
for k,L in S.items():
    J[k]=[]
    for x in L:
        m=10**((TR.get(k,-20)-loud(x))/20);x=x*m;p=np.abs(x).max();x=np.tanh(x/.98)*.98 if p>.9 else x;d=mp3(x,'80k' if k[0]!='W' else '72k');J[k].append([len(b),len(d)]);b+=d
os.makedirs(O,exist_ok=True);open(O+'/fx.bin','wb').write(b);json.dump(J,open(O+'/fx.json','w'),separators=(',',':'));print(len(J),'種',sum(map(len,J.values())),'こ',len(b)//1024,'KB')
