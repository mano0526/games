# 声：VOICEVOX。台詞と 声の人は fall/js/lines.js が 元。 env VV=道具 VVM=声 DST=作業場所  python3 voice.py 人の番号…  ／ python3 voice.py pack 出力先
import sys,os,io,re,json,wave,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__));J=open(H+'/../../fall/js/lines.js').read();L=json.loads(re.sub(r',\s*\]',']',J[J.index('{'):J.rindex('}')+1]))
D=os.environ['DST'];os.makedirs(D,exist_ok=True);K=L['keys'];SR=24000
VM={12:9,10:5,3:0,21:4,14:1,8:0,6:0,81:15,16:2,11:4}
# 速さ・高さ・抑揚（人ごとに はっきり 変える）
P=[(1.12,.03,1.25),(1.12,.0,1.25),(1.15,0,1.25),(1.08,0,.95),(.92,-.02,.8),(1.2,0,1.35),(1.12,0,1.3),(1.15,.0,1.4),(.96,-.01,1.1),(1.02,-.04,.95)]
if sys.argv[1]!='pack':
    from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
    V=os.environ['VV'];sy=Synthesizer(Onnxruntime.load_once(filename=V+'/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3'),OpenJtalk(V+'/open_jtalk_dic_utf_8-1.11'),cpu_num_threads=1);mp={}
    for f in os.listdir(os.environ['VVM']):
        with VoiceModelFile.open(os.environ['VVM']+'/'+f) as m:
            for c in m.metas:
                for s in c.styles:mp[s.id]=(f,c.name,s.name)
    done=set()
    for i in map(int,sys.argv[1:]):
        st=L['vo'][i][1];f,n,sn=mp[st];assert n==L['vo'][i][0],(n,L['vo'][i]);sp,pi,it=P[i]
        if f not in done:
            with VoiceModelFile.open(os.environ['VVM']+'/'+f) as m:sy.load_voice_model(m)
            done.add(f)
        for k,t in zip(K,L['t'][i]):
            e=int(k[1]) if re.match(r'c\d',k) else 0   # 連鎖が のびるほど 高く・強く
            q=sy.create_audio_query(t,st);q.speed_scale=sp*(1.08 if e and e<4 else 1);q.pitch_scale=pi+(.012*(e-1) if e else 0);q.intonation_scale=it+(.05*e);q.pre_phoneme_length=.02;q.post_phoneme_length=.06;q.volume_scale=1
            b=wave.open(io.BytesIO(sy.synthesis(q,st)));x=np.frombuffer(b.readframes(b.getnframes()),np.int16).astype(np.float64)/32768;r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x*.2/r);np.save(f'{D}/{i}_{k}.npy',x.astype(np.float32))
        print(i,n,sn,flush=True)
else:
    O=sys.argv[2];X=[np.zeros(1200)];M={};t=1200
    for i in range(10):
        for k in K:x=np.load(f'{D}/{i}_{k}.npy');M[f'{i}_{k}']=[round(t/SR,4),round(len(x)/SR+.05,4)];X+=[x,np.zeros(2400)];t+=len(x)+2400
    x=np.concatenate(X);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k',O+'/vo.mp3'],input=x.astype(np.float32).tobytes(),check=True);json.dump(M,open(O+'/vo.json','w'),separators=(',',':'));print('声',round(len(x)/SR),'秒',os.path.getsize(O+'/vo.mp3')//1024,'KB')
