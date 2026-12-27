# 第2章の 曲。どれも 五時のうた（A1・A2・B1）から。黒塗りの 曲は 旋律を 上下 さかさま（MIR）に した もの → 3段階目で もとの 向きに もどる
from songs import *
from songs import _noise
MIR=[(7,1),(5,1),(2,2),(3,1),(5,1),(4,2),(6,1),(4,1),(5,1),(7,1),(8,4)]; MIR2=[(7,1),(5,1),(2,2),(3,1),(5,1),(4,2),(6,1),(4,1),(2,1),(4,1),('7#',4)]
W1=[(3,1),(5,1),(8,1),(7,1),(5,1),(6,1),(4,1),(6,1),(5,1),(3,1),(2,2)]; W2=[(3,1),(5,1),(8,1),(10,1),(9,1),(8,1),(7,1.5),(6,.5),(5,1),(5,3)]
WB=[(6,2),(7,1),(8,2),(5,1),(4,2),(5,1),(3,3),(6,2),(7,1),(8,2),(10,1),(9,2),(8,1),('7#',3)]
buses=lambda s,st_,d:[s.bus(k,st_,**a) for k,a in d.items()]
mar=lambda:st(one('VSCO 1 Percussion/varWood/maraca1.wav',.18))*.6
def ink(o):   # 余白の海：紙の 上の 三拍子。ハープと クラリネット
    s=Song('ink',112,56,bpb=3); buses(s,'a',dict(hp=dict(g=.9,rv='hall',rg=.28,p=-.15),ba=dict(g=.75,rv='room',rg=.1),pd=dict(g=.42,rv='big',rg=.4,w=1.2),tk=dict(g=.4,rv='room',rg=.2,p=.3),kd=dict(g=.5)))
    buses(s,'b',dict(ld=dict(g=.85,rv='hall',rg=.32,p=.12),l2=dict(g=.6,rv='hall',rg=.35,p=-.25),st=dict(g=.5,rv='hall',rg=.4,w=1),mb=dict(g=.42,rv='big',rg=.4,p=.4,dl=1.,dg=.3),gs=dict(g=.16,rv='big',rg=.5,p=-.4)))
    A=bars('Dm Bb Gm7 A7 Dm F/C C7 A7'); B=bars('Bb Dm/F Gm7 F Bb Dm Em7b5 A7'); C=bars('Gm7 C7 FM7 BbM7 Em7b5 A7 Dm A7'); ch=A+A+B+B+C+A+A
    for i,c in enumerate(ch):
        V=voi(c,57,76,4); b=low(c,2)
        for j,q in enumerate((0,1,2,3,2,1)): s.n('hp',I.hp,i*3+j*.5,V[q%len(V)],1.2,.6 if j else .72,.5,True)
        s.n('ba',I.cbp,i*3,b-12 if b>45 else b,1.4,.75,.2); i%2 and s.n('ba',I.cbp,i*3+2,fif(c,2)-(12 if b>45 else 0),.7,.45,.15)
    pads(s,'pd',I.dpad,ch,50,67,4,.6,0,1.); s.dr('tk',mar,'--x-x-',.5,.5,24,48); s.dr('kd',KICK(44,110,7,.2),'x-----',.7,.5,48,40)
    s.mel('ld',I.cl,0,dg('D4','min',W1+W2),.6,rel=.2,swell=.1); s.mel('ld',I.cl,24,dg('D4','min',W1+W2),.65,rel=.2); s.mel('l2',I.vc,24,dg('D3','min',[(1,3),(6,3),(4,3),(5,3),(8,3),(7,3),(5,3),(5,3)]),.55,rel=.5); s.mel('mb',I.mbox,24,dg('D5','min',W1+W2),.6)
    s.mel('st',I.vln,48,dg('D4','min',WB),.6,rel=.35,swell=.15); s.mel('st',I.vln,72,dg('D5','min',WB),.65,rel=.35); s.mel('st',I.vla,72,dg('D4','min',WB),.6,rel=.35); s.mel('ld',I.fl,72,dg('D5','min',[(0,1),(10,1),(8,1)]*2+[(0,1),(8,1),(4,1)]+[(0,1),(7,1),(5,1)]+[(0,1),(10,1),(8,1)]*2+[(0,1),(11,1),(9,1),('7#',3)]),.5,rel=.2)
    s.mel('ld',I.cl,96,dg('D4','min',[(8,1.5),(7,.5),(6,1),(7,2),(9,1),(8,1.5),(7,.5),(5,1),(6,3),(4,1),(6,1),(9,1),('7#',2),(5,1),(8,3),(0,3)]),.65,rel=.25); s.mel('gs',I.glass,96,dg('D5','min',[(6,3),(7,3),(5,3),(3,3),(4,3),(5,3),(5,3),(5,3)]),.6)
    s.mel('ld',I.solo,120,dg('D4','min',W1+W2),.6,rel=.3); s.mel('mb',I.mbox,120,dg('D5','min',W1+W2),.6); s.mel('st',I.vln,144,dg('D5','min',W1+W2),.65,rel=.35); s.mel('ld',I.cl,144,dg('D4','min',W1+W2),.6,rel=.2); s.mel('l2',I.vc,120,dg('D3','min',[(1,3),(6,3),(4,3),(5,3),(8,3),(7,3),(5,3),(5,3)]*2),.55,rel=.5)
    return s.render(o,-19)
