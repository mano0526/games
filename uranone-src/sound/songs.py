# ウラノネの 曲。どの曲も「五時のうた」（lib.py の A1・A2・B1）から できている。 使い方：python3 songs.py 出力先 曲名…
import warnings; warnings.filterwarnings('ignore')
from ins import *
from ins import _D
import sys,json
KICK=lambda f=46,p=150,dk=7.,cl=.5:(lambda:d_kick(1,f,p,dk,cl))
CR='Percussion/cymbal-crash1_ff_rr1.wav'; CRm='Percussion/cymbal-crash1_mf_rr1.wav'; SW='Percussion/susCymb1-cresc-Median_v1_Sum.wav'
def crash(p=CR,L=3.2): return lambda:hi(one(p,L),300)*.8
def swell(L=2.):   # しだいに 大きくなる シンバル
    t=T(L); return st(hi(_noise(len(t)),3000)*(t/L)**2.6*.4)
def _noise(n,sd=11): return np.random.default_rng(sd).standard_normal(n)
def boom(v=1,r=1.): x=one('Percussion/BDrumNewhit_v6_rr1_Sum.wav',2.2,r); return x
def bars(ch): return [c for c in ch.replace('|',' ').split()]
def hf(c,f): p=c.split('~'); return p[int(f*len(p))]   # f＝小節の中の 0〜1
def fif(c,o):   # 低音の 上に のせる 音＝和音の 中で いちばん 5度に 近い 物（F# の 上に C# の ような 外れた 音を 出さない）
    b=low(c,o); ps=chord(c)[2]; return min((b+k for k in range(3,11) if (b+k)%12 in ps),key=lambda z:abs(z-b-7))
def LH(c,o,lo_,hi_,n,oct_=0): b=low(c,o); return [b,fif(c,o)]+([b+12] if oct_ else [])+voi(c,lo_,hi_,n)
def comp_(s,k,ins,ch,pat,lo_,hi_,n=4,v=.5,step=.5,dur=.45,start=0,rel=.12,ring=False,roll=0.):   # 和音を きざむ
    for i,c in enumerate(ch):
        for j,q in enumerate(pat):
            if q in 'xo': 
                V=voi(hf(c,j*step/s.bpb),lo_,hi_,n)
                for a,z in enumerate(V): s.n(k,ins,start+i*s.bpb+j*step+a*roll,z,dur,v*(1 if q=='x' else .7),rel,ring)
def arp(s,k,ins,ch,order,lo_,hi_,n=4,v=.5,step=.5,dur=.5,start=0,rel=.2,ring=False,acc=1.12):
    for i,c in enumerate(ch):
        for j,q in enumerate(order):
            if q is None: continue
            V=voi(hf(c,j*step/s.bpb),lo_,hi_,n)
            z=V[q%len(V)]+12*(q//len(V)); s.n(k,ins,start+i*s.bpb+j*step,z,dur,v*(acc if j%4==0 else 1),rel,ring)
def pads(s,k,ins,ch,lo_,hi_,n=4,v=.5,start=0,rel=.6,per=1):
    for i,c in enumerate(ch):
        P=c.split('~'); w=s.bpb*per/len(P)
        for h,cc in enumerate(P):
            for z in voi(cc,lo_,hi_,n): s.n(k,ins,start+i*s.bpb*per+h*w,z,w,v,rel)
def bassl(s,k,ins,ch,pat,v=.8,step=.5,dur=.45,o=1,start=0,rel=.06):   # 数字＝和音の中の 何番目（0 根音・1 三度・2 五度・7 上の根音・- 休み）
    for i,c in enumerate(ch):
        nx=low(ch[(i+1)%len(ch)],o)
        for j,q in enumerate(pat):
            if q=='-': continue
            cc=hf(c,j*step/s.bpb); r,b,ps=chord(cc); base=low(cc,o)
            z={'0':base,'1':base+(ps[1]-r)%12 if b==r else base,'2':base+7 if b==r else base+12*(0)+((r+7)-b)%12,'7':base+12,'n':nx-1 if nx>base else nx+1}[q]
            s.n(k,ins,start+i*s.bpb+j*step,z,dur,v*(1.08 if j==0 else 1),rel,hum=.003)
def four(s,k,start,bars,fn,v=1.):
    H=[start+i for i in range(bars*4)]
    for h in H: s.put(k,fn(),s.t(h),v)
    return H

def chime(o):   # 町の スピーカーから 流れる 夕方5時の うた。さいごの 1音が ない
    s=Song('chime',72,18,loop=False); s.tail=5
    sp=lambda x:bp(x,320,3600)*1.4
    s.bus('b',rv='big',rg=.55,w=.3,fx=sp,dl=1.1,dg=.22); s.bus('l',rv='big',rg=.5,w=.3,fx=sp)
    bell=Syn(lambda f,d,v:(lambda t:sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,.8,1.3),(2,.5,1.9),(2.4,.25,3),(3.01,.3,3.2),(4.5,.14,5),(.5,.35,1)))*np.minimum(1,t/.002)*.5)(T(3.4)))
    s.mel('b',bell,0,dg('C5','maj',A1+[(0,0)]+A2+NOEND),.8,ring=True,hum=.0)
    for i,c in enumerate(bars('C Em F C G C Em F G')[:8]): s.n('l',bell,i*4,low(c,3),4,.45,hum=0); s.n('l',bell,i*4+2,low(c,3)+7,2,.35,hum=0)
    return s.render(o,-20)

def title(o):   # 題名：静かな ピアノ。あとから 弦
    s=Song('title',76,28); P=I.pno
    s.bus('rh',rv='hall',rg=.3,p=.08); s.bus('lh',rv='hall',rg=.25,p=-.12,g=.8); s.bus('st',rv='hall',rg=.45,g=.5,w=1); s.bus('vc',rv='hall',rg=.4,p=.3,g=.55); s.bus('gl',rv='hall',rg=.6,g=.25,p=-.3); s.bus('pd',g=.26,rv='big',rg=.4,w=1.2)
    CA=bars('Cadd9 Em7 Fadd9 G7sus Cadd9 Em7 Dm7 G7'); CB=bars('Fadd9 G7/B~C Dm7 C/G~G7'); ch=CA+CA+CB+bars('Fadd9 E7 Am7 G7sus')+bars('Cadd9 Am7 Fadd9 G7sus')
    for i,c in enumerate(ch):   # 左手：分散和音
        VV=lambda f:LH(hf(c,f),2,55,72,3,1); V=VV(0); pt=[0,1,2,3,4,3,5,3] if i>=8 else [0,1,2,4]
        if i>=8:
            for j,q in enumerate(pt): V=VV(j/8); s.n('lh',P,i*4+j*.5,V[q%len(V)],1.2,.33+.05*(j==0),.6,True)
        else:
            for j,q in enumerate(pt): s.n('lh',P,i*4+j,V[q%len(V)],2,.3,.8,True)
    TH=dg('C5','maj',A1+A2+NOEND)
    s.mel('rh',P,0,TH,.45,ring=True,swell=.12); 
    s.mel('rh',P,32,dg('C5','maj',A1),.55,ring=True,swell=.12); s.mel('rh',P,48,dg('C5','maj',A2+NOEND),.55,ring=True)
    for b,z in((34,'E4+G4'),(38,'C4+E4'),(42,'D4+G4'),(50,'E4+G4'),(54,'C4+E4'),(46,'G4+B4')): s.mel('rh',P,b,f'{z}:2',.3,ring=True)
    s.mel('rh',P,64,dg('C5','maj',B1),.62,ring=True,swell=.15); s.mel('rh',P,80,dg('C5','maj',[(6,1.5),(7,.5),(8,1),(5,1),('5#',1),(7,1),(9,2),(8,3),(7,1),(6,2),(5,2)]),.66,ring=True)
    s.mel('rh',P,96,dg('C5','maj',[(3,1),(5,1),(8,2),(0,4),(3,1),(5,1),(8,1),(7,1),(5,4)]),.42,ring=True)
    pads(s,'st',I.vln,ch[8:],64,79,3,.35,32,1.); pads(s,'st',I.vla,ch[8:],55,67,2,.35,32,1.)
    for i,c in enumerate(ch[8:]): [s.n('vc',I.vc,32+i*4+h*4/len(c.split('~')),low(cc,2),4/len(c.split('~')),.45,.7) for h,cc in enumerate(c.split('~'))]
    s.mel('vc',I.vc,64,dg('C4','maj',[(4,3),(3,1),(5,2),(3,2),(4,2),(2,2),(5,4)]),.5,rel=.5); s.mel('st',I.vln,80,dg('C6','maj',[(1,4),(-7,4),(1,4),(1,2),(-7,2)]),.3,rel=.8)
    s.mel('gl',I.gl,48,dg('C6','maj',A1),.3,ring=True); s.mel('gl',I.mbox,98,'C6:1 E6:1 G6:2 -:4 B5:1 D6:1',.4); pads(s,'pd',I.pad,ch,48,64,3,.4,0,1.)
    return s.render(o,-19)

