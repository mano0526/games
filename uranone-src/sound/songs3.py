# 第3章「帰らない 船」の 曲。どれも 五時のうた（A1・A2・B1）から。船の曲は 3拍子の 船歌、霧笛の曲は 旋律を 2倍に のばした 低い 汽笛 → 3段階目で もとの 速さと 長調に もどる
from songs2 import *
from songs import _noise
from songs2 import buses,mar
X2=lambda a:[(k,d*2) for k,d in a]; up=lambda q,n=12:[(k+n if k!='-' else k,d) for k,d in q]
A2e=A2[:-1]+[(5,1)]
SH1=[(3,1),(5,1),(8,1),(7,1.5),(5,.5),(6,1),(4,1),(6,1),(5,1),(3,2),(2,1)]; SH2=[(3,1),(5,1),(8,1),(9,1.5),(8,.5),(10,1),(9,1),(8,1),(7,1),(8,3)]
SHB=[(6,1.5),(7,.5),(8,1),(5,2),(4,.5),(5,.5),(3,2),(1,1),(2,3),(6,1.5),(7,.5),(8,1),(9,2),(10,1),(8,2),(6,1),('7#',3)]
def horn(f=62,L=2.2,g=.8):   # 霧笛：ふたつの 低い音の うなり
    t=T(L); e=np.minimum(1,t/.18)*np.minimum(1,(L-t)/.5); x=sum(np.sin(2*np.pi*f*k*t*(1+.0016*q)+q)/k**.8 for k in(1,2,3,4,5) for q in(0,1)); return st(np.tanh(x*.5)*e*g*.6)
def minato(o):   # 夜明けの 港：波と、とおい 五時のうた
    s=Song('minato',84,32); s.air=1.; buses(s,'a',dict(gt=dict(g=.8,rv='hall',rg=.25,p=-.2),ba=dict(g=.7,rv='room',rg=.1),pd=dict(g=.42,rv='big',rg=.4,w=1.2),wv=dict(g=.32,w=1),ld=dict(g=.8,rv='hall',rg=.35,p=.15),pn=dict(g=.6,rv='hall',rg=.35,p=.2),st=dict(g=.5,rv='hall',rg=.4,w=1)))
    A=bars('Gadd9 Em7 Cadd9 D7sus Gadd9 Em7 Am7 D7sus'); B=bars('Cadd9 D7/F#~G Am7 G/D~D7 Cadd9 D7/F#~G Am7 G/D~D7'); ch=A+A+B+A
    arp(s,'gt',I.hp,ch,[0,2,1,3,2,1,3,2],50,70,4,.55,.5,.9,ring=True); bassl(s,'ba',I.cbp,ch,'0---2-0-',.6,.5,.9,1); pads(s,'pd',I.pad,ch,52,68,4,.5,0,1.2)
    for i in range(0,32,2): t_=T(s.sp*8); s.put('wv',st(bp(_noise(len(t_),i+3),250,2600)*(np.sin(np.pi*np.linspace(0,1,len(t_)))**3)*.6),s.t(i*4+(i%4)*.5),.8)
    s.mel('pn',I.pno,0,dg('G4','maj',A1+A2e),.45,ring=True); s.mel('ld',I.cl,32,dg('G4','maj',A1+A2e),.62,rel=.3,swell=.1); s.mel('ld',I.fl,64,dg('G5','maj',B1+B1),.6,rel=.3); s.mel('st',I.vln,80,dg('G4','maj',B1),.5,rel=.5); s.mel('pn',I.pno,96,dg('G5','maj',A1+A2e),.5,ring=True); s.mel('st',I.vc,96,dg('G2','maj',[(1,4),(-6,4),(4,4),(5,4),(1,4),(-6,4),(2,4),(5,4)]),.45,rel=.6)
    return s.render(o,-20)