def raft(o):   # 紙の舟：風に のる
    s=Song('raft',138,40); buses(s,'a',dict(sp=dict(g=.6,rv='hall',rg=.2,w=1,p=-.1),ba=dict(g=.75),kd=dict(g=.7,rv='room',rg=.06),dr=dict(g=.5,rv='room',rg=.12),pn=dict(g=.6,rv='room',rg=.18,p=.15),pd=dict(g=.3,rv='hall',rg=.3,w=1.2)))
    buses(s,'b',dict(ld=dict(g=.85,rv='hall',rg=.28,p=.1),st=dict(g=.72,rv='hall',rg=.32,w=1),br=dict(g=.5,rv='hall',rg=.3,p=-.2),gl=dict(g=.24,rv='hall',rg=.4,p=.4),cr=dict(g=.3,rv='hall',rg=.2)))
    A=bars('D A/C# Bm7 G D/F# Em7 G A'); B=bars('Gadd9 A7/C#~D Em7 D/A~A7 Gadd9 A7/C#~D Em7 D/A~A7'); C=bars('Bm7 F#m7 G D/F# Bm7 F#m7 Em7 A7'); ch=A+A+B+C+B; H=four(s,'kd',0,40,KICK(50,140,9,.4),.7)
    m1=[(3,.5),(5,.5),(8,1.5),(7,.5),(5,1),(7,1.5),(5,.5),(2,1),(5,1),(6,.5),(8,.5),(10,1.5),(9,.5),(8,1),(8,1),(6,3),(3,.5),(5,.5),(8,1.5),(9,.5),(10,1),(9,1.5),(8,.5),(6,1),(4,1),(4,1),(6,1),(8,1),(11,1),(9,4)]
    arp(s,'sp',I.vlas,ch,[0,1,2,1,3,1,2,1]*2,57,74,4,.62,.25,.2); bassl(s,'ba',I.bass,ch,'0--0-027',.7,.5,.4,1); comp_(s,'pn',I.pno,ch,'x--x--x-',55,72,4,.5,.5,.35); pads(s,'pd',I.pad,ch,54,70,4,.4,0,.6)
    s.dr('dr',lambda:d_snare(tone=210,dk=20)*.8,'----x-------x---',.7,.25,32,32); s.dr('dr',lambda:d_hat(),'x-o-x-oox-o-x-oo',.4,.25,0,40); s.dr('dr',lambda:st(one('VSCO 1 Percussion/varWood/tambourine_Down.wav',.35))*.6,'----x-------x---',.5,.25,64,24)
    s.mel('ld',I.fl,0,dg('D5','maj',m1),.7,rel=.15); s.mel('ld',I.fl,32,dg('D5','maj',m1),.65,rel=.15); s.mel('st',I.vln,32,dg('D5','maj',m1),.7,rel=.25); s.mel('gl',I.gl,32,dg('D6','maj',[(5,.5),(3,.5),(1,1),(0,2)]*8),.4,ring=True)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('D5','maj',B1),.8,rel=.25); s.mel('st',I.vla,64+i,dg('D4','maj',B1),.7,rel=.25)
    s.mel('br',I.hn,64,dg('D3','maj',[(6,4),(7,2),(5,2),(6,4),(5,4)]*2),.7,rel=.4)
    s.mel('ld',I.cl,96,dg('D4','maj',A1+A2[:-1]+[(5,1)]),.7,rel=.2); s.mel('st',I.vln,112,dg('D5','maj',[(8,4),(7,4),(9,4),(9,4)]),.6,rel=.4); s.mel('gl',I.gl,96,dg('D6','maj',A1),.45,ring=True)
    for i in(0,16): s.mel('st',I.vln,128+i,dg('D5','maj',B1),.85,rel=.25); s.mel('ld',I.fl,128+i,dg('D6','maj',B1),.55,rel=.15); s.mel('br',I.tp,128+i,dg('D4','maj',B1),.6,rel=.2)
    s.mel('br',I.hn,128,dg('D3','maj',[(6,4),(7,2),(5,2),(6,4),(5,4)]*2),.75,rel=.4)
    for b in(32,64,128): s.put('cr',crash(CRm)(),s.t(b),.9)
    s.B['ba']['fx']=lambda x:s.side(x,H,.13,.45); return s.render(o,-17)
def inn(o):   # しおりの宿：夜ふけの 喫茶店
    s=Song('inn',104,32,swing=.32); s.air=1.; buses(s,'a',dict(e=dict(g=.75,rv='room',rg=.18,p=-.18),ba=dict(g=.9,rv='room',rg=.08),dr=dict(g=.5,rv='room',rg=.15),cl=dict(g=.85,rv='plate',rg=.24,p=.12),pn=dict(g=.62,rv='room',rg=.22,p=.28),fl=dict(g=.5,rv='hall',rg=.3,p=-.3),mb=dict(g=.24,rv='hall',rg=.4,p=.4),pz=dict(g=.4,rv='room',rg=.25,w=1)))
    A=bars('FM7 D7 Gm7 C7 Am7 D7 Gm7 C7'); B=bars('Bbadd9 C7/E~F Gm7 F/C~C7 Bbadd9 C7/E~F Gm7 F/C~C7'); ch=A+A+B+A
    q=[(3,1),(5,.5),(8,1.5),(0,1),(5,.5),(6,1.5),(3,1),(0,1),(4,1),(6,.5),(8,1.5),(0,1),(7,.5),(9,1),(7,.5),(5,2),(5,1),(7,.5),(9,1.5),(0,1),(8,.5),(6,1.5),(3,1),(0,1),(4,.5),(6,.5),(8,.5),(11,1),(10,.5),(9,.5),(8,.5),(5,.5),(4,.5),(2,1),(5,2)]
    comp_(s,'e',I.ep,ch,'--x---x-',53,69,4,.5,.5,.7,rel=.2,roll=.01); bassl(s,'ba',I.cbp,ch,'012n',.75,1,.85,1)
    s.dr('dr',lambda:d_ride()*.8,'x---x-x-',.4,.5,0,32); s.dr('dr',mar,'--x---x-',.5,.5,0,32); s.dr('dr',KICK(50,90,9,.15),'x-------',.5,.5,0,32); s.dr('dr',lambda:st(one('VSCO 1 Percussion/varWood/wood_click2_mp.wav',.15)),'---x----',.3,.5,32,24)
    s.mel('cl',I.cl,0,dg('F4','maj',q),.68,leg=.9,rel=.1); s.mel('pn',I.pno,32,dg('F5','maj',q),.55,leg=.9,rel=.2); s.mel('cl',I.cl,32,dg('F4','maj',[(5,2),(3,2),(1,3),(0,1),(4,2),(2,2),(5,3),(0,1),(3,2),(5,2),(6,3),(0,1),(4,2),(6,2),(5,2),(2,2)]),.45,rel=.15)
    s.mel('fl',I.fl,64,dg('F5','maj',B1+B1),.65,rel=.15); s.mel('pz',I.vlnp,64,dg('F4','maj',[(0,2),(8,.5),(9,.5),(10,1)]*8),.5,rel=.1); s.mel('cl',I.cl,80,dg('F3','maj',[(6,4),(9,4),(8,4),(7,4)]),.5,rel=.2)
    s.mel('cl',I.cl,96,dg('F4','maj',q),.7,leg=.9,rel=.1); s.mel('fl',I.fl,96,dg('F5','maj',q),.42,leg=.9,rel=.1); s.mel('mb',I.mbox,96,dg('F6','maj',q),.4)
    return s.render(o,-19)
