import sys, numpy as np
from PIL import Image, ImageFilter
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size; a=np.asarray(im,'f4')/255
def blur(x,r):
    i=Image.fromarray((np.clip(x,0,1)*255).astype('u1')).resize((W//4,H//4),3).filter(ImageFilter.GaussianBlur(r/4)).resize((W,H),3); return np.asarray(i,'f4')/255
hi=np.clip((a.max(2,keepdims=True)-.78)/.22,0,1)*a
g=blur(hi,14)*.16+blur(hi,70)*.16
a=1-(1-a)*(1-g*np.array([1.,.88,.76],'f4'))
a=np.clip(a,0,1); s=a*a*(3-2*a); a=a*.72+s*.28
l=(a@np.array([.2126,.7152,.0722],'f4'))[...,None]
a=l+(a-l)*1.10
a+= (l-.5)*np.array([.035,.006,-.035],'f4')
y,x=np.mgrid[0:H,0:W]; r=((x/W-.5)**2+((y/H-.5)*.8)**2)[...,None]; a*=1-.75*r*np.clip(r*2.2,0,1)
n=np.random.default_rng(1).normal(0,1,(H,W,1)).astype('f4'); a+=n*.009*(1-l*.6)
Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(sys.argv[2])