def ship(o):   # 帰らずの 船歌：三拍子。手拍子と 足ぶみ
    s=Song('ship',156,64,bpb=3); buses(s,'a',dict(gt=dict(g=.7,rv='room',rg=.18,p=-.2),ba=dict(g=.9,rv='room',rg=.1),pd=dict(g=.4,rv='big',rg=.4,w=1.2),kd=dict(g=.7,rv='hall',rg=.15),tm=dict(g=.42,rv='room',rg=.2,p=.3),cr=dict(g=.3,rv='hall',rg=.2)))
    buses(s,'b',dict(ac=dict(g=.72,rv='hall',rg=.25,p=.12),fl=dict(g=.6,rv='hall',rg=.32,p=-.25),st=dict(g=.62,rv='hall',rg=.32,w=1),br=dict(g=.6,rv='hall',rg=.32,p=.2),ch=dict(g=.5,rv='big',rg=.4,w=1.2)))
    A=bars('Gm Cm Cm Gm Gm Gm F Gm'); A_=bars('Gm Cm Eb Gm Gm Eb F Gm'); B=bars('Eb Bb Gm D7 Eb F Cm D7'); ch=A+A_+A+A_+B+B+A+A_
    for i,c in enumerate(ch):
        V=voi(c,55,72,4); b=low(c,2); s.n('ba',I.cbp,i*3,b-12 if b>45 else b,1.1,.85,.15); s.n('ba',I.cbp,i*3+2,fif(c,2)-(12 if b>45 else 0),.7,.45,.12) if i%2 else None
        for h in(1,2): [s.n('gt',I.vlnp,i*3+h,q,.6,.5,.1) for q in V[:3]]
        s.put('kd',boom()*.7,s.t(i*3),.9)
    pads(s,'pd',I.dpad,ch,50,67,4,.55,0,1.); s.dr('tm',lambda:st(one('VSCO 1 Percussion/varWood/tambourine_Down.wav',.35))*.6,'--x-x-',.5,.5,24,56); s.dr('kd',lambda:st(one('VSCO 1 Percussion/varWood/wood_click2_mp.wav',.15)),'x---x-',.7,.5,48,48)
    th=SH1+SH2
    s.mel('ac',I.cl,0,dg('G4','min',th),.7,rel=.12,leg=.92); s.mel('ac',I.sq,24,dg('G4','min',th),.32,leg=.9); s.mel('ac',I.cl,24,dg('G4','min',th),.62,rel=.12,leg=.92); s.mel('fl',I.fl,48,dg('G5','min',th),.65,rel=.15); s.mel('st',I.vlns,48,dg('G4','min',th),.6,rel=.2)
    s.mel('st',I.vln,96,dg('G4','min',SHB),.78,rel=.25); s.mel('br',I.hn,96,dg('G2','min',[(6,3),(3,3),(1,3),(5,3),(6,3),(7,3),(4,3),(5,3)]),.7,rel=.3); s.mel('st',I.vln,120,dg('G5','min',SHB),.78,rel=.25); s.mel('br',I.hn,120,dg('G3','min',SHB),.72,rel=.25); pads(s,'ch',I.choir,ch[32:48],55,72,3,.7,96,.6)
    s.mel('fl',I.fl,144,dg('G5','min',th),.62,rel=.15); s.mel('ac',I.cl,144,dg('G4','min',th),.72,rel=.12,leg=.92); s.mel('br',I.tb,144,dg('G2','min',[(1,3),(4,3),(4,3),(1,3),(1,3),(1,3),(7,3),(1,3),(1,3),(4,3),(6,3),(1,3),(1,3),(6,3),(7,3),(1,3)]),.6,rel=.3)
    for b in(48,96,144): s.put('cr',crash(CRm)(),s.t(b),.7)
    return s.render(o,-17.5)
def mess(o):   # 船の 食堂：スープの 湯気
    s=Song('mess',92,32,swing=.3); s.air=1.; buses(s,'a',dict(pn=dict(g=.8,rv='room',rg=.2,p=-.15),ba=dict(g=.9,rv='room',rg=.08),dr=dict(g=.42,rv='room',rg=.18),ld=dict(g=.8,rv='plate',rg=.25,p=.15),st=dict(g=.45,rv='hall',rg=.35,w=1),mb=dict(g=.26,rv='hall',rg=.4,p=.4)))
    A=bars('Bbadd9 Gm7 Cm7 F7 Bbadd9 Gm7 Cm7 F7'); B=bars('Ebadd9 F7/A~Bb Cm7 Bb/F~F7 Ebadd9 F7/A~Bb Cm7 Bb/F~F7'); ch=A+A+B+A
    comp_(s,'pn',I.pno,ch,'x--x--x-',50,67,4,.5,.5,.5,rel=.25,roll=.012); bassl(s,'ba',I.cbp,ch,'0--20-7-',.75,.5,.8,1); s.dr('dr',mar,'--x---x-',.5,.5,0,32); s.dr('dr',lambda:d_ride()*.7,'x---x---',.35,.5,32,24); s.dr('dr',KICK(50,90,9,.15),'x---x---',.45,.5,0,32)
    s.mel('ld',I.cl,0,dg('Bb3','maj',A1+A2e),.7,rel=.15,leg=.93); s.mel('ld',I.fl,32,dg('Bb4','maj',A1+A2e),.65,rel=.15,leg=.93); s.mel('st',I.vc,32,dg('Bb2','maj',[(5,2),(3,2),(5,2),(4,2),(4,2),(2,2),(4,4)]*2),.45,rel=.4); s.mel('ld',I.cl,64,dg('Bb3','maj',B1+B1),.7,rel=.15); s.mel('st',I.vln,80,dg('Bb4','maj',B1),.5,rel=.35); s.mel('mb',I.mbox,96,dg('Bb5','maj',A1+A2e),.5); s.mel('ld',I.cl,96,dg('Bb3','maj',A1+A2e),.62,rel=.15,leg=.93)
    return s.render(o,-19)
