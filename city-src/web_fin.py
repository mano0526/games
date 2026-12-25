"""焼き付けた光と空を画像にする： python web_fin.py"""
import numpy as np,os,math
from PIL import Image
from paths import *
from scipy.ndimage import gaussian_filter
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-web/data/')
a=np.load(OUT+'web_ground.npy')[::-1]; a=np.stack([gaussian_filter(np.minimum(a[...,i],6),1.1) for i in range(3)],-1); Image.fromarray((np.sqrt(np.clip(a/4,0,1))*255).round().astype('u1')).save(O+'light.jpg',quality=92)
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import bpy
im=bpy.data.images.load(GEN+'sky.hdr'); w,h=im.size; p=np.empty(w*h*4,'f4'); im.pixels.foreach_get(p); p=p.reshape(h,w,4)[...,:3]
W,H=2048,512; az=(np.arange(W)+.5)/W*2*math.pi-math.pi; el=(np.arange(H)[::-1]+.5)/H*math.pi/2; A,E=np.meshgrid(az,el); r=-math.pi/2-.10; A2=A+r; x,y,z=np.cos(E)*np.cos(A2),np.cos(E)*np.sin(A2),np.sin(E)
u=np.arctan2(y,-x)/(2*math.pi)+.5; v=np.arctan2(z,np.hypot(x,y))/math.pi+.5; s=p[np.clip((v*h).astype(int),0,h-1),(u*w).astype(int)%w]*np.array([1.1,.95,.95])*.55; print('空',s.mean(),s.max(),np.percentile(s,[5,50,95,99.5])); Image.fromarray((np.sqrt(np.clip(s/4,0,1))*255).round().astype('u1')).save(O+'sky.jpg',quality=92)
