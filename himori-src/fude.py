# 題字：佑字 墨（Yuji Boku、SIL OFL 1.1、片岡佑之）を土台に、かすれ・にじみ・飛沫を 筆の向きに沿って加え、1枚の絵にする
# 使い方：python fude.py 漢字.ttf（Yuji Boku） かな.ttf（Yuji Syuku） 出力先(himori/img)　→ fude.webp（升目の表）・fude.json は js/fude.js の CH と同じ並び
import sys,re,os,zlib,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as N
W=768
def eq(a,m):
    r=np.zeros_like(a);v=a[m];o=v.argsort().argsort();r[m]=o/max(1,len(v)-1);return r
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def glyph(font,c,dry=.85,fat=5,spl=1.,size=640):
    rg=np.random.default_rng(zlib.crc32(c.encode()));im=Image.new('L',(W,W));f=ImageFont.truetype(font,size);d=ImageDraw.Draw(im)
    asc,desc=f.getmetrics();x=(W-size)/2;y=(W-size)/2-(asc-size*.88);d.text((x,y),c,font=f,fill=255)
    m=np.asarray(im)/255.
    lo=N.gaussian_filter(rg.standard_normal((W,W)),60);lo/=lo.std()
    dt=N.distance_transform_edt(m<.5);sd=N.distance_transform_edt(m>=.5)-dt            # 内が＋
    n1=N.gaussian_filter(rg.standard_normal((W,W)),2.2);n1/=n1.std();n2=N.gaussian_filter(rg.standard_normal((W,W)),9);n2/=n2.std()
    sd=sd+fat+lo*3+n1*.5+n2*1.1;M=sd>-1;m=np.clip(sd*.5+.5,0,1)
    g=N.gaussian_filter(m,5);gx,gy=N.sobel(g,1),N.sobel(g,0);k=22
    a,b,q=(N.gaussian_filter(z,k) for z in(gx*gx,gx*gy,gy*gy));th=.5*np.arctan2(2*b,a-q)+np.pi/2;tx,ty=np.cos(th),np.sin(th)
    nz=N.gaussian_filter(rg.standard_normal((W,W)),1.5)+.8*N.gaussian_filter(rg.standard_normal((W,W)),3.2)*2
    Y,X=np.nonzero(M);ac=nz[Y,X].copy()
    for s in(1,-1):
        px,py=X.astype(float),Y.astype(float);dx,dy=s*tx[Y,X],s*ty[Y,X]
        for i in range(52):
            px+=dx*2;py+=dy*2;ix=np.clip(px.astype(int),0,W-1);iy=np.clip(py.astype(int),0,W-1);ac+=nz[iy,ix];nx,ny=tx[iy,ix],ty[iy,ix];s2=np.sign(nx*dx+ny*dy);s2[s2==0]=1;dx,dy=nx*s2,ny*s2
    u=np.zeros((W,W));u[Y,X]=ac;u=eq(u,M)
    yy,xx=np.mgrid[0:W,0:W]/W;w=eq(lo+1.6*(yy-.5)+.7*np.abs(xx-.45),M)      # 書き終わりほど 墨が切れる
    dr=dry*np.clip((w-.42)*1.05,0,.62);al=m*np.where(dr>0,ss(dr-.10,dr+.10,u),1)
    # 飛沫：字の近くに 大小の点
    k=int(rg.integers(5,12)*spl);im=Image.new('L',(W,W));d=ImageDraw.Draw(im);E=np.argwhere((sd<-6)&(sd>-60))
    for y,x in E[rg.integers(0,len(E),k)] if len(E) else []:
        r=float(np.clip(rg.lognormal(.9,.75),1.4,11));e=rg.uniform(.7,1.3);d.ellipse((x-r*e,y-r/e,x+r*e,y+r/e),fill=255)
    sp=N.gaussian_filter(np.asarray(im)/255.,1.0);sp=np.clip(sp+n1*.12*(sp>.05),0,1)
    return np.clip(np.maximum(al,ss(.3,.7,sp)),0,1)
