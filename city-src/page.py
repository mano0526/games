"""進み具合のページを作る： log.json と shots/*.jpg → $CITY_WORK/w/site/"""
import json,os,html,shutil,datetime
from PIL import Image
from paths import *
L=json.load(open('log.json')); O=OUT+'site/'; os.makedirs(O,exist_ok=True); e=html.escape
for x in L:
    j=f'shots/{x["img"]}.jpg'
    if os.path.exists(OUT+x['img']+'.png'): Image.open(OUT+x['img']+'.png').convert('RGB').save(j,quality=88)
    shutil.copy(j,O+x['img']+'.jpg')
num=lambda x:int(''.join(q for q in x['img'] if q.isdigit())); n=L[-1]; f=L[0]; now=(datetime.datetime.utcnow()+datetime.timedelta(hours=9)).strftime('%-m月%-d日 %H:%M'); li=lambda a:''.join(f'<li>{e(q)}</li>' for q in a)
vid=''.join(f'<figure><video controls loop muted playsinline preload="metadata" src="{v}"></video><figcaption>{e(c)}</figcaption></figure>' for v,c in (json.load(open('videos.json')) if os.path.exists('videos.json') else []) if not shutil.copy('shots/'+v,O+v) is None)
open(O+'index.html','w').write(f'''<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>街シーン改良記録</title><meta name="claude:search" content="Blenderで作っている夕暮れの雨の交差点シーンの改良記録。最新の描画、最初の版との見くらべスライダー、版ごとに変えた点と残っている弱点が新しい順に並ぶ。暗い路面色のギャラリー風。"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;700&display=swap"><style>
:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d1a1c;color:#efe9e4;font:16px/1.7 "Zen Kaku Gothic New","Hiragino Sans",sans-serif;overflow-x:clip}}img,video{{display:block;width:100%;height:auto}}
.w{{max-width:1240px;margin:auto;padding:0 16px}}header{{padding:28px 0 18px}}h1{{font-size:clamp(30px,5vw,46px);line-height:1.1;margin:0 0 8px}}h2{{font-size:26px;line-height:1.2;margin:0}}h3{{font-size:16px;margin:14px 0 2px;color:#ff8d7d}}p{{margin:0;max-width:44em}}ul{{margin:0;padding-left:1.2em}}
.c{{position:relative}}.c img+img{{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--x,50%)) 0 0)}}.c i{{position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;background:#e0322f}}input{{width:100%;height:44px;accent-color:#e0322f;margin:0}}.s{{display:flex;justify-content:space-between;font-size:14px}}
.now{{background:#7d1c1f;padding:26px 0}}.g{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:8px 36px}}.now h3{{color:#ffd9d2}}article{{padding:34px 0;border-top:1px solid #4a4244}}article .g{{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}}@media(max-width:760px){{article .g{{grid-template-columns:minmax(0,1fr)}}}}small{{font-size:14px;color:#c9bdb8}}figure{{margin:24px 0}}figcaption{{font-size:14px;padding-top:6px}}</style></head><body>
<header class="w"><h1>街シーン改良記録</h1><p>第{num(n)}版「{e(n["title"])}」が最新。更新は日本時間 {now}。</p></header>
<div class="w"><div class="c" id="c"><img src="{n["img"]}.jpg" alt="最新の描画"><img src="{f["img"]}.jpg" alt="最初の描画"><i></i></div><input id="r" type="range" min="0" max="100" value="22" aria-label="最初の版と最新の版を見くらべる"><div class="s"><span>左：最初の版</span><span>右：最新（{e(n["q"])}）</span></div></div>
<section class="now" style="margin-top:26px"><div class="w g"><div><h3>この版で変えた点</h3><ul>{li(n["did"])}</ul></div><div><h3>まだ弱い点（次に直す）</h3><ul>{li(n["bad"])}</ul></div></div></section>
<div class="w">{vid}{"".join(f'<article id="v{i+1}"><div class="g"><a href="#v{i+1}"><img loading="lazy" src="{x["img"]}.jpg" alt="第{num(x)}版の描画"></a><div><h2>第{num(x)}版　{e(x["title"])}</h2><small>{e(x["q"])}</small><h3>変えた点</h3><ul>{li(x["did"])}</ul><h3>見つけた弱点</h3><ul>{li(x["bad"])}</ul></div></div></article>' for i,x in reversed(list(enumerate(L))))}</div>
<script>{{const r=document.getElementById('r'),c=document.getElementById('c'),f=()=>c.style.setProperty('--x',r.value+'%');r.addEventListener('input',f);f()}}</script></body></html>'''); print(O,os.listdir(O))
