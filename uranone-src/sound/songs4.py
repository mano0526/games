# 第4章「五時を とめた 塔」の 曲。どれも 五時のうた から。塔＝5拍子、町＝おなじ 所で もどる オルゴール、鐘の 2段階目＝旋律を うしろから（巻きもどし）、3段階目＝もとの うた（さいごの 1音だけ ない）
from songs3 import *
RET=lambda a:[(k,d) for k,d in reversed(a)]
def bell(f,L=3.2,g=.5):   # 鐘：倍音が すこし ずれた 鉄の 音
    t=T(L); x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d) for r,a,d in((.5,.5,.7),(1,1,.9),(1.2,.55,1.4),(1.5,.35,1.6),(2,.6,1.9),(2.76,.3,3),(3.4,.2,4),(5.4,.12,7))); return st(np.tanh(x*.6)*np.minimum(1,t/.002)*np.minimum(1,(L-t)/.3)*g)
def tick_(s,bus,n,a='x---',v=.6): s.dr(bus,lambda:d_tick(),a*4 if len(a)==4 else a,v,.25,0,n)
def tomaru(o):   # とまった 町：オルゴールが おなじ 所で もどる
    s=Song('tomaru',80,16); s.air=1.; buses(s,'a',dict(mb=dict(g=.62,rv='hall',rg=.35,p=.15),pd=dict(g=.42,rv='big',rg=.45,w=1.2),tk=dict(g=.34,rv='room',rg=.25,p=-.35),ba=dict(g=.5,rv='room',rg=.12),pn=dict(g=.5,rv='hall',rg=.4,p=-.15)))
    A=bars('Fadd9 Dm7 Bbadd9 C7sus'); ch=A*4; pads(s,'pd',I.pad,ch,50,66,4,.5,0,1.2); bassl(s,'ba',I.cbp,ch,'0-------',.55,.5,2.4,1); tick_(s,'tk',16)
    p=[(3,1),(5,1),(8,2),(7,1.5),(5,.5),(6,2),(4,1),(6,1),(5,2)]
    for i in range(4): s.mel('mb',I.mbox,i*16,dg('F5','maj',p),.55,ring=True)     # いつも とちゅうで 切れて はじめに もどる
    s.mel('pn',I.pno,16,dg('F4','maj',[(5,4),(3,4),(4,4),(5,4)]*3),.36,ring=True); return s.render(o,-21)