def town(o):   # 町：明るく はねる。五時のうたを 早口に したもの
    s=Song('town',118,40,swing=.22); P=I.pno
    for k,a in dict(p=dict(g=.75,rv='room',rg=.18,p=-.15),ba=dict(g=.9,rv='room',rg=.06),sb=dict(g=.28),pz=dict(g=.6,rv='room',rg=.3,p=.25,w=1),ml=dict(g=.8,rv='plate',rg=.22,p=.05),m2=dict(g=.55,rv='plate',rg=.25,p=-.2),gl=dict(g=.28,rv='hall',rg=.35,p=.35),st=dict(g=.42,rv='hall',rg=.35,w=1),sq=dict(g=.16,rv='plate',rg=.2,dl=.75,dg=.25),dr=dict(g=.55,rv='room',rg=.12)).items(): s.bus(k,**a)
    A=bars('F Am7 BbM7 F/A Gm7 C7 F C7sus'); B=bars('Bbadd9 C7/E~F Gm7 F/C~C7 Bbadd9 C7/E~F Gm7 F/C~C7'); C=bars('Dm7 G7 CM7 Am7 Bb Bdim F/C C7'); ch=A+A+B+A+C
    m1=[(3,.5),(5,.5),(8,1.5),(7,.5),(5,1),(6,1.5),(5,.5),(3,1),(0,.5),(5,.5),(4,.5),(6,.5),(8,1),(9,.5),(8,.5),(6,1),(5,1.5),(3,.5),(1,1),(2,.5),(3,.5),(4,1),(4,.5),(3,.5),(2,1),(6,1),(5,1.5),(4,.5),(3,.5),(2,.5),(-7,1),(1,1),(3,.5),(5,.5),(8,2),(0,4)]
    s.mel('ml',I.cl,0,dg('F4','maj',m1),.7,leg=.86,rel=.08); s.mel('sq',I.sq,0,dg('F4','maj',m1),.5,leg=.7)
    s.mel('ml',I.fl,32,dg('F5','maj',m1),.7,leg=.9,rel=.1); s.mel('m2',I.cl,32,dg('F4','maj',[(5,1),(3,1),(5,2),(3,1.5),(1,.5),(3,2),(1,1),(4,1),(6,2),(3,3),(0,1),(2,2),(4,2),(3,1),(2,1),(-7,2),(1,1),(5,1),(3,2),(0,4)]),.5,rel=.12)
    s.mel('gl',I.gl,28,dg('F5','maj',[(8,.5),(7,.5),(5,.5),(3,.5),(5,.5),(2,.5),(3,1)]),.6,ring=True); s.mel('gl',I.gl,60,dg('F5','maj',[(1,.5),(3,.5),(5,.5),(8,.5),(7,.5),(5,.5),(9,1)]),.6,ring=True)
    b1=[(6,1.5),(7,.5),(8,1),(5,1),(4,1),(5,1),(3,2),(6,1.5),(7,.5),(8,1),(9,1),(10,1),(8,1),(9,2)]
    s.mel('st',I.vln,64,dg('F4','maj',b1),.65,rel=.2); s.mel('st',I.vln,80,dg('F4','maj',b1),.75,rel=.2); s.mel('st',I.vla,64,dg('F4','maj',[(4,4),(2,2),(1,2),(4,4),(3,2),(2,2)]*2),.5,rel=.3); s.mel('p',P,80,dg('F5','maj',b1),.55,ring=False,leg=1.,rel=.3)
    s.mel('ml',I.fl,64,dg('F5','maj',[(0,2),(8,.5),(9,.5),(10,1),(0,2),(5,.5),(6,.5),(7,1),(0,2),(8,.5),(9,.5),(10,1),(12,2),(9,2)]),.45,rel=.12)
    s.mel('ml',I.cl,96,dg('F4','maj',m1[:-4]+[(1,1),(3,.5),(5,.5),(8,1),(9,1),(10,4)]),.75,leg=.86,rel=.08); s.mel('m2',I.fl,96,dg('F5','maj',m1[:-4]+[(1,1),(3,.5),(5,.5),(8,1),(9,1),(10,4)]),.55,leg=.86,rel=.08)
    s.mel('m2',I.solo,128,dg('F4','maj',[(6,1),(8,1),(10,2),('4#',1),(6,1),(9,2),(5,1),(7,1),(9,2),(10,1.5),(9,.5),(8,2),(8,1),(6,1),(4,1),(6,1),(8,1),(6,1),('4#',2),(5,1),(3,.5),(5,.5),(8,2),(7,2),(2,1),(-7,1)]),.6,rel=.2)
    comp_(s,'p',P,ch,'-x-x-x-x',56,71,3,.42,.5,.3)
    for i,c in enumerate(ch): b=low(c,2); s.n('p',P,i*4,b,.6,.5); s.n('p',P,i*4+2,low(hf(c,.5),2) if '~' in c else fif(c,2),.6,.42)
    bassl(s,'ba',I.cbp,ch,'0-2n',.75,1,.8,1); bassl(s,'sb',I.sub,ch,'0-2-',.6,1,.7,1)
    arp(s,'pz',I.vlnp,ch[:16],[0,None,2,1,None,3,2,None],67,84,4,.55,.5,.3); arp(s,'pz',I.vlap,ch[16:],[None,1,2,None,3,None,1,2],60,77,4,.5,.5,.3,64)
    s.dr('dr',KICK(52,110,9,.3),'x-----o-x-------',.7,.25,0,40); s.dr('dr',lambda:d_clap()*.5+one('Percussion/Snare2-HitNS_v1_rr1_Sum.wav',.3).mean(1)[:len(d_clap())]*.0 if False else d_snare(tone=210,dk=24)*.6,'----x-------x---',.6,.25,32,32); s.dr('dr',lambda:d_tick(f=1300)*.8,'----x-------x---',.6,.25,0,8)
    s.dr('dr',lambda:st(one('VSCO 1 Percussion/varWood/maraca1.wav',.18))*.6,'o-x-o-x-o-x-o-x-',.5,.25,0,40); s.dr('dr',lambda:st(one('VSCO 1 Percussion/varWood/tambourine_Down.wav',.35))*.5,'----x-------x---',.6,.25,64,16)
    return s.render(o,-18.5)

def home(o):   # 家：電気ピアノと チェロ。子守唄
    s=Song('home',82,24); s.air=1.2
    for k,a in dict(e=dict(g=.42,rv='room',rg=.2,fx=lambda x:hi(x,220,1)),p=dict(g=.9,rv='hall',rg=.25,p=.1),vc=dict(g=.4,rv='hall',rg=.3,p=-.25),mb=dict(g=.25,rv='hall',rg=.5,p=.3),ba=dict(g=.7),pd=dict(g=.18,rv='hall',rg=.4,w=1.2),dr=dict(g=.25,rv='room',rg=.2)).items(): s.bus(k,**a)
    A=bars('Fadd9 Am7 Bbadd9 C9 Fadd9 Am7 Gm7 C7sus'); B=bars('Bbadd9 C7/E~F Gm7 F/C~C7 Bbadd9 C7/E~F Gm7 F/C~C7'); ch=A+B+A
    comp_(s,'e',I.ep,ch,'x--o--x-',53,69,4,.4,.5,1.4,rel=.3,roll=.015)
    a=[(3,1),(5,1),(8,1.5),(9,.5),(7,1),(5,1),(6,2),(4,1),(6,1),(5,.5),(4,.5),(3,1),(2,3),(0,1)]; a2=[(3,1),(5,1),(8,1.5),(9,.5),(7,1),(5,1),(6,2),(4,1),(3,1),(2,.5),(3,.5),(-5,1),(0,4)]
    s.mel('p',I.pno,0,dg('F4','maj',a+a2),.42,ring=True,swell=.1); s.mel('p',I.pno,64,dg('F5','maj',a+a2),.4,ring=True,swell=.1)
    s.mel('vc',I.vc,32,dg('F3','maj',B1),.55,rel=.4,swell=.12); s.mel('p',I.pno,48,dg('F4','maj',B1),.45,ring=True)
    s.mel('vc',I.vc,64,dg('F3','maj',[(3,4),(5,4),(4,4),(5,4),(3,4),(5,4),(4,2),(2,2),(5,4)]),.4,rel=.6); s.mel('mb',I.mbox,28,'C6:.5 A5:.5 F5:.5 G5:.5 -:2',.5); s.mel('mb',I.mbox,64,dg('F6','maj',[(3,1),(5,1),(8,2),(0,12),(3,1),(5,1),(8,2)]),.4)
    bassl(s,'ba',I.cbp,ch,'0-2-',.55,1,1.4,1,rel=.3); pads(s,'pd',I.pad,ch,53,69,3,.4,0,1.)
    s.dr('dr',lambda:d_tick(f=900),'----x-------x---',.35,.25,32,16)
    return s.render(o,-21)

def old(o):   # 旧校舎：まばらな ピアノ・時計・遠い ひびき
    s=Song('old',60,20); 
    for k,a in dict(p=dict(g=.7,rv='big',rg=.7,p=-.2),d=dict(g=.42,rv='big',rg=.5,w=1.3),g=dict(g=.16,rv='big',rg=.9,p=.4,dl=1.5,dg=.4),t=dict(g=.09,rv='hall',rg=.4,p=.5),v=dict(g=.2,rv='big',rg=.6,w=1)).items(): s.bus(k,**a)
    ch=bars('Dm Dm Bb Bb Gm6 Gm6 A7b9 A7b9 Dm Dm/C BbM7 Gm6 Em7b5 A7b9 Dm Dm Bb Gm6 Em7b5 A7')
    pads(s,'d',I.dpad,ch,45,62,3,.6,0,1.4)
    s.mel('p',I.pno,2,dg('D4','min',[(3,1),(5,1),(8,4),(0,8),(7,1),(5,1),(6,4),(0,8),(4,1),(6,1),(5,1),(3,1),(2,6),(0,6)]),.4,ring=True); s.mel('p',I.pno,44,dg('D5','min',[(3,1),(5,1),(8,2),(7,1),(5,1),(6,2),(0,4),(4,2),(2,2),(-5,4)]),.33,ring=True)
    for i in range(0,20,2): s.n('p',I.pno,i*4,low(ch[i],1),6,.28,1,True)
    s.mel('g',I.glass,14,'A5:3 -:13 F5:2 E5:4 -:12 D6:3 -:9 C#6:2 -:10 A5:4',.4)
    for i in range(80): s.put('t',d_tick(1,1500 if i%2 else 1900),s.t(i),.8 if i%2 else .6)
    pads(s,'v',I.vlnt,ch[8:16],69,81,2,.3,32,1.)
    return s.render(o,-24)

