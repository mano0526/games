# しおあかり遊園（yuuen.html ＋ yuuen/）の 作業メモ
ユーザーの依頼：リアルな遊園地の マルチプレイ探索（2〜8人・声）。Unreal は この環境で 使えないので Blender 相当の計算（Python）＋three.js（WebGL2）。**「Unreal製」と 書かない。商標を 画面に 出さない。** 人物は 自作の「仮の体」。Tripo の モデルが 来たら 差しかえる（顔は 2Dアニメ調：大きな目・短い顔・最小の鼻・細線。水彩/厚塗り 禁止）。

## 作り方（S＝作業場所。空の 変数で 走らせない。1本の 手順ファイルに まとめる）
- 形：`bash yuuen-src/mkw.sh $S/w 部品…`（**必ず 全部の部品**：p_ground p_prop p_town p_wheel p_coaster p_carou p_kart p_para p_fair p_ghost。約40秒）→ `yuuen/w/`
- まとめ：`bash yuuen-src/build.sh node_modulesの場所`（three 0.188・esbuild）→ yuuen.html・yuuen/game.js
- 字：`python3 yuuen-src/fonts.py 字の置き場`（**文字を 足したら 必ず**）
- 看板・壁画・棚の絵：`cd blender; python3 sign.py 字の置き場 ../../yuuen/t` → 形も やり直す（「入らない」と 出たら `Zs`/`Zh` を 広げる。4096まで）
- 人物：`cd blender; python3 chars.py ../../yuuen/p [名前,…]`（8人 約50秒）。服の がらは web/people.js の `gara`（立ち姿の 場所から 計算）
- 園内図 mapart.py・判こ stampart.py・品物の絵 test/icons.js→icons.py・音 sound/sfx.py（VSCO 2 CE と VOICEVOX）
## しくみ
- 座標 x＝東 y＝上 z＝南。海は 西（x<-104）、門は 東（x 93.5）。1時間＝100秒、10〜22時。行列 18.86時・花火 20.5時。乗り物と 客は 時刻と 種だけで 決まる（通信しない）。
- web/：main・game（進行）・gfx/post/glsl（描く）・world・nature（草・海）・fx（花火・舞う物・噴水・行列）・rides/coride/ridecom（乗り物）・kart・ghost（朧館）・fair（屋台・店・店員 `Clerks`）・book（手帳・地図・写真・ねこ）・crowd（客。行列と 花火の 時は `go()` で 見に行く）・people/avatar/pose/face・net（部屋と声）・audio・save・ui。
- 朧館の核：おぼろさんは 見ている間 止まる／灯り火は 目を そらさないと 取れない。
- 夜空の 星・天の川・月・対岸の町の灯は glsl.js の `CST` と 空の式（絵の 星は 引きのばされるので 使わない）。海の 映りこみも 同じ `CST`。
## 試験（8792番で 置き場の直下を 配信、`NODE_PATH=$(npm root -g)`）
- `test/shot.js 出力の頭 はば 高さ "手順JS" [画質]`（y, shot, dom, run, wait, log）／`test/net.js 出力の頭 [relay] [3]`（本物のページ 2〜3枚）／`test/fit.js`（はみ出し）／`test/level.js`（音の大きさ）
## ここで まちがえた
- 同じ 命令の中で `S` が 空のまま 走らせ、前の古い絵を 見た（2回）→ 撮る前に 古い絵を 消す 1本の 道具を 使う。
- 海底の 地形が 水面に 出て 黒い線に 見えた（terr.py の `b`）。服の 外がわは 内がわより 広く、内がわの服は 外の服の中で けずる（chars.py `under`）。
- 半分だけ 写った スカートを 不具合と まちがえた → 必ず その物を まん中に 入れて 撮り直してから 直す。
- 日のない 時刻（18.5〜18.7時）から 始めると、影の絵が 1度も 描かれず 画面が 真っ黒だった → 作った時に 1回 白紙に する。**絵の試験は 色々な 時刻「から 始める」**（test の 1枚目が その時刻）。
## 未確認
本物の GPU の 速さ（この環境では 1コマ 約500〜1500回・400万〜1100万三角。1440p/60 は 目標で 測れていない）・実機・耳で 聞いた音・離れた回線・本番の Firebase。
