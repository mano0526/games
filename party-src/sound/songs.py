# 曲の 中身（全部 このゲームの ための 作曲）
from music import *
def castle():   # 草原と城：はずむ 行進曲（ヘ長調）
    A='''C5 . F5 . A5 . G5 F5 | D5 - F5 - . . F5 G5 | Bb5 . Bb5 A5 G5 . F5 . | E5 - G5 - C5 - . . | C5 . F5 . A5 . G5 A5 | Bb5 - D6 - . . C6 Bb5 | A5 . G5 . E5 . F5 G5 | F5 - - - . . . .'''
    B='''D5 . D5 F5 Bb5 - A5 - | G5 . G5 A5 C6 - Bb5 - | A5 . C6 . E6 - D6 C6 | D6 - A5 - F5 - - . | G5 . Bb5 . D6 - C6 Bb5 | C6 - Bb5 - A5 - G5 - | A5 . F5 . C5 . F5 . | G5 - E5 - C5 - D5 E5'''
    ca='F Dm Gm7 C7 F Bb C7 F'.split(); cb='Bb C Am Dm Gm C7 F C7'.split(); s=Song(118,32,.58)
    for k in range(32):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'oom',.95)
        if q in(1,3): s.comp(k,c,'horn',.9)
        if q>=2: s.comp(k,c,'arp',.6); s.comp(k,c,'pad',.7)
        s.drum(k,'sn1','..o.o.oo..o.o.o.' if k%2 else '..o...o...o.o.o.',.17,.2,.2); s.drum(k,'bd','x...o...',.30,0,.2,.5); s.drum(k,'tm','..o...o.',.12,-.4)
        if q: s.drum(k,'kick','x...x...',.30); s.drum(k,'hat','..x...x.',.10,.3)
        if k%8==0: s.drum(k,'cr' if q else 'tr','x.......',.16,.3,.4,2.2)
        if k%8==7: s.drum(k,'sn','....o.oo..x.x.xx',.2,.1,.2)
    s.mel(0,A,'fl',.55,-.2,st='fls'); s.mel(0,A,'gl',.16,.35,12); s.mel(0,A,'cl',.3,.25,-12,st='cls')
    s.mel(8,A,'tp',.42,.15,st='tps'); s.mel(8,A,'vn',.36,-.35,st='vns'); s.mel(8,A,'tb',.26,.4,-12,harm=1,ch=ca,st='tbs')
    s.mel(16,B,'ob',.42,-.15); s.mel(16,B,'vn',.34,.3); s.mel(16,B,'cl',.28,.3,-0,harm=1,ch=cb)
    s.mel(24,A,'vn',.44,-.35,12,st='vns'); s.mel(24,A,'tp',.40,.15,st='tps'); s.mel(24,A,'pc',.20,.3,12,st='pcs'); s.mel(24,A,'lead',.20,0); s.mel(24,A,'hn',.3,-.4,-12)
    s.mel(24,'. . . . . . C6 . | . . . . A5 C6 D6 . | . . . . . . D6 . | . . . . G5 A5 Bb5 . | . . . . . . C6 . | . . . . F5 A5 Bb5 . | . . . . . . G5 . | . . A5 C6 F6 . . .','gl',.18,.45,12)
    return s
