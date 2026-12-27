# ターボカートGP の 曲（全部 この ゲームのために 書いた）： python3 music.py 曲名…   → kart/s/m_名前.mp3
import sys;from lib import *
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,10),'M7':(0,4,11),'m7':(0,3,10),'s':(0,5,7),'d':(0,3,6),'6':(0,4,9)}
def ch(c,lo=59):
    a=re.match(r'([A-G][#b]?)(.*)',c);r=NN[a[1][0]]+(a[1][1:]=='#')-(a[1][1:]=='b');T=sorted((r+q-lo)%12+lo for q in Q[a[2]]);return r%12,T
def bs(c,lo=36):r=ch(c)[0];return (r-lo)%12+lo
def P(s):# "C5:1 r:.5 …"
    o=[]
    for w in s.replace('|',' ').split():p,d=w.split(':');o.append((None if p=='r' else p,float(d)))
    return o
def L_(n,s):t=sum(d for _,d in s);assert abs(t-n)<1e-6,('拍が 合わない',t,n);return s
def T(M,s,b0,L,tr=0,vel=.88,wet=.32,hum=.35):# L=[(楽器,高さ,量),…] 同じ旋律を 重ねる
    b=b0
    for p,d in s:
        if p:
            for i,o,g in L:
                q=m(p)+tr+o;st=d<=.5 and i in('hl','tl','vl','bl','fl','ol');j={'hl':'hs','tl':'ts','vl':'vs','bl':'bs','fl':'fs','ol':'os'}[i] if st else i
                M.note(j,q,b,max(.3,d*.93),g*(1.12 if st else 1),min(1,vel+(.08 if b%1==0 else 0)),wet)
        b+=d
def syn(M,s,b0,g=.12,tr=0,cut=2600,sq=0):
    b=b0
    for p,d in s:
        if p:M.saw(m(p)+tr,b,d*.9,g,cut,1.6,.06,.12,.3)
        b+=d
def arp(M,c,b,g=.06,up=12,pat=(0,1,2,1),st=.25,cut=2400,wet=.35):
    t=ch(c)[1];t=t+[t[0]+12]
    for k in range(int(4/st)):M.saw(t[pat[k%len(pat)]]+up,b+k*st,st*.85,g,cut,2,.07,(-1)**k*.55,wet)
def pluck(M,c,b,i='pz',g=.3,on=(.5,1.5,2.5,3.5),lo=59,vel=.75):
    for k in on:
        for p in ch(c,lo)[1]:M.note(i,p,b+k,.3,g,vel,.22)
def pads(M,c,b,g=.18,d=4,hi=1):
    t=ch(c,55)[1];M.note('cl',t[0]-12,b,d,g,.55,.45)
    for p in t:M.note('al',p,b,d,g*.8,.55,.45)
    if hi:M.note('vl',t[1]+12,b,d,g*.7,.5,.5);M.note('vl',t[2]+12,b,d,g*.55,.5,.5)
def bass(M,c,b,pat,g=.4,i='kz',sw=0,cut=520):
    r=bs(c)
    for k,o in pat:
        p=r+o;
        if i:M.note(i,p,b+k,.45,g,.9,.12)
        if sw:M.saw(p,b+k,.42,sw,cut,3.2)
def brass(M,c,b,on,g=.34,top='ts'):
    t=ch(c,58)[1]
    for k in on:
        for p in t:M.note('hs',p,b+k,.35,g*.7,.95,.3)
        M.note(top,t[2]+(0 if t[2]>69 else 12),b+k,.35,g*.7,.95,.3);M.note('bs',t[0]-12,b+k,.35,g*.8,.95,.3)
def kit(M,b,k=(0,2),s=(1,3),h=8,g=1.,op=()):
    for x in k:M.kick(b+x,.62*g)
    for x in s:M.snare(b+x,.34*g);M.hit('Snare2-HitSN_v5_rr1*',b+x,.13*g,.05,.2)
    for x in range(h):M.hat(b+x*4/h,(.085 if x%2==0 else .055)*g,x in op)
