# 第5章「さいごの 一音」の 曲。大ホール＝低い 所だけで 鳴る 五時のうた（てのひらで きく 音）。仲間が ふえると 高い 音が もどる。
# last1 かくれんぼ → last2 ぜんいんの 楽器 → last3 小さな うた → owari で はじめて さいごの 1音が 鳴る
from songs4 import *
def kit(s,bars_,k=(0,1.5,2.5),k2=(0,1.5,3),sn='----x-------x---',gh='-g-----g-g----g-',hh='x-xox-xox-xox-xo',st0=0,H=None,p=(1,48,170,9,.75)):
    for i in range(st0,st0+bars_):
        for h in((0,1,2,3) if i%8==7 else k if i%2 else k2): s.put('kd',d_kick(*p),s.t(i*4+h),.95); (H.append(i*4+h) if H is not None else 0)
    s.dr('dr',lambda:d_snare(tone=205,dk=17),sn,.95,.25,st0,bars_); s.dr('dr',lambda:d_snare(tone=255,dk=32),gh,.5,.25,st0,bars_); s.dr('dr',lambda:d_hat(),hh,.44,.25,st0,bars_)
def cr_(s,L,sw=()):
    for q in L: s.put('cr',crash()(),s.t(q),.9)
    for q in sw: s.put('cr',swell(s.sp*4),s.t(q),1)
def claps(s,k,n,pat='x-x-x-x-xxx-x---',st0=0,v=.6): s.dr(k,lambda:d_clap(),pat,v,.25,st0,n)
MA='Eb Cm7 Ab Bb7sus Eb Cm7 Fm7 Bb7sus'
def oto(o):   # だれも いない 大ホール：足もとから ひびく、低い 五時のうた。b＝高い 音が もどる
    s=Song('oto',84,32); s.air=1.; buses(s,'a',dict(sb=dict(g=.7),vc=dict(g=.8,rv='big',rg=.4,p=-.12),bm=dict(g=.7,rv='big',rg=.35),pd=dict(g=.42,rv='big',rg=.5,w=1.2),pn=dict(g=.42,rv='big',rg=.5,p=.15)))
    buses(s,'b',dict(fl=dict(g=.62,rv='hall',rg=.4,p=.2),mb=dict(g=.4,rv='big',rg=.5,p=-.3),st=dict(g=.55,rv='big',rg=.4,w=1),hp=dict(g=.44,rv='hall',rg=.3,p=.3)))
    A=bars(MA); B=bars('Ab Bb7/D~Eb Fm7 Eb/Bb~Bb7 Ab Bb7/D~Eb Fm7 Eb/Bb~Bb7'); ch=A+A+B+A; TH=dg('Eb3','maj',A1+A2[:-1]+[(0,1)])
    bassl(s,'sb',I.sub,ch,'0---2---',.7,.5,1.8,1); pads(s,'pd',I.pad,ch,46,63,4,.5,0,1.2)
    for i in range(32): s.put('bm',boom(),s.t(i*4),.8); s.put('bm',boom(1,.8),s.t(i*4+.6),.45)
    s.mel('vc',I.vc,0,TH,.72,rel=.5); s.mel('vc',I.hn,32,TH,.6,rel=.5); s.mel('vc',I.vc,64,dg('Eb3','maj',B1+B1),.75,rel=.5); s.mel('vc',I.vc,96,TH,.72,rel=.5)
    for i in range(0,32,2): V=voi(ch[i],58,75,4); [s.n('pn',I.pno,i*4+2+k*.5,q,2.5,.32,1.) for k,q in enumerate(V)]
    s.mel('fl',I.fl,32,up(TH,24),.5,rel=.3); s.mel('mb',I.mbox,0,up(TH,24),.5,ring=True); s.mel('st',I.vln,64,dg('Eb4','maj',B1+B1),.6,rel=.5); s.mel('fl',I.fl,64,dg('Eb5','maj',B1+B1),.45,rel=.3); s.mel('mb',I.mbox,96,up(TH,24),.55,ring=True); s.mel('st',I.vln,96,up(TH,12),.55,rel=.5)
    arp(s,'hp',I.pl,ch,[0,1,2,3,2,1,2,1],58,75,4,.42,.5,.8); return s.render(o,-19.5)
