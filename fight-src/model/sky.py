"""空の写真（Poly Haven「Venice Sunset」CC0）を 夕やけの色に寄せて ../assets/sky.hdr へ。 python3 sky.py 元の.hdr"""
import numpy as np,sys
def read(f):
    b=open(f,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);_,h,_,w=b[i:j].split();h,w=int(h),int(w);p=j+1;o=np.zeros((h,w,4),np.uint8);B=np.frombuffer(b,np.uint8)
    for y in range(h):
        p+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(B[p]);p+=1
                if n>128:o[y,x:x+n-128,c]=B[p];p+=1;x+=n-128
                else:o[y,x:x+n,c]=B[p:p+n];p+=n;x+=n
    return o[...,:3]*np.exp2(o[...,3:].astype(float)-136)
def rle(r):
    o=bytearray();i=0;n=len(r);r=r.tolist()
    while i<n:
        j=i
        while j<n and j-i<127 and r[j]==r[i]:j+=1
        if j-i>=4:o+=bytes((128+j-i,r[i]));i=j;continue
        k=i
        while k<n and k-i<128 and not(k+3<n and r[k]==r[k+1]==r[k+2]==r[k+3]):k+=1
        o.append(k-i);o+=bytes(r[i:k]);i=k
    return bytes(o)
a=read(sys.argv[1]);H,W,_=a.shape;el=(.5-(np.arange(H)+.5)/H)*180;e=el[:,None,None];L=(a@[.21,.72,.07])[...,None];a=np.maximum(L+(a-L)*1.35,0)
hz=np.exp(-((e-2)/17)**2);up=1/(1+np.exp(-(e-26)/9));tint=np.array([1.3,.80,.47])*hz+np.array([.52,.60,.92])*up+np.array([1.,.78,.70])*np.clip(1-hz-up,0,1);tint/=np.maximum(hz+up+np.clip(1-hz-up,0,1),1e-6);a*=np.where(e>-1,tint,np.array([1.05,.88,.76]))
m=a.max(-1);ex=np.where(m>1e-30,np.ceil(np.log2(np.maximum(m,1e-30))),-128);q=np.clip(a/np.exp2(ex)[...,None]*256,0,255).astype('u1');E=np.where(m>1e-30,ex+128,0).astype('u1');q[...,:3]&=0xFE  # すこし丸めて 小さくする
b=b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n'+f'-Y {H} +X {W}\n'.encode()
for y in range(H):b+=bytes((2,2,W>>8,W&255))+b''.join(rle(c) for c in(q[y,:,0],q[y,:,1],q[y,:,2],E[y]))
open('../assets/sky.hdr','wb').write(b);print(len(b)//1024,'KB')