def crash(M,b,g=.3):M.hit('cymbal-crash1_ff_rr1*',b,g,.2,.35)
def fill(M,b,n=8,st=.25,g=.16):[M.hit('Snare2-HitSN_v7_rr1*',b+k*st,g*(.5+.5*k/n),0,.25) for k in range(n)]
def rise(M,b,g=.38):M.hit('susCymb1-cresc-Short*',b,g,.2,.35)
def H(M,f,b,on,g,pan=0,wet=.2,r=1):
    for k in on:M.hit(f,b+k,g,pan,wet,None,r)
LG=lambda s:[x for x in s.split()]
def song(name,bpm,secs,arr,**o):
    M=Mix(bpm,sum(len(s[1]) for s in secs));b=0
    for q,(tag,cs) in enumerate(secs):
        for k,c in enumerate(cs):arr(M,tag,c,b+k*4,k,len(cs))
        b+=len(cs)*4
    return M
# ------------------------------------------------------------ 草原：はずむ 行進。金管と 弦と ひくい シンセ
def grass():
    A=LG('C F C G Am F Dm G');B=LG('F G Em Am F G C C');C=LG('Am Em F C Dm Am D G')
    a=L_(32,P("G4:.5 C5:.5 E5:1 D5:.5 E5:.5 C5:1 | A4:.5 C5:.5 F5:1 E5:.5 F5:.5 D5:1 | E5:1.5 C5:.5 G5:1 E5:1 | D5:3 r:.5 G4:.5 | C5:.5 B4:.5 C5:1 E5:1 A5:1 | G5:1.5 F5:.5 E5:.5 D5:.5 C5:1 | D5:1 F5:1 A5:1 G5:.5 F5:.5 | G5:3 r:1"))
    e=L_(32,P("A5:1.5 G5:.5 F5:1 A5:1 | B5:1.5 A5:.5 G5:1 D5:1 | G5:1.5 E5:.5 B4:1 E5:1 | C6:2 B5:.5 A5:.5 E5:1 | F5:1 A5:1 C6:1.5 A5:.5 | B5:1 G5:1 D5:1 F5:1 | E5:.5 G5:.5 C5:1 E5:.5 G5:.5 C6:1 | C6:2 r:2"))
    f=L_(32,P("C5:1 B4:.5 A4:.5 E5:2 | B4:1 A4:.5 G4:.5 E4:2 | A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1 | E5:3 G5:1 | F5:1 E5:.5 D5:.5 A4:2 | C5:1 B4:.5 A4:.5 E4:2 | F#4:.5 A4:.5 D5:1 F#5:.5 E5:.5 D5:1 | G5:2 B5:1 D6:1"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(0,0),(1,7),(2,0),(3,7)] if t!='C' else [(0,0),(1.5,0),(2,7),(3.5,0)],.46,'kz',.16);pluck(M,c,b,'pz',.26)
        kit(M,b,(0,2,2.5) if t!='C' else (0,2),(1,3),8,.9 if t!='C' else .55,(7,));H(M,'Tamb1-Hit_v1*',b,(1,3),.12,.4)
        if t in'aB':pads(M,c,b,.15);arp(M,c,b,.035)
        if t=='B' and k%2:brass(M,c,b,(1.5,2,3.5),.30)
        if k==n-1:fill(M,b+2)
    M=song('grass',152,[('A',A),('a',A),('B',B),('C',C),('a',A)],ar)
    T(M,a,0,[('tl',0,.30),('cn',-12,.30)]);T(M,a,32,[('vl',0,.34),('tl',0,.24),('hl',-12,.34)]);T(M,e,64,[('hl',-12,.50),('vl',0,.36),('fl',0,.22)]);T(M,f,96,[('fl',12,.30),('cn',0,.34)]);syn(M,f,96,.05)
    T(M,a,128,[('vl',12,.34),('tl',0,.34),('hl',-12,.36),('gk',12,.10)]);[crash(M,k) for k in(32,64,128)];[rise(M,k) for k in(60,124)];M.out('grass')