def gakuya(o):   # 楽屋：みんなが 音あわせを して いる。小さな 楽団
    s=Song('gakuya',112,40,swing=.28); s.air=1.; buses(s,'a',dict(pn=dict(g=.78,rv='room',rg=.2,p=-.15),ba=dict(g=.9,rv='room',rg=.08),dr=dict(g=.44,rv='room',rg=.18),ld=dict(g=.78,rv='plate',rg=.25,p=.12),l2=dict(g=.62,rv='plate',rg=.25,p=-.3),st=dict(g=.42,rv='hall',rg=.35,w=1),cp=dict(g=.34,rv='room',rg=.25,p=.25),mb=dict(g=.36,rv='hall',rg=.35,p=.4)))
    A=bars('F Dm7 Gm7 C7 F Dm7 Gm7 C7'); B=bars('Bb C7/E~F Gm7 F/C~C7 Bb C7/E~F Gm7 F/C~C7'); ch=A+A+B+A+A
    comp_(s,'pn',I.pno,ch,'--x---x-',50,67,4,.5,.5,.35,rel=.15,roll=.01); bassl(s,'ba',I.cbp,ch,'0-2-7-2-',.78,.5,.6,1); s.dr('dr',mar,'x-x-x-x-',.35,.5,0,40); s.dr('dr',KICK(50,90,9,.15),'x---x---',.45,.5,0,40); claps(s,'cp',40,'----x-------x---')
    T_=dg('F4','maj',A1+A2e); s.mel('ld',I.cl,0,T_,.68,rel=.14,leg=.88); s.mel('ld',I.fl,32,up(T_),.6,rel=.12,leg=.88); s.mel('l2',I.tb,32,dg('F3','maj',[(1,2),(3,1),(5,1),(6,2),(4,1),(1,1),(4,2),(2,2),(5,4)]*2),.55,rel=.15,leg=.8)
    s.mel('ld',I.hn,64,dg('F4','maj',B1+B1),.62,rel=.2); s.mel('st',I.vln,80,dg('F5','maj',B1),.5,rel=.3); s.mel('mb',I.mbox,64,dg('F6','maj',B1+B1),.4)
    s.mel('ld',I.cl,96,T_,.62,rel=.14,leg=.88); s.mel('l2',I.vln,100,T_[:14],.0 or .3,rel=.2) if 0 else None; s.mel('st',I.vlns,96,dg('F4','maj',[(5,4),(6,4),(6,4),(5,4),(5,4),(6,4),(6,4),(5,4)]),.45,rel=.4)
    s.mel('ld',I.tp,128,T_,.55,rel=.12,leg=.85); s.mel('ld',I.fl,128,up(T_),.5,rel=.12,leg=.85); s.mel('l2',I.tb,128,dg('F3','maj',[(1,2),(3,1),(5,1),(6,2),(4,1),(1,1),(4,2),(2,2),(5,4)]*2),.6,rel=.15,leg=.8); s.mel('mb',I.mbox,128,up(T_,24),.4); return s.render(o,-18.5)
