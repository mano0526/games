# 使う字だけの 小さい字体。 python3 fonts.py ttfの置き場   ★文字を足したら かならず やり直す
import sys,glob,os
from fontTools import subset
X=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));D=H+'/../yonaki/f/';os.makedirs(D,exist_ok=True)
tx=set(''.join(open(f,encoding='utf-8').read() for f in glob.glob(H+'/web/*.js')+[H+'/page.html']))|set(map(chr,range(32,127)))|set('ー、。「」・％★☆…−＋')
for a,b in(('yuji-boku-400','fude'),('zen-kaku-gothic-new-500','g5'),('zen-kaku-gothic-new-700','g7'),('klee-one-600','klee')):
    o=subset.Options();o.flavor='woff2';f=subset.load_font(f'{X}/{a}.ttf',o);s=subset.Subsetter(o);s.populate(text=''.join(tx));s.subset(f);subset.save_font(f,D+b+'.woff2',o);print(b,os.path.getsize(D+b+'.woff2')//1024,'KB','ない字:',''.join(sorted(c for c in tx if ord(c)>0x2fff and ord(c) not in f.getBestCmap()))[:50])