def mg():   # かけっこ：明るく 速い（ハ長調）
    A='C5 E5 G5 . E5 G5 C6 . | A5 . G5 . E5 . C5 . | F5 . F5 G5 A5 . F5 . | G5 - D5 - . G5 G5 . | C5 E5 G5 . E5 G5 C6 . | B5 . C6 . A5 . E5 . | F5 A5 D6 . C6 . A5 . | G5 . A5 . B5 . G5 .'
    B='A5 - - G5 A5 . C6 . | B5 - - A5 B5 . D6 . | G5 - - E5 G5 . B5 . | A5 - - - C6 . B5 A5 | A5 . F5 . A5 . C6 . | D6 . B5 . G5 . B5 . | C6 . G5 . E5 . G5 . | C6 - . . G4 . B4 .'
    ca='C Am F G C Am Dm G'.split(); cb='F G Em Am F G C C'.split(); s=Song(152,24); s.mg=1.25
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'tick',1); s.comp(k,c,'sb',.9); s.comp(k,c,'arp',.55 if q!=1 else .8)
        if q==1: s.comp(k,c,'brass',.8)
        if q==2: s.comp(k,c,'pad',.9); s.comp(k,c,'horn',.8)
        s.drum(k,'kick','x..xx...',.42); s.drum(k,'clap','..x...x.',.22); s.drum(k,'sn1','....x..o....x.oo',.2,.1,.2); s.drum(k,'hat','x.o.x.o.x.o.x.oo',.09,.3); s.drum(k,'tm','o.x.o.x.',.09,-.4)
        if k%8==0: s.drum(k,'cr','x.......',.2,.3,.4,2.2)
        if k%8==7: s.drum(k,'sn','x.x.xxx.x.xxxxxx',.16,.1,.2)
    s.mel(0,A,'xy',.24,.2,0); s.mel(0,A,'fl',.42,-.2,st='fls'); s.mel(0,A,'lead',.18)
    s.mel(8,A,'tp',.44,.12,st='tps'); s.mel(8,A,'vn',.34,-.35,st='vns'); s.mel(8,A,'gl',.13,.4,12)
    s.mel(16,B,'vn',.46,-.25); s.mel(16,B,'hn',.36,.25,-12); s.mel(16,B,'lead',.22); s.mel(16,B,'pc',.12,.4,12,st='pcs')
    return s
def mg2():  # しょうぶ：イ短調、するどい 弦と 金管
    A='A5 . E5 A5 . B5 C6 . | B5 . A5 . E5 . . . | F5 . A5 . C6 . B5 A5 | B5 - G5 - D5 . . . | A5 . E5 A5 . B5 C6 . | D6 . C6 . A5 . C6 . | D6 . C6 . A5 . F5 . | E5 . G#5 . B5 - - .'
    B='D6 - - C6 A5 . F5 . | E5 - A5 - C6 - - . | B5 - - A5 G#5 . E5 . | A5 - - - E5 . . . | F5 . A5 . D6 . F6 . | E6 . C6 . A5 . E5 . | D#5 . F#5 . A5 . B5 . | G#5 - - - E5 . E5 .'
    ca='Am Am F G Am Am F E7'.split(); cb='Dm Am E7 Am Dm Am B7 E7'.split(); s=Song(160,24); s.mg=1.2
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'tick',1.15); s.comp(k,c,'sb',1); 
        if q!=2: s.comp(k,c,'brass',.7+.3*q)
        else: s.comp(k,c,'pad',1); s.comp(k,c,'arp',.8)
        s.drum(k,'kick','x..x..x.',.45); s.drum(k,'sn','....x.......x..o',.26,.05,.25); s.drum(k,'clap','..x...x.',.18); s.drum(k,'hat','x.ooo.oox.ooo.oo',.09,.3); s.drum(k,'bd2','x.......',.24,0,.3,.8)
        if k%8==0: s.drum(k,'cr','x.......',.2,-.3,.4,2.2)
        if k%8==7: s.drum(k,'sn','..x.x.xxx.xxxxxx',.18,.1,.2)
    s.mel(0,A,'vn',.5,-.25,st='vns'); s.mel(0,A,'cl',.3,.25,-12,st='cls'); s.mel(8,A,'tp',.44,.15,st='tps'); s.mel(8,A,'vn',.36,-.3,12,st='vns'); s.mel(8,A,'lead',.22)
    s.mel(16,B,'vn',.5,-.25); s.mel(16,B,'hn',.42,.25,-12); s.mel(16,B,'lead',.18); return s
