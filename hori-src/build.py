#!/usr/bin/env python3
# ホリアカシ：src/ の 分かれたファイルを 1つの hori.html に まとめる
import os
root = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(root, 'src', f), encoding='utf8').read()
names = ['01_util.js', '02_data.js', '02b_more.js', '03_gen.js', '04_art.js', '04b_sprites.js', '04c_folk.js', '04d_more.js', '05_gl.js', '07_audio.js', '06_world.js', '08_entities.js', '08b_more.js', '09_player.js', '10_ui.js', '10b_map.js', '11_main.js', '11b_more.js', '11c_town.js', '11d_world.js', '11e_tower.js', '11f_farm.js', '11g_raid.js', '11h_under.js', '11i_sea.js', '11j_wild.js', '11k_mori.js', '11l_first.js']
# 名前の重なり：1つの関数に つなげるので、同じ名前の 関数は あとの物が だまって 上書きする
import re as _re, collections as _c
_n = _c.Counter(m for f in names for m in _re.findall(r'^(?:async )?function\*? (\w+)', open(__file__.replace('build.py', 'src/') + f if '/' in __file__ else 'src/' + f, encoding='utf8').read(), _re.M))
_d = [k for k, v in _n.items() if v > 1]
if _d: raise SystemExit('同じ名前の 関数が あります: ' + ', '.join(_d))
import re
src = '\n'.join(rd(f) for f in names)
numch = ''.join(sorted(set(c for m in re.findall(r"FX\.num\([^;]*?;", src) for q in re.findall(r"'([^']*)'", m) for c in q if ord(c) > 126)))
js = "(function(){\n'use strict';\n" + "const NUMCH = '" + numch + "';\n" + src + "\nwindow.__h={makeIwa,openFirst,lightFirst,markAt,GOALS,wheelStep,bindTo,backKey,KEYS,KEYDEF,later,LT,makeMori,makeMatsu,MUSHI,MATO,MPAR,OPPS,fillTree,catchBug,bugAl,sumoStart,openSumo,matoStart,mtX,mtY,hanaShow,launch,HANA,nearFes,quietAt,mset,center,bpow,FX,raceStart,raceTime,soriPar,callStorm,callJari,shelter,mounds,digMound,rideSled,makeSori,makeKaze,ST,startDash,VOW,vowMul,vowN,openVow,kaiOpen,kaiWarn,callCaptain,hasAcc,objHit,UND,inYu,readStone,ringKane,raidEnd,SONG,CROP,harvest,stepFarm,comfort,PETS,TRO,COZY,callPet,get PET(){return PET},absDay,makeTower,towerSite,openGate,twB,twG,LAMPS,touched,calcLight,lightAt,awaken,meteor,altEnemy,starfall,AI,ED,useRod,catchFish,FISH,RES,town,freeRooms,stepTown,openBook,ACH,forgeGo,FG,card,resPanel,order,GROUP,fl,stashAll,FLY,warps,warpTo,OD,playSong,sfx,mat,G,R,IN,UI,EN,DROP,PRJ,PT,CR,I,T,TD,W,RECIPES,SPR,SET,AU,MU,LI,SONG,SFX,VOICE,MAT,get S(){return S},get P(){return P},step,render,tickFrame,newGame,loadGame,save,spawnEnemy,addItem,count,setTile,addObj,delObj,tAt,idx,solidAt,checkRoom,UIc:()=>UI.close(),dusk,dawn,drop,hurtPlayer,hurtEnemy,killEnemy,breakTile,objAt,interact,respawn,equip,pause,resume,showTitle,demo,treeAt,stepLiquid,trader,GOALS,WW,WH,DEEP,ending,fillChest,nearObjs,lightAt};\nboot();\n})();\n"
assert '</script' not in js
html = '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="description" content="昼は掘り、夜をしのぎ、地の底の火をとりもどす、2Dの箱庭アクション">' 
page = rd('index.template.html'); i = page.index('</style>') + 8
open(os.path.join(root, '..', 'hori.html'), 'w', encoding='utf8').write(html + page[:i] + '</head><body>' + page[i:] + '<script>\n' + js + '</script></body></html>\n')
print('built', len(js) // 1024, 'KB')