E5=[(3,.5),(5,.5),(8,1.5),(7,.5),(5,1),(6,1),(8,.5),(6,.5),(10,1),(8,1),(9,1.5),(7,.5),(4,1),(7,1),(5,2),(3,1),(7,1),(8,1.5),(6,.5),(4,1),(6,1),(8,1),(5,1),(3,1),(5,1),(6,1),(4,1),(2,1),(9,1),('7#',2),(5,1),(9,1)]
def battle5(o):   # 戦い その5：客席の 手拍子が 走りだす
    s=Song('battle5',172,48); buses(s,'a',dict(kd=dict(g=.82,rv='room',rg=.05),dr=dict(g=.6,rv='room',rg=.14),bs=dict(g=.74),cp=dict(g=.5,rv='hall',rg=.22,w=1.1),gt=dict(g=.46,rv='room',rg=.12,w=1),bm=dict(g=.5,rv='big',rg=.2)))
    buses(s,'b',dict(pn=dict(g=.78,rv='plate',rg=.2,p=.1),ld=dict(g=.5,rv='plate',rg=.2,dl=.75,dg=.2),st=dict(g=.76,rv='hall',rg=.28,w=1),br=dict(g=.64,rv='hall',rg=.26,p=-.12),mb=dict(g=.42,rv='hall',rg=.25,p=.35),cr=dict(g=.34,rv='hall',rg=.2)))
    A=bars('Em C D G Am Em F#m7b5 B7'); B=bars('C G Am7 Em~D C G Am7 Em/B~B7'); C=bars('Am Em D G Am Em F#m7b5 B7'); ch=A+A+B+C+A+B; H=[]
    kit(s,48,H=H); claps(s,'cp',48,'x---x---x-x-x---'); bassl(s,'bs',I.bass,ch,'0--0-7-0--0-0-2-',.9,.25,.24,1); arp(s,'gt',I.pl,ch,[0,2,1,3,2,1,0,2],55,74,4,.55,.5,.25)
    for i in range(0,48,2): s.put('bm',boom(),s.t(i*4),.8)
    e=lambda k:dg(k,'min',E5); s.mel('pn',I.pno,0,e('E4'),.78,leg=.85,rel=.1); s.mel('mb',I.mbox,0,e('E5'),.6); s.mel('st',I.vlns,32,e('E5'),.76,leg=.85,rel=.1); s.mel('ld',I.lead,32,e('E4'),.8,leg=.88); s.mel('br',I.hn,32,dg('E3','min',[(1,4),(6,4),(7,4),(5,4),(4,4),(1,4),(4,4),(5,4)]),.62,rel=.2)
    for q in(64,160):
        for i in(0,16): s.mel('st',I.vln,q+i,dg('E5','min',B1),.86,rel=.18); s.mel('br',I.tp if q>99 else I.hn,q+i,dg('E4','min',B1),.66,rel=.14); s.mel('pn',I.pno,q+i,dg('E4','min',B1),.5,rel=.14)
    m_=[(4,.5),(6,.5),(8,1),(6,.5),(4,.5),(6,1),(5,.5),(3,.5),(8,1),(5,.5),(3,.5),(5,1),(4,.5),(7,.5),(9,1),(7,.5),(4,.5),(7,1),(5,.5),(7,.5),(10,1),(7,1),(5,1),(8,.5),(6,.5),(4,1),(8,.5),(6,.5),(4,1),(8,.5),(5,.5),(3,1),(8,.5),(5,.5),(3,1),(6,1),(8,1),(9,1),(6,1),('7#',2),(9,2)]
    s.mel('pn',I.pno,96,dg('E5','min',m_),.75,rel=.1); s.mel('st',I.vla,96,dg('E4','min',[(4,4),(5,4),(4,4),(5,4),(6,4),(5,4),(4,4),(5,4)]),.6,rel=.2)
    s.mel('pn',I.pno,128,e('E5'),.75,leg=.85,rel=.1); s.mel('ld',I.lead,128,e('E4'),.8,leg=.88); s.mel('st',I.vlns,128,e('E5'),.7,leg=.82,rel=.1); s.mel('mb',I.mbox,128,e('E6'),.4)
    cr_(s,(0,32,64,96,128,160),(60,124)); s.B['bs']['fx']=lambda x:s.side(x,H,.12,.5); return s.render(o,-15.5)
