# 効果音： env VS=楽器 VOD=声の作業場所 python3 sfx.py 出力先 → fx.mp3（1本に つないだ物）＋ fx.json、くり返しの音 l_*.mp3
import sys,os,json,subprocess,numpy as np
from inst import *
from music import box,twk,st,near
from scipy.signal import butter,sosfilt
R=np.random.default_rng(11);O=sys.argv[1];FX={}
T=lambda L:np.arange(int(L*SR))/SR
N=lambda L:R.standard_normal(int(L*SR))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a/(SR/2),min(.98,b/(SR/2))],'band',output='sos'),x,axis=0)
def lp(x,a,o=2): return sosfilt(butter(o,a/(SR/2),output='sos'),x,axis=0)
def hp(x,a,o=2): return sosfilt(butter(o,a/(SR/2),'high',output='sos'),x,axis=0)
def dc(L,t): return np.exp(-T(L)/t)
def sn(f,L,t,k=1): return np.sin(2*np.pi*f*T(L)*k)*dc(L,t)
def mixn(*a):
    n=max(int(t*SR)+len(x) for t,x in a);o=np.zeros((n,2))
    for t,x in a: x=x if x.ndim==2 else st(x);i=int(t*SR);o[i:i+len(x)]+=x
    return o
def add(k,x,pk=.8): # 大きさは 頂点で そろえる
    x=x if x.ndim==2 else st(x);x=x.copy();m=min(len(x),int(.02*SR));x[-m:]*=np.linspace(1,0,m)[:,None];FX[k]=x/max(1e-9,np.abs(x).max())*pk
room=hall(1.2,5,7);big=hall(3.2,1.9,9);rv=lambda x,g=.012,h=room:wet(x if x.ndim==2 else st(x),h,1)*0+wet(x if x.ndim==2 else st(x),h*g,1) if 0 else (lambda y:np.concatenate([y,np.zeros((len(h),2))])+np.stack([fftconvolve(np.concatenate([y[:,c],np.zeros(1)]),h[:,c]) for c in(0,1)],1)*g)(x if x.ndim==2 else st(x))
# 足音：石・草・砂・板 ×3
for i in range(4):
    v=R.uniform(.9,1.12)
    add(f'st0{i}',mixn((0,bp(N(.09),500*v,2600*v)*dc(.09,.012)+sn(150*v,.09,.016)*.9),(.055,bp(N(.08),900*v,5200)*dc(.08,.014)*.35)),.34)
    a=N(.17);a*=(R.random(len(a))>.6)*np.sin(np.pi*T(.17)/.17)**.6;add(f'st1{i}',mixn((0,bp(a,1200*v,6500)*.8),(0,lp(N(.1),300)*dc(.1,.03)*2)),.24)
    a=N(.2)*np.sin(np.pi*np.minimum(1,T(.2)/.2))**.8;add(f'st2{i}',bp(a,500*v,3300*v),.24)
    add(f'st3{i}',mixn((0,sn(205*v,.2,.035)+sn(338*v,.2,.022)*.6+sn(560*v,.2,.012)*.4+bp(N(.2),300,2500)*dc(.2,.008)*.7),(.06,sn(260*v,.1,.02)*.3)),.36)