def tower(o):   # 塔：5拍子。歯車と ふりこ
    s=Song('tower',138,32,bpb=5); buses(s,'a',dict(tk=dict(g=.46,rv='room',rg=.2,p=.3),gt=dict(g=.62,rv='room',rg=.2,p=-.25),ba=dict(g=.88,rv='room',rg=.1),pd=dict(g=.4,rv='big',rg=.4,w=1.2),kd=dict(g=.6,rv='hall',rg=.15),bl=dict(g=.3,rv='big',rg=.5,p=.1)))
    buses(s,'b',dict(ld=dict(g=.8,rv='hall',rg=.28,p=.12),fl=dict(g=.62,rv='hall',rg=.32,p=-.2),st=dict(g=.66,rv='hall',rg=.32,w=1),br=dict(g=.55,rv='hall',rg=.32,p=.2),mb=dict(g=.34,rv='hall',rg=.4,p=.4),cr=dict(g=.28,rv='hall',rg=.2)))
    A=bars('Em C Am B7 Em D Am7 B7'); B=bars('C D G Em Am Em F#m7b5 B7'); ch=A+A+B+A
    a=[(3,1),(5,1),(8,1.5),(7,.5),(5,1),(6,3),(5,.5),(4,.5),(6,1),(4,1),(6,1),(8,1.5),(6,.5),(4,1),(5,2),('7#',1),(2,2),(3,1),(5,1),(8,1.5),(9,.5),(10,1),(9,2),(7,1),(4,1),(2,1),(8,1),(6,1),(4,1),(6,1),(8,1),('7#',3),(5,2)]
    b=[(6,1.5),(7,.5),(8,1),(10,2),(9,1.5),(8,.5),(7,1),(4,2),(7,1),(5,1),(3,1),(5,2),(8,2),(7,1),(5,2),(6,1.5),(5,.5),(4,1),(8,2),(5,1.5),(4,.5),(3,1),(5,2),(4,1),(6,1),(2,1),(8,2),('7#',3),(9,1),(5,1)]
    for i,c in enumerate(ch):
        V=voi(c,55,72,4); q=low(c,2); q=q-12 if q>45 else q; s.n('ba',I.cbp,i*5,q,1.1,.85,.15); s.n('ba',I.cbp,i*5+3,fif(c,2)-(12 if fif(c,2)>45 else 0),.8,.6,.12); s.put('kd',boom()*.7,s.t(i*5),.9); s.put('kd',boom()*.5,s.t(i*5+3),.6)
        for h,k in((0,0),(.5,2),(1,1),(1.5,3),(2,2),(2.5,1),(3,0),(3.5,2),(4,3),(4.5,1)): s.n('gt',I.pl if i%16>7 else I.vlnp,i*5+h,V[k],.5,.42,.1)
        for h in range(5): s.put('tk',st(d_tick()),s.t(i*5+h),.8 if h in(0,3) else .45)
        if i%8==0: s.put('bl',bell(164.8),s.t(i*5),.8)
    for i in range(32): pads(s,'pd',I.dpad,[ch[i]],50,67,4,.55,i*5,1.) if 0 else None
    for i,c in enumerate(ch):
        for q in voi(c,50,67,4): s.n('pd',I.dpad,i*5,q,5.,.5,.8)
    s.mel('ld',I.cl,0,dg('E4','min',a),.7,rel=.14,leg=.92); s.mel('fl',I.fl,40,dg('E5','min',a),.62,rel=.15,leg=.92); s.mel('ld',I.cl,40,dg('E4','min',a),.55,rel=.14,leg=.92); s.mel('st',I.vln,80,dg('E4','min',b),.78,rel=.25); s.mel('br',I.hn,80,dg('E3','min',b),.6,rel=.25); s.mel('mb',I.mbox,80,dg('E6','min',b),.4)
    s.mel('st',I.vlns,120,dg('E5','min',a),.72,rel=.2,leg=.92); s.mel('ld',I.cl,120,dg('E4','min',a),.65,rel=.14,leg=.92); s.mel('mb',I.mbox,120,dg('E6','min',a),.4)
    for q in(40,80,120): s.put('cr',crash(CRm)(),s.t(q),.7)
    return s.render(o,-17.5)
def hato(o):   # はとの宿：はと時計が 相の手を 入れる
    s=Song('hato',104,32,swing=.3); s.air=1.; buses(s,'a',dict(pn=dict(g=.78,rv='room',rg=.2,p=-.15),ba=dict(g=.9,rv='room',rg=.08),dr=dict(g=.42,rv='room',rg=.18),ld=dict(g=.8,rv='plate',rg=.25,p=.12),ck=dict(g=.5,rv='room',rg=.25,p=.4),st=dict(g=.42,rv='hall',rg=.35,w=1),tk=dict(g=.3,rv='room',rg=.2,p=-.4)))
    A=bars('Gadd9 Em7 Am7 D7 Gadd9 Em7 Am7 D7'); B=bars('Cadd9 D7/F#~G Am7 G/D~D7 Cadd9 D7/F#~G Am7 G/D~D7'); ch=A+A+B+A
    comp_(s,'pn',I.pno,ch,'--x---x-',50,67,4,.5,.5,.4,rel=.2,roll=.01); bassl(s,'ba',I.cbp,ch,'0--20-7-',.75,.5,.7,1); s.dr('dr',mar,'x---x-x-',.4,.5,0,32); s.dr('dr',KICK(50,90,9,.15),'x---x---',.45,.5,0,32); tick_(s,'tk',32)
    for i in range(3,32,4): s.mel('ck',I.fl,i*4+2,dg('G5','maj',[(5,.5),(3,.5),(5,.5),(3,.5)]) if i%8==3 else dg('G5','maj',[(5,.5),(2,1.5)]),.5,rel=.08,leg=.7)
    s.mel('ld',I.cl,0,dg('G4','maj',A1+A2e),.68,rel=.14,leg=.9); s.mel('ld',I.pno,32,dg('G5','maj',A1+A2e),.55,rel=.2); s.mel('st',I.vc,32,dg('G2','maj',[(5,2),(3,2),(5,2),(7,2),(4,2),(2,2),(5,4)]*2),.42,rel=.4); s.mel('ld',I.fl,64,dg('G4','maj',B1+B1),.62,rel=.14); s.mel('st',I.vln,80,dg('G4','maj',B1),.45,rel=.35); s.mel('ld',I.cl,96,dg('G4','maj',A1+A2e),.68,rel=.14,leg=.9); return s.render(o,-19)