def tact(o):   # 指揮者 シキボーン：三拍子の ワルツが、どんどん かたく 速く
    s=Song('tact',176,48,bpb=3); buses(s,'a',dict(pn=dict(g=.8,rv='hall',rg=.18,p=-.12),bs=dict(g=.85,rv='room',rg=.1),dr=dict(g=.5,rv='hall',rg=.2),kd=dict(g=.72,rv='hall',rg=.12),tk=dict(g=.36,rv='room',rg=.2,p=.35)))
    buses(s,'b',dict(st=dict(g=.8,rv='hall',rg=.28,w=1),br=dict(g=.62,rv='hall',rg=.26,p=.15),fl=dict(g=.56,rv='hall',rg=.26,p=.25),cr=dict(g=.3,rv='hall',rg=.2)))
    A=bars('Gm Gm Cm Cm D7 D7 Gm Gm Eb Eb Cm Cm Am7b5 D7 Gm D7'); B=bars('Eb Eb Bb Bb Cm Cm Gm Gm Eb Eb Bb Bb Am7b5 Am7b5 D7 D7'); ch=A+B+A
    for i,c in enumerate(ch):
        b=low(c,2); b=b-12 if b>45 else b; s.n('bs',I.cbp,i*3,b,1.2,.95,.12); V=voi(c,55,72,4)
        for h in(1,2):
            for q in V: s.n('pn',I.pno,i*3+h,q,.4,.5,.1)
        s.put('kd',d_kick(1,48,130,9,.5),s.t(i*3),.9)
        for h in(1,2): s.put('dr',st(d_snare(tone=190,dk=28)),s.t(i*3+h),.42)
        for h in(0,1,2): s.put('tk',st(d_tick()),s.t(i*3+h),.6)
        if i%4==3: [s.put('dr',st(d_snare(tone=190,dk=22)),s.t(i*3+h),.4+.1*k) for k,h in enumerate((1.5,2,2.5))]
    a=[(3,2),(5,1),(8,2),(7,1),(6,2),(8,1),(6,1),(5,1),(4,1),('7#',2),(5,1),(9,2),('7#',1),(8,3),(5,2),(0,1),(6,2),(8,1),(10,2),(8,1),(8,1),(6,1),(4,1),(6,2),(8,1),(9,1),(6,1),(4,1),('7#',2),(5,1),(8,2),(5,1),('7#',3)]
    b=[(8,2),(6,1),(10,2),(8,1),(7,2),(5,1),(7,1),(9,1),(10,1),(8,2),(6,1),(4,2),(6,1),(5,2),(3,1),(5,3),(8,2),(6,1),(10,2),(11,1),(12,2),(10,1),(9,1),(7,1),(5,1),(6,2),(8,1),(9,2),(11,1),('7#',2),(9,1),('7#',1),(6,1),(4,1)]
    M=lambda k,q:dg(k,'min',q); s.mel('st',I.vlns,0,M('G4',a),.82,rel=.12,leg=.86); s.mel('fl',I.fl,0,M('G5',a),.5,rel=.1,leg=.8); s.mel('st',I.vln,48,M('G4',b),.85,rel=.22); s.mel('st',I.vc,48,M('G3',b),.6,rel=.22); s.mel('br',I.hn,48,M('G3',[(6,6),(3,6),(4,6),(1,6),(6,6),(3,6),(4,6),(5,6)]),.62,rel=.2)
    s.mel('st',I.vlns,96,M('G5',a),.8,rel=.12,leg=.86); s.mel('br',I.tp,96,M('G4',a),.66,rel=.12,leg=.84); s.mel('br',I.tb,96,M('G3',a),.6,rel=.12,leg=.84); s.mel('fl',I.fl,96,M('G5',a),.45,rel=.1,leg=.8); cr_(s,(0,48,96),(45,)); return s.render(o,-16.2)
def last1(o):   # さいごの 一音 1：かくれんぼ。旋律は いつも、さいごの 手前で 止まる
    s=Song('last1',150,32); buses(s,'a',dict(kd=dict(g=.8,rv='room',rg=.06),dr=dict(g=.55,rv='hall',rg=.16),bs=dict(g=.7),pd=dict(g=.42,rv='big',rg=.35,w=1.2),bm=dict(g=.65,rv='big',rg=.25),hp=dict(g=.46,rv='hall',rg=.2,p=-.25)))
    buses(s,'b',dict(mb=dict(g=.6,rv='hall',rg=.35,p=.15),pn=dict(g=.8,rv='hall',rg=.22,p=-.08),st=dict(g=.76,rv='hall',rg=.3,w=1),ch=dict(g=.42,rv='big',rg=.45,w=1.2),br=dict(g=.6,rv='hall',rg=.28,p=.12),cr=dict(g=.36,rv='hall',rg=.2)))
    A=bars('Cm Ab Eb Bb Fm Cm Dm7b5 G7'); B=bars('Ab Eb Fm7 Cm~Bb Ab Eb Fm7 Cm/G~G7'); ch=A+A+B+A; H=[]
    kit(s,32,k=(0,2.5),k2=(0,1.5),sn='--------x-------',gh='------g-------g-',hh='x-x-x-x-x-x-x-xo',H=H); bassl(s,'bs',I.reese,ch,'0-----0-0---2-0-',.85,.25,.5,1); pads(s,'pd',I.dpad,ch,48,65,4,.55,0,.8); arp(s,'hp',I.pl,ch,[0,1,2,3,2,1,3,2],58,77,4,.5,.5,.3)
    for i in range(32): s.put('bm',boom(),s.t(i*4),.8)
    a=[(3,1),(5,1),(8,1.5),(7,.5),(8,1),(6,1),(5,1),(3,1),(5,1.5),(3,.5),(7,1),(5,1),(9,2),(7,1),(4,1),(6,1),(8,1),(6,1),(4,1),(5,1.5),(3,.5),(8,1),(5,1),(4,1),(6,1),(8,1),(6,1),('7#',2),(0,2)]
    M=lambda k,q:dg(k,'min',q); s.mel('mb',I.mbox,0,M('C5',a),.75,ring=True); s.mel('pn',I.pno,0,M('C4',a),.55,rel=.2); s.mel('pn',I.pno,32,M('C5',a),.75,rel=.2); s.mel('st',I.vln,32,M('C4',a),.72,rel=.25); s.mel('st',I.vc,32,M('C3',[(1,4),(6,4),(5,4),(7,4),(4,4),(5,4),(4,4),(5,4)]),.6,rel=.3)
    for i in(0,16): s.mel('st',I.vln,64+i,M('C5',B1),.82,rel=.25); s.mel('br',I.hn,64+i,M('C4',B1),.68,rel=.25)
    pads(s,'ch',I.choir,ch[16:],58,75,3,.7,64,.6); s.mel('st',I.vlns,96,M('C5',a),.78,rel=.15); s.mel('br',I.tp,96,M('C4',a),.6,rel=.15); s.mel('mb',I.mbox,96,M('C6',a),.5,ring=True); s.mel('pn',I.pno,96,M('C4',a),.55,rel=.2)
    cr_(s,(0,32,64,96),(60,)); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); return s.render(o,-16)