def dark(o):   # 黒鍵の庭：五時のうたを 短調で 低く
    s=Song('dark',92,32)
    for k,a in dict(lp=dict(g=.85,rv='hall',rg=.2,p=-.1),bs=dict(g=.75),pd=dict(g=.55,rv='big',rg=.35,w=1.2),pu=dict(g=.3,rv='plate',rg=.2,dl=.75,dg=.35,p=.2),dr=dict(g=.6,rv='room',rg=.2),tk=dict(g=.13,rv='hall',rg=.25,p=-.4)).items(): s.bus(k,'a',**a)
    for k,a in dict(vc=dict(g=.8,rv='hall',rg=.35,p=-.15),cl=dict(g=.6,rv='hall',rg=.35,p=.25),gs=dict(g=.2,rv='big',rg=.5,p=.4,dl=1.5,dg=.35),st=dict(g=.4,rv='hall',rg=.4,w=1),sq=dict(g=.13,rv='plate',rg=.3,dl=.75,dg=.3)).items(): s.bus(k,'b',**a)
    A=bars('Cm Ab/C Fm G7 Cm Ab Fm/Ab G7'); B=bars('Ab Eb/G Fm7 Cm~Bb Ab Eb/G Fm7 Cm/G~G7'); C=bars('Fm Cm/Eb Ddim G7 Ab Fm Ddim G7'); ch=A+A+B+C
    arp(s,'lp',I.pno,ch,[0,1,2,1,3,1,2,1],48,64,4,.4,.5,.6,rel=.3)
    for i,c in enumerate(ch): s.n('lp',I.pno,i*4,low(c,1),3.5,.55,.6,True)
    bassl(s,'bs',I.sub,ch,'0--0--2-',.8,.5,.7,1); bassl(s,'bs',I.bass,ch[8:],'0-00-07-',.35,.5,.3,1,32)
    pads(s,'pd',I.dpad,ch,48,65,4,.6,0,1.)
    arp(s,'pu',I.pl,ch[8:],[0,None,1,2,None,3,None,2,1,None,3,None,2,None,1,None],60,79,4,.5,.25,.2,32)
    s.dr('dr',KICK(42,120,6,.25),'x-----x---x-----',.75,.25,0,32); s.dr('dr',lambda:d_clap()*.7,'--------x-------',.7,.25,32,24); s.dr('dr',lambda:d_hat(),'--o---o---o---og',.4,.25,32,24); s.dr('dr',lambda:d_tom(f=70),'--------------oo',.5,.25,28,1)
    s.dr('tk',lambda:d_tick(f=1700),'x---o---x---o---',.8,.25,0,32)
    TA=dg('C4','min',A1+A2+NOEND); s.mel('vc',I.vc,0,[(k-12 if isinstance(k,int) and k>62 else k,d) for k,d in TA],.65,rel=.35,swell=.1)
    s.mel('cl',I.cl,32,TA,.6,rel=.2); s.mel('gs',I.glass,32,[(k+12 if k!='-' else k,d) for k,d in TA],.45); s.mel('vc',I.vc,32,dg('C3','min',[(1,4),(-6,4),(-4,4),(-5,4),(1,4),(-6,4),(-4,4),(-5,4)]),.5,rel=.6)
    BB=dg('C5','min',B1); s.mel('st',I.vln,64,BB,.6,rel=.3,swell=.15); s.mel('st',I.vla,80,dg('C4','min',B1),.6,rel=.3); s.mel('st',I.vln,80,BB,.7,rel=.3); s.mel('sq',I.sq5,80,BB,.6)
    s.mel('cl',I.cl,96,dg('C4','min',[(4,3),(6,1),(5,2),(3,2),(2,3),(4,1),('7#',2),(5,2),(6,3),(8,1),(6,2),(4,2),(2,2),(4,2),(5,4)]),.65,rel=.25); s.mel('gs',I.glass,98,'C6:2 -:2 G5:2 -:2 D6:2 -:2 B5:2 -:2 C6:2 -:2 Ab5:2 -:2 F5:2 -:2 D5:2',.35)
    return s.render(o,-19.5)

def market(o):   # 忘れもの市：電子の はねる 小さな楽団
    s=Song('market',124,32,swing=.3)
    for k,a in dict(tu=dict(g=.75,rv='room',rg=.12),sb=dict(g=.4),cp=dict(g=.55,rv='room',rg=.2,p=-.25),cl=dict(g=.85,rv='room',rg=.25,p=.12),bn=dict(g=.6,rv='room',rg=.25,p=-.3),pz=dict(g=.5,rv='room',rg=.25,p=.35,w=1),sq=dict(g=.17,rv='plate',rg=.2,dl=.75,dg=.3),gl=dict(g=.22,rv='hall',rg=.4,p=.4),dr=dict(g=.7,rv='room',rg=.12),vn=dict(g=.5,rv='hall',rg=.3,p=-.1)).items(): s.bus(k,**a)
    A=bars('Gm Gm D7 D7 Cm Cm D7 Gm'); B=bars('Eb Bb Cm Gm~F Eb Bb Cm Gm/D~D7'); ch=A+A+B+A
    q=[(3,.5),(5,.5),(8,.5),(5,.5),(7,.5),(5,.5),(3,1),(3,.5),(5,.5),(8,.5),(9,.5),(10,1),(0,1),(9,.5),('7#',.5),(5,.5),(4,.5),(9,.5),('7#',.5),(5,1),(4,.5),('4#',.5),(5,1),(0,2),(6,.5),(8,.5),(11,.5),(8,.5),(10,.5),(8,.5),(6,1),(8,.5),(10,.5),(9,.5),(8,.5),(6,1),(0,1),(5,.5),(6,.5),('7#',.5),(9,.5),(11,.5),(9,.5),('7#',.5),(9,.5),(8,1),(5,.5),(3,.5),(1,1),(0,1)]
    s.mel('cl',I.cls,0,dg('G4','har',[( {'7#':7}.get(a,a),d) for a,d in q]),.8,leg=.6,rel=.06); s.mel('cl',I.cls,32,dg('G4','har',[({'7#':7}.get(a,a),d) for a,d in q]),.85,leg=.6,rel=.06); s.mel('sq',I.sq,32,dg('G5','har',[({'7#':7}.get(a,a),d) for a,d in q]),.6,leg=.5)
    s.mel('bn',I.bns,32,'G3:1 D3:.5 G3:.5 Bb3:1 G3:1 -:2 G3:.5 A3:.5 Bb3:1 A3:1 F#3:.5 A3:.5 D3:2 -:2 C4:.5 A3:.5 F#3:1 C3:1 Eb3:.5 G3:.5 C4:2 -:1 Eb3:.5 G3:.5 C4:1 Bb3:1 A3:.5 C4:.5 F#3:.5 A3:.5 D3:2 G3:1 D3:1 G2:1',.75,rel=.06)
    s.mel('vn',I.vln,64,dg('G4','min',B1),.7,rel=.15); s.mel('vn',I.vln,80,dg('G4','min',B1),.8,rel=.15); s.mel('cl',I.cl,80,dg('G3','min',[(1,2),(3,2),(3,2),(5,2),(4,2),(6,2),(5,2),(4,2)]),.6,rel=.1); s.mel('gl',I.gl,66,'G6:.5 F6:.5 Eb6:1 -:2 D6:.5 C6:.5 Bb5:1 -:2 G6:.5 A6:.5 Bb6:1 A6:2',.5,ring=True)
    s.mel('cl',I.cls,96,dg('G5','har',[({'7#':7}.get(a,a),d) for a,d in q]),.75,leg=.6,rel=.06); s.mel('pz',I.vlnp,96,dg('G4','har',[({'7#':7}.get(a,a),d) for a,d in q]),.75,leg=.6,rel=.1); s.mel('bn',I.bns,112,'G3:1 D3:.5 G3:.5 Bb3:1 G3:1',.7)
    comp_(s,'cp',I.pno,ch,'-x-x-x-x',55,70,3,.5,.5,.18); comp_(s,'pz',I.vlap,ch[16:24],'x--x--x-',60,75,3,.6,.5,.2,64)
    for i,c in enumerate(ch): b=low(c,1); d=hf(c,.5); f=low(d,1) if '~' in c else fif(c,1); s.n('tu',I.tu,i*4,b,.5,.75,.08); s.n('tu',I.tu,i*4+2,f if f<50 else f-12,.5,.65,.08)
    bassl(s,'sb',I.sub,ch,'0-2-',.7,1,.45,1); H=four(s,'dr',0,32,KICK(48,130,8,.5),.75)
    s.dr('dr',lambda:d_clap(),'----x-------x---',.55,.25,0,32); s.dr('dr',lambda:d_hat(op=1),'--x---x---x---x-',.3,.25,32,24); s.dr('dr',lambda:st(one('VSCO 1 Percussion/varWood/wood_click2_mp.wav',.15)),'x--x--x---x-x---',.4,.25,0,32)
    s.dr('dr',lambda:one('Percussion/Ratchet1-Crank_v1_Sum.wav',.4) if os.path.exists(f'{VS}/Percussion/Ratchet1-Crank_v1_Sum.wav') else d_tick(),'------------x---',.3,.25,28,1)
    return s.render(o,-18.5)

