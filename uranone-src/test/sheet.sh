# 絵を ならべる：sheet.sh 置き場 出力 列 [1まいの はば]
cd $1 && python3 - "$2" "$3" "${4:-640}" <<'P'
from PIL import Image
import glob,sys
f=sorted(glob.glob('*.png'));W=int(sys.argv[2]);w=int(sys.argv[3]);h=w*9//16;im=Image.new('RGB',(w*W,h*((len(f)+W-1)//W)))
for i,n in enumerate(f): im.paste(Image.open(n).convert('RGB').resize((w,h),1),(i%W*w,i//W*h))
im.save(sys.argv[1])
P