def battle2(o):   # 戦い その2：活字の 打鍵。ニ短調
    s=Song('battle2',162,40); buses(s,'a',dict(kd=dict(g=.8,rv='room',rg=.05),dr=dict(g=.6,rv='room',rg=.14),bs=dict(g=.72),pl=dict(g=.55,rv='room',rg=.15,p=-.2),ty=dict(g=.32,rv='room',rg=.12,p=.35),sp=dict(g=.55,rv='hall',rg=.2,w=1)))
    buses(s,'b',dict(pn=dict(g=.75,rv='plate',rg=.2,p=.1),ld=dict(g=.55,rv='plate',rg=.2,dl=.75,dg=.2),st=dict(g=.72,rv='hall',rg=.28,w=1),br=dict(g=.55,rv='hall',rg=.25,p=.2),cr=dict(g=.35,rv='hall',rg=.2)))
    A=bars('Dm Dm Bb C Dm Dm Gm A7'); B=bars('Bb F Gm7 Dm~C Bb F Gm7 Dm/A~A7'); C=bars('Dm Bb Gm A7 Dm Bb Gm A7'); ch=A+A+B+C+A; H=[]
    for i in range(40):
        for h in((0,.75,1.5,2.5) if i%2 else (0,1.5,2.5)): s.put('kd',d_kick(1,48,170,9,.7),s.t(i*4+h),.95); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(),'----x-------x---',.95,.25,0,40); s.dr('dr',lambda:d_snare(tone=240,dk=32),'--g------g-g---g',.55,.25,0,40); s.dr('dr',lambda:d_hat(),'x-ooxo-ox-ooxo-o',.45,.25,0,40); s.dr('ty',lambda:st(one('VSCO 1 Percussion/varWood/wood_click3.wav',.12)),'x-xx-xx-x-xx-x-x',.7,.25,0,40); s.dr('ty',lambda:d_tick(f=2600),'--------------x-',1,.25,0,40)
    for b in(28,60,92,124,156): s.dr('dr',lambda:d_tom(f=120),'--------xx------',.8,.25,b); s.dr('dr',lambda:d_snare(),'----------x-xxxx',.75,.25,b)
    bassl(s,'bs',I.bass,ch,'0--0-07-0-0--07-',.88,.25,.22,1); arp(s,'pl',I.pl,ch,[0,2,1,2,3,2,1,2]*2,57,76,4,.7,.25,.2); arp(s,'sp',I.vcs,ch,[0,None,None,0,None,None,0,None]*2,45,62,3,.8,.25,.2)
    r=[(8,.5),(0,.25),(8,.25),(7,.5),(5,.5),(6,.5),(5,.5),(3,.5),(5,.5),(1,.5),(3,.5),(5,1),(0,.5),(3,.5),(5,.5),(7,.5),(8,.5),(6,.5),(10,1),(8,.5),(6,.5),(3,.5),(6,.5),(9,.5),(7,.5),(11,1),(9,.5),(7,.5),(4,.5),(7,.5),(12,1),(10,.5),(8,.5),(10,1),(8,.5),(5,.5),(3,.5),(5,.5),(8,.5),(7,.5),(5,1),(6,1),(4,.5),(6,.5),(8,1),(11,1),(8,1),(5,.5),('7#',.5),(9,.5),(11,.5),(9,1),('7#',1)]
    s.mel('pn',I.pno,0,dg('D4','min',r),.8,leg=.85,rel=.1); s.mel('pn',I.pno,0,dg('D5','min',r),.7,leg=.85,rel=.1); s.mel('st',I.vlns,32,dg('D5','min',r),.85,leg=.8,rel=.1); s.mel('ld',I.lead,32,dg('D4','min',r),.8,leg=.88); s.mel('pn',I.pno,32,dg('D5','min',r),.55,leg=.85,rel=.1)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('D5','min',B1),.88,rel=.16); s.mel('st',I.vla,64+i,dg('D4','min',B1),.82,rel=.16); s.mel('br',I.hn,64+i,dg('D3','min',[(6,4),(3,4),(4,4),(5,4)]),.7,rel=.2)
    TA=dg('D5','min',A1+A2[:-2]+[(5,1),('7#',1)]); s.mel('ld',I.lead,96,TA,.9,leg=.95); s.mel('br',I.tp,96,[(k-12 if k!='-' else k,d) for k,d in TA],.7,rel=.12); s.mel('pn',I.pno,96,dg('D5','min',([(10,.25),(8,.25),(5,.25),(8,.25)]*4+[(10,.25),(8,.25),(6,.25),(8,.25)]*4+[(8,.25),(6,.25),(4,.25),(6,.25)]*4+[(9,.25),('7#',.25),(5,.25),('7#',.25)]*4)*2),.45,rel=.08)
    s.mel('pn',I.pno,128,dg('D5','min',r),.85,leg=.85,rel=.1); s.mel('st',I.vln,128,dg('D5','min',[(1,4),(5,4),(6,4),(7,4),(8,4),(10,4),(11,4),(9,2),('7#',2)]),.75,rel=.2); s.mel('ld',I.lead,128,dg('D4','min',r),.75,leg=.88)
    for b in(0,32,64,96,128): s.put('cr',crash()(),s.t(b),.9)
    for b in(60,124): s.put('cr',swell(s.sp*4),s.t(b),1)
    s.B['bs']['fx']=lambda x:s.side(x,H,.12,.5); return s.render(o,-15.5)
