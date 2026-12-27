# ルカの 服：素材の 絵に 入っている ロゴを 消し、夜の店に 合う 色に 染めなおす。背中は 自分で えがいた 月と レコード。 python3 luka.py 元の絵 出力
import sys,numpy as np,cv2;from PIL import Image,ImageDraw,ImageFilter
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((1024,1024))).astype(np.float32)/255;h=int(1024*.418);R=np.random.default_rng(3)
g=a[:h].mean(2);sat=a[:h].max(2)-a[:h].min(2);bad=((sat>.05)|(g<.70)).astype(np.uint8);bad=cv2.dilate(bad,np.ones((9,9)));L=cv2.inpaint((g*255).astype(np.uint8),bad,7,cv2.INPAINT_TELEA).astype(np.float32)/255
L=L/np.median(L);L=1+(L-1)*2.2
n=cv2.GaussianBlur(R.random((h,1024)).astype(np.float32),(0,0),14);n=(n-n.mean())/n.std();f=R.random((h,1024)).astype(np.float32)-.5;rib=np.sin(np.arange(1024)*np.pi*2/3.)[None]*.02
tee=np.array([.19,.175,.19],np.float32)*(L*(1+n*.045+f*.10+rib))[...,None]
S=4
def motif(d):
    im=Image.new('L',(d*S,d*S),0);q=ImageDraw.Draw(im);c=d*S/2;r=c*.96
    for i,k in enumerate(np.linspace(1,.46,11)):q.ellipse([c-r*k,c-r*k,c+r*k,c+r*k],outline=255 if i%5==0 else 150,width=max(2,int(S*(.9 if i%5 else 1.5)*d/130)))
    q.ellipse([c-r*.40,c-r*.40,c+r*.40,c+r*.40],fill=255);q.ellipse([c-r*.40+r*.17,c-r*.42,c+r*.40+r*.17,c+r*.38],fill=0);return np.asarray(im.resize((d,int(d*.82)),Image.LANCZOS)).astype(np.float32)/255 # 背中は 縦に のびるので つぶしておく
for x,y,d in((546,172,150),(248,142,40)):
    m=motif(d);e=len(m);w=(R.random((e,d))**.35*.8+.2);w=cv2.GaussianBlur(w.astype(np.float32),(0,0),.6);x0,y0=x-d//2,y-e//2;v=(m*w*.8)[...,None];tee[y0:y0+e,x0:x0+d]=tee[y0:y0+e,x0:x0+d]*(1-v)+np.array([.80,.66,.42])*v
j=a[h:].copy();l=j.mean(2,keepdims=True);j=(j*.55+l*.45)*np.array([.50,.52,.60]);j[-60:,840:]=j[-60:,700:884].mean((0,1))
o=np.concatenate([tee,j]).clip(0,1);Image.fromarray((o*255).astype(np.uint8)).save(sys.argv[2],quality=90,method=6)
