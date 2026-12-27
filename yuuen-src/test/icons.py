# icons.js の 2枚（ある・ない）の 差から 切りぬく： python icons.py 出力先 yuuen
import sys,glob,os,cv2,numpy as np
o,y=sys.argv[1:3]
for f in sorted(glob.glob(o+'/*_1.png')):
    n=os.path.basename(f)[:-6];a=cv2.imread(f.replace('_1.png','_0.png')).astype('f4');b=cv2.imread(f).astype('f4');d=np.abs(a-b).max(2);m=(d>14).astype('u1');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)));c,L,st,_=cv2.connectedComponentsWithStats(m);k=np.zeros_like(m)
    for i in range(1,c):
        if st[i,4]>60: k[L==i]=1
    h,_=cv2.findContours(k,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);inv=1-k;c,L,st,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,c):
        if st[i,4]<(3000 if n.startswith('f_') else 120): k[L==i]=1
    # ふちの 黒い 残り：外から つながった 黒は のぞく
    dk=((a.max(2)<30)|(k==0)).astype('u1');ff=np.pad(dk,1,constant_values=1);z=np.zeros((ff.shape[0]+2,ff.shape[1]+2),'u1');cv2.floodFill(ff,z,(0,0),2);k[ff[1:-1,1:-1]==2]=0;k=cv2.erode(k,np.ones((3,3),'u1'))
    A=cv2.GaussianBlur(k.astype('f4'),(0,0),.8);A=np.clip((A-.35)/.5,0,1);im=np.dstack([a,A*255])
    if n.startswith('f_'): im=im[30:390,30:390];p=f'{y}/p/{n[2:]}.webp';s=192
    else:
        ys,xs=np.where(k);cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;r=max(np.ptp(xs),np.ptp(ys))/2+8;M=np.float32([[160/(2*r),0,80-cx*160/(2*r)],[0,160/(2*r),80-cy*160/(2*r)]]);im=cv2.warpAffine(im,M,(160,160),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT);p=f'{y}/i/{n}.webp';s=160
    cv2.imwrite(p,cv2.resize(im,(s,s),interpolation=3).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,88])
