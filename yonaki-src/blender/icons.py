# 品物の絵を 1枚に： python3 icons.py 撮った絵の置き場 → yonaki/ic.webp と web/icon.js
import sys,os
from PIL import Image,ImageEnhance
D=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));N=160;C=8
F=sorted(f[:-4] for f in os.listdir(D) if f.endswith('.png'));m=Image.new('RGB',(N*C,N*((len(F)+C-1)//C)))
for i,f in enumerate(F):
    a=Image.open(f'{D}/{f}.png').convert('RGB');a=a.resize((N,N),Image.LANCZOS);a=ImageEnhance.Contrast(a).enhance(1.06)
    if f=='nori': a=Image.eval(a.crop((0,0,N,N)),lambda v:int(v*.62))
    m.paste(a,(i%C*N,i//C*N))
m.save(H+'/../../yonaki/ic.webp',quality=84,method=6)
open(H+'/../web/icon.js','w').write(f"""// blender/icons.py が 作る。手で 直さない
const L={F!r},C={C},R={(len(F)+C-1)//C};
export const ic=(k,c='')=>{{const i=L.indexOf(k);return i<0?`<i class="ic no ${{c}}"></i>`:`<i class="ic ${{c}}" style="background-position:${{i%C/(C-1)*100}}% ${{(i/C|0)/Math.max(1,R-1)*100}}%"></i>`}};
export const ICR=[C,R];
""")
print(len(F),os.path.getsize(H+'/../../yonaki/ic.webp')>>10,'KB')