def battle(o):   # 戦い：五時のうたを 短調・早口に。a＝土台、b＝旋律
    s=Song('battle',152,40)
    for k,a in dict(kd=dict(g=.8,rv='room',rg=.05),dr=dict(g=.62,rv='room',rg=.14),bs=dict(g=.72),pr=dict(g=.62,rv='room',rg=.16,p=-.15),pl=dict(g=.34,rv='plate',rg=.2,dl=.75,dg=.3,p=.25),pd=dict(g=.3,rv='hall',rg=.3,w=1.2)).items(): s.bus(k,'a',**a)
    for k,a in dict(ld=dict(g=.62,rv='plate',rg=.22,dl=.75,dg=.22),pn=dict(g=.72,rv='plate',rg=.2,p=.1),st=dict(g=.72,rv='hall',rg=.3,w=1),sp=dict(g=.55,rv='hall',rg=.22,p=-.2,w=1),br=dict(g=.5,rv='hall',rg=.25,p=.2),cr=dict(g=.35,rv='hall',rg=.2)).items(): s.bus(k,'b',**a)
    A=bars('Am F G Em Am F Dm E7'); B=bars('F C Dm7 Am~G F C Dm7 Am/E~E7'); C=bars('Dm Am Dm Am Bdim C Dm E7'); ch=A+A+B+B+C
    H=[]
    for i in range(40):
        for h in((0,1.5,2.5) if i%2==0 else (0,1.5,2.5,3.75)): s.put('kd',d_kick(1,48,170,8,.7),s.t(i*4+h),.95); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(),'----x-------x---',.95,.25,0,40); s.dr('dr',lambda:d_snare(tone=230,dk=30),'-------g--g---g-',.6,.25,0,40); s.dr('dr',lambda:d_hat(),'x-o-x-o-x-o-x-oo',.55,.25,0,40); s.dr('dr',lambda:d_ride(),'x---x---x---x---',.45,.25,64,16)
    for b in(28,60,92,124,156): s.dr('dr',lambda:d_tom(f=130),'--------xx------',.8,.25,b); s.dr('dr',lambda:d_tom(f=85),'----------xx----',.8,.25,b); s.dr('dr',lambda:d_snare(),'------------xxxx',.7,.25,b)
    for b in(0,32,64,96,128): s.put('cr',crash()(),s.t(b),.9)
    bassl(s,'bs',I.bass,ch,'0-7-0-07-0-7-20-',.85,.25,.22,1)
    comp_(s,'pr',I.pno,ch,'x--x--x---x--x--',52,68,4,.62,.25,.2)
    arp(s,'pl',I.pl,ch,[0,1,2,3,2,1,3,2]*2,60,79,4,.6,.25,.2); pads(s,'pd',I.pad,ch,52,69,4,.45,0,.4)
    r1=[(0,.5),(3,.5),(5,.5),(8,1),(7,.5),(5,1),(6,1.5),(5,.5),(6,.5),(5,.5),(3,1),(0,.5),(4,.5),(6,.5),(9,1),(8,.5),(6,1),(5,1.5),(4,.5),(3,.5),(4,.5),(5,1),(0,.5),(3,.5),(5,.5),(8,1),(7,.5),(8,.5),(9,.5),(10,1.5),(9,.5),(8,.5),(6,.5),(8,1),(0,.5),(8,.5),(6,.5),(4,1),(2,.5),(4,1),(5,1),('7#',1),(9,1),('7#',.5),(9,.5)]
    s.mel('pn',I.pno,0,dg('A4','min',r1),.8,leg=.9,rel=.12); s.mel('pn',I.pno,0,[(k-12 if k!='-' else k,d) for k,d in dg('A4','min',r1)],.6,leg=.9,rel=.12)
    s.mel('ld',I.lead,32,dg('A4','min',r1),.85,leg=.92); s.mel('pn',I.pno,32,dg('A5','min',r1),.55,leg=.8,rel=.12)
    arp(s,'sp',I.vlas,ch[8:16],[0,None,0,1,None,1,2,None,0,None,0,2,None,2,1,None],55,72,4,.7,.25,.2,32)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('A4','min',B1),.85,rel=.18); s.mel('st',I.vla,64+i,dg('A3','min',B1),.8,rel=.18)
    s.mel('st',I.vc,64,dg('A2','min',[(6,4),(3,4),(4,4),(5,2),(4,2)]*2),.6,rel=.3); s.mel('st',I.vln,96,dg('A5','min',B1),.85,rel=.18); s.mel('ld',I.lead,96,dg('A4','min',B1),.85,leg=.96); s.mel('st',I.vla,96,dg('A4','min',B1),.7,rel=.2); s.mel('st',I.vln,112,dg('A5','min',B1[:-3]+[(10,1),(12,1),('7#',2)]),.9,rel=.18); s.mel('ld',I.lead,112,dg('A4','min',B1[:-3]+[(10,1),(12,1),('7#',2)]),.85,leg=.96)
    arp(s,'sp',I.vlns,ch[24:32],[0,1,2,1,3,1,2,1]*2,64,81,4,.6,.25,.2,96); s.mel('br',I.hn,96,dg('A2','min',[(6,3),(8,1),(5,3),(3,1),(4,3),(6,1),(5,2),(4,2),(6,3),(8,1),(5,3),(3,1),(4,3),(6,1),(5,4)]),.75,rel=.2)
    s.mel('pn',I.pno,128,dg('A4','min',[(4,.5),(6,.5),(8,.5),(11,1.5),(8,1),(3,.5),(5,.5),(8,.5),(10,1.5),(8,1),(4,.5),(6,.5),(8,.5),(11,1),(12,.5),(11,1),(10,1.5),(8,.5),(5,2),(9,.5),(11,.5),(13,1),(11,.5),(9,.5),(6,1),(10,1),(7,1),(5,1),(7,1),(8,.5),(9,.5),(11,1),(9,.5),(8,.5),(6,1),('7#',2),(9,1),(12,1)]),.8,leg=.95,rel=.15)
    s.mel('br',I.tbs,144,'-:1.5 F3:.5 -:1.5 F3:.5 -:1.5 G3:.5 -:1.5 G3:.5 -:1.5 A3:.5 -:1.5 A3:.5 G#3:.5 G#3:.5 -:.5 G#3:.5 B3:.5 B3:.5 E3:1',.8); s.put('cr',swell(s.sp*4),s.t(156),1.)
    s.B['bs']['fx']=lambda x:s.side(x,H,.13,.55); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.6)
    return s.render(o,-15.5)