def mg3():  # とぼけた 曲：ファゴットと 木琴（ト長調）
    A='G4 . . B4 D5 . B4 . | G4 . F#4 F4 E4 . D4 . | E4 . G4 . C5 . E5 . | D5 . C5 . A4 . F#4 . | G4 . . B4 D5 . G5 . | F#5 . E5 . B4 . G4 . | A4 . C5 . E5 D5 C5 A4 | D5 . F#4 . G4 . . .'
    B='E5 - C5 - G4 - C5 . | E5 . F5 E5 D5 . C5 . | D5 - B4 - G4 - B4 . | D5 . E5 D5 C5 . B4 . | C#5 . E5 . A5 . G5 . | E5 . C#5 . A4 . . . | D5 . F#5 . A5 . C6 . | B5 . A5 . F#5 . D5 .'
    ca='G G C D7 G Em Am D7'.split(); cb='C C G G A7 A7 D D7'.split(); s=Song(132,24,.62)
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'bnoom',.8); s.comp(k,c,'oom',.55)
        if q: s.comp(k,c,'sb4',.6)
        if q==1: s.comp(k,c,'arp',.45)
        s.drum(k,'cv','x.o...o.',.1,.4); s.drum(k,'lh','..x...x.',.2,-.35); s.drum(k,'ll','x...x...',.2,.3); s.drum(k,'tm','..o...o.',.1,-.2)
        if q: s.drum(k,'kick','x...x...',.32); s.drum(k,'hat','.o.o.o.o',.08,.3); s.drum(k,'clap','..x...x.',.13)
        if k%8==0: s.drum(k,'tr','x.......',.2,.3,.4,2)
        if k%8==7: s.drum(k,'cw','....x.x.',.14,.2)
    s.mel(0,A,'bn',.6,-.1,-12,st='bns'); s.mel(0,A,'xy',.24,.25,12); s.mel(8,A,'cl',.5,.1,st='cls'); s.mel(8,A,'pc',.18,-.3,24,st='pcs'); s.mel(8,A,'tb',.3,.35,-12,harm=1,ch=ca,st='tbs'); s.mel(16,B,'ob',.4,-.15); s.mel(16,B,'mr',.32,.3,0); s.mel(16,B,'vnp',.4,-.4,12); return s
def mg4():  # なかよし：ニ長調、チームの 曲
    A='F#5 . A5 . D5 . F#5 . | E5 . A5 . C#5 . E5 . | D5 . F#5 . B5 . A5 . | F#5 - - . A#4 . C#5 . | B4 . D5 . G5 . F#5 E5 | F#5 . D5 . A4 . D5 . | E5 . G5 . F#5 . E5 . | D5 . E5 . C#5 . A4 .'
    B='B5 - - A5 G5 . B5 . | A5 - - F#5 D5 . F#5 . | G5 - - F#5 E5 . G5 . | F#5 - - - A5 . . . | B5 . D6 . C#6 . B5 . | A5 . F#5 . D5 . A5 . | G5 . B5 . A5 . G5 . | A5 - - . C#5 . E5 .'
    ca='D A Bm F#7 G D Em A7'.split(); cb='G D Em D G D Em A7'.split(); s=Song(142,24,.54); s.mg=1.2
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'oom',.7); s.comp(k,c,'arp',.6); s.comp(k,c,'sb4',.7)
        if q: s.comp(k,c,'horn',.8)
        if q==2: s.comp(k,c,'pad',.9)
        s.drum(k,'kick','x..xx...',.38); s.drum(k,'clap','..x...x.',.2); s.drum(k,'tm','oxoxoxox',.08,-.4); s.drum(k,'hat','..x...x.',.1,.3)
        if k%8==0: s.drum(k,'cr','x.......',.16,.3,.4,2.2)
        if k%8==7: s.drum(k,'sn','....x.x.x.xxx.xx',.17,.1,.2)
    s.mel(0,A,'gl',.2,.3,12); s.mel(0,A,'cl',.46,-.15,st='cls'); s.mel(0,A,'pluck',.4,.1); s.mel(8,A,'fl',.46,-.2,st='fls'); s.mel(8,A,'tp',.32,.2,st='tps'); s.mel(8,A,'cl',.3,.35,harm=1,ch=ca,st='cls'); s.mel(16,B,'vn',.46,-.25); s.mel(16,B,'lead',.2,.1); s.mel(16,B,'hn',.32,.3,-12); return s
