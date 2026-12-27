# 歩く 主人公（gpt/w/名.png 192×240）と 会話の 顔（gpt/k/名_face.png 256×256）→ ../uranone/r/walk.png・kao.png
#  walk：1人 4こま（立つ・左足・右足・まばたき）×3段（前・右・後ろ）、64×80の ます。人の 順は W
#  kao：よこ 16表情、1人 3段（ふつう・口を かえた・まばたき）、64×64の ます。人の 順は K
#  口と 目は 16表情どうしで 組みかえるだけ（描き足さない）
import os
from PIL import Image
import numpy as np
D=os.path.dirname(os.path.abspath(__file__));O=D+'/../../uranone/r/'
def rd(p):
    a=np.array(Image.open(p).convert('RGBA'));m=(a[...,0]>240)&(a[...,1]<20)&(a[...,2]>240);a[m]=0;return a
W=['naru','naru2','hibiki','hibiki2','shizu'];K=['naru','hibiki','shizu']
# まばたき：目の 四角（たて36〜39）を 肌で ぬり、下に 線を 1本。[前の 目の 左はし2つ, 右向きの 目の 左はし]（はば3）
EYE={'naru':[(27,34),(37,)],'hibiki':[(26,35),(36,)],'shizu':[(27,34),(38,)]};SK={'naru':(252,199,154,255),'hibiki':(252,199,150,255),'shizu':(253,209,175,255)};INK=(14,7,51,255)
out=np.zeros((240*5,256,4),np.uint8)
for i,n in enumerate(W):
    a=rd(f'{D}/w/{n}.png');out[i*240:i*240+240,:192]=a;k=n.rstrip('2')
    for r in range(3):
        c=a[r*80:r*80+80,:64].copy()
        for x in EYE[k][r] if r<2 else []:c[36:40,x:x+3]=SK[k];c[38,x:x+3]=INK
        out[i*240+r*80:i*240+r*80+80,192:256]=c
Image.fromarray(out).save(O+'walk.png',optimize=True)
MX={'naru':(34,44),'hibiki':(39,49),'shizu':(31,41)};EX={'naru':(31,48),'hibiki':(36,53),'shizu':(28,45)}
kao=np.zeros((64*9,1024,4),np.uint8)
for i,n in enumerate(K):
    a=rd(f'{D}/k/{n}_face.png');C=[a[j//4*64:j//4*64+64,j%4*64:j%4*64+64] for j in range(16)]
    for j in range(16):
        t=C[j].copy();m={1:2 if n=='hibiki' else 6,2:1,3:1 if n=='hibiki' else 6,5:None,6:12,7:12,11:12 if n=='hibiki' else 6}.get(j,6)
        if m is not None:x0,x1=MX[n];y=48 if j==10 else 47;t[y:53,x0:x1]=C[m][y:53,x0:x1]
        b=C[j].copy()
        if j in(0,4,12,14,15):x0,x1=EX[n];b[39:46,x0:x1]=C[13][39:46,x0:x1]
        for r,q in enumerate((C[j],t,b)):kao[(i*3+r)*64:(i*3+r)*64+64,j*64:j*64+64]=q
Image.fromarray(kao).save(O+'kao.png',optimize=True)
