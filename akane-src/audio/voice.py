# 無線の声を作る：VOICEVOX（音声合成）→ 無線らしい音に通す → mp3。env VV=道具の置き場 VVM=声の置き場 DST=出力先
import sys,os,io,wave,subprocess,numpy as np;sys.path.insert(0,os.path.dirname(__file__)+'/../web')
from scipy.signal import butter,sosfilt,resample_poly
from lines import L
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
V=os.environ['VV'];O=os.environ['DST']
ort=Onnxruntime.load_once(filename=V+'/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3');sy=Synthesizer(ort,OpenJtalk(V+'/open_jtalk_dic_utf_8-1.11'),cpu_num_threads=2)
C={'Y':(13,15,1.12,0,1.1),'K':(11,4,1.14,0,1.15),'S':(16,2,1.10,0,1.1),'Z':(21,4,1.04,-.02,1.15),'T':(52,12,1.12,0,1.15),'D':(53,12,1.02,-.04,1.2),'W':(14,1,1.0,.0,.55)}
EX={'81':15,'83':15,'84':15,'39':10,'40':10,'41':10,'18':2};got=set()
def need(v):
    if v not in got:
        with VoiceModelFile.open(f"{os.environ['VVM']}/{v}.vvm") as m:sy.load_voice_model(m)
        got.add(v)
rng=np.random.default_rng(3);only=sys.argv[1:]
for k,(w,t,y,s) in L.items():
    f=f'{O}/{k}.mp3'
    if only and k not in only or (not only and os.path.exists(f)):continue
    st,v,sp,pi,it=C[w]
    if s:st,v=int(s),EX[s]
    need(v);q=sy.create_audio_query(y,st);q.speed_scale=sp;q.pitch_scale=pi;q.intonation_scale=it;q.pre_phoneme_length=.06;q.post_phoneme_length=.08
    b=wave.open(io.BytesIO(sy.synthesis(q,st)));x=np.frombuffer(b.readframes(b.getnframes()),np.int16).astype(np.float64)/32768;fs=b.getframerate();x/=np.abs(x).max()+1e-6
    if w!='W' and k[0]!='b':
        lo,hi=(260,3600) if w in'YT' else (330,3100);sos=butter(4,[lo,hi],'band',fs=fs,output='sos');x=sosfilt(sos,x);x/=np.abs(x).max();e=np.sqrt(sosfilt(butter(1,18,fs=fs,output='sos'),x*x).clip(1e-9));x=x/(e*1.6+.10)*.42;x=np.tanh(x*1.7)*.75
        n=int(.07*fs);z=sosfilt(sos,rng.normal(size=len(x)+n*3));x=np.r_[np.zeros(n),x,np.zeros(n*2)]+z*.020;c=lambda a:np.exp(-np.arange(n)/fs*90)*sosfilt(sos,rng.normal(size=n))*a;x[:n]+=c(.55);x[-n:]+=c(.8)
    elif w=='W':x=np.tanh(x*1.5)*.7
    x*=.89/np.abs(x).max();p=subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(fs),'-ac','1','-i','-','-ar','32000','-b:a','56k',f],input=(x*32767).astype(np.int16).tobytes());print(k,len(x)/fs,flush=True)
