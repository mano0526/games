#!/usr/bin/env python3
# 1つのページにまとめる
import json, os, sys
root = os.path.dirname(os.path.abspath(__file__))
out = os.environ.get('KK_DIST') or os.path.join(root, 'dist')   # 試験中に 別の場所へ組み立てたい時は KK_DIST
rd = lambda f: open(os.path.join(root, 'src', f), encoding='utf8').read()
shared = '\n'.join(rd(f) for f in ['01_util.js', '02_blocks.js', '03_gen.js', '03b_gen2.js', '03c_dims.js', '03d_gen3.js', '03e_gen4.js', '03g_gen5.js', '03h_ana.js', '03i_gen6.js', '03f_far.js'])
worker = "'use strict';\n" + shared + '\n' + rd('worker_boot.js')
mains = ['04_textures.js', '05_world.js', '05b_kara.js', '05c_hako.js', '06_mesher.js', '07_render.js', '07b_gfx.js', '07c_far.js', '08_entities.js', '09_player.js', '09b_fish.js', '09c_sea.js', '09d_cook.js', '09e_wand.js', '09f_waza.js', '09g_aibo.js', '09h_naka.js', '10_ui.js', '10b_map.js', '11_audio.js', '10c_weather.js', '10d_night.js', '10e_hearth.js', '10f_home.js', '10g_village.js', '10h_ana.js', '10i_goal.js', '10j_life.js', '10k_season.js', '10l_nushi.js', '10m_near.js', '10n_pic.js', '10o_michi.js', '10p_pad.js', '11b_net.js', '11c_netent.js', '12_main.js']
js = "(function(){\n'use strict';\n" + shared + "\nconst WORKER_SRC = " + json.dumps(worker, ensure_ascii=False).replace('</', '<\\/') + ";\n" + '\n'.join(rd(f) for f in mains) + "\n})();\n"
assert '</script' not in js
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'game.js'), 'w', encoding='utf8').write(js)
page = rd('index.template.html') + "\n<script>\n" + js + "</script>\n"
HEAD = '<!DOCTYPE html>\n<html lang="ja"><head><meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n</head><body>\n'   # 1枚で開いても 文字化けしないように
open(os.path.join(out, 'kakukaku.html'), 'w', encoding='utf8').write(HEAD + page + '\n</body></html>\n')
# 手元で試すための、枠つきの版
reset = ':root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}html{box-sizing:border-box}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}'
head = '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' + reset + '</style>'
open(os.path.join(out, 'test.html'), 'w', encoding='utf8').write(head + '</head><body>' + page + '</body></html>')
# にせの中継サーバーにつなぐ版（2ページ以上のテスト用）
open(os.path.join(out, 'test_mp.html'), 'w', encoding='utf8').write(head + '<script src="fakefb.js"></script></head><body>' + page + '</body></html>')
for f in ['fakefb.js', 'fakefb_worker.js']:
    open(os.path.join(out, f), 'w', encoding='utf8').write(open(os.path.join(root, 'test', f), encoding='utf8').read())
# ゲーム置き場（GitHub Pages）に置く版：本物の中継サーバーにつながる
sdk = '<script>window.__blockOnline=1</script><script defer src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script><script defer src="https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"></script><script defer src="netdb.js"></script>'
open(os.path.join(out, 'block.html'), 'w', encoding='utf8').write(head + sdk + '</head><body>' + page + '</body></html>')
print('built', len(page) // 1024, 'KB', 'lines', js.count('\n'))
