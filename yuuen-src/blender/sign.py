# 看板・はり紙の 絵：1まいに 詰める。 python sign.py 字の置き場 yuuen/t [見本.jpg]  → sign.webp と blender/sign.json（場所の表）
import sys,json,os,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F_,O=sys.argv[1:3];Fn=dict(d='DelaGothicOne',r='RocknRollOne',p='PottaOne',k='KaiseiDecolwght700',z='ZenMaruGothicwght500',Z='ZenMaruGothicwght900',y='YuseiMagic',l='Lobster',w='Rye')
rng=np.random.default_rng(4);C=dict(cream='#f1e3c6',white='#f6f1e6',teal='#17706f',coral='#cc4433',must='#e2a62c',navy='#1b2d4d',pink='#e89aa3',sky='#79b3cc',mint='#8cc4a6',plum='#5d2f50',brown='#4a2e20',black='#201d1f',green='#2f6040',gold='#e5b647',lav='#a596cc',ink='#2a2426',orange='#e07b30')
c=lambda x:C.get(x,x)
S=2 # 倍で かいて 縮める
class A:
    def __init__(s,w,h,bg): s.w,s.h=w*S,h*S;s.im=Image.new('RGBA',(s.w,s.h),c(bg) if bg else (0,0,0,0));s.d=ImageDraw.Draw(s.im)
    def border(s,col,o=8,w=5,r=16): o*=S;s.d.rounded_rectangle([o,o,s.w-o,s.h-o],r*S,outline=c(col),width=w*S);return s
    def shape(s,r,col): m=Image.new('L',(s.w,s.h),0);ImageDraw.Draw(m).rounded_rectangle([0,0,s.w-1,s.h-1],r*S,fill=255);s.im.putalpha(m);return s
    def rays(s,x,y,a,b,n=24):
        x*=s.w;y*=s.h;R=s.w+s.h
        for i in range(n):
            t0,t1=i/n*6.2832,(i+.5)/n*6.2832;s.d.polygon([(x,y),(x+np.cos(t0)*R,y+np.sin(t0)*R),(x+np.cos(t1)*R,y+np.sin(t1)*R)],fill=c(a))
        return s
    def stripe(s,a,n,x0=0,x1=1,y0=0,y1=1,v=True):
        for i in range(0,n,2):
            q=[(x0+(x1-x0)*i/n)*s.w,y0*s.h,(x0+(x1-x0)*(i+1)/n)*s.w,y1*s.h] if v else [x0*s.w,(y0+(y1-y0)*i/n)*s.h,x1*s.w,(y0+(y1-y0)*(i+1)/n)*s.h];s.d.rectangle(q,fill=c(a))
        return s
    def t(s,tx,x,y,z,f='d',col='white',out=None,ow=3,sh=None,sd=4,sp=0,vert=0,fit=.92,arc=0):
        z=int(z*S);ft=ImageFont.truetype(f'{F_}/{Fn[f]}.ttf',z);W=[ft.getlength(k)+sp*S for k in tx]
        if not vert and sum(W)>s.w*fit: z=int(z*s.w*fit/sum(W));ft=ImageFont.truetype(f'{F_}/{Fn[f]}.ttf',z);W=[ft.getlength(k)+sp*S for k in tx]
        if vert and z*1.06*len(tx)>s.h*fit: z=int(s.h*fit/1.06/len(tx));ft=ImageFont.truetype(f'{F_}/{Fn[f]}.ttf',z)
        X=x*s.w-sum(W)/2;Y0=y*s.h;P=[]
        for i,k in enumerate(tx):
            if vert: P.append((k,x*s.w,Y0+(i-(len(tx)-1)/2)*z*1.06))
            else:
                u=(X+W[i]/2-x*s.w)/max(sum(W)/2,1);P.append((k,X+W[i]/2,Y0+arc*S*u*u));X+=W[i]
        for ps in ((sh,sd*S),(None,0)):
            if ps[1] and not sh: continue
            for k,a,b in P: s.d.text((a+ps[1],b+ps[1]),k,font=ft,anchor='mm',fill=c(ps[0] or col),stroke_width=ow*S if out or ps[1] and out else 0,stroke_fill=c(ps[0] or out or col))
        return s
    def star(s,x,y,r,col,n=5,q=.45,a0=0): x*=s.w;y*=s.h;r*=S;s.d.polygon([(x+np.sin(a0+i*np.pi/n)*r*(1 if i%2==0 else q),y-np.cos(a0+i*np.pi/n)*r*(1 if i%2==0 else q)) for i in range(2*n)],fill=c(col));return s
    def o(s,x,y,r,col,ry=None,out=None,w=3): x*=s.w;y*=s.h;r*=S;ry=(ry or r/S)*S;s.d.ellipse([x-r,y-ry,x+r,y+ry],fill=c(col) if col else None,outline=c(out) if out else None,width=w*S);return s
    def pl(s,P,col): s.d.polygon([(a*s.w,b*s.h) for a,b in P],fill=c(col));return s
    def wave(s,y,h,col,n=6,ph=0): X=np.linspace(0,1,90);s.d.polygon([(x*s.w,(y+h*np.sin(x*n*6.283+ph))*s.h) for x in X]+[(s.w,s.h),(0,s.h)],fill=c(col));return s
    def moon(s,x,y,r,col,bg): s.o(x,y,r,col);return s.o(x+r*.42*S/s.w,y-r*.25*S/s.h,r*.84,bg)
    def bulbs(s,o,n,m,r=5,col='#fff2c4'):
        for i in range(n):
            for y in (o,s.h/S-o): s.d.ellipse([(o+(s.w/S-2*o)*i/(n-1)-r)*S,(y-r)*S,(o+(s.w/S-2*o)*i/(n-1)+r)*S,(y+r)*S],fill=c(col),outline=c('#7a5a2a'),width=S)
        for i in range(1,m-1):
            for x in (o,s.w/S-o): y=o+(s.h/S-2*o)*i/(m-1);s.d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=c(col),outline=c('#7a5a2a'),width=S)
        return s
    # 絵文字のかわりの 小さな絵
    def ic(s,k,x,y,z):
        X=lambda a:x+a*z*S/s.w
        Y=lambda a:y+a*z*S/s.h
        if k=='pop': [s.o(X(a),Y(b),z*.17,'#fff3cf',out='#d9a94a',w=2) for a,b in((-.28,-.25),(0,-.38),(.28,-.25),(-.12,-.16),(.14,-.18))];s.pl([(X(-.42),Y(-.1)),(X(.42),Y(-.1)),(X(.3),Y(.55)),(X(-.3),Y(.55))],'white');[s.pl([(X(-.42+i*.28),Y(-.1)),(X(-.28+i*.28),Y(-.1)),(X((-.28+i*.28)*.72),Y(.55)),(X((-.42+i*.28)*.72),Y(.55))],'coral') for i in range(3)]
        if k=='ice': s.pl([(X(-.24),Y(0)),(X(.24),Y(0)),(X(0),Y(.62))],'#d9a05a');s.o(X(0),Y(-.42),z*.2,'pink');s.o(X(-.13),Y(-.12),z*.21,'white');s.o(X(.14),Y(-.12),z*.21,'mint')
        if k=='wheel':
            s.o(X(0),Y(0),z*.46,None,out='cream',w=3);s.o(X(0),Y(0),z*.08,'gold')
            for i in range(10): a=i*.6283;s.d.line([X(0)*s.w,Y(0)*s.h,X(.46*np.cos(a))*s.w,Y(.46*np.sin(a))*s.h],fill=c('cream'),width=2*S);s.o(X(.46*np.cos(a)),Y(.46*np.sin(a)),z*.075,['coral','must','mint','sky','pink'][i%5])
        if k=='candy': s.d.line([X(0)*s.w,Y(.1)*s.h,X(0)*s.w,Y(.7)*s.h],fill=c('#e8d9b8'),width=int(z*.07*S));[s.o(X(0),Y(-.15),z*r,q) for r,q in((.36,'coral'),(.29,'white'),(.22,'coral'),(.15,'white'),(.08,'coral'))]
        if k=='whale': s.d.pieslice([X(-.6)*s.w,Y(-.45)*s.h,X(.45)*s.w,Y(.5)*s.h],0,180,fill=c('navy'));s.pl([(X(.36),Y(.05)),(X(.6),Y(-.36)),(X(.8),Y(-.2)),(X(.44),Y(.2))],'navy');s.o(X(-.36),Y(.14),z*.035,'white');s.pl([(X(-.2),Y(-.05)),(X(-.32),Y(-.4)),(X(-.2),Y(-.3)),(X(-.06),Y(-.4))],'sky')
        if k=='horse':
            s.d.line([X(0)*s.w,Y(-.7)*s.h,X(0)*s.w,Y(.7)*s.h],fill=c('gold'),width=int(z*.05*S));s.o(X(0),Y(.05),z*.3,'white',ry=z*.17);s.pl([(X(.16),Y(.05)),(X(.3),Y(-.38)),(X(.5),Y(-.22)),(X(.34),Y(-.16)),(X(.3),Y(.12))],'white');[s.pl([(X(a),Y(.1)),(X(a+.08),Y(.1)),(X(a+b),Y(.5)),(X(a+b-.05),Y(.5))],'white') for a,b in((-.26,-.1),(-.16,.02),(.1,.02),(.18,.16))];s.pl([(X(-.28),Y(-.05)),(X(-.5),Y(.1)),(X(-.42),Y(.3)),(X(-.24),Y(.1))],'coral');s.pl([(X(-.1),Y(-.13)),(X(.12),Y(-.13)),(X(.08),Y(.1)),(X(-.08),Y(.1))],'coral')
        if k=='ghost': s.o(X(0),Y(-.1),z*.32,'white',ry=z*.36);s.pl([(X(-.32),Y(-.1)),(X(.32),Y(-.1)),(X(.36),Y(.5)),(X(.18),Y(.36)),(X(0),Y(.52)),(X(-.18),Y(.36)),(X(-.36),Y(.5))],'white');s.o(X(-.12),Y(-.12),z*.05,'ink',ry=z*.08);s.o(X(.12),Y(-.12),z*.05,'ink',ry=z*.08)
        if k=='car': s.d.rounded_rectangle([X(-.6)*s.w,Y(-.1)*s.h,X(.6)*s.w,Y(.28)*s.h],int(z*.1*S),fill=c('coral'));s.pl([(X(-.2),Y(-.1)),(X(-.08),Y(-.38)),(X(.2),Y(-.38)),(X(.32),Y(-.1))],'navy');[s.o(X(a),Y(.3),z*.17,'ink',out='white',w=2) for a in(-.36,.36)]
        if k=='coaster': xs=np.linspace(-.7,.7,40);s.d.line([(X(a)*s.w,Y(-.3*np.sin(a*4.2)*(1.1-a*.5))*s.h) for a in xs],fill=c('cream'),width=int(z*.07*S),joint='curve');[s.d.line([X(a)*s.w,Y(-.3*np.sin(a*4.2)*(1.1-a*.5))*s.h,X(a)*s.w,Y(.55)*s.h],fill=c('cream'),width=S*2) for a in xs[::4]];s.o(X(.32),Y(-.42),z*.12,'must')
        if k=='gun': s.o(X(0),Y(0),z*.45,'white');s.o(X(0),Y(0),z*.33,'coral');s.o(X(0),Y(0),z*.2,'white');s.o(X(0),Y(0),z*.09,'coral')
        if k=='ring': [s.o(X(a),Y(b),z*.26,None,out=q,w=6) for a,b,q in((-.28,.1,'must'),(.04,-.12,'coral'),(.32,.12,'sky'))]
        if k=='crepe': s.pl([(X(-.34),Y(-.2)),(X(.34),Y(-.2)),(X(.02),Y(.65))],'#e6b56b');[s.o(X(a),Y(-.26),z*.15,q) for a,q in((-.22,'white'),(0,'white'),(.22,'white'))];s.o(X(-.06),Y(-.42),z*.1,'coral');s.o(X(.16),Y(-.4),z*.09,'coral')
        if k=='cup': s.d.rounded_rectangle([X(-.3)*s.w,Y(-.12)*s.h,X(.24)*s.w,Y(.4)*s.h],int(z*.12*S),fill=c('white'));s.o(X(.3),Y(.1),z*.13,None,out='white',w=4);[s.d.line([X(a)*s.w,Y(-.24)*s.h,X(a+.06)*s.w,Y(-.5)*s.h],fill=c('white'),width=3*S) for a in(-.15,.02)]
        if k=='pad': s.d.rounded_rectangle([X(-.5)*s.w,Y(-.25)*s.h,X(.5)*s.w,Y(.3)*s.h],int(z*.2*S),fill=c('white'));s.o(X(.28),Y(-.02),z*.08,'coral');s.o(X(.12),Y(.12),z*.08,'teal');s.d.rectangle([X(-.36)*s.w,Y(-.02)*s.h,X(-.12)*s.w,Y(.06)*s.h],fill=c('ink'));s.d.rectangle([X(-.28)*s.w,Y(-.12)*s.h,X(-.2)*s.w,Y(.16)*s.h],fill=c('ink'))
        if k=='dog': s.o(X(0),Y(.06),z*.5,'#dba05c',ry=z*.2);s.o(X(0),Y(-.05),z*.56,'#b5452e',ry=z*.11);s.d.line([(X(a)*s.w,Y(-.06+.05*np.sin(a*22))*s.h) for a in np.linspace(-.45,.45,40)],fill=c('must'),width=int(z*.05*S))
        if k=='cam': s.d.rounded_rectangle([X(-.45)*s.w,Y(-.22)*s.h,X(.45)*s.w,Y(.34)*s.h],int(z*.07*S),fill=c('white'));s.o(X(0),Y(.06),z*.2,'navy');s.o(X(0),Y(.06),z*.1,'sky')
        if k=='stamp': s.o(X(0),Y(0),z*.42,None,out='coral',w=5);s.star(X(0),Y(0),z*.28,'coral')
        return s