def stamp(o):   # 延滞係 ハンコ：判こを おす 行進
    s=Song('stamp',128,32); buses(s,'a',dict(tu=dict(g=.85,rv='room',rg=.12),bm=dict(g=.8,rv='hall',rg=.18),dr=dict(g=.55,rv='room',rg=.15),bn=dict(g=.7,rv='room',rg=.2,p=-.25),bs=dict(g=.5),pz=dict(g=.55,rv='room',rg=.2,w=1,p=.2)))
    buses(s,'b',dict(br=dict(g=.8,rv='hall',rg=.25,p=.1),pn=dict(g=.7,rv='plate',rg=.18),st=dict(g=.68,rv='hall',rg=.28,w=1),sq=dict(g=.2,rv='plate',rg=.2,dl=.75,dg=.25,p=-.2),cr=dict(g=.35,rv='hall',rg=.2)))
    A=bars('Gm Gm Eb D7 Gm Cm Am7b5 D7'); B=bars('Eb Bb Cm7 Gm~F Eb Bb Cm7 Gm/D~D7'); ch=A+A+B+A
    for i,c in enumerate(ch):
        b=low(c,1); e=hf(c,.5); f=low(e,1) if '~' in c else fif(c,1); [s.n('tu',I.tu,i*4+j,z,.5,.85,.08) for j,z in((0,b),(1,b+12),(2,f if f<50 else f-12),(3,low(e,1)+12))]
        for j in(0,2.5): s.put('bm',boom(),s.t(i*4+j),1. if j==0 else .75)
        s.put('dr',st(one('Percussion/Anvil_Hit1_v2_Sum.wav',.5))*.35,s.t(i*4+3),.6)
    bassl(s,'bs',I.reese,ch,'0-0-0-0-0-0-2-n-',.6,.25,.3,1); s.dr('dr',lambda:d_snare(tone=170,dk=13),'----x--g----x-gg',.85,.25,0,32); s.dr('dr',lambda:d_hat(),'x-x-x-x-x-x-x-x-',.35,.25,32,24); comp_(s,'pz',I.vlap,ch,'-x-x-x-x',57,73,3,.7,.5,.2)
    q=[(1,.5),(1,.5),(0,.5),(1,.5),(3,.5),(2,.5),(1,1),(5,.5),(5,.5),(0,.5),(5,.5),(6,.5),(5,.5),(3,1),(6,.5),(8,.5),(10,1),(8,.5),(6,.5),(3,1),(5,.5),('7#',.5),(9,1),('7#',.5),(5,.5),(4,1),(8,.5),(8,.5),(0,.5),(8,.5),(10,.5),(9,.5),(8,1),(6,.5),(8,.5),(11,1),(8,.5),(6,.5),(4,1),(9,.5),(11,.5),(9,.5),(8,.5),(6,1),(4,1),(5,.5),('7#',.5),(9,.5),(11,.5),(9,1),(5,1)]
    s.mel('bn',I.bns,0,dg('G2','min',q),.85,leg=.7,rel=.06); s.mel('pn',I.pno,0,dg('G4','min',q),.65,leg=.7,rel=.08); s.mel('br',I.tps,32,dg('G4','min',q),.75,leg=.8,rel=.06); s.mel('br',I.tbs,32,dg('G3','min',q),.85,leg=.8,rel=.06); s.mel('sq',I.sq,32,dg('G5','min',q),.6,leg=.6)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('G4','min',B1),.85,rel=.16); s.mel('st',I.vla,64+i,dg('G3','min',B1),.85,rel=.16); s.mel('br',I.hn,64+i,dg('G2','min',[(6,4),(3,4),(4,4),(5,4)]),.75,rel=.2)
    s.mel('pn',I.pno,64,dg('G5','min',[(10,.5),(8,.5),(6,.5),(8,.5)]*2+[(7,.5),(5,.5),(3,.5),(5,.5)]*2+[(8,.5),(6,.5),(4,.5),(6,.5)]*2+[(10,.5),(8,.5),(5,.5),(8,.5)]+[(9,.5),(7,.5),(4,.5),(7,.5)]),.45,rel=.1)
    s.mel('br',I.tps,96,dg('G4','min',q),.8,leg=.8,rel=.06); s.mel('br',I.tbs,96,dg('G3','min',q),.9,leg=.8,rel=.06); s.mel('st',I.vlns,96,dg('G5','min',q),.75,leg=.8,rel=.08); s.mel('bn',I.bns,96,dg('G2','min',q),.8,leg=.7,rel=.06)
    for b in(0,32,64,96): s.put('cr',crash()(),s.t(b),.9)
    s.put('cr',swell(s.sp*4),s.t(60),1); return s.render(o,-16)
