# 役割戦の わざの音と 曲：全部 計算で 作る（録音なし）。 python skill_snd.py 出力先(teccho) → s/sk.mp3・s/r0〜r2.mp3・web/sk.js
# 高く 細く 鳴りつづける 音は 使わない（ユーザー指示）。曲は 104拍・24小節＝前の曲と 同じ長さ（audio.js の しくみを そのまま 使う）
import os,sys,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt
SR=44100;R=np.random.default_rng(11);O=sys.argv[1]
def f_(x,f,ty,o=2):return sosfilt(butter(o,np.clip(np.asarray(f)/(SR/2),1e-4,.98),ty,output='sos'),x)
lo=lambda x,f,o=2:f_(x,f,'low',o);hi=lambda x,f,o=2:f_(x,f,'high',o);bp=lambda x,a,b,o=2:f_(x,[a,b],'band',o)
T=lambda L:np.arange(int(L*SR))/SR;nz=lambda n:R.standard_normal(n)
def swf(L,f):f=np.asarray(f(T(L)));return np.cumsum(f)/SR*2*np.pi
def saw(ph,n=14,d=1.):return sum(np.sin(ph*k)/k**d for k in range(1,n+1))
def env(t,a,d):return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)*d)
def svf(x,fc,q=.7):# 動く 低域フィルター
    y=np.zeros(len(x));b=l=0.;fc=np.clip(fc,20,9000);F=2*np.sin(np.pi*fc/SR)
    for i in range(len(x)):
        h=x[i]-l-q*b;b+=F[i]*h;l+=F[i]*b;y[i]=l
    return y
def norm(x,p=.9):return x*p/np.abs(x).max()
C={}
def put(n,x):C[n]=norm(x)
t=T(.62);put('dash',svf(nz(len(t)),300+3600*np.exp(-((t-.10)/.09)**2))*env(t,.05,7)+np.sin(swf(.62,lambda t:150*np.exp(-t*7)+44))*env(t,.01,12)*1.2)
t=T(1.7);ch=sum(np.sin(2*np.pi*f*t+np.sin(2*np.pi*f*2*t)*.5*np.exp(-t*5))*env(np.maximum(0,t-d),.05,2.4)*(t>=d) for f,d in[(220,0),(277.2,.09),(329.6,.18),(440,.27)]);put('ringh',lo(ch,1500)+lo(nz(len(t)),500)*env(t,.25,4)*.25)
t=T(2.4);x=np.sin(swf(2.4,lambda t:330*np.exp(-t*2.2)+118))*env(t,.012,3.2);d=np.zeros(len(t));
for k,g in[(0,1),(.31,.42),(.62,.2),(.95,.1)]:n=int(k*SR);d[n:]+=x[:len(x)-n]*g
put('wave_',lo(d,1100)+svf(nz(len(t)),200+1500*np.exp(-t*2))*env(t,.2,3)*.35)   # 聴き波
t=T(.75);x=np.zeros(len(t))
for i,a in enumerate([0,.045,.10,.17,.23,.32,.41,.5]):
    n=int(a*SR);q=T(.10);h=(np.sin(2*np.pi*(480+R.random()*240)*q)+np.sin(2*np.pi*(930+R.random()*260)*q)*.5+nz(len(q))*.25*np.exp(-q*160))*np.exp(-q*70);x[n:n+len(h)]+=h[:len(x)-n]*(1-.08*i)
put('naru',x)   # 鳴子
t=T(.95);x=np.zeros(len(t))
for a,f,g in[(0,170,.7),(.10,205,.6),(.20,240,.6),(.33,92,1.6)]:
    n=int(a*SR);q=T(.55);h=(sum(np.sin(2*np.pi*f*m*q)*w*np.exp(-q*(9+m*5)) for m,w in[(1,1),(2.31,.5),(3.87,.3),(5.4,.15)])+lo(nz(len(q)),2600)*np.exp(-q*40)*.8)*g;x[n:n+len(h)]+=h[:len(x)-n]
