# Tripo に 送る 指示文（1人ずつ。もらった .glb は この チャットに 付けてください）

調べ方：`python3 teccho-src/tripo/check.py もらった.glb 絵.png`

取りこみ方（check.py で「使える」と 出てから）：
1. `node tripo/dump.mjs ../teccho node_modules sol.json`（いまの 兵士の 骨と 重み）
2. `python3 tripo/rig.py もらった.glb sol.json 出力の頭`（関節を さがし、骨を つけ、ゲームの 立ち姿に まげる）
3. `python3 tripo/see.py 出力の頭 sol.json 絵.png`（関節の 場所と 重みの 色を 必ず 見る）
4. `python3 tripo/pack.py 出力の頭 kairi ../teccho`（nagisa・shion・iwato・hibari も 同じ）
5. `web/model.js` の `MDL` に 名前を 足して build。無い人は 今までの 兵士＋服の色の まま。
1つ目の カイリ（2026-12-27）は 形は 全部 ○・骨も 付いたが、色の 絵（テクスチャ）と UV が 入っていなかった。**書き出す 前に テクスチャを 付けてもらう。** うでが 横に 上がった 姿でも rig.py が さがせる。
はじめは いまの 兵士を Aポーズの 骨なし モデルに した 物で 通しただけで、本物の Tripo の モデルでは まだ 試していない（指と 顔まわりは 手直しが 要るかもしれない）。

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