def black1(o):   # 黒塗り 1：さかさまの 旋律
    s=Song('black1',126,32); buses(s,'a',dict(cs=dict(g=.8,rv='hall',rg=.2,w=1,p=-.1),bs=dict(g=.68),bm=dict(g=.75,rv='big',rg=.25),dr=dict(g=.5,rv='hall',rg=.18),pd=dict(g=.4,rv='big',rg=.35,w=1.2),br_=dict(g=.3,rv='big',rg=.3,w=1)))
    buses(s,'b',dict(br=dict(g=.8,rv='hall',rg=.3,p=.1),st=dict(g=.75,rv='hall',rg=.3,w=1),ch=dict(g=.45,rv='big',rg=.45,w=1.2),gs=dict(g=.24,rv='big',rg=.5,p=.35),pn=dict(g=.65,rv='hall',rg=.25,p=-.1),cr=dict(g=.38,rv='hall',rg=.2)))
    A=bars('Bm Em Am7 C Bm Em F#m7b5 B7'); B=bars('C G Am7 Em~D C G Am7 Em/B~B7'); ch=A+A+B+A
    arp(s,'cs',I.vcs,ch,[0,0,2,0,1,0,2,0,0,0,2,0,3,2,1,2],40,59,4,.8,.25,.2); bassl(s,'bs',I.reese,ch,'0-----0-0---0-n-',.8,.25,.6,1); pads(s,'pd',I.dpad,ch,47,64,4,.6,0,.8)
    for i in range(32):
        for j in(0,1.5,3): s.put('bm',boom(),s.t(i*4+j),1. if j==0 else .65)
        if i%2==0: t_=T(s.sp*2); s.put('br_',st(bp(_noise(len(t_),i+3),500,5200)*np.sin(np.pi*t_/t_[-1])**2*.5),s.t(i*4+1),.9)   # 筆の 音
    s.dr('dr',lambda:d_snare(tone=150,dk=11),'----x-------x-gg',.9,.25,32,24); s.dr('dr',lambda:d_hat(),'x-o-x-o-x-o-x-o-',.4,.25,32,24)
    M_=dg('E4','min',MIR+MIR2); lo_=[(k-12 if k!='-' else k,d) for k,d in M_]
    s.mel('pn',I.pno,0,M_,.7,ring=True); s.mel('gs',I.glass,0,[(k+12 if k!='-' else k,d) for k,d in M_],.6); s.mel('br',I.hn,32,lo_,.9,rel=.25); s.mel('br',I.tb,32,lo_,.75,rel=.2); s.mel('st',I.vln,32,[(k+12 if k!='-' else k,d) for k,d in M_],.65,rel=.25); arp(s,'st',I.vlns,ch[8:16],[3,2,1,2]*4,59,76,4,.55,.25,.18,32)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('E5','min',B1),.85,rel=.2); s.mel('st',I.vla,64+i,dg('E4','min',B1),.85,rel=.2)
    s.mel('br',I.hn,64,dg('E3','min',[(6,4),(3,4),(4,4),(5,2),(4,2),(6,4),(3,4),(4,4),(5,4)]),.8,rel=.3); pads(s,'ch',I.choir,ch[16:],59,75,3,.7,64,.6)
    s.mel('br',I.tb,96,lo_,.9,rel=.2); s.mel('br',I.tp,96,M_,.7,rel=.15); s.mel('st',I.vln,96,[(k+12 if k!='-' else k,d) for k,d in M_],.85,rel=.2)
    for b in(0,32,64,96): s.put('cr',crash()(),s.t(b),.9)
    for b in(60,124): s.put('cr',swell(s.sp*4),s.t(b),1)
    return s.render(o,-15.8)
