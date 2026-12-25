"""ブラウザ版の画像を作る： python web_tex.py → ../city-web/data/*.jpg|png と w/atlas.json"""
import json,os,sys,random,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from paths import *
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-web/data/'); PHX=PH
import glob
B=[x for x in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Sans' in x and 'Bold' in x and 'Mono' not in x and 'Oblique' not in x and 'Italic' not in x][0]
F=lambda z:ImageFont.truetype(B,z); R=random.Random(4)
def fit(d,t,w,h):
    z=h
    while d.textlength(t,font=F(z))>w and z>8: z-=2
    return F(z)
def neon(t,c,w=512,h=128,sub=None,border=True):
    s=3; im=Image.new('L',(w*s,h*s)); d=ImageDraw.Draw(im); f=fit(d,t,w*s*.84,int(h*s*(.62 if not sub else .5))); d.text((w*s/2,h*s*(.5 if not sub else .40)),t,font=f,fill=0,stroke_width=int(3.2*s),stroke_fill=255,anchor='mm'); d.text((w*s/2,h*s*(.5 if not sub else .40)),t,font=f,fill=0,anchor='mm')
    if sub: f2=fit(d,sub,w*s*.7,int(h*s*.2)); d.text((w*s/2,h*s*.80),sub,font=f2,fill=230,anchor='mm')
    if border: d.rounded_rectangle((8*s,8*s,w*s-8*s,h*s-8*s),18*s,outline=255,width=int(3*s))
    core=np.asarray(im.resize((w,h),Image.LANCZOS),'f4')/255; gl=np.asarray(im.resize((w,h)).filter(ImageFilter.GaussianBlur(9)),'f4')/255; c=np.array(c,'f4'); a=core[...,None]*(c*.55+.45)+gl[...,None]*c*.75+np.array([.012,.012,.016]); return Image.fromarray((np.clip(a,0,1)*255).astype('u1'))
def neonv(t,c,w=128,h=512):
    s=3; im=Image.new('L',(w*s,h*s)); d=ImageDraw.Draw(im); n=len(t); st=(h-36)/n; z=int(min(st*.95,96)*s)
    for i,ch in enumerate(t): d.text((w*s/2,(18+st*(i+.5))*s),ch,font=F(z),fill=0,stroke_width=3*s,stroke_fill=255,anchor='mm'); d.text((w*s/2,(18+st*(i+.5))*s),ch,font=F(z),fill=0,anchor='mm')
    d.rounded_rectangle((7*s,7*s,(w-7)*s,(h-7)*s),14*s,outline=255,width=3*s); core=np.asarray(im.resize((w,h),Image.LANCZOS),'f4')/255; gl=np.asarray(im.resize((w,h)).filter(ImageFilter.GaussianBlur(8)),'f4')/255; c=np.array(c,'f4'); return Image.fromarray((np.clip(core[...,None]*(c*.5+.5)+gl[...,None]*c*.75+.012,0,1)*255).astype('u1'))
def box(t,fg,bg,w=512,h=128,sub=None,bd=None):
    im=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(im); f=fit(d,t,w*.88,int(h*(.68 if not sub else .5))); d.text((w/2,h*(.5 if not sub else .38)),t,font=f,fill=fg,anchor='mm')
    if sub: d.text((w/2,h*.80),sub,font=fit(d,sub,w*.8,int(h*.22)),fill=fg,anchor='mm')
    if bd: d.rectangle((3,3,w-4,h-4),outline=bd,width=4)
    a=np.asarray(im,'f4'); yy,xx=np.mgrid[0:h,0:w]; tb=1-.16*np.abs(np.sin(xx/w*math.pi*5))[...,None]*0-.18*(np.abs(yy/h-.5)*2)[...,None]**2; return Image.fromarray(np.clip(a*tb,0,255).astype('u1'))
P=(1,.10,.42);BL=(.12,.42,1);RD=(1,.07,.04);GR=(.1,1,.38);YE=(1,.62,.12);CY=(.1,.9,1);WH=(1,.86,.7)
H=[('DINER',P),('PIZZA',RD),('RECORDS',BL),('TATTOO',RD),('RAMEN BAR',YE),('CAMERA',CY),('BOOKS',WH),('SALON',P),('LIQUOR',GR),('ARCADE',BL),('FLOWERS',P),('GYM',YE),('BAR',RD),('TACOS',GR),('JAZZ CLUB',BL),('SHOE REPAIR',WH)]
X=[box('LUCKY COIN LAUNDRY',(20,60,140),(238,240,240),sub='WASH  DRY  FOLD'),box('PAWN & GOLD',(255,214,60),(26,26,34),sub='CASH LOANS'),box('24 HR PHARMACY',(255,255,255),(16,110,72)),box('KIM\'S GROCERY',(255,244,210),(170,38,24)),box('ELECTRONICS',(255,255,255),(18,38,120)),box('BAKERY',(90,46,20),(246,224,184)),box('NOODLES',(255,236,190),(150,20,24)),box('HARDWARE',(250,240,220),(40,60,80))]
G=[('mart',box('NITE OWL MART',(255,250,240),(12,92,58),1024,140,bd=(250,190,40))),('mart2',box('OPEN 24 HRS   ICE   ATM   LOTTO',(20,30,30),(250,200,60),1024,96)),('gas',box('COASTLINE',(255,255,255),(190,22,28),512,90))]
for i,(n,c) in enumerate(H): G.append((f'h{i}',neon(n,c)))
for i,m in enumerate(X): G.append((f'h{16+i}',m))
for i,(n,c) in enumerate((('HOTEL',P),('THEATRE',YE),('JAZZ',BL),('PARKING',GR),('DRUGS',RD),('LOANS',CY),('CINEMA',P),('EATS',RD))): G.append((f'v{i}',neonv(n,c)))
for i,n in enumerate(('MARLOW AVE','W 9TH ST','HARBOR AVE','W 10TH ST')): G.append((f'st{i}',box(n,(255,255,255),(8,84,52),512,110,bd=(255,255,255))))
pr=Image.open(GEN+'sign_price.png').convert('RGB').resize((308,512)); G.append(('price',pr)); G.append(('bill0',Image.open(GEN+'sign_bill.png').convert('RGB').resize((860,430))))
def ad(i):
    W_,H_=1024,512; g=np.linspace(0,1,H_)[:,None,None]
    A,C=[((.02,.10,.22),(.05,.55,.62)),((.85,.55,.18),(.35,.10,.06)),((.05,.03,.12),(.45,.06,.28))][i]; im=Image.fromarray((np.broadcast_to(np.array(A)*(1-g)+np.array(C)*g,(H_,W_,3))*255).astype('u1')); d=ImageDraw.Draw(im)
    if i==0:
        for k in range(60): x,y=R.random()*W_,R.random()*230; d.ellipse((x,y,x+2,y+2),fill=(220,240,255))
        d.polygon([(560,300),(980,190),(1000,206),(820,300),(900,400),(860,404),(740,322),(600,340)],fill=(240,246,250)); d.text((50,120),'NORTHLINE',font=F(92),fill='white',anchor='lm'); d.text((54,215),'redeye to anywhere',font=F(44),fill=(190,240,240),anchor='lm')
    if i==1:
        d.ellipse((640,60,980,400),fill=(245,232,210)); d.ellipse((676,96,944,364),fill=(58,26,12)); d.ellipse((760,150,830,190),fill=(120,66,34)); d.text((50,170),'HEX COFFEE',font=F(98),fill=(255,246,226),anchor='lm'); d.text((54,270),'open while you worry',font=F(46),fill=(255,226,180),anchor='lm')
    if i==2:
        for k in range(46): hh=30+abs(math.sin(k*.5)*math.cos(k*.21))*190; d.rectangle((40+k*20.6,430-hh,52+k*20.6,430),fill=(255,int(60+k*3),int(120+k*2)))
        d.text((44,96),'98.6 LATE SHIFT',font=F(96),fill='white',anchor='lm'); d.text((48,180),'radio for the rain',font=F(48),fill=(255,190,220),anchor='lm')
    return im
for i in range(3): G.append((f"bill{i+1}",ad(i).resize((860,430),Image.LANCZOS)))
for i in range(3): G.append((f'pp{i}',Image.open(GEN+f'paper{i}.png').convert('RGB').resize((128,170))))
G.append(('oneway',Image.open(GEN+'sign_oneway.png').convert('RGB').resize((256,86))))
for i in range(3): G.append((f'pl{i}',Image.open(GEN+f'sign_plate{i+1}.png').convert('RGB').resize((256,128))))
G.append(('taxi',Image.open(GEN+'sign_taxi.png').convert('RGB').resize((256,100)))); G.append(('white',Image.new('RGB',(16,16),'white')))
S_=2048; T_=3072; A=Image.new('RGB',(S_,T_)); x=y=h=0; J={}
for n,im in sorted(G,key=lambda q:-q[1].size[1]):
    w_,h_=im.size
    if x+w_+4>S_: x=0; y+=h+4; h=0
    A.paste(im,(x,y)); J[n]=[(x+1)/S_,1-(y+h_-1)/T_,(x+w_-1)/S_,1-(y+1)/T_,w_/h_]; x+=w_+4; h=max(h,h_); assert y+h_<=T_,n
A.save(O+'atlas.jpg',quality=90); A.save(OUT+'atlas.png'); json.dump(J,open(OUT+'atlas.json','w')); print('atlas',y+h)
# ---- 壁などの色＋凹凸（法線は縮めて jpg）
def tex(n,src,z=512,q=86):
    c=Image.open(PHX+src+'_col.png').convert('RGB').resize((z,z),Image.LANCZOS); c.save(O+n+'_c.jpg',quality=q)
    m=Image.open(PHX+src+'_nor.png').convert('RGB').resize((z,z),Image.LANCZOS); m.save(O+n+'_n.jpg',quality=88)
for n,s in(('brick','wall.brick-red'),('brick2','wall.brick-white'),('conc','wall.concrete'),('plast','wall.plaster-white'),('stone','wall.stone')): tex(n,s)
a=Image.open(GEN+'asphalt_col.png').convert('RGB').resize((1024,1024),Image.LANCZOS); a.save(O+'asphalt_c.jpg',quality=86); Image.open(GEN+'asphalt_nor.png').convert('RGB').resize((1024,1024),Image.LANCZOS).save(O+'asphalt_n.jpg',quality=86)
m=np.asarray(Image.open(GEN+'road_marks.png').convert('RGB').resize((2048,2048),Image.LANCZOS)); s=np.asarray(Image.open(GEN+'road_state.png').convert('RGB').resize((2048,2048),Image.LANCZOS)); Image.fromarray(np.dstack([m[...,0],m[...,1],np.maximum(m[...,2],s[...,1])])).save(O+'road_m.jpg',quality=88); Image.fromarray(s[...,0]).resize((1024,1024)).save(O+'road_w.jpg',quality=88)
Image.open(GEN+'graffiti.png').resize((1024,384),Image.LANCZOS).save(O+'graf.png'); Image.open(GEN+'ghost.png').resize((1024,512),Image.LANCZOS).save(O+'ghost.png')
lf=Image.open(GEN+'leaf.png').resize((128,128),Image.LANCZOS); lf.save(O+'leaf.png')
def fbm(n,b,seed):
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; k=np.hypot(*np.meshgrid(f,f)); k[0,0]=1; z=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*k**-b).real; z=(z-z.mean())/z.std(); return np.clip(z*.2+.5,0,1)
Image.fromarray((np.dstack([fbm(512,1.2,1),fbm(512,1.7,2),fbm(512,.6,3),fbm(512,2.2,4)])[...,:3]*255).astype('u1')).save(O+'noise.png')
os.system(f'ls -la {O}; du -sh {O}')