def last2(o):   # さいごの 一音 2：おわりたくない！ ―― いままでの 楽器が ぜんぶ 鳴る
    s=Song('last2',180,56); buses(s,'a',dict(kd=dict(g=.84),dr=dict(g=.64,rv='room',rg=.12),bs=dict(g=.72),pd=dict(g=.36,rv='hall',rg=.3,w=1.2),cp=dict(g=.42,rv='hall',rg=.2,w=1.1),bl=dict(g=.42,rv='big',rg=.35)))
    buses(s,'b',dict(pn=dict(g=.8,rv='plate',rg=.22,p=.1),ld=dict(g=.5,rv='plate',rg=.2,dl=.75,dg=.25),st=dict(g=.76,rv='hall',rg=.3,w=1),br=dict(g=.68,rv='hall',rg=.28,p=-.1),ch=dict(g=.42,rv='big',rg=.4,w=1.2),mb=dict(g=.4,rv='hall',rg=.25,p=.35),cr=dict(g=.38,rv='hall',rg=.2)))
    A=bars('Dm Bb C F Gm Dm Em7b5 A7'); B=bars('Bb F Gm7 Dm~C Bb F Gm7 Dm/A~A7'); Z=bars('Fadd9 Dm7 Bbadd9 C7sus Fadd9 Dm7 Gm7 C7sus'); ch=A+A+B+A+Z+B+B; H=[]
    kit(s,56,H=H,p=(1,50,180,10,.8)); claps(s,'cp',56,'x---x---x-x-x---'); bassl(s,'bs',I.reese,ch,'0--0-00-0--0-2-0',.95,.25,.28,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4)
    for i in range(0,56,4): s.put('bl',bell(146.8 if ch[i].startswith('D') else 174.6 if ch[i].startswith('F') else 116.5),s.t(i*4),.9)
    M=lambda k,q:dg(k,'min',q); s.mel('pn',I.pno,0,M('D5',E5),.8,rel=.1,leg=.86); s.mel('br',I.tp,0,M('D4',E5),.62,rel=.12,leg=.86); s.mel('st',I.vlns,32,M('D5',E5),.8,rel=.12,leg=.86); s.mel('ld',I.lead,32,M('D4',E5),.8,leg=.88); s.mel('br',I.hn,32,M('D3',[(1,4),(6,4),(7,4),(3,4),(4,4),(1,4),(4,4),(5,4)]),.68,rel=.2)
    for i in(0,16): s.mel('st',I.vln,64+i,M('D5',B1),.88,rel=.2); s.mel('st',I.vla,64+i,M('D4',B1),.78,rel=.2); s.mel('br',I.hn,64+i,M('D4',B1),.68,rel=.18)
    s.mel('pn',I.pno,96,M('D5',E5),.8,rel=.1,leg=.86); s.mel('ld',I.lead,96,M('D4',E5),.8,leg=.88); s.mel('mb',I.mbox,96,M('D6',E5),.5); s.mel('br',I.tb,96,M('D3',[(1,4),(6,4),(7,4),(3,4),(4,4),(1,4),(4,4),(5,4)]),.8,rel=.2)
    F=dg('F4','maj',A1+A2[:-1]+[(0,1)]); s.mel('br',I.tp,128,F,.72,rel=.16); s.mel('br',I.hn,128,up(F,-12),.7,rel=.2); s.mel('st',I.vln,128,up(F),.85,rel=.25); s.mel('mb',I.mbox,128,up(F,24),.5); pads(s,'ch',I.choir,ch[32:],58,75,3,.75,128,.5)
    for i in(0,16,32,48): s.mel('st',I.vln,160+i,M('D5',B1),.9,rel=.2); s.mel('br',I.tp,160+i,M('D4',B1),.72,rel=.16); s.mel('pn',I.pno,160+i,M('D5',B1),.7,rel=.15); (s.mel('ld',I.lead,160+i,M('D4',B1),.7) if i>16 else 0)
    cr_(s,(0,32,64,96,128,160,192),(60,124,188)); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55); return s.render(o,-15)
