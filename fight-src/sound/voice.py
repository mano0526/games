# 7人の声：人の3人と コハク＝VOICEVOX（音声合成）、けものの3頭＝本物の ほえ声の録音（CC0。npm の game-sound-effects 0.2.6）
# 使い方：VV=道具 VVM=声の置き場（voicevox_vvm の 0.16.0） SFX=…/package/public/sounds PYTHONPATH=voicevox_core の場所 python3 voice.py   → ../assets/vo.mp3 と ../src/vomap.js（手で 直さない）
# 声の人の名前は 設定の「使っている素材」に かならず 出す（VOICEVOX の 決まり）
import os,io,wave,json,subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt,resample_poly
SR=44100;D=os.path.dirname(os.path.abspath(__file__));SRC=os.environ['SFX']
flt=lambda x,f,ty,o=2:sosfilt(butter(o,np.asarray(f)/(SR/2),ty,output='sos'),x)
def trim(x,th=.03):
    e=np.abs(x);i=np.where(e>th*e.max())[0];x=x[max(0,i[0]-200):min(len(x),i[-1]+900)].copy();x[:60]*=np.linspace(0,1,60);x[-700:]*=np.linspace(1,0,700);return x
def lev(x,t=.2,d=1.5):   # 大きさを そろえ、頭打ちは なめらかに
    a=np.abs(x);r=np.sqrt((x[a>.05*a.max()]**2).mean());return np.tanh(x/r*t*d)/d
# 人：c:(声の番号, 入れもの, 名前, 速さ, 高さ, 抑揚, {合図:[台詞…]})。合図＝技の記号／a 大きく打つ時／h 大きく打たれた時／ko／in 登場／win 勝ち／im 衝／ct 当て身
H={0:(81,15,'青山龍星',1.16,.0,1.35,{'a':['はっ！','せいっ！','おらっ！'],'im':['どりゃあ！'],'n':['気合い弾！'],'f':['疾風突き！'],'d':['のぼり拳！'],'b':['旋風脚！'],'k':['足刀！'],'s1':['大、気合い砲！'],'s2':['疾風連撃！'],'s3':['奥義！ てんしょうけん！'],'h':['ぐっ！','うおっ！'],'ko':['ぐああああっ！'],'in':['よし、行くぞ！','手加減は しないぜ。'],'win':['まだまだ、上を めざすぜ！','いい勝負だった。']}),
 2:(6,0,'四国めたん',1.18,-.03,1.2,{'a':['はっ！','やあっ！','ふっ！'],'im':['はああっ！'],'n':['百れつ脚！'],'f':['ひえん膝！'],'d':['天舞脚！'],'b':['足もと！'],'k':['風車！'],'a_':['そこっ！'],'s1':['千れつ脚！'],'s2':['つむじ風！'],'s3':['奥義！ 落花流水！'],'h':['くっ！','うっ！'],'ko':['くあああっ！'],'in':['お相手、するわ。','目を はなさないで。'],'win':['花は、散りぎわよ。','足もとが お留守だったわね。']}),
 5:(53,12,'麒ヶ島宗麟',1.05,-.03,1.2,{'a':['ふんっ！','はっ！','ほっ！'],'im':['かあっ！'],'b':['やなぎ返し。'],'n':['寸勁！'],'d':['天のぼり！'],'f':['そりゃ！'],'k':['柳あし！'],'s1':['連ね掌！'],'s2':['水かがみ。'],'s3':['奥義！ 流水、無心！'],'ct':['見えておるわ！','あまい！'],'h':['ぬうっ！','むっ！'],'ko':['ぬおおおおっ！'],'in':['どれ、もんでやろう。','ほっほ、若いのう。'],'win':['まだまだ、青いのう。','力は、流すものじゃ。']}),
 6:(21,4,'剣崎雌雄',1.2,.02,1.3,{'a':['はっ！','やっ！','それっ！'],'im':['はああっ！'],'n':['きつねび。'],'f':['こっちだよ。'],'d':['げつりん！'],'b':['あしもと。'],'k':['くるり、と！'],'s1':['つめ、つむじ！'],'s2':['大、きつねび！'],'s3':['奥義！ きつねの、嫁入り！'],'h':['うっ！','いたっ！'],'ko':['うわああああっ！'],'in':['ねえ、あそぼうか。','うしろの正面、だあれ。'],'win':['ふふ、化かされたね。','残り火に、気をつけて。']})}
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
V=os.environ['VV'];sy=Synthesizer(Onnxruntime.load_once(filename=V+'/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3'),OpenJtalk(V+'/open_jtalk_dic_utf_8-1.11'),cpu_num_threads=2)
O={}
for c,(st,f,nm,sp,pi,it,L) in H.items():
    with VoiceModelFile.open(f"{os.environ['VVM']}/{f}.vvm") as m:
        q=[(a.name,s.name) for a in m.metas for s in a.styles if s.id==st];assert q and q[0][0]==nm,(c,q);sy.load_voice_model(m)
    for k,T in L.items():
        for t in T:
            sh='！' in t;q=sy.create_audio_query(t,st);q.speed_scale=sp*(.8 if k=='ko' else .92 if k in('in','win','s3') else 1.05);q.pitch_scale=pi+(.03 if sh else 0);q.intonation_scale=it*(1.1 if sh else .9);q.pre_phoneme_length=.02;q.post_phoneme_length=.08
            w=wave.open(io.BytesIO(sy.synthesis(q,st)));x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.
            x=trim(resample_poly(x,147,80));x=flt(x,90,'high')
            if sh:x=x+.35*flt(x,[1800,4200],'band')   # 張った声は 中高域が 強い
            O.setdefault(c,{}).setdefault(k.strip('_') if k!='a_' else 'dv',[]).append(lev(x,.21 if sh else .17,2.2 if sh else 1.3))
    print(c,nm,q and st,{k:[round(len(x)/SR,2) for x in v] for k,v in O[c].items()},flush=True)