def mid(o):   # 調律師：ずれを ゆるさない 機械の 曲（時計・はじく弦・うなる低音）
    s=Song('mid',136,32)
    for k,a in dict(tk=dict(g=.3,rv='room',rg=.15,p=-.3),kd=dict(g=.8),dr=dict(g=.55,rv='room',rg=.15),bs=dict(g=.6),pz=dict(g=.75,rv='room',rg=.2,p=.2,w=1),cb=dict(g=.7,rv='room',rg=.15,p=-.2)).items(): s.bus(k,'a',**a)
    for k,a in dict(pn=dict(g=.8,rv='plate',rg=.2),st=dict(g=.6,rv='hall',rg=.25,w=1),sq=dict(g=.26,rv='plate',rg=.2,dl=.75,dg=.3,p=.2),tr=dict(g=.4,rv='hall',rg=.3),br=dict(g=.5,rv='hall',rg=.25),cr=dict(g=.3,rv='hall',rg=.2)).items(): s.bus(k,'b',**a)
    A=bars('Dm Dm Bb A7 Dm Gm Em7b5 A7'); B=bars('Bb F Gm7 Dm~C Bb F Gm7 Dm/A~A7'); ch=A+A+B+A
    H=four(s,'kd',0,32,KICK(50,150,9,.6),.85); s.dr('tk',lambda:d_tick(f=2100),'x---x---x---x---',1,.25,0,32); s.dr('tk',lambda:st(one('VSCO 1 Percussion/varWood/wood_click3.wav',.2)),'--x---x---x-x-x-',.5,.25,0,32)
    s.dr('dr',lambda:d_snare(tone=170),'----x-------x--g',.85,.25,32,24); s.dr('dr',lambda:d_hat(),'-o-o-o-o-o-o-o-o',.5,.25,32,24); s.dr('dr',lambda:one('Percussion/Anvil_Hit1_v2_Sum.wav',.6).mean(1),'------------x---',.25,.25,64,8)
    bassl(s,'bs',I.reese,ch,'0--00-0-0--0-2n-',.8,.25,.3,1); arp(s,'pz',I.vlap,ch,[0,2,1,2,3,2,1,2],57,74,4,.75,.5,.25); arp(s,'cb',I.cbs,ch,[0,None,None,0,None,None,0,None],33,48,3,.8,.5,.3)
    r=[(3,.25),(5,.25),(8,.5),(0,.5),(8,.25),(7,.25),(5,.5),(7,.5),(8,1),(3,.25),(5,.25),(8,.5),(0,.5),(9,.25),(10,.25),(9,.5),(8,.5),(5,1),(6,.25),(8,.25),(11,.5),(0,.5),(10,.5),(9,.5),(8,.5),(6,1),('7#',.5),(9,.5),(12,.5),(9,.5),('7#',1),(5,1),(3,.25),(5,.25),(8,.5),(0,.5),(8,.25),(7,.25),(5,.5),(7,.5),(8,1),(4,.25),(6,.25),(8,.5),(0,.5),(11,.5),(10,.5),(9,.5),(8,1),(9,.5),(11,.5),(9,.5),(6,.5),(4,.5),(6,.5),(2,1),(5,.5),('7#',.5),(9,.5),(11,.5),(10,.5),(9,.5),('7#',1)]
    s.mel('pn',I.pno,0,dg('D4','min',r),.75,leg=.8,rel=.08); s.mel('pn',I.pno,32,dg('D5','min',r),.75,leg=.8,rel=.08); s.mel('sq',I.sq,32,dg('D4','min',r),.8,leg=.75); s.mel('tr',I.vlnt,32,dg('D5','min',[(1,8),(6,4),('7#',4),(8,4),(6,4),(4,4),(5,4)]),.5,rel=.3)
    s.mel('st',I.vln,64,dg('D5','min',B1),.8,rel=.15); s.mel('st',I.vla,64,dg('D4','min',B1),.8,rel=.15); s.mel('st',I.vln,80,dg('D5','min',B1),.85,rel=.15); s.mel('st',I.vla,80,dg('D4','min',B1),.8,rel=.15); s.mel('br',I.tb,64,dg('D2','min',[(6,4),(3,4),(4,4),(5,2),(4,2),(6,4),(3,4),(4,4),(5,4)]),.65,rel=.2); s.mel('pn',I.pno,64,dg('D5','min',[(10,.5),(8,.5),(6,.5),(8,.5)]*2+[(7,.5),(5,.5),(3,.5),(5,.5)]*2+[(8,.5),(6,.5),(4,.5),(6,.5)]*2+[(10,.5),(8,.5),(5,.5),(8,.5)]+[(9,.5),(7,.5),(4,.5),(7,.5)]),.45,rel=.1)
    s.mel('pn',I.pno,96,dg('D4','min',r),.85,leg=.8,rel=.08); s.mel('pn',I.pno,96,dg('D5','min',r),.7,leg=.8,rel=.08); s.mel('sq',I.sq,96,dg('D5','min',r),.7,leg=.7); arp(s,'st',I.vlns,ch[24:],[0,1,2,3]*4,62,79,4,.6,.25,.18,96)
    for b in(32,64,96): s.put('cr',crash()(),s.t(b),.9)
    s.put('cr',swell(s.sp*4),s.t(124),1); s.B['bs']['fx']=lambda x:s.side(x,H,.16,.6)
    return s.render(o,-16)

def boss1(o):   # 黒蓋 1：重い 行進。低い ピアノの くり返し
    s=Song('boss1',120,32)
    for k,a in dict(lp=dict(g=.95,rv='hall',rg=.18,p=-.05),bs=dict(g=.7),bm=dict(g=.75,rv='big',rg=.25),dr=dict(g=.55,rv='hall',rg=.2),cs=dict(g=.65,rv='hall',rg=.2,p=-.2,w=1),pd=dict(g=.35,rv='big',rg=.3,w=1.2)).items(): s.bus(k,'a',**a)
    for k,a in dict(br=dict(g=.85,rv='hall',rg=.3,p=.1),st=dict(g=.75,rv='hall',rg=.3,w=1),ch=dict(g=.42,rv='big',rg=.45,w=1.2),og=dict(g=.3,rv='big',rg=.3),bl=dict(g=.3,rv='big',rg=.5,p=.3),cr=dict(g=.4,rv='hall',rg=.2)).items(): s.bus(k,'b',**a)
    A=bars('Cm Ab Fm G7 Cm Ab Fm G7'); B=bars('Ab Eb Fm7 Cm~Bb Ab Eb Fm7 Cm/G~G7'); ch=A+A+B+A
    os_=[0,None,0,1,0,None,2,0,None,0,1,None,0,2,1,None]
    for i,c in enumerate(ch):
        b=low(c,1); T3=[b,b+3 if 'm' in c else b+4,b+7]
        for j,q in enumerate(os_):
            if q is not None: s.n('lp',I.pno,i*4+j*.25,T3[q],.24,.85 if j%4==0 else .68,.06); s.n('lp',I.pno,i*4+j*.25,T3[q]+12,.24,.6,.06)
        for j in(0,1.75,2.5): s.put('bm',boom(),s.t(i*4+j),1. if j==0 else .7)
    bassl(s,'bs',I.reese,ch,'0---0-0-0---0-2-',.8,.25,.4,1); arp(s,'cs',I.vcs,ch,[0,0,1,0,2,0,1,0],43,60,3,.85,.5,.3)
    s.dr('dr',lambda:d_snare(tone=150,dk=11),'----x-------x-gg',.9,.25,32,24); s.dr('dr',lambda:d_hat(),'x-x-x-x-x-x-x-x-',.45,.25,32,24); s.dr('dr',KICK(40,140,6,.4),'x------x--x-----',.9,.25,0,32); pads(s,'pd',I.choir,ch,48,64,3,.35,0,.6)
    TA=[(3,1),(5,1),(8,2),(7,1),(5,1),(6,2),(4,1),(6,1),(5,1),(3,1),(2,2),('-7#',2)]
    s.mel('br',I.tb,0,dg('C3','min',TA[:]),.75,rel=.2); s.mel('br',I.hn,16,dg('C3','min',TA),.85,rel=.2)
    s.mel('br',I.tp,32,dg('C4','min',TA+TA),.75,rel=.15); s.mel('br',I.tb,32,dg('C3','min',TA+TA),.85,rel=.2); arp(s,'st',I.vlns,ch[8:16],[3,2,1,2]*4,60,77,4,.7,.25,.18,32)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('C5','min',B1),.85,rel=.2); s.mel('st',I.vla,64+i,dg('C4','min',B1),.85,rel=.2)
    s.mel('br',I.hn,64,dg('C3','min',[(6,4),(3,4),(4,4),(5,2),(4,2),(6,4),(3,4),(4,4),(5,4)]),.8,rel=.3); pads(s,'ch',I.choir,ch[16:24],60,76,3,.7,64,.6)
    s.mel('st',I.vln,96,dg('C5','min',TA+TA),.8,rel=.2); s.mel('br',I.tb,96,dg('C3','min',TA+TA),.9,rel=.2); s.mel('br',I.tp,96,dg('C4','min',TA+TA),.7,rel=.15); pads(s,'ch',I.choir,ch[24:],60,76,3,.7,96,.6)
    s.mel('bl',I.glass,0,'C5:12 -:4 C5:12 -:4 C5:16 G5:16 C6:16 G5:16 C5:16 C5:16',.7)
    for b in(0,32,64,96): s.put('cr',crash()(),s.t(b),.9); 
    s.put('cr',swell(s.sp*4),s.t(60),1); s.put('cr',swell(s.sp*4),s.t(124),1)
    return s.render(o,-15.5)