def battle3(o):   # 戦い その3：あらしの 甲板。船歌が 走りだす
    s=Song('battle3',168,48); buses(s,'a',dict(kd=dict(g=.8,rv='room',rg=.05),dr=dict(g=.6,rv='room',rg=.14),bs=dict(g=.72),gt=dict(g=.5,rv='room',rg=.12,w=1),sp=dict(g=.5,rv='hall',rg=.2,w=1)))
    buses(s,'b',dict(ld=dict(g=.55,rv='plate',rg=.2,dl=.75,dg=.2),st=dict(g=.74,rv='hall',rg=.28,w=1),br=dict(g=.62,rv='hall',rg=.26,p=.15),pn=dict(g=.7,rv='plate',rg=.2,p=-.1),cr=dict(g=.35,rv='hall',rg=.2)))
    A=bars('Em Em C D Em Em Am B7'); B=bars('C G D Em C G Am B7'); C=bars('Am Em D G Am Em F#m7b5 B7'); ch=A+A+B+C+A+B; H=[]
    for i in range(48):
        for h in((0,1.5,2,3.5) if i%2 else (0,1.5,3)): s.put('kd',d_kick(1,48,170,9,.7),s.t(i*4+h),.95); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(),'----x-------x---',.95,.25,0,48); s.dr('dr',lambda:d_snare(tone=240,dk=32),'-------g-g----g-',.55,.25,0,48); s.dr('dr',lambda:d_hat(),'x-xox-xox-xox-xo',.45,.25,0,48)
    for b in(28,60,92,124,156,188): s.dr('dr',lambda:d_tom(f=110),'x--x--x-x--x--x-',.8,.25,b)
    bassl(s,'bs',I.bass,ch,'0--0--0-0--0--7-',.9,.25,.24,1); arp(s,'gt',I.pl,ch,[0,2,3,2,1,2,3,2],55,74,4,.65,.5,.3); arp(s,'sp',I.vcs,ch,[0,None,None,0,None,None,0,None]*2,45,62,3,.85,.25,.2)
    # 主題：3+3+2 に きざんだ 五時のうた
    r=[(3,.75),(5,.75),(8,1),(8,.5),(7,.5),(5,.5),(6,1.5),(5,.5),(6,1),(4,.5),(6,.5),(8,.5),(7,.75),(6,.75),(5,.5),(4,.5),(2,1.5),(3,.75),(5,.75),(8,1),(8,.5),(9,.5),(10,.5),(9,1.5),(8,.5),(6,.75),(4,.75),(6,.5),(8,1),(6,1),('7#',1.5),(5,.5),('7#',1),(9,1)]
    n=sum(d for _,d in r); r=r+([(0,32-n)] if n<32 else [])
    s.mel('pn',I.pno,0,dg('E4','min',r),.8,leg=.85,rel=.1); s.mel('pn',I.pno,0,dg('E5','min',r),.65,leg=.85,rel=.1); s.mel('st',I.vlns,32,dg('E5','min',r),.85,leg=.82,rel=.1); s.mel('ld',I.lead,32,dg('E4','min',r),.8,leg=.88); s.mel('br',I.hn,32,dg('E3','min',[(1,8),(6,4),(7,4),(1,8),(4,4),(5,4)]),.6,rel=.2)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('E5','min',B1),.86,rel=.18); s.mel('br',I.tp,64+i,dg('E4','min',B1),.66,rel=.14)
    s.mel('ld',I.lead,96,dg('E4','min',X2(MIR)),.85,leg=.95); s.mel('st',I.vln,96,dg('E5','min',[(4,4),(5,4),(7,4),(7,4),(8,4),(8,4),(9,4),('7#',4)]),.7,rel=.25); s.mel('pn',I.pno,96,dg('E5','min',[(8,.5),(6,.5),(4,.5),(6,.5)]*2+[(8,.5),(5,.5),(3,.5),(5,.5)]*2+[(9,.5),(7,.5),(4,.5),(7,.5)]*2+[(10,.5),(7,.5),(5,.5),(7,.5)]*2+[(8,.5),(6,.5),(4,.5),(6,.5)]*2+[(8,.5),(5,.5),(3,.5),(5,.5)]*2+[(8,.5),(6,.5),(4,.5),(6,.5)]*2+[(9,.5),('7#',.5),(5,.5),('7#',.5)]*2),.5,rel=.08)
    s.mel('pn',I.pno,128,dg('E5','min',r),.8,leg=.85,rel=.1); s.mel('st',I.vlns,128,dg('E5','min',r),.85,leg=.82,rel=.1); s.mel('ld',I.lead,128,dg('E4','min',r),.75,leg=.88)
    for i in(0,16): s.mel('st',I.vln,160+i,dg('E5','min',B1),.9,rel=.18); s.mel('st',I.vla,160+i,dg('E4','min',B1),.8,rel=.18); s.mel('br',I.hn,160+i,dg('E4','min',B1),.75,rel=.18); s.mel('br',I.tb,160+i,dg('E2','min',[(6,4),(3,4),(7,4),(1 if i==0 else 5,4)]),.7,rel=.2)
    for b in(0,32,64,96,128,160): s.put('cr',crash()(),s.t(b),.9)
    for b in(60,124): s.put('cr',swell(s.sp*4),s.t(b),1)
    s.B['bs']['fx']=lambda x:s.side(x,H,.12,.5); return s.render(o,-15.5)
