from PIL import Image
import numpy as np
P=np.array([[.152,1.053,-.205],[.115,.786,.099],[-.004,-.048,1.052]]) # 1型色覚の近似（線形RGB）
o=Image.new('RGB',(1440,820))
for r in(0,1):
    a=np.asarray(Image.open(f'cv{r}.png').convert('RGB').crop((240,60,720,470)))/255.;l=a**2.2
    for i,x in enumerate([l,np.clip(l@P.T,0,1),np.repeat((l@[.2126,.7152,.0722])[...,None],3,2)]):o.paste(Image.fromarray((np.clip(x,0,1)**(1/2.2)*255).astype('uint8')),(i*480,r*410))
o.save('s20.png')