# ------------------------------------------------------------ 砂漠：手太鼓と オーボエ
def desert():
    A=LG('E F E Am E Dm F E');B=LG('Am G F E Am G F E')
    a=L_(32,P("E5:.75 F5:.25 G#5:1 F5:.5 E5:.5 D5:.5 E5:.5 | F5:1.5 E5:.5 D5:.5 C5:.5 A4:1 | B4:.5 C5:.5 D5:.5 E5:.5 G#5:1 F5:1 | E5:3 r:1 | E5:.75 F5:.25 G#5:1 A5:.5 B5:.5 A5:.5 G#5:.5 | A5:1.5 F5:.5 D5:1 F5:1 | F5:.5 E5:.5 D5:.5 C5:.5 F5:1 D5:1 | E5:3 r:1"))
    e=L_(32,P("A5:1 C6:1 B5:.5 A5:.5 E5:1 | G5:1 B5:1 A5:.5 G5:.5 D5:1 | F5:1 A5:1 G5:.5 F5:.5 C5:1 | E5:1 G#5:1 B5:2 | A5:1 C6:1 B5:.5 A5:.5 E5:1 | G5:1 B5:1 D6:.5 B5:.5 G5:1 | F5:.5 G5:.5 A5:.5 C6:.5 B5:.5 A5:.5 F5:1 | E5:3 r:1"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(0,0),(.75,0),(1.5,7),(2,0),(3,7),(3.5,0)],.42,'cz',.17)
        H(M,'Tumba-HitN_v3*',b,(0,1.5,2.5),.42,-.35);H(M,'Quinto-HitN_v3*',b,(.75,1,2,3,3.5),.30,.35);H(M,'Quinto-Tap1_v1*',b,(.25,1.25,1.75,2.25,2.75,3.25,3.75),.14,.4);H(M,'Tamb1-Shake_v1*',b,(0,1,2,3),.13,.1)
        M.kick(b,.6);M.kick(b+2,.5);M.snare(b+3,.24);[M.hat(b+x*.5,.05) for x in range(8)]
        if t in'aB':pluck(M,c,b,'pz',.28,(0,.75,1.5,2.5,3.25))
        if t=='B':pads(M,c,b,.17);M.snare(b+1,.24)
        if t=='D':arp(M,c,b,.05,0,(0,2,1,2),.25,1500)
    M=song('desert',138,[('A',A),('a',A),('B',B),('D',A[:4]+A[:4]),('B',B)],ar)
    T(M,a,0,[('ol',0,.42)]);T(M,a,32,[('ol',0,.34),('tl',0,.22),('cn',-12,.36)]);T(M,e,64,[('vl',0,.44),('hl',-12,.40)])
    T(M,P("B4:.5 r:.5 B4:.25 C5:.25 B4:.5 G#4:1 B4:1 | A4:.5 r:.5 A4:.25 B4:.25 C5:.5 A4:1 F4:1 | G#4:.5 r:.5 B4:.25 D5:.25 C5:.5 B4:1 G#4:1 | A4:.5 B4:.5 C5:.5 D5:.5 E5:2")*2,96,[('fl',0,.38),('mb',-12,.22)]);T(M,e,128,[('tl',0,.36),('vl',0,.36),('hl',-12,.42)]);[crash(M,k) for k in(64,128)];[rise(M,k) for k in(60,124)];M.out('desert')
# ------------------------------------------------------------ 雪山：鉄琴と 鈴
def snow():
    A=LG('G D Em C G D C D');B=LG('Em Bm C G Am Em F D')
    a=L_(32,P("D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1 | F#5:.5 A5:.5 D6:1 C6:.5 B5:.5 A5:1 | G5:.5 B5:.5 E6:1 D6:.5 B5:.5 G5:1 | E5:1 G5:1 C6:2 | B5:1.5 A5:.5 G5:1 D5:1 | A5:1.5 G5:.5 F#5:1 D5:1 | E5:.5 F#5:.5 G5:.5 A5:.5 B5:1 C6:1 | D6:3 r:1"))
    e=L_(32,P("E5:2 B5:1.5 A5:.5 | F#5:3 D5:1 | E5:1 G5:1 C6:1.5 B5:.5 | D5:3 r:1 | C5:1 E5:1 A5:1.5 G5:.5 | B5:2 G5:2 | A5:1 C6:1 F5:1.5 E5:.5 | D5:1 F#5:1 A5:1 C6:1"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(0,0),(1,0),(2,7),(3,0)],.42,'kz',.14);pluck(M,c,b,'pz',.24);H(M,'Sleighbells_Hit_v1*',b,(0,1,2,3),.22,.3,.3);H(M,'Sleighbells_Hit_v1*',b,(.5,1.5,2.5,3.5),.11,.3,.3)
        kit(M,b,(0,2),(1,3),8,.75 if t!='B' else .55);T_=ch(c)[1]
        if t!='A':[M.note('gk',T_[x%3]+24,b+x*.5,.4,.075,.6,.5) for x in range(8)]
        if t in'aB':pads(M,c,b,.2)
        if t=='c':brass(M,c,b,(0,1.5),.26);pads(M,c,b,.16)
        if k==n-1:M.hit('Tamb1-Roll_v2*',b+2,.2,.3)
    M=song('snow',146,[('A',A),('a',A),('B',B),('c',A)],ar)
    T(M,a,0,[('gk',12,.24),('fl',0,.34)]);T(M,a,32,[('vl',0,.40),('gk',12,.16),('cn',-12,.3)]);T(M,e,64,[('hl',0,.46),('vl',12,.26)]);T(M,a,96,[('tl',0,.34),('vl',12,.30),('hl',-12,.36),('gk',12,.12)]);[crash(M,k,.26) for k in(32,64,96)];[rise(M,k) for k in(60,92)];M.out('snow')