def mihari(o):   # 見はり：探照灯の タンゴ
    s=Song('mihari',132,32); buses(s,'a',dict(pn=dict(g=.8,rv='room',rg=.14,p=-.1),bs=dict(g=.8,rv='room',rg=.08),dr=dict(g=.5,rv='room',rg=.16),tk=dict(g=.4,rv='room',rg=.2,p=.35),sp=dict(g=.55,rv='hall',rg=.2,w=1)))
    buses(s,'b',dict(ld=dict(g=.85,rv='hall',rg=.26,p=.12),st=dict(g=.75,rv='hall',rg=.28,w=1),br=dict(g=.6,rv='hall',rg=.28,p=-.2),gs=dict(g=.2,rv='big',rg=.5,p=.35),cr=dict(g=.33,rv='hall',rg=.2)))
    A=bars('Cm Cm Fm G7 Cm Ab Dm7b5 G7'); B=bars('Fm Bb7 Eb Ab Fm Dm7b5 G7 G7'); ch=A+A+B+A
    comp_(s,'pn',I.pno,ch,'x--x--x-',48,66,4,.7,.5,.25); bassl(s,'bs',I.cbp,ch,'0--0--2-',.95,.5,.35,1); arp(s,'sp',I.vlnp,ch,[None,0,None,1,None,2,None,1],60,77,3,.6,.5,.2)
    s.dr('dr',lambda:d_snare(tone=180,dk=24),'x-----x---x-x---',.55,.25,0,32); s.dr('dr',KICK(48,120,9,.3),'x-----x-----x---',.8,.25,0,32); s.dr('tk',lambda:d_tick(),'x---x---x---x---',.7,.25,0,32)
    v=[(0,.5),(5,.5),('7#',.5),(8,1),(7,.5),(5,.5),(6,.5),(5,3),(3,1),(0,.5),(4,.5),(6,.5),(8,1),(7,.5),(6,.5),(4,.5),(5,3),(2,1),(0,.5),(3,.5),(5,.5),(8,1),(9,.5),(10,1),(8,2),(6,2),(4,1),(6,1),(8,1),(9,1),('7#',3),(0,1)]
    s.mel('ld',I.vln,0,dg('C5','min',v),.8,rel=.14,leg=.9); s.mel('ld',I.cl,32,dg('C4','min',v),.8,rel=.12,leg=.9); s.mel('st',I.vlns,32,dg('C5','min',v),.7,rel=.14,leg=.85); s.mel('br',I.hn,32,dg('C3','min',[(1,8),(4,4),(5,4),(1,4),(6,4),(2,4),(5,4)]),.6,rel=.25)
    s.mel('st',I.vln,64,dg('C5','min',B1+[(6,1.5),(7,.5),(8,1),(6,1),(4,1),(6,1),(8,2),('7#',2),(5,2),('7#',2),(9,2)]),.85,rel=.22); s.mel('gs',I.glass,64,dg('C6','min',[(6,4),(7,4),(5,4),(8,4),(6,4),(4,4),(5,8)]),.6)
    s.mel('st',I.vln,96,dg('C5','min',v),.85,rel=.14,leg=.88); s.mel('ld',I.cl,96,dg('C4','min',v),.7,rel=.12,leg=.9); s.mel('br',I.tp,96,dg('C4','min',v),.55,rel=.12,leg=.8)
    for b in(32,64,96): s.put('cr',crash(CRm)(),s.t(b),.8)
    return s.render(o,-16.5)