def title():  # はじまり：華やか（ハ長調）
    A='G5 - E5 . C5 . E5 G5 | D6 - B5 - G5 . . . | C6 - A5 . E5 . A5 C6 | B5 - G5 - E5 . . . | F5 . A5 . C6 . F6 . | E6 - D6 C6 G5 . E5 . | F5 . G5 . A5 . C6 . | D6 - - - G5 . B5 .'
    B='E6 - - D6 C6 . B5 . | B5 - G5 - E5 . . . | A5 - - G5 A5 . C6 . | G5 - - - C5 . E5 . | F5 . A5 . D6 . C6 . | B5 . G5 . E5 . B5 . | C6 . A5 . F6 . E6 . | D6 - - - G5 A5 B5 .'
    ca='C G Am Em F C F G'.split(); cb='Am Em F C Dm Em F G7'.split(); s=Song(128,24,.55)
    for k in range(24):
        q=k//8; c=(cb if q==1 else ca)[k%8]; s.comp(k,c,'oom',.8); s.comp(k,c,'pad',.8); s.comp(k,c,'arp',.7); s.comp(k,c,'sb4',.8)
        if q!=1: s.comp(k,c,'horn',1)
        s.drum(k,'kick','x...x...',.4); s.drum(k,'clap','..x...x.',.2); s.drum(k,'sn1','..o.o.oo..o.o.oo',.13,.2,.2); s.drum(k,'hat','..x...x.',.1,.3); s.drum(k,'tm','oxoxoxox',.07,-.4)
        if k%8==0: s.drum(k,'cr','x.......',.22,.3,.4,2.4)
        if k%8==7: s.drum(k,'sn','x.x.x.xxx.xxxxxx',.17,.1,.2)
    s.mel(0,A,'tp',.46,.12,st='tps'); s.mel(0,A,'vn',.36,-.35); s.mel(0,A,'tb',.28,.4,-12,harm=1,ch=ca); s.mel(0,A,'gl',.14,.4,12)
    s.mel(8,B,'fl',.4,-.2); s.mel(8,B,'vn',.4,.25); s.mel(8,B,'ob',.2,.3,harm=1,ch=cb); s.mel(16,A,'vn',.46,-.35,12,st='vns'); s.mel(16,A,'tp',.44,.12,st='tps'); s.mel(16,A,'lead',.22); s.mel(16,A,'pc',.18,.35,12,st='pcs'); s.mel(16,A,'hn',.34,-.4,-12); return s
def isle():  # 南の島：マリンバと 太鼓（ハ長調）
    A='E5 . . G5 . . E5 . | C5 . . E5 . . A4 . | A4 . . C5 . . F5 . | E5 . D5 . . B4 G4 . | E5 . . G5 . . C6 . | B5 . A5 . . E5 C5 . | F5 . E5 . D5 . F5 . | E5 . D5 . C5 - - .'
    B='A5 - . C6 . . A5 . | G5 - . E5 . . C5 . | F5 . A5 . . G5 F5 . | G5 - - - . . . . | A5 - . C6 . . F6 . | E6 . D6 . . C6 G5 . | A5 . G5 . F5 . D5 . | E5 . D5 . B4 . G4 .'
    ca='C Am F G C Am Dm C'.split(); cb='F C Dm G F C F G7'.split(); s=Song(112,24)
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'mar',1); s.comp(k,c,'sb4',.8)
        if q: s.comp(k,c,'pad',.55); s.comp(k,c,'arp',.4)
        s.drum(k,'cg','..o...x...o.x.x.',.26,.3); s.drum(k,'qt','x..o..o.x..o....',.2,-.3); s.drum(k,'cv','x..x..x...x.x...',.09,.45); s.drum(k,'tm','x.ooxooo'*2,.07,-.45); s.drum(k,'kick','x..xx...',.3)
        if k%8==0: s.drum(k,'cy','x.......',.12,.3,.4,2.2)
    s.mel(0,A,'mr',.5,.1); s.mel(0,A,'fl',.34,-.25); s.mel(8,A,'fl',.42,-.2); s.mel(8,A,'gl',.13,.4,12); s.mel(8,A,'cl',.32,.3,harm=1,ch=ca); s.mel(16,B,'vn',.42,-.3); s.mel(16,B,'ob',.28,.25); s.mel(16,B,'mr',.3,.1); return s
