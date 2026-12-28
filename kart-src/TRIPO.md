# Tripo に わたす 指示文（ターボカートGP の キャラ）

モデルが とどくまでは 自作の形で 動いている。できたら GLB を 1人ずつ わたしてもらう（まず ハヤテ 1人で 試す）。足が 無い・上半身だけの 時は 使わず、直した 指示文を わたす。

**ハヤテは 取りこみ済み（2026-12-28。色なし・骨なし・5.1万三角で とどいた）。** 色は なくてよい（部品が 分かれているので こちらで 塗る）。

取りこみ方：
1. `python3 kart-src/model/tripo.py seg もらった.glb`（部品の 番号・場所・大きさ）。番号ごとに 1つずつ 描いて 何かを たしかめる
2. tripo.py の 表 `MEN` に その人を 足す：まん中 `c`・`z`、首 `nk`、関節 `J`（左がわ）、番号 → 色・材質・骨、顔の部品 `face`、使わない物 `drop`（立体の 目・まゆ・そばかす。目と口は 今までの 2Dの絵を はる）、体つき `fit`＝[腰を 上げる, ハンドルの 外を にぎる, 手前, 上]
3. `python3 kart-src/model/tripo.py go もらった.glb 名前` → `build.sh "" dev ../kart/dev.js` で 近くから 見る（8台の車・切った時・勝ち・投げる・宙返り）→ `build.sh "" icons ../kart/icons.js`＋`test/icons.cjs "[0,1,…,11]"`（全員ぶん。一部だけだと ほかの 絵が 消える）
- 頭の 大きさは ほかの人に そろえてある（体 1.95倍・頭 1.55倍）。もとの 立体は 置き場に 入れていない（作り直す時は もう一度 もらう）。自作の形に もどすなら `chars.py hayate`

避けたい物（全員 同じ）：

```
cropped body, missing legs, missing feet, bust only, sitting, crossed arms, text, logo, base, pedestal, weapon, extra fingers, watercolor, semi-realistic, thick painting
```

## ハヤテ

```
Young kart racer boy, spiky brown hair, goggles on forehead, red racing jacket, white gloves, blue pants. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## モモ

```
Cheerful racer girl, pink bob hair, tall white rabbit ears, pink racing suit, white gloves, pink boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ガンテツ

```
Sturdy bearded racer man, gold helmet with two horns, big orange beard, grey armor, brown boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ルナ

```
Young witch racer girl, long silver hair, purple wide-brim hat with moon badge, purple dress, dark boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ボルト

```
Racer in round yellow helmet with antenna, open face, navy hair, yellow and navy suit, navy boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ミント

```
Racer girl in mint green cat-ear hoodie, blonde bangs, green eyes, white gloves, navy pants, sneakers. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ザック

```
Old sailor racer, white captain hat with gold anchor, white goatee, blue coat, white pants, black boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ココ

```
Racer boy in brown bear hat with round ears, brown hair, yellow striped shirt, blue overalls, boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## スズ

```
Racer girl, long black hair, red ribbons, small fox mask on hair, red and white shrine outfit, sandals. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ポポ

```
Small racer child in blue penguin hoodie suit, yellow crest, white belly, blue eyes, yellow boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## リゼ

```
Young knight racer girl, blonde hair, white wing hair ornaments, blue and silver light armor, boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```

## ゴウ

```
Big racer boy in green dinosaur hoodie suit, white teeth on hood rim, yellow spikes, green boots. Full body from head to feet, legs and shoes clearly visible, upright A-pose, clean 2D anime style, large eyes, short face, tiny nose, chibi 2.5 heads tall, white background, no props, no text.
```