def horn1(o):   # 霧笛 1：霧の 中から。旋律は 2倍に のびて、だれも 気づかない
    s=Song('horn1',144,32); buses(s,'a',dict(cs=dict(g=.8,rv='hall',rg=.2,w=1,p=-.1),bs=dict(g=.68),bm=dict(g=.8,rv='big',rg=.25),dr=dict(g=.5,rv='hall',rg=.18),pd=dict(g=.42,rv='big',rg=.35,w=1.2),fh=dict(g=.6,rv='big',rg=.4)))
    buses(s,'b',dict(br=dict(g=.82,rv='hall',rg=.3,p=.1),st=dict(g=.75,rv='hall',rg=.3,w=1),ch=dict(g=.5,rv='big',rg=.45,w=1.2),pn=dict(g=.6,rv='hall',rg=.25,p=-.15),cr=dict(g=.38,rv='hall',rg=.2)))
    A=bars('Fm Fm Ab Db Bbm Fm Gm7b5 C7'); B=bars('Db Eb Ab Fm Bbm Eb C7 C7'); ch=A+A+B+A
    arp(s,'cs',I.vcs,ch,[0,0,1,0,2,0,1,0,3,0,2,0,1,0,2,1],41,60,4,.8,.25,.2); bassl(s,'bs',I.reese,ch,'0--0--0---0--0--',.85,.25,.5,1); pads(s,'pd',I.dpad,ch,47,64,4,.6,0,.8)
    for i in range(32):
        for j in(0,.75,1.5,3): s.put('bm',boom(),s.t(i*4+j),1. if j==0 else .6)
    for b in(0,32,64,96): s.put('fh',horn(43.65,s.sp*3.4),s.t(b),.9); s.put('fh',horn(46.25,s.sp*3.4),s.t(b+4),.8)
    s.dr('dr',lambda:d_snare(tone=150,dk=11),'----x--x----x-gg',.9,.25,32,24); s.dr('dr',lambda:d_hat(),'x-o-x-oox-o-x-oo',.4,.25,32,24)
    L=dg('F3','min',X2(A1)); s.mel('br',I.hn,0,L,.85,rel=.3); s.mel('br',I.tb,0,up(L,-12),.75,rel=.25); s.mel('br',I.hn,32,up(L),.85,rel=.3); s.mel('br',I.tb,32,L,.8,rel=.25); s.mel('st',I.vln,32,up(L,24),.7,rel=.3); arp(s,'st',I.vlns,ch[8:16],[3,2,1,2]*4,60,77,4,.5,.25,.18,32)
    B_=[(6,3),(8,1),(9,2),(7,2),(5,2),(7,2),(8,4),(6,3),(8,1),(9,2),(11,2),('7#',4),(9,2),('7#',2)]; s.mel('st',I.vln,64,dg('F4','min',B_),.85,rel=.3); s.mel('st',I.vla,64,dg('F3','min',B_),.85,rel=.3); s.mel('br',I.tp,64,dg('F4','min',B_),.6,rel=.2); pads(s,'ch',I.choir,ch[16:],58,75,3,.75,64,.6)
    s.mel('br',I.tb,96,L,.9,rel=.25); s.mel('br',I.tp,96,up(L),.75,rel=.2); s.mel('st',I.vln,96,up(L,24),.85,rel=.3); arp(s,'pn',I.pno,ch[24:],[3,2,1,2]*4,65,84,4,.6,.25,.2,96)
    for b in(0,32,64,96): s.put('cr',crash()(),s.t(b),.9)
    for b in(60,124): s.put('cr',swell(s.sp*4),s.t(b),1)
    return s.render(o,-15.8)
