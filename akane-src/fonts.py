# 使う字だけの 小さい字体を作る。python3 fonts.py 展開した@fontsourceの置き場
import sys,glob,os
from fontTools import subset
X=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));D=H+'/../akane/font/'
tx=set(''.join(open(f,encoding='utf-8').read() for f in glob.glob(H+'/web/*.js')+glob.glob(H+'/web/*.json')+[H+'/page.html']))|set(map(chr,range(32,127)))|set('ー、。「」・％')
def go(src,out,t):
    o=subset.Options();o.flavor='woff2';f=subset.load_font(src,o);s=subset.Subsetter(o);s.populate(text=''.join(t));s.subset(f);subset.save_font(f,D+out,o);miss={c for c in t if ord(c) not in f.getBestCmap() and ord(c)>0x2fff};print(out,os.path.getsize(D+out)//1024,'KB','ない字:',''.join(sorted(miss))[:60])
g=lambda p,w,s='japanese':glob.glob(f'{X}/x_fontsource-{p}*/package/files/{p}-{s}-{w}-normal.woff2')[0]
go(g('shippori-mincho-b1',700),'mi.woff2',tx);go(g('zen-kaku-gothic-new',500),'ka5.woff2',tx);go(g('zen-kaku-gothic-new',700),'ka7.woff2',tx);go(g('barlow-semi-condensed',600,'latin'),'nu.woff2',set(map(chr,range(32,127))))
