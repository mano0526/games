# 効果音： 録音（VSCO 2 CE と npm game-sound-effects 0.2.6、どちらも CC0）と 計算を 重ねて 1本に まとめる
# SFX=…/package/public/sounds python3 sfx.py   → kart/s/fx.mp3・fx.json（[始まり秒,長さ秒,大きさ,高さのゆらぎ,曲を さげる量]）
import os,sys,json,subprocess;os.environ.setdefault('VS','/home/user/sgossner/vsco-2-ce');sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../../salvage-src/sound')
from lib import *;import lib
SX=os.environ['SFX'];OUT=os.environ.get('DST','/home/user/games/kart/s')
def K(p):
    if p not in CA:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{SX}/{p}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float);a=np.abs(x);i=int(np.argmax(a>.02*a.max()));CA[p]=x[max(0,i-60):]/a.max()
    return CA[p]
def N(f,l,d,h=((1,1),),a=.002):t=T(l);return sum(g*np.sin(2*np.pi*f*k*t)*np.exp(-t*d*(1+.35*(k-1))) for k,g in h)*np.minimum(1,t/a)
hz=lambda n:440*2**((n-69)/12)
BR=((1,1),(2,.55),(3,.5),(4,.3),(5,.18),(6,.1))
def brs(n,l,a=.02):t=T(l);f=hz(n)*(1+.012*np.exp(-t*30))*(1+.004*np.sin(2*np.pi*5.4*t)*np.minimum(1,t*3));s=sum(g*np.sin(k*sw(f)) for k,g in BR)*np.minimum(1,t/a)*np.minimum(1,(l-t)/.06);return ds(nrm(s),1.4)
def gl(p,r=1.):return cut(rt(rec('Percussion/Glock/'+p),r),1.1,.4)
def whoosh(l,f0,f1,q=.5,a=.3):
    n=int(l*SR);o=np.zeros(n);x=nz(n);m=8;u=np.arange(n)/n
    for i in range(m+1):c=f0*(f1/f0)**(i/m);o+=bp(x,c*(1-q*.6),c*(1+q),1)*np.clip(1-np.abs(u*m-i),0,1)
    return nrm(o*np.minimum(1,u/a)*np.minimum(1,(1-u)/(1-a))**1.3)