def battle4(o):   # 戦い その4：ぜんまい全開
    s=Song('battle4',174,48); buses(s,'a',dict(kd=dict(g=.8,rv='room',rg=.05),dr=dict(g=.6,rv='room',rg=.14),tk=dict(g=.42,rv='room',rg=.15,p=.35),bs=dict(g=.72),gt=dict(g=.5,rv='room',rg=.12,w=1)))
    buses(s,'b',dict(xy=dict(g=.55,rv='plate',rg=.2,p=-.15),ld=dict(g=.52,rv='plate',rg=.2,dl=.75,dg=.2),st=dict(g=.74,rv='hall',rg=.28,w=1),br=dict(g=.6,rv='hall',rg=.26,p=.15),pn=dict(g=.72,rv='plate',rg=.2,p=.1),cr=dict(g=.34,rv='hall',rg=.2)))
    A=bars('Dm Bb C Dm Dm Bb Gm A7'); B=bars('Bb F Gm7 Dm~C Bb F Gm7 Dm/A~A7'); C=bars('Gm Dm C F Gm Dm Em7b5 A7'); ch=A+A+B+C+A+B; H=[]
    for i in range(48):
        for h in((0,1,2,3) if i%8==7 else (0,1.5,2.5) if i%2 else (0,1.5,3)): s.put('kd',d_kick(1,48,170,9,.7),s.t(i*4+h),.95); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(),'----x-------x---',.95,.25,0,48); s.dr('dr',lambda:d_snare(tone=240,dk=32),'--g----g-g----g-',.5,.25,0,48); s.dr('dr',lambda:d_hat(),'x-xox-xox-xox-xo',.42,.25,0,48); s.dr('tk',lambda:d_tick(),'x-x-x-x-x-x-x-x-',.6,.25,0,48)
    bassl(s,'bs',I.bass,ch,'0--0-0--0--0-7-0',.9,.25,.24,1); arp(s,'gt',I.pl,ch,[0,2,3,1,2,0,3,2],55,74,4,.6,.5,.25)
    a=[(3,.5),(5,.5),(8,1.5),(7,.5),(5,1),(6,1.5),(4,.5),(6,1),(8,1),(7,1.5),(5,.5),(4,.5),(2,.5),(4,1),(3,3),(0,1),(3,.5),(5,.5),(8,1.5),(9,.5),(10,1),(8,1.5),(6,.5),(8,1),(10,1),(11,1.5),(10,.5),(8,1),(6,1),('7#',2),(5,1),('7#',1)]
    st8=[(k,d) for k,d in a]
    s.mel('xy',I.mbox,0,dg('D5','min',st8),.75); s.mel('pn',I.pno,0,dg('D4','min',st8),.75,leg=.85,rel=.1); s.mel('ld',I.lead,32,dg('D4','min',st8),.8,leg=.88); s.mel('st',I.vlns,32,dg('D5','min',st8),.75,leg=.85,rel=.1); s.mel('br',I.hn,32,dg('D3','min',[(1,4),(6,4),(7,4),(1,4),(1,4),(6,4),(4,4),(5,4)]),.6,rel=.2)
    for q in(64,160):
        for i in(0,16): s.mel('st',I.vln,q+i,dg('D5','min',B1),.86,rel=.18); s.mel('br',I.tp if q>99 else I.hn,q+i,dg('D4','min',B1),.66,rel=.14)
    s.mel('pn',I.pno,96,dg('D5','min',[(4,.5),(6,.5),(8,1),(6,1),(4,1),(5,.5),(3,.5),(8,1),(5,1),(3,1),(4,.5),(7,.5),(9,1),(7,1),(4,1),(5,2),(3,2),(4,.5),(6,.5),(8,1),(6,1),(4,1),(5,.5),(3,.5),(8,1),(10,1),(8,1),(6,1),(8,1),(6,1),(4,1),('7#',2),(9,2)]),.75,rel=.1); s.mel('st',I.vla,96,dg('D4','min',[(4,4),(5,4),(4,4),(5,4),(6,4),(5,4),(4,4),(5,4)]),.6,rel=.2)
    s.mel('xy',I.mbox,128,dg('D6','min',st8),.55); s.mel('pn',I.pno,128,dg('D5','min',st8),.75,leg=.85,rel=.1); s.mel('ld',I.lead,128,dg('D4','min',st8),.8,leg=.88); s.mel('st',I.vlns,128,dg('D5','min',st8),.7,leg=.82,rel=.1)
    for q in(0,32,64,96,128,160): s.put('cr',crash()(),s.t(q),.9)
    for q in(60,124): s.put('cr',swell(s.sp*4),s.t(q),1)
    s.B['bs']['fx']=lambda x:s.side(x,H,.12,.5); return s.render(o,-15.5)
