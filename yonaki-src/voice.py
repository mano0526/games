# 声を作る：VOICEVOX（音声合成）→ mp3。 env VV=道具の置き場 VVM=声の置き場 DST=出力先   python3 voice.py [名前…]
# 使った声は 題名画面の「使った素材」に かならず 出す（VOICEVOX の 決まり）
import sys,os,io,wave,subprocess,numpy as np
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
V=os.environ['VV'];O=os.environ['DST'];os.makedirs(O,exist_ok=True)
# 名前:(声の番号, 入れもの, 速さ, 高さ, 抑揚)
C=dict(me=(11,4,1.12,-.01,1.25),tadokoro=(53,12,.92,-.03,1.1),mori=(21,4,1.22,0,1.0),kuga=(13,15,.98,-.04,.85),haruka=(16,2,1.04,-.02,1.0),kenta=(12,9,1.15,-.01,1.25),gouda=(52,12,1.08,-.06,1.2),mitsuko=(14,1,.84,-.07,1.15),rin=(8,0,1.10,0,1.2),saeki=(13,15,.90,.03,.7),
 # 印刷所の みなさん・商店街の 人・目利きの客
 okouchi=(52,12,.96,-.09,1.15),hamaguchi=(2,0,1.12,-.04,1.0),jinnai=(21,4,1.02,-.04,.8),misaki=(10,0,1.08,0,1.15),
 tomoe=(2,0,1.0,.01,1.15),senba=(53,12,1.06,.01,1.3),tokuda=(13,15,1.06,.02,1.05),nagi=(9,3,1.12,0,1.2),isao=(11,4,1.04,-.06,1.35),kiyo=(16,2,.86,-.08,1.15),ryoko=(14,1,1.02,.01,.8),makoto=(12,9,1.16,-.05,.95),hyo=(13,15,.84,-.02,.75),haya=(6,0,1.24,-.02,1.05),ooyama=(11,4,.94,-.10,1.2))
