"""python addlog.py 画像名 題名 "変えた点|…" "弱点|…" [画質] ：記録を足してページを作り直す"""
import json,sys,subprocess
L=json.load(open('log.json')); n,t,d,b=sys.argv[1:5]; L.append(dict(img=n,title=t,q=sys.argv[5] if len(sys.argv)>5 else '下書き 720p・32サンプル',did=d.split('|'),bad=b.split('|'))); json.dump(L,open('log.json','w'),ensure_ascii=False,indent=1); subprocess.run([sys.executable,'-W','ignore','page.py'])