if __name__=='__main__':
    font,kf,out=sys.argv[1:4];src=open(os.path.join(os.path.dirname(__file__),'../himori/js/fude.js'),encoding='utf8').read();CH=re.search(r"CH='([^']+)'",src)[1];assert len(set(CH))==len(CH),'字の重なり'
    C,Q=12,192;R=-(-len(CH)//C);A=np.zeros((R*Q,C*Q))
    for i,c in enumerate(CH):
        a=Image.fromarray(((glyph(kf,c,.8,13) if re.match('[ぁ-ヿ]',c) else glyph(font,c,.72,6))*255).astype('uint8')).resize((Q,Q),Image.LANCZOS);A[i//C*Q:i//C*Q+Q,i%C*Q:i%C*Q+Q]=a
    def sv(a,n,q=70):
        z=np.zeros((*a.shape,4),'uint8');z[...,:3]=255;z[...,3]=a;Image.fromarray(z).save(f'{out}/{n}.webp',quality=q,alpha_quality=80,method=6);print(n,a.shape,os.path.getsize(f'{out}/{n}.webp')//1024,'KB')
    sv(A.astype('uint8'),'fude')
    for n,c in(('t1','灯'),('t2','守')):sv((glyph(font,c,.8,9,1.5)*255).astype('uint8'),n,80)
    # 一刷毛（文字のうしろの墨）と 朱の落款
    rg=np.random.default_rng(3);H,L=300,1200;y,x=np.mgrid[0:H,0:L].astype(float);x/=L;y=(y-H/2)/(H/2)
    e=N.gaussian_filter1d(rg.standard_normal((2,L)),26,axis=1);e/=e.std();br=N.gaussian_filter1d(N.gaussian_filter1d(rg.standard_normal((H,L)),1.1,axis=0),120,axis=1);br/=br.std();lo=N.gaussian_filter(rg.standard_normal((H,L)),(22,90));lo/=lo.std()
    c=.10*np.sin(x*3.0)-.05;wd=.66*ss(-.01,.05,x)*(1-.30*x);ed=np.where(y>c,(c+wd+.035*e[0]-y),(y-(c-wd-.03*e[1])));a=ss(-.02,.05,ed+.035*br)
    dry=np.clip(1.5*x-.42+.22*lo+.28*(1-np.clip(ed/.4,0,1)),0,1.5);a*=ss(-.25,.35,br*.62+1.15-1.75*dry);a*=1-ss(.90,1.0,x+.05*br)
    im=Image.new('L',(L,H));d=ImageDraw.Draw(im)
    for _ in range(46):
        r=float(np.clip(rg.lognormal(.8,.8),1,9));X=rg.beta(1.6,1.1)*L;Y=H/2+rg.choice([-1,1])*rg.uniform(.45,.95)*H/2;d.ellipse((X-r*1.5,Y-r,X+r*1.5,Y+r),fill=235)
    a=np.maximum(a,N.gaussian_filter(np.asarray(im)/255.,.8));sv((a*255).clip(0,255).astype('uint8'),'sumi')
    q=320;im=Image.new('L',(q,q));d=ImageDraw.Draw(im);d.rounded_rectangle((14,14,q-14,q-14),26,fill=255);d.rounded_rectangle((27,27,q-27,q-27),18,outline=0,width=5);f=ImageFont.truetype(font,142)
    for i,ch in enumerate('灯守'):d.text((q/2,q/2-66+i*132),ch,font=f,fill=0,anchor='mm',stroke_width=2,stroke_fill=0)
    m=np.asarray(im)/255.;n=N.gaussian_filter(rg.standard_normal((q,q)),3);n/=n.std();n2=N.gaussian_filter(rg.standard_normal((q,q)),1);n2/=n2.std();a=ss(.32,.62,N.gaussian_filter(m,2.2)+n*.075)*np.clip(1-ss(1.35,2.1,n+n2*.5),0,1);sv((a*255).astype('uint8'),'seal')
