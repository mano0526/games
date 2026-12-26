# 役割戦の 声：VOICEVOX core 0.16.0（VVM も 0.16.0）。台詞は この表が 元。 VV=道具 VVM=声の置き場 python voice_role.py 出力先(teccho)  → s/vo.mp3・web/vo.js
import sys,os,io,json,wave,subprocess,numpy as np
from scipy.signal import resample_poly,butter,sosfilt
# 人 → (声の名, ふだんの声, さけぶ声, 速さ, 高さ, 抑揚)
W={'kairi':('白上虎太郎',12,34,1.12,-.02,1.2),'nagisa':('冥鳴ひまり',14,14,1.05,.01,1.15),'shion':('九州そら',16,18,1.02,-.03,.85),'iwato':('青山龍星',84,81,.98,-.03,1.0),'hibari':('春日部つむぎ',8,8,1.12,.02,1.3)}
# u ウルト（味方が 聞く） e ウルト（敵が 聞く） o たまった d ダウン t 起こされた r 起こす k 倒した s 始まり w 勝ち
L={'kairi':dict(u='荒波、いくぞー！',e='のまれちまえー！',o='いつでも、ぶっこめるぜ！',d='くそっ、まだ、いける！',t='サンキュー、もう一発だ！',r='寝てる場合じゃねえぞ！',k='いただき！',s='先に行くぜ、ついてこい！',w='へへっ、見たかよ！'),
'nagisa':dict(u='大丈夫、みんな立てる！',e='私の仲間は、倒れない！',o='凪の加護、いつでも使えるよ。',d='ごめん、動けない……。',t='ありがとう。もう平気。',r='今、治すからね！',k='ごめんね。',s='けがしたら、すぐ呼んでね。',w='よかった、みんな無事だね。'),
'shion':dict(u='全部聞こえてる。',e='かくれても無駄。',o='灯台に火が入った。',d='しくじった……。',t='……借りができた。',r='静かに、すぐ終わる。',k='ひとり。',s='足音を聞かせて。',w='読みどおり。'),
'iwato':dict(u='ここは、通さん！',e='この壁、やぶれるか！',o='大防壁、いつでも出せるぞ。',d='ぬうっ、ひざが……！',t='かたじけない。',r='俺の後ろで、立つんだ。',k='どいてもらう。',s='前は、任せろ。',w='守りきったな。'),
'hibari':dict(u='海から、どかんと行くよー！',e='そこ、危ないよー！',o='砲撃、準備かんりょう！',d='わわっ、やられたー！',t='助かったー！',r='ほらほら、立って立って！',k='当たりー！',s='派手に、いっちゃおう！',w='あー、すっきりした！')}
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
V=os.environ['VV'];M=os.environ['VVM'];sy=Synthesizer(Onnxruntime.load_once(filename=V+'/ort/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3'),OpenJtalk(V+'/dic/open_jtalk_dic_utf_8-1.11'),cpu_num_threads=2)
name={}
for f in sorted(os.listdir(M)):
    if f.endswith('.vvm'):
        with VoiceModelFile.open(M+'/'+f) as m:
            sy.load_voice_model(m)
            for c in m.metas:
                for s in c.styles:name[s.id]=(c.name,s.name)
SR=44100;X=[np.zeros(4410)];T={};t=4410
for h,(vn,n0,n1,sp,pi,it) in W.items():
    if n0 not in name:n0=n1
    for k,tx in L[h].items():
        st=n1 if k in 'uedk' else n0;assert name[st][0]==vn,(name.get(st),vn);q=sy.create_audio_query(tx,st);loud=k in'ue'
        q.speed_scale=sp*(1.04 if loud else 1);q.pitch_scale=pi+(.03 if loud else 0);q.intonation_scale=it*(1.25 if loud else 1);q.pre_phoneme_length=.02;q.post_phoneme_length=.06
        b=wave.open(io.BytesIO(sy.synthesis(q,st)));x=np.frombuffer(b.readframes(b.getnframes()),np.int16)/32768;x=resample_poly(x,147,80)
        r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=x*.17/r
        if loud: x=np.tanh(x*2.1)/1.55
        x=sosfilt(butter(2,110/(SR/2),'high',output='sos'),x);x=np.tanh(x);T[h+'_'+k]=[round(t/SR,4),round(len(x)/SR,3)];X+=[x,np.zeros(3300)];t+=len(x)+3300
        print(h,k,name[st][1],round(len(x)/SR,2),tx,q.kana if hasattr(q,'kana') else '',flush=True)
O=sys.argv[1];x=np.concatenate(X);x*=.93/np.abs(x).max();x[2205:2207]=[.98,-.98] # 先頭の 合図（mp3 の ずれを 合わせる）
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','80k',O+'/s/vo.mp3'],input=x.astype('<f4').tobytes(),check=True)
open(os.environ.get('JS',os.path.dirname(os.path.abspath(__file__))+'/../web/vo.js'),'w').write('// sound/voice_role.py が 作った（手で 直さない）：声の 切り出す 位置（秒）と 声の人\nexport const VO='+json.dumps(T)+',VOP='+json.dumps(.05)+',VOW='+json.dumps({k:v[0] for k,v in W.items()},ensure_ascii=False)+';\n')
