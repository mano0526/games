# 街シーン（Blender 5.3 / bpy）作業メモ
- もとの依頼：GTAに着想を得た、夕暮れの雨のアメリカの交差点。見た目の忠実さが最優先。Cycles 256サンプル・適応・OIDN・AgX・1440p・60fps。**ユーザーから連絡が来るまで改良を続ける**。変えた点がひと目で分かるようにする。質問で止まらない。
- Blender の MCP 接続はこの環境に無い。`bpy`（公式の Python 版）で作っている。GPUなし・CPU4コア。
- 手順：`bash setup.sh`（環境を戻す）→ `python build.py`（約80秒で city.blend）→ `python render.py 名前 フレーム 倍率% サンプル [カメラ]`（720p・32サンプルで約3分）。
- 部品：core（形と材質）／textures（自作画像）／character（人・IK・歩き・布）／car／city／build。
- Poly Haven：サイトは通信設定で遮断。npm の fitout-assets に入っていた CC0 素材（512px）で代用。4K版が `assets/ph4k/` にあれば自動で優先される。許可してもらうホスト：api.polyhaven.com と dl.polyhaven.org（許可の画面はユーザーが起きている時に出す。寝ている間に出すと止まる）。
- ara3d の実行ファイルは動かさない（止められた）。データ（.pack）だけ自分のコードで読む。体型の変形は anny の *.target.gz を読む。
- 版の記録は log.json、絵は shots/。`python page.py` で進み具合のページを作り、publish_files で公開する。
- 仕上げ処理は `compositor_device='CPU'` 必須（既定のGPUのままだと描画が終わらない）。
- 描画の倍率は整数だけ。720p＝50。`BORDER=左,下,右,上`（0〜1）で一部だけ（約1分）、`LIMIT=秒` で時間の上限。
- ピントは主人公まで約2.9m。遠くに合わせると布目や髪がぼける。
- 上着は `shrink_min=-.045`（布を余らせる）でしわを出す。えりは固定1.0、袖は.62。固定を弱めるとえりが落ちる。
- 動画：`python anim.py v1 40 12 1 239 2`（1コマ約68秒、続きから描ける）→ ffmpeg で shots/ に mp4 → videos.json に書くとページに載る。長い描画の前に `anim.py pv 22 2 1 240 21` で動きを粗く確認する。
- 縁どりの光（hero_light）は歩きに合わせて動く。止めると後半で背中が平らになる。
- 2枚目の構図（車）：`python render.py c12 60 50 32 7.5,-8.5,.75,0,-1.5,.9,40`。主人公の正面の点検：`-1.6,-10.6,1.55,1.15,-13.9,1.45,35`。

## ブラウザ版「雨夜便」（city-web/、2026-12-25）
- 歩く・車を運転する配達ゲーム。`web_tex.py`→`web_world.py`→`web_bake.py vert|ground`→`web_fin.py`→もう一度 `web_world.py`、人と車は `web_models.py cars|people`。出力は city-web/data/（ghost.png・road_m.jpg・road_w.jpg は使わないので消す）。
- js/game.js＝遊び（数値は `CAR` の表と `M`）、gfx.js・shaders.js＝描画、input.js、audio.js。単位は m・秒、x東 y北 z上。試すときは `index.html?manual=1`＋`window.__ny`。
- 失敗の記録：加算の光は `premultipliedAlpha:true` が要る（ないと透明度0で消える）。1行のコードの途中に `//` を入れない。直したら必ず `node --check`。
- 直した読みこみ量に合わせて gfx.js の `total` と index.html の表示を変える。

## ブラウザ版の第2版（影・店・葉）
- 影：街灯2本＋自車の前照灯（sampler2DShadow）。**影の絵は、使う前に一度 `setRenderTarget`＋`clear` して実体を作る**（しないと深度の型が合わず、街が全部消える）。画質 0〜2 は `G.q.shadow`、スマホは控えめ。
- 店：`web_shop.py` が7種の店内を奥と手前の2枚で描く（labels → 0b 0f … → pack）。看板と店の対応は `web_world.py` の `INN`。
- 葉と髪：alphaToCoverage。動きぼけの印は alpha 1＝ぼかす、2＝ぼかさない。

## Unreal への引っ越しセット（../city-ue、手順は README.md）
- `ue_export.py`（書き出し）→ `ue_check.py`（書き出した物だけを読み直して描く）→ `ue_fake.py x,-y`／`y,x`（にせの unreal で取りこみ手順を通す）。**本物の Unreal では未確認。**
- 材質の決まりは `data/materials.json` の1か所。確認の絵と Unreal の両方がこれを読む。
- はまった所：①人は基本姿勢（REST）で出す。IKの相手がないと膝が曲がる ②骨格の物の名前は全員 `Armature`（違うと動きを共有できない）③人の原点は腰。足の高さは `data/people.json` ④動きだけのFBXは、Blender で読むと最初の姿勢が「基本姿勢」になる。確かめる時は骨ごとに姿勢を写す ⑤看板は ex=0 が光る方 ⑥Unreal の列挙名は版でつづりが違うので `enum()` で探す。
