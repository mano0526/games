# 声：VOICEVOX core 0.16。台詞は web/lines.js が 元。 env VV=道具の場所 DST=作業場所  python3 voice.py 名前… ／ python3 voice.py pack 出力先
import sys,os,io,json,wave,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__));L=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{LINES}} from '{H}/../web/lines.js';console.log(JSON.stringify(LINES))"]))
D=os.environ['DST'];os.makedirs(D,exist_ok=True);SR=24000
# 声の番号・速さ・高さ・抑揚
P=dict(haru=(8,1.14,.02,1.35),sou=(13,1.06,.0,1.0),yuzu=(15,.98,.0,1.15),gen=(39,1.10,-.02,1.3),ritsu=(14,1.10,.02,1.2),nana=(3,1.12,.06,1.4))
HOT=('fell','dangle','hold','slip','yank','top','wind')
if sys.argv[1]!='pack':
    from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
    V=os.environ['VV'];sy=Synthesizer(Onnxruntime.load_once(filename=V+'/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3'),OpenJtalk(V+'/open_jtalk_dic_utf_8-1.11'),cpu_num_threads=1);mp={};W=V+'/voicevox_vvm/vvms/'
    for f in ('0.vvm','1.vvm','2.vvm','10.vvm','15.vvm'):
        with VoiceModelFile.open(W+f) as m:
            for c in m.metas:
                for s in c.styles:mp[s.id]=(f,c.name,s.name)
    for n in sys.argv[1:]:
        st,sp,pi,it=P[n];f,cn,sn=mp[st]
        with VoiceModelFile.open(W+f) as m:sy.load_voice_model(m)
        for k,T in L[n].items():
            for j,t in enumerate(T):
                h=k in HOT;q=sy.create_audio_query(t.replace('～','ー'),st);q.speed_scale=sp*(1.07 if h else 1);q.pitch_scale=pi+(.03 if h else 0);q.intonation_scale=it+(.2 if h else 0);q.pre_phoneme_length=.02;q.post_phoneme_length=.06
                b=wave.open(io.BytesIO(sy.synthesis(q,st)));x=np.frombuffer(b.readframes(b.getnframes()),np.int16).astype(float)/32768;r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x*(.24 if h else .19)/r);np.save(f'{D}/{n}_{k}{j}.npy',x.astype('f4'))
        print(n,cn,sn,flush=True)
else:
    O=sys.argv[2];M={}
    for n in L:
        X=[np.zeros(1200)];t=1200
        for k,T in L[n].items():
            for j in range(len(T)):x=np.load(f'{D}/{n}_{k}{j}.npy');M[f'{n}_{k}{j}']=[round(t/SR,4),round(len(x)/SR+.05,4)];X+=[x,np.zeros(2400)];t+=len(x)+2400
        x=np.concatenate(X);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k',f'{O}/v_{n}.mp3'],input=x.astype('f4').tobytes(),check=True);print(n,round(len(x)/SR),'秒',os.path.getsize(f'{O}/v_{n}.mp3')//1024,'KB')
    json.dump(M,open(O+'/v.json','w'),separators=(',',':'))
