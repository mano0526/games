# 肌の絵：MakeHuman（CC0）の 1024の絵を 2048に のばし、血の色の むら・目の下・そり跡・しみを 足す。服で 見えない 体は 無地に する
# MH=素体の置き場 python3 skintex.py yonakiの場所   （顔は 絵の右、左が ひたい・右が あご）
import numpy as np,cv2,os,sys
from PIL import Image
TX=os.environ['MH']+'/web/textures/';D=sys.argv[1];N=2048
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
def G(x,y,rx,ry,a=0):   # 傾けられる だ円の ぼけた しるし
    dx,dy=xx-x,yy-y;c,s=np.cos(a),np.sin(a);u,v=(dx*c+dy*s)/rx,(-dx*s+dy*c)/ry;return np.exp(-(u*u+v*v))
def noise(rng,n,p=1.):
    z=np.zeros((N,N),np.float32)
    for k,a in((n,1),(n*2,.5*p),(n*4,.25*p)):z+=a*cv2.resize(rng.normal(size=(k,k)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
    return z/z.std()
C=.5156                 # 顔の まん中の線
def both(x,d,rx,ry,a=0):return G(x,C-d,rx,ry,a)+G(x,C+d,rx,ry,-a)
def make(name):
    old,mid,man='old' in name,'middle' in name,not name.endswith('female');rng=np.random.default_rng(len(name)*7+old)
    im=np.asarray(Image.open(TX+name+'.jpg').convert('RGB').resize((N,N),Image.LANCZOS)).astype(np.float32)/255
    lin=im**2.2;head=((xx>.636)&(yy>.17)&(yy<.862)).astype(np.float32);skin=head
    # 小さな 明暗を おこす（目・口の まわりは もともと 強いので ひかえる）
    l=lin@np.array([.3,.55,.15],np.float32);b1=cv2.GaussianBlur(l,(0,0),5);b2=cv2.GaussianBlur(l,(0,0),26);k=1+.55*np.clip((l-b1)/(b1+.02),-.25,.25)+.30*np.clip((b1-b2)/(b2+.02),-.22,.22);keep=np.clip(both(.843,.036,.020,.024)+G(.905,C,.018,.032),0,1);k=1+(k-1)*(1-.75*keep)*skin;lin=lin*k[...,None]
    def tint(m,c,a):
        nonlocal lin;m=np.clip(m*a,0,1)[...,None]*skin[...,None];lin=lin*(1-m+m*np.array(c,np.float32))
    n1=noise(rng,34);n2=noise(rng,150);nf=noise(rng,620)
    y=1. if not old else .75
    # 血の色：頬・鼻・耳・あご先・まぶた。1つの 丸に 見えないよう むらを かける
    mm=np.clip(.72+.30*n1+.16*n2,0,1.5)
    tint(both(.880,.058,.026,.030,.5)*mm,[1.03,.66,.60],.62*y);tint(G(.876,C,.012,.013)*mm,[1.02,.68,.62],.60);tint(both(.850,.145,.026,.020)*mm,[1.04,.62,.56],.55);tint(G(.945,C,.014,.026)*mm,[1.0,.80,.76],.45);tint(both(.834,.036,.007,.020),[.98,.74,.72],.40)
    # 目の下・鼻の わき・口の下：青みの 影
    tint(both(.8585,.036,.0055,.019,.12),[.80,.70,.74],.62 if old or mid else .40);tint(both(.880,.020,.012,.0035,-.45),[.84,.68,.64],.55);tint(G(.9225,C,.004,.018),[.84,.74,.72],.5)
    # くちびる
    tint(G(.9065,C,.0085,.022),[.98,.70,.68] if not man else [.94,.74,.72],.55 if not man else .40)
    # ひたい・こめかみは 黄み
    tint(G(.775,C,.040,.11),[1.02,.98,.88],.6)
    if man: # そり跡：口の まわり〜あご〜頬の下
        be=np.clip(G(.945,C,.034,.085)+both(.925,.085,.028,.045)+G(.8935,C,.006,.026),0,1)*(1-np.clip(G(.9065,C,.0105,.027)*1.5,0,1));sp=np.clip((nf-.35)*.9,0,1);tint(be,[.80,.84,.88],.42);tint(be*sp,[.55,.56,.60],.50 if not old else .35)
    # 全体の むらと、しみ・そばかす
    lin*=1+skin[...,None]*(n1[...,None]*np.array([.012,.030,.034],np.float32)+n2[...,None]*np.array([.010,.020,.022],np.float32)+nf[...,None]*np.array([.012,.018,.018],np.float32))
    for i in range(70 if old else 34 if mid else 16):
        x,yv=rng.uniform(.76,.96),C+rng.normal()*.085
        if keep[int(yv*N)%N,int(x*N)]>.12:continue
        r=rng.uniform(.0011,.0030 if old else .0017);x0,x1,y0,y1=[int(q*N) for q in(x-.012,x+.012,yv-.012,yv+.012)];s=(slice(max(0,y0),y1),slice(x0,min(N,x1)));m=np.exp(-((xx[s]-x)**2+(yy[s]-yv)**2*rng.uniform(.6,1.6))/r**2)[...,None]*rng.uniform(.15,.42);lin[s]*=1-m+m*np.array([.70,.50,.40],np.float32)
    # 手：関節と 指先に 赤み
    hand=((yy>.80)&(xx>.36)&(xx<.765)).astype(np.float32);lin*=1+hand[...,None]*(np.clip(n2,-2,2)[...,None]*np.array([.012,.035,.038],np.float32))
    if old and man: # 元の絵が 赤すぎる（灯りの下で 橙に 見えた）：中年の 絵の 色あいへ よせる。明るさは そのまま
        f=np.asarray(Image.open(TX+'skin_middleage_asian_male.jpg').convert('RGB').resize((256,256))).astype(np.float32)/255;f=(f**2.2)[int(.42*256):int(.61*256),int(.77*256):int(.93*256)].reshape(-1,3).mean(0);g=lin[int(.42*N):int(.61*N),int(.77*N):int(.93*N)].reshape(-1,3).mean(0);w=np.array([.3,.55,.15]);r=(f/(f@w))/(g/(g@w));print('色あい',r.round(2));lin*=r.astype(np.float32)
    out=np.clip(lin,0,1)**(1/2.2)
    # 服の下（胸から下・足・口の中 以外の 部品）は 無地。首・腕・手・足先は のこす
    med=np.median(out[int(.10*N):int(.16*N),int(.30*N):int(.45*N)].reshape(-1,3),0);hide=((yy>.235)&(yy<.80)&(xx>.115)&(xx<.632)).astype(np.float32)*(1-head);hide*=1-((xx<.16)&(yy<.47)).astype(np.float32);hide=cv2.GaussianBlur(hide,(0,0),14)[...,None]*(1-head[...,None]);out=out*(1-hide)+med*hide
    Image.fromarray((out*255+.5).clip(0,255).astype('u1')).save(f'{D}/t/p_{name}.webp',quality=88,method=5);return out
if __name__=='__main__':
    V=[]
    for n in('middleage_asian_male','middleage_asian_female','old_asian_female','old_asian_male','young_asian_female','young_asian_male'):o=make('skin_'+n);V.append(np.rot90(o[int(.30*N):int(.73*N),int(.72*N):int(.99*N)],-1));print(n,os.path.getsize(f'{D}/t/p_skin_{n}.webp')//1024,'KB')
    if len(sys.argv)>2:Image.fromarray((np.hstack(V)*255).clip(0,255).astype('u1')).resize((2200,276*1)).save(sys.argv[2])
