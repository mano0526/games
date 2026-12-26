"""まわりの光（全周の絵）を three.js の向きに回す： python3 env.py 入力.hdr 出力.hdr"""
import sys,bpy,numpy as np
i=bpy.data.images.load(sys.argv[1]);w,h=i.size;a=np.array(i.pixels[:],'f4').reshape(h,w,4);a[...,:3]=np.minimum(a[...,:3],60);print(w,h,a[...,:3].mean((0,1)),a[...,:3].max())
o=bpy.data.images.new('o',w,h,float_buffer=True);o.pixels=np.roll(a,-w//4,1).ravel().tolist();o.filepath_raw=sys.argv[2];o.file_format='HDR';o.save()
