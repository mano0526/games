import sys
from PIL import Image
n=int(sys.argv[1]);p=sys.argv[2] if len(sys.argv)>2 else 'sq';c=3;w,h=640,360
s=Image.new('RGB',(c*w,(n+c-1)//c*h))
for i in range(n): s.paste(Image.open(f'{p}{i}.png').convert('RGB').resize((w,h)),((i%c)*w,i//c*h))
s.save('s20.png')
