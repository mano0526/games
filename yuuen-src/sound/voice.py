# 声：VOICEVOX core 0.16。台詞は web/lines.js。 env VV=道具 python3 voice.py 作業場所 人…  ／ python3 voice.py 作業場所 pack 出力先
import sys,os,io,json,wave,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__));J=open(H+'/../web/lines.js').read();L=json.loads(J[J.index('{'):J.rindex('}')+1]);K=L['keys'];SR=24000;D=sys.argv[1];os.makedirs(D,exist_ok=True)
VM={8:0,11:4,0:0,2:0,21:4,20:15,79:15,12:9,33:9,32:9,14:1,16:2,9:3}
P=dict(nagi=(1.12,.01,1.25),riku=(1.1,0,1.2),mio=(1.06,.02,1.3),haru=(1.02,-.02,1.),kana=(1.1,.01,1.2),sena=(1.12,.02,1.3),yuzu=(1.0,0,1.15),shiori=(1.02,-.01,1.1),pa=(.94,0,1.05))
if sys.argv[2]!='pack':
    from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
    V=os.environ['VV'];sy=Synthesizer(Onnxruntime.load_once(filename=V+'/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3'),OpenJtalk(V+'/open_jtalk_dic_utf_8-1.11'),cpu_num_threads=1);done=set()
    for n in sys.argv[2:]:
        nm,s0,s1=L['vo'][n];sp,pi,it=P[n]
        for f in {VM[s0],VM[s1]}-done:
            with VoiceModelFile.open(f'{V}/m/vvms/{f}.vvm') as m:sy.load_voice_model(m)
            done.add(f)
        for k,t in zip(K,L['t'][n]):
            if not t: continue
            cry=k in('s1','s2','scare','sway') and n!='pa';st=s1 if cry else s0;q=sy.create_audio_query(t,st);q.speed_scale=sp*(1.1 if cry else 1);q.pitch_scale=pi+(.07 if k in('s1','s2') and cry else .04 if cry or k in('up','win') and n!='pa' else 0);q.intonation_scale=it*(1.35 if cry else 1);q.pre_phoneme_length=.02;q.post_phoneme_length=.08
            b=wave.open(io.BytesIO(sy.synthesis(q,st)));x=np.frombuffer(b.readframes(b.getnframes()),np.int16).astype(float)/32768;r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x*.2/r);np.save(f'{D}/{n}_{k}.npy',x.astype(np.float32))
        print(n,nm,flush=True)
else:
    O=sys.argv[3];X=[np.zeros(1200)];M={};t=1200
    for n in L['vo']:
        for k in K:
            p=f'{D}/{n}_{k}.npy'
            if not os.path.exists(p): continue
            x=np.load(p);M[f'{n}_{k}']=[round(t/SR,4),round(len(x)/SR+.05,4)];X+=[x,np.zeros(2400)];t+=len(x)+2400
    x=np.concatenate(X);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k',O+'/vo.mp3'],input=x.astype(np.float32).tobytes(),check=True);json.dump(M,open(O+'/vo.json','w'),separators=(',',':'));print('声',round(len(x)/SR),'秒',os.path.getsize(O+'/vo.mp3')//1024,'KB')
