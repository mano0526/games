# 金屏風の 絵（武蔵野図＝月と すすき の 型）を 描く。 OUT=出力先 PHT=写真の材質の置き場 python3 byobu.py
# 箔：約11cm角の 金箔を 1枚ずつ 重ねて 貼った 継ぎ目と すれ。すすき：1本ずつ 筆の 太さを 変える
import numpy as np,os,cv2;from PIL import Image
O=os.environ['OUT']+'/t';P=os.environ['PHT'];rng=np.random.default_rng(11);S=2;W,H=2048*S,1024*S;PX=W/3.72 # 6曲＝横3.72m 縦1.86m
def noise(s,a=1.):
    n=rng.normal(size=(max(2,int(H/s)),max(2,int(W/s)))).astype(np.float32);n=cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC);return n*a
q=.109*PX;gold=np.ones((H,W),np.float32);ht=np.zeros((H,W),np.float32);ny,nx=int(H/q)+2,int(W/q)+2
for j in range(ny):
    for i in range(nx):
        x=i*q+rng.normal()*q*.02-q*.3;y=j*q+rng.normal()*q*.02-q*.2;w=q*1.05;x0,x1,y0,y1=[int(v) for v in(max(0,x),min(W,x+w),max(0,y),min(H,y+w))]
        if x1<=x0 or y1<=y0:continue
        v=rng.normal()*.035;gold[y0:y1,x0:x1]=1+v;ht[y0:y1,x0:x1]=rng.normal()*.25;b=int(q*.05);gold[y0:y1,x0:min(W,x0+b)]=1.07+v;gold[y0:min(H,y0+b),x0:x1]=1.06+v
gold+=noise(300,.05)+noise(60,.028)+noise(8,.018);wear=np.clip((noise(90,.75)+noise(5,.9)-2.15)*.8,0,1)*.5
c=np.dstack([gold*.80,gold*.565,gold*.235]);red=np.array([.36,.13,.07],np.float32);c=c*(1-wear[...,None])+red*wear[...,None];rough=.40+wear*.35+noise(14,.03)
def lay(mask,col,a=1.,r=None):
    global c,rough
    m=np.clip(mask,0,1)[...,None]*a;c=c*(1-m)+np.array(col,np.float32)*m
    if r is not None:rough=rough*(1-m[...,0])+r*m[...,0]
# 月：いぶし銀。ふちに 焼け
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);mx,my,mr=W*.655,H*.47,H*.19;d=np.hypot(xx-mx,yy-my)
moon=np.clip((mr-d)/2.5,0,1);lay(moon,(.46,.445,.41),.97,.36);t=np.clip((d/mr-.55)/.45,0,1)**2*moon*(.7+noise(40,.25));lay(t,(.17,.15,.14),.62);lay(moon*np.clip(.5+noise(170,.35)+noise(40,.16)+noise(9,.07),0,1),(.13,.115,.105),.55)
# 霞：盛り上げの 金の 雲（下の 方と 上の はし）
for k in range(9):
    yb=H*(.06+.11*rng.random()) if k<4 else H*(.60+.10*rng.random());x0=rng.uniform(-.1,.8)*W;L=rng.uniform(.18,.42)*W;h=H*rng.uniform(.018,.03);m=np.zeros((H,W),np.uint8);cv2.rectangle(m,(int(x0),int(yb-h)),(int(x0+L),int(yb+h)),255,-1);cv2.circle(m,(int(x0),int(yb)),int(h),255,-1);cv2.circle(m,(int(x0+L),int(yb)),int(h),255,-1);m=m.astype(np.float32)/255;e=cv2.GaussianBlur(m,(0,0),5*S);lay(m,(.88,.64,.28),.55,.34);ht+=e*2.2
# すすき：奥（うすい 緑青）→ 手前（濃い 墨緑）
def blade(cv,x,y,l,b,w):
    n=22;t=np.linspace(0,1,n);X=x+b*t**1.9;Y=y-l*t+abs(b)*.30*t**3.2
    for i in range(n-1):cv2.line(cv,(int(X[i]*4),int(Y[i]*4)),(int(X[i+1]*4),int(Y[i+1]*4)),255,max(1,int(round(w*(1-t[i])**.75*(.75+.5*min(1,t[i]*4))))),cv2.LINE_AA,2)
    return X[-1],Y[-1]
for lay_i,(n,col,lo,hi,w,a) in enumerate([(420,(.33,.36,.20),.22,.50,3.4,.70),(520,(.15,.24,.17),.20,.46,4.6,.88),(380,(.055,.11,.085),.14,.38,5.6,.95)]):
    m=np.zeros((H,W),np.uint8);ears=[]
    for _ in range(n):
        x=rng.random()*W;g=.80+.30*np.sin(x/W*7+lay_i*2);l=H*rng.uniform(lo,hi)*g;b=rng.normal()*l*.42+l*.10;e=blade(m,x,H*1.01,l,b,w*S*rng.uniform(.6,1.15))
        if rng.random()<.16 and l>H*.28:ears.append((x,l*1.10,b*.42))
    lay(m.astype(np.float32)/255,col,a,.72);ht-=m.astype(np.float32)/255*.5
    f=np.zeros((H,W),np.uint8)
    for x,l,b in ears:
        ex,ey=blade(f,x,H*1.01,l,b,2.0*S)
        for k in range(26):
            s=k/26;px,py=ex-b*.10*s,ey+H*.085*s;an=np.pi*.5+rng.normal()*.16+.5*np.sign(b+.01);ln=H*rng.uniform(.025,.05)*(1-.3*s);cv2.line(f,(int(px*4),int(py*4)),(int((px+np.cos(an)*ln)*4),int((py+np.sin(an)*ln*.8)*4)),255,S,cv2.LINE_AA,2)
    lay(f.astype(np.float32)/255,(.80,.72,.55),.85,.6)
# 小さな 花（桔梗と 女郎花）
for k in range(46):
    x,y=rng.random()*W,H*rng.uniform(.68,.95);r=H*rng.uniform(.008,.0135);m=np.zeros((H,W),np.uint8);a0=rng.random()*6;kk=k%3
    if kk:
        pts=[]
        for i in range(10):rr=r*(1.25 if i%2==0 else .82);pts.append([int((x+np.cos(a0+i*.6283)*rr)*4),int((y+np.sin(a0+i*.6283)*rr*.85)*4)])
        cv2.fillPoly(m,[np.array(pts)],255,cv2.LINE_AA,2);lay(m.astype(np.float32)/255,(.16,.15,.38) if kk==1 else (.62,.58,.52),.95,.7)
    else:
        for i in range(14):cv2.circle(m,(int(x+rng.normal()*r*1.4),int(y+rng.normal()*r*.8)),max(2,int(r*.24)),255,-1,cv2.LINE_AA)
        lay(m.astype(np.float32)/255,(.74,.47,.09),.95,.7)
f=lambda a:cv2.resize(a.astype(np.float32),(2048,1024),interpolation=cv2.INTER_AREA);c=np.clip(f(c),0,1);Image.fromarray((c**(1/2.2)*255).astype(np.uint8)).save(O+'/byobu_d.webp',quality=90,method=5)
Image.fromarray((np.clip(f(rough),.1,1)*255).astype(np.uint8)).convert('RGB').save(O+'/byobu_r.webp',quality=82)
h=f(cv2.GaussianBlur(ht,(0,0),1.6));gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.55;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.55;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).save(O+'/byobu_n.webp',quality=90)
for k in'drn':Image.open(f'{O}/byobu_{k}.webp').convert('RGB').save(f'{P}/byobu_{k}.jpg',quality=95)
print('屏風')