# ------------------------------------------------------------ 夜の街：シンセの ベースに 弦
def night():
    A=LG('Em C G D Em C Am B');B=LG('C D Em G C D B B')
    a=L_(32,P("E5:.75 E5:.25 B5:1 A5:.5 G5:.5 F#5:.5 G5:.5 | E5:1.5 G5:.5 C5:2 | D5:.75 D5:.25 B5:1 A5:.5 G5:.5 D5:1 | F#5:3 r:1 | E5:.75 E5:.25 B5:1 D6:.5 B5:.5 A5:.5 G5:.5 | C6:1.5 B5:.5 G5:2 | A5:1 G5:.5 E5:.5 C5:1 E5:1 | F#5:1 B5:1 D#6:2"))
    e=L_(32,P("G5:1.5 E5:.5 G5:1 C6:1 | A5:1.5 F#5:.5 D5:1 A5:1 | B5:2 G5:1 E5:1 | D6:2 B5:2 | C6:1.5 B5:.5 A5:1 G5:1 | A5:1.5 G5:.5 F#5:1 D5:1 | B5:4 | D#6:2 B5:2"))
    def ar(M,t,c,b,k,n):
        r=bs(c,28)
        for x in range(16):M.saw(r+(12 if x%4==2 else 0),b+x*.25,.22,.24*(1.2 if x%4==0 else .75),420+500*(t!='A'),3.4,.05)
        kit(M,b,(0,1,2,3) if t!='D' else (0,2),(1,3),16,1.,(4,12));M.hat(b+.5,.08,1);M.hat(b+2.5,.08,1)
        arp(M,c,b,.05 if t!='D' else .075,12,(0,1,2,3,2,1),.25,3000)
        if t in'aB':[M.note('vs',p,b+x*.5,.3,.12,.7,.25) for p in ch(c,64)[1] for x in range(8) if x%4!=2]
        if t=='B':pads(M,c,b,.16);brass(M,c,b,(0,.75,1.5),.22) if k%2==0 else 0
        if k==n-1:fill(M,b+2,8,.25,.2)
    M=song('night',156,[('A',A),('a',A),('B',B),('D',A),('B',B)],ar)
    syn(M,a,0,.17,0,3200);syn(M,a,32,.12);T(M,a,32,[('vl',0,.36),('hl',-12,.3)]);T(M,e,64,[('vl',0,.50),('tl',0,.32)]);syn(M,e,64,.11,-12);T(M,[(p,d) for p,d in a],96,[('gk',0,.10),('fl',0,.30)]);T(M,e,128,[('vl',0,.38),('tl',0,.3),('hl',-12,.36)]);[crash(M,k) for k in(32,64,128)];[rise(M,k) for k in(60,124)];M.out('night')