def chotan(o):   # チョーシン＆タンシン：せっかちな 高い 声と、のんびりした 低い 声の 掛け合い
    s=Song('chotan',152,32); buses(s,'a',dict(pn=dict(g=.8,rv='room',rg=.14,p=-.1),bs=dict(g=.85,rv='room',rg=.08),dr=dict(g=.5,rv='room',rg=.16),tk=dict(g=.4,rv='room',rg=.2,p=.35),kd=dict(g=.7,rv='room',rg=.08)))
    buses(s,'b',dict(hi=dict(g=.8,rv='hall',rg=.22,p=.22),lo=dict(g=.85,rv='hall',rg=.24,p=-.22),st=dict(g=.6,rv='hall',rg=.28,w=1),cr=dict(g=.32,rv='hall',rg=.2)))
    A=bars('Am Am Dm E7 Am F Bm7b5 E7'); B=bars('F C Dm7 Am~G F C Dm7 Am/E~E7'); ch=A+A+B+A
    comp_(s,'pn',I.pno,ch,'--x---x-',50,67,4,.6,.5,.2); bassl(s,'bs',I.cbp,ch,'0---7---',.95,.5,.5,1); s.dr('kd',KICK(48,120,9,.3),'x-------x---x---',.8,.25,0,32); s.dr('dr',lambda:d_snare(tone=200,dk=26),'----x-------x-gg',.6,.25,0,32); s.dr('tk',lambda:d_tick(),'x-x-x-x-x-x-x-x-',.6,.25,0,32)
    hi=[(8,.25),(9,.25),(8,.25),(5,.25),(3,.5),(5,.5),(0,2),(8,.25),(9,.25),(10,.25),(9,.25),(8,.5),(5,.5),(0,2),(6,.25),(8,.25),(6,.25),(4,.25),(6,.5),(8,.5),(0,2),('7#',.25),(9,.25),('7#',.25),(5,.25),('7#',.5),(9,.5),(0,2),(8,.25),(9,.25),(8,.25),(5,.25),(3,.5),(5,.5),(0,2),(8,.25),(6,.25),(8,.25),(10,.25),(8,.5),(6,.5),(0,2),(4,.25),(6,.25),(8,.25),(6,.25),(9,.5),(8,.5),(0,2),('7#',.5),(5,.5),(9,.5),('7#',.5),(5,1),(0,1)]
    lo=[(0,2),(1,1),(3,1),(0,2),(5,1),(3,1),(0,2),(4,1),(6,1),(0,2),(5,1),(2,1),(0,2),(3,1),(1,1),(0,2),(6,1),(3,1),(0,2),(4,1),(2,1),(5,3),(0,1)]
    for q in(0,32,96): s.mel('hi',I.fl if q==0 else I.vln,q,dg('A4','min',hi),.8,leg=.8,rel=.08); s.mel('lo',I.tb if q else I.hn,q,dg('A2' if q else 'A3','min',lo),.85,rel=.12,leg=.85)
    s.mel('hi',I.vln,64,dg('A4','min',B1+B1),.8,rel=.2); s.mel('lo',I.vc,64,dg('A2','min',[(6,4),(3,4),(4,4),(5,2),(7,2)]+[(6,4),(3,4),(4,4),(5,4)]),.75,rel=.2); s.mel('st',I.vlns,96,dg('A4','min',[(5,8),(6,4),(5,4),(5,4),(6,4),(6,4),(5,4)]),.45,rel=.3)
    for q in(32,64,96): s.put('cr',crash(CRm)(),s.t(q),.8)
    return s.render(o,-16.5)