def black2(o):   # 黒塗り 2：筆が あばれる
    s=Song('black2',174,40); buses(s,'a',dict(kd=dict(g=.8),dr=dict(g=.6,rv='room',rg=.14),bs=dict(g=.7),lp=dict(g=.6,rv='room',rg=.15,p=-.2),cs=dict(g=.6,rv='hall',rg=.2,w=1)))
    buses(s,'b',dict(pn=dict(g=.8,rv='plate',rg=.2,p=.05),st=dict(g=.78,rv='hall',rg=.28,w=1),ld=dict(g=.5,rv='plate',rg=.2,dl=.75,dg=.2),br=dict(g=.62,rv='hall',rg=.25,p=.15),ch=dict(g=.38,rv='big',rg=.4,w=1.2),cr=dict(g=.38,rv='hall',rg=.2)))
    A=bars('Bm Em Am7 C Bm Em F#m7b5 B7'); D=bars('Em Em C C Am Am B7 B7'); B=bars('C G Am7 Em~D C G Am7 Em/B~B7'); ch=D+A+B+A+B; H=[]
    for i in range(40):
        for h in((0,1.5,2,3.5) if i<8 else (0,1,2,3)): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),.9); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(),'----x-------x---',.95,.25,0,40); s.dr('dr',lambda:d_snare(tone=240,dk=32),'--g----g-g----gg',.55,.25,0,40); s.dr('dr',lambda:d_hat(),'x-x-x-x-x-x-x-x-',.5,.25,0,40); s.dr('dr',lambda:d_hat(op=1),'--x---x---x---x-',.35,.25,64,24)
    for b in(28,60,92,124,156): s.dr('dr',lambda:d_snare(),'--------x-x-xxxx',.75,.25,b)
    bassl(s,'bs',I.bass,ch,'0-00-07-0-00-02n',.9,.25,.2,1); arp(s,'lp',I.pno,ch,[0,2,1,2,3,2,1,2]*2,47,64,4,.55,.25,.24,rel=.06); arp(s,'cs',I.vcs,ch,[0,None,0,0,None,0,2,None]*2,40,57,3,.8,.25,.2)
    r=[(1,.5),(3,.25),(5,.25),(8,.5),(7,.5),(8,.5),(9,.5),(10,1),(9,.25),(8,.25),(7,.5),(5,.5),(7,.5),(8,1),(5,1),(6,.5),(8,.5),(10,1),(8,.25),(10,.25),(12,.5),(10,.5),(8,.5),(6,.5),(5,.5),(6,.5),(8,.5),(3,2),(4,.5),(6,.5),(8,1),(11,.5),(10,.5),(8,1),(9,.5),(8,.5),(6,1),(4,2),('7#',.5),(9,.5),(11,.5),(9,.5),('7#',1),(5,1),(5,.25),('7#',.25),(9,.25),(11,.25),(12,1),(11,.5),(9,.5),('7#',1)]
    s.mel('pn',I.pno,0,dg('E4','min',r),.85,leg=.9,rel=.1); s.mel('pn',I.pno,0,dg('E5','min',r),.7,leg=.9,rel=.1); s.mel('st',I.vlns,0,dg('E5','min',r),.7,leg=.85,rel=.1)
    M_=dg('E5','min',MIR+MIR2)
    for b in(32,96): s.mel('ld',I.lead,b,M_,.85,leg=.96); s.mel('st',I.vln,b,M_,.85,rel=.16); s.mel('br',I.tb,b,[(k-24 if k!='-' else k,d) for k,d in M_],.85,rel=.15); s.mel('pn',I.pno,b,dg('E5','min',([(9,.25),(7,.25),(5,.25),(7,.25)]*4+[(8,.25),(5,.25),(3,.25),(5,.25)]*4+[(8,.25),(6,.25),(4,.25),(6,.25)]*4+[(10,.25),(8,.25),(6,.25),(8,.25)]*4)*2),.45,rel=.08)
    for i in(64,80,128,144): s.mel('st',I.vln,i,dg('E5','min',B1),.9,rel=.16); s.mel('st',I.vla,i,dg('E4','min',B1),.85,rel=.16); s.mel('br',I.hn,i,dg('E3','min',[(6,4),(3,4),(4,4),(5,4)]),.8,rel=.2); i>=128 and (s.mel('br',I.tp,i,dg('E4','min',B1),.78,rel=.12),s.mel('ld',I.lead,i,dg('E5','min',B1),.8,leg=.96))
    pads(s,'ch',I.choir,ch[24:],59,75,3,.7,96,.4)
    for b in(0,32,64,96,128): s.put('cr',crash()(),s.t(b),.95)
    for b in(60,124): s.put('cr',swell(s.sp*4),s.t(b),1)
    s.B['bs']['fx']=lambda x:s.side(x,H,.11,.5); return s.render(o,-14.8)
def black3(o):   # 黒塗り 3：さかさまが もとの 向きに もどる。ト長調
    s=Song('black3',88,32); buses(s,'a',dict(lh=dict(g=.8,rv='hall',rg=.25,p=-.1),bs=dict(g=.6),kd=dict(g=.65,rv='hall',rg=.12),dr=dict(g=.45,rv='big',rg=.25),pd=dict(g=.4,rv='big',rg=.4,w=1.2),hp=dict(g=.55,rv='hall',rg=.3,p=.25)))
    buses(s,'b',dict(pn=dict(g=.9,rv='hall',rg=.28,p=.08),so=dict(g=.8,rv='hall',rg=.35,p=-.12),st=dict(g=.75,rv='hall',rg=.35,w=1),vc=dict(g=.65,rv='hall',rg=.3,p=-.2),ch=dict(g=.45,rv='big',rg=.5,w=1.2),br=dict(g=.5,rv='hall',rg=.3),gl=dict(g=.22,rv='big',rg=.4,p=.35),cr=dict(g=.33,rv='big',rg=.2)))
    Q=bars('Bm Em Am7 C Bm Em Am7 D7sus'); M=bars('Gadd9 Bm7 Cadd9 D7sus Gadd9 Bm7 Cadd9 D7sus'); B=bars('Cadd9 D7/F#~G Am7 G/D~D7 Cadd9 D7/F#~G Am7 G/D~D7'); ch=Q+M+B+M
    for i,c in enumerate(ch):

        for j,q in enumerate([0,1,2,3,4,3,5,3]): V=LH(hf(c,j/8),1,50,67,4); s.n('lh',I.pno,i*4+j*.5,V[q%len(V)],.9,.42+(.12 if j%8==0 else 0),.4,True)
        if i>=8:
            U=voi(c,62,86,6); [s.n('hp',I.hp,i*4+j*.25,U[q%len(U)],.8,.42,.4,True) for j,q in enumerate([0,1,2,3,4,5,4,3,2,3,4,5,4,3,2,1])]
    bassl(s,'bs',I.sub,ch,'0--00-2-',.8,.5,.9,1); pads(s,'pd',I.pad,ch,50,67,4,.5,0,.8); s.dr('kd',KICK(42,120,5.5,.35),'x-----x-x-------',.85,.25,32,24); s.dr('dr',lambda:d_snare(tone=150,dk=9),'--------x-------',.85,.25,64,16); s.dr('dr',lambda:d_hat(),'o-o-o-o-o-o-o-o-',.4,.25,64,16)
    s.mel('pn',I.pno,0,dg('E5','min',MIR+MIR[:-1]+[(7,4)]),.6,ring=True,swell=.1); s.mel('vc',I.vc,0,dg('E3','min',[(5,4),(3,4),(4,4),(6,4),(5,4),(3,4),(4,4),(7,4)]),.5,rel=.6)
    TH=dg('G4','maj',A1+A2+NOEND); up=lambda q:[(k+12 if k!='-' else k,d) for k,d in q]
    s.mel('so',I.solo,32,TH,.7,rel=.35); s.mel('pn',I.pno,32,up(TH),.6,ring=True); s.mel('vc',I.vc,32,dg('G2','maj',[(1,4),(3,4),(4,4),(5,4)]*2),.6,rel=.5)
    s.mel('st',I.vln,64,dg('G4','maj',B1+B1),.85,rel=.35); s.mel('st',I.vln,80,dg('G5','maj',B1),.7,rel=.35); s.mel('br',I.hn,64,dg('G3','maj',[(6,2),(8,2),(7,2),(5,2),(6,4),(5,4)]*2),.7,rel=.4); s.mel('vc',I.vc,64,dg('G2','maj',[(4,4),(-7,2),(1,2),(2,4),(5,4)]*2),.7,rel=.5); pads(s,'ch',I.choir,ch[16:],59,76,4,.7,64,.8)
    s.mel('st',I.vln,96,up(TH),.85,rel=.4); s.mel('st',I.vla,96,TH,.8,rel=.4); s.mel('br',I.tp,96,TH,.68,rel=.25); s.mel('pn',I.pno,96,up(TH),.85,ring=True); s.mel('gl',I.gl,96,up(up(TH)),.55,ring=True); s.mel('br',I.hn,96,dg('G2','maj',[(5,4),(7,4),(6,4),(9,4),(5,4),(7,4),(6,2),(4,2),(9,4)]),.7,rel=.4)
    for b in(32,64,96): s.put('cr',crash(CRm if b==32 else CR)(),s.t(b),.85)
    for b in(30,62,94): s.put('cr',swell(s.sp*2),s.t(b),.8)
    return s.render(o,-16.5)