# ------------------------------------------------------------ 海：カリプソ。木琴と 笛
def beach():
    A=LG('F Bb C F Dm Bb C C');B=LG('Bb C Am Dm Gm C F F')
    a=L_(32,P("C5:.5 F5:.75 A5:.75 G5:.5 F5:.5 D5:1 | D5:.5 F5:.75 Bb5:.75 A5:.5 G5:.5 F5:1 | G5:.5 E5:.75 C5:.75 E5:.5 G5:.5 Bb5:1 | A5:2.5 r:.5 C5:1 | D5:.5 F5:.75 A5:.75 D6:.5 C6:.5 A5:1 | Bb5:.5 D6:.75 Bb5:.75 G5:.5 F5:.5 D5:1 | E5:.5 G5:.5 Bb5:.5 C6:.5 Bb5:.5 A5:.5 G5:1 | C6:2 r:2".replace('Bb','A#')))
    e=L_(32,P("D6:1.5 A#5:.5 F5:1 A#5:1 | C6:1.5 G5:.5 E5:1 G5:1 | C6:1.5 A5:.5 E5:1 A5:1 | F5:3 r:1 | G5:1 A#5:.5 D6:1 C6:.5 A#5:1 | E5:1 G5:.5 C6:1 A#5:.5 G5:1 | A5:.5 F5:.5 C5:.5 F5:.5 A5:.5 C6:.5 F5:1 | F5:2 r:2"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(0,0),(1.5,7),(2,12),(3,7),(3.5,0)],.48,'kz',.12);t_=ch(c,60)[1]
        for x in(.5,1,1.5,2.5,3,3.5):[M.note('mb',p,b+x,.3,.13,.7,.25) for p in t_[:2+(x%1>0)]]
        H(M,"Conga-HitN_v3*",b,(0,1.5,3),.30,-.3);H(M,'Quinto-HitN_v2*',b,(.75,2,2.5,3.5),.24,.3);H(M,'Claves1_Hit_v2*',b,(0,1.5,3) if k%2==0 else (1,2),.17,.5);[M.hit(f"../VSCO 1 Percussion/varWood/Camo's Shaker/shake{1+x%8}.wav",b+x*.5,.16 if x%2 else .10,.4,.1) for x in range(8)]
        kit(M,b,(0,2),(1,3) if t!='A' else (3,),8,.6)
        if t in'aB':pads(M,c,b,.17)
        if t=='B':brass(M,c,b,(.5,1.5,3),.22)
    M=song('beach',126,[('A',A),('a',A),('B',B),('a',A)],ar)
    T(M,a,0,[('mb',0,.34),('xy',0,.10)]);T(M,a,32,[('fl',0,.36),('mb',0,.26)]);T(M,e,64,[('tl',0,.30),('cn',-12,.36),('vl',0,.22)]);T(M,a,96,[('vl',0,.34),('mb',0,.26),('pl',12,.10),('hl',-12,.28)]);[crash(M,k,.24) for k in(32,64,96)];[rise(M,k,.3) for k in(60,92)];M.out('beach')
# ------------------------------------------------------------ 紅葉：五音の旋律・琴のような ハープ・大太鼓
def autumn():
    A=LG('Am G Am F Am G Em Am');B=LG('F G Em Am F G A A')
    a=L_(32,P("E5:.5 G5:.5 A5:1 G5:.5 E5:.5 D5:1 | D5:.5 E5:.5 G5:1 E5:.5 D5:.5 C5:1 | A4:.5 C5:.5 D5:1 E5:.5 G5:.5 E5:1 | D5:.5 C5:.5 A4:3 | A5:1.5 G5:.5 E5:.5 G5:.5 A5:1 | G5:1.5 E5:.5 D5:.5 E5:.5 G5:1 | E5:.5 D5:.5 C5:.5 D5:.5 E5:1 G5:1 | A5:3 r:1"))
    e=L_(32,P("C6:2 A5:1 C6:1 | D6:2 C6:.5 A5:.5 G5:1 | G5:1.5 E5:.5 G5:1 B5:1 | A5:3 E5:1 | F5:1 A5:1 C6:1 A5:1 | G5:1 B5:1 D6:1 B5:1 | C#6:2 E5:2 | A5:4"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(0,0),(1.5,0),(2,7),(3,0)],.42,'cz',.15);t_=ch(c,57)[1]+[ch(c,57)[1][0]+12]
        for x in range(8):M.note('hp',t_[(0,2,1,3,2,1,3,2)[x]]+(12 if t=='B' else 0),b+x*.5,1,.26,.8,.35)
        H(M,'../VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav',b,(0,2.5),.52,-.1,.3);H(M,'../VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_mf_1.wav',b,(1,1.5,3,3.5),.26,.2,.3);H(M,'Claves1_Hit_v2*',b,(1,3),.15,.45)
        M.kick(b,.5);M.kick(b+2,.45);M.snare(b+1,.17);M.snare(b+3,.22);[M.hat(b+x*.5,.05) for x in range(8)]
        if t in'aB':pads(M,c,b,.19)
        if k%4==3:H(M,'Triangle6-Hit_v2*',b,(3,),.14,.5,.4)
    M=song('autumn',140,[('A',A),('a',A),('B',B),('a',A)],ar)
    T(M,a,0,[('fl',0,.44)]);T(M,a,32,[('vl',0,.40),('fl',12,.20),('hp',0,.28)]);T(M,e,64,[('hl',-12,.44),('vl',0,.42)]);T(M,a,96,[('tl',0,.28),('vl',12,.30),('fl',12,.18),('hl',-12,.34)]);[crash(M,k,.22) for k in(64,96)];[rise(M,k,.34) for k in(60,92)];M.out('autumn')
