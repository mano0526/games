# 雨夜便：Unreal Engine 引っ越しセット

ブラウザ版の街・車・人を、Unreal Engine 5 に入れるための一式です。

> **大事な注意**：作った場所に Unreal がないため、**Unreal の中ではまだ一度も動かしていません**。
> 確かめたのは、①書き出したファイルを Blender で読み直して正しい形・絵・動きになること、②取りこみの手順を「にせの Unreal」で最後まで通したこと、の2つです。
> 失敗した所は、最後に「失敗の一覧」として出力ログに出ます。それを Claude に貼ってください。

## 入れ方（クリックするのは5か所ほど）
1. この `city-ue` フォルダを、パソコンの分かりやすい場所に置く（日本語の入っていない場所。例 `C:\ameyo\city-ue`）
2. Unreal で新しいプロジェクトを作る：**ゲーム → サードパーソン**。品質は「最大」、レイトレーシングは対応していればオン
3. **編集 → プラグイン** で次の2つを入れて、再起動する
   - Python Editor Script Plugin
   - Editor Scripting Utilities
4. **ツール → Python スクリプトを実行** で `city-ue/unreal/import_ameyo.py` を選ぶ
5. 終わったら `/Game/Ameyo/L_Ameyo` を開いて、再生ボタンを押す

出力ログの最後に「失敗なし」と出れば完了です。もう一度実行しても、同じ物は作り直しになります（`/Game/Ameyo` の下と、「Ameyo」の印が付いた物だけを触ります）。

## 入っている物
| フォルダ | 中身 |
|---|---|
| city/ | 街の形（地面・白線・区画ごとの建物・港） |
| props/ | 街灯・信号・木・ベンチなど |
| cars/ | 車4種（車体と車輪は別。ブラウザ版より細かい形） |
| people/ | 人4人（骨つき、163本）と、主人公の動き6つ（待つ・歩く・走る・持つ・傘・座る） |
| textures/ | 壁・道・窓・店・看板の絵 |
| data/ | 置き場所（layout.json）、車の速さなど（cars.json）、材質の決まり（materials.json）、車輪の位置、足の高さ |
| unreal/ | 取りこみプログラム |

## まだ入っていない物
- 配達の遊び・車の運転・雨粒・音。運転は Unreal の車の仕組みに合わせて作り直しになります（速さの数値は data/cars.json をそのまま使えます）
- いちばん手前で見る用の、さらに細かい人や服

## 作り直し方（Claude 用）
`city-src/ue_export.py city|props|marks|cars|hero|p1|p2|p3|tex|data|recipe`、確認は `city-src/ue_check.py street|cars|people|shop 出力.png`。
座標は m・Z上・x東 y北。Unreal に入った向きと倍率は、取りこみ時に街の大きさを元データと比べて自動で決めます。
