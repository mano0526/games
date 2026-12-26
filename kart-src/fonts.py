# 使う字だけの 書体： python fonts.py ttfの置き場  → kart/f/
import sys,os,glob,re
from fontTools import subset
D=os.path.dirname(os.path.abspath(__file__));O=D+'/../kart/f/';os.makedirs(O,exist_ok=True);t=set(map(chr,range(32,127)))
for f in glob.glob(D+'/web/*.js')+[D+'/page.html',D+'/ui.css']: t|=set(open(f).read())
t|=set('ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろわをんァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロワヲンヴー、。！？「」・…（）　〜')
for a,b in(('DelaGothicOne-Regular','dela'),('MPLUS1p-Medium','mp5'),('MPLUS1p-ExtraBold','mp8')):
    o=subset.Options();o.flavor='woff2';o.layout_features=['kern','palt','liga'];f=subset.load_font(f'{sys.argv[1]}/{a}.ttf',o);s=subset.Subsetter(o);s.populate(text=''.join(t));s.subset(f);subset.save_font(f,O+b+'.woff2',o);cm=f.getBestCmap();print(b,os.path.getsize(O+b+'.woff2')//1024,'KB','ない字:',''.join(sorted(c for c in t if ord(c)>0x2fff and ord(c) not in cm))[:60])