# ------------------------------------------------------------ 火山：低い金管と 大太鼓。せまる
def lava():
    A=LG('Cm Cm Ab G Cm Fm C# G');B=LG('Fm Cm C# Ab Fm Cm D G')
    a=L_(32,P("C4:.5 C4:.25 C4:.25 D#4:.5 C4:.5 G4:1 F#4:1 | G4:.5 F4:.5 D#4:.5 D4:.5 C4:2 | G#4:1 G4:.5 G#4:.5 C5:1 G#4:1 | G4:3 B3:1 | C4:.5 C4:.25 C4:.25 D#4:.5 G4:.5 C5:1 B4:1 | C5:.5 A#4:.5 G#4:.5 G4:.5 F4:2 | F4:1 G#4:1 C#5:1.5 C5:.5 | B4:2 D5:2"))
    e=L_(32,P("C5:3 G#4:1 | G4:2 D#5:2 | F5:1.5 D#5:.5 C#5:1 G#4:1 | C5:4 | G#5:2 G5:1 F5:1 | D#5:2 C5:2 | D5:1 F#5:1 A5:1 F#5:1 | G5:2 B5:2"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(0,0),(.5,0),(1,0),(1.5,1 if c=='Cm' else 0),(2,0),(2.5,0),(3,7),(3.5,0)],.40,'cs',.22,480);r=bs(c)
        kit(M,b,(0,.75,2,2.75),(1,3),8,1.05,(7,));H(M,'BDrumNewhit_v6_rr1*',b,(0,2),.55,0,.35);H(M,'Anvil_Hit1_v3_Sum.wav',b,(1,3) if k%2 else (3,),.10,.35,.3)
        M.note('tm',r+12 if r<41 else r,b,.6,.5,.9,.3);M.note('tm',r+12 if r<41 else r,b+2.5,.5,.4,.9,.3)
        for x in range(16):M.note('vs',ch(c,60)[1][(0,2,1,2)[x%4]],b+x*.25,.24,.20 if x%4 else .30,.8,.22)
        if t=='B':pads(M,c,b,.2);M.note('ul',r,b,3.7,.34,.8)
        elif k%4==3:brass(M,c,b,(2,3),.34)
        if k==n-1:fill(M,b+2,8,.25,.22)
    M=song('lava',160,[('A',A),('a',A),('B',B),('a',A),('B',B)],ar)
    T(M,a,0,[('bl',0,.46),('hl',0,.34)],0,.95);T(M,a,32,[('tl',12,.32),('bl',0,.46),('hl',0,.36)],0,.95);T(M,e,64,[('hl',0,.48),('vl',12,.36)],0,.95);T(M,a,96,[('vl',12,.42),('hl',0,.4)],0,.95);T(M,e,128,[('tl',0,.40),('vl',12,.38),('hl',-12,.42)],0,1);[crash(M,k,.34) for k in(32,64,96,128)];[rise(M,k,.45) for k in(28,60,124)];M.out('lava')