def snow():  # 雪：すずと たて琴（変ロ長調）
    A='D5 . F5 . Bb5 - A5 F5 | G5 - D5 - Bb4 . . . | Eb5 . G5 . C6 - Bb5 G5 | F5 - - - . . . . | D5 . F5 . Bb5 - C6 D6 | C6 - A5 - F5 . . . | G5 . F5 . Eb5 . C5 . | D5 - C5 - Bb4 - . .'.replace('Bb','A#').replace('Eb','D#')
    B='D#5 - G5 - A#5 - - G5 | F5 - A#5 - D6 - - . | C6 - A#5 - G5 - D#5 - | F5 - - - . . . . | D#5 - G5 - A#5 - C6 - | D6 - A#5 - F5 - - . | G5 . A5 . A#5 . C6 . | A5 - F5 - C5 - . .'
    ca='A#M7 Gm Cm7 F A#M7 F7 Cm7 A#'.split(); cb='D#M7 A# Cm7 F D#M7 A# Cm7 F7'.split(); s=Song(104,24,.6)
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'harp',.8); s.comp(k,c,'sb4',.6); s.comp(k,c,'pad',.5+.3*(q>0)); 
        if q: s.comp(k,c,'arp',.4)
        s.drum(k,'sb','x.o.x.o.',.16,.3,.2,.4); s.drum(k,'tr','x.......',.12,-.3,.4,2); s.drum(k,'kick','x...x...',.24)
        if q: s.drum(k,'sn1','....o.......o..,',.13,.1,.3)
    s.mel(0,A,'gl',.26,.2,12); s.mel(0,A,'cl',.4,-.2); s.mel(8,A,'fl',.42,-.2); s.mel(8,A,'pluck',.35,.3,12); s.mel(8,A,'hn',.26,.35,-12); s.mel(16,B,'vn',.46,-.25); s.mel(16,B,'gl',.14,.4,12); s.mel(16,B,'ob',.26,.25); return s
def lava():  # 火山：重い 太鼓と 低い金管（ニ短調）
    A='D5 . D5 F5 . E5 D5 . | A5 - G5 F5 E5 . . . | F5 . F5 A5 . G5 F5 . | E5 - C#5 - A4 . . . | D5 . D5 F5 . A5 D6 . | C6 - A#5 A5 G5 . . . | F5 . G5 . A5 . E5 . | D5 - - - . . A4 .'
    B='A#5 - - A5 F5 . D5 . | C6 - - A#5 G5 . E5 . | A5 - F5 - C6 - A5 . | D6 - - - . . . . | A#5 . D6 . F6 . D6 . | C6 . E6 . G6 . E6 . | D6 . C#6 . E6 . G5 . | A5 - - - C#5 . E5 .'
    ca='Dm Dm A# A7 Dm C Gm Dm'.split(); ca[6]='A7'; cb='A# C F Dm A# C A7 A7'.split(); s=Song(126,24); s.mg=1.2
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'tick',1); s.comp(k,c,'sb',.8)
        if q==1: s.comp(k,c,'brass',.9)
        if q==2: s.comp(k,c,'pad',.9); s.comp(k,c,'horn',1)
        s.drum(k,'bd2','x..x....x..x..o.',.3,0,.3,.7); s.drum(k,'kick','x..xx...',.32); s.drum(k,'ll','..o.o.x...o.x.o.',.24,.35); s.drum(k,'cg','o.x...o.o.x..oo.',.18,-.35); s.drum(k,'an','....x...',.05,.4,.4,1); s.drum(k,'sn','....x.......x...',.2)
        if k%8==0: s.drum(k,'cr','x.......',.2,-.3,.4,2.2)
    s.mel(0,A,'hn',.5,-.15,-12); s.mel(0,A,'bn',.4,.2,-12,st='bns'); s.mel(0,A,'xy',.13,.3,12); s.mel(8,A,'tp',.42,.15,st='tps'); s.mel(8,A,'tb',.36,-.25,-12,st='tbs'); s.mel(16,B,'vn',.48,-.25); s.mel(16,B,'hn',.36,.25,-12); s.mel(16,B,'lead',.18); return s
def star():  # 宇宙：電子音が 主役、弦と 鉄琴（ホ長調 → ふしぎな 和音）
    A='B4 - E5 - G#5 - F#5 E5 | C#5 - E5 - A5 - . . | B5 - G#5 - F#5 - E5 F#5 | G#5 - - - . . . . | B4 - E5 - G#5 - B5 - | C6 - A5 - E5 - . . | D6 - B5 - F#5 - A5 - | B5 - - - . . . .'
    B='E6 - D#6 - B5 - G#5 - | A5 - C#6 - E6 - - . | D#6 - B5 - F#5 - B5 - | C#6 - - - . . . . | A5 - B5 - C#6 - E6 - | D#6 - B5 - G#5 - - . | A5 . G#5 . F#5 . A5 . | B5 - - - F#5 - . .'
    ca='E A B G#m E Am D B'.split(); cb='E A B C#m A G#m F#m B7'.split(); s=Song(116,24); s.mg=1.45
    for k in range(24):
        q=k//8; c=(cb if q==2 else ca)[k%8]; s.comp(k,c,'arp',1.25); s.comp(k,c,'sb',.8); s.comp(k,c,'pad',.8)
        if q==2: s.comp(k,c,'horn',.7)
        s.drum(k,'kick','x...x...',.4); s.drum(k,'clap','..x...x.',.2); s.drum(k,'hat','.x.x.x.x',.1,.3); s.drum(k,'hat','o.o.o.o.o.o.o.oo',.05,-.4)
        if k%8==0: s.drum(k,'cy','x.......',.14,.3,.5,2.4)
    s.mel(0,A,'lead',.34); s.mel(0,A,'gl',.18,.35,12); s.mel(8,A,'fl',.4,-.2); s.mel(8,A,'pluck',.4,.3,12); s.mel(8,A,'cl',.3,.3,harm=1,ch=ca); s.mel(16,B,'vn',.48,-.25); s.mel(16,B,'lead',.24,.1); s.mel(16,B,'gl',.12,.4,12); return s