def bell1(o):   # 鐘 1：とめている。旋律は 鐘の 下で 2倍に のびて いる
    s=Song('bell1',146,32); buses(s,'a',dict(cs=dict(g=.8,rv='hall',rg=.2,w=1,p=-.1),bs=dict(g=.68),bm=dict(g=.8,rv='big',rg=.25),dr=dict(g=.5,rv='hall',rg=.18),pd=dict(g=.42,rv='big',rg=.35,w=1.2),bl=dict(g=.55,rv='big',rg=.4),tk=dict(g=.42,rv='room',rg=.15,p=.35)))
    buses(s,'b',dict(br=dict(g=.8,rv='hall',rg=.3,p=.1),st=dict(g=.76,rv='hall',rg=.3,w=1),ch=dict(g=.5,rv='big',rg=.45,w=1.2),pn=dict(g=.6,rv='hall',rg=.25,p=-.15),cr=dict(g=.38,rv='hall',rg=.2)))
    A=bars('Dm Dm F Bb Gm Dm Em7b5 A7'); B=bars('Bb C F Dm Gm C A7 A7'); ch=A+A+B+A
    arp(s,'cs',I.vcs,ch,[0,0,2,0,1,0,3,0,0,2,0,1,0,3,2,1],38,57,4,.8,.25,.2); bassl(s,'bs',I.reese,ch,'0--0--0-0-----0-',.85,.25,.5,1); pads(s,'pd',I.dpad,ch,47,64,4,.6,0,.8); tick_(s,'tk',32,'x-x-')
    for i in range(32):
        for j in(0,1.5,3): s.put('bm',boom(),s.t(i*4+j),1. if j==0 else .6)
        if i%4==0: s.put('bl',bell(146.8 if i%8==0 else 110.),s.t(i*4),1.)
    s.dr('dr',lambda:d_snare(tone=150,dk=11),'----x--x----x-gg',.9,.25,32,24)
    L=dg('D4','min',X2(A1)); s.mel('br',I.hn,0,up(L,-12),.85,rel=.3); s.mel('br',I.tb,0,up(L,-24),.7,rel=.25); s.mel('st',I.vln,32,up(L),.78,rel=.3); s.mel('br',I.hn,32,L,.8,rel=.3); arp(s,'st',I.vlns,ch[8:16],[3,2,1,2]*4,60,77,4,.45,.25,.18,32)
    B_=[(6,3),(8,1),(9,2),(7,2),(5,2),(7,2),(8,4),(6,3),(8,1),(9,2),(11,2),('7#',4),(9,2),('7#',2)]; s.mel('st',I.vln,64,dg('D5','min',B_),.82,rel=.3); s.mel('st',I.vla,64,dg('D4','min',B_),.85,rel=.3); s.mel('br',I.tp,64,dg('D4','min',B_),.55,rel=.2); pads(s,'ch',I.choir,ch[16:],58,75,3,.75,64,.6)
    s.mel('br',I.tb,96,up(L,-12),.9,rel=.25); s.mel('br',I.tp,96,L,.75,rel=.2); s.mel('st',I.vln,96,up(L),.85,rel=.3); arp(s,'pn',I.pno,ch[24:],[3,2,1,2]*4,65,84,4,.6,.25,.2,96)
    for q in(0,32,64,96): s.put('cr',crash()(),s.t(q),.9)
    for q in(60,124): s.put('cr',swell(s.sp*4),s.t(q),1)
    return s.render(o,-15.8)
