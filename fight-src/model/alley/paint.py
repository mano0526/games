"""路地の 絵の素材（らくがき・はり紙・看板・シャッターの字）を描く： python3 paint.py 出力フォルダ"""
import sys,random,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
out=sys.argv[1];IN='/usr/share/fonts/opentype/inter/Inter-Black.otf';JP='/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'
def fat(txt,size,w,font=JP,gap=.8):
    # 1字ずつ かたむけ・大きさを変えて、太らせる（スプレーの ふとい字）
    f=ImageFont.truetype(font,size);W=int(size*gap*len(txt)+size*1.2);im=Image.new('L',(W,int(size*1.9)),0);x=int(size*.3)
    for i,c in enumerate(txt):
        t=Image.new('L',(size*2,size*2),0);ImageDraw.Draw(t).text((size,size),c,font=f,fill=255,anchor='mm',stroke_width=w,stroke_fill=255)
        t=t.resize((int(size*2*random.uniform(.92,1.08)),int(size*2*random.uniform(1.0,1.28)))).rotate(random.uniform(-13,13),resample=3)
        im.paste(ImageChops.lighter(im.crop((x-size//2,0,x-size//2+t.width,im.height)),t.crop((0,(t.height-im.height)//2,t.width,(t.height-im.height)//2+im.height))),(x-size//2,0));x+=int(size*gap)
    a=np.asarray(im).astype(float);H,W=a.shape;yy,xx=np.mgrid[0:H,0:W];X=np.clip(xx+np.sin(yy/size*4)*size*.05,0,W-1).astype(int);Y=np.clip(yy+np.sin(xx/size*1.7)*size*.10,0,H-1).astype(int)
    return Image.fromarray(a[Y,X].astype('uint8')).filter(ImageFilter.GaussianBlur(size*.006))
dil=lambda m,r:m.filter(ImageFilter.GaussianBlur(r)).point(lambda v:255 if v>14 else int(v*18))
def noise(w,h,s,sd=0):
    r=np.random.RandomState(sd);a=np.zeros((h,w))
    for o in range(5):
        k=max(2,int(s/2**o));a+=np.asarray(Image.fromarray((r.rand(h//k+3,w//k+3)*255).astype('uint8')).resize((w,h),3)).astype(float)/255/2**o
    a-=a.min();return a/a.max()
def spray(txt,size,cols,sd,drip=1):
    random.seed(sd);la=ord(txt[0])<999;m=fat(txt,size,int(size*(.05 if la else .02)),IN if la else JP,.70 if la else .9);W,H=m.size;pad=int(size*.35);c=Image.new('L',(W+pad*2,H+pad*2+size//2),0);c.paste(m,(pad,pad));m=c;W,H=m.size;A=np.zeros((H,W,4));n=noise(W,H,size*.5,sd);f=noise(W,H,3,sd+1)
    def lay(mask,col,k=1):
        a=np.asarray(mask).astype(float)/255*k*(.80+.35*n);a=np.clip(a*(1-(f>.86)*.35),0,1)[...,None];A[...,:3]=A[...,:3]*(1-a)+np.array(col)*a;A[...,3:]=A[...,3:]+(1-A[...,3:])*a
    halo=dil(m,size*.09).filter(ImageFilter.GaussianBlur(size*.05));lay(halo,cols[3],.55)
    off=Image.new('L',m.size,0);
    for k in range(0,int(size*.12),2):off=ImageChops.lighter(off,ImageChops.offset(dil(m,size*.028),k,k))
    lay(off,cols[2]);lay(dil(m,size*.028),(12,10,14))
    yy=np.linspace(0,1,H)[:,None];g=np.clip((yy-.2)/.55+(n-.5)*.5,0,1)[...,None];col=np.array(cols[0])*(1-g)+np.array(cols[1])*g;a=np.asarray(m).astype(float)/255*(.86+.2*n);a=np.clip(a,0,1)[...,None];A[...,:3]=A[...,:3]*(1-a)+col*a;A[...,3:]=A[...,3:]+(1-A[...,3:])*a
    hl=ImageChops.subtract(m,ImageChops.offset(m,int(size*.018),int(size*.026)));lay(hl.filter(ImageFilter.GaussianBlur(size*.008)),(255,250,240),.75)
    if drip:
        d=Image.new('L',(W,H),0);q=ImageDraw.Draw(d);M=np.asarray(m)
        for _ in range(int(W/size*3.4)):
            x=random.randrange(pad,W-pad);ys=np.where(M[:,x]>200)[0]
            if len(ys):y=ys.max();L=random.uniform(.08,.5)*size;w=max(2,int(size*random.uniform(.008,.017)));q.line((x,y-5,x,y+L),fill=255,width=w);q.ellipse((x-w,y+L-w,x+w,y+L+w*1.5),fill=255)
        lay(d.filter(ImageFilter.GaussianBlur(1)),cols[1],.9)
    return Image.fromarray(np.dstack([np.clip(A[...,:3],0,255),A[...,3]*255]).astype('uint8'),'RGBA')
def tag(txt,size,col,sd):
    random.seed(sd);f=ImageFont.truetype(JP,size);im=Image.new('L',(int(size*len(txt)*1.0)+size,int(size*2)),0);ImageDraw.Draw(im).text((size//2,size//2),txt,font=f,fill=255,stroke_width=int(size*.03),stroke_fill=255);a=np.asarray(im);H,W=a.shape;yy,xx=np.mgrid[0:H,0:W];X=np.clip(xx+(yy-H/2)*.35,0,W-1).astype(int);Y=np.clip(yy+np.sin(xx/size*2.2)*size*.12,0,H-1).astype(int);m=Image.fromarray(a[Y,X]).filter(ImageFilter.GaussianBlur(size*.015));return Image.merge('RGBA',[Image.new('L',m.size,c) for c in col]+[m])
# 左の壁の らくがき
W=Image.new('RGBA',(3072,1536),(0,0,0,0));rgb=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
def put(im,x,y,r=0):im=im.rotate(r,expand=True,resample=3);W.alpha_composite(im,(x,y))
put(tag('夜露死苦',150,rgb('1b1b1f'),3),120,70,4);put(tag('KAZE',120,rgb('a81d1d'),5),2300,60,-5);put(tag('路地裏',110,rgb('d9d4c8'),6),1750,1330,3)
put(spray('GAOU',560,[rgb('ffb02e'),rgb('e2331c'),rgb('3a1050'),rgb('16a5b8')],11),420,20,3)
put(spray('拳',470,[rgb('38e0d0'),rgb('1257c8'),rgb('141028'),rgb('ff4f9a')],17),2080,330,-6)
put(tag('SLUM 13',100,rgb('e8e2d0'),8),300,1230,2);put(tag('ハヤト参上',90,rgb('2f6fd0'),9),1250,1290,-3)
W.save(out+'/graf.png')
S=Image.new('RGBA',(1400,1300),(0,0,0,0));S.alpha_composite(spray('獣道',430,[rgb('d8ff4a'),rgb('1f9a45'),rgb('10241a'),rgb('f0e8d8')],23).rotate(-4,expand=True,resample=3).crop((0,0,1390,1200)),(5,140));S.save(out+'/graf2.png')
# はり紙（ポスター）
def poster(name,bg,fg,big,small,sd):
    w,h=420,600;im=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(im);f=lambda s:ImageFont.truetype(JP,s);y=30
    d.rectangle((14,14,w-14,h-14),outline=fg,width=5)
    n=len(big);s=min(330//max(1,(n+1)//2),240)
    for i,c in enumerate(big):d.text((w*(.5 if n==1 else .72-.44*(i//((n+1)//2))),70+s*.55+(i%((n+1)//2))*s*1.02),c,font=f(s),fill=fg,anchor='mm',stroke_width=max(2,s//34),stroke_fill=fg)
    for i,t in enumerate(small):d.text((w/2,h-96+i*32),t,font=f(26),fill=fg,anchor='mm',stroke_width=1)
    a=np.asarray(im).astype(float);k=noise(w,h,160,sd);g=noise(w,h,6,sd+3);a=a*(.62+.42*k[...,None])*(.92+.1*g[...,None]);a=a*.86+np.array([44,36,24])*.55*(1-k[...,None])
    e=noise(w,h,40,sd+7);yy,xx=np.mgrid[0:h,0:w];ed=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy));al=((ed>e*26-6)&~((e>.80)&(k<.5)))*255
    Image.fromarray(np.dstack([np.clip(a,0,255),al]).astype('uint8'),'RGBA').save(f'{out}/{name}.png')
poster('po1',(196,178,140),(140,24,20),'闘技会',['毎夜 八時 ひらく','飛び入り 歓迎'],1);poster('po2',(176,40,30),(240,214,140),'大衆酒場',['路地裏 二軒目','朝まで 営業'],2);poster('po3',(40,70,96),(224,220,204),'求ム強者',['人獣 問わず'],3);poster('po4',(214,196,60),(24,22,20),'祭',['夕ぐれ通り 商店会'],4)
# 屋台の のれん・木札
def noren(name,txt,bg,fg):
    w,h=1500,420;im=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(im);n=len(txt)
    for i,c in enumerate(txt):d.text((w*(i+.5)/n,h*.52),c,font=ImageFont.truetype(JP,250),fill=fg,anchor='mm',stroke_width=9,stroke_fill=fg)
    a=np.asarray(im).astype(float);k=noise(w,h,240,8);g=noise(w,h,3,2);a=a*(.7+.4*k[...,None])*(.9+.14*g[...,None]);Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'{out}/{name}.png')
noren('noren','ラーメン',(118,16,14),(232,222,200))
def lant(name,txt):
    w,h=800,512;im=Image.new('RGB',(w,h),(206,34,20));d=ImageDraw.Draw(im)
    for q in(.25,.75):
        for i,c in enumerate(txt):d.text((w*q,h*(.5+(i-(len(txt)-1)/2)*.27)),c,font=ImageFont.truetype(JP,130),fill=(20,8,6),anchor='mm',stroke_width=7,stroke_fill=(20,8,6))
    im.save(f'{out}/{name}.png')
lant('lant','酒場')
im=Image.open(out+'/graf.png');b=Image.new('RGBA',im.size,(150,148,140,255));b.alpha_composite(im);b.convert('RGB').resize((1536,768)).save(out+'/_see.jpg')
