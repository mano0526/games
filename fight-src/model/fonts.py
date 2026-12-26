"""使っている字だけの 書体を作る（字を足したら 走らせなおす。build.mjs が 足りない字を知らせる）
   python3 fonts.py @fontsource の package を展開したフォルダ   → ../assets/f_*.woff2 と f_chars.json
   書体：Dela Gothic One／Yuji Boku／Zen Kaku Gothic New／Barlow Condensed（どれも SIL OFL 1.1）"""
import sys,glob,re,json,os
from fontTools import subset
from fontTools.ttLib import TTFont
R=sys.argv[1];D=os.path.dirname(os.path.abspath(__file__))+'/../'
src=''.join(open(f).read() for f in glob.glob(D+'src/*.js')+[D+'index.template.html'])
src=re.sub(r'/\*.*?\*/','',src,flags=re.S);src=re.sub(r'(^|\s)//.*','',src)
al=sorted({c for c in src if ord(c)>126}|{chr(i) for i in range(32,127)}|set('、。「」（）！？ー・…％：0123456789０１２３４５６７８９'))
BR='衝動かすとるまよ合格免許皆伝人獣拳第一二三四五最終ラウンドはじめ！そこまで引き分け時間切完全勝利成功奥義敗れ者の対戦題名仮ち負花火あげぜぶ打上た'   # 筆の字は 大きく出す言葉だけ
out={}
def go(name,pk,w,chars,sty='normal'):
    fs=[glob.glob(f'{R}/fontsource-{pk}-*/package/files/{pk}-{s}-{w}-{sty}.woff2') for s in('japanese','latin')];got=set()
    ps=[f[0] for f in fs if f];best=max(ps,key=lambda p:len(TTFont(p).getBestCmap()))
    f=TTFont(best);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt'];o.name_IDs=[0,1,2,13,14];s=subset.Subsetter(o);s.populate(unicodes=[ord(c) for c in chars]);s.subset(f);p=f'{D}assets/f_{name}.woff2';f.flavor='woff2';f.save(p);cm=set(map(chr,f.getBestCmap()));miss=''.join(c for c in chars if c not in cm and ord(c)>32);print(name,os.path.basename(best),len(cm),os.path.getsize(p)//1024,'KB 無い字:',miss)
    out[name]=''.join(sorted(cm))
go('dela','dela-gothic-one','400',al);go('zen','zen-kaku-gothic-new','700',al);go('brush','yuji-boku','400',sorted(set(BR)));go('num','barlow-condensed','800',[chr(i) for i in range(32,127)],'italic')
json.dump(''.join(al),open(D+'assets/f_chars.json','w'),ensure_ascii=False)
