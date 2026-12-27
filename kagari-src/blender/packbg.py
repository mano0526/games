# python packbg.py 名前 … ：EXR → 筆で塗った絵 → kagari/bg/名前_{f,e,d}.webp（明るさは √(c/4) で入れる）
# 火と環境の 2枚は 同じ筆づかいで ならす（別々にすると 灯りを足した時に 筆の跡が 二重になる）
import OpenEXR,numpy as np,cv2,sys,os,shutil
O=os.environ['OUT'];Q=os.environ.get('Q','hi');D=os.environ.get('DST') or os.path.join(os.path.dirname(__file__),'../../kagari/bg');os.makedirs(D,exist_ok=True)
R=lambda n,k:OpenEXR.File(f'{O}/{n}_{k}_{Q}.exr').channels()['RGB'].pixels.astype(np.float32)
rng=np.random.default_rng(1)
def kuwa(L,ref,r,q=9):
    # 8方向の 扇のうち いちばん むらの無い方の色を とる＝筆の一ぬり
    y,x=np.mgrid[-r:r+1,-r:r+1].astype(np.float32);d=np.hypot(x,y);a=np.arctan2(y,x);n=[0]*len(L);W=0;g=ref.mean(2)
    for k in range(8):
        c=k*np.pi/4;da=np.abs((a-c+np.pi)%(2*np.pi)-np.pi);K=np.exp(-(d/(r*.62))**2)*np.clip(1.25-da/(np.pi/4),0,1)*(d<=r);K[r,r]=K.max();K/=K.sum()
        m=cv2.filter2D(g,-1,K);v=np.maximum(cv2.filter2D(g*g,-1,K)-m*m,0);w=1/(1e-3+np.sqrt(v))**q;w/=1e20 if q>8 else 1
        W=W+w
        for i,c_ in enumerate(L):n[i]=n[i]+cv2.filter2D(c_,-1,K)*w[:,:,None]
    return [c/W[:,:,None] for c in n]
def paint(f,e,dep):
    s=f.shape[1]/2560;E=lambda c:np.sqrt(np.clip(c,0,4)/4)
    F,V=E(f),E(e);T=np.clip(F*.9+V*1.1,0,1.4)
    F,V=kuwa([F,V],T,max(2,round(11*s)));T=np.clip(F*.9+V*1.1,0,1.4);F,V=kuwa([F,V],T,max(2,round(6*s)))
    # 色の段：明るさを ゆるく 段にする（面の 境目が 立つ）
    out=[]
    for c in(F,V):
        l=c.mean(2)+1e-4;n=9;z=l*n;fr=z-np.floor(z);st=(np.floor(z)+1/(1+np.exp(-(fr-.5)*11)))/n;out.append(c*(l+(st-l)*.62)[:,:,None]/l[:,:,None])
    F,V=out;T=np.clip(F*.9+V*1.1,0,1.4).mean(2)
    # 墨の線：奥行きの 段差と、石の つぎ目（まわりより 暗い細い所）
    b1=cv2.GaussianBlur(T,(0,0),2.0*s+.3);b2=cv2.GaussianBlur(T,(0,0),7.5*s);seam=np.clip((b2-b1)/(b2+.035)*3.4-.22,0,1)
    dz=1/(dep*40+.5);ed=np.abs(dz-cv2.GaussianBlur(dz,(0,0),3.2*s))/dz;ed=cv2.GaussianBlur(np.clip(ed*9-.12,0,1),(0,0),1.1*s+.2)
    k=(1-np.clip(seam*.62+ed*.75,0,.88))[:,:,None]
    # 筆の かすれ：よこに 長い むら
    h,w=T.shape;no=cv2.GaussianBlur(rng.random((h,w)).astype(np.float32),(0,0),sigmaX=26*s,sigmaY=3.2*s);no=(no-no.mean())/no.std()
    g=(1+no*.035)[:,:,None];return [np.clip(c*k*g,0,1) for c in(F,V)]
for n in sys.argv[1:]:
    f,e=R(n,'fire'),R(n,'env');d=R(n,'dep')[:,:,0];m0=(d<=0).astype(np.float32);d=np.where(d<=0,1,d)
    if n[:2]=='a3':  # 空だけ 夜へ：上ほど 深い藍、雲は 元の濃淡を 使い、星を まく（焼いた空は 昼に見えた）
        h,w=e.shape[:2];M=cv2.resize(m0,(w,h));lu=e.mean(2);b=cv2.GaussianBlur(lu*M,(0,0),60)/(cv2.GaussianBlur(M,(0,0),60)+1e-3);cl=np.clip(lu/(b+1e-3)-1,-.5,.8);y=np.linspace(0,1,h)[:,None]
        sky=np.stack([.0075+.030*y**1.6,.0100+.034*y**1.6,.034+.075*y**1.4],2)*np.ones((h,w,1));sky=sky*(.55+np.clip(cl,-.25,.5)*2.4+.45*cv2.GaussianBlur(np.clip(cl,0,.5),(0,0),14))[:,:,None]
        st=np.zeros((h,w),np.float32)
        for _ in range(420):
            q=rng.random(4);X,Y=int(q[0]*w),int(q[1]**1.3*h*.52);cv2.circle(st,(X,Y),1+int(q[2]>.86)+int(q[2]>.97),float(.10+.5*q[3]**3),-1,cv2.LINE_AA)
        STAR=st*M;e=(e*(1-M[:,:,None])+sky*M[:,:,None]).astype(np.float32);f=f*(1-M[:,:,None]*.6)
    else:STAR=None
    F,V=paint(f,e,cv2.resize(d,(f.shape[1],f.shape[0])))
    if STAR is not None:V=np.clip(V+(STAR[:,:,None]*np.array([.62,.72,1.0],np.float32)*.6),0,1)
    if os.environ.get('PV'):
        c=(F**2*4*1.0+V**2*4*2.2);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);cv2.imwrite(os.environ['PV'],(np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8)[:,:,::-1]);continue
    for c,t in((F,'f'),(V,'e')):c=c*255+rng.random(c.shape)-.5;cv2.imwrite(f'{D}/{n}_{t}.webp',np.clip(c,0,255).round().astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,93])
    if STAR is not None:d=np.where(m0>0,.36,d)  # 空に 霧を かけすぎない
    d=cv2.resize(d,(1280,720),interpolation=cv2.INTER_AREA);d=cv2.GaussianBlur(cv2.erode(d.astype(np.float32),np.ones((3,3))),(0,0),2.2);cv2.imwrite(f'{D}/{n}_d.webp',np.repeat((np.clip(d,0,1)*255).round().astype(np.uint8)[:,:,None],3,2),[cv2.IMWRITE_WEBP_QUALITY,95]);shutil.copy(f'{O}/{n}.json',f'{D}/{n}.json')
    print(n,[os.path.getsize(f'{D}/{n}_{t}.webp')//1024 for t in'fed'])
