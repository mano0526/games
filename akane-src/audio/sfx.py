# 効果音を 計算で作る（本物らしい 重なり：低い圧・はじける音・尾）。python3 sfx.py / env DST
import numpy as np,os,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;D=os.environ['DST'];R=np.random.default_rng(11)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,a,o=2):return sosfilt(butter(o,a,fs=SR,output='sos'),x,axis=0)
def hp(x,a,o=2):return sosfilt(butter(o,a,'high',fs=SR,output='sos'),x,axis=0)
def T(s):return np.arange(int(s*SR))/SR
def nz(n):return R.normal(size=n)
def sv(n,x,pk=.9,loop=0,br='64k'):
    x=np.asarray(x,float);x=x/np.abs(x).max()*pk
    if loop:p=int(.2*SR);x=np.r_[x[-p:],x,x[:p]]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,f'{D}/{n}.mp3'],input=x.astype(np.float32).tobytes(),check=True);print(n,len(x)/SR)
def per(n,f):# つなぎ目のない ざつ音（周波数の形 f(Hz)）
    q=np.fft.rfftfreq(n,1/SR);X=f(q)*np.exp(2j*np.pi*R.random(len(q)));return np.fft.irfft(X,n)
def ds(x,k):return np.tanh(x*k)/np.tanh(k)
def room(x,l=1.6,g=.4,c=3500):n=int(l*SR);t=np.arange(n)/SR;ir=lp(nz(n),c)*np.exp(-t*5/l);ir/=np.sqrt((ir**2).sum());y=np.r_[x,np.zeros(n)];return y+g*fftconvolve(y,ir)[:len(y)]
def boom(l,low=1,cr=1,seed=0):
    t=T(l);n=len(t);x=1.5*low*lp(nz(n),90)*np.exp(-t*2.2)*6+lp(nz(n),420)*np.exp(-t*3.4)*3+bp(nz(n),500,3800)*np.exp(-t*9)*1.1*cr;f=38+70*np.exp(-t*16);x+=1.3*low*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3)
    for i in range(int(26*cr)):a=int(R.uniform(.02,l*.55)*SR);m=int(.05*SR);x[a:a+m]+=bp(nz(m),700,6000)[:len(x[a:a+m])]*np.exp(-np.arange(m)/SR*90)[:len(x[a:a+m])]*R.uniform(.2,1)*np.exp(-a/SR*1.6)
    x*=np.minimum(1,t*900);return room(ds(x/np.abs(x).max(),3.2),1.8,.35,2400)
sv('boom',boom(2.2));sv('bigboom',boom(4.2,1.4,1.4),.95);x=lp(boom(2.4,1.2,.2),420,3);sv('far',x,.8)
# 機銃：1回ぶん（20発/秒を 0.4秒くり返し）
n=int(.4*SR);x=np.zeros(n)
for k in range(8):
    a=int(k*.05*SR);m=n;t=np.arange(m)/SR;s=(ds(bp(nz(m),180,5200)*np.exp(-t*85)*1.4+np.sin(2*np.pi*(120-300*np.minimum(t,.2))*t)*np.exp(-t*55),2.6)+lp(nz(m),300)*np.exp(-t*30)*.8)*R.uniform(.85,1);x+=np.roll(s*(t<.36),a)
