# 声を作る：VOICEVOX（音声合成）→ mp3。 env VV=道具の置き場 VVM=声の置き場 DST=出力先   python3 voice.py [名前…]
# 使った声は 題名画面の「使った素材」に かならず 出す（VOICEVOX の 決まり）
import sys,os,io,wave,subprocess,numpy as np
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
V=os.environ['VV'];O=os.environ['DST'];os.makedirs(O,exist_ok=True)
# 名前:(声の番号, 入れもの, 速さ, 高さ, 抑揚)
C=dict(me=(11,4,1.12,-.01,1.25),tadokoro=(53,12,.92,-.03,1.1),mori=(21,4,1.22,0,1.0),kuga=(13,15,.98,-.04,.85),haruka=(16,2,1.04,-.02,1.0),kenta=(12,9,1.15,-.01,1.25),gouda=(52,12,1.08,-.06,1.2),mitsuko=(14,1,.84,-.07,1.15),rin=(8,0,1.10,0,1.2),saeki=(13,15,.90,.03,.7))
L=dict(
 me=dict(**{'in':'いらっしゃい！','out':'はい、おまちどう！','bye':'ありがとうございましたあ！'}),
 tadokoro=dict(**{'in':'こんばんは。','ask':'大将、たのむよ。','o_shoyu':'いつもの、しょうゆを。','o_miso':'みそを ひとつ。','o_shio':'しおを ひとつ。','o_tonkotsu':'とんこつを ひとつ。','best':'ああ、うまい。これだよ、これ。','good':'うん、うまかった。','bad':'うーん、今日は どうしたんだい。'}),
 mori=dict(**{'in':'どうも。','ask':'すみません、急ぎで。','o_shoyu':'しょうゆ ひとつ、急ぎで。','o_miso':'みそ ひとつ、急ぎで。','o_shio':'しお ひとつ、急ぎで。','o_tonkotsu':'とんこつ ひとつ、急ぎで。','best':'うまい！ これなら 間に合います。','good':'ごちそうさま！','bad':'うーん、ちょっとな。'}),
 kuga=dict(**{'in':'…じゃまするよ。','ask':'注文、いいか。','o_shoyu':'しょうゆを もらおう。','o_miso':'みそを もらおう。','o_shio':'しおを もらおう。','o_tonkotsu':'とんこつを もらおう。','best':'…みごとだ。','good':'…わるくない。','bad':'…まだまだ だな。'}),
 haruka=dict(**{'in':'こんばんはー。','ask':'すみません。','o_shoyu':'しょうゆを ください。','o_miso':'みそを ください。','o_shio':'しおを ください。','o_tonkotsu':'とんこつを ください。','best':'わあ、おいしい！','good':'ごちそうさまでした。','bad':'うーん、ちょっと 残念。'}),
 kenta=dict(**{'in':'ちわーっす！','ask':'すんませーん！','o_shoyu':'しょうゆ、お願いします！','o_miso':'みそ、お願いします！','o_shio':'しお、お願いします！','o_tonkotsu':'とんこつ、お願いします！','best':'うっま！ やばい！','good':'ごちそうさまっす！','bad':'んー、こんなもんか。','kae':'替え玉、ください！'}),
 gouda=dict(**{'in':'おう、やってるかい。','ask':'おう、大将！','o_shoyu':'しょうゆ、たのむわ！','o_miso':'みそ、たのむわ！','o_shio':'しお、たのむわ！','o_tonkotsu':'とんこつ、たのむわ！','best':'かあー！ しみるねえ！','good':'うまかったぜ！','bad':'おいおい、たのむぜ。'}),
 mitsuko=dict(**{'in':'ごめんください。','ask':'お願い できるかしら。','o_shoyu':'おしょうゆを くださいな。','o_miso':'おみそを くださいな。','o_shio':'おしおを くださいな。','o_tonkotsu':'とんこつを くださいな。','best':'まあ、おいしいこと。','good':'ごちそうさまでした。','bad':'あら、ちょっとねえ。'}),
 rin=dict(**{'in':'おじゃましまーす。','ask':'すみませーん！','o_shoyu':'しょうゆ、お願いしまーす。','o_miso':'みそ、お願いしまーす。','o_shio':'しお、お願いしまーす。','o_tonkotsu':'とんこつ、お願いしまーす。','best':'すごい、きれい！ おいしい！','good':'おいしかったでーす！','bad':'うーん、いまいち かも。'}),
 saeki=dict(**{'in':'…こんばんは。','ask':'あの、すみません。','o_shoyu':'ええと、しょうゆで。','o_miso':'ええと、みそで。','o_shio':'ええと、しおで。','o_tonkotsu':'ええと、とんこつで。','best':'…おいしい。来て よかった。','good':'ごちそうさまです。','bad':'…ううん。'}))
