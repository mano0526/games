# 格闘ゲーム（試作）作業メモ
- 作り方：`npm i && node build.mjs` → 置き場の直下の `fight.html`（1ファイル。直接いじらない）。
- **方針（ユーザーの指示 2026-12-24）**：リアルな絵／ラッシュは スト6と同じ流れ／「技が出るか」ではなく「対戦として成り立つか」を測る／いろいろな格ゲーを調べて 取り入れる。
- src/sim.js＝勝敗の計算だけ（整数・乱数なし・S は JSON にできる。描画・時計・Math.random を入れない＝オンラインの巻きもどし用）。長さは mm、時間は 1/60秒。技は base（絵をえらぶ名前）と 強さ別 `n_l n_h n_o`（弱・強・強化）。
- src/cpu.js＝COM（台本を少しずつ出す）。src/pose.js＝姿勢と動き（構え→一気に出す→行きすぎ→もどる。腰→胸→手足の順に動く `WHIP`、足は進んだ距離で動かす `step`）。src/rig.js＝骨の自動判別と あてはめ。
- src/main.js の `Look.measure`＝**見えている拳・足の先が 当たり判定 box[1] に そろうように ふみこみを自動で決める**（どのモデルでも）。`ghost`＝残像。火花は 手足の先から出す（`late`）。
- src/realbody.js＝リアルな体（毛・髪は 層を重ねる shell、肌・布の細かい凹凸は シェーダー）。src/stage.js＝夕ぐれの路地裏（下の「見た目の作り直し」）。
- **体の素材**：`python3 model/chars.py MakeHumanのdataフォルダ` → assets/hayato.bin・tora.bin（人体は MakeHuman＝CC0、髪・ズボン・帯・包帯・トラの頭と毛・つめ・しっぽは 計算で作った）。`model/sky.py 元.hdr`＝空（Poly Haven「Venice Sunset」CC0）。必要：numpy・scikit-image・pillow。
- ラッシュ（スト6の公開データに合わせた）：パリィ中に 前前（または 前＋パリィ）→ 10コマ停止 → 9コマ目から攻撃できる → 勢いを のこして なぐる。通常技だけ 有利+4。通常技が当たったら 前前で キャンセルラッシュ（気力3本）。インパクトの くずれ・壁はりつきは 1回の連続技の最初だけ（無限ふせぎ）。
- モデルの差しかえ：「モデルを入れる」で その端末の IndexedDB に保存（**Tripo の本物のファイルでは未確認**）。
- 試験（4つまで同時に）：`test/sim.mjs`（しくみ・勝率）／`test/combo.mjs 0|1`（連続技の総当たり＝無限・大きすぎるダメージ探し）／`test/reach.cjs`（見た目と判定のずれ mm）／`test/bones.mjs`／`test/play.cjs 出力先 keys|match|model|phone モデル`／`test/pose.cjs 出力.jpg 0|1`（全技の一覧）／`test/film.cjs 出力.jpg "台本" はじめ 間かく 間合い`（連続写真）／`test/view.cjs 出力.jpg`（体のアップ）／`test/err.cjs`（起動）。
- **くり返さないこと**：①絵だけ・計算だけの試験で「できた」と言わない（最初の版は 判定が 絵より最大53cm先まで あった）②画面の表示を作りかえたら 必ず 撮って見る（ゲージの引数を1つ まちがえて 体力ゲージが消えた。play keys に試験を足した）③GLSL を文字でつなぐ時は 改行を入れる。
- まだ：2P側のキー設定、キャラ追加、オンライン、顔の表情、一覧ページへの追加。実機の速さ・コントローラーの実物は未確認。