def last3(o):   # さいごの 一音 3：小さな うた。てのひらの 鼓動だけ
    s=Song('last3',88,32); s.air=1.; buses(s,'a',dict(bm=dict(g=.7,rv='big',rg=.3),sb=dict(g=.6),lh=dict(g=.72,rv='hall',rg=.28,p=-.1),pd=dict(g=.4,rv='big',rg=.45,w=1.2)))
    buses(s,'b',dict(so=dict(g=.76,rv='hall',rg=.38,p=.08),pn=dict(g=.8,rv='hall',rg=.3,p=-.05),st=dict(g=.72,rv='hall',rg=.36,w=1),ch=dict(g=.45,rv='big',rg=.5,w=1.2),br=dict(g=.55,rv='hall',rg=.3,p=.12),cr=dict(g=.3,rv='big',rg=.2)))
    A=bars('Gadd9 Em7 Cadd9 D7sus Gadd9 Em7 Am7 D7sus'); B=bars('Cadd9 D7/F#~G Am7 G/D~D7 Cadd9 D7/F#~G Am7 G/D~D7'); ch=A+A+B+A; TH=dg('G4','maj',A1+A2[:-1]+[(0,1)])
    for i in range(32): s.put('bm',boom(),s.t(i*4),.9); s.put('bm',boom(1,.85),s.t(i*4+.5),.5)
    bassl(s,'sb',I.sub,ch,'0-------',.7,.5,3,1); arp(s,'lh',I.pno,ch,[0,1,2,3,2,3,1,2],50,69,4,.42,.5,.9,ring=True); pads(s,'pd',I.pad,ch,50,67,4,.45,0,.9)
    s.mel('so',I.solo,0,TH,.66,rel=.4); s.mel('pn',I.pno,32,up(TH),.6,ring=True); s.mel('so',I.solo,32,TH,.6,rel=.4); s.mel('st',I.vc,32,dg('G2','maj',[(1,4),(6,4),(4,4),(5,4),(1,4),(6,4),(2,4),(5,4)]),.55,rel=.5)
    s.mel('st',I.vln,64,dg('G4','maj',B1+B1),.82,rel=.4); s.mel('st',I.vln,80,dg('G5','maj',B1),.66,rel=.4); s.mel('br',I.hn,64,dg('G3','maj',B1+B1),.62,rel=.35); pads(s,'ch',I.choir,ch[16:],58,75,4,.7,64,.8); s.mel('pn',I.pno,64,dg('G5','maj',B1+B1),.5,ring=True)
    s.mel('st',I.vln,96,up(TH),.82,rel=.4); s.mel('so',I.solo,96,TH,.7,rel=.4); s.mel('pn',I.pno,96,up(TH),.78,ring=True); s.mel('br',I.hn,96,TH,.6,rel=.35); cr_(s,(64,96)); return s.render(o,-17)
