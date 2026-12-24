#!/bin/bash
# 作業環境をいちから戻す（Blender本体・CC0素材・自作テクスチャ）。数分。
set -e
export CITY_WORK=${CITY_WORK:-/tmp/claude-0/s/675255207712/scratchpad}; S=$CITY_WORK; H=$(cd "$(dirname "$0")"; pwd)
mkdir -p $S/w $S/dl $S/assets/ph $S/assets/gen
[ -d $S/v ] || { uv venv -q --python 3.13 $S/v; . $S/v/bin/activate; uv pip install -q bpy==5.3.1 numpy pillow scipy; }
. $S/v/bin/activate; cd $S/dl
npmget(){ [ -d $1 ] || { mkdir -p $1; curl -s "https://registry.npmjs.org/$2/-/$2-$3.tgz" -o $1.tgz; tar xzf $1.tgz -C $1 --no-same-owner; }; }
npmget ara ara3d-data 1.4.0        # MakeHuman由来の服・髪・肌（CC0）
npmget fitout fitout-assets 1.2.0  # Poly Haven の素材（CC0）
[ -d anny ] || { mkdir -p anny; u=$(curl -s https://pypi.org/pypi/anny/0.6.2/json | python -I -c 'import sys,json;print([x["url"] for x in json.load(sys.stdin)["urls"] if x["filename"].endswith("whl")][0])'); curl -s $u -o anny.whl; unzip -q -o anny.whl -d anny; }  # 体型の変形（CC0）
cd $H; [ -f $S/assets/ph/wall.brick-red_col.png ] || python extract_ph.py
for t in asphalt roadmap sky graffiti signs papers leaf tread; do case $t in asphalt) f=asphalt_nor.png;; roadmap) f=road_oil.png;; sky) f=sky.hdr;; graffiti) f=graffiti.png;; signs) f=sign_bill.png;; papers) f=paper0.png;; *) f=$t.png;; esac; [ -f $S/assets/gen/$f ] || python textures.py $t; done
echo 準備できました