add('jump',mixn((0,bp(N(.14),400,1800)*np.sin(np.pi*T(.14)/.14)*.7),(0,sn(170,.1,.03)*.4)),.26)
add('land',mixn((0,sn(95,.2,.045)*1.2+bp(N(.2),300,2200)*dc(.2,.02)*.7),(.05,bp(N(.1),700,3500)*dc(.1,.02)*.3)),.5)
# 画面
wd=lambda f,L=.09:sn(f,L,.018)+sn(f*2.76,L,.009)*.5+sn(f*5.4,L,.004)*.3
add('tick',wd(1250,.05),.16);add('ok',mixn((0,wd(880)),(.055,wd(1318))),.42);add('close',mixn((0,wd(990)),(.05,wd(660))),.32);add('open',mixn((0,bp(N(.12),900,5000)*np.sin(np.pi*T(.12)/.12)*.25),(.03,wd(784)),(.07,wd(1175))),.34);add('no',mixn((0,wd(330,.14)*1),(.11,wd(294,.16))),.4)
gl=Inst('Percussion/Glock',lo=200,hi=4500);g=lambda m,t=1.4:gl.note(m,t,.4)
add('coin',mixn((0,sn(2093,.5,.10)+sn(2093*2.7,.5,.03)*.4),(.07,sn(2793,.7,.16)+sn(2793*2.7,.7,.04)*.4)),.36)
add('stamp',mixn((0,sn(120,.2,.04)*1.6+bp(N(.2),200,1800)*dc(.2,.02)),(.16,g(86)*.5),(.24,g(90)*.5),(.32,g(93)*.6)),.6)
add('result',rv(mixn(*[(i*.09,g(m)*.6) for i,m in enumerate((74,78,81,86))])),.5);add('record',rv(mixn(*[(i*.08,g(m)*.6) for i,m in enumerate((74,78,81,86,85,86,90,93))],(.68,one('Percussion/BellTree_Stroke1_v1_Sum.wav',2.5)*.35))),.6)
add('good',rv(mixn((0,g(86)*.6),(.06,g(93)*.7))),.5);add('win',rv(mixn(*[(i*.10,g(m)*.6) for i,m in enumerate((81,86,90,93,90,93,98))],(0,one('Percussion/Tamb1-Roll_v2_rr1_Sum.wav',1.)*.3))),.6)
add('emo',mixn((0,twk(81,.08)[:int(.3*SR)]),(.05,twk(88,.10)[:int(.4*SR)])),.26);add('join',rv(mixn((0,g(81)*.5),(.12,g(86)*.6))),.4)
add('top',rv(mixn(*[(i*.16,box(m,.7)) for i,m in enumerate((86,90,93,98,97,93,90))]),.02),.42)
# 乗り物
add('sit',mixn((0,lp(N(.16),700)*dc(.16,.03)*2),(.03,sn(180,.12,.03)*.6)),.3);add('board',mixn((0,sn(150,.2,.04)+bp(N(.2),300,1500)*dc(.2,.03)*.6),(.16,sn(170,.2,.04)*.8+bp(N(.2),300,1500)*dc(.2,.03)*.5)),.42)
mt=lambda f,L,t:sum(a*sn(f*k,L,t/k**.5) for k,a in((1,1),(2.32,.6),(3.86,.4),(5.1,.25),(7.3,.12)))
add('bar',mixn(*[(i*.075,bp(N(.05),1500,6500)*dc(.05,.006)*.8+mt(900,.05,.008)*.4) for i in range(6)],(.50,mt(210,.5,.06)+sn(90,.5,.06)*1.3+bp(N(.5),400,3000)*dc(.5,.02))),.62)
def tri_(L=1.6): t=T(L);return bp(N(L),1800,5200)*.0+sum(a*np.sin(2*np.pi*1180*k*t) for k,a in((1,1),(2.0,.5),(2.98,.4),(4.1,.2)))*(np.abs(np.sin(2*np.pi*11*t))**6)*np.where(t<L-.3,1,np.exp(-(t-L+.3)/.08))
add('bell',tri_(1.1),.36);add('warn',mixn((0,sn(980,.14,.09)+sn(1960,.14,.05)*.4),(.13,sn(1310,.2,.10)+sn(2620,.2,.05)*.4)),.5)
wh=lambda L,a,b:sum(bp(N(L),f,f*1.5)*np.exp(-((T(L)/L-(i+.5)/8)/.16)**2) for i,f in enumerate(np.geomspace(a,b,8)))
add('hands',wh(.35,500,2600),.34);add('grab',mixn((0,mt(420,.2,.02)*.6+bp(N(.2),500,2600)*dc(.2,.015)),),.42);add('miss',rv(mixn((0,wh(.4,2400,300)*1.),(.12,mt(140,.6,.09)*1.2+sn(70,.6,.10)*1.4))),.66)
add('shutter',mixn((0,bp(N(.05),1800,9000)*dc(.05,.006)),(.055,bp(N(.08),1200,7000)*dc(.08,.010)*.8+sn(320,.08,.012)*.5)),.5)
# 屋台・遊び
add('eat',mixn((0,bp(N(.09)*(R.random(int(.09*SR))>.5),1200,6500)*dc(.09,.03)),(.13,bp(N(.09)*(R.random(int(.09*SR))>.5),900,5200)*dc(.09,.03)*.8)),.36);add('drink',mixn(*[(i*.17,np.sin(2*np.pi*(260*T(.1)+900*T(.1)**2))*np.sin(np.pi*T(.1)/.1)) for i in range(3)]),.3)
add('shot',mixn((0,bp(N(.12),500,7000)*dc(.12,.010)+sn(190,.12,.02)*1.2),(.0,sn(700,.05,.006))),.62);add('hit',mixn((0,sn(520,.2,.02)+sn(1430,.2,.012)*.6+bp(N(.2),600,4000)*dc(.2,.012)),(.09,sn(300,.2,.02)*.4)),.6);add('fall',mixn((0,sn(160,.3,.05)+bp(N(.3),200,1500)*dc(.3,.03)),(.13,sn(200,.2,.03)*.5)),.5);add('load',mixn((0,bp(N(.05),1000,5000)*dc(.05,.006)),(.13,mt(600,.12,.015)*.5+bp(N(.12),700,4000)*dc(.12,.01))),.4)
add('ring',rv(mixn((0,mt(1500,.5,.07)*.7),(.09,mt(1530,.5,.06)*.4),(.16,mt(1480,.5,.05)*.25)),.006),.5);add('clink',mixn((0,mt(1250,.2,.03)*.7),(.12,mt(1100,.3,.03)*.4),(.20,mt(1180,.3,.02)*.2)),.42);add('throw',wh(.22,500,1600),.24)
add('buzz',np.sign(np.sin(2*np.pi*140*T(.5)))*.4*np.minimum(1,(.5-T(.5))/.05),.26);add('go',rv(mixn((0,sn(1046,.7,.30)+sn(2092,.7,.15)*.4)),.008),.55);add('cnt',sn(523,.25,.09)+sn(1046,.25,.05)*.4,.5)
add('bump',mixn((0,sn(85,.35,.06)*1.5+bp(N(.35),200,2200)*dc(.35,.03)),(.03,mt(260,.3,.04)*.5)),.7);add('skid',bp(N(.5),900,2600)*(1+.6*np.sign(np.sin(2*np.pi*87*T(.5))))*np.minimum(1,(.5-T(.5))/.25)*np.minimum(1,T(.5)/.04),.3);add('boost',wh(.6,250,3500)+0*T(.6),.5)
add('pop',mixn((0,bp(N(.1),500,8000)*dc(.1,.006)+sn(260,.1,.012))),.6);add('gold',rv(mixn((0,g(98)*.7),(.05,g(102)*.6),(.10,g(105)*.5),(0,mt(2100,.8,.18)*.35))),.6)
# 花火：上がる・ひらく（低い 圧と あとの ぱらぱら）
t=T(1.7);add('lift',np.sin(2*np.pi*(700*t+260*t**2+6*np.sin(2*np.pi*5*t)))*np.sin(np.pi*t/1.7)**.7*.25+bp(N(1.7),600,3000)*np.sin(np.pi*t/1.7)*.12,.18)
for i,(f,c) in enumerate(((58,.0),(48,.9),(66,.5))):
    x=sn(f,1.6,.22)*1.6+lp(N(1.6),240)*dc(1.6,.20)*3+bp(N(1.6),300,2500)*dc(1.6,.04)*.8;cr=N(2.2)*(R.random(int(2.2*SR))>.9985);cr=bp(np.convolve(cr,np.exp(-np.arange(200)/40),'same'),1500,8000)*np.exp(-T(2.2)/.6)*np.minimum(1,T(2.2)/.3);add(f'bang{i}',rv(mixn((0,x),(.25,cr*c*2.5)),.02,big),.85)
