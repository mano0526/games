# Poly Haven（CC0）の本物の写し取り素材から、納屋の絵を組む。使い方: PH=素材フォルダ HARI_OUT=出力 python tex_ph.py
#   板 = 板8枚を1枚ずつ切り出して ならべた絵（barn.py の box が 板ごとに1枚えらぶ）／はり = rough_wood を ずらして重ねて くり返しを消した絵
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
from PIL import Image; Image.MAX_IMAGE_PIXELS=None
import cv2
PH=os.environ['PH']; N=4096
def rd(n,k,g=False): a=np.asarray(Image.open(f'{PH}/{n}_{k}.jpg').convert('L' if g else 'RGB'),np.float32)/255; return a
def rs(a,w,h): return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA if w<a.shape[1] else cv2.INTER_CUBIC)
def tone(c,mean,sat=1.,con=1.):
    """平均の色を そろえる（光の強さの空間で）"""
    l=lin(np.clip(c,0,1)); m=l.reshape(-1,3).mean(0); t=lin(np.array(mean)/255.); l=l/m; g=l.mean(-1,keepdims=True); l=np.clip(g+(l-g)*sat,0,None)**con; return srgb(np.clip(l/l.reshape(-1,3).mean(0)*t,0,1))
def put(n,c=None,nm=None,r=None):
    for k,a,q in(('c',c,92),('n',nm,92),('r',r,86)):
        if a is not None:
            a=np.clip(a,0,1); Image.fromarray((a*255+.5).astype(np.uint8)).save(f'{OUT}/{n}_{k}.png',compress_level=1)
    print(n,flush=True)
def seams(n,k):
    d=rd(n,'disp',True).mean(0); d=d-cv2.GaussianBlur(d[None],(0,0),60,borderType=cv2.BORDER_WRAP if False else cv2.BORDER_REFLECT)[0]; W=len(d); o=np.argsort(d); s=[]
    for i in o:
        if all(min(abs(i-j),W-abs(i-j))>W/k*.6 for j in s): s.append(int(i))
        if len(s)==k: break
    return sorted(s)
# ---- 板
C=np.zeros((N,N,3),np.float32); NM=np.zeros_like(C); R=np.zeros((N,N),np.float32); w=N//8; q=0
TN=[(122,104,86),(104,88,72),(134,117,99),(112,95,77),(128,118,106),(108,98,87),(140,126,110),(118,103,88)]
for n,k in(('weathered_planks',9),('old_planks_02',7)):
    s=seams(n,k); c,nm,r=rd(n,'diff'),rd(n,'nor_gl'),rd(n,'rough',True); iv=[(a,b) for a,b in zip(s[:-1],s[1:])]; iv.sort(key=lambda t:-(t[1]-t[0])); iv=iv[:4]; print(n,s)
    for a,b in iv:
        e=int((b-a)*.055)+6; a+=e;b-=e; X=slice(q*w,(q+1)*w); C[:,X]=tone(rs(c[:,a:b],w,N),TN[q],1.05,1.12); NM[:,X]=rs(nm[:,a:b],w,N); R[:,X]=rs(r[:,a:b],w,N); q+=1
put('plank',C,NM,np.clip(R*1.05+.08,0,1))
# ---- はり：横1.0m × 縦2.0m。元の絵（0.5m）を 段ごとに ずらし、かたさの ちがいで まぜる
c,nm,r,d=rd('rough_wood','diff'),rd('rough_wood','nor_gl'),rd('rough_wood','rough',True),rd('rough_wood','disp',True); w2,h2=N//2,N//4
c,nm=rs(c,w2,h2),rs(nm,w2,h2); r,d=rs(r,w2,h2),rs(d,w2,h2); f=lambda a:np.tile(a,(4,2)+(1,)*(a.ndim-2))
def mixv(a,o1,o2):
    A=f(a); return np.roll(np.roll(A,o1[0],1),o1[1],0),np.roll(np.roll(A,o2[0],1),o2[1],0)