def horn2(o):   # 霧笛 2：全速 前進
    s=Song('horn2',176,48); buses(s,'a',dict(kd=dict(g=.82),dr=dict(g=.62,rv='room',rg=.12),bs=dict(g=.72),pd=dict(g=.38,rv='hall',rg=.3,w=1.2),gt=dict(g=.42,rv='room',rg=.14,w=1),fh=dict(g=.5,rv='big',rg=.35)))
    buses(s,'b',dict(pn=dict(g=.8,rv='plate',rg=.22,p=.1),ld=dict(g=.52,rv='plate',rg=.2,dl=.75,dg=.25),st=dict(g=.76,rv='hall',rg=.3,w=1),br=dict(g=.72,rv='hall',rg=.28,p=-.1),ch=dict(g=.42,rv='big',rg=.4,w=1.2),cr=dict(g=.36,rv='hall',rg=.2)))
    A=bars('Fm Db Eb Fm Fm Db Bbm C7'); B=bars('Db Ab Bbm7 Fm~Eb Db Ab Bbm7 Fm/C~C7'); C=bars('Bbm Bbm Fm Fm Gm7b5 Gm7b5 C7 C7'); ch=A+A+B+A+C+B; H=[]
    for i in range(48):
        for h in((0,1,2,3) if 32<=i<40 or i%4==3 else (0,1.5,2.5)): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),1.); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(tone=205,dk=17),'----x-------x---',1.,.25,0,48); s.dr('dr',lambda:d_snare(tone=255,dk=32),'--g----g-g----gg',.55,.25,0,48); s.dr('dr',lambda:d_hat(),'x-xox-x-x-xox-xo',.48,.25,0,48); s.dr('dr',lambda:d_ride(),'x-x-x-x-x-x-x-x-',.35,.25,64,8); s.dr('dr',lambda:d_ride(),'x-x-x-x-x-x-x-x-',.35,.25,160,8)
    bassl(s,'bs',I.reese,ch,'0--0-00-0--0-2-0',.95,.25,.3,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4); arp(s,'gt',I.pl,ch,[0,2,1,2,3,2,1,2],56,75,4,.6,.5,.3)
    a=[(3,.5),(5,.5),(8,1.5),(7,.5),(5,1),(6,1.5),(4,.5),(6,1),(8,1),(7,1.5),(5,.5),(4,.5),(2,.5),(4,1),(3,3),(0,1),(3,.5),(5,.5),(8,1.5),(9,.5),(10,1),(8,1.5),(6,.5),(8,1),(10,1),(11,1.5),(10,.5),(8,1),(6,1),('7#',2),(5,1),('7#',1)]
    s.mel('pn',I.pno,0,dg('F4','min',a),.75,ring=True); s.mel('br',I.tp,0,dg('F4','min',a),.62,rel=.12,leg=.88); s.mel('st',I.vlns,32,dg('F5','min',a),.8,rel=.14,leg=.88); s.mel('ld',I.lead,32,dg('F4','min',a),.8); s.mel('br',I.hn,32,dg('F3','min',[(1,4),(6,4),(7,4),(1,4),(1,4),(6,4),(4,4),(5,4)]),.7,rel=.2)
    for b,k in((64,'F4'),(160,'F5')):
        for i in(0,16): s.mel('st',I.vln,b+i,dg(k,'min',B1),.88,rel=.2); s.mel('st',I.vla,b+i,dg('F4','min',B1),.78,rel=.2); s.mel('br',I.tp if b>99 else I.hn,b+i,dg('F4' if b>99 else 'F3','min',B1),.7,rel=.18)
    pads(s,'ch',I.choir,ch[40:],58,75,3,.75,160,.5)
    s.mel('pn',I.pno,96,dg('F5','min',a),.8,ring=True); s.mel('ld',I.lead,96,dg('F4','min',a),.82); s.mel('st',I.vln,96,dg('F5','min',[(3,4),(6,4),(4,4),(5,4),(8,4),(6,4),(8,4),('7#',4)]),.7,rel=.25)
    s.mel('br',I.tb,128,dg('F2','min',X2([(4,2),(6,2),(5,2),(3,2),(4,2),(2,2),(5,4)])),.85,rel=.2); s.mel('br',I.hn,128,dg('F3','min',X2([(4,2),(6,2),(5,2),(3,2),(4,2),(2,2),(5,4)])),.8,rel=.2); s.mel('pn',I.pno,128,dg('F5','min',[(8,.5),(6,.5),(4,.5),(6,.5)]*4+[(8,.5),(5,.5),(3,.5),(5,.5)]*4+[(9,.5),(6,.5),(4,.5),(6,.5)]*4+[(9,.5),('7#',.5),(5,.5),('7#',.5)]*4),.55,rel=.1)
    for b in(0,64,128): s.put('fh',horn(43.65,s.sp*5),s.t(b),.8)
    for b in(0,32,64,96,128,160): s.put('cr',crash()(),s.t(b),.9)
    s.put('cr',swell(s.sp*4),s.t(156),1); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55); return s.render(o,-15)