def boss2(o):   # 黒蓋 2：蓋が ひらく。速い
    s=Song('boss2',168,40)
    for k,a in dict(kd=dict(g=.8),dr=dict(g=.6,rv='room',rg=.14),bs=dict(g=.7),lp=dict(g=.62,rv='room',rg=.15,p=-.2),cs=dict(g=.6,rv='hall',rg=.2,w=1,p=-.1)).items(): s.bus(k,'a',**a)
    for k,a in dict(pn=dict(g=.85,rv='plate',rg=.22,p=.05),st=dict(g=.75,rv='hall',rg=.28,w=1),ld=dict(g=.5,rv='plate',rg=.2,dl=.75,dg=.2),br=dict(g=.62,rv='hall',rg=.25,p=.15),ch=dict(g=.36,rv='big',rg=.4,w=1.2),cr=dict(g=.38,rv='hall',rg=.2)).items(): s.bus(k,'b',**a)
    A=bars('Cm Cm Ab G Cm Eb Fm G7'); B=bars('Ab Eb Fm7 Cm~Bb Ab Eb Fm7 Cm/G~G7'); C=bars('Fm Fm Cm Cm Ddim Ddim G7 G7'); ch=A+A+B+C+B; H=[]
    for i in range(40):
        for h in(0,1,2,3) if i>=8 else (0,1.5,2,3.5): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),.9); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(),'----x-------x---',.95,.25,0,40); s.dr('dr',lambda:d_snare(tone=240,dk=32),'--g----g-g----g-',.55,.25,0,40); s.dr('dr',lambda:d_hat(),'x-x-x-x-x-x-x-x-',.5,.25,0,40); s.dr('dr',lambda:d_hat(op=1),'--x---x---x---x-',.35,.25,32,32)
    for b in(28,60,92,124,156): s.dr('dr',lambda:d_snare(),'--------x-x-xxxx',.75,.25,b)
    bassl(s,'bs',I.bass,ch,'0-00-07-0-00-020',.9,.25,.2,1); arp(s,'lp',I.pno,ch,[0,2,1,2,3,2,1,2]*2,48,65,4,.55,.25,.24,rel=.06); arp(s,'cs',I.vcs,ch,[0,None,0,0,None,0,1,None,0,None,0,0,None,2,1,None],43,60,3,.8,.25,.2)
    run=[(8,.25),(7,.25),(5,.25),(3,.25)]; r=[(3,.5),(5,.5),(8,1),(7,.5),(5,.5),(6,1),(8,.25),(9,.25),(10,.25),(9,.25),(8,.5),(7,.5),(8,.5),(5,.5),(3,1),(4,.5),(6,.5),(8,1),(10,.5),(8,.5),(6,1),('7#',.25),(9,.25),(11,.25),(9,.25),('7#',.5),(5,.5),(9,1),('7#',1),(3,.5),(5,.5),(8,1),(7,.5),(8,.5),(9,1),(10,.5),(12,.5),(10,.5),(9,.5),(10,2),(11,.5),(10,.5),(8,.5),(6,.5),(8,1),(6,.5),(4,.5),(5,.5),('7#',.5),(9,.5),(11,.5),(9,1),('7#',1)]
    s.mel('pn',I.pno,0,dg('C4','min',r),.85,leg=.9,rel=.1); s.mel('pn',I.pno,0,dg('C5','min',r),.75,leg=.9,rel=.1); s.mel('pn',I.pno,32,dg('C5','min',r),.8,leg=.9,rel=.1); s.mel('ld',I.lead,32,dg('C4','min',r),.85,leg=.9); s.mel('st',I.vln,32,dg('C5','min',[(1,4),(5,4),(6,4),(5,4),(8,4),(10,4),(11,4),(9,4)]),.7,rel=.2)
    for i in(0,16): s.mel('st',I.vln,64+i,dg('C5','min',B1),.9,rel=.16); s.mel('st',I.vla,64+i,dg('C4','min',B1),.85,rel=.16); s.mel('br',I.tp,64+i,dg('C4','min',B1),.6 if i else .0001,rel=.12)
    s.mel('pn',I.pno,64,dg('C5','min',[(10,.25),(8,.25),(6,.25),(8,.25)]*4+[(7,.25),(5,.25),(3,.25),(5,.25)]*4+[(8,.25),(6,.25),(4,.25),(6,.25)]*4+[(10,.25),(8,.25),(5,.25),(8,.25)]*2+[(9,.25),(7,.25),(4,.25),(7,.25)]*2),.5,rel=.08)
    s.mel('br',I.tb,96,dg('C3','min',[(4,3),(6,1),(8,4),(5,3),(3,1),(1,4),(4,3),(2,1),(6,4),(5,4),('7#',4)]),.85,rel=.2); s.mel('pn',I.pno,96,dg('C5','min',[(4,.5),(6,.5),(8,.5),(6,.5)]*4+[(3,.5),(5,.5),(8,.5),(5,.5)]*4+[(4,.5),(6,.5),(9,.5),(6,.5)]*4+[(5,.5),('7#',.5),(9,.5),('7#',.5)]*2+[(5,.25),('7#',.25),(9,.25),(11,.25),(12,.25),(11,.25),(9,.25),('7#',.25)]*2),.65,rel=.08); pads(s,'ch',I.choir,ch[24:],60,76,3,.7,96,.4)
    for i in(0,16): s.mel('ld',I.lead,128+i,dg('C5','min',B1),.85,leg=.96); s.mel('st',I.vln,128+i,dg('C5','min',B1),.9,rel=.16); s.mel('br',I.tp,128+i,dg('C4','min',B1),.8,rel=.12); s.mel('br',I.hn,128+i,dg('C3','min',[(6,4),(3,4),(4,4),(5,4)]),.8,rel=.2)
    arp(s,'st',I.vlns,ch[32:],[0,1,2,3,2,1,3,2]*2,64,81,4,.55,.25,.18,128)
    for b in(0,32,64,96,128): s.put('cr',crash()(),s.t(b),.95)
    for b in(60,124): s.put('cr',swell(s.sp*4),s.t(b),1)
    s.B['bs']['fx']=lambda x:s.side(x,H,.11,.5)
    return s.render(o,-14.8)

def boss3(o):   # 黒蓋 3：ほんとうの うた。短調の中から 長調の 五時のうたが 出てくる
    s=Song('boss3',84,32)
    for k,a in dict(lh=dict(g=.8,rv='hall',rg=.25,p=-.1),bs=dict(g=.6),kd=dict(g=.7,rv='hall',rg=.12),dr=dict(g=.5,rv='big',rg=.25),pd=dict(g=.4,rv='big',rg=.4,w=1.2)).items(): s.bus(k,'a',**a)
    for k,a in dict(pn=dict(g=.95,rv='hall',rg=.28,p=.08),st=dict(g=.8,rv='hall',rg=.35,w=1),vc=dict(g=.7,rv='hall',rg=.3,p=-.2),ch=dict(g=.45,rv='big',rg=.5,w=1.2),br=dict(g=.55,rv='hall',rg=.3),gl=dict(g=.24,rv='big',rg=.4,p=.35),cr=dict(g=.35,rv='big',rg=.2)).items(): s.bus(k,'b',**a)
    A=bars('Ab Gm7 Fm7 G7sus Ab Bb Cm7 G7'); M=bars('Cadd9 Em7 Fadd9 G7sus Cadd9 Em7 Fadd9 G7sus'); B=bars('Fadd9 G7/B~C Dm7 C/G~G7 Fadd9 G7/B~C Dm7 C/G~G7'); ch=A+M+B+M
    for i,c in enumerate(ch):

        for j,q in enumerate([0,1,2,3,4,3,5,3]*2): V=LH(hf(c,j/16),2,52,70,4); s.n('lh',I.pno,i*4+j*.25,V[q%len(V)],.7,.45+(.12 if j%8==0 else 0),.35,True)
    bassl(s,'bs',I.sub,ch,'0--00-2-',.8,.5,.9,1); pads(s,'pd',I.pad,ch,52,69,4,.5,0,.8)
    s.dr('kd',KICK(42,120,5.5,.35),'x-----x-x-------',.85,.25,32,24); s.dr('dr',lambda:d_snare(tone=150,dk=9),'--------x-------',.85,.25,32,24); s.dr('dr',lambda:d_hat(),'o-o-o-o-o-o-o-o-',.4,.25,64,16)
    s.mel('pn',I.pno,0,dg('C5','min',[(3,1),(5,1),(8,2),(7,1),(5,1),(4,2),(4,1),(6,1),(5,1),(3,1),(4,2),(5,2),(3,1),(5,1),(8,2),(9,1),(7,1),(9,2),(10,1),(8,1),(7,1),(5,1),(7,2),(5,2)]),.65,ring=True,swell=.1)
    s.mel('vc',I.vc,0,dg('C3','min',[(8,4),(7,4),(6,4),(5,4),(6,4),(7,4),(8,4),(7,4)]),.55,rel=.6)
    TH=dg('C5','maj',A1+A2+NOEND)
    s.mel('pn',I.pno,32,TH,.8,ring=True); s.mel('st',I.vln,32,TH,.75,rel=.4); s.mel('st',I.vla,32,dg('C4','maj',[(5,4),(7,2),(5,2),(6,4),(5,2),(7,2),(5,4),(7,2),(5,2),(6,4),(4,2),(5,2)]),.55,rel=.5); s.mel('vc',I.vc,32,dg('C3','maj',[(1,4),(3,4),(4,4),(5,4),(1,4),(3,4),(4,4),(5,4)]),.6,rel=.5)
    s.mel('st',I.vln,64,dg('C5','maj',B1+B1),.85,rel=.35); s.mel('br',I.hn,64,dg('C3','maj',[(6,2),(8,2),(7,2),(5,2),(6,4),(5,4),(6,2),(8,2),(7,2),(5,2),(6,4),(5,4)]),.75,rel=.4); s.mel('pn',I.pno,64,dg('C6','maj',B1),.6,ring=True); s.mel('vc',I.vc,64,dg('C3','maj',[(4,4),(-7,2),(1,2),(2,4),(5,4),(4,4),(-7,2),(1,2),(2,4),(5,4)]),.7,rel=.5); pads(s,'ch',I.choir,ch[16:],60,76,4,.7,64,.8)
    s.mel('st',I.vln,96,[(k+12 if k!='-' else k,d) for k,d in TH],.85,rel=.4); s.mel('st',I.vla,96,TH,.75,rel=.4); s.mel('br',I.tp,96,TH,.7,rel=.25); s.mel('pn',I.pno,96,TH,.85,ring=True); s.mel('gl',I.gl,96,TH and [(k+12 if k!='-' else k,d) for k,d in TH],.6,ring=True); s.mel('br',I.hn,96,dg('C3','maj',[(5,4),(7,4),(6,4),(9,4),(5,4),(7,4),(6,2),(4,2),(9,4)]),.7,rel=.4)
    for b in(32,64,96): s.put('cr',crash()(),s.t(b),.9)
    for b in(30,62,94): s.put('cr',swell(s.sp*2),s.t(b),.8)
    return s.render(o,-16.5)

