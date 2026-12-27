# leaf.py の あとに 1回：花の ふさ（0,1）に まざる 濃い 緑の 葉を、桜の 若葉の 淡い 赤茶に（遠くで 緑の 水玉に 見えるため）。使い方：python3 bud.py 絵…
import sys,cv2,numpy as np
for p in sys.argv[1:]:
    a=cv2.imread(p,-1);c=a[:512,:1024,:3].astype('f4')/255;g=np.clip((c[...,1]-c[...,2])*9,0,1);g=np.maximum(g,((c.max(2)<.45)*1.));g=cv2.GaussianBlur(g,(0,0),1.2)[...,None]
    l=c.max(2,keepdims=True);n=np.clip(.50+l*.62,0,1)*np.array([.68,.70,.90],'f4');a[:512,:1024,:3]=np.clip((c*(1-g)+n*g)*255,0,255).astype('u1');cv2.imwrite(p,a,[cv2.IMWRITE_WEBP_QUALITY,90])
