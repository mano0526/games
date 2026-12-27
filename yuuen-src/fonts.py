# 使う字だけの 字体を 作る： python3 fonts.py 字の置き場
import sys,glob,re,os
from fontTools import subset
H=os.path.dirname(os.path.abspath(__file__));s=set(''.join(open(f,encoding='utf8').read() for f in glob.glob(H+'/web/*.js')+[H+'/page.html']))|set(map(chr,range(32,127)))|set('ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろわをんァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロワヲンヴー、。・「」！？…〜＋×○↑↓←→▸★')
for a,b in (('ZenMaruGothicwght500','z5'),('ZenMaruGothicwght900','z9'),('DelaGothicOne','d')):
    o=subset.Options();o.flavor='woff2';o.layout_features=['kern'];f=subset.load_font(f'{sys.argv[1]}/{a}.ttf',o);q=subset.Subsetter(o);q.populate(unicodes=[ord(c) for c in s]);q.subset(f);subset.save_font(f,f'{H}/../yuuen/f/{b}.woff2',o);print(b,os.path.getsize(f'{H}/../yuuen/f/{b}.woff2'))
