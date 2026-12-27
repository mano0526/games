# 使う楽器の 一覧（はじめて 使う時に 読む）
from lib import *
GLO=12
_D=dict(
 pno=lambda:_Piano(), vln=lambda:Samp('Strings/Violin Section/susVib',('_v1','_v2'),atk=.05), vla=lambda:Samp('Strings/Viola Section/susvib',('_v1','_v2'),atk=.05), vc=lambda:Samp('Strings/Cello Section/susvib',('_v1','_v3'),atk=.04), cb=lambda:Samp('Strings/Solo Contrabass/SusVib',('_v1','_v3'),atk=.04),
 vlns=lambda:Samp('Strings/Violin Section/Spic',('_v1','_v2')), vlas=lambda:Samp('Strings/Viola Section/spic',('_v1','_v2')), vcs=lambda:Samp('Strings/Cello Section/spic',('_v1','_v2')), cbs=lambda:Samp('Strings/Solo Contrabass/Spic',('_v1','_v2')),
 vlnp=lambda:Samp('Strings/Violin Section/Pizz',('_v1','_v2')), vlap=lambda:Samp('Strings/Viola Section/pizz',('_v1','_v2')), vcp=lambda:Samp('Strings/Cello Section/pizzT',('_v1','_v2')), cbp=lambda:Samp('Strings/Solo Contrabass/Pizz',('_v1','_v2')),
 vlnt=lambda:Samp('Strings/Violin Section/Trem',('_v1','_v2')), vct=lambda:Samp('Strings/Cello Section/trem',('_v1','_v2')), solo=lambda:Samp('Strings/Solo Violin/Arco Vib',('_p','_f')),
 fl=lambda:Samp('Woodwinds/Flute/susvib',('_v1',)), fls=lambda:Samp('Woodwinds/Flute/stac',('_v1','_v2')), cl=lambda:Samp('Woodwinds/Clarinet/susLong',('_v1','_v2')), cls=lambda:Samp('Woodwinds/Clarinet/stac',('_v1','_v2')), ob=lambda:Samp('Woodwinds/Oboe/Vib',('_v1','_v3')), bns=lambda:Samp('Woodwinds/Bassoon/stac',('_v2',)),
 hn=lambda:Samp('Brass/F Horn/sus',('_v1','_v2'),atk=.02), tbs=lambda:Samp('Brass/Tenor Trombone/stac',('_v1','_v2')), tb=lambda:Samp('Brass/Tenor Trombone/sus',('_v1','_v2'),atk=.02), tps=lambda:Samp('Brass/Trumpet/stac',('_v1','_v2')), tp=lambda:Samp('Brass/Trumpet/susvib',('_v1','_v2')), tu=lambda:Samp('Brass/Tuba/stac',('_v1','_v2')),
 gl=lambda:Samp('Percussion/Glock',('',),o=GLO), hp=lambda:Samp('Strings/Harp',('',)),
 pad=lambda:Syn(s_pad), dpad=lambda:Syn(lambda f,d,v:s_pad(f,d,v,700,.8)), glass=lambda:Syn(s_glass), ep=lambda:Syn(s_ep), sq=lambda:Syn(s_sq), sq5=lambda:Syn(lambda f,d,v:s_sq(f,d,v,.5)), lead=lambda:Syn(s_lead), pl=lambda:Syn(s_pluck), bass=lambda:Syn(s_bass), sub=lambda:Syn(s_sub), reese=lambda:Syn(s_reese), choir=lambda:Syn(s_choir), mbox=lambda:Syn(s_mbox))
class _Piano(Samp):   # 3つの 強さの グランドピアノ
    def __init__(s):
        s.lay=[]; s.rr={}; s.cn={}; s.o=0; s.g=1.; s.atk=0; s.pk=[]
        for v in(4,8,12):
            L={}
            for p in glob.glob(f'{PN}/piano-velocity{v}/audio/*.ogg'): r=re.match(r'([A-G]#?)(\d)v',os.path.basename(p)); L[NM[r[1]]+12*(int(r[2])+1)]=[p]
            s.lay.append(L); s.pk.append(np.median([np.abs(get(L[k][0])).max() for k in(48,60,72)]))
    def cents(s,p,k): return 0
_I={}
class I_:
    def __getattr__(s,k):
        if k not in _I: _I[k]=_D[k]()
        return _I[k]
I=I_()