put('wall',x);
t=T(.6);put('wallx',lo(nz(len(t)),1500)*np.exp(-t*8)+np.sin(swf(.6,lambda t:120*np.exp(-t*4)+38))*np.exp(-t*6))
t=T(.5);put('stake',lo(nz(len(t)),1800)*np.exp(-t*60)+np.sin(swf(.5,lambda t:260*np.exp(-t*14)+60))*np.exp(-t*11)+np.sin(2*np.pi*410*t)*np.exp(-t*26)*.3)
# 火の帯：ぼうっと ゆれる 燃える音＋ときどき はぜる。前は とびとびの はぜる音だけが 大きく、そろえた 結果 本体が ほぼ 聞こえなかった（−28dB）
t=T(2.);Q=np.random.default_rng(5);x=lo(Q.standard_normal(len(t)),620);x=x/np.abs(x).max()*(.62+.38*np.sin(2*np.pi*3.1*t+np.sin(2*np.pi*1.3*t)*2))+.35*bp(Q.standard_normal(len(t)),300,1500)/3
for a in np.sort(Q.random(13))*1.7:n=int(a*SR);q=T(.05);x[n:n+len(q)]+=bp(Q.standard_normal(len(q)),500,2600)*np.exp(-q*130)*(.35+.4*Q.random())
put('hisen',np.tanh(x*2.4)*np.minimum(1,t/.12)*np.minimum(1,(2-t)/.5))
def brass(f,L,b=1400,a=.05,d=1.4):t=T(L);p=sum(saw(2*np.pi*f*(1+x)*t+x*99) for x in(-.004,0,.0045));return svf(p,f*1.5+b*env(t,a,d*1.4),.9)*env(t,a,d)
def mixat(L,P):
    x=np.zeros(int(L*SR))
    for a,y,g in P:n=int(a*SR);m=min(len(y),len(x)-n);x[n:n+m]+=y[:m]*g
    return x
kick=lambda f=52,L=.6:np.sin(swf(L,lambda t:130*np.exp(-t*30)+f))*np.exp(-T(L)*7)
put('ulA',mixat(2.3,[(0,kick(44,1.4),1.5),(0,brass(110,2.2),.5),(0,brass(165,2.2),.36),(.16,brass(220,2.),.34),(.16,brass(277.2,2.),.26)]))
put('ulE',mixat(2.1,[(0,kick(38,1.4),1.6),(0,brass(77.8,.55,900,.03,2.6),.7),(.0,brass(82.4,.55,900,.03,2.6),.6),(.42,brass(73.4,1.5,900,.03,1.9),.8),(.42,brass(77.8,1.5,900,.03,1.9),.6)]))
put('ulR',mixat(1.3,[(0,brass(220,1.1,900,.03,3),.4),(.13,brass(330,1.1,1000,.03,3),.5),(0,kick(55,.5),.6)]))
put('dn_',mixat(1.3,[(0,kick(36,1.2),1.4),(.02,brass(98,1.1,500,.02,3),.5),(.2,brass(92.5,1.1,400,.02,2.6),.6)]))
put('up_',mixat(1.2,[(0,brass(196,1.,700,.04,3),.5),(.12,brass(293.7,1.,800,.04,3),.5)]))
t=T(.28);put('blk',(np.sin(2*np.pi*210*t)+np.sin(2*np.pi*533*t)*.6+np.sin(2*np.pi*790*t)*.3)*np.exp(-t*26)+lo(nz(len(t)),1800)*np.exp(-t*90)*.6)
put('calm_',mixat(2.6,[(k*.11,lo(np.sin(2*np.pi*f*T(2.2))*env(T(2.2),.18,1.8),1400),.5) for k,f in enumerate([146.8,220,293.7,370,440])]+[(0,lo(nz(int(2.4*SR)),420)*env(T(2.4),.5,2),.4)]))
def wr(x,p,br):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(1 if x.ndim==1 else 2),'-i','-','-c:a','libmp3lame','-b:a',br,'-map_metadata','-1',p],input=x.astype('<f4').tobytes(),check=True)
if 'bgm' not in sys.argv[2:3]:
    X=[np.zeros(int(.1*SR))];X[0][int(.05*SR)]=.98;X[0][int(.05*SR)+1]=-.98;a=.1;J={}
    for n,x in C.items():J[n]=[[round(a,5),round(len(x)/SR,5)]];X+=[x,np.zeros(1500)];a+=(len(x)+1500)/SR
    wr(np.concatenate(X),O+'/s/sk.mp3','112k');open(os.environ.get('JS',os.path.dirname(os.path.abspath(__file__))+'/../web/sk.js'),'w').write('// sound/skill_snd.py が 書き出す（手で 直さない）\nexport const SK='+json.dumps(J,separators=(',',':'))+';\n');print({k:round(len(v)/SR,2) for k,v in C.items()})