def sis(o):   # 『姉』：ピアノと 独奏ヴァイオリン。ふたりで 弾く
    s=Song('sis',69,24); buses(s,'a',dict(r=dict(rv='hall',rg=.38,p=.08),l=dict(rv='hall',rg=.32,p=-.1,g=.8))); buses(s,'b',dict(so=dict(g=.55,rv='hall',rg=.45,p=-.15),st=dict(g=.3,rv='big',rg=.5,w=1),vc=dict(g=.32,rv='hall',rg=.4,p=-.25),mb=dict(g=.16,rv='big',rg=.5,p=.4)))
    M=bars('Gadd9 Bm7 Cadd9 D7sus Gadd9 Bm7 Cadd9 D7sus'); B=bars('Cadd9 D7/F#~G Am7 G/B~D Cadd9 D7/F#~G Am7 D7sus~D7'); ch=M+B+M
    for i,c in enumerate(ch):
        V=lambda j:LH(hf(c,j/8),1,52,67,3); [s.n('l',I.pno,i*4+j*.5,V(j)[q%len(V(j))],1.6,.3,.7,True,hum=.012) for j,q in enumerate([0,1,2,3,4,3,2,3] if i>=8 else [0,2,3,4]*2 if i%2 else [0,None,2,3,4,None,3,None]) if q is not None]
    TH=dg('G4','maj',A1+A2+NOEND); up=[(k+12 if k!='-' else k,d) for k,d in TH]
    s.mel('r',I.pno,0,up,.45,ring=True,swell=.12,hum=.012); s.mel('so',I.solo,32,dg('G4','maj',B1+[(6,1.5),(7,.5),(8,1),(5,1),(4,1),(5,1),(3,2),(6,1),(8,1),(9,1),(10,1),(9,2),(7,2)]),.55,rel=.4,swell=.1); s.mel('r',I.pno,32,dg('G5','maj',[(0,2),(4,.5),(6,.5),(8,1)]*7+[(0,2),(4,.5),(6,.5),(7,1)]),.3,ring=True)
    s.mel('r',I.pno,64,up,.5,ring=True); s.mel('so',I.solo,64,TH,.6,rel=.4); pads(s,'st',I.vln,ch[8:],62,79,3,.35,32,1.); pads(s,'st',I.vla,ch[8:],52,66,2,.35,32,1.); [s.n('vc',I.vc,i*4+h*4/len(c.split('~')),low(cc,2),4/len(c.split('~')),.42,.9) for i,c in enumerate(ch) if i>=4 for h,cc in enumerate(c.split('~'))]; s.mel('mb',I.mbox,64,[(k+24 if k!='-' else k,d) for k,d in TH],.5)
    return s.render(o,-21)