def bell2(o):   # 鐘 2：巻きもどし。旋律は うしろから
    s=Song('bell2',178,48); buses(s,'a',dict(kd=dict(g=.82),dr=dict(g=.62,rv='room',rg=.12),bs=dict(g=.72),pd=dict(g=.38,rv='hall',rg=.3,w=1.2),tk=dict(g=.42,rv='room',rg=.15,p=.35),bl=dict(g=.5,rv='big',rg=.35)))
    buses(s,'b',dict(pn=dict(g=.8,rv='plate',rg=.22,p=.1),ld=dict(g=.52,rv='plate',rg=.2,dl=.75,dg=.25),st=dict(g=.76,rv='hall',rg=.3,w=1),br=dict(g=.7,rv='hall',rg=.28,p=-.1),ch=dict(g=.42,rv='big',rg=.4,w=1.2),rv=dict(g=.5,rv='hall',rg=.2),cr=dict(g=.36,rv='hall',rg=.2)))
    A=bars('Dm C Bb Dm Dm C Gm A7'); B=bars('Bb F Gm7 Dm~C Bb F Gm7 Dm/A~A7'); C=bars('Gm Gm Dm Dm Em7b5 Em7b5 A7 A7'); ch=A+A+B+A+C+B; H=[]
    for i in range(48):
        for h in((0,1,2,3) if 32<=i<40 or i%4==3 else (0,1.5,2.5)): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),1.); H.append(i*4+h)
        if i%8==0: s.put('bl',bell(146.8),s.t(i*4),1.)
        if i%4==3: s.put('rv',bell(293.7,s.sp*2,.5)[::-1].copy() if bell(293.7,s.sp*2).ndim==1 else bell(293.7,s.sp*2,.5)[::-1].copy(),s.t(i*4+2),.8)
    s.dr('dr',lambda:d_snare(tone=205,dk=17),'----x-------x---',1.,.25,0,48); s.dr('dr',lambda:d_snare(tone=255,dk=32),'-g-----g-g----gg',.55,.25,0,48); s.dr('dr',lambda:d_hat(),'x-xox-x-x-xox-xo',.48,.25,0,48); s.dr('tk',lambda:d_tick(),'x-x-x-x-x-x-x-x-',.55,.25,0,48)
    bassl(s,'bs',I.reese,ch,'0--0-00-0--0-2-0',.95,.25,.3,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4)
    a=[(5,1),(3,.5),(5,.5),(8,2),(9,1),(7,.5),(9,.5),(11,1),(9,1),(10,1),(8,.5),(6,.5),(5,.5),(6,1.5),(5,1),(3,.5),(1,.5),(3,2),(8,1),(5,.5),(3,.5),(5,2),(7,1),(9,1),(7,1),(4,1),(6,.5),(8,.5),(10,1.5),(8,.5),(6,1),('7#',1.5),(9,.5),('7#',1),(5,1)]
    s.mel('pn',I.pno,0,dg('D4','min',a),.78,ring=True); s.mel('br',I.tp,0,dg('D4','min',a),.6,rel=.12,leg=.88); s.mel('st',I.vlns,32,dg('D5','min',a),.8,rel=.14,leg=.88); s.mel('ld',I.lead,32,dg('D4','min',a),.8); s.mel('br',I.hn,32,dg('D3','min',[(1,4),(7,4),(6,4),(1,4),(1,4),(7,4),(4,4),(5,4)]),.68,rel=.2)
    for q,k in((64,'D5'),(160,'D5')):
        for i in(0,16): s.mel('st',I.vln,q+i,dg(k,'min',B1),.88,rel=.2); s.mel('st',I.vla,q+i,dg('D4','min',B1),.78,rel=.2); s.mel('br',I.tp if q>99 else I.hn,q+i,dg('D4','min',B1),.66,rel=.18)
    pads(s,'ch',I.choir,ch[40:],58,75,3,.75,160,.5); s.mel('pn',I.pno,96,dg('D5','min',a),.8,ring=True); s.mel('ld',I.lead,96,dg('D4','min',a),.82); s.mel('st',I.vln,96,dg('D5','min',[(3,4),(4,4),(6,4),(5,4),(8,4),(7,4),(8,4),('7#',4)]),.66,rel=.25)
    s.mel('br',I.tb,128,dg('D3','min',X2([(4,2),(6,2),(5,2),(3,2),(4,2),(2,2),(5,4)])),.85,rel=.2); s.mel('br',I.hn,128,dg('D3','min',X2([(4,2),(6,2),(5,2),(3,2),(4,2),(2,2),(5,4)])),.8,rel=.2); s.mel('pn',I.pno,128,dg('D5','min',[(8,.5),(6,.5),(4,.5),(6,.5)]*4+[(8,.5),(5,.5),(3,.5),(5,.5)]*4+[(9,.5),(6,.5),(4,.5),(6,.5)]*4+[(9,.5),('7#',.5),(5,.5),('7#',.5)]*4),.55,rel=.1)
    for q in(0,32,64,96,128,160): s.put('cr',crash()(),s.t(q),.9)
    s.put('cr',swell(s.sp*4),s.t(156),1); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55); return s.render(o,-15)
