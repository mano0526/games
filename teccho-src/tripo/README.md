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
ナギサは `paint/drop.py 場所/seg.npz .10 1.385`（背中の 長い 棒を 外す）→ `crease.py` → `refg.sh 場所 hq 20 nagisa`（2026-12-27。塗りは `paint/nagisa.py`。人ごとの 色は `PX`、模様は `HK`、角の すれを 付ける 材質は `WEAR`）。色つきが 来た時も 同じ 棒を 外す。
