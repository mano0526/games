# 盤面の絵を ゲーム用に つめる： python3 pack.py 盤面 大きさ(lo|mid|hi) 出力先(party/b/盤面)
#  t.webp 地面 ／ p.webp 物（128点の ますに 切って ならべた） ／ *2.webp 半分 ／ g.bin.gz 高さと ますの 表
import sys,os,json,gzip,struct,numpy as np
from PIL import Image
from scipy import ndimage as ND
from comp import rd,tone
Image.MAX_IMAGE_PIXELS=None
S=os.environ['S'];b,q,out=sys.argv[1:4];os.makedirs(out,exist_ok=True);src=f'{S}/w/{b}_{q}';EL=np.radians(50);SE,CE=np.sin(EL),np.cos(EL);X0,X1,V0,V1=-18.,110.,-52.,18.
def world(z,h,w):  # 奥行き→高さ（1=20点）
    sv=V1-(np.arange(h)+.5)/h*(V1-V0);dep=z-200;return sv[:,None]*CE-dep*SE
def expo(c):return np.clip(tone(np.maximum(c,0)*.95),0,1)**.84  # かげを 少し 持ち上げる
T=rd(src+'_T.exr');h,w=T['z'].shape;col=expo(T['rgba'][...,:3]);a=T['rgba'][...,3:];Zt=world(np.minimum(T['z'],400),h,w);Zt=np.where(a[...,0]>.5,Zt,-3)
img=(np.clip(col,0,1)*255+.5).astype('uint8');I=Image.fromarray(img);QL=88 if q=='hi' else 90
I.save(f'{out}/t.webp',quality=QL,method=5);I.resize((w//2,h//2),Image.LANCZOS).save(f'{out}/t2.webp',quality=88,method=5)
GW=512;GH=int(round(GW*h/w));  # 地面の あみ
def cells(A,gw,gh,f):
    r=np.zeros((gh+1,gw+1),np.float32);ys=np.linspace(0,h,gh+1);xs=np.linspace(0,w,gw+1);d=max(1,w/gw/2)
    for j in range(gh+1):
        y0,y1=int(max(0,ys[j]-d)),int(min(h,ys[j]+d+1))
        for i in range(gw+1):x0,x1=int(max(0,xs[i]-d)),int(min(w,xs[i]+d+1));r[j,i]=f(A[y0:y1,x0:x1])
    return r
gt=cells(Zt,GW,GH,np.median)
bin_=[];M=dict(pw=w,ph=h,gw=GW,gh=GH,X0=X0,X1=X1,V0=V0,V1=V1,parts=[]);
def put(a):o=sum(len(x) for x in bin_);y=a.tobytes();y+=b'\0'*(-len(y)%4);bin_.append(y);return o
def q16(z):return np.clip((z+10)/60*65535,0,65535).astype('uint16')
M['t']=put(q16(gt))
# 物：ますに 切って つめる
TS=dict(hi=128,hq=96,mid=64,lo=32)[q];G=2 if q!='lo' else 1;C=16  # 1ます＝16×16の あみ
tiles=[];PW=w//TS;PH_=-(-h//TS)
for li,l in enumerate(('P0','P1','P2','P3')):
    if not os.path.exists(f'{src}_{l}.exr'):continue
    p=rd(f'{src}_{l}.exr');al=p['rgba'][...,3];c=p['rgba'][...,:3]/np.maximum(al,1e-4)[...,None];sol=al>.35;Z=world(np.minimum(p['z'],400),h,w)
    ix=ND.distance_transform_edt(~sol,return_distances=False,return_indices=True);c=np.where(sol[...,None],c,c[ix[0],ix[1]])
    # 奥行き：ふちの点は うしろの物の値が まざる（輪かくが 横に さける）ので、1〜3点 内がわの値で うめる
    e_=dict(hi=3,hq=3,mid=2,lo=1)[q];er=ND.binary_erosion(al>.97,iterations=e_);zs_=er|(sol&~ND.binary_dilation(er,iterations=e_*2+1));iz=ND.distance_transform_edt(~zs_,return_distances=False,return_indices=True);Z=Z[iz[0],iz[1]];c=expo(c);im=np.dstack([np.clip(c,0,1),np.clip(al,0,1)]);im=(im*255+.5).astype('uint8');im=np.pad(im,((G,TS+G),(G,TS+G),(0,0)),mode='edge');Zp=np.pad(Z,((0,TS+1),(0,TS+1)),mode='edge');Zp=ND.median_filter(Zp,5 if q!='lo' else 3)
    for j in range(PH_):
        for i in range(PW):
            y,x=j*TS,i*TS
            if al[y:y+TS,x:x+TS].max()<.02:continue
            tiles.append((li,i,j,im[y:y+TS+2*G,x:x+TS+2*G],Zp[y:y+TS+1:TS//C,x:x+TS+1:TS//C]))
n=len(tiles);P=TS+2*G;cols=int(np.ceil(np.sqrt(n)));cols=min(cols,(8192 if q in('hi','hq') else 4096)//P);rows=-(-n//cols);AT=np.zeros((rows*P,cols*P,4),'uint8');tb=np.zeros((n,4),'uint16');zs=np.zeros((n,C+1,C+1),'uint16')
for k,(li,i,j,im,z) in enumerate(tiles):AT[k//cols*P:k//cols*P+P,k%cols*P:k%cols*P+P]=im;tb[k]=(i,j,li,k);zs[k]=q16(z)
A=Image.fromarray(AT);A.save(f'{out}/p.webp',quality=QL,method=5,alpha_quality=90);A.resize((A.width//2,A.height//2),Image.BOX).save(f'{out}/p2.webp',quality=88,method=5,alpha_quality=90)
M.update(ts=TS,g=G,c=C,aw=A.width,ah=A.height,cols=cols,n=n,tb=put(tb),zs=put(zs));M.update(json.load(open(f'{S}/w/{b}_h.json')))
j=json.dumps(M,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(f'{out}/g.bin.gz','wb').write(gzip.compress(struct.pack('<I',len(j))+j+b''.join(bin_),9))
print(b,q,'ます',n,A.size,{f:os.path.getsize(f'{out}/{f}')//1024 for f in sorted(os.listdir(out))})