def bell3(o):   # 鐘 3：五時の うた。さいごの 1音だけ、鳴らない
    s=Song('bell3',92,32); buses(s,'a',dict(lh=dict(g=.8,rv='hall',rg=.25,p=-.1),bs=dict(g=.6),pd=dict(g=.42,rv='big',rg=.4,w=1.2),bl=dict(g=.6,rv='big',rg=.5),tk=dict(g=.24,rv='room',rg=.2,p=.35),dr=dict(g=.42,rv='big',rg=.25)))
    buses(s,'b',dict(pn=dict(g=.86,rv='hall',rg=.28,p=.08),st=dict(g=.76,rv='hall',rg=.35,w=1),ch=dict(g=.45,rv='big',rg=.5,w=1.2),br=dict(g=.55,rv='hall',rg=.3),so=dict(g=.72,rv='hall',rg=.35,p=-.12),cr=dict(g=.32,rv='big',rg=.2)))
    A=bars('Fadd9 Dm7 Bbadd9 C7sus Fadd9 Dm7 Gm7 C7sus'); B=bars('Bbadd9 C7/E~F Gm7 F/C~C7 Bbadd9 C7/E~F Gm7 F/C~C7'); ch=A+A+B+A; TH=dg('F4','maj',A1+A2[:-1]+[(0,1)])
    arp(s,'lh',I.pno,ch,[0,1,2,3,2,3,1,2],50,68,4,.45,.5,.9,ring=True); bassl(s,'bs',I.sub,ch,'0---0-2-',.75,.5,1.2,1); pads(s,'pd',I.pad,ch,50,67,4,.5,0,.8); tick_(s,'tk',32); s.dr('dr',lambda:d_snare(tone=150,dk=9),'--------x-------',.8,.25,64,16)
    for i in range(0,32,2): s.put('bl',bell(174.6 if i%4==0 else 130.8),s.t(i*4),.9)
    s.mel('pn',I.pno,0,TH,.6,ring=True); s.mel('so',I.solo,32,TH,.7,rel=.35); s.mel('pn',I.pno,32,up(TH),.5,ring=True); s.mel('st',I.vc,32,dg('F2','maj',[(1,4),(6,4),(4,4),(5,4),(1,4),(6,4),(2,4),(5,4)]),.55,rel=.5)
    s.mel('st',I.vln,64,dg('F4','maj',B1+B1),.85,rel=.35); s.mel('st',I.vln,80,dg('F5','maj',B1),.68,rel=.35); s.mel('br',I.hn,64,dg('F3','maj',B1+B1),.66,rel=.35); pads(s,'ch',I.choir,ch[16:],58,75,4,.7,64,.8)
    s.mel('st',I.vln,96,up(TH),.85,rel=.4); s.mel('st',I.vla,96,TH,.8,rel=.4); s.mel('br',I.tp,96,TH,.62,rel=.25); s.mel('pn',I.pno,96,up(TH),.82,ring=True)
    for q in(32,64,96): s.put('cr',crash(CRm if q==32 else CR)(),s.t(q),.8)
    return s.render(o,-16.5)