def horn3(o):   # 霧笛 3：霧が 晴れる。「おかえり」
    s=Song('horn3',96,32); buses(s,'a',dict(lh=dict(g=.8,rv='hall',rg=.25,p=-.1),bs=dict(g=.62),kd=dict(g=.68,rv='hall',rg=.12),dr=dict(g=.46,rv='big',rg=.25),pd=dict(g=.42,rv='big',rg=.4,w=1.2),wv=dict(g=.25,w=1)))
    buses(s,'b',dict(pn=dict(g=.88,rv='hall',rg=.28,p=.08),so=dict(g=.8,rv='hall',rg=.35,p=-.12),st=dict(g=.76,rv='hall',rg=.35,w=1),ch=dict(g=.45,rv='big',rg=.5,w=1.2),br=dict(g=.56,rv='hall',rg=.3),gl=dict(g=.22,rv='big',rg=.4,p=.35),cr=dict(g=.33,rv='big',rg=.2)))
    A=bars('Abadd9 Fm7 Dbadd9 Eb7sus Abadd9 Fm7 Bbm7 Eb7sus'); B=bars('Dbadd9 Eb7/G~Ab Bbm7 Ab/Eb~Eb7 Dbadd9 Eb7/G~Ab Bbm7 Ab/Eb~Eb7'); ch=A+A+B+A; TH=dg('Ab4','maj',A1+A2e)
    arp(s,'lh',I.pno,ch,[0,1,2,3,2,3,1,2],50,68,4,.45,.5,.9,ring=True); bassl(s,'bs',I.sub,ch,'0--00-2-',.8,.5,.9,1); pads(s,'pd',I.pad,ch,50,67,4,.5,0,.8); s.dr('kd',KICK(42,120,5.5,.35),'x-----x-x-------',.85,.25,32,24); s.dr('dr',lambda:d_snare(tone=150,dk=9),'--------x-------',.85,.25,64,16); s.dr('dr',lambda:d_hat(),'o-o-o-o-o-o-o-o-',.4,.25,32,24)
    for i in range(0,32,4): t_=T(s.sp*8); s.put('wv',st(bp(_noise(len(t_),i+3),250,2600)*(np.sin(np.pi*np.linspace(0,1,len(t_)))**3)*.6),s.t(i*4),.8)
    s.mel('pn',I.pno,0,TH,.6,ring=True); s.mel('so',I.solo,32,TH,.72,rel=.35); s.mel('pn',I.pno,32,up(TH),.55,ring=True); s.mel('st',I.vc,32,dg('Ab2','maj',[(1,4),(-6,4),(4,4),(5,4),(1,4),(-6,4),(2,4),(5,4)]),.6,rel=.5)
    s.mel('st',I.vln,64,dg('Ab4','maj',B1+B1),.85,rel=.35); s.mel('st',I.vln,80,dg('Ab5','maj',B1),.7,rel=.35); s.mel('br',I.hn,64,dg('Ab3','maj',B1+B1),.68,rel=.35); pads(s,'ch',I.choir,ch[16:],58,75,4,.7,64,.8)
    s.mel('st',I.vln,96,up(TH),.85,rel=.4); s.mel('st',I.vla,96,TH,.8,rel=.4); s.mel('br',I.tp,96,TH,.68,rel=.25); s.mel('pn',I.pno,96,up(TH),.85,ring=True); s.mel('gl',I.gl,96,up(TH,24),.55,ring=True); s.mel('br',I.hn,96,dg('Ab2','maj',[(5,4),(3,4),(4,4),(5,4),(5,4),(3,4),(4,4),(5,4)]),.7,rel=.4)
    for b in(32,64,96): s.put('cr',crash(CRm if b==32 else CR)(),s.t(b),.85)
    for b in(30,62,94): s.put('cr',swell(s.sp*2),s.t(b),.8)
    return s.render(o,-16.5)