# お化け屋敷
t=T(1.9);fm=150+45*np.sin(2*np.pi*.7*t)+np.cumsum(R.standard_normal(len(t)))*.05;ck=(np.sin(np.cumsum(2*np.pi*fm/SR))>.97)*1.;add('creak',rv(bp(ck+0*t,300,2600)*np.sin(np.pi*t/1.9)**.5,.03),.42)
add('thud',rv(sn(55,.9,.15)*1.6+lp(N(.9),400)*dc(.9,.06)*2,.04,big),.8);t=T(1.5)
add('sting',rv(mixn(*[(0,one(f'Percussion/susCymb1-hitstick_fff_rr1.wav',1.8)*.5)],*[(0,st(np.sign(np.sin(2*np.pi*f*t*(1+.004*np.sin(40*t))))*np.exp(-t/.5)*.16)) for f in(622,659,932,988,1397)],(0,sn(62,1.5,.3)*1.2)),.03),.85)
add('groan',rv(bp(np.sign(np.sin(np.cumsum(2*np.pi*(78+14*np.sin(2*np.pi*.6*t)+6*np.sin(2*np.pi*5*t))/SR)))*.5+N(1.5)*.1,200,900)*np.sin(np.pi*t/1.5),.04),.5);add('chain',rv(one('Miscellania Raw/Misc 1/chain_grind.wav',1.6),.02),.42);add('glass',rv(one('Miscellania Raw/Misc 1/glass_break2.wav',1.5),.02),.6)
t=T(2.2);add('breath',bp(N(2.2),400,1700)*(np.sin(np.pi*np.clip(t/.9,0,1))**2+.7*np.sin(np.pi*np.clip((t-1.1)/1.0,0,1))**2),.3);add('heart',mixn((0,sn(52,.3,.06)),(.20,sn(46,.3,.07)*.8)),.7);t_=T(.62);f_=np.interp(t_,[0,.12,.35,.62],[560,760,690,430]);ph_=2*np.pi*np.cumsum(f_)/SR;mw=sum(np.sin(ph_*k)*np.interp(t_,[0,.2,.62],[.4/k**2,1/k**1.1,.3/k**1.8]) for k in range(1,9))*np.interp(t_,[0,.05,.3,.62],[0,1,.8,0]);add('meow',rv(bp(mw,350,4200),.01),.42)
add('purr',lp(N(1.6),420)*np.clip(np.sin(2*np.pi*24*T(1.6)),0,1)**1.5*np.sin(np.pi*T(1.6)/1.6)**.5,.4)
add('page',mixn((0,bp(N(.24),1200,8000)*np.sin(np.pi*T(.24)/.24)**2*(.6+.4*R.random(int(.24*SR)))),(.17,bp(N(.05),500,3000)*dc(.05,.01))),.3)
add('laugh',rv(sum(np.concatenate([np.zeros(int(i*.16*SR)),np.sign(np.sin(2*np.pi*(430-i*18)*T(.11)+3*np.sin(2*np.pi*7*T(.11))))*np.sin(np.pi*T(.11)/.11),np.zeros(int((6-i)*.16*SR))])[:int(1.07*SR)] for i in range(6)),.05) if 0 else st(N(.01)*0+1e-6),.01)
add('drip',rv(np.sin(2*np.pi*(900*T(.1)+2400*T(.1)**2))*dc(.1,.02),.06,big),.3);add('knock',rv(mixn(*[(i*.19,wd(210,.12)*1+sn(130,.12,.03)) for i in range(3)]),.02),.6)
# まとめ
X=[np.zeros((4410,2))];M={};tt=4410
for k,x in FX.items(): M[k]=[round(tt/SR,4),round(len(x)/SR,4)];X+=[x,np.zeros((3500,2))];tt+=len(x)+3500
enc=lambda x,p,b:subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',b,p],input=np.asarray(x,np.float32).tobytes(),check=True)
if 'loop' not in sys.argv: enc(np.concatenate(X),O+'/fx.mp3','96k');json.dump(M,open(O+'/fx.json','w'),separators=(',',':'));print('効果音',len(M),round(tt/SR),'秒')
# ---- くり返し：頭と おしりを まぜて つなぐ
def loop(k,x,pk=.6,b='72k',xf=.5):
    x=x if x.ndim==2 else st(x);f=int(xf*SR);n=len(x)-f;w=np.linspace(0,1,f)[:,None];y=x[:n].copy();y[:f]=x[:f]*np.sqrt(w)+x[n:]*np.sqrt(1-w);y=y/np.abs(y).max()*pk;h=int(.12*SR);enc(np.concatenate([y[-h:],y,y[:int(.4*SR)]]),f'{O}/l_{k}.mp3',b);print(k,round(n/SR,4),end=' ')