def lib(o):   # 図書館：しずかすぎる。ページを めくる ような オルゴール
    s=Song('lib',76,16); buses(s,'a',dict(e=dict(g=.6,rv='hall',rg=.35,p=-.15),mb=dict(g=.5,rv='big',rg=.4,p=.2,dl=1.,dg=.35),pd=dict(g=.4,rv='big',rg=.4,w=1.2),tk=dict(g=.16,rv='hall',rg=.3,p=.4),vc=dict(g=.4,rv='hall',rg=.4)))
    ch=bars('Fm9 DbM7 Bbm7 C7sus Fm9 DbM7 Gm7b5 C7 Ab Eb/G Bbm7 Fm Db Ab/C Gm7b5 C7'); comp_(s,'e',I.ep,ch,'x-------',53,69,4,.4,.5,3.4,rel=.6,roll=.05); pads(s,'pd',I.dpad,ch,48,64,3,.5,0,1.2); s.dr('tk',lambda:d_tick(f=1500),'x---x---x---x---',.7,.25,0,16)
    s.mel('mb',I.mbox,0,dg('F5','min',[(3,1),(5,1),(8,2),(0,4),(7,1),(5,1),(6,2),(0,4),(3,1),(5,1),(8,2),(0,2),(6,1),(5,1),(4,2),(2,2),(0,4)]),.55); s.mel('vc',I.vc,32,dg('F3','min',[(3,3),(2,1),(2,4),(4,3),(3,1),(1,4),(6,3),(5,1),(5,4),(4,2),(2,2),(5,4)]),.42,rel=.7,swell=.1)
    return s.render(o,-22)
W2_=lambda a:[(x,d*2) for x,d in a]   # もとの 長さに のばす
def limit(o):   # シメキリ：とまらない 時計。タイプの 音・弦・ピアノ。五時のうたが 速くなって 追いかけてくる
    s=Song('limit',186,48)
    for k,a in dict(kd=dict(g=.8),dr=dict(g=.62,rv='room',rg=.12),bs=dict(g=.7),pd=dict(g=.36,rv='hall',rg=.3,w=1.2),tk=dict(g=.42,rv='room',rg=.2,p=.35),lh=dict(g=.6,rv='plate',rg=.15,p=-.15)).items(): s.bus(k,'a',**a)
    for k,a in dict(pn=dict(g=.85,rv='plate',rg=.25,p=.1),ld=dict(g=.45,rv='plate',rg=.2,dl=.75,dg=.25),st=dict(g=.72,rv='hall',rg=.32,w=1),br=dict(g=.5,rv='hall',rg=.3),cr=dict(g=.35,rv='hall',rg=.2)).items(): s.bus(k,'b',**a)
    A=bars('Bm G Em F#7 Bm G A F#7'); B=bars('G D/F# Em7 Bm~A G D/F# Em7 Bm/F#~F#7'); C=bars('Em Em Bm Bm C#m7b5 C#m7b5 F#7 F#7'); ch=A+A+B+A+C+B; H=[]
    for i in range(48):
        if 32<=i<36: H.append(i*4); s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4),.8); continue
        for h in(0,1,2,3) if i%4==3 else (0,1.5,2.5): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),1.); H.append(i*4+h)
    s.dr('tk',lambda:d_hat(),'x-o-x-o-x-o-x-o-',.7,.25,0,48); s.dr('tk',lambda:d_tick(),'x---x---x---x---',1.,.25,0,48); s.dr('dr',lambda:d_snare(tone=215,dk=17),'----x-------x--g',1.,.25,0,32); s.dr('dr',lambda:d_snare(tone=215,dk=17),'----x-------x-gg',1.,.25,144,12); s.dr('dr',lambda:d_snare(tone=260,dk=30),'x-x-x-x-xxxxxxxx',.6,.25,156,1)
    bassl(s,'bs',I.reese,ch,'0--0--0-0--0-2-0',.95,.25,.6,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4); arp(s,'lh',I.pno,ch,[0,2,1,2,3,2,1,2],47,66,4,.62,.5,.4)
    q=lambda L:[(a,d*.5) for a,d in L]
    a=[(3,.5),(5,.5),(8,1),(7,.5),(5,.5),(6,1),(4,.5),(6,.5),(5,1),(3,.5),(2,1.5),(3,.5),(5,.5),(8,1),(7,.5),(5,.5),(6,1),(8,.5),(9,.5),(10,1),(9,.5),(8,.5),('7#',1)]   # 五時のうた（倍の 速さ）
    s.mel('pn',I.pno,0,dg('B4','min',a+a),.75,ring=True); s.mel('pn',I.pno,32,dg('B5','min',a+a),.75,ring=True); s.mel('ld',I.lead,32,dg('B4','min',a+a),.8)
    for b,k in((64,'B4'),(160,'B5')): s.mel('st',I.vln,b,dg(k,'min',W2_(a)),.85,rel=.2); s.mel('st',I.vla,b,dg('B4','min',W2_(a)),.75,rel=.2)
    s.mel('pn',I.pno,64,dg('B5','min',[(1,.5),(3,.5),(6,.5),(3,.5)]*4+[(1,.5),(3,.5),(5,.5),(3,.5)]*4),.45,rel=.1)
    s.mel('pn',I.pno,96,dg('B5','min',a+a),.8,ring=True); s.mel('br',I.hn,96,dg('B3','min',[(1,2),(3,2),(6,4),(4,4),('7#',4),(1,2),(3,2),(6,4),(7,4),('7#',4)]),.7,rel=.2)
    s.mel('pn',I.pno,128,dg('B5','min',[(8,2),(7,2),(6,2),(4,2),(5,2),(6,2),(5,4),(4,1),(5,1),(4,1),(2,1),(4,2),(2,2),('7#',4),(0,4)]),.6,ring=True)
    s.mel('ld',I.lead,160,dg('B4','min',W2_(a)),.8)
    for b in(0,32,64,96,144,160): s.put('cr',crash()(),s.t(b),.9)
    s.put('cr',swell(s.sp*4),s.t(156),1); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55)
    return s.render(o,-15)
ALL2='ink raft inn battle2 stamp black1 black2 black3 sis lib limit'.split()
if __name__=='__main__':
    o=sys.argv[1]; J={}
    for k in sys.argv[2:] or ALL2: J[k]=globals()[k](o); json.dump(J[k],open(f'{o}/{k}.json','w'))
