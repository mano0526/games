# python3 level.py  ゲームの中での 音の 大きさ（耳の 感じ方で 重みづけ、dB）を ならべる
import json,os,sys,numpy as np,soundfile as sf
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../kart/s/')
def aw(x,sr):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr)+1e-9;f2=f*f
    A=12194**2*f2*f2/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2))*1.2589
    return np.fft.irfft(X*A,len(x))
def lv(x,sr,w=.1,mx=1):
    n=int(sr*w);e=np.add.reduceat(x*x,np.arange(0,len(x),n))/n;e=e[:max(1,len(e)-1)];return 10*np.log10((e.max() if mx else e.mean())+1e-12)
rd=lambda p:(lambda a:(a[0].mean(1) if a[0].ndim>1 else a[0],a[1]))(sf.read(p))
f=lambda x,m:m*(x/10)**1.5
print('曲（平均）');
for n in 'menu grass desert snow night beach autumn lava space battle win'.split():
    p=D+f'm_{n}.mp3'
    if os.path.exists(p):x,sr=rd(p);print(' ',n,round(lv(aw(x,sr)*f(6,.62),sr,.1,0),1))
j=json.load(open(D+'fx.json'));x,sr=rd(D+'fx.mp3');i=int(np.argmax(np.abs(x)>=.25));off=i/sr-j.get('mark',0)
cut=lambda L:x[int((L[0]+off)*sr):int((L[0]+L[1]+off)*sr)]
R=[]
for k,L in j['m'].items():
    L=L[0] if isinstance(L[0],list) else L;R.append((lv(aw(cut(L),sr)*f(8,.95)*(L[2] or 1),sr),k,round(float(np.abs(cut(L)).max()*(L[2] or 1)*f(8,.95)),2)))
print('効果音（いちばん 大きい所・山の高さ）');[print('  %.1f %s %s'%r) if 0 else print('  %.1f %s %s'%(r[0],r[1],r[2]),end='') for r in sorted(R)]
print('\nつづく音');
for k,L in j['l'].items():
    for nm,g in(('eng_lo',.8),('eng_hi',.85),('tire',1.05),('wind',.8),('uwater',1)):
        if k==nm:print(' ',k,round(lv(aw(cut(L),sr)*f(4,1.75)*g*L[2],sr,.1,0),1))