# ------------------------------------------------------------ 宇宙：うかぶ 旋律と 流れる シンセ
def space():
    A=LG('D E D E Bm A G A');B=LG('G A F#m Bm G A D D')
    a=L_(32,P("F#5:1.5 A5:.5 G#5:1 E5:1 | B5:2 G#5:2 | A5:1.5 F#5:.5 D5:1 F#5:1 | E5:4 | D5:1 F#5:1 B5:1.5 A5:.5 | C#6:2 A5:2 | B5:1 D6:1 G5:1.5 A5:.5 | E5:3 A5:1"))
    e=L_(32,P("B5:1.5 A5:.5 G5:1 D5:1 | C#6:1.5 B5:.5 A5:1 E5:1 | A5:1 C#6:1 F#5:2 | D6:3 C#6:1 | B5:1 G5:1 D6:1.5 B5:.5 | C#6:1 A5:1 E5:1.5 C#5:.5 | D6:4 | A5:2 F#5:2"))
    def ar(M,t,c,b,k,n):
        r=bs(c,28);[M.saw(r+(12 if x in(3,6) else 0),b+x*.5,.42,.22,520,3,.05) for x in range(8)]
        arp(M,c,b,.075,12,(0,1,2,3,2,1,2,3),.25,3400,.55);kit(M,b,(0,1.5,2.5) if t!='A' else (0,2),(1,3),16,.85,(6,14));t_=ch(c)[1]
        if t!='A':[M.note('gk',t_[(0,2,1)[x%3]]+24,b+x*.75,.5,.07,.6,.6) for x in range(5)];pads(M,c,b,.22)
        else:pads(M,c,b,.15,4,0)
        if t=='B' and k%2:[M.note('hp',p+12*o,b+2+(q+o*3)*.166,1,.2,.7,.5) for o in(0,1) for q,p in enumerate(t_)]
    M=song('space',134,[('A',A),('a',A),('B',B),('a',A)],ar)
    syn(M,a,0,.15,0,2600);T(M,a,0,[('fl',0,.24)],wet=.6);T(M,a,32,[('vl',0,.42),('hl',-12,.38)],wet=.55);T(M,e,64,[('hl',-12,.46),('vl',0,.40),('gk',12,.10)],wet=.55);T(M,a,96,[('tl',0,.28),('vl',12,.32),('hl',-12,.4)],wet=.5);syn(M,a,96,.07);[crash(M,k,.24) for k in(32,64,96)];[rise(M,k) for k in(28,60,92)];M.out('space')
# ------------------------------------------------------------ メニュー：指を ならしたくなる 足どり
def menu():
    A=LG('C Am Dm G C Am F G');B=LG('F Em Dm C F Em D7 G')
    a=L_(32,P("E5:.75 G5:.75 E5:.5 C5:1 r:.5 G4:.5 | A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 | D5:.75 F5:.75 D5:.5 A4:1 r:.5 A4:.5 | B4:.5 D5:.5 F5:1 D5:.5 B4:.5 G4:1 | E5:.75 G5:.75 E5:.5 C6:1 B5:1 | A5:.75 G5:.75 E5:.5 C5:2 | A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1 | D5:2 r:2"))
    e=L_(32,P("A5:1.5 G5:.5 F5:.5 G5:.5 A5:1 | G5:1.5 F5:.5 E5:2 | F5:1.5 E5:.5 D5:.5 E5:.5 F5:1 | E5:3 r:1 | A5:1.5 G5:.5 F5:.5 A5:.5 C6:1 | B5:1.5 A5:.5 G5:2 | F#5:1 A5:1 C6:1 A5:1 | G5:3 r:1"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(0,0),(1,4 if 'm' not in c else 3),(2,7),(3,9 if 'm' not in c else 10)],.46,'kz',.08);pluck(M,c,b,'pz',.24,(.5,1.5,2.5,3.5));H(M,'Triangle6-HitM_v2*',b,(1,3),.06,.5)
        kit(M,b,(0,2),(1,3),8,.6)
        if t!='A':pads(M,c,b,.15);[M.note('gs',bs(c)+12+(0,7)[x%2],b+x,.4,.2,.7,.2) for x in range(4)]
    M=song('menu',118,[('A',A),('B',B),('a',A)],ar);T(M,a,0,[('cn',0,.44),('mb',0,.14)]);T(M,e,32,[('hl',-12,.44),('fl',0,.30)]);T(M,a,64,[('tl',0,.26),('fl',12,.20),('cn',0,.34)]);rise(M,60,.3);M.out('menu',vol=.9)
