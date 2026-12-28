# Tripo に 送る 指示文（1人ずつ。もらった .glb は この チャットに 付けてください）

調べ方：`python3 teccho-src/tripo/check.py もらった.glb 絵.png`

取りこみ方（check.py で「使える」と 出てから。カイリは 2026-12-27 に これで 入れた。約1時間）：
1. `node tripo/dump.mjs ../teccho node_modules 場所/sol.json`（いまの 兵士の 骨と 重み。1回だけ）
2. 部品わけ：`paint/seg.py もらった.glb 場所/seg.npz` → `paint/crease.py 場所/seg.npz 場所/cr 32`（番号の 絵）→ `paint/名前.py` に 番号→材質を 書く（kairi.py を 写す）。mat.py の `RB`（1つの 骨だけで 動く 物＝リュック・腰の筒・頭）も その人の 番号に
3. `mat.py もらった.glb 場所 名前 出力の頭`（1回目：動かない 部品の 一覧）→ `rig.py もらった.glb 場所/sol.json 出力の頭 60000`（骨。「手 0／手 1」が 両方 出ること）→ もう一度 `mat.py`（色の すき間・材質の 絵）
4. `see.py` で 姿と 重み、`pack.py 出力の頭 名前 ../teccho` → `web/model.js` の `MDL` に 名前、`MV_` を 上げて build
5. `node test/body.js 絵.png 人の番号 銃 "[[向き,きょり,高さ,画角,歩く速さ,しゃがみ],…]"` で 手・走り・しゃがみを 近くから 見る。頭の 高さが 当たりと ずれていないかも（頭の 骨の 重みの まん中が 1.68〜1.71m）
もらう 物：**色つき（テクスチャ）**。Tripo は 色を 付けるのに 画像が いるので、下の「色の 見本の 絵」を こちらで 作って わたす。うでは 横に 上がっていても よい。

## カイリ（突撃）（289文字）

    Realistic tactical game character, young man, messy orange hair, goggles on forehead, short orange harbor jacket, knee pads, sneakers. Full body from head to shoes, two clearly separated legs, both feet fully visible, standing straight in A-pose, white background, no extra props, no text.

## ナギサ（支援）（277文字）

    Realistic tactical game character, young woman, long blue braid, white nurse cap, teal medic vest, slim cargo pants, boots. Full body from head to shoes, two clearly separated legs, both feet fully visible, standing straight in A-pose, white background, no extra props, no text.

## シオン（索敵）（278文字）

    Realistic tactical game character, young woman, purple bob hair, headset, short violet hooded jacket, dark leggings, boots. Full body from head to shoes, two clearly separated legs, both feet fully visible, standing straight in A-pose, white background, no extra props, no text.

## イワト（防御）（278文字）

    Realistic tactical game character, big sturdy man, yellow hard hat, dark skin, heavy armored work vest, thick pants, boots. Full body from head to shoes, two clearly separated legs, both feet fully visible, standing straight in A-pose, white background, no extra props, no text.

## ヒバリ（砲撃）（280文字）

    Realistic tactical game character, girl, pink twin tails, star hairpins, red cropped bomber jacket, cargo shorts, high boots. Full body from head to shoes, two clearly separated legs, both feet fully visible, standing straight in A-pose, white background, no extra props, no text.

## 避けたいもの（全員 同じ）

    cropped body, missing feet, missing legs, bust only, long coat, long skirt, robe, base, pedestal, weapon, bag, text, logo, extra limbs, fused fingers, crossed legs, T-pose, multiple people

## 色の 見本の 絵（Tripo は テクスチャを 付けるのに 画像が いる）
色なしの 立体に こちらで 色を 塗って、正面と 後ろの 絵を 作る（形が ぴったり 合う）：`paint/seg.py もらった.glb 場所/seg.npz` → `paint/crease.py 場所/seg.npz 場所/cr 32`（部品の 番号の 絵）→ `paint/ref.py` の `S(…)` に 番号を 書く（いまは カイリ用）→ `bash paint/refg.sh 場所 hq 28`。
## ナギサで 足した 道具（2026-12-27。つぎの 人も この順）
1. いらない 部品（背中の 棒）：`paint/drop.py 場所/seg.npz .10 1.385` → 色つきが 来たら `paint/dropglb.py もらった.glb 場所/seg.npz 場所/in.glb`（ならびの ずれ 0 が 正しい）。無ければ とばす
2. 塗り `paint/名前.py`：色 `PX`・模様 `HK`・角の すれ `WEAR`（胸や ももに 付けると しみに 見える）。見本は `refg.sh 場所 hq 20 名前`
3. **Tripo は 後ろの 見本を あまり 使わない**（背中が 灰色に なった）→ こちらの 塗りを 焼いて まちがえた 所だけ 入れかえる：`BAKE=場所/in.glb ref.py 場所 f 2048 6 名前` → `repaint.py 場所/in.glb 場所 名前 場所/in2.glb`（どこを＝`REP`・色で 見分ける＝`REPC`）。色合わせ `TONE` は 白と 色が まざる 服に 使わない（白が 桃色に なる）。顔は さわらない
4. `RIGID`（1つの 骨で 動く 部品）・`PRO`/`PCL`（粗さ・布か金属か）・`MATFIX`（手ぶくろは 布）
5. 帽子が 高い人は `TOPF=頭の てっぺん÷帽子の 上`（ナギサ .958）を 付けて rig.py（頭の 当たりが 下がらない）
6. rig.py は 小指が 短い手も 分かる（向きが いちばん ちがう 指＝親指。「手 0／手 1」が 出ない時は 指が 骨に ついていない）

- 帯や ポケットなど 別の 部品に なっている 薄い物は、人のファイルの `RIGID` で `'like'` に する（真下の 体と 同じ 動きを 写す。しないと しゃがんだ時に 端が 浮く。シオンで 見つけた）。腕が 真横（Tポーズ）でも 取りこめる。
- 指の 分かれていない 手が 来たら：mat.py の 2回目の あとに `hands.py 出力の頭 骨.json ../teccho shion 切る所 太さ 色`（腕時計や そで口の 下で 継ぐ）→ `pack.py 出力の頭h 名前`。イワトは `.772 1.18 4a4038`、`TOPF=.978`。ヒバリは `TOPF=.985`、シオンは `.988`。
- 防弾着など 硬い 服：人のファイルに `ARMOFF()`（面ごとに 0〜1。1＝腕に つられない）。下の 服も 着の 下だけ 同じに する。重みは **同じ 場所の 点に 同じ 値**（ちがうと 縫い目で 裂ける）。
- 見本の 絵は 腕の 長い人でも 指先まで 入る（ref.py が はばに 合わせる。前は 切れていた）。
