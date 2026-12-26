import sys;from PIL import Image
o=Image.new('RGB',(288*7,144))
for i in range(7):q=Image.open(f'{sys.argv[1]}/st_{i}.png').convert('RGB').crop((40,40,1240,640)).resize((288,144),Image.LANCZOS);o.paste(q,(288*i,0))
o.save(sys.argv[2]+'/st.webp',quality=80,method=6)