def sad(o):   # かなしい場面：ピアノだけ（a）。もりあがると 弦（b）
    s=Song('sad',63,16); s.bus('r',rv='hall',rg=.4,p=.08); s.bus('l',rv='hall',rg=.32,p=-.1,g=.8); s.bus('st','b',rv='big',rg=.5,g=.27,w=1); s.bus('vc','b',rv='hall',rg=.4,g=.27,p=-.25)
    ch=bars('FM7 Em7 Dm7 C/E FM7 E7 Am7 G7sus FM7 G/F Em7 Am7 Dm7 G7sus CM7 G7sus')
    for i,c in enumerate(ch):
        b=low(c,2); V=[b]+voi(c,52,67,3)
        for j,q in enumerate([0,1,2,3,2,1] if i%2 else [0,2,3,2]): s.n('l',I.pno,i*4+j*(4/6 if i%2 else 1),V[q%len(V)],1.6,.27,.8,True,hum=.012)
    s.mel('r',I.pno,0,dg('C5','maj',[(3,1),(5,1),(8,2),(7,1),(5,1),(6,2),(4,1),(6,1),(5,1),(3,1),(2,3),(0,1),(3,1),(5,1),(8,2),(7,1),('5#',1),(7,2),(8,2),(5,1),(3,1),(2,4),(6,1.5),(7,.5),(8,1),(5,1),(4,1),(5,1),(7,2),(7,1),(5,1),(3,1),(5,1),(3,2),(1,2),(4,1),(3,1),(2,1),(-5,1),(0,4),(0,4),(0,4)]),.42,ring=True,swell=.15,hum=.012)
    s.mel('st',I.vln,16,dg('C5','maj',[(1,4),(-7,2),('5#',2),(1,4),(2,4),(6,4),(5,4),(3,4),(3,4),(4,4),(2,4),(3,4),(2,4)]),.42,rel=1.); s.mel('st',I.vla,16,dg('C4','maj',[(6,4),('5#',4),(5,4),(4,4),(8,4),(7,4),(7,4),(8,4),(6,4),(5,4),(7,4),(5,4)]),.4,rel=1.)
    for i,c in enumerate(ch): s.n('vc',I.vc,i*4,low(c,2),4,.42,.9)
    return s.render(o,-22)

def bond(o):   # ふたりの拍：仲間と 話す 夜
    s=Song('bond',86,24,swing=.12); s.air=1.1
    for k,a in dict(e=dict(g=.75,rv='room',rg=.2,p=-.1),p=dict(g=.8,rv='hall',rg=.25,p=.12),ba=dict(g=.75),dr=dict(g=.5,rv='room',rg=.12),pd=dict(g=.22,rv='hall',rg=.3,w=1.2),fl=dict(g=.5,rv='hall',rg=.35,p=.25),gl=dict(g=.2,rv='hall',rg=.5,p=-.35)).items(): s.bus(k,**a)
    A=bars('Dadd9 A/C# G/B A Dadd9 D/F# Em9 A7sus'); B=bars('Gadd9 A7/C#~D Em7 D/A~A7 Gadd9 A7/C#~D Em7 D/A~A7'); ch=A+B+A
    comp_(s,'e',I.ep,ch,'x--x--o-',54,71,4,.45,.5,.9,rel=.2,roll=.012); bassl(s,'ba',I.bass,ch,'0--0-2--',.55,.5,.6,1); pads(s,'pd',I.pad,ch,54,69,3,.4,0,.8)
    s.dr('dr',KICK(46,100,7,.25),'x-----x---x-----',.8,.25,0,24); s.dr('dr',lambda:d_snare(tone=180,dk=22)*.7,'----x-------x---',.7,.25,0,24); s.dr('dr',lambda:d_hat(),'o-o-o-o-o-o-o-og',.35,.25,0,24)
    a=[(0,1),(3,.5),(5,.5),(8,1.5),(7,.5),(5,1),(6,2),(0,1),(0,1),(4,.5),(6,.5),(5,1),(3,1),(2,3),(0,1),(0,1),(3,.5),(5,.5),(8,1.5),(9,.5),(10,1),(8,2),(5,1),(6,1),(5,.5),(4,.5),(3,1),(2,1),(0,4)]
    s.mel('p',I.pno,0,dg('D4','maj',a),.5,ring=True); s.mel('fl',I.fl,32,dg('D5','maj',B1+B1),.5,rel=.2); s.mel('p',I.pno,64,dg('D5','maj',a),.5,ring=True); s.mel('gl',I.gl,60,'A5:.5 F#5:.5 D5:.5 E5:.5 A5:2',.4,ring=True)
    return s.render(o,-20)

def end(o):   # おわり：全員で 五時のうた。さいごの 1音は まだ 鳴らない
    s=Song('end',96,58,loop=False); s.tail=6
    for k,a in dict(p=dict(g=.85,rv='hall',rg=.22,p=-.05),ba=dict(g=.8),dr=dict(g=.55,rv='room',rg=.15),st=dict(g=.7,rv='hall',rg=.32,w=1),vc=dict(g=.6,rv='hall',rg=.3,p=-.25),fl=dict(g=.6,rv='hall',rg=.3,p=.2),gl=dict(g=.22,rv='hall',rg=.4,p=.35),br=dict(g=.5,rv='hall',rg=.3,p=.15),pd=dict(g=.28,rv='hall',rg=.3,w=1.2),sq=dict(g=.14,rv='plate',rg=.25,dl=.75,dg=.3),cr=dict(g=.32,rv='hall',rg=.2)).items(): s.bus(k,**a)
    A=bars('C Em7 F C/E C/E Am7 Dm7 G7')[:8]; A=bars('C Em7 F G C Em7 F G7'); B=bars('Fadd9 G7/B~C Dm7 C/G~G7 Fadd9 G7/B~C Dm7 C/G~G7'); D=bars('D F#m7 G A D F#m7 G A7'); E_=bars('Gadd9 A7/C#~D Em7 D/A~A7 Gadd9 A7/C#~D Em7 D/A~A7')
    ch=A+A+B+A+E_+D+bars('D F#m7 Gadd9 A7sus Gadd9 A7sus')
    comp_(s,'p',I.pno,ch[8:],'x-x-xx-x',55,72,4,.5,.5,.4,32,rel=.2); arp(s,'p',I.pno,ch[:8],[0,2,1,3],52,69,4,.38,1,1.2,ring=True)
    for i,c in enumerate(ch): s.n('p',I.pno,i*4,low(c,2),1.5,.5,.4,True)
    bassl(s,'ba',I.bass,ch[8:],'0--0-02-',.7,.5,.45,1,32); pads(s,'pd',I.pad,ch,52,69,4,.45,0,.8)
    s.dr('dr',KICK(48,140,8,.4),'x-----x-x-----o-',.85,.25,32,44); s.dr('dr',lambda:d_snare(tone=200,dk=18),'----x-------x---',.8,.25,32,44); s.dr('dr',lambda:d_hat(),'x-o-x-o-x-o-x-o-',.4,.25,32,44); s.dr('dr',lambda:st(one('VSCO 1 Percussion/varWood/tambourine_Down.wav',.35)),'----x-------x---',.4,.25,128,24)
    t=lambda k,q:dg(k,'maj',q)
    s.mel('fl',I.fl,0,t('C5',A1+A2+NOEND),.6,rel=.2); s.mel('fl',I.cl,32,t('C4',A1+A2+NOEND),.7,rel=.2); s.mel('gl',I.gl,32,t('C6',A1),.4,ring=True); s.mel('st',I.vln,48,t('C5',A2+NOEND),.55,rel=.3)
    s.mel('st',I.vln,64,t('C5',B1),.75,rel=.3); s.mel('st',I.vln,80,t('C5',B1),.8,rel=.3); s.mel('vc',I.vc,64,t('C3',[(4,4),(-7,2),(1,2),(2,4),(5,4)]*2),.6,rel=.5); s.mel('br',I.hn,80,t('C3',[(6,4),(7,2),(5,2),(6,4),(5,4)]),.6,rel=.4)
    s.mel('p',I.pno,96,t('C5',A1+A2+NOEND),.8,ring=True); s.mel('sq',I.sq,96,t('C5',A1+A2+NOEND),.7,leg=.8); s.mel('st',I.vla,96,t('C4',[(5,4),(7,4),(8,4),(7,4)]*2),.5,rel=.5)
    s.mel('st',I.vln,128,t('D5',B1),.85,rel=.3); s.mel('st',I.vln,144,t('D5',B1),.9,rel=.3); s.mel('fl',I.fl,144,t('D6',B1),.6,rel=.2); s.mel('br',I.hn,128,t('D3',[(6,4),(7,2),(5,2),(6,4),(5,4)]*2),.7,rel=.4); s.mel('vc',I.vc,128,t('D3',[(4,4),(-7,2),(1,2),(2,4),(5,4)]*2),.7,rel=.5)
    s.mel('st',I.vln,160,t('D6',A1+A2+NOEND),.8,rel=.3); s.mel('st',I.vla,160,t('D5',A1+A2+NOEND),.75,rel=.3); s.mel('br',I.tp,160,t('D4',A1+A2+NOEND),.7,rel=.2); s.mel('p',I.pno,160,t('D5',A1+A2+NOEND),.8,ring=True); s.mel('vc',I.vc,160,t('D3',[(1,4),(3,4),(4,4),(5,4)]*2),.7,rel=.5); s.mel('gl',I.gl,160,t('D6',A1+A2+NOEND),.5,ring=True)
    s.mel('p',I.pno,192,t('D5',[(3,1),(5,1),(8,2),(7,1),(5,1),(6,2),(4,2),(3,2),(2,2),(-5,2),(4,2),(3,2),(2,2),(-5,6)]),.42,ring=True); pads(s,'st',I.vln,ch[48:],66,81,3,.3,192,1.2)
    for b in(32,64,96,128,160): s.put('cr',crash(CRm)(),s.t(b),.9)
    for b in(126,158): s.put('cr',swell(s.sp*2),s.t(b),.8)
    return s.render(o,-17.5)

