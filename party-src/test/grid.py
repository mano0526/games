import sys;from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);I=[Image.open(x).convert('RGB') for x in f];w=int(1900/c);I=[i.resize((w,int(i.height*w/i.width)),Image.LANCZOS) for i in I];h=I[0].height;r=-(-len(I)//c);A=Image.new('RGB',(w*c,h*r))
for k,i in enumerate(I):A.paste(i,(k%c*w,k//c*h))
A.save(o)