def boomy(l=1.4):return mix((cut(K('sci-fi-sounds/explosionCrunch_000'),l),.8,0),(thump(120,36,.8,14),1.1,0),(spit(.5,300,3500,.10),.35,0),(cut(rt(rec('Percussion/BDrumNewhit_v7_rr1*'),.8),1.2,.5),.7,0))
E={};ST={}
def add(k,xs,lv,rnd=0,dk=0):xs=xs if isinstance(xs,list) else [xs];E[k]=(xs,lv,rnd,dk)
G=((1,1),(2.76,.35),(5.4,.15))
add('coin',mix((N(hz(88),.5,11,G),.7,0),(N(hz(95),.7,8,G),1,.065),(gl('glock_medium_G6*'),.25,.065)),-3,.02)
add('box',mix((K('impact-sounds/impactGlass_light_000'),.7,0),(N(hz(84),.3,14,G),.5,.03),(N(hz(88),.3,14,G),.5,.07),(N(hz(91),.4,10,G),.6,.11),(whoosh(.35,1800,6000),.25,0)),-1,.04)
add('tick',mix((K('interface-sounds/tick_002'),.7,0),(N(1700,.05,80),.6,0)),-10,.05)
add('got',mix((N(hz(79),.5,9,G),.8,0),(N(hz(84),.5,9,G),.8,.07),(N(hz(91),.9,6,G),1,.14)),-2)
add('orb',mix((N(hz(76),.4,10,G),.8,0),(N(hz(83),.5,9,G),1,.07),(whoosh(.4,500,1800),.4,0)),-3)
for q in(1,2,3):add(f'mt{q}',mix((N(hz([0,81,86,91][q]),.32,13,((1,1),(2,.4),(3,.3))),.8,0),(N(hz([0,88,93,98][q]),.4,10,((1,1),(2,.35))),.8,.05),(spit(.12,2500,9000,.03),.35,0)),-3+q)
add('boost',[mix((whoosh(.9,350,2600,.6,.12),.9,0),(cut(K('sci-fi-sounds/thrusterFire_00'+str(i)),.8,.3),.55,0),(thump(150,60,.35,18),.7,0),(brs(67,.16),.10,.02),(brs(74,.22),.10,.10)) for i in(0,2)],2,.05)
add('hit',mix((K('impact-sounds/impactMetal_heavy_001'),.8,0),(K('impact-sounds/impactPunch_heavy_000'),.9,0),(sw_:=np.sin(sw(np.linspace(900,190,int(.55*SR))+90*np.sin(np.arange(int(.55*SR))/SR*2*np.pi*11)))*env(T(.55),.01,.25),.30,.06),(cut(K('impact-sounds/impactTin_medium_002'),.5),.5,.12)),3,.05)
add('hitok',mix((N(hz(91),.25,14,G),.8,0),(N(hz(96),.5,9,G),1,.06),(rec('Percussion/Triangle6-Hit_v2*')[:int(.5*SR)],.25,.06)),-2)
add('bump',[mix((K(f'impact-sounds/impactPlate_medium_00{i}'),.7,0),(K(f'impact-sounds/impactSoft_heavy_00{i}'),.9,0)) for i in range(3)],-3,.08)
add('wall',[mix((K(f'impact-sounds/impactWood_heavy_00{i}'),.8,0),(K(f'impact-sounds/impactPlate_heavy_00{i}'),.5,0),(thump(130,60,.2,30),.7,0)) for i in range(3)],0,.06)
add('rankUp',mix((N(hz(84),.22,16,((1,1),(2,.3))),.8,0),(N(hz(91),.35,12,((1,1),(2,.3))),1,.055)),-7)
add('rankDown',mix((N(hz(76),.2,16,((1,1),(2,.3))),.8,0),(N(hz(70),.3,12,((1,1),(2,.3))),1,.07)),-9)
add('throw',[mix((whoosh(.30,900,2600,.5,.35),1,0),(K('interface-sounds/drop_00'+str(i)),.35,0)) for i in(1,3)],-3,.08)
add('explode',boomy(),6,.04,.45)
add('thunder',mix((spit(.18,900,9000,.03,.001),1,0),(spit(.14,600,8000,.03,.001),.8,.07),(lp(nz(int(2.2*SR)),260)*env(T(2.2),.03,.6)*(1+.6*np.sin(T(2.2)*23)),.85,.05),(thump(90,34,1.1,8),.9,.05),(cut(rec('Percussion/gongHit_fff.wav'),1.6,.8),.25,.05)),6,0,.5)
add('star',mix(*[(N(hz(n),.5,9,G),.7,i*.055) for i,n in enumerate((79,83,86,91,95,98))],(rec('Percussion/BellTree_Stroke1_v1_Sum.wav')[:int(1.6*SR)],.35,0)),0)
add('count',mix((brs(67,.30,.008),.8,0),(rec('Percussion/Snare2-HitSN_v5_rr1*')[:int(.3*SR)],.35,0),(N(hz(79),.3,10),.4,0)),1)
add('count_go',mix(*[(brs(n,.95,.008),g,0) for n,g in((67,.5),(72,.6),(76,.5),(79,.6))],(cut(rec('Percussion/cymbal-crash1_mf_rr1*'),1.6,.9),.4,0),(thump(120,50,.4),.7,0)),4,0,.25)
add('lap',mix((gl('glock_medium_G5*'),.6,0),(gl('glock_medium_C6*'),.8,.12),(N(hz(84),.5,8,G),.5,.12),(N(hz(88),.7,7,G),.6,.24)),0)
add('final',mix(*[(brs(n,l),.55,t) for n,l,t in((79,.11,0),(79,.11,.14),(79,.11,.28),(84,.55,.42),(76,.55,.42),(72,.55,.42))],*[(rec('Percussion/Snare2-HitSN_v7_rr1*')[:int(.3*SR)],.4,t) for t in(0,.14,.28,.42)]),4,0,.35)
add('finish',mix(*[(brs(n,l),.5,t) for n,l,t in((72,.13,0),(76,.13,.15),(79,.13,.30),(84,.42,.45),(79,.13,.9),(84,1.0,1.05),(88,1.0,1.05),(79,1.0,1.05),(72,1.0,1.05))],(cut(rec('Percussion/cymbal-crash1_ff_rr1*'),2.0,1),.45,1.05),(thump(110,45,.5),.7,1.05)),4,0,.6)
add('jump',mix((whoosh(.32,500,2200,.5,.2),.7,0),(np.sin(sw(np.linspace(260,640,int(.18*SR))))*env(T(.18),.004,.09),.5,0)),-3,.05)
add('trick',mix((N(hz(88),.2,16,((1,1),(2,.4))),.7,0),(N(hz(95),.35,12,((1,1),(2,.4))),.8,.05),(whoosh(.35,1400,5000),.4,0)),-2,.04)
add('ui',mix((K('interface-sounds/click_002'),.5,0),(N(hz(84),.09,45,((1,1),(2,.2))),.8,0)),-8,.02)
add('ok',mix((N(hz(79),.16,24,((1,1),(2,.4))),.8,0),(N(hz(86),.35,13,((1,1),(2,.4))),1,.05),(K('interface-sounds/click_003'),.4,0)),-3)
add('back',mix((N(hz(79),.13,28,((1,1),(2,.3))),.8,0),(N(hz(72),.25,16,((1,1),(2,.3))),1,.05)),-6)
add('pop',[mix((spit(.09,900,7000,.018,.001),1,0),(thump(420,120,.10,60),.9,0),(K('interface-sounds/drop_00'+str(i)),.4,.02)) for i in(2,4)],2,.08)
add('burn',mix((lp(nz(int(.8*SR)),900)*env(T(.8),.02,.2),.9,0),(spit(.6,2000,8000,.12),.5,0)),1)
add('land',[mix((thump(140,55,.18,30),1,0),(K(f'impact-sounds/impactSoft_medium_00{i}'),.8,0),(spit(.12,400,2500,.03),.3,0)) for i in range(3)],-2,.08)
add('guard',mix((K('impact-sounds/impactMetal_light_002'),.7,0),(N(hz(88),.35,12,G),.7,0),(whoosh(.25,3000,900),.3,0)),0,.04)
add('glide',mix((whoosh(1.1,350,1500,.6,.35),.9,0),(cut(K('casino-audio/card-fan-1'),.5),.7,0),(N(hz(81),.5,8,G),.25,.1),(N(hz(88),.6,7,G),.25,.2)),0)
add('splash',mix((spit(.9,500,7000,.2,.01),.9,0),(bub(.7,26,350,1800),.7,.05),(thump(160,60,.25),.5,0)),1,.06)
# くり返す 音： エンジン（低回転・高回転）・タイヤ・風・水の中
def loop(x,l,f=.25):n=int(l*SR);m=int(f*SR);y=x[:n].copy();w=np.linspace(0,1,m)**.5;y[:m]=x[:m]*w+x[n:n+m]*w[::-1];return y
def engine(f,l,o,br,sd):
    lib.seed(sd);c=int(round(f*l));n=int(l*SR);t=(np.arange(n)*c/n);ph=t%1;ix=t.astype(int);am=1+.16*lib.rng().normal(size=c);jj=.012*lib.rng().normal(size=c);p=(ph+jj[ix])%1
    s=np.exp(-p*o)*am[ix]-.55*np.exp(-((p-.42)/.10)**2)*am[ix][::1];s=np.tile(s,3);r=lib.rng().normal(size=n);r=np.tile(r*(.3+.7*np.exp(-ph*5)),3)*br;x=s+r
    y=.9*lp(x,140,1)+1.0*bp(x,120,260,1)+.8*bp(x,360,620,1)+.45*bp(x,900,1500,1)+.18*bp(x,2200,4200,1);y=ds(nrm(y),1.7)[n:2*n];return y-y.mean()