sv('gun',x,.85,1)
t=T(.9);x=lp(nz(len(t)),700)*np.exp(-t*5)*2+bp(nz(len(t)),200,2600)*np.exp(-t*7);sv('gunend',room(x,1.6,.5,1800),.5)
# ミサイル発射：はなれる音 → 点火 → 遠ざかる ごう音
t=T(2.8);n=len(t);e=np.clip((t-.10)/.05,0,1)*np.exp(-np.maximum(t-.1,0)*1.45);c=nz(n);x=bp(c,160,5200)*e*1.0+lp(c,240)*e*2.4+bp(nz(n),2500,9000)*e*np.exp(-t*3)*.8;x+=np.exp(-t*60)*np.sin(2*np.pi*210*t)*.9;x*=1+.35*lp(nz(n),40)*6;sv('msl',room(ds(x/np.abs(x).max(),2.4),1.2,.25),.9)
t=T(1.0);sv('flare',room(bp(nz(len(t)),900,7000)*np.exp(-t*9)*np.minimum(1,t*200)+lp(nz(len(t)),200)*np.exp(-t*20)*2,1,.3),.7)
t=T(.35);x=ds(bp(nz(len(t)),300,5200)*np.exp(-t*30)+.8*np.sin(2*np.pi*170*t)*np.exp(-t*24)+.45*np.sin(2*np.pi*1370*t)*np.exp(-t*40),2);sv('hit',x,.9);t=T(.16);sv('tick',(np.sin(2*np.pi*2100*t)*np.exp(-t*60)+.6*bp(nz(len(t)),1500,7000)*np.exp(-t*90)),.6)
# エンジン：ごう音（つなぎ目なし）・高い回転音・風
n=4*SR;q=per(n,lambda f:1/(1+(f/110)**1.5)*(f>24)+.10/(1+((f-900)/900)**2));q/=np.abs(q).max();am=per(n,lambda f:(f>2)&(f<22));am/=np.abs(am).max();sv('eng',ds(q*(1+.5*am),1.8),.85,1)
q=per(n,lambda f:(f>30)/(1+(f/260)**1.35));am=per(n,lambda f:(f>8)&(f<60));am/=np.abs(am).max();sv('ab',ds(q/np.abs(q).max()*(1+.8*am),3.2),.9,1)
t=np.arange(n)/SR;x=sum(a*np.sin(2*np.pi*f*t+p+.8*np.sin(2*np.pi*r*t)) for f,a,p,r in((1180,1,0,.5),(1770,.5,1,.75),(2360.25,.45,2,1),(3540,.3,.4,.5),(590,.4,1.2,.25)));x+=per(n,lambda f:np.exp(-((f-2400)/900)**2))/1*60;sv('whine',x/np.abs(x).max(),.6,1)
q=per(n,lambda f:(f>120)*np.exp(-((np.log2(np.maximum(f,1)/700))/1.5)**2));am=per(n,lambda f:(f>.4)&(f<4));am/=np.abs(am).max();sv('wind',q/np.abs(q).max()*(1+.45*am),.8,1)
t=T(1.5);x=bp(nz(len(t)),90,900)*np.exp(-((t-.5)/.22)**2)+lp(nz(len(t)),120)*np.exp(-((t-.55)/.3)**2)*2;sv('pass',ds(x/np.abs(x).max(),2),.85)
# きしみ（急旋回）
q=per(n,lambda f:(f>35)*np.exp(-((f-85)/60)**2)+.2*np.exp(-((f-420)/160)**2));am=per(n,lambda f:(f>6)&(f<26));am/=np.abs(am).max();sv('buffet',ds(q/np.abs(q).max()*(1+1.2*am),2.4),.85,1)
# 計器の音
def tone(f,l,h=(1,.25,.1),a=400,r=60):t=T(l);x=sum(g*np.sin(2*np.pi*f*(i+1)*t) for i,g in enumerate(h));return x*np.minimum(1,t*a)*np.minimum(1,(l-t)*r)
sv('seek',np.r_[tone(1250,.055),np.zeros(int(.12*SR))],.5);n=int(.5*SR);t=np.arange(n)/SR;sv('locked',np.sign(np.sin(2*np.pi*1560*t))*.4+np.sin(2*np.pi*1560*t),.42,1)
sv('alarm',np.r_[tone(880,.085,(1,.5,.35)),np.zeros(int(.045*SR)),tone(1174,.085,(1,.5,.35)),np.zeros(int(.045*SR))],.6);sv('stall',np.r_[tone(520,.16,(1,.6,.4)),np.zeros(int(.09*SR))],.6)
sv('empty',np.r_[tone(300,.05,(1,.4)),tone(220,.09,(1,.4))],.55);sv('reload',np.r_[hp(nz(900),1500)*np.exp(-np.arange(900)/160)*.7,np.zeros(1800),tone(990,.05)],.5);sv('ui',tone(1320,.045,(1,.3),500,90),.4)
t=T(.5);sv('ok',sum(np.where(t>d,np.sin(2*np.pi*f*(t-d))*np.exp(-(t-d)*13),0) for f,d in((880,0),(1318.5,.055),(1760,.11))),.5);sv('back',np.r_[tone(880,.05),tone(620,.08)],.4)
t=T(1.6);x=sum(np.where(t>d,(np.sin(2*np.pi*f*(t-d))+.3*np.sin(2*np.pi*2.76*f*(t-d))*np.exp(-(t-d)*9))*np.exp(-(t-d)*4.2),0) for f,d in((1174.7,0),(1760,.07)));sv('kill',room(x,1.2,.3),.6)
t=T(2.4);f=60+900*(t/2.4)**2.2;x=np.sin(2*np.pi*np.cumsum(f)/SR)*(t/2.4)**1.5+bp(nz(len(t)),300,6000)*(t/2.4)**3*.8;sv('charge',x,.8)
t=T(2.0);f=1400*np.exp(-t*6)+70;x=ds(np.sin(2*np.pi*np.cumsum(f)/SR)+bp(nz(len(t)),100,6000)*.8,3)*np.exp(-np.maximum(t-1.3,0)*6);sv('beam',room(x,1.6,.4),.95)
t=T(1.3);x=np.sin(2*np.pi*np.cumsum(420*np.exp(-t*2.4)+40)/SR)*np.exp(-t*1.8)+lp(nz(len(t)),900)*np.exp(-t*5)*.8;sv('slow',room(x,1.6,.5),.85);t=T(1.0);x=np.sin(2*np.pi*np.cumsum(60+500*t**2)/SR)*t+bp(nz(len(t)),400,5000)*t**3;sv('slowoff',x,.6)
t=T(.5);sv('zoom',bp(nz(len(t)),500,3000)*np.exp(-((t-.15)/.07)**2),.4)
t=T(1.8);sv('crash',room(ds(boom(1.8,1.3,2)[:len(t)]*1+bp(nz(len(t)),1500,8000)*np.exp(-t*5)*.5,2.5),1.5,.3),.95)