if 'sfx' in sys.argv[2:3]:sys.exit()
# ---- 曲：ニ短調。低い 脈 → 刻み → 太鼓 の 3枚
BT=60/104;N=int(24*4*BT*SR);m=lambda k:440*2**((k-69)/12)
def put_(B,x,at,g=1,pan=0):
    n=int(at*SR)%N;L=np.cos((pan+1)*np.pi/4);Rr=np.sin((pan+1)*np.pi/4)
    i=(n+np.arange(len(x)))%N;np.add.at(B[:,0],i,x*g*L);np.add.at(B[:,1],i,x*g*Rr)
CH=[38,38,34,34,31,31,33,33]*3;TR=[(50,53,57),(50,53,57),(46,50,53),(46,50,55),(43,46,50),(43,48,50),(45,49,52),(45,50,52)]*3
B0=np.zeros((N,2));B1=np.zeros((N,2));B2=np.zeros((N,2))
def bass(f,L,c,g=1):t=T(L);p=saw(2*np.pi*f*t,20)*.6+np.sin(2*np.pi*f*t)*1.1;return svf(p,c*np.exp(-t*7)+90,.55)*np.minimum(1,t/.004)*np.minimum(1,(L-t)/.02)*g
def pad(fs,L,c):
    t=T(L);p=sum(saw(2*np.pi*f*(1+x)*t+f*x*7,9,1.2) for f in fs for x in(-.0035,.0035));return lo(lo(p,c),c)*np.sin(np.pi*np.minimum(1,t/L))**.7
for b in range(24):
    t0=b*4*BT;r=m(CH[b]);sec=b//8
    for i in range(8):
        if i in(0,1,3,4,6,7) or sec==2:put_(B0,bass(r*(2 if i==7 and b%2 else 1),BT*.46,520+160*((b*5+i*3)%4),.9 if i%4 else 1.1),t0+i*BT/2,.30)
    if b%2==0:put_(B0,pad([m(k) for k in TR[b]],8*BT*1.12,520),t0,.040,-.35);put_(B0,pad([m(k+7 if j==0 else k) for j,k in enumerate(TR[b])],8*BT*1.12,430),t0+.03,.034,.35)
    if b%8==7:t=T(4*BT);put_(B0,svf(nz(len(t)),120+500*(t/t[-1])**2)*(t/t[-1])**2,t0,.10)
    # 刻み：16分の 分散和音。小節ごとに 開いて 閉じる
    q=[0,2,1,0,2,1,2,0,1,2,0,1,2,1,0,2]
    for i in range(16):
        if (i*7+b*3)%5==0 and sec<2:continue
        f=m(TR[b][q[i]]+12);t=T(.2);c=260+520*(.5-.5*np.cos((b*16+i)/64*np.pi));put_(B1,svf(saw(2*np.pi*f*t,8),c*np.exp(-t*12)+140,.4)*np.exp(-t*15)*np.minimum(1,t/.003),t0+i*BT/4,.16 if i%4 else .22,.45*np.sin(i*2.1))
    if b%4==3:put_(B1,brass(r*2,2.2,500,.4,1.2),t0+2*BT,.10,.2)
    # 太鼓
    for i in(0,1.5,2,3.5) if sec!=1 else(0,1,2,3):put_(B2,kick(49,.42),t0+i*BT,.62)
    for i in(1,3):t=T(.3);put_(B2,(bp(nz(len(t)),180,900)*1.4+np.sin(2*np.pi*165*t)*.5)*np.exp(-t*19),t0+i*BT,.34)
    for i in range(16):
        if i%2==0 or (i+b)%7==0:t=T(.05);put_(B2,bp(nz(len(t)),2500,5200)*np.exp(-t*95),t0+i*BT/4,.030 if i%4 else .046,.3)
    if b%8==7:
        for i in range(6):t=T(.4);put_(B2,np.sin(swf(.4,lambda t:(150-i*14)*np.exp(-t*9)+58))*np.exp(-t*9),t0+(2.5+i*.25)*BT,.4,-.4+i*.16)
tot=np.abs(B0+B1*.8+B2*.8).max();A=int(.05*SR);
for i,B in enumerate((B0,B1,B2)):
    x=B*.86/tot;out=np.zeros((A+int(.05*SR)+N+int(.3*SR),2));s=A+int(.05*SR);out[s:s+N]=x;out[s+N:]=x[:len(out)-s-N];out[A-int(.0)]=[.9,.9];wr(out,f'{O}/s/r{i}.mp3','112k');print(i,round(np.sqrt((x**2).mean()),3))
