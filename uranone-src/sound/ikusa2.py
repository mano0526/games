# 戦闘曲の 作り直し その2（第3〜5章）。書き方は ikusa.py と 同じ
from ikusa import *
import ikusa
dn=lambda q,n=12:[(k-n if k!='-' else k,d) for k,d in q]
SC['maj']=(0,2,4,5,7,9,11); SC['dor']=(0,2,3,5,7,9,10)
KB=ONE('VSCO 1 Percussion/drums/bass/bdrum_muted_ff_1.wav',.5,1.2); BIG=ONE('VSCO 1 Percussion/drums/bass/bdrum_fff_1.wav',1.6,.85); XY=lambda:I.mrb

def battle3(o):   # あらしの 甲板：3連の 速い 踊り。足ぶみ・スプーン・手風琴と バイオリン
    s=Song('battle3',168,48)
    buses(s,'a',dict(bd=dict(g=1.,rv='room',rg=.2),sp=dict(g=.6,rv='room',rg=.2,p=.35),ac=dict(g=.75,rv='room',rg=.2,p=-.3,w=1),cb=dict(g=1.,rv='room',rg=.15),cl_=dict(g=.8,rv='room',rg=.25,w=1)))
    buses(s,'b',dict(vn=dict(g=.95,rv='room',rg=.28,p=.12),fl=dict(g=.45,rv='room',rg=.3,p=-.15),am=dict(g=2.2,rv='room',rg=.2,p=-.2),hn=dict(g=.8,rv='hall',rg=.3),vc=dict(g=.7,rv='hall',rg=.25),cr=dict(g=.35,rv='hall',rg=.25)))
    A=bars('Em D Em Bm Em D G~D Em'); B=bars('G D Em Bm C G D Em'); ch=A+A+B+A+B+A
    for i in range(48):
        if 24<=i<32:   # 足ぶみと 手拍子だけ
            hit(s,'bd',BIG,'x|0|x|0',i*4,1,.9); hit(s,'cl_',d_clap,'0|x|0|x 0 x' if i%2 else '0|x|0|x',i*4,1,1.); continue
        hit(s,'bd',KB,['X 0 o|x 0 o|X 0 o|x o x','X 0 o|x 0 o|X o x|x 0 o'][i%2],i*4,1,1.); hit(s,'bd',BIG,'x|0|x|0',i*4,1,.6)
        hit(s,'sp',RIM,'x o x|x 0 x|x o x|x x x',i*4,1,.8)
        if i>=16: hit(s,'sp',TMB,'0 0 x|0 0 x|0 0 x|0 0 x',i*4,1,.8)
    chg(s,'ac',I.acc,ch[:24],'x 0 0|0 0 x|x 0 0|0 0 x',57,71,3,.75,0,.3); chg(s,'ac',I.acc,ch[32:],'x 0 0|0 0 x|x 0 0|0 0 x',57,71,3,.75,128,.3)
    bs(s,'cb',I.cbp,ch[:24],'0|2|0|2',2,1.,0); bs(s,'cb',I.cbp,ch[32:],'0|2|0|n',2,1.,128)
    q='5 6 7|8 7 5|3 5 3|1 _ 3|4 3 2|4 6 4|2 4 6|7 6 4|5 6 7|8 9 10|9 8 7|8 7 5|7 5 4|2 4 5|4 2 0|-1 0 2|5 6 7|8 7 5|3 5 3|1 _ 3|4 3 2|4 6 4|7 9 7|6 7 6|5 8 10|12 10 8|9 7 9|11 9 7|8 _ 5|3 _ 2|1 _ _|0 3 4'
    a=G('E4','min',q); s.mel('vn',I.solp,0,up(a),.9,leg=.85,rel=.07)
    s.mel('vn',I.solp,32,up(a),.9,leg=.85,rel=.07); s.mel('am',I.acc,32,a,.75,leg=.9,rel=.05); s.mel('fl',I.pic,32,up(a),.6,leg=.75,rel=.06)
    b=G('E4','min','5 _ 8|_ _ 7|8 _ 10|_ _ 8|9 _ 7|_ _ 4|9|_|10 _ 8|_ _ 5|8 _ 7|5 _ 3|7 _ 5|_ _ 4|2|_|3 _ 6|_ _ 8|10 _ 8|6|5 _ 7|_ _ 10|12 _ 10|7|9 _ 11|_ _ 9|7 _ 6|4 _ 2|1|_|_|0 3 4'); s.mel('hn',I.hn,64,b,.85,rel=.12); s.mel('vn',I.vln,64,up(b),.8,rel=.12); s.mel('vc',I.vc,64,dn(b),.8,rel=.15)
    s.mel('am',I.acc,96,a,.95,leg=.9,rel=.05); s.mel('vn',I.solp,112,up(a)[:0] or [(k,d) for k,d in up(a)[len(up(a))//2:]],.8,leg=.85,rel=.07) if 0 else None
    s.mel('hn',I.tb,128,b,.9,rel=.1); s.mel('vn',I.vln,128,up(b),.85,rel=.12); arp(s,'fl',I.fls,B,[0,2,1,3,2,1],72,88,4,.6,1/3,.25,128)
    s.mel('vn',I.solp,160,up(a),1.,leg=.85,rel=.07); s.mel('am',I.acc,160,a,.85,leg=.9,rel=.05); s.mel('fl',I.pic,160,up(a),.75,leg=.75,rel=.06); s.mel('hn',I.tbs,160,dn(a),.7,leg=.7,rel=.06)
    crs(s,(0,64,128,160),.8); mix(s,1.35); return s.render(o,-15.5)

def horn2(o):   # 全速 前進：裏打ちの 金管と ピアノ。低音は 歩く。にぎやかな 行進
    s=Song('horn2',176,48)
    buses(s,'a',dict(kd=dict(g=.9),sn=dict(g=.75,rv='room',rg=.2),hh=dict(g=.42,rv='room',rg=.1,p=.2),pn=dict(g=.9,rv='room',rg=.18,p=-.3),og=dict(g=.55,rv='room',rg=.15,p=.3),bs=dict(g=1.)))
    buses(s,'b',dict(tb=dict(g=.9,rv='room',rg=.25,p=-.12),tp=dict(g=.62,rv='room',rg=.25,p=.15),sx=dict(g=.8,rv='room',rg=.25),st=dict(g=.55,rv='hall',rg=.3,w=1),cr=dict(g=.35,rv='room',rg=.2)))
    A=bars('Fm Fm Bbm C7 Fm Db Bbm~C7 Fm'); B=bars('Ab Eb Fm Db Ab Eb Bbm C7'); ch=A+A+B+A+B+A
    for i,c in enumerate(ch):
        st_=24<=i<28
        hit(s,'hh',lambda:d_hat(),'x x|x x|x x|x x' if not st_ else 'x|x|x|x',i*4,1,.8)
        if not st_: hit(s,'kd',KICK(52,150,9,.6),'0|x|0|x',i*4,1,.9); hit(s,'sn',SNr if i<16 else SN,'0|x|0|x' if i%4<3 else '0|x|0|x x',i*4,1,.8)
        for b in(.5,1.5,2.5,3.5):
            for z in voi(hf(c,b/4),60,75,3): s.n('pn',I.upr,i*4+b,z,.22,.85,.03); s.n('og',I.clav,i*4+b,z,.2,.7,.03)
    for i in range(48): _walk(s,'bs',I.bass if i>=16 else I.cbp,i,ch)
    a=G('F3','min','0 3|5 8|_ 7|5 _|0 3|5 6|_ 5|3 _|4 _|6 _|8 7|6 4|5 _|7# _|9 _|0|0 3|5 8|_ 10|9 8|6 _|8 _|10 8|6 _|4 6|8 6|5 7#|9 7#|8|_|0|0')
    s.mel('tb',I.tb,0,a,.95,leg=.8,rel=.06); s.mel('tb',I.tb,32,a,.95,leg=.8,rel=.06); s.mel('tp',I.tps,32,up(a),.8,leg=.7,rel=.05); s.mel('sx',I.cl,32,up(a),.8,leg=.8,rel=.06)
    b=G('F4','min','5|_ 3|5 _|8 _|7|_ 5|4 _|2 _|3|_ 5|8 _|10 _|8|_ 6|8|_|10|_ 8|10 _|12 _|11|_ 9|7 _|9 _|8|6|4 6|8 9|9|7#|5|_'); s.mel('tp',I.tp,64,b,.9,rel=.1); s.mel('tb',I.tb,64,dn(b),.9,rel=.1); s.mel('st',I.vln,64,up(b),.7,rel=.12)
    r=G('F4','min','8 8|0 8|0 8|7 5|0|0|0|0|10 10|0 10|0 10|8 7|0|0|0|0'); s.mel('tb',I.tbs,96,dn(r),1.,leg=.6,rel=.05); s.mel('tp',I.tps,96,r,.85,leg=.6,rel=.05); hit(s,'kd',BIG,'X|0|0|0',96,4,1.); s.mel('sx',I.cl,112,up(a)[len(a)//2:],.9,leg=.8,rel=.06)
    s.mel('tp',I.tp,128,b,.95,rel=.1); s.mel('tb',I.tb,128,dn(b),.95,rel=.1); s.mel('st',I.vln,128,up(b),.8,rel=.12); arp(s,'sx',I.cls,B,[0,2,3,2],70,86,4,.6,.5,.35,128)
    s.mel('tb',I.tb,160,a,1.,leg=.8,rel=.06); s.mel('tp',I.tps,160,up(a),.9,leg=.7,rel=.05); s.mel('sx',I.cl,160,up(a),.9,leg=.8,rel=.06); s.mel('st',I.vlns,160,up(up(a)),.7,leg=.7,rel=.06)
    crs(s,(0,64,96,128,160),.8); mix(s,1.2); return s.render(o,-15)
from ikusa import _walk

def maigo(o):   # 迷子の お知らせ：明るすぎる 放送の 曲。ピンポンパンポン。とちゅうで 音が ずれて、だれも いない
    s=Song('maigo',182,48)
    buses(s,'a',dict(kd=dict(g=.95),cp=dict(g=.7,rv='plate',rg=.2),hh=dict(g=.4,p=.2),bs=dict(g=.8),ar=dict(g=.5,rv='plate',rg=.2,p=.3,w=1),pd=dict(g=.4,rv='hall',rg=.3,w=1)))
    buses(s,'b',dict(gl=dict(g=.6,rv='hall',rg=.35,p=-.2),sq=dict(g=.55,rv='plate',rg=.25,dl=.75,dg=.2),st=dict(g=.45,rv='hall',rg=.3,w=1),mb=dict(g=.9,rv='hall',rg=.5),cr=dict(g=.35,rv='hall',rg=.2)))
    A=bars('A A F#m F#m D D E E'); B=bars('D E C#m F#m D E A A'); X=bars('Am F Am F Dm Dm E7 E7'); ch=A+A+B+X+B+A
    for i,c in enumerate(ch):
        if 24<=i<32: hit(s,'hh',lambda:d_tick(f=900),'x|0|o|0',i*4,1,.7); continue
        hit(s,'kd',KICK(54,190,11,.8),['x 0|0 x|x 0|0','x 0|0 x|0 x|x 0'][i%2],i*4,1,1.); hit(s,'cp',d_clap,'0|x|0|x' if i%8<7 else '0|x|x x|x x',i*4,1,1.); hit(s,'hh',lambda:d_hat(),'x x x x|x x x x|x x x x|x x x x',i*4,1,.6)
    bs(s,'bs',I.bass,ch[:24],'0 7|0 7|0 7|2 7',1,.95,0,.3); bs(s,'bs',I.bass,ch[32:],'0 7|0 7|0 7|2 7',1,.95,128,.3)
    arp(s,'ar',I.sq,ch[:24],[0,1,2,3,2,1,2,1],69,86,4,.5,.25,.16); arp(s,'ar',I.sq,ch[32:],[0,1,2,3,2,1,2,1],69,86,4,.5,.25,.16,128); chg(s,'pd',I.ep,ch[:24],'x|0 x|0|x 0',60,74,4,.6,0,.45); chg(s,'pd',I.ep,ch[32:],'x|0 x|0|x 0',60,74,4,.6,128,.45)
    PP=G('A5','maj','3|1|-3|1|0|0|0|0'); s.mel('gl',I.gl,0,PP,.9,ring=True); s.mel('gl',I.gl,16,G('A5','maj','1|3|5|3|0|0|0|0'),.9,ring=True)
    a=G('A4','maj','5 5|0 6|5 3|0 1|2 3|_ 2|1 _|0|3 3|0 5|3 1|0 -1|1 2|_ 3|5 _|0|6 6|0 8|6 4|0 2|4 5|_ 6|8 _|0|7 7|0 9|7 5|0 2|5|5|5|0'); s.mel('sq',I.sq,0,a,.8,leg=.7) if 0 else s.mel('st',I.vlnp,0,up(a),.9,leg=.6)
    s.mel('sq',I.sq,32,a,.9,leg=.75); s.mel('gl',I.gl,32,up(a),.7,ring=True); s.mel('st',I.vlns,32,a,.8,leg=.7,rel=.06)
    b=G('A4','maj','8|_ 6|4 _|6 8|9|_ 7|5 _|7 9|10|_ 9|7 _|5 _|8|_ 6|3|_|6|_ 8|11 _|10 8|9|_ 10|12 _|9 _|8|_|_ 10|9 8|8|_|0|0'); 
    for q in(64,128): s.mel('st',I.vln,q,up(b),.9,rel=.12); s.mel('sq',I.sq,q,b,.8,leg=.85); s.mel('gl',I.gl,q,up(b),.5,ring=True)
    s.mel('mb',I.mbox,96,G('A5','min','3|5|8|_|7|5|6|_|3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_|0|0|0|0|0|0|0|0'),.9,ring=True); s.mel('mb',Det(I.mbox,38),96.5,G('A5','min','3|5|8|_|7|5|6|_|3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_|0|0|0|0|0|0|0|0'),.6,ring=True); s.mel('gl',Det(I.gl,-45),120,G('A5','maj','3|1|-3|1|0|0|0|0'),.9,ring=True); pads(s,'pd',I.dpad,X,48,64,4,.8,96,.5)
    s.mel('sq',I.sq,160,a,.95,leg=.75); s.mel('gl',I.gl,160,up(a),.8,ring=True); s.mel('st',I.vlns,160,up(a),.9,leg=.7,rel=.06); s.mel('st',I.tps,160,a,.6,leg=.6,rel=.05)
    crs(s,(0,64,128,160),.8); mix(s,1.1); return s.render(o,-15)

def battle4(o):   # ぜんまい全開：ラグタイム。左手は 低音と 和音を かわるがわる、右手は くいこむ
    s=Song('battle4',174,48)
    buses(s,'a',dict(lh=dict(g=.95,rv='room',rg=.2,p=-.15),tu=dict(g=.9,rv='room',rg=.15),wd=dict(g=.7,rv='room',rg=.2,p=.35),dr=dict(g=.6,rv='room',rg=.2),bj=dict(g=.6,rv='room',rg=.15,p=.3)))
    buses(s,'b',dict(rh=dict(g=1.,rv='room',rg=.2,p=.1),mb=dict(g=.8,rv='room',rg=.25,p=.25),cl=dict(g=.42,rv='room',rg=.25,p=-.2),tp=dict(g=.55,rv='room',rg=.25,p=.15),cr=dict(g=.35,rv='room',rg=.2)))
    A=bars('D B7 E7 A7 D B7 E7~A7 D'); B=bars('G G#dim D B7 E7 A7 D D'); C=bars('Dm A7 Dm D7 Gm Dm A7 A7'); ch=A+A+B+C+B+A
    for i,c in enumerate(ch):
        for h_ in(0,2):
            cc=hf(c,h_/4); r=low(cc,1) if h_==0 else fif(cc,1); s.n('lh',I.upr,i*4+h_,r+12,.8,.95,.1); s.n('tu',I.tu if i>=16 else I.cbp,i*4+h_,r,.6,.9,.08)
            for z in voi(cc,55,68,3): s.n('lh',I.upr,i*4+h_+1,z,.35,.75,.05); i>=16 and s.n('bj',I.koto,i*4+h_+1,z+12,.3,.7)
        hit(s,'wd',WOOD,'x o|x o|x o|x o' if 24<=i<32 else '0|x|0|x x' if i%2 else '0|x|0|x',i*4,1,.9)
        if i>=16 and not 24<=i<32: hit(s,'dr',SNr,'0|x|0 g|x',i*4,1,.9); hit(s,'dr',KICK(55,110,8,.3),'x|0|x|0',i*4,1,.8)
        if i%16==15: hit(s,'dr',COW,'0|0|x x|x 0',i*4,1,.8)
    a=G('D5','maj','0 1 3 5|_ 1 3 5|_ 6 5 3|5 _ 3 _|2# _ 4 6|_ 2# 4 6|_ 8 7 6|4 _ 2# _|4# _ 2 4#|_ 6 4# 2|4# _ 6 _|9 _ 8 _|7 _ 5 7|_ 9 7 5|4 _ 2 _|0|0 1 3 5|_ 1 3 5|_ 6 8 6|5 _ 3 _|2# _ 4 6|_ 7 6 4|2# _ 4 _|6 _ 8 _|9 _ 8 6|_ 4# 6 _|7 _ 9 _|7 _ 5 _|8 _ 5 3|1 _ 8 _|8|0')
    s.mel('rh',I.upr,0,a,.95,leg=.85,rel=.08); s.mel('rh',I.upr,32,a,.95,leg=.85,rel=.08); s.mel('mb',I.mrb,32,up(a),.85,ring=True)
    b=G('D5','maj','4 _ _ 6|_ _ 8 _|6|4|5b _ _ 6|_ _ 8 _|6|5b|5 _ _ 3|_ _ 5 _|8|5|2# _ _ 4|_ _ 6 _|4|2#|9 _ 8 9|_ 8 9 _|6|4#|7 _ 6 7|_ 6 7 _|5|4|3 _ 5 _|8 _ 10 _|8|_|0|5 6 7 _|8|0')
    for q in(64,128): s.mel('cl',I.cl,q,b,.9,leg=.92,rel=.08); s.mel('rh',I.upr,q,up(b),.75,leg=.85,rel=.08); s.mel('tp',I.mtp if q==64 else I.tps,q,dn(b),.8,leg=.85,rel=.07)
    c_=G('D4','min','0 3 5 8|_ 7 5 _|3|1|0 7# 9 11|_ 9 7# _|5|0|0 3 5 8|_ 10 8 _|5|3|0 8 10 12|_ 10 8 _|10|8|0 6 8 10|_ 8 6 _|4|6|0 5 8 10|_ 8 5 _|3|5|0 2 4 5|_ 7# 9 _|11 _ 9 _|7# _ 5 _|7# _ 9 _|11 _ 13 _|12|11'); s.mel('cl',I.bns,96,dn(c_),.9,leg=.75,rel=.06); s.mel('mb',I.mrb,96,up(c_),.85,ring=True); s.mel('tp',I.mtp,112,c_[len(c_)//2:],.7,leg=.85,rel=.07) if 0 else None
    s.mel('rh',I.upr,160,a,1.,leg=.85,rel=.08); s.mel('mb',I.mrb,160,up(a),.9,ring=True); s.mel('cl',I.cls,160,a,.9,leg=.75,rel=.06); s.mel('tp',I.tps,160,dn(a),.8,leg=.7,rel=.05)
    crs(s,(64,128,160),.7); mix(s,1.8); return s.render(o,-15.5)

def chotan(o):   # チョーシン＆タンシン：はじく低音の 踊れる 曲。高い声（せっかち）と 低い声（のんびり）の 掛け合い
    s=Song('chotan',152,40)
    buses(s,'a',dict(kd=dict(g=.95),sn=dict(g=.8,rv='room',rg=.15),hh=dict(g=.45,rv='room',rg=.08,p=.2),sl=dict(g=1.),cv=dict(g=.65,rv='room',rg=.1,p=-.35),gt=dict(g=.55,rv='room',rg=.1,p=.35)))
    buses(s,'b',dict(hi=dict(g=.62,rv='plate',rg=.22,p=.25),lo=dict(g=1.,rv='plate',rg=.2,p=-.25),br=dict(g=.7,rv='room',rg=.25,w=1),ep=dict(g=.7,rv='plate',rg=.25,w=1),cr=dict(g=.35,rv='room',rg=.2)))
    A=bars('Am7 Am7 D7 D7 Am7 Am7 FM7 E7'); B=bars('FM7 G Em7 Am7 FM7 G Am7 E7'); ch=A+A+B+A+B
    BL=['0 _ 0 -|- 0 - 7|- 7 0 -|- 7 - 7','0 _ 0 -|- 0 - 7|0 - 2 -|7 - n -']
    for i,c in enumerate(ch):
        if 24<=i<26: continue
        hit(s,'kd',KICK(52,150,9,.6),['x 0 0 x|0 0 x 0|0 0 x 0|0 x 0 0','x 0 0 x|0 0 x 0|x 0 0 0|0 0 x 0'][i%2],i*4,1,1.); hit(s,'sn',SN,['0|X 0 0 g|0 g 0 0|X 0 g 0','0|X 0 0 g|0 g 0 g|X 0 0 x'][i%2],i*4,1,.95); hit(s,'hh',lambda:d_hat(),'x o x x|x o x o|x o x x|x o x o',i*4,1,.8)
        bs(s,'sl',I.slap,[c],BL[i%2],1,.95,i*4,.22)
        for j,a_ in enumerate('x0ox0xo0x0ox0xox'): 
            if a_!='0': [s.n('cv',I.clav,i*4+j*.25,z,.16,.85 if a_=='x' else .5,.02) for z in voi(c,60,74,3)]
    for i in(24,25): hit(s,'sn',d_clap,'0|x|0|x',i*4,1,.9)
    h1='8 8 0 8|0 10 8 7|0|0|0|0|0|0|6# 6# 0 6#|0 8 6# 4|0|0|0|0|0|0|10 10 0 10|0 12 10 8|0|0|0|0|0|0|8 8 0 8|6 6 0 6|0|0|7# 7# 0 7#|9 0 11 0|0|0'; l1='0|0|0|0|1|3|5|3|0|0|0|0|4|6#|8|_|0|0|0|0|1|3|5|_|0|0|6|3|0|0|5|2'
    H=G('A5','min',h1); L=G('A2','min',l1)
    s.mel('hi',I.obs,0,H,.9,leg=.7,rel=.04); s.mel('lo',I.bns,0,L,.95,rel=.08)
    s.mel('hi',I.obs,32,H,.9,leg=.7,rel=.04); s.mel('hi',I.pic,32,H,.6,leg=.7,rel=.04); s.mel('lo',I.bns,32,L,.95,rel=.08); s.mel('lo',I.tb,32,L,.8,rel=.08)
    b=G('A4','min','3|_ 5|8 _|7 5|7|_ 9|11|_|9|_ 7|5 _|7 _|8|_|0 3|5 7|8|_ 10|12 _|10 8|9|_ 11|9|7|8|_|_ 10|8 7|7#|_|9|11'); 
    for q in(64,128): s.mel('hi',I.fl,q,up(b),.9,rel=.08); s.mel('lo',I.tb,q,dn(b),.9,rel=.08); s.mel('ep',I.ep,q,b,.9,rel=.2)
    st_=G('A4','min','8 0 8 0|0 8 0 7|5 0|0|0|0|0|0|6# 0 6# 0|0 6# 0 8|4 0|0|0|0|0|0'); s.mel('br',I.tps,96,st_,.9,leg=.6,rel=.04); s.mel('br',I.tbs,96,dn(st_),.95,leg=.6,rel=.04); s.mel('hi',I.obs,112,G('A5','min',h1.split('|0|0|0|0|0|0|10',1)[1] and '|'.join(h1.split('|')[16:])),.95,leg=.7,rel=.04); s.mel('lo',I.bns,112,G('A2','min','|'.join(l1.split('|')[16:])),.95,rel=.08)
    s.mel('br',I.tps,128,b,.7,leg=.8,rel=.06)
    crs(s,(0,64,104,128),.8); mix(s,1.9); return s.render(o,-16)

def bell2(o):   # 巻きもどし：同じ 形を くり返す マリンバが 少しずつ ずれて いく。太鼓は ティンパニだけ
    s=Song('bell2',178,48)
    buses(s,'a',dict(m1=dict(g=.95,rv='hall',rg=.2,p=-.45),m2=dict(g=.95,rv='hall',rg=.2,p=.45),tm=dict(g=.8,rv='hall',rg=.3),cb=dict(g=.8,rv='hall',rg=.2),tk=dict(g=.4,rv='room',rg=.2)))
    buses(s,'b',dict(pn=dict(g=.85,rv='hall',rg=.3),gl=dict(g=.45,rv='hall',rg=.45),st=dict(g=.9,rv='hall',rg=.32,w=1),br=dict(g=.8,rv='hall',rg=.3),bl=dict(g=.7,rv='big',rg=.5),cr=dict(g=.4,rv='hall',rg=.3)))
    A=bars('Dm Dm Bb Bb Gm Gm A A'); B=bars('Bb C Dm Dm Gm A Dm Dm'); ch=A+A+B+A+B+A
    P1=[0,None,2,1,None,3,2,None,1,0,None,2]; 
    for i,c in enumerate(ch):
        V=voi(c,57,72,4); W=voi(c,69,84,4)
        for j in range(8):
            q=P1[(i*8+j)%12]; 
            if q is not None: s.n('m1',I.mrb,i*4+j*.5,V[q],.4,.85 if j%4==0 else .7,.1)
            if i>=4: 
                q=P1[(i*8+j+(i//8)*1+3)%12]   # 8小節ごとに 1つ ずれる
                if q is not None: s.n('m2',I.mrb,i*4+j*.5,W[q],.4,.75,.1)
        b=low(c,1); 
        for q in((0,.95),(1.5,.7),(3,.8)): s.n('tm',I.timp,i*4+q[0],b+12,1,q[1] if i>=8 else q[1]*.7,.3,True); s.n('cb',I.cbp,i*4+q[0],b,.8,.9,.2)
    hit(s,'tk',lambda:d_tick(f=1500),'x|o|x|o',0,48,.9)
    for i in range(0,48,8): s.n('bl',I.gl,i*4,m('D5'),4,.9,1.,True); s.put('bl',GONG(),s.t(i*4),.5 if i in(0,16,32) else 0.)
    M_=dg('D5','min',MIR+MIR2); T_=G('D5','min','3|5|8|_|7|5|6|_|4|6|5|3|2|_|_|_|3|5|8|_|7|5|6|_|8|_|11|9|9|_|7#|_')
    s.mel('pn',I.pno,32,M_,.85,ring=True); s.mel('gl',I.gl,32,up(M_),.6,ring=True)
    b=G('D4','min','6|_|8|10|9|_|7|11|10|_|_|8|5|_|_|_|6|_|8|11|9|_|7#|5|8|_|_|_|_|7|5|3')
    for q in(64,128): s.mel('st',I.vln,q,up(b),.9,rel=.25); s.mel('st',I.vc,q,dn(b),.9,rel=.25); s.mel('br',I.hn,q,b,.8,rel=.2)
    s.mel('st',I.vlnt,96,M_,.8,rel=.15); s.mel('pn',I.pno,96,up(M_),.8,ring=True)
    s.mel('st',I.vln,160,up(T_)[:0] or T_,.95,rel=.2); s.mel('br',I.tp,160,T_,.75,rel=.15); s.mel('br',I.tb,160,dn(T_),.9,rel=.15); s.mel('gl',I.gl,160,up(T_),.7,ring=True); s.mel('pn',I.pno,160,T_,.9,ring=True)   # 巻きもどしが 終わり、うたが 正しい 向きに
    crs(s,(64,128,160)); sws(s,(60,156)); mix(s,1.45); return s.render(o,-15.2)

def jusan(o):   # 十三時：1小節が 13拍。4＋4＋5。オルガンと ひずんだ ギターの、ない はずの 時間
    s=Song('jusan',188,16,13)
    buses(s,'a',dict(kd=dict(g=1.),sn=dict(g=.9,rv='room',rg=.22),cy=dict(g=.45,rv='room',rg=.12,w=1),gt=dict(g=.8,rv='room',rg=.1,w=1.2),bs=dict(g=.75),tk=dict(g=.6,rv='room',rg=.2,p=.3)))
    buses(s,'b',dict(og=dict(g=.7,rv='hall',rg=.3,w=1),gs=dict(g=.8,rv='plate',rg=.25,dl=.75,dg=.2),ch=dict(g=.6,rv='big',rg=.4,w=1.2),bl=dict(g=.7,rv='big',rg=.5),cr=dict(g=.45,rv='hall',rg=.25)))
    RF='0 _ 0m 0m|0m 0m 3 _|0m 0m 5 _|3 _ 0 _|0 _ 0m 0m|0m 0m 3 _|0m 0m 6 _|5 _ 3 _|0 _ 0m 0m|7 _ 0m 0m|8 _ 0m 0m|7 _ 5 _|3 _ 2 _'; SH=[0,0,-4,-5,0,0,-4,-5,5,3,0,-1,0,0,-4,-5]
    for i in range(16):
        b=0
        if 8<=i<10: 
            hit(s,'tk',lambda:d_tick(f=1300),'x|o|o|o|x|o|o|o|x|o|o|o|o',i*13,1,1.3); s.n('bl',I.gl,i*13,m('C5'),6,.9,1.,True); s.n('bs',I.sub,i*13,24,10,.8,.5); continue
        for a,d in cells(RF):
            mu=a.endswith('m'); z=36+int(a.strip('m'))+SH[i]; s.n('gt',I.gm if mu else I.gt,i*13+b,z,d*.95,.9,.03,hum=.002); s.n('bs',I.bass,i*13+b,z-12 if z-12>=27 else z,d*.9,.9,.03,hum=.002); b+=d
        hit(s,'kd',KICK(52,190,12,.9),'x|0 x|0|0 x|x|0 x|0|0 x|x|0|x|0 x|x x',i*13,1,1.); hit(s,'sn',SN,'0|X|0|X|0|X|0|X|0|X|0|X|X x',i*13,1,1.); hit(s,'cy',(lambda:d_hat(op=0)) if i<4 else (lambda:d_ride()),'|'.join(['x x']*13),i*13,1,.9)
    a=G('C5','min','3|5|8|_|7|5|6|_|4|6|5|3|2|3|5|8|_|10|8|6|_|7#|9|11|9|7#|3|5|8|_|7|5|6|_|10|8|6|5|3|2|4|7#|_|9|7#|11|_|13|11|9|7#|5')
    s.mel('og',I.org,0,G('C4','min','1|_|_|_|3b|_|_|_|1|_|_|_|_|'*0+'1|_|_|_|3|_|_|_|5|_|_|4|3|1|_|_|_|3|_|_|_|6|_|_|5|4'),.7,rel=.1); s.mel('og',I.org,26,G('C4','min','3|_|_|_|1|_|_|_|6|_|_|5|3|2|_|_|_|4|_|_|_|7#|_|_|9|11'),.7,rel=.1)
    s.mel('og',I.org,52,a,.85,leg=.85,rel=.06); s.mel('gs',I.gs,52,dn(a),.9,leg=.97,rel=.05)
    s.mel('bl',I.mbox,104,G('C6','min','8|_|_|_|7|_|_|_|5|_|_|_|_|6|_|_|_|3|_|_|_|2|_|_|_|_'),.9,ring=True); s.mel('ch',I.choir,130,G('C4','min','8|_|_|_|7|_|_|_|5|_|_|6|7#|9|_|_|_|7#|_|_|_|11|_|9|7#|5'),.95,rel=.2)
    s.mel('og',I.org,156,a,.95,leg=.85,rel=.06); s.mel('gs',I.gs,156,a,.95,leg=.97,rel=.05); s.mel('ch',I.choir,156,a,.8,rel=.15)
    crs(s,(0,52,130,156),1.); sws(s,(126,),4); return s.render(o,-15)

def battle5(o):   # 客席の 手拍子：みんなで 歌う 舞台の 曲。オルガン・合唱・跳ねる ピアノと、とまらない 手拍子
    s=Song('battle5',172,48)
    buses(s,'a',dict(cl=dict(g=1.,rv='hall',rg=.3,w=1),kd=dict(g=1.),tb=dict(g=.6,rv='room',rg=.2,p=.3),og=dict(g=.6,rv='room',rg=.25,p=.25,w=1),pn=dict(g=.85,rv='room',rg=.22,p=-.2),bs=dict(g=.95)))
    buses(s,'b',dict(ch=dict(g=.95,rv='hall',rg=.35,w=1.2),br=dict(g=.7,rv='hall',rg=.25),so=dict(g=.8,rv='hall',rg=.3),st=dict(g=.7,rv='hall',rg=.3,w=1),cr=dict(g=.4,rv='hall',rg=.25)))
    A=bars('Em Em Am Em G D Am~B7 Em'); B=bars('C D G Em C D B7 B7'); ch=A+A+B+A+B+A
    for i,c in enumerate(ch):
        hit(s,'cl',d_clap,'0|X|0|X' if i%4<3 else '0|X|0 x|X',i*4,1,1.2)
        if 24<=i<32: hit(s,'kd',BIG,'x|0|x|0',i*4,1,.8); continue
        hit(s,'kd',KICK(52,170,10,.7),'x|x|x|x',i*4,1,.85); hit(s,'tb',TMB,'x x|X x|x x|X x',i*4,1,.9)
        bs(s,'bs',I.bass,[c],'0 7|0 7|0 7|2 7' if '~' not in c else '0 7|0 7|0 7|0 7',1,.95,i*4,.32)
        for b_,d_ in((0,.4),(.75,.3),(1.5,.4),(2.5,.3),(3.25,.3)): [s.n('pn',I.pno,i*4+b_,z,d_,.85,.05) for z in voi(hf(c,b_/4),60,76,4)]
    pads(s,'og',I.org,ch[8:24],57,72,4,.6,32,.15); pads(s,'og',I.org,ch[32:],57,72,4,.65,128,.15)
    a=G('E4','min','8 _|8 7|5|3|0|0|0|0|10 _|10 8|6|4|0|0|0|0|5 _|7 _|10|7|9 _|7 _|4|_|6 _|8 _|7# _|9 _|8|_|0|0'); an=G('E4','min','0|0|0|0|8 0|8 7|8|0|0|0|0|0|8 0|8 7|8|0|0|0|0|0|0|0|0|0|0|0|0|0|0 8|0 8|8|0')
    s.mel('so',I.tp,0,a,.85,leg=.9,rel=.08); s.mel('ch',I.choir,0,an,1.,rel=.1)
    s.mel('so',I.tp,32,a,.9,leg=.9,rel=.08); s.mel('so',I.solo,32,up(a),.7,rel=.12); s.mel('ch',I.choir,32,an,1.,rel=.1); s.mel('br',I.tbs,32,an,.95,leg=.7,rel=.06); s.mel('br',I.tps,32,up(an),.8,leg=.7,rel=.06)
    b=G('E4','min','6|8|10|_ 8|7|9|11|_ 9|10|_|12|10|8|_|7|5|6|8|10|_ 12|11|9|7|9|7#|_|9|_|11|_|7#|5')
    for q in(64,128): s.mel('ch',I.choir,q,b,1.,rel=.12); s.mel('st',I.vln,q,up(b),.85,rel=.12); s.mel('br',I.hn,q,b,.8,rel=.1); s.mel('br',I.tb,q,dn(b),.85,rel=.1)
    s.mel('ch',I.choir,96,a,1.,rel=.12); s.mel('ch',I.choir,96,dn(a),.9,rel=.12); s.mel('ch',I.choir,96,an,1.,rel=.1)   # 手拍子と 声だけ
    s.mel('so',I.tp,160,a,1.,leg=.9,rel=.08); s.mel('st',I.vln,160,up(a),.9,rel=.1); s.mel('ch',I.choir,160,an,1.,rel=.1); s.mel('ch',I.choir,160,a,.8,rel=.1); s.mel('br',I.tbs,160,an,1.,leg=.7,rel=.06); s.mel('br',I.tps,160,up(an),.9,leg=.7,rel=.06)
    crs(s,(0,64,128,160),.9); mix(s,1.1); return s.render(o,-15.5)
NEW='battle3 horn2 maigo battle4 chotan bell2 jusan battle5'.split()
if __name__=='__main__':
    o=sys.argv[1]
    for k in sys.argv[2:] or NEW: J=globals()[k](o); DRY or json.dump(J,open(f'{o}/{k}.json','w'))