def maigo(o):   # 迷子の お知らせ：ピンポンパンポンが 走りだす
    s=Song('maigo',182,48); buses(s,'a',dict(kd=dict(g=.82),dr=dict(g=.62,rv='room',rg=.12),bs=dict(g=.72),pd=dict(g=.36,rv='hall',rg=.3,w=1.2),bl=dict(g=.42,rv='hall',rg=.35,p=.25)))
    buses(s,'b',dict(xy=dict(g=.55,rv='plate',rg=.25,p=-.15),ld=dict(g=.5,rv='plate',rg=.2,dl=.75,dg=.25),sq=dict(g=.3,rv='plate',rg=.2,p=.3),st=dict(g=.72,rv='hall',rg=.3,w=1),pn=dict(g=.8,rv='plate',rg=.22,p=.1),cr=dict(g=.36,rv='hall',rg=.2)))
    A=bars('Am F G C F G Am E7'); B=bars('F C Dm7 Am~G F C Dm7 Am/E~E7'); C=bars('Dm Dm Am Am F F E7 E7'); ch=A+A+B+C+A+B; H=[]
    for i in range(48):
        for h in((0,1,2,3) if i%4==3 else (0,.75,2.5)): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),1.); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(tone=215,dk=17),'----x-------x--g',1.,.25,0,48); s.dr('dr',lambda:d_snare(tone=260,dk=34),'-g-----g-g----g-',.55,.25,0,48); s.dr('dr',lambda:d_hat(),'x-o-x-oxx-o-x-ox',.48,.25,0,48)
    bassl(s,'bs',I.reese,ch,'0--0-0-00--0-7-0',.95,.25,.26,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4)
    PP=[(1,.5),(3,.5),(5,.5),(8,.5),(0,2)]; PQ=[(8,.5),(5,.5),(3,.5),(1,.5),(0,2)]
    for b in range(0,192,32): s.mel('bl',I.glass if 0 else I.gl,b,dg('A5','min',PP+[(0,8)]+PQ),.6,ring=True)
    a=[(3,.5),(5,.5),(8,.5),(8,.5),(7,.5),(5,.5),(6,.5),(5,.5),(6,1),(8,.5),(6,.5),(4,.5),(6,.5),(8,1),(7,.5),(5,.5),(4,.5),(2,.5),(7,1),(5,.5),(4,.5),(5,1),(3,.5),(2,.5),(5,1),(3,1),(6,.5),(8,.5),(10,1),(8,.5),(6,.5),(8,1),(9,.5),(7,.5),(11,1),(9,.5),(7,.5),(9,1),(10,.5),(8,.5),(12,1),(10,.5),(8,.5),(5,1),('7#',2),(9,1),(5,1)]
    n=sum(d for _,d in a); a=a+([(0,32-n)] if n<32 else [])
    s.mel('xy',I.mbox,0,dg('A5','min',a),.7); s.mel('sq',I.sq,0,dg('A4','min',a),.6,leg=.7); s.mel('pn',I.pno,32,dg('A5','min',a),.75,leg=.85,rel=.1); s.mel('ld',I.lead,32,dg('A4','min',a),.8,leg=.88); s.mel('st',I.vlns,32,dg('A4','min',a),.6,leg=.8,rel=.1)
    for b,k in((64,'A4'),(160,'A5')):
        for i in(0,16): s.mel('st',I.vln,b+i,dg(k,'min',B1),.86,rel=.2); s.mel('st',I.vla,b+i,dg('A4','min',B1),.76,rel=.2)
    s.mel('sq',I.sq,64,dg('A5','min',([(8,.25),(6,.25),(3,.25),(6,.25)]*4+[(9,.25),(7,.25),(4,.25),(7,.25)]*4+[(9,.25),(7,.25),(5,.25),(7,.25)]*4+[(8,.25),(5,.25),(3,.25),(5,.25)]*4)*2),.35,leg=.5)
    s.mel('pn',I.pno,96,dg('A5','min',[(4,2),(6,2),(8,2),(6,2),(5,2),(3,2),(5,4),(6,2),(8,2),(10,2),(8,2),(9,4),('7#',4)]),.7,ring=True); s.mel('st',I.vln,96,dg('A4','min',X2([(4,4),(3,4),(3,4),('7#',2),(2,2)])),.65,rel=.3)
    s.mel('pn',I.pno,128,dg('A5','min',a),.8,leg=.85,rel=.1); s.mel('ld',I.lead,128,dg('A4','min',a),.8,leg=.88); s.mel('xy',I.mbox,128,dg('A6','min',a),.45); s.mel('ld',I.lead,160,dg('A4','min',B1+B1),.8)
    for b in(0,32,64,96,128,160): s.put('cr',crash()(),s.t(b),.9)
    s.put('cr',swell(s.sp*4),s.t(156),1); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55); return s.render(o,-15)
ALL3='minato ship mess battle3 mihari horn1 horn2 horn3 maigo'.split()
if __name__=='__main__':
    o=sys.argv[1]; J={}
    for k in sys.argv[2:] or ALL3: J[k]=globals()[k](o); json.dump(J[k],open(f'{o}/{k}.json','w'))