# 常連の ひとこと（web/sim.js の STORY と そろえる）
for w,t in {'tadokoro': ['せんだいの頃から、この席でね。', 'せんだいは、湯切りの音が よかった。', 'いい音に なったなあ、あんたの湯切り。'], 'mori': ['終電まで、あと12分なんです。', '今度、昇進します。帰りは、もっと遅くなりそうで。', '今夜は終電、気にしません。ゆっくり食べます。'], 'kuga': ['この通りで、夜まで灯りがあるのは、ここだけだ。', '昔、自分でも、店をやっていた。', '…今度、だしの引き方を、教えてくれないか。'], 'haruka': ['残業のあと、ここの提灯を見ると、ほっとします。', '資格の試験、受けることにしました。', '受かりました！ 最初に、ここへ来たくて。'], 'kenta': ['部活のあとは、いくらでも入ります！', '次の試合、出られることになりました！', '負けました。でも、来年は勝ちます！'], 'gouda': ['この先の橋、うちが直してんだ。', '橋、もうすぐ仕上がるぜ。', '橋、開通だ！ 最初に渡って、ここへ来た。'], 'mitsuko': ['主人がね、ここの味が、好きだったの。', 'ひとりだと、夜が、長くてねえ。', 'ここに来ると、にぎやかで、いいわ。'], 'rin': ['湯気がきれいで、つい、撮っちゃいます。', 'ここの写真、すごく見られてます！', '写真展に出すんです。題は、よなきけん。'], 'saeki': ['いつも、決めるのに、時間がかかって。', 'ここでは、迷うのも、楽しいです。', '今日は、迷いませんでした。ここにしよう、って。']}.items():
    for i,x in enumerate(t): L[w][f's{i}']=x
for w,t in {'mori': 'いつもの、急ぎで。', 'kuga': 'いつものを、もらおう。', 'haruka': 'いつもの、ください。', 'kenta': 'いつもの、お願いします！', 'gouda': 'いつもの、たのむわ！', 'mitsuko': 'いつものを、くださいな。', 'rin': 'いつもの、お願いしまーす。', 'saeki': 'いつもの、お願いします。'}.items(): L[w]['o_us']=t
for w,t in {'tadokoro':'大将の 自慢の やつ、もらおうか。','mori':'お店の 名前の やつ、急ぎで。','kuga':'あんたが 考えた 一杯を、もらおう。','haruka':'自家製の、お願いします。','kenta':'大将スペシャル、お願いします！','gouda':'大将の おすすめ、たのむわ！','mitsuko':'ここだけの お品を、くださいな。','rin':'オリジナルの、お願いしまーす。','saeki':'ええと、自家製ので。'}.items():L[w]['o_jika']=t
sy=Synthesizer(Onnxruntime.load_once(filename=V+'/voicevox_onnxruntime-linux-x64-1.17.3/lib/libvoicevox_onnxruntime.so.1.17.3'),OpenJtalk(V+'/open_jtalk_dic_utf_8-1.11'),cpu_num_threads=2)
for w in sys.argv[1:] or C:
    st,v,sp,pi,it=C[w]
    with VoiceModelFile.open(f"{os.environ['VVM']}/{v}.vvm") as m:
        try:sy.load_voice_model(m)
        except Exception as e:print('もう ある',v)
    for k,t in L[w].items():
        if os.environ.get('NEW') and os.path.exists(f'{O}/{w}_{k}.mp3'):continue
        q=sy.create_audio_query(t,st);q.speed_scale=sp;q.pitch_scale=pi;q.intonation_scale=it;q.pre_phoneme_length=.03;q.post_phoneme_length=.08
        b=wave.open(io.BytesIO(sy.synthesis(q,st)));x=np.frombuffer(b.readframes(b.getnframes()),np.int16).astype(np.float64)/32768;fs=b.getframerate();r=np.sqrt((x[np.abs(x)>.02]**2).mean());x=np.tanh(x*.17/r);subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(fs),'-ac','1','-i','-','-b:a','56k',f'{O}/{w}_{k}.mp3'],input=(x*32000).astype(np.int16).tobytes())
    print(w,len(L[w]),flush=True)