# けもの：録音の 高さを かえ、低い声（半分の速さ）を 下に 重ねて 体の 大きさを 出す
def an(n,r,L,sub=.5,at=0.):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{SRC}/opengameart/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float);x=trim(x)[int(at*SR):]
    y=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x);z=np.interp(np.arange(0,len(x)-1,r*.6),np.arange(len(x)),x)[:len(y)];y=y/np.abs(y).max();y[:len(z)]+=sub*z/np.abs(z).max()
    n=min(len(y),int(L*SR));y=y[:n].copy();m=int(n*.45);y[-m:]*=np.linspace(1,0,m)**1.5;y[:200]*=np.linspace(0,1,200);return lev(flt(y,55,'high'),.19,1.8)
B={1:dict(a=[('roar-4',1.35,.4),('roar-5',1.4,.4)],sp=[('roar-4',1.05,.7),('roar-5',1.1,.7)],im=[('roar-1',1.1,1.1)],s1=[('roar-1',1.,1.3)],s2=[('roar-3',1.1,1.3)],s3=[('roar-2',.95,2.4)],h=[('roar-5',1.6,.35)],ko=[('roar-3',1.25,1.9)],**{'in':[('roar-1',.95,1.8)],'win':[('roar-2',.9,2.6)]}),
 3:dict(a=[('roar-5',.95,.5),('roar-4',.9,.5)],sp=[('roar-5',.75,.9),('roar-4',.72,.9)],im=[('roar-3',.8,1.2)],s1=[('roar-3',.72,1.5)],s2=[('roar-1',.7,1.5)],s3=[('roar-3',.62,2.6)],h=[('roar-4',1.05,.45)],ko=[('roar-1',.8,2.1)],**{'in':[('roar-3',.7,2.)],'win':[('roar-1',.62,2.8)]}),
 4:dict(a=[('hiss-1',.8,.45),('hiss-3',.8,.45)],sp=[('hiss-2',.62,.9),('hiss-4',.6,.9)],im=[('roar-2',.6,1.2)],s1=[('hiss-4',.45,1.5)],s2=[('roar-2',.55,1.5)],s3=[('roar-1',.5,2.6)],h=[('hiss-3',1.05,.4)],ko=[('roar-2',.68,2.2)],**{'in':[('hiss-2',.42,1.9)],'win':[('roar-2',.5,2.8)]})}
for c,L in B.items():O[c]={k:[an(*v) for v in V_] for k,V_ in L.items()};print(c,{k:[round(len(x)/SR,2) for x in v] for k,v in O[c].items()})
M={};buf=[np.concatenate([np.zeros(int(.05*SR)),[.98,-.98],np.zeros(int(.05*SR))])];n=len(buf[0]);t0=int(.05*SR)   # 先頭の 合図は sfx.py と 同じ
for c in sorted(O):
    M[c]={}
    for k,L in O[c].items():
        M[c][k]=[]
        for x in L:M[c][k].append([round((n-t0)/SR,3),round(len(x)/SR,3)]);buf+=[x,np.zeros(int(.05*SR))];n+=len(x)+int(.05*SR)
x=np.concatenate(buf);print('全部で',round(len(x)/SR,1),'秒 最大',round(np.abs(x).max(),2))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',D+'/../assets/vo.mp3'],input=x.astype('<f4').tobytes(),check=True)
open(D+'/../src/vomap.js','w').write('// sound/voice.py が 作る（合図からの 秒, 長さ）。手で 直さない\nexport default '+json.dumps(M,separators=(',',':'))+'\n')
print(os.path.getsize(D+'/../assets/vo.mp3')//1024,'KB')