# ------------------------------------------------------------ 風船バトル
def battle():
    A=LG('Am Am F G Am Am F E');B=LG('Dm Am Dm E Dm Am B7 E')
    a=L_(32,P("A5:.5 A5:.5 r:.5 G5:.5 A5:.5 C6:.5 A5:1 | E5:.5 E5:.5 r:.5 D5:.5 E5:.5 G5:.5 E5:1 | F5:.5 F5:.5 r:.5 E5:.5 F5:.5 A5:.5 C6:1 | B5:1.5 A5:.5 G5:2 | A5:.5 A5:.5 r:.5 G5:.5 A5:.5 C6:.5 E5:1 | D5:.5 E5:.5 G5:.5 E5:.5 A5:2 | F5:.5 A5:.5 C6:1 B5:.5 A5:.5 F5:1 | E5:1 G#5:1 B5:2"))
    e=L_(32,P("D5:1 F5:1 A5:1.5 F5:.5 | E5:1 A5:1 C6:2 | D6:1.5 C6:.5 A5:1 F5:1 | E5:1 G#5:1 B5:2 | A5:1 F5:1 D5:1.5 F5:.5 | E5:1 C5:1 A4:2 | B4:.5 D#5:.5 F#5:.5 A5:.5 B5:2 | G#5:1 B5:1 E5:2"))
    def ar(M,t,c,b,k,n):
        bass(M,c,b,[(x*.5,12 if x in(3,7) else 0) for x in range(8)],.36,'cs',.2);kit(M,b,(0,1.5,2,3.5),(1,3),16,1.,(14,));H(M,'Cowbell1_Hit_v2*',b,(0,1,2,3),.10,.4);pluck(M,c,b,'pz',.24)
        if t!='A':pads(M,c,b,.15);brass(M,c,b,(.5,1.5) if k%2 else (0,),.24)
        if k==n-1:fill(M,b+2,8,.25,.2)
    M=song('battle',164,[('A',A),('a',A),('B',B),('a',A)],ar);T(M,a,0,[('xy',0,.20),('cn',0,.36)]);T(M,a,32,[('tl',0,.32),('vl',0,.3),('xy',0,.12)]);T(M,e,64,[('hl',0,.58),('vl',12,.38)]);T(M,a,96,[('tl',0,.34),('vl',12,.3),('hl',-12,.36)]);[crash(M,k) for k in(32,64,96)];rise(M,60);M.out('battle')
def win():
    M=Mix(138,6);T(M,P("G4:.5 C5:.5 E5:.5 G5:1 E5:.5 A5:1 | B5:.75 A5:.25 B5:.5 D6:.5 C6:6"),0,[('tl',0,.40),('hl',-12,.44),('vl',12,.26)],vel=.98)
    for b,c in((0,'C'),(2,'Am'),(4,'F'),(5,'G'),(6,'C')):brass(M,c,b,(0,),.34);M.note('tm',bs(c)+12 if bs(c)<41 else bs(c),b,.6,.5,.9)
    pads(M,'C',6,.4,8);fill(M,4,8);crash(M,6,.42);[M.note('gk',p,6.5+q*.25,.6,.12,.8,.5) for q,p in enumerate((84,88,91,96,91,96,100,103))];kit(M,0,(0,1.5,2,3.5));M.kick(6,.8);brass(M,'C',12,(0,),.4);M.kick(12,.8);M.out('win',False,.95)
def lose():
    M=Mix(104,4);T(M,P("E5:.75 D5:.75 C5:.5 A4:1 G4:1 | A4:.75 C5:.75 D5:.5 C5:4"),0,[('cn',0,.44),('gs',-12,.28)],vel=.7);[pluck(M,c,b,'pz',.3,(0,.75,1.5)) for b,c in((0,'F'),(2,'C'),(4,'Dm'),(6,'C'))];pads(M,'C',6,.26,5);M.out('lose',False,.8)
if __name__=='__main__':
    for n in sys.argv[1:]:globals()[n]()