S2=lambda f:np.stack([f(),f()],1)
def slow(L,a=.15): return np.clip(1+lp(N(L),a*3,1)*a*160,.15,2.2)
if 'fx' not in sys.argv:
    loop('wind',S2(lambda:bp(N(6.5),180,900)*slow(6.5)+bp(N(6.5),900,3200)*.25*slow(6.5)))
    loop('roll',S2(lambda:(lp(N(4.5),160)*2.4+bp(N(4.5),250,1100)*.6)*(1+.35*np.sin(2*np.pi*13*T(4.5)))+bp(N(4.5),2300,3900)*.10*(1+np.sin(2*np.pi*26*T(4.5)))))
    c=np.zeros(int(4.5*SR));cl=bp(N(.08),900,5000)*dc(.08,.009)+mt(520,.08,.014)*.5+sn(140,.08,.02)
    for i in range(18): j=int(i*.25*SR);c[j:j+len(cl)]+=cl[:len(c)-j]*R.uniform(.8,1.1)
    loop('lift',st(c+lp(N(4.5),120)*.4),.6,xf=.0625 if 0 else .5)
    t=T(9.);loop('sea',S2(lambda:sum((lp(N(9.),700)*1.6+bp(N(9.),700,4200)*.5)*np.clip(np.sin(2*np.pi*(t/9.*q)+p),0,1)**1.6 for q,p in((2,0),(1,2.1),(3,4.)))))
    # 人の ざわめき：声を 重ねて、言葉が 分からないように 低く こもらせる
    V=os.environ.get('VOD');cr=np.zeros((int(12*SR),2))
    if V:
        import glob
        fs=[f for f in sorted(glob.glob(V+'/*.npy')) if not any(q in f for q in('_s1','_s2','_scare','_sway','pa_','_up','_fire'))]
        for i in range(150):
            x=np.load(fs[R.integers(len(fs))]);r=R.uniform(.82,1.12)*24000/SR;y=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x);s=int(R.random()*len(cr));y=y[:len(cr)];p=R.random();g=R.uniform(.2,1)**2;idx=(s+np.arange(len(y)))%len(cr);cr[idx,0]+=y*g*(1-p);cr[idx,1]+=y*g*p
        cr=lp(bp(cr,220,2100),1500);cr=cr+np.stack([fftconvolve(np.tile(cr[:,c],2),big[:,c])[len(cr):2*len(cr)] for c in(0,1)],1)*.02
        loop('crowd',cr,.5)
        for k,l in (('scr',('s1','s2')),):  # 列車の みんなの 悲鳴
            x=np.zeros((int(6*SR),2))
            for i in range(34):
                f=np.load(f"{V}/{['nagi','riku','mio','haru','kana','sena','yuzu','shiori'][i%8]}_{l[R.integers(2)]}.npy");r=R.uniform(.9,1.1)*24000/SR;y=np.interp(np.arange(0,len(f)-1,r),np.arange(len(f)),f);s=int(R.random()*len(x));p=R.random();idx=(s+np.arange(min(len(y),len(x))))%len(x);y=y[:len(x)];x[idx,0]+=y*(1-p);x[idx,1]+=y*p
            loop(k,hp(lp(x,5200),260),.6)
    t=T(6.5);ins=lambda f,q,p:np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*q*t+p),0,1)**3*np.clip(np.sin(2*np.pi*t/3.0+p),0,1)
    loop('bug',np.stack([ins(4300,24,0)+.6*ins(3650,17,2)+bp(N(6.5),4000,7000)*.05,ins(4450,22,1)+.6*ins(3700,19,4)+bp(N(6.5),4000,7000)*.05],1),.4)
    loop('water',S2(lambda:bp(N(5.5),700,6500)*.7*slow(5.5,.05)+lp(N(5.5),500)*.8))
    loop('hum',st(np.sin(2*np.pi*55*T(4.5))*.5+np.sin(2*np.pi*110*T(4.5))*.25+bp(N(4.5),100,500)*.25+(np.sin(2*np.pi*165*T(4.5))*.1)),.4)
    t=T(3.5);en=sum(np.sin(2*np.pi*k*46*t+k*k)*(1/k**.8) for k in range(1,14))*(1+.25*np.sin(2*np.pi*23*t));loop('eng',st(np.tanh(en*.8)+bp(N(3.5),200,1600)*.12),.5)
    t=T(8.5);loop('fire',st(lp(N(8.5),300)*.5+0*t),.2)
print()