y,x=np.mgrid[0:N,0:N].astype(np.float32)/N; g=np.clip(fnoise(N,2.4,1.5,2.5,31)*.5+.5,0,1).astype(np.float32); da,db=mixv(d,(0,0),(733,417)); m=np.clip((g-.5)*3+(db-da)*2.2+.5,0,1); m=cv2.GaussianBlur(m,(0,0),3)[...,None]
a,b=mixv(c,(0,0),(733,417)); C=a*(1-m)+b*m; a,b=mixv(nm,(0,0),(733,417)); NM=a*(1-m)+b*m; a,b=mixv(r,(0,0),(733,417)); R=a*(1-m[...,0])+b*m[...,0]
v=fnoise(N,2.6,2,3,33).astype(np.float32); C=tone(C,(92,78,64),1.1,1.05)*(1+.07*v[...,None]); put('beam',C,NM,np.clip(R*1.05+.05,0,1))
# ---- 石・さび・布
def simple(o,n,mean,sat,con,sz,rough=1.):
    put(o,tone(rs(rd(n,'diff'),sz,sz),mean,sat,con),rs(rd(n,'nor_gl'),sz,sz),np.clip(rs(rd(n,'rough',True),sz,sz)*rough,0,1))
simple('stone','rock_surface',(128,120,108),.9,1.25,2048); simple('sack','hessian_230',(150,124,88),1.,1.15,2048); simple('linen','rough_linen',(190,190,190),0,1.2,2048); simple('wool','poly_wool_herringbone',(180,180,180),0,1.3,2048); simple('denim','denim_fabric_04',(185,185,185),.0,1.2,2048)
c=tone(rs(rd('rusty_metal_04','diff'),2048,2048),(96,74,60),.75,1.); sat=np.ptp(c,-1); mt=np.clip((.16-sat)/.10,0,1)*.8; R=rs(rd('rusty_metal_04','rough',True),2048,2048); put('metal',c,rs(rd('rusty_metal_04','nor_gl'),2048,2048)); Image.fromarray((np.stack([np.zeros_like(R),np.clip(R*.9+.1,0,1),mt],-1)*255).astype(np.uint8)).save(f'{OUT}/metal_rm.png')
# ---- 土：踏みかためた土 ＋ 小石まじり。上に scan.py の本物の藁（形から撮った物）を のせる
A=rs(rd('dirt_floor','diff'),N,N); B=rs(rd('brown_mud_dry','diff'),N,N); da=rs(rd('dirt_floor','disp',True),N,N); db=rs(rd('brown_mud_dry','disp',True),N,N); g=fnoise(N,2.6,3,3,51).astype(np.float32); m=np.clip(g*1.1+(db-.5)*2.4+.1,0,1); m=cv2.GaussianBlur(m,(0,0),1.5)[...,None]
C=tone(A,(108,86,66),.8,1.35)*(1-m)+tone(B,(100,78,58),.85,1.15)*m; NM=rs(rd('dirt_floor','nor_gl'),N,N)*(1-m)+rs(rd('brown_mud_dry','nor_gl'),N,N)*m; NM=(NM-.5)*np.array([1.,1.,1.],np.float32)+.5
sc=os.environ.get('SCAN'); 
if sc:
    a=np.asarray(Image.open(f'{sc}/floor_c.png').convert('RGB'),np.float32)/255; n0=np.asarray(Image.open(f'{sc}/floor_n.png').convert('RGB'),np.float32)/255; a,n0=rs(a,N,N),rs(n0,N,N); lu=a.mean(-1); yel=a[...,0]-a[...,2]; k=np.clip((lu-cv2.GaussianBlur(lu,(0,0),24)-.05)/.07,0,1)*np.clip((yel-.10)/.08,0,1); sh=cv2.GaussianBlur(np.roll(k,(5,-4),(0,1)),(0,0),4)
    C=C*(1-.55*np.clip(sh*1.4,0,1))[...,None]; k=k[...,None]; C=C*(1-k)+a*k; NM=NM*(1-k)+n0*k
put('floor',C,NM); print('OK')