def encore(o):   # アンコール：おわらせない 曲。五つの 章の 戦いが つぎつぎ 顔を 出し、おわりそうで おわらない
    s=Song('encore',194,64); buses(s,'a',dict(kd=dict(g=.84),dr=dict(g=.64,rv='room',rg=.12),bs=dict(g=.72),pd=dict(g=.34,rv='hall',rg=.3,w=1.2),cp=dict(g=.5,rv='hall',rg=.25,w=1.1)))
    buses(s,'b',dict(pn=dict(g=.82,rv='plate',rg=.22,p=.1),ld=dict(g=.52,rv='plate',rg=.2,dl=.75,dg=.25),sq=dict(g=.3,rv='plate',rg=.2,p=.3),st=dict(g=.76,rv='hall',rg=.3,w=1),br=dict(g=.68,rv='hall',rg=.28,p=-.1),mb=dict(g=.42,rv='hall',rg=.25,p=-.35),cr=dict(g=.38,rv='hall',rg=.2)))
    A=bars('F#m D E A Bm F#m G#m7b5 C#7'); B=bars('D A Bm7 F#m~E D A Bm7 F#m/C#~C#7'); C=bars('Bm Bm F#m F#m G#m7b5 G#m7b5 C#7 C#7'); ch=A+A+B+C+A+B+A+B; H=[]
    kit(s,64,k=(0,.75,2.5),H=H,p=(1,50,180,10,.8),hh='x-oxx-oxx-oxx-ox'); claps(s,'cp',64,'x-x-xxx-x-x-xxx-',0,.5); bassl(s,'bs',I.reese,ch,'0-00-0-00-0-7-0-',.95,.25,.24,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4)
    M=lambda k,q:dg(k,'min',q); r=[(5,.5),(8,.5),(3,.5),(8,.5),(5,.5),(8,.5),(3,.5),(8,.5),(6,.5),(8,.5),(3,.5),(8,.5),(6,.5),(10,.5),(8,.5),(6,.5),(7,.5),(9,.5),(4,.5),(9,.5),(7,.5),(9,.5),(4,.5),(7,.5),(5,.5),(7,.5),(3,.5),(7,.5),(10,.5),(7,.5),(5,.5),(3,.5),(8,.5),(6,.5),(4,.5),(6,.5),(8,.5),(6,.5),(4,.5),(6,.5),(8,.5),(5,.5),(3,.5),(5,.5),(8,.5),(5,.5),(10,.5),(8,.5),(9,.5),(8,.5),(6,.5),(4,.5),(6,.5),(8,.5),(9,.5),(11,.5),('7#',.5),(9,.5),(5,.5),('7#',.5),(9,1),('7#',1)]
    s.mel('pn',I.pno,0,M('F#4',r),.8,rel=.08,leg=.8); s.mel('sq',I.sq,0,M('F#4',E5),.7,leg=.75); s.mel('ld',I.lead,32,M('F#4',E5),.82,leg=.88); s.mel('st',I.vlns,32,M('F#5',E5),.8,rel=.12,leg=.84); s.mel('pn',I.pno,32,M('F#5',r),.5,rel=.08,leg=.8)
    for q in(64,160,224):
        for i in(0,16): s.mel('st',I.vln,q+i,M('F#5',B1),.88,rel=.2); s.mel('st',I.vla,q+i,M('F#4',B1),.76,rel=.2); s.mel('br',I.tp if q>99 else I.hn,q+i,M('F#4',B1),.68,rel=.16); (s.mel('pn',I.pno,q+i,M('F#5',B1),.6,rel=.12) if q>99 else 0)
    c_=[(4,1),(6,1),(8,2),(6,2),(4,2),(5,1),(3,1),(8,2),(5,2),(3,2),(4,1),(6,1),(9,2),(8,2),(6,2),('7#',3),(9,1),(11,2),('7#',2)]; s.mel('br',I.tb,96,M('F#3',c_),.85,rel=.2); s.mel('br',I.hn,96,M('F#3',c_),.8,rel=.2); s.mel('mb',I.mbox,96,M('F#5',c_),.6); s.mel('st',I.vln,96,M('F#5',c_),.6,rel=.25)
    s.mel('pn',I.pno,128,M('F#5',E5),.8,rel=.1,leg=.85); s.mel('ld',I.lead,128,M('F#4',E5),.8,leg=.88); s.mel('mb',I.mbox,128,M('F#6',E5),.45); s.mel('pn',I.pno,192,M('F#5',r),.8,rel=.08,leg=.8); s.mel('br',I.tp,192,M('F#4',E5),.68,rel=.12,leg=.84); s.mel('st',I.vlns,192,M('F#5',E5),.8,rel=.12,leg=.84); s.mel('ld',I.lead,192,M('F#4',E5),.7,leg=.88)
    cr_(s,(0,32,64,96,128,160,192,224),(60,124,188)); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55); return s.render(o,-15)
