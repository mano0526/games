"""ハヤトの肌の絵：MakeHuman（CC0）の肌の写真 ＋ 計算で足す 毛穴・血管・しわ。 python3 skin.py ara3dのtextures → ../assets/skin.jpg（色）・skin_h.jpg（R 高さ G 血管 B 筋肉の みぞ）"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
N=2048;im=Image.open(sys.argv[1]+'/skin_young_asian_male_bare.jpg').convert('RGB').resize((N,N));a=np.asarray(im).astype('f4')/255
from scipy.ndimage import gaussian_filter
G=lambda x,r:gaussian_filter(x.astype("f4"),r)
rng=np.random.default_rng(4)
def nz(k,sd):
    r=np.random.default_rng(sd).random((k+2,k+2)).astype('f4');return np.asarray(Image.fromarray(r).resize((N,N),3))
L=a.mean(2);hp=L-G(L,7);mid=G(L,3)-G(L,26)
# 毛穴：ちいさな くぼみを たくさん（場所で こさが ちがう）
p=rng.random((N,N)).astype('f4');pore=G((p>.965).astype('f4'),1.1);pore/=pore.max();cell=G(p,1.6);cell=(cell-cell.min())/np.ptp(cell)
h=.5+hp*2.2+mid*.6-pore*.10*(.5+nz(24,2))+(cell-.5)*.22
# 血管：腕（手首→肩）と 胸の上、下腹から
v=Image.new('L',(N*2,N*2),0);d=ImageDraw.Draw(v);S=N*2/750
def vein(x,y,ang,L_,w,wob=.22,br=.10,dep=0):
    st=7;t=ang;n=int(L_*S/st)
    for i in range(n):
        t+=rng.normal(0,wob)*.55+(ang-t)*.10;x2,y2=x+np.cos(t)*st,y+np.sin(t)*st;ww=max(1.5,w*S*(1-.65*i/n)*(.85+.3*rng.random()));d.line((x,y,x2,y2),fill=255,width=int(round(ww)));d.ellipse((x2-ww/2,y2-ww/2,x2+ww/2,y2+ww/2),fill=255);x,y=x2,y2
        if dep<2 and rng.random()<br:vein(x,y,ang+rng.choice((-1,1))*rng.uniform(.35,.9),L_*rng.uniform(.18,.42),w*.62,wob,br*.5,dep+1)
for sx in(0,1):
    X=lambda x:(x if not sx else 570-x)*S;A=lambda q:q if not sx else np.pi-q
    for y0,ln,w in((122,150,1.5),(136,120,1.25),(148,95,1.0)):vein(X(8),y0*S,A(.02),ln,w)
    vein(X(120),118*S,A(-.12),75,1.5,.16);vein(X(205),105*S,A(.5),50,.8,.3)
    vein(X(238),352*S,A(1.25),40,.9,.2)
v=np.asarray(v.filter(ImageFilter.GaussianBlur(2.2)).resize((N,N),1)).astype('f4')/255;soft=G(v,3.2);soft/=soft.max()
# 筋肉の みぞ：腹筋・胸の下・わき腹（ギザギザ）・鎖骨の下。B＝高さ（.5が ふつう）
m=Image.new('L',(N,N),0);d=ImageDraw.Draw(m);s=N/750;ln=lambda p,w,k=255:d.line([(x*s,y*s) for x,y in p],fill=k,width=int(w*s),joint='curve')
ln([(285,196),(285,244)],3,150);ln([(285,250),(285,352)],3.4,235)
for y,k in((268,190),(291,205),(314,170)):
    for g in(-1,1):ln([(285,y+1),(285+g*12,y-1.5),(285+g*25,y+1.5)],3,k)
for g in(-1,1):
    ln([(285+g*26,250),(285+g*30,285),(285+g*30,320),(285+g*22,356),(285+g*13,378)],3.6,200)     # 腹直筋の はし
    ln([(285+g*4,243),(285+g*22,247),(285+g*44,243),(285+g*62,230)],3.6,215)                      # 胸の下
    for i in range(4):ln([(285+g*(46+i*4),254+i*15),(285+g*(62+i*3),247+i*15),(285+g*(74+i*2),254+i*14)],2.8,150)   # 前鋸筋
    ln([(285+g*34,330),(285+g*52,342),(285+g*66,338)],3,120)
m=G(np.asarray(m)/255,5.0*N/2048);w=G(m,16);groove=np.clip(.5-m*.62+w*.55,0,1);h=np.clip(h,0,1)
# 色：日に焼けた肌に。血管は うすく青く、くぼみは 赤く
c=a*np.array([.86,.71,.60])*.95;c=c*(1-np.clip(.5-groove,0,.5)[...,None]*np.array([.42,.62,.66]));c=c*(1+mid[...,None]*.9)*(1-pore[...,None]*.10);n=nz(60,5)*.5+nz(180,6)*.5;c*=1+(n[...,None]-.5)*np.array([.05,.12,.13]);c=c*(1-.11*soft[...,None])+np.array([.36,.42,.44])*.075*soft[...,None]
sp=rng.random((N,N))>.99993;fr=G(sp.astype('f4'),1.3);fr/=fr.max();c*=1-.35*fr[...,None]*np.array([.6,.9,1.])
Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save('../assets/skin.jpg',quality=86)
Image.fromarray((np.stack([h,soft,groove],-1)*255).astype('u1')).save('../assets/skin_h.jpg',quality=88,subsampling=0)
