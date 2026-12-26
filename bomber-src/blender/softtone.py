# こわせるブロックの 絵の 色を ととのえる（焼き直さない）。 python softtone.py 元.webp 先.webp 彩度 明るさ r,g,b
import sys,numpy as np
from PIL import Image
i,o,s,v,t=sys.argv[1:];a=np.asarray(Image.open(i).convert('RGB'),np.float32)/255;a=a**2.2;l=(a*[.3,.6,.1]).sum(-1,keepdims=True);a=np.clip((l+(a-l)*float(s))*float(v)*np.array([float(q) for q in t.split(',')]),0,1)**(1/2.2);Image.fromarray((a*255+.5).astype(np.uint8)).save(o,quality=88)