def night():  # 夜：たて琴と フルート（イ短調）
    A='E5 - - - G5 - B5 - | A5 - - - - - . . | C5 - - - E5 - G5 - | F5 - - - D5 - . . | E5 - - - A5 - C6 - | B5 - - - G5 - . . | A5 - G5 - F5 - E5 - | D5 - - - B4 - . .'
    ca='Am F C G Am Em F G'.split(); s=Song(88,16)
    for k in range(16):
        c=ca[k%8]; s.comp(k,c,'harp',1); s.comp(k,c,'pad',.8); s.drum(k,'tr','x.......',.08,-.3,.5,2.4); s.drum(k,'kick','x.......',.16)
        if k>7: s.comp(k,c,'arp',.35)
    s.mel(0,A,'fl',.5,-.15); s.mel(0,A,'gl',.12,.4,12); s.mel(8,A,'vn',.4,-.25); s.mel(8,A,'ob',.32,.2); return s
def rhythm():  # リズムたいこ：ゲームの 音符（2秒目から 1小節＝2秒の 形）と 旋律の 音が ぴったり 重なる
    M='C5 . . . G4 . . . | E5 - - - G5 - - - | A5 - - - G5 - - - | E5 - - - D5 - - - | C5 - - - D5 - - - | E5 . G5 A5 . G5 E5 . | D5 . E5 G5 . E5 D5 . | C5 . D5 E5 . G5 A5 . | C6 . A5 G5 . E5 D5 . | C5 . E5 G5 . A5 G5 . | A5 G5 . E5 G5 A5 . C6 | A5 G5 . E5 D5 E5 . G5 | C6 C6 . A5 G5 A5 . C6 | D6 C6 . A5 G5 E5 . D5 | E5 G5 . A5 C6 D6 . E6 | C6 - - - . . . .'
    c='C C F C G C G Am F C F C Am G C C'.split(); s=Song(120,16)
    for k in range(16):
        s.comp(k,c[k],'oom',.6); s.drum(k,'cv','x.x.x.x.',.08,.4); s.drum(k,'tm','..x...x.',.12,-.35)
        if k: s.drum(k,'kick','x.x.x.x.',.3); s.comp(k,c[k],'sb4',.6)
        if k>4: s.comp(k,c[k],'mar',.6); s.drum(k,'ll','x..x..x.',.18,.3)
        if k>9: s.comp(k,c[k],'arp',.7); s.drum(k,'sn1','..x...x...x...xx',.14); s.comp(k,c[k],'horn',.7)
        if k in(1,5,10,15): s.drum(k,'cr','x.......',.18,.3,.4,2)
    s.mel(0,M,'fl',.45,-.15,12,st='fls'); s.mel(0,M,'xy',.3,.2); s.mel(0,M,'pluck',.5); return s
ALL=dict(rhythm=rhythm,castle=castle,mg=mg,mg2=mg2,mg3=mg3,mg4=mg4,title=title,isle=isle,snow=snow,lava=lava,star=star,night=night)
LV=dict(night=-20,snow=-18.5,isle=-18)
if __name__=='__main__':
    ir=hall(1.7,3.4)
    for n in sys.argv[2:]:
        s=ALL[n](); x=s.out(ir); L,r,p,cl=save(x,f'{sys.argv[1]}/{n}.mp3',LV.get(n,-17)); print(n,'長さ %.3f 秒 大きさ %.1f 山 %.2f 頭打ち %.3f'%(L,r,p,cl),flush=True)