D={}
def add(n,a): D[n]=a.im.resize((a.w//S,a.h//S),Image.LANCZOS)
add('gate',A(1500,250,None).t('しおあかり遊園',.5,.42,170,'p','#fff0c8','#8c2f22',9,'#3a1410',9,8).t('SHIOAKARI  PARK',.5,.88,38,'w','gold','#3a1410',4))
def shop(n,w,h,bg,fg,tx,f,ic=None,sub=None,bd=None,ray=None):
    a=A(w,h,bg)
    if ray: a.rays(.5,1.2,ray,None,30)
    a.border(bd or fg,9,4,14).border(bd or fg,16,1,10);x=.5
    if ic: a.ic(ic,.118 if w>h*2.4 else .2,.52,h*(.44 if ic in('coaster','car','whale','dog','ring') else .56));x=.585 if w>h*2.4 else .6
    a.t(tx,x,.44 if sub else .5,h*(.52 if sub else .6),f,fg,sh=None,fit=.70 if ic else .86)
    if sub: a.t(sub,x,.80,h*.15,'Z',fg,fit=.68)
    add(n,a)
shop('pop',560,150,'coral','white','ポップコーン','d','pop','できたて 塩・キャラメル',ray='#d5503d')
shop('miya',560,150,'navy','gold','観覧堂','k','wheel','おみやげ と 小間物')
shop('cam',560,150,'teal','cream','くじら写真館','r','whale','一枚 すぐ 仕上げ')
shop('ame',560,150,'pink','plum','灯り飴','p','candy','りんご・ぶどう・いちご',ray='#efaab2')
shop('crepe',560,150,'must','brown','クレープ ひなた','y','crepe')
shop('kissa',560,150,'brown','cream','喫茶 まわり道','k','cup','珈琲・くりーむそーだ')
shop('toy',560,150,'plum','gold','星くず玩具店','d','stamp',None,ray='#6b3a5e')
shop('ice',560,150,'sky','navy','氷菓 しろくま号','r','ice')
shop('dog',560,150,'cream','coral','波止場ドッグ','d','dog','揚げたて ポテト あります')
shop('info',560,150,'green','cream','ご案内・迷子','Z',None,'INFORMATION')
shop('ticket',420,120,'coral','cream','のりもの券','d')
shop('wheel',760,190,'navy','cream','大観覧車 月のわ','k','wheel','ひとまわり 約三分　てっぺんで 海が 見えます')
shop('coaster',760,190,'coral','cream','うみかぜコースター','d','coaster','最高時速 八十六キロ・宙返り 一回',ray='#d5503d')
shop('carou',620,160,'plum','gold','メリーゴーラウンド','k','horse')
shop('kart',760,170,'must','ink','すっとびカート','d','car',ray='#eab843')
shop('game',620,160,'teal','must','遊技場 あそび番','d','pad',ray='#1c7c7a')
shop('kisetsu',420,120,'must','brown','旬の屋台','p',None,'いまだけの 味');shop('shoot',420,120,'cream','coral','射的','p','gun');shop('ring',420,120,'cream','teal','わなげ','p','ring')
a=A(620,240,'#17131c').t('朧館',.5,.44,150,'k','#c9d3c4',sh='#5a1420',sd=5,sp=30).t('おぼろやかた ― お化け屋敷',.5,.86,26,'k','#a33a3a');add('obake',a)
def arrow(n,tx,col,d=1): a=A(420,84,col);a.border('cream',5,2,8).t(tx,.5-.05*d,.5,46,'Z','cream',fit=.72);x=.92 if d>0 else .08;a.pl([(x-.045*d,.26),(x+.035*d,.5),(x-.045*d,.74)],'gold');add(n,a)
for n,t_,k,d in(('a_wheel','大観覧車','navy',-1),('a_coaster','コースター','coral',1),('a_carou','メリーゴーラウンド','plum',-1),('a_kart','カート','#a8741a',1),('a_obake','お化け屋敷','ink',-1),('a_game','遊技場','teal',-1),('a_gate','出入口','green',1),('a_wc','お手洗い','navy',1)): arrow(n,t_,k,d)
def menu(n,ti,L,bg='#26302b',fg='#f3ecd8'):
    a=A(250,360,bg).border(fg,7,2,6).t(ti,.5,.1,34,'y','must')
    for i,(x,p) in enumerate(L): y=.24+i*.70/len(L);a.t(x,.38,y,23,'y',fg,fit=.62);a.t(p,.83,y,21,'y','#f0b9a0')
    add(n,a)
menu('m_pop','おしながき',[('しお','2枚'),('キャラメル','3枚'),('のりしお','2枚'),('夜だけ 星粉','4枚')]);menu('m_ice','こおり菓子',[('みるく','2枚'),('はっか','2枚'),('そうだ','3枚'),('しろくま','4枚')]);menu('m_dog','あつあつ',[('波止場ドッグ','3枚'),('ポテト','2枚'),('らむね','1枚')]);menu('m_kissa','本日',[('くりーむそーだ','3枚'),('ぷりん','3枚'),('珈琲','2枚')]);menu('m_crepe','くれーぷ',[('いちご','3枚'),('ばなな','3枚'),('ばた砂糖','2枚')])
a=A(300,430,'#1a2850').rays(.5,.32,'#22356a',None,26);[a.star(rng.random(),rng.random()*.5,rng.uniform(3,9),'gold',4,.25) for _ in range(26)];a.wave(.82,.012,'#122042',3);a.t('ひかりの行列',.5,.62,46,'p','gold','#0e1530',4).t('毎晩 七時 大通り',.5,.75,24,'Z','cream');a.ic('horse',.5,.33,150);a.border('gold',6,2,4);add('p_parade',a)
a=A(300,430,'#0f1a33')
for x,y,r,k in((.32,.24,80,'coral'),(.72,.18,58,'must'),(.62,.42,66,'sky')):
    for i in range(26): t=i/26*6.283;[a.o(x+np.cos(t)*r*q/300,y+np.sin(t)*r*q/430,1.2+2.2*q,k) for q in(.3,.5,.68,.84,1)]
a.wave(.74,.01,'#1d3a5c',4).t('海の花火',.5,.66,60,'k','white').t('毎晩 八時半 西の海',.5,.86,24,'Z','cream').border('cream',6,2,4);add('p_hanabi',a)
a=A(300,430,'cream').stripe('#eedcb4',12).o(.5,.4,104,'coral').ic('coaster',.5,.4,150).t('叫べ',.5,.1,58,'d','coral').t('うみかぜコースター',.5,.75,34,'d','navy').t('手を はなせるか',.5,.86,25,'Z','coral').border('coral',6,3,4);add('p_coaster',a)
a=A(300,430,'mint').wave(.7,.02,'teal',2).ic('whale',.5,.42,150).t('くじら写真館',.5,.14,36,'r','navy').t('思い出を 一枚',.5,.86,28,'y','cream').border('white',6,3,4);add('p_cam',a)
a=A(300,430,'white').t('判こ集め',.5,.12,54,'p','coral');[a.ic('stamp',.26+.24*(i%3),.36+.17*(i//3),66) for i in range(9)];a.t('九つ そろうと 良いことが',.5,.90,22,'Z','navy').border('coral',6,2,4);add('p_stamp',a)
a=A(300,300,'white').border('coral',6,5,20).t('この高さより',.5,.16,30,'Z','coral').t('低い方は 乗れません',.5,.29,27,'Z','coral').t('120',.5,.55,100,'d','navy').t('cm',.87,.70,24,'d','navy').wave(.84,.02,'sky',3);add('height',a)
a=A(300,200,'must').stripe('ink',18,0,1,.0,.12).stripe('ink',18,0,1,.88,1).t('関係者以外',.5,.36,42,'Z','ink').t('立入禁止',.5,.64,54,'d','ink');add('stop',a)
a=A(260,90,'teal').border('cream',4,2,8).t('のりば',.5,.5,54,'d','cream');add('nori',a);a=A(260,90,'#8a3b34').border('cream',4,2,8).t('でぐち',.5,.5,54,'d','cream');add('deg',a)
a=A(200,200,'navy').o(.3,.27,20,'white').pl([(.18,.4),(.42,.4),(.38,.84),(.22,.84)],'white').o(.7,.27,20,'pink').pl([(.63,.4),(.77,.4),(.86,.7),(.54,.7)],'pink').pl([(.62,.7),(.78,.7),(.76,.84),(.64,.84)],'pink');add('wc',a)
for n,tx,bg,fg in(('n1','氷','white','sky'),('n2','射的','coral','white'),('n3','わなげ','teal','white'),('n4','あげぱん','must','brown'),('n5','らむね','sky','navy'),('n6','金魚','white','coral')): a=A(110,330,bg);a.t(tx,.5,.5,84,'p',fg,vert=1,fit=.86).stripe(fg,2,0,1,0,.05).pl([(0,.96),(1,.96),(1,1),(0,1)],fg);add(n,a)
# 本や 箱の ならび（店の 窓の中）
def shelf(n,kind,bg):
    a=A(480,300,bg)
    for r in range(3):
        y=.30+.33*r;a.pl([(0,y),(1,y),(1,y+.03),(0,y+.03)],'#6b4a30');x=.02
        while x<.95:
            w=rng.uniform(.045,.10);h=rng.uniform(.13,.24);k=['coral','teal','must','navy','pink','cream','mint','plum','sky','orange'][rng.integers(10)]
            if kind=='toy' and rng.random()<.5: a.o(x+w/2,y-w*.8,w*.5*480,k);a.o(x+w/2,y-w*.8-w*1.0,w*.32*480,k);a.o(x+w*.36,y-w*2.0,w*.06*480,'ink');a.o(x+w*.64,y-w*2.0,w*.06*480,'ink')
            elif kind=='jar': a.pl([(x,y),(x+w,y),(x+w,y-h),(x,y-h)],'#dfe9e4');[a.o(x+rng.uniform(.15,.85)*w,y-rng.uniform(.03,.8)*h,6,k) for _ in range(26)];a.pl([(x+.1*w,y-h),(x+.9*w,y-h),(x+.9*w,y-h-.03),(x+.1*w,y-h-.03)],'must')
            else: a.pl([(x,y),(x+w,y),(x+w,y-h),(x,y-h)],k);a.pl([(x+w*.15,y-h*.35),(x+w*.85,y-h*.35),(x+w*.85,y-h*.7),(x+w*.15,y-h*.7)],'cream');a.star(x+w/2,y-h*.52,w*110,k)
            x+=w+rng.uniform(.004,.02)
    im=np.array(a.im.convert('RGB')).astype('f4');g=np.linspace(0,1,im.shape[0])[:,None];sh=.55+.45*np.abs(np.sin((g*3.03+.05)*np.pi))**.5;a.im=Image.fromarray(np.clip(im*sh[...,None],0,255).astype('u1')).convert('RGBA');add(n,a)
# 店ごとの 棚：奥の 板・3段・その店の 品物
def shop_(n,kind,bg,wood='#8a5f3c'):
    a=A(480,300,bg);R=np.random.default_rng(len(kind)*31+7);P=a.pl;al=a.w/a.h
    for i in range(12): P([(i/12,0),(i/12+.004,0),(i/12+.004,1),(i/12,1)],'#00000022' if 0 else wood)
    def box(x,y,w,h,k,lid=None): P([(x,y),(x+w,y),(x+w,y-h),(x,y-h)],k);P([(x+w*.86,y),(x+w,y),(x+w,y-h),(x+w*.86,y-h)],'#00000000' if 0 else lid or k)
    def ball(x,y,r,k,hi='white'): a.o(x,y,r*480,k);a.o(x-r*.3,y-r*.35*al,r*480*.24,hi)
    def jar(x,y,w,h,k,lid='must'): box(x,y,w,h,'#dfeae6');[a.o(x+w*R.uniform(.15,.85),y-h*R.uniform(.06,.80),w*480*.10,k) for _ in range(30)];box(x+w*.08,y-h,w*.84,.03,lid);P([(x+w*.12,y-.02),(x+w*.2,y-.02),(x+w*.2,y-h*.9),(x+w*.12,y-h*.9)],'#ffffff')
    def bottle(x,y,w,h,k): box(x,y,w,h*.66,k);P([(x,y-h*.66),(x+w,y-h*.66),(x+w*.66,y-h*.82),(x+w*.34,y-h*.82)],k);box(x+w*.34,y-h*.8,w*.32,h*.2,'cream');box(x,y-h*.16,w,h*.28,'cream');a.o(x+w/2,y-h*.30,w*480*.2,k)
    def frame(x,y,w,h,ic,k): box(x,y,w,h,'gold');box(x+w*.07,y-h*.07,w*.86,h*.86,k);a.ic(ic,x+w/2,y-h/2,int(min(w*480,h*300)*.66))
    def bear(x,y,r,k): ball(x,y-r*al,r,k,k);ball(x,y-r*2.5*al,r*.78,k,k);[a.o(x+q*r*.62,y-r*3.15*al,r*480*.30,k) for q in(-1,1)];[a.o(x+q*r*.28,y-r*2.6*al,r*480*.10,'ink') for q in(-1,1)];a.o(x,y-r*2.3*al,r*480*.20,'cream');a.o(x,y-r*.9*al,r*480*.5,'cream')
    def cup(x,y,w,k): P([(x,y-.09),(x+w,y-.09),(x+w*.82,y),(x+w*.18,y)],k);a.o(x+w*1.05,y-.05,w*480*.22,k);a.o(x+w*1.05,y-.05,w*480*.11,bg);P([(x-w*.15,y),(x+w*1.15,y),(x+w*1.1,y-.015),(x-w*.1,y-.015)],'white')
    def tub(x,y,w,h,k): [P([(x+w*(.10+.8*i/6),y),(x+w*(.10+.8*(i+1)/6),y),(x+w*(i+1)/6,y-h),(x+w*i/6,y-h)],k if i%2 else 'white') for i in range(6)];[a.o(x+w*R.uniform(.05,.95),y-h-R.uniform(-.01,.045),w*480*.13,['#fff2c8','#ffe6a0'][i%2]) for i in range(14)]
    cl=['coral','teal','must','navy','pink','mint','plum','sky','orange']
    for r in range(3):
        y=.31+.325*r;P([(0,y),(1,y),(1,y+.030),(0,y+.030)],'#b98a58');P([(0,y+.030),(1,y+.030),(1,y+.05),(0,y+.05)],'#3a2416');x=.02
        while x<.95:
            k=cl[R.integers(9)];z=R.random();w=.07;g=.018
            if kind=='pop': 
                if r==1: jar(x,y,w,.18,['#fff2c8','#c8803a','#e8b0b8','#9ac07a'][int(x*14)%4],'coral')
                else: tub(x,y,w,.16+.02*(int(x*13)%2),['coral','coral','sky'][r])
            elif kind=='gift':
                if r==0 and z<.6: w=.12;frame(x,y,w,.23,['wheel','coaster','whale','horse'][R.integers(4)],['sky','cream','pink','mint'][R.integers(4)])
                elif z<.5: ball(x+w/2,y-.075,w*.42,'#bfe4ee');P([(x+.005,y),(x+w-.005,y),(x+w-.012,y-.035),(x+.012,y-.035)],'brown')
                else: w=.085;box(x,y,w,.11,k);box(x,y-.11,w,.03,'gold');a.star(x+w/2,y-.055,13,'cream')
            elif kind=='cam':
                if r<2: w=.13+.05*(z>.5);frame(x,y,w,.25,['wheel','coaster','whale','horse','stamp'][R.integers(5)],['sky','navy','cream','pink','must'][R.integers(5)])
                else: w=.10;box(x,y,w,.11,'ink');box(x+w*.3,y-.11,w*.4,.03,'ink');a.o(x+w/2,y-.055,w*480*.33,'#8a8a90');a.o(x+w/2,y-.055,w*480*.22,'#20303c');box(x,y-.075,w*.16,.02,'coral')
            elif kind=='cafe':
                if r==0: w=.062;jar(x,y,w,.19,['#4a2a1a','#7a4a2a','#2a1a12'][R.integers(3)],'brown')
                elif r==1: w=.075;cup(x,y,w*.72,['white','teal','coral','cream'][int(x*13)%4])
                else: w=.13;P([(x+.01,y-.02),(x+w-.01,y-.02),(x+w-.01,y-.10),(x+.01,y-.10)],['#fff4e4','#7a4428','#f2b8c0'][int(x*8)%3]);[a.o(x+.02+.022*i,y-.115,7,'coral') for i in range(5)];P([(x,y),(x+w,y),(x+w,y-.02),(x,y-.02)],'white')
            elif kind=='toy':
                if z<.42: w=.10;bear(x+w/2,y,.036,['#c89058','pink','sky','cream','lav'][R.integers(5)])
                elif z<.6: ball(x+w/2,y-.055,w*.45,k)
                elif z<.8: w=.075;box(x,y,w,.10,k);box(x+.012,y-.10,w-.024,.07,'must');[a.o(x+w*q,y-.14,4,'ink') for q in(.35,.65)];box(x+w*.45,y-.17,.008,.03,'coral')
                else: w=.09;box(x,y,w,.17,k);a.star(x+w/2,y-.085,20,'cream')
            elif kind=='info':
                if r==0: w=.16;frame(x,y,w,.25,['wheel','horse','whale','coaster'][int(x*6)%4],'cream')
                else: w=.066;box(x,y,w,.19,['cream','mint','sky','pink','must'][R.integers(5)]);a.ic(['wheel','coaster','horse','whale'][R.integers(4)],x+w/2,y-.12,24);box(x+.01,y-.03,w-.02,.012,'navy')
            elif kind=='ice':
                if r==1: w=.12;frame(x,y,w,.24,'whale',['sky','mint','pink'][int(x*8)%3])
                else: w=.05;bottle(x,y,w,.24,['coral','sky','green','must','plum','pink'][int(x*16)%6])
            elif kind=='crepe':
                if r==0: jar(x,y,w,.17,['coral','must','plum','orange'][int(x*12)%4],'cream')
                else: w=.13;[a.o(x+.02+.022*(i%5)+.01*(i//5),y-.055-.035*(i//5),7.5,['coral','must','green'][(int(x*7)+r)%3]) for i in range(12)];P([(x,y-.045),(x+w,y-.045),(x+w*.9,y),(x+w*.1,y)],'#c89a5c')
            elif kind=='ame':
                q=['#c81f2a','#5a2a80','#d8425a','#e8902a','#3a8a5a'][(int(x*15)+r)%5]
                if r==2: jar(x,y,w,.18,q,'pink')
                else: w=.056;box(x+w*.44,y,.007,.13,'cream');ball(x+w/2,y-.16,w*.44,q)
            elif kind=='dog':
                if r==0: w=.05;bottle(x,y,w,.24,['#8fd0c8','coral','must'][int(x*16)%3])
                elif r==1: w=.115;P([(x,y),(x+w,y),(x+w*.94,y-.075),(x+w*.06,y-.075)],'#d89a52');P([(x-.004,y-.055),(x+w+.004,y-.055),(x+w,y-.095),(x+.002,y-.095)],'#a83c22')
                else: tub(x,y,w,.13,'must')
            elif kind=='tick':
                w=.23;box(x,y,w,.24,['navy','teal','coral','plum'][(int(x*4)+r)%4]);box(x+.01,y-.018,w-.02,.204,'cream');a.ic(['wheel','coaster','horse','whale'][(int(x*4)+r)%4],x+.05,y-.12,44);[box(x+.10,y-.05-.05*q,.11,.018,['navy','coral'][q%2]) for q in range(4)]
            x+=w+g+R.uniform(0,.008)
    im=np.array(a.im.convert('RGB')).astype('f4');yy=np.linspace(0,1,im.shape[0])[:,None];sh=np.ones_like(yy)
    for r in range(3): t=(yy-(.31+.325*r-.29))/.29;sh=np.where((t>0)&(t<1),np.minimum(1,.62+1.3*t),sh)
    im*=sh[...,None];a.im=Image.fromarray(np.clip(im,0,255).astype('u1')).convert('RGBA');add(n,a)
for n,k,b in(('s_pop','pop','#c8584a'),('s_gift','gift','#3f5f78'),('s_cam','cam','#5f8a84'),('s_cafe','cafe','#7a5238'),('s_toy','toy','#8a6aa8'),('s_info','info','#5f8a6a'),('s_ice','ice','#8ec4d8'),('s_crepe','crepe','#e0b050'),('s_ame','ame','#d88a98'),('s_dog','dog','#b8503c'),('s_tick','tick','#8a7a50')): shop_(n,k,b)
# 大通りの 入口の 壁画（昼の 海と 観覧車／夜の くじらと 行列）
def band(a,y0,y1,cs):
    n=len(cs)-1;Y0,Y1=int(y0*a.h),int(y1*a.h);P=[np.array([int(c(k)[j:j+2],16) for j in(1,3,5)],float) for k in cs]
    for y in range(Y0,Y1): t=(y-Y0)/(Y1-Y0)*n;k=min(int(t),n-1);q=P[k]*(1-t+k)+P[k+1]*(t-k);a.d.line([0,y,a.w,y],fill=tuple(int(v) for v in q))
def wheel_(a,x,y,r,rim,cab):
    X,Y=x*a.w,y*a.h;R=r*a.h;L=lambda p,q,w,k:a.d.line([*p,*q],fill=c(k),width=int(w*S))
    for i in range(16): t=i*np.pi/8;L((X,Y),(X+R*np.cos(t),Y+R*np.sin(t)),1.6,rim);L((X+R*.62*np.cos(t),Y+R*.62*np.sin(t)),(X+R*np.cos(t+.196),Y+R*np.sin(t+.196)),1,rim)
    for q,w in((1,4),(.92,2),(.62,2),(.12,6)): a.d.ellipse([X-R*q,Y-R*q,X+R*q,Y+R*q],outline=c(rim),width=int(w*S))
    for d in(-1,1): a.d.polygon([(X,Y),(X+d*R*.52,Y+R*1.42),(X+d*R*.60,Y+R*1.42),(X+d*4*S,Y)],fill=c(rim))
    for i in range(16): t=i*np.pi/8;u,v=X+R*np.cos(t),Y+R*np.sin(t);e=R*.072;a.d.rounded_rectangle([u-e,v,u+e,v+e*1.7],int(e*.5),fill=c(cab[i%len(cab)]));a.d.rectangle([u-e*.7,v+e*.35,u+e*.7,v+e*.85],fill=c('cream'))
def hills(a,y,h,k,ph): X=np.linspace(0,1,160);a.d.polygon([(x*a.w,(y-h*(.5+.32*np.sin(x*5+ph)+.18*np.sin(x*13+ph*2)))*a.h) for x in X]+[(a.w,a.h),(0,a.h)],fill=c(k))
a=A(780,470,'cream');band(a,0,.72,['#5fb0bd','#a5d2c4','#f3dfae','#f0b77c']);a.o(.27,.52,58,'#fff0c4').o(.27,.52,47,'#ffd98a')
for x,y,r in((.12,.16,26),(.17,.14,34),(.23,.17,24),(.56,.10,22),(.61,.08,30),(.67,.11,20)): a.o(x,y,r*1.5,'#fbf3df',ry=r*.62)
hills(a,.70,.16,'#7fae9c',.6);hills(a,.72,.10,'#4f8a80',2.2)
xs=np.linspace(-.02,.52,90);cy=lambda x:.56-.17*np.sin(x*15.5+.4)*(1-x*.9)
for x in xs[::5]: a.d.line([x*a.w,cy(x)*a.h,x*a.w,.80*a.h],fill=c('#fbf3df'),width=3*S)
for d_,w,k in((0,9,'coral'),(.012,3,'#8f2f26')): a.d.line([(x*a.w,(cy(x)+d_)*a.h) for x in xs],fill=c(k),width=w*S,joint='curve')
wheel_(a,.74,.42,.29,'#fbf3df',['coral','must','teal','pink','navy'])
a.wave(.78,.012,'#2f8f97',5,.3).wave(.83,.013,'#1f7480',4,1.2).wave(.89,.014,'#175866',5,2.).wave(.95,.012,'#103f4c',4,.6)
for i in range(26): x,y=rng.random(),rng.uniform(.80,.97);a.d.line([x*a.w,y*a.h,(x+.02)*a.w,y*a.h],fill=c('#9fd6cf'),width=int(1.6*S))
for x,y,z in((.36,.20,9),(.41,.16,7),(.45,.22,6)): a.d.line([((x-z*.0022)*a.w,(y-.012)*a.h),(x*a.w,y*a.h),((x+z*.0022)*a.w,(y-.012)*a.h)],fill=c('white'),width=int(2.4*S),joint='curve')
a.pl([(.15,.80),(.27,.80),(.25,.85),(.17,.85)],'#fbf3df').pl([(.205,.60),(.205,.78),(.275,.78)],'white').pl([(.198,.64),(.198,.78),(.150,.78)],'coral')
a.t('ようこそ 海の そばの 遊園地へ',.5,.93,30,'k','#fff3d4','#103f4c',4).border('#fbf3df',7,5,6);add('mu_a',a)
a=A(780,470,'#14224a');band(a,0,.80,['#101b40','#1f3268','#3f4a86','#8a6a96']);[a.star(rng.random(),rng.random()*.6,rng.uniform(1.6,5.5),['cream','#ffe7a6','#cfe0ff'][i%3],4,.28) for i in range(90)]
a.o(.86,.17,40,'#fff2cc').o(.885,.155,34,'#1b2c5e')
for x,y,r,k in((.13,.22,62,'coral'),(.30,.12,44,'must'),(.66,.15,50,'sky')):
    for i in range(24): t=i/24*6.283;[a.o(x+np.cos(t)*r*q/780,y+np.sin(t)*r*q/470,.9+1.9*q,k) for q in(.35,.55,.75,.9,1)]
hills(a,.80,.12,'#26305e',1.4)
X0=np.linspace(0,1,60);B=[(.20+.50*t,.50-.20*np.sin(np.pi*min(1,t*1.18))**.8) for t in X0];a.d.polygon([(x*a.w,y*a.h) for x,y in B]+[(.70*a.w,.50*a.h)]+[((.70-.50*t)*a.w,(.50+.17*np.sin(np.pi*t)**.7)*a.h) for t in X0],fill=c('#4f86b8'))
a.d.polygon([((.70-.50*t)*a.w,(.52+.15*np.sin(np.pi*t)**.7)*a.h) for t in X0]+[(x*a.w,(y+.20)*a.h) for x,y in [(.22,.36),(.40,.37),(.60,.34)]],fill=c('#d6e6ea'));a.pl([(.67,.50),(.76,.36),(.72,.29),(.79,.33),(.86,.27),(.83,.37),(.72,.55)],'#4f86b8').o(.29,.49,6,'ink').o(.288,.485,2,'white').pl([(.40,.55),(.47,.70),(.50,.68),(.47,.54)],'#3c6c9c')
for i in range(5): x=.33+.09*i;a.d.line([x*a.w,.34*a.h,x*a.w,.20*a.h],fill=c('gold'),width=int(1.5*S));a.o(x,.20,8,['coral','must','mint','pink','sky'][i])
a.pl([(.36,.33),(.56,.33),(.53,.24),(.39,.24)],'coral').pl([(.34,.25),(.58,.25),(.46,.13)],'must').star(.46,.115,12,'cream')
a.wave(.80,.012,'#233a6c',5,.3).wave(.86,.013,'#1a2d58',4,1.2).wave(.93,.012,'#121f42',5,2.)
for i in range(13): x=.05+i*.075;a.o(x,.80+.012*np.sin(i*2.),9,'#ffd884').o(x,.80+.012*np.sin(i*2.),5,'#fff4d0');a.d.line([x*a.w,.83*a.h,x*a.w,.90*a.h],fill=c('#ffd884'),width=int(1.4*S))
a.t('夜は くじらが 空を およぐ',.5,.935,30,'k','#ffe9b8','#0d1735',4).border('#e5c47a',7,5,6);add('mu_b',a)
# 遊技機の 画面・台
for i,(bg,k) in enumerate((('#0c1030','pad'),('#200a2a','car'),('#04221f','whale'),('#2a0c0c','ghost'))):
    a=A(200,150,bg);[a.o(rng.random(),rng.random(),rng.uniform(1,2.5),['sky','pink','must','white'][rng.integers(4)]) for _ in range(40)];a.ic(k,.5,.5,80).t(['はじめる','うみみち','くじら撃','おぼろ'][i],.5,.88,20,'d','must');add(f'g{i}',a)
# 詰める
Zs=3072;Zh=3584;im=Image.new('RGBA',(Zs,Zh),(128,128,128,0));sky=np.full(Zs,4);T={};hh=0
for n in sorted(D,key=lambda n:(-D[n].height,-D[n].width)):
    w,h=D[n].size;best=None
    for x in range(4,Zs-w-6,4):
        y=int(sky[x:x+w+8].max())
        if best is None or y<best[1]: best=(x,y)
    x,y=best
    if y+h>Zh-4: raise SystemExit(f'入らない {n} {y}')
    im.paste(D[n],(x,y));sky[x:x+w+8]=y+h+8;T[n]=[x/Zs,y/Zh,(x+w)/Zs,(y+h)/Zh,w/h];hh=max(hh,y+h)
print('使った 高さ',hh);a=np.array(im);al=a[...,3];rgb=a[...,:3].astype('f4')
# 筆の むら・日焼け
n=cv2.resize(rng.random((160,160)).astype('f4'),(Zs,Zh),interpolation=cv2.INTER_CUBIC);n2=cv2.resize(rng.random((40,700)).astype('f4'),(Zs,Zh),interpolation=cv2.INTER_LINEAR);rgb=rgb*(.93+.08*n+.05*n2)[...,None]*.97+6;b=cv2.dilate(np.where(al[...,None]>0,rgb,0).astype('f4'),np.ones((9,9)));rgb=np.where(al[...,None]>0,rgb,b)
Image.fromarray(np.clip(np.dstack([rgb,al]),0,255).astype('u1')).save(O+'/sign.webp',quality=88,exact=True);json.dump(T,open(os.path.dirname(os.path.abspath(__file__))+'/sign.json','w'))
if len(sys.argv)>3: q=Image.new('RGB',(Zs,Zh),(90,110,130));q.paste(im,(0,0),im);q.resize((1300,1950)).save(sys.argv[3])