def hidden(o):   # 忘れもの番：かくれた 強敵。ピアノと 速い電子の太鼓
    s=Song('hidden',174,48)
    for k,a in dict(kd=dict(g=.82),dr=dict(g=.66,rv='room',rg=.12),bs=dict(g=.72),pd=dict(g=.4,rv='hall',rg=.3,w=1.2),mb=dict(g=.3,rv='hall',rg=.35,p=.3,dl=.75,dg=.3)).items(): s.bus(k,'a',**a)
    for k,a in dict(pn=dict(g=.85,rv='plate',rg=.25),ld=dict(g=.5,rv='plate',rg=.2,dl=.75,dg=.25),st=dict(g=.7,rv='hall',rg=.3,w=1),sq=dict(g=.22,rv='plate',rg=.2,p=-.3,dl=.5,dg=.3),cr=dict(g=.35,rv='hall',rg=.2)).items(): s.bus(k,'b',**a)
    A=bars('F#m D Bm7 C#m F#m E D E'); B=bars('D A Bm7 F#m~E D A Bm7 F#m/C#~C#7'); ch=A+A+B+A+B+B; H=[]
    for i in range(48):
        for h in(0,2.5) if i%2==0 else (0,1.5,2.5): s.put('kd',d_kick(1,50,180,10,.8),s.t(i*4+h),1.); H.append(i*4+h)
    s.dr('dr',lambda:d_snare(tone=210,dk=17),'----x-------x---',1.,.25,0,48); s.dr('dr',lambda:d_snare(tone=260,dk=34),'-------g-g----gg',.6,.25,0,48); s.dr('dr',lambda:d_hat(),'x-xox-x-x-xox-xo',.5,.25,0,48); s.dr('dr',lambda:d_ride(),'x-x-x-x-x-x-x-x-',.35,.25,64,8)
    bassl(s,'bs',I.reese,ch,'0-----0---2-0---',.95,.25,.9,1); pads(s,'pd',I.pad,ch,54,71,4,.5,0,.4); arp(s,'mb',I.mbox,ch,[0,None,2,None,1,None,3,2],66,85,4,.5,.5,.3)
    a=[(3,.5),(5,.5),(8,1.5),(7,.5),(5,1),(6,3),(5,.5),(6,.5),(4,.5),(6,.5),(8,1.5),(7,.5),(6,1),(5,3),(0,1),(3,.5),(5,.5),(8,1.5),(9,.5),(10,1),(9,1.5),(8,.5),(7,1),(5,1),(6,1.5),(7,.5),(8,1),(7,1),(7,3),(0,1)]
    s.mel('pn',I.pno,0,dg('F#4','min',a),.7,ring=True); s.mel('pn',I.pno,32,dg('F#5','min',a),.75,ring=True); s.mel('ld',I.lead,32,dg('F#4','min',a),.8)
    for b,k in((64,'F#4'),(128,'F#5'),(160,'F#5')):
        for i in(0,16): s.mel('st',I.vln,b+i,dg(k,'min',B1),.85,rel=.2); s.mel('st',I.vla,b+i,dg('F#4','min',B1),.75,rel=.2)
    s.mel('pn',I.pno,96,dg('F#5','min',a),.8,ring=True); s.mel('sq',I.sq,96,dg('F#4','min',[(3,.5),(5,.5),(8,.5),(5,.5)]*8+[(6,.5),(8,.5),(11,.5),(8,.5)]*0),.6,leg=.5); s.mel('ld',I.lead,160,dg('F#4','min',B1+B1),.85)
    s.mel('pn',I.pno,128,dg('F#5','min',[(10,.5),(8,.5),(6,.5),(8,.5)]*2+[(7,.5),(5,.5),(3,.5),(5,.5)]*2+[(8,.5),(6,.5),(4,.5),(6,.5)]*2+[(10,.5),(8,.5),(5,.5),(8,.5)]+[(9,.5),(7,.5),(4,.5),(7,.5)]),.55,rel=.1)
    for b in(0,32,64,96,128,160): s.put('cr',crash()(),s.t(b),.9)
    s.put('cr',swell(s.sp*4),s.t(188),1); s.B['bs']['fx']=lambda x:s.side(x,H,.1,.5); s.B['pd']['fx']=lambda x:s.side(x,H,.2,.55)
    return s.render(o,-15)

def _short(name,bpm,bars_,f,lu,tail=2.5):
    def g(o): s=Song(name,bpm,bars_,loop=False); s.tail=tail; f(s); return s.render(o,lu)
    return g
def _win(s):   # 勝ち：戦いの 曲から そのまま つながる 長調
    for k,a in dict(p=dict(rv='room',rg=.2),b=dict(g=.8),st=dict(g=.7,rv='hall',rg=.3,w=1),d=dict(g=.7,rv='room',rg=.15),sq=dict(g=.2,rv='plate',rg=.2,dl=.75,dg=.3),gl=dict(g=.3,rv='hall',rg=.4)).items(): s.bus(k,**a)
    q=[(3,.5),(5,.5),(8,1),(7,.5),(5,.5),(6,1),(4,.5),(6,.5),(5,.5),(3,.5),(2,.5),(5,.5),(8,.5),(8,.5),(8,2),(0,1)]
    s.mel('p',I.pno,0,dg('A4','maj',q),.8,rel=.3); s.mel('p',I.pno,0,dg('A5','maj',q),.6,rel=.3); s.mel('st',I.vln,0,dg('A4','maj',q),.8,rel=.3); s.mel('sq',I.sq,0,dg('A4','maj',q),.8,leg=.7); s.mel('gl',I.gl,8,dg('A5','maj',[(3,.5),(5,.5),(8,1),(0,.0)]),.7,ring=True)
    for i,c in enumerate(bars('A F#m D E')): 
        for j in range(4 if i<3 else 4): s.n('b',I.bass,i*2+j*.5,low(c,1),.4,.8)
    for z in('A1','A2','E3','C#4','A4'): s.n('p',I.pno,9,z,2,.7,.8,True)
    s.n('b',I.bass,8,'A1',.4,.9); s.n('b',I.bass,8.5,'A1',.4,.9); s.n('b',I.bass,9,'A1',2,.9); s.dr('d',KICK(),'x-x-x-x-x-x-x-x-x-x-x---',.8,.25); s.dr('d',lambda:d_snare(),'----x-------x-xxx-x-x---',.7,.25); s.put('d',crash(CRm)(),s.t(9),.6)
def _phrase(s):   # うたの かけらを とりもどした
    s.bus('b',rv='big',rg=.6); s.bus('st',rv='big',rg=.5,g=.6,w=1); s.bus('p',rv='hall',rg=.4)
    q=dg('C5','maj',A1[:5]+[(6,4)]); s.mel('b',I.glass,0,q,.7); s.mel('p',I.pno,0,q,.6,ring=True); pads(s,'st',I.vln,bars('C Am7'),64,81,4,.5,0,1.2); pads(s,'st',I.choir,bars('C Am7'),55,72,3,.4,0,1.2); s.n('st',I.vc,0,'C3',4,.5); s.n('st',I.vc,4,'F2',5,.5,1.5)
def _over(s):
    s.bus('p',rv='big',rg=.5); s.bus('v',rv='big',rg=.5,g=.5); s.mel('p',I.pno,0,dg('A4','min',[(3,1),(5,1),(8,2),(7,1),(5,1),(4,2),(3,1),(2,1),(1,5)]),.4,ring=True,hum=.012)
    for i,c in enumerate(bars('Am F Dm Am')): s.n('p',I.pno,i*4,low(c,2),4,.32,1,True); s.n('v',I.vc,i*4,low(c,2),4,.35,1.)
def _sleep(s): s.bus('m',rv='hall',rg=.5); s.mel('m',I.mbox,0,dg('F5','maj',[(3,1),(5,1),(8,2),(7,1),(5,1),(6,3)]),.7); s.bus('p',rv='hall',rg=.3,g=.6); s.mel('p',I.ep,0,'F3+A3+C4:4 D3+F3+A3:5',.4)
def _item(s): s.bus('p',rv='plate',rg=.3); s.bus('g',rv='hall',rg=.4,g=.4); s.mel('p',I.pno,0,'C5:.5 E5:.5 G5:.5 C6+E5+G5:2',.75,ring=True); s.mel('g',I.gl,0,'C6:.5 E6:.5 G6:.5 C7:2',.6,ring=True)
win=_short('win',152,3,_win,-16); phrase=_short('phrase',76,3,_phrase,-18,4); over=_short('over',66,5,_over,-20,4); sleep=_short('sleep',84,3,_sleep,-20); item=_short('item',150,1,_item,-18,2)
ALL='chime title town home old dark market battle mid boss1 boss2 boss3 sad bond end hidden win phrase over sleep item'.split()
if __name__=='__main__':
    o=sys.argv[1]; J={}
    for k in sys.argv[2:] or ALL: J[k]=globals()[k](o); json.dump(J[k],open(f'{o}/{k}.json','w'))
