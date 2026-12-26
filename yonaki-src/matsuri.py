# 夕凪まつりの お囃子：太鼓・鉦・笛。録音は 使わず ぜんぶ 計算で 作る。旋律も ここで 作った物   python3 matsuri.py 出力.mp3
import numpy as np,sys,subprocess,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
import os;W=os.environ.get("TMPDIR","/tmp")+"/_ma.wav";SR=44100;rng=np.random.default_rng(7);B=60/112;BARS=16;N=int(BARS*4*B*SR);L=np.zeros((N+SR*5,2));tm=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def put(x,t,g,pan):
    i=int(max(0,t)*SR);L[i:i+len(x)]+=x[:,None]*g*np.array([1-max(0,pan),1+min(0,pan)])
def odaiko(v):   # 大太鼓：低い 胴なり＋皮
    t=tm(1.5);f=66*(1+.28*np.exp(-t*26));p=2*np.pi*np.cumsum(f)/SR;return v*(np.sin(p)*np.exp(-t*4.2)+.42*np.sin(p*1.59)*np.exp(-t*8)+.25*np.sin(p*2.14)*np.exp(-t*12)+.5*bp(rng.normal(size=len(t)),180,1100)*np.exp(-t*55))
def shime(v):    # 締太鼓：高く 短い
    t=tm(.3);f=372*(1+.10*np.exp(-t*60));p=2*np.pi*np.cumsum(f)/SR;return v*(np.sin(p)*np.exp(-t*24)+.5*np.sin(p*1.63)*np.exp(-t*34)+.55*bp(rng.normal(size=len(t)),700,3800)*np.exp(-t*85))
def kane(v,o):   # 鉦：チャン（ひらく）／チキ（とめる）
    t=tm(.55 if o else .12);x=sum(a*np.sin(2*np.pi*f*t+k)*np.exp(-t*d*(1 if o else 5)) for k,(f,a,d) in enumerate([(1180,.7,9),(1873,.5,12),(2741,.35,16),(3390,.2,22)]));return v*x*np.minimum(1,t*900)
def fue(m,d,v,pre=None): # 笛：息まじり、しゃくり上げ、ゆれ
    t=tm(d+.09);f0=440*2**((m-69)/12);g=np.where(t<.05,2**(((pre or m-1.2)-m)/12*(1-t/.05)),1);vib=1+.0085*np.sin(2*np.pi*5.3*t+rng.random()*6)*np.clip((t-.16)*5,0,1);p=2*np.pi*np.cumsum(f0*g*vib)/SR
    e=np.minimum(1,t/.030)*np.clip((d+.05-t)/.06,0,1)*(.86+.14*np.sin(2*np.pi*5.3*t));n=bp(rng.normal(size=len(t)),f0*.8,min(f0*2.4,9000));n/=n.std()+1e-9
    return v*e*(np.sin(p)+.20*np.sin(2*p)+.07*np.sin(3*p)+.10*n+.22*n*np.exp(-t*40))
S=2/3   # はねる 裏拍
b=lambda bar,x:(bar*4+np.floor(x)+(S if x%1 else 0))*B+rng.normal()*.004
# 旋律（陽音階 ラ・ド・レ・ミ・ソ。2小節の 形を くり返して 覚えやすく）: (拍, 長さ, 高さ)
A=[[(0,1,81),(1,.5,79),(1.5,.5,81),(2,1.5,84),(3.5,.5,81)],[(0,1,79),(1,.5,76),(1.5,.5,79),(2,2,81)],[(0,.5,81),(.5,.5,84),(1,1,86),(2,.5,84),(2.5,.5,81),(3,1,79)],[(0,.5,76),(.5,.5,79),(1,.5,81),(1.5,.5,79),(2,2,76)]]
C=[[(0,1.5,86),(1.5,.5,88),(2,1,86),(3,.5,84),(3.5,.5,86)],[(0,1,84),(1,.5,81),(1.5,.5,84),(2,2,86)],[(0,.5,84),(.5,.5,81),(1,.5,79),(1.5,.5,81),(2,1,84),(3,1,81)],[(0,.5,79),(.5,.5,76),(1,1,74),(2,2,69+7)]]
form=A+A+C+A
for i in range(BARS):
    pre=None
    if i not in(7,):    # 1か所だけ 笛が 休んで 太鼓が 前へ
        for x,d,m in form[i]:put(fue(m,d*B*.94,.30+.05*rng.random(),pre),b(i,x),1,.22);pre=m
    fill=i%8==7
    for x,v in([(0,1),(1.5,.55),(2,.9),(3,.6)] if not fill else[(0,1),(.5,.6),(1,.85),(1.5,.6),(2,1),(2.5,.7),(3,1),(3.5,.8)]):put(odaiko(v*(.94+.1*rng.random())),b(i,x),.62,-.18)
    for k in range(8):x=k/2;v=[1,.42,.62,.5,.9,.42,.7,.62][k];put(shime(v*(.9+.2*rng.random())),b(i,x),.26,.10)
    for x,o in[(0,1),(1,0),(1.5,0),(2,1),(3,0),(3.5,0)]:put(kane(.9 if o else .55,o),b(i,x),.085,-.42)
# 通りの 奥で 鳴っている 感じ（壁の はね返り）
n=int(1.7*SR);ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/SR*4.2)[:,None];ir=sosfilt(butter(1,[200,3600],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(L[:,k],ir[:,k])[:len(L)] for k in(0,1)],1)
y=L*.75+w*.42;y[:SR*5]+=y[N:N+SR*5];y=y[:N];y=np.tanh(y/np.abs(y).max()*1.6);y*=.82/np.abs(y).max()   # 余りを 頭へ 回して 切れ目なく
sf.write(W,np.concatenate([y,y[:SR//2]]),SR);subprocess.run(['ffmpeg','-loglevel','error','-y','-i',W,'-c:a','libmp3lame','-b:a','112k',sys.argv[1]],check=True)
print('秒',round(N/SR,2),'平均',round(20*np.log10(np.sqrt((y**2).mean())),1),'dB')
F=np.abs(np.fft.rfft(y.mean(1)));q=np.fft.rfftfreq(N,1/SR);print({k:round(float(10*np.log10((F[(q>a)&(q<c)]**2).sum()/(F**2).sum())),1) for k,a,c in[('低',30,200),('中低',200,700),('中',700,2000),('高',2000,6000)]})
