# 曲の点検（耳の かわり）：ふしの 音が まわりより 目立っているか・調に ない音の 強さ・低い音と 高い音の 割合。 VS=… python3 check.py assetsの場所
import sys,subprocess,numpy as np
import music as m
D=sys.argv[1]
def load(n):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{n}.mp3','-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float);i=int(np.argmax(np.abs(x[:3300])>.35));return x[i+1:]
def test(n,bpm,mels,key):
    x=load(n);B=60/bpm;ok=t=0;rat=[]
    for M,t0 in mels:
        c=t0
        for nt,d in M:
            if nt and d>=.5:
                s=x[int((c*B+.03)*22050):int((c+min(d,1.5))*B*22050)];F=np.abs(np.fft.rfft(s*np.hanning(len(s)),65536));f=np.fft.rfftfreq(65536,1/22050)
                e={k:F[(f>440*2**((k-.4-69)/12))&(f<440*2**((k+.4-69)/12))].max() for k in range(64,90)};b=max(v for k,v in e.items() if abs(k-nt)>1 and k-nt not in(12,19,24));rat.append(20*np.log10(e[nt]/b));t+=1;ok+=e[nt]>=b
            c+=d
    F=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;f=np.fft.rfftfreq(len(x),1/22050);ch=np.zeros(12)
    q=(f>110)&(f<1500);np.add.at(ch,np.round(12*np.log2(f[q]/440)+69).astype(int)%12,F[q]);ch/=ch.sum();lo=F[f<150].sum()/F.sum();hi=F[f>3000].sum()/F.sum()
    print(n,f'ふしが いちばん 強い {ok}/{t}　差 中央 {np.median(rat):.1f}dB 下位1割 {np.percentile(rat,10):.1f}dB　調の外 {100*sum(ch[k] for k in range(12) if k not in key):.0f}%　低音 {lo*100:.0f}% 高音 {hi*100:.1f}%')
sys_=[(m.FUE,0),(m.FUE,64)]
test('m_shrine',146,sys_,{2,3,7,9,10,0});test('m_title',84,[(m.FUE,0),(m.FUE,32)],{2,3,7,9,10,0})
import inspect;src=inspect.getsource(m.alley);ns={};exec('A='+src.split('    A=')[1].split('\n    M=')[0].replace('\n',''),ns);exec('M='+src.split('\n    M=')[1].split('\n')[0],ns)
test('m_alley',138,[(ns['A'],0),(ns['A'],64)],{2,4,5,7,8,9,10,0,1});test('m_alley',138,[(ns['M'],32)],{2,4,5,7,8,9,10,0,1})

test('m_dojo',132,[(m.DJ,0),(m.DJ,64)],{2,4,7,9,0});test('m_dojo',132,[([(n+12,d) for n,d in m.DM],32)],{2,4,7,9,0})
