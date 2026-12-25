# 実在の標高（Terrain Tiles）と 衛星写真（Sentinel-2）を 正方形の場面に 切り出す
import numpy as np,rasterio,sys,io,urllib.request,concurrent.futures as F
from rasterio.warp import reproject,Resampling,transform
from rasterio.transform import from_origin,Affine
from PIL import Image
name,lat,lon,size,N,z,img=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4])*1000,int(sys.argv[5]),int(sys.argv[6]),sys.argv[7:]
n=img[0].split('_')[1];zone=int(n[:-3]);b,s=n[-3],n[-2:]
crs=f"EPSG:326{zone:02d}"
(cx,),(cy,)=transform("EPSG:4326",crs,[lon],[lat])
T=from_origin(cx-size/2,cy+size/2,size/N,size/N)
import os
R=6378137*np.pi
def merc(la,lo): return lo/180*R, np.log(np.tan((90+la)*np.pi/360))*6378137
xs,ys=transform(crs,"EPSG:4326",[cx-size/2,cx+size/2]*2,[cy-size/2]*2+[cy+size/2]*2)
m=[merc(a,o) for a,o in zip(ys,xs)];ts=2*R/2**z
x0,x1=[int((f(p[0] for p in m)+R)//ts) for f in(min,max)];y0,y1=[int((R-f(p[1] for p in m))//ts) for f in(max,min)]
M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
def get(a):
    x,y=a
    d=urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",timeout=60).read()
    p=np.asarray(Image.open(io.BytesIO(d)).convert('RGB')).astype(np.float32);M[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=p[...,0]*256+p[...,1]+p[...,2]/256-32768
with F.ThreadPoolExecutor(16) as ex: list(ex.map(get,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]))
H=np.zeros((N,N),np.float32)
reproject(M,H,src_transform=Affine(ts/256,0,x0*ts-R,0,-ts/256,R-y0*ts),src_crs="EPSG:3857",dst_transform=T,dst_crs=crs,resampling=Resampling.cubic)
np.save(f"geo/{name}_h.npy",H);print(name,'h',H.min(),H.max(),'m/px',size/N)
C=np.zeros((3,N,N),np.uint8)
for im in img:
  try:
    n=im.split('_')[1];y,mo=im.split('_')[2][:4],int(im.split('_')[2][4:6])
    u=f"/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{n[:-3]}/{n[-3]}/{n[-2:]}/{y}/{mo}/{im}/TCI.tif"
    with rasterio.open(u) as d:
        w=rasterio.windows.from_bounds(*rasterio.warp.transform_bounds(crs,d.crs,cx-size/2,cy-size/2,cx+size/2,cy+size/2),d.transform).round_offsets().round_lengths()
        w=w.intersection(rasterio.windows.Window(0,0,d.width,d.height));A=d.read(window=w);o=np.zeros_like(C)
        for i in range(3): reproject(A[i],o[i],src_transform=d.window_transform(w),src_crs=d.crs,dst_transform=T,dst_crs=crs,resampling=Resampling.cubic)
        C=np.where(C.max(0)==0,o,C)
  except Exception as e: print(im,'!',str(e)[:80])
Image.fromarray(C.transpose(1,2,0)).save(f"geo/{name}_c.png");print(name,'c',C.mean((1,2)),(C.max(0)==0).mean())
g=np.gradient(H,size/N);sh=np.clip((1+(g[1]*.6-g[0]*.6))/np.sqrt(1+g[0]**2+g[1]**2)/1.4,0,1)
a=Image.fromarray(C.transpose(1,2,0)).resize((900,900));bb=Image.fromarray((sh*255).astype(np.uint8)).convert('RGB').resize((900,900));o=Image.new('RGB',(1800,900));o.paste(a);o.paste(bb,(900,0));o.save(f"shots/geo_{name}.jpg")
