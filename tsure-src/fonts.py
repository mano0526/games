# 使う字だけの 小さい字体。 python3 fonts.py ttfの置き場 出力先   ★文字を足したら かならず やり直す
import sys,glob,os
from fontTools import subset
X,D=sys.argv[1:3];H=os.path.dirname(os.path.abspath(__file__));os.makedirs(D,exist_ok=True)
tx=set(''.join(open(f,encoding='utf-8').read() for f in glob.glob(H+'/web/*.js')+[H+'/page.html']))|set(map(chr,range(32,127)))|set('ー、。「」・％…−＋～！？')|set(map(chr,range(0x3041,0x30ff)))
for a,b in(('ZenAntique-Regular','za'),('ZenKakuGothicNew-Bold','g7'),('ZenKakuGothicNew-Black','g9'),('BarlowCondensed-SemiBold','bc')):
    t=tx if b!='bc' else set(map(chr,range(32,127)));o=subset.Options();o.flavor='woff2';f=subset.load_font(f'{X}/{a}.ttf',o);s=subset.Subsetter(o);s.populate(text=''.join(t));s.subset(f);subset.save_font(f,f'{D}/{b}.woff2',o);print(b,os.path.getsize(f'{D}/{b}.woff2')//1024,'KB','ない字:',''.join(sorted(c for c in t if ord(c)>0x2fff and ord(c) not in f.getBestCmap()))[:50])