def owari(o):   # さいごの 曲：五時の うた。―― さいごの 一音が、 鳴る
    s=Song('owari',88,44,loop=False); s.tail=9; buses(s,'a',dict(p1=dict(g=.84,rv='hall',rg=.28,p=.14),p2=dict(g=.74,rv='hall',rg=.28,p=-.16),bs=dict(g=.62),pd=dict(g=.42,rv='big',rg=.4,w=1.2),so=dict(g=.72,rv='hall',rg=.36,p=.1),st=dict(g=.76,rv='hall',rg=.34,w=1),br=dict(g=.62,rv='hall',rg=.3,p=-.1),ch=dict(g=.46,rv='big',rg=.48,w=1.2),bl=dict(g=.5,rv='big',rg=.45),mb=dict(g=.42,rv='hall',rg=.4,p=.35),bm=dict(g=.66,rv='big',rg=.3),cr=dict(g=.34,rv='big',rg=.22),dr=dict(g=.4,rv='big',rg=.25)))
    A=bars('Fadd9 Dm7 Bbadd9 C7sus Fadd9 Dm7 Gm7 C7sus'); B=bars('Bbadd9 C7/E~F Gm7 F/C~C7 Bbadd9 C7/E~F Gm7 F/C~C7'); ch=A+A+B+A+bars('Bbadd9 C7sus Am7 Dm7 Gm7 Gm7/C Bbadd9 C7sus Fadd9 Fadd9 Fadd9 Fadd9'); t=dg('F4','maj',A1+A2); t0=dg('F4','maj',A1+A2[:-1]+[(0,1)])
    arp(s,'p2',I.pno,ch[:40],[0,1,2,3,2,3,1,2],50,68,4,.44,.5,.9,ring=True); bassl(s,'bs',I.sub,ch[8:40],'0---0-2-',.75,.5,1.2,1,32); pads(s,'pd',I.pad,ch[:40],50,67,4,.48,0,.8)
    s.mel('p1',I.pno,0,t0,.62,ring=True); s.mel('so',I.solo,32,t0,.7,rel=.35); s.mel('p1',I.pno,32,up(t0),.52,ring=True); s.mel('st',I.vc,32,dg('F2','maj',[(1,4),(6,4),(4,4),(5,4),(1,4),(6,4),(2,4),(5,4)]),.55,rel=.5)
    s.mel('st',I.vln,64,dg('F4','maj',B1+B1),.86,rel=.35); s.mel('st',I.vln,80,dg('F5','maj',B1),.7,rel=.35); s.mel('br',I.hn,64,dg('F3','maj',B1+B1),.68,rel=.35); s.mel('p1',I.pno,64,dg('F5','maj',B1+B1),.6,ring=True); pads(s,'ch',I.choir,ch[16:40],58,75,4,.7,64,.8); s.dr('dr',lambda:d_snare(tone=150,dk=9),'--------x-------',.8,.25,64,16)
    s.mel('st',I.vln,96,up(t),.88,rel=.4); s.mel('st',I.vla,96,t,.82,rel=.4); s.mel('br',I.tp,96,t,.66,rel=.25); s.mel('p1',I.pno,96,up(t),.84,ring=True); s.mel('mb',I.mbox,96,up(t,24),.5,ring=True)
    co=dg('F5','maj',[(8,2),(6,2),(9,2),(7,2),(7,2),(5,2),(8,2),(6,2),(4,2),(6,2),(5,1),(3,1),(2,2),(3,1),(5,1),(8,2),(7,1),(5,1),(4,1),(2,1)]); s.mel('st',I.vln,128,co,.84,rel=.4); s.mel('p1',I.pno,128,co,.7,ring=True); s.mel('br',I.hn,128,up(co,-24),.66,rel=.35); s.mel('mb',I.mbox,128,up(co),.4,ring=True)
    for q in range(0,40,2): s.put('bm',boom(),s.t(q*4),.6 if q<16 else .9)
    cr_(s,(64,96,128),(60,156))
    # ひと呼吸の しずけさ のあと、さいごの 一音（いちばん 高い、きらきらした ファ）
    q0=162
    for k,v in((89,.8),(77,.7),(65,.6),(53,.7),(41,.8)): s.n('p1',I.pno,q0,k,12,v,3.)
    s.n('mb',I.mbox,q0,89,4,.7,1.); s.put('bl',bell(174.6,5.),s.t(q0),1.); s.put('bl',bell(349.2,4.),s.t(q0+.02),.5); s.put('bm',boom(),s.t(q0),1.)
    for k in(53,60,65,69,72,77): s.n('st',I.vln if k>60 else I.vc,q0+2,k,10,.5,2.4)
    for k in(65,69,72,77): s.n('ch',I.choir,q0+2,k,10,.5,2.4)
    return s.render(o,-17)
ALL5='oto gakuya battle5 tact last1 last2 last3 encore owari'.split()
if __name__=='__main__':
    o=sys.argv[1]; J={}
    for k in sys.argv[2:] or ALL5: J[k]=globals()[k](o); json.dump(J[k],open(f'{o}/{k}.json','w'))