L=dict(
 me=dict(**{'in':'いらっしゃい！','out':'はい、おまちどう！','bye':'ありがとうございましたあ！','yobi0':'ラーメン、できたてですよお！','yobi1':'いらっしゃい、空いてますよお！','yobi2':'熱々の いっぱい、いかがですかあ！'}),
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
# 印刷所・商店街・目利きの客（常連の 話は ない）
T_={'okouchi': ['おう、みんな 入った 入った。', '大将、たのむ。', '{}、もらうかな。', 'いやあ、うまい！ みんなを 連れてきた かいが あった。', 'ごちそうさん。', 'うん… 今日は こんなもんか。'],
 'hamaguchi': ['こんばんは。お腹 すいた。', 'すみません、いいですか。', '{}、お願いします。', 'これ、おいしい。明日も 来ようかな。', 'ごちそうさまでした。', 'うーん、期待しすぎたかな。'],
 'jinnai': ['…お疲れさまです。', 'あ、すみません。', '{}で。', '…うまいっす。', 'ごちそうさまです。', '…はあ。'],
 'misaki': ['わあ、いい匂い。', '注文、いいですか。', '{}、ください！', 'おいしい！ 毎日 食べたい！', 'ごちそうさまでした！', 'うーん、あれ？'],
 'tomoe': ['こんばんは。お花、もう しまってきました。', 'すみません、お願いします。', '{}を ください。', 'おいしい。元気が 出ました。', 'ごちそうさまでした。', 'うーん、ちょっと 残念です。'],
 'senba': ['よう、やってるね。', 'おーい、大将。', '{}、いこうか。', 'いやあ、こりゃ うまい！ まいった！', 'はい、ごちそうさん。', 'なんだい、接触でも 悪いのかい。'],
 'tokuda': ['じゃまするよ。', 'いいかい、大将。', '{}を たのむ。', 'いい腕だ。切れ味が ちがう。', 'ごちそうさん。', 'うーん、仕上げが 甘いね。'],
 'nagi': ['こんばんはー。お風呂、いま 一休み。', 'すいませーん。', '{}、お願い。', '最高！ ひと風呂 あびたみたい。', 'ごちそうさまー。', 'えー、ぬるいんだけど。'],
 'isao': ['おう、腹へった！', 'おう、たのむわ！', '{}、大至急！', 'うめえ！ この脂、わかってるねえ！', 'ごっそさん！', 'おいおい、肉が 泣くぜ。'],
 'kiyo': ['おじゃましますよ。', 'ちょいと、お願いね。', '{}を ひとつね。', 'まあ、あったまること。', 'ごちそうさま。おやすみなさい。', 'あらまあ、どうしたのかしら。'],
 'ryoko': ['こんばんは。', 'お願いします。', '{}を お願いします。', 'おいしいです。よく 眠れそう。', 'ごちそうさまでした。', 'すこし、塩分が 気になります。'],
 'makoto': ['どうも、授業 終わりました。', 'はい、注文 いいですか。', '{}を ひとつ。', '満点です。花丸を あげたい。', 'ごちそうさま。いい計算でした。', 'うーん、もう一度 やりなおし。'],
 'haya': ['こんばんは。取材です。', 'すみません、急いでます。', '{}、大至急で。', '早い！ いま、書きます。', 'ごちそうさま。書いておきます。', '時間、切れました。'],
 'ooyama': ['腹、へったあ。', 'たのんで いいっすか。', '{}、大もりの 気持ちで！', 'まいった！ 満腹だあ。', 'ごちそうさん。腹 八分目。', 'まだ、入るんだけどな。'],
 'hyo': ['…失礼。', '注文を。', '{}を。', '…みごと。言葉が いりません。', '…なるほど。', '…残念です。']}
for w,r in T_.items():
    L[w]={'in':r[0],'ask':r[1],'best':r[3],'good':r[4],'bad':r[5],**{'o_'+k:r[2].format(n) for k,n in dict(shoyu='しょうゆ',miso='みそ',shio='しお',tonkotsu='とんこつ',jika='自家の 一杯').items()}}
L['ooyama']['kae']='もう ひと玉！'
# おまかせ（web/oma.js の MOOD の n と そろえる）
O_=dict(tadokoro='大将の おまかせで。',mori='おまかせで、お願いします。',kuga='…まかせる。',haruka='おまかせで、お願いします。',kenta='おまかせで、お願いします！',gouda='大将に まかせるわ！',mitsuko='おまかせで、お願いね。',rin='おまかせで お願いしまーす。',saeki='あの、おまかせで…。')
M_=dict(sap='さっぱりした 気分。',gat='がっつり 食べたい。',hie='体が、冷えちゃって。',iso='ちょっと、急いでて。',iwa='今日は、お祝い。',kut='もう、くたくた。')
for w in C:
    if w in('me','hyo','haya','ooyama'):continue
    if w in L or 1:L.setdefault(w,{})['om']=O_.get(w,'おまかせで、お願いします。');L[w].update({'m_'+k:t for k,t in M_.items()})
# 自分の 品の 名前を 呼んで たのむ（web/own.js の NAMES と 同じ ならび）
N_=['ろじうらそば','あかりそば','つきみざかそば','あまやどりそば','しはつそば','かんばんそば','よかぜそば','にばんぼしそば','たいしょうそば','ちょうちんそば']
for w in C:
    if 'o_tonkotsu' in L.get(w,{}):
        for i,n in enumerate(N_):L[w][f'o_n{i}']=L[w]['o_tonkotsu'].replace('とんこつ',n)
# 頼み方の ことば（web/konomi.js の say と そろえる）
import re
K_=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'web/konomi.js')).read()
for w,b in re.findall(r'^ (\w+):\[(.*)\],?\}?;?$',K_,re.M):
    for i,t in enumerate(re.findall(r"say:'([^']*)'",b)):L[w][f'k{i}']=t
# あぶり好きの ひとこと（web/abu.js の LIKE）
for w,t in re.findall(r"(\w+):'([^']*)'",re.search(r'LIKE=\{(.*?)\}',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'web/abu.js')).read()).group(1)):L[w]['ab']=t
if os.environ.get('LIST'):
    print({w:{k:t for k,t in L[w].items() if k[0]=='k' and k!='kae'} for w in L});sys.exit()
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