## 2026-12-24 の作り直し（ユーザー指摘：動きがおかしい・カメラがきもい・C/M切りかえ・トレモがない）
- 動き：打撃は 人の動きの記録（CMU Motion Capture の BVH）から作る。`model/mocap.py`（`list` で候補、`bake model/clips.json assets/clips.bin` で書き出し）→ `src/clip.js` → `src/pose.js` の `CM`（技→場面）。当たる瞬間を 記録の「のびきった瞬間」に合わせて のびちぢみ。`near()`＝近くで当てた時に 体を つきぬけないように 踏みこみを へらす。手書きのままの物：しゃがみ下段・中段技・気合い弾・昇り拳・やられ・倒れ・起き上がり・投げ・ガード・ジャンプ。
- 記録の出典（ゲームの「設定」にも表示。**消さない**）：The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. 配布に付いている説明文で「商用も自由」と確認。公式ページは この環境から開けず 直接は見ていない。
- カメラ（`camera()`）：真横・向き固定。2人のまん中を横に追う。広がるのは早く 寄るのは ゆっくり。とんだ時は 少し引いて 少し上がる。ジャンプは 高さ約1.4m（`JV/JG`。前は約2.2mで 画面から出ていた）。最大の超必殺だけ アップ（相手はかくす）。
- 操作：`src/input.js`（クラシック＝0／モダン＝1。`cfg.md`、キー設定は localStorage `fg_keys`）。COM は いつもモダン。コマンドは sim.js の `TC`。
- トレーニング：`src/training.js`（相手の動き・ガード・反撃・記録と再生・フレーム表示・判定表示・速さ・コンボ課題 `TRIAL`。設定は `fg_tr`、課題の達成は `fg_tri`、アーケード最速は `fg_arc`）。
- 仕上げの絵：`src/post.js`（にじみ・色）。スマホでは使わない。重い時は 自動で切る（`quality`）。足もとの影は `feet()`。
- 音：曲と声は `src/audio.js` で その場で合成（音の素材は使っていない）。
- 試験：`classic.mjs` `trial.mjs` `sim.mjs` `combo.mjs 0|1` `bones.mjs`／画面 `input.cjs` `draw.cjs キャラ 前半後半` `ui.cjs 出力 menu|tr|phone` `play.cjs フォルダ keys|match|model|phone` `reach.cjs`、目で見る `film.cjs`。
- 失敗と原因：光線の入れ物に ちがう種類の部品を足して、大気合い砲で止まった（全部同じ種類と決めつけた処理）。撮り直して 気づいた → **絵の部品を足したら `draw.cjs` を必ず回す**。
- 題名「人獣拳」は仮。

## 見た目の作り直し（2026-12-24 夜、ユーザー指示：スト6に着想を得た リアルな2.5D・夕ぐれのスラムの路地）
- しくみ：Blender（Cycles）で **決まったカメラ**から描いた絵を、ゲームの中の簡単な平面（壁・路地の両わき・床・小物の板・観客の板）に 投影する。カメラの数（`TAN .62／ASP .476／SHY .0766`、位置 (0,1.35,9)）は alley.py・bake.py・stage.js で同じ。**1つ変えたら3つとも変えて、描きなおす**。
- 絵は sky／neon／fire の3枚に分けてある（ネオンのちらつき・ちょうちん・火花の照り返しを ゲーム側で動かすため）。Cycles 256サンプル・適応サンプリング・OIDN。毎秒60枚の計算は無理なので 焼きこむ。人物・水たまりの映りこみ・霧・ほこり・のれんは ゲームの中で 動く。
- 作り方（`model/alley/`）：`paint.py`（落書き・はり紙）→ `people.py`（観客10人の体と動き crowd.npy）→ `shirts.py`（上着を1人ずつ染める。描く時に環境変数 SHIRTS）→ `alley.py`（描く。モード see/back/props/mask/env/crowd、環境変数 PART=sky|neon|fire、観客は CROWD・FR・SET=A|B）→ `bake.py 描いたフォルダ assets`。必要：bpy 5.3・pillow・OpenEXR・scipy。4コアの環境で 本番の絵1枚に 30分〜1時間以上。**重い描画は 同時に2本まで**（メモリ不足で止まった）。
- 体：`model/skin.py`（肌の写真・血管・筋肉の高さ）、`model/drape.py`（ズボンのしわ＝Blender の布の計算。結果は drape_5.npy／drape_8.npy。**ズボンの高さや形を変えたら npy を消して** `BLPY=bpyの入ったpython python3 chars.py` で計算しなおす。約2分）、髪は MakeHuman の short01。ゲーム側は realbody.js（汗 `sweat`＝体力がへるほど、力こぶ `flex`＝打つ瞬間）。
- 決めの瞬間：衝撃波のゆがみ `post.shock`、強い当たりで まわりを暗く `dim`、奥義の当たり・決着の一撃だけ 短い ななめの寄り（`fin`）。ふだんのカメラは 動かしすぎない（ユーザーに「きもい」と言われた）。歓声 `crowdS`・観客の もりあがり `stage.cheer`。
- 目で見る：`test/stage.cjs 出力.jpg 幅 x1,x2,状態1,技1,コマ1,状態2,技2,コマ2,体力の割合`。
- 失敗と原因：①汗の ざらつきを低くしすぎて プラスチックに見えた（.20→.33）②帯が低く、けりで お尻の上が見えた（立ち姿だけで確かめていた）→ **服を直したら 足を上げた技でも撮る**③題名画面で 床の絵の無い所が見えた → カメラの位置を変えたら 画面の下のはしを見る。
- 素材の出典：写真素材・空＝Poly Haven（CC0）、体・服・髪・肌＝MakeHuman（CC0）、動き＝CMU。