LP={'eng_lo':(engine(56,2.0,7,.10,3),-6),'eng_hi':(engine(104,2.0,11,.16,5),-6),
 'tire':(loop((lambda x,w:(bp(x,720,1050,2)*(1+.5*w)+.6*bp(x,1350,1900,2)*(1-.4*w)+.35*bp(x,180,420,1)))(nz(int(2.4*SR)),nrm(lp(nz(int(2.4*SR)),7))),2.0),-6),
 'wind':(loop(bp(nz(int(3.4*SR)),260,1500,1)*(1+.4*nrm(lp(nz(int(3.4*SR)),1.6))),3.0),-10),'uwater':(loop(mix((lp(nz(int(3.4*SR)),240),1.6,0),(np.tile(bub(1.0,16,260,900),4)[:int(3.35*SR)],.35,0))[:int(3.4*SR)],3.0),-8)}
if __name__=='__main__':
    buf=[np.zeros(int(.05*SR))];pos=.05;mk=np.zeros(int(.02*SR));mk[:40]=.9;buf.append(mk);mark=pos;pos+=.02;buf.append(np.zeros(int(.15*SR)));pos+=.15;M={};info=[]
    def put(x,pad=.06):
        global pos;s=pos;buf.append(np.asarray(x));buf.append(np.zeros(int(pad*SR)));pos+=len(x)/SR+int(pad*SR)/SR;return round(s,4)
    for k,(xs,lv,rnd,dk) in E.items():
        L=[]
        for x in xs:
            x=np.asarray(x,float);e=np.nonzero(np.abs(x)>.004*np.abs(x).max())[0][-1];x=x[:e+1];x[-300:]*=np.linspace(1,0,min(300,len(x)))[-300:];g=10**((lv-19-loud(x))/20);pk=np.abs(x).max()*g;a=min(1,.95/pk);L.append([put(x*g*a),round(len(x)/SR,3),round(min(1.5,1/a),3),rnd,dk])
        M[k]=L if len(L)>1 else L[0];info.append((k,lv,round(L[0][2],2)))
    LO={}
    for k,(x,lv) in LP.items():
        g=10**((lv-19-loud(x))/20);n=len(x);m=int(.08*SR);y=np.concatenate([x[-m:],x,x[:m]])*g;a=min(1,.95/np.abs(y).max());s=put(y*a);LO[k]=[round(s+.08,4),round(n/SR,4),round(1/a,3)]
    X=np.concatenate(buf);open(OUT+'/fx.mp3','wb').write(mp3(X,'112k'));json.dump({'v':int(open(OUT+'/v','r').read()) if os.path.exists(OUT+'/v') else 1,'mark':mark,'m':M,'l':LO},open(OUT+'/fx.json','w'));print(round(len(X)/SR,1),'秒',[i for i in info if i[2]>1.6])