def jusan(o):   # 十三時：13小節で ひとまわり する、ない はずの 時間
    s=Song('jusan',188,52); buses(s,'a',dict(kd=dict(g=.82),dr=dict(g=.62,rv='room',rg=.12),bs=dict(g=.72),pd=dict(g=.36,rv='hall',rg=.3,w=1.2),bl=dict(g=.5,rv='big',rg=.35),tk=dict(g=.46,rv='room',rg=.15,p=-.35)))
    buses(s,'b',dict(xy=dict(g=.5,rv='plate',rg=.25,p=-.15),ld=dict(g=.52,rv='plate',rg=.2,dl=.75,dg=.25),sq=dict(g=.3,rv='plate',rg=.2,p=.3),st=dict(g=.74,rv='hall',rg=.3,w=1),pn=dict(g=.8,rv='plate',rg=.22,p=.1),br=dict(g=.62,rv='hall',rg=.28,p=-.1),cr=dict(g=.36,rv='hall',rg=.2)))
    A=bars('Cm Ab Bb Cm Cm Ab Fm G7 Ab Bb Cm Fm G7'); B=bars('Ab Eb Fm7 Cm~Bb Ab Eb Fm7 Cm/G~G7 Fm Cm Dm7b5 G7 G7'); ch=A+A+B+A; H=[]
    for i in range(52):
        for h in((0,1,2,3) if i%13>10 else (0,.75,2.5) if i%2 else (0,1.5,2.5)): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),1.); H.append(i*4+h)
        if i%13==0: s.put('bl',bell(130.8),s.t(i*4),1.)
        if i%13==12: s.put('bl',bell(123.5),s.t(i*4),1.)
    s.dr('dr',lambda:d_snare(tone=215,dk=17),'----x-------x--g',1.,.25,0,52); s.dr('dr',lambda:d_snare(tone=260,dk=34),'-g-----g-g----g-',.55,.25,0,52); s.dr('dr',lambda:d_hat(),'x-o-x-oxx-o-x-ox',.46,.25,0,52); s.dr('tk',lambda:d_tick(),'x---x---x---x---',.8,.25,0,52)
    bassl(s,'bs',I.reese,ch,'0--0-0-00--0-7-0',.95,.25,.26,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4)
    a=[(3,.5),(5,.5),(8,1),(8,.5),(7,.5),(5,1),(6,1),(8,.5),(6,.5),(3,1),(6,1),(4,.5),(7,.5),(9,1),(7,.5),(9,.5),(7,1),(8,2),(5,1),(3,1),(3,.5),(5,.5),(8,1),(9,.5),(8,.5),(10,1),(8,1),(6,1),(8,1),(10,1),(8,.5),(6,.5),(4,1),(6,1),(8,1),('7#',2),(9,1),(5,1),(6,.5),(8,.5),(10,1),(8,1),(6,1),(7,.5),(9,.5),(11,1),(9,1),(7,1),(8,.5),(10,.5),(12,1),(10,1),(8,1),(8,1),(6,1),(4,1),(6,1),('7#',2),(5,2)]
    s.mel('xy',I.mbox,0,dg('C5','min',a),.75); s.mel('sq',I.sq,0,dg('C4','min',a),.6,leg=.7); s.mel('pn',I.pno,52,dg('C5','min',a),.78,leg=.85,rel=.1); s.mel('ld',I.lead,52,dg('C4','min',a),.8,leg=.88); s.mel('st',I.vlns,52,dg('C4','min',a),.6,leg=.8,rel=.1)
    bb=B1+B1+[(4,1),(6,1),(8,2),(5,1),(3,1),(8,2),(6,2),(4,2),('7#',4),(9,2),('7#',2)]
    s.mel('st',I.vln,104,dg('C5','min',bb),.86,rel=.2); s.mel('st',I.vla,104,dg('C4','min',bb),.76,rel=.2); s.mel('br',I.hn,104,dg('C4','min',bb),.66,rel=.18)
    s.mel('pn',I.pno,156,dg('C5','min',a),.8,leg=.85,rel=.1); s.mel('ld',I.lead,156,dg('C4','min',a),.8,leg=.88); s.mel('xy',I.mbox,156,dg('C6','min',a),.45); s.mel('br',I.tp,156,dg('C4','min',a),.55,leg=.85,rel=.1)
    for q in(0,52,104,156): s.put('cr',crash()(),s.t(q),.9)
    for q in(48,100,152): s.put('cr',swell(s.sp*4),s.t(q),1)
    s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55); return s.render(o,-15)
ALL4='tomaru tower hato battle4 chotan bell1 bell2 bell3 jusan'.split()
if __name__=='__main__':
    o=sys.argv[1]; J={}
    for k in sys.argv[2:] or ALL4: J[k]=globals()[k](o); json.dump(J[k],open(f'{o}/{k}.json','w'))
