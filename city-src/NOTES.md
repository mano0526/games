# 街シーン（Blender 5.3 / bpy）作業メモ
- もとの依頼：GTAに着想を得た、夕暮れの雨のアメリカの交差点。見た目の忠実さが最優先。Cycles 256サンプル・適応・OIDN・AgX・1440p・60fps。**ユーザーから連絡が来るまで改良を続ける**。変えた点がひと目で分かるようにする。質問で止まらない。
- Blender の MCP 接続はこの環境に無い。`bpy`（公式の Python 版）で作っている。GPUなし・CPU4コア。
- 手順：`bash setup.sh`（環境を戻す）→ `python build.py`（約80秒で city.blend）→ `python render.py 名前 フレーム 倍率% サンプル [カメラ]`（720p・32サンプルで約3分）。
- 部品：core（形と材質）／textures（自作画像）／character（人・IK・歩き・布）／car／city／build。
- Poly Haven：サイトは通信設定で遮断。npm の fitout-assets に入っていた CC0 素材（512px）で代用。4K版が `assets/ph4k/` にあれば自動で優先される。許可してもらうホスト：api.polyhaven.com と dl.polyhaven.org（許可の画面はユーザーが起きている時に出す。寝ている間に出すと止まる）。
- ara3d の実行ファイルは動かさない（止められた）。データ（.pack）だけ自分のコードで読む。体型の変形は anny の *.target.gz を読む。
- 版の記録は log.json、絵は shots/。`python page.py` で進み具合のページを作り、publish_files で公開する。
