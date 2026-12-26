# 高く 鳴りつづける「チーン」さがし：各音の 後ろ（強い所から .06秒 後〜）で、1.5kHzより上の 細い山が まわりより 何dB 高く、全体の 何割か。python ring.py
import re,json,subprocess,sys,os,numpy as np
D=os.path.dirname(os.path.abspath(__file__));SR=44100
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
s=open(D+'/../web/sfx.js').read();out=[]
for nm,f in(('SFX','fx'),('AMB','amb')):
    x=load(f'{D}/../../teccho/s/{f}.mp3');T=json.loads(re.search(nm+r'=(\{.*?\});',s).group(1))
    for k,L in T.items():
        for i,(a,l) in enumerate(L):
            d=x[int(a*SR):int((a+l)*SR)]
            if len(d)<4096:continue
            p=int(np.argmax(np.abs(d)));w=d[p+int(.06*SR):p+int(.06*SR)+16384]
            if len(w)<4096:continue
            P=np.abs(np.fft.rfft(w*np.hanning(len(w)),16384))**2;fr=np.fft.rfftfreq(16384,1/SR);h=np.where((fr>1500)&(fr<14000))[0]
            med=np.array([np.median(P[max(0,j-60):j+60]) for j in h[::3]]);jj=h[::3];pk=np.array([P[j:j+3].max() for j in jj]);r=10*np.log10(pk/(med+1e-20));sh=pk*4/(P.sum()+1e-20)
            q=int(np.argmax(np.where(sh>.01,r,0)));out.append((r[q] if sh[q]>.01 else 0,sh[q],fr[jj[q]],k,i,10*np.log10(np.mean(w**2)/max(1e-12,np.mean(d[p-200 if p>200 else 0:p+2000]**2)))))
out.sort(reverse=True)
for r,sh,f,k,i,t in out[:24]:print(f'{k}[{i}] 山 {r:.0f}dB 全体の{sh*100:.0f}% {f:.0f}Hz 余韻{t:.0f}dB')
